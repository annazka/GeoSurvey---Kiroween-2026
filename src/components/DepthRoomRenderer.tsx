import { useEffect, useRef, useState } from 'react';

export type RoomFxProfile =
  | 'corridor'
  | 'exterior'
  | 'foyer'
  | 'living'
  | 'dining'
  | 'bathroom'
  | 'bedroom'
  | 'ward';

interface DepthRoomRendererProps {
  imageSrc: string;
  alt: string;
  onImageReady: (imageSrc: string) => void;
  profile: RoomFxProfile;
  /** Normalized cursor position in viewport [0..1] */
  normPointer: { x: number; y: number };
  brightFlashlight: boolean;
  flashlightBlackout: boolean;
  /** 0..1 instantaneous lightning flash intensity */
  lightningIntensity: number;
  /** 0..1 water agitation intensity in bathroom tub */
  waterAgitation: number;
  /** 0..1 psychological dread warp intensity */
  dreadIntensity: number;
  /** Whether the room is haunted house (darker) vs asylum */
  isHouse: boolean;
}

const VERTEX_SHADER = `
  attribute vec2 a_pos;
  varying vec2 v_uv;
  void main() {
    v_uv = a_pos * 0.5 + 0.5;
    v_uv.y = 1.0 - v_uv.y;
    gl_Position = vec4(a_pos, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  precision highp float;

  uniform sampler2D u_tex;
  uniform vec2 u_resolution;
  uniform vec2 u_imgSize;
  uniform vec2 u_pointer;       // [0..1] screen space
  uniform vec2 u_parallax;      // [-1..1] smoothed camera offset
  uniform float u_time;
  uniform float u_beamRadius;   // normalized radius
  uniform float u_blackout;     // 0 or 1
  uniform float u_lightning;    // 0..1
  uniform float u_waterChurn;   // 0..1
  uniform float u_dread;        // 0..1
  uniform float u_isHouse;      // 0 or 1
  uniform int u_profile;        // 0=corridor, 1=exterior, 2=foyer, 3=living, 4=dining, 5=bathroom, 6=bedroom, 7=ward

  varying vec2 v_uv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float luma(vec3 c) {
    return dot(c, vec3(0.299, 0.587, 0.114));
  }

  // Exact object-cover UV mapping with zero stretching or warping
  vec2 coverUV(vec2 uv) {
    float viewAspect = u_resolution.x / max(1.0, u_resolution.y);
    float imgAspect = u_imgSize.x / max(1.0, u_imgSize.y);
    vec2 centered = (uv - 0.5) / 1.02;
    if (viewAspect > imgAspect) {
      centered.y *= imgAspect / viewAspect;
    } else {
      centered.x *= viewAspect / imgAspect;
    }
    return centered + 0.5;
  }

  // Architectural room depth used ONLY for atmospheric far-distance fog & 3D light falloff (NEVER warps pixels!)
  float roomDepth(vec2 uv) {
    vec2 vp = vec2(0.5, 0.40);
    if (u_profile == 5) vp = vec2(0.52, 0.36);
    if (u_profile == 0) vp = vec2(0.52, 0.42);
    if (u_profile == 1) vp = vec2(0.50, 0.34);
    float radial = clamp(length((uv - vp) * vec2(1.15, 1.0)) * 1.4, 0.0, 1.0);
    float floorNear = smoothstep(0.55, 0.98, uv.y) * 0.4;
    return clamp(radial * 0.72 + floorNear, 0.0, 1.0);
  }

  void main() {
    // 100% RIGID undistorted room coordinates — ZERO rubber warping or wall bending!
    vec2 uv = clamp(coverUV(v_uv), 0.002, 0.998);
    float depth = roomDepth(uv);

    // Subtle animated specular shimmer ONLY on Bathroom tub water surface (no wall distortion!)
    float inTubWater = 0.0;
    if (u_profile == 5) {
      float tubMaskX = smoothstep(0.66, 0.72, uv.x) * (1.0 - smoothstep(0.95, 0.99, uv.x));
      float tubMaskY = smoothstep(0.57, 0.62, uv.y) * (1.0 - smoothstep(0.74, 0.80, uv.y));
      inTubWater = tubMaskX * tubMaskY;
    }

    vec3 texCol = texture2D(u_tex, uv).rgb;

    // ==================== REAL-TIME SURFACE NORMAL MAP FROM ROOM TEXTURE ====================
    vec2 px = 1.6 / max(u_resolution, vec2(1.0));
    float hL = luma(texture2D(u_tex, clamp(uv - vec2(px.x, 0.0), 0.002, 0.998)).rgb);
    float hR = luma(texture2D(u_tex, clamp(uv + vec2(px.x, 0.0), 0.002, 0.998)).rgb);
    float hU = luma(texture2D(u_tex, clamp(uv - vec2(0.0, px.y), 0.002, 0.998)).rgb);
    float hD = luma(texture2D(u_tex, clamp(uv + vec2(0.0, px.y), 0.002, 0.998)).rgb);

    // Exaggerate tactile relief of peeling wallpaper, cracked tiles & weathered wood
    vec3 normal = normalize(vec3((hL - hR) * 3.4, (hU - hD) * 3.4, 0.42));

    // ==================== REAL-TIME VOLUMETRIC HANDHELD FLASHLIGHT ====================
    float aspect = u_resolution.x / max(1.0, u_resolution.y);
    vec2 pDiff = (v_uv - u_pointer) * vec2(aspect, 1.0);
    float distToBeam = length(pDiff);

    // Subtle handheld flashlight tremor + flicker on blackout
    float beamJitter = 1.0 + sin(u_time * 19.0) * 0.015 + sin(u_time * 43.0) * 0.01;
    float radius = mix(u_beamRadius, 0.065, u_blackout) * beamJitter;

    // Soft layered flashlight cone (hot core + wide atmospheric spill)
    float coreSpot = exp(-pow(distToBeam / max(0.02, radius * 0.62), 2.1));
    float outerSpill = exp(-pow(distToBeam / max(0.05, radius * 1.48), 1.65));

    // Directional 3D bump lighting from the flashlight angle!
    vec3 lightDir = normalize(vec3((u_pointer.x - v_uv.x) * aspect, (u_pointer.y - v_uv.y), 0.34));
    float ndl = max(0.28, dot(normal, lightDir));
    float wetSpec = pow(max(0.0, dot(reflect(-lightDir, normal), vec3(0.0, 0.0, 1.0))), 16.0);

    // Warm tungsten flashlight color vs cold dark room ambient
    vec3 ambientTint = u_isHouse > 0.5 ? vec3(0.11, 0.12, 0.16) : vec3(0.14, 0.17, 0.19);
    if (u_blackout > 0.5) ambientTint *= 0.22;

    vec3 flashTint = u_isHouse > 0.5 ? vec3(1.06, 0.98, 0.86) : vec3(0.95, 1.0, 1.04);
    float flashStrength = (coreSpot * 1.18 + outerSpill * 0.46) * (0.68 + 0.58 * ndl);

    vec3 lit = texCol * (ambientTint + flashTint * flashStrength);

    // Wet specular glint on bathroom tiles/water & glossy surfaces under beam
    float specAmt = (u_profile == 5 ? 0.32 : 0.12) * coreSpot * (1.0 - u_blackout);
    lit += vec3(0.85, 0.90, 0.95) * wetSpec * specAmt;

    // Extra murky wet sheen on Bathroom bathtub water surface
    if (inTubWater > 0.01) {
      float glint = pow(max(0.0, sin(uv.x * 90.0 + u_time * 4.2) * cos(uv.y * 70.0 - u_time * 3.1)), 6.0);
      lit += vec3(0.55, 0.64, 0.72) * glint * inTubWater * (0.14 + coreSpot * 0.45 + u_waterChurn * 0.35);
    }

    // ==================== DIEGETIC ROOM-NATIVE LIGHT SOURCES ====================

    // Living Room (u_profile == 3): Flickering cold blue CRT TV glow spilling onto dark floorboards & wall!
    if (u_profile == 3) {
      vec2 tvCenter = vec2(0.23, 0.46);
      float tvDist = length((uv - tvCenter) * vec2(aspect, 1.0));
      float tvFlicker = 0.65 + 0.35 * sin(u_time * 28.0) * cos(u_time * 13.0);
      float tvSpill = exp(-tvDist * 2.5) * 0.5 * tvFlicker;
      lit += texCol * vec3(0.45, 0.68, 1.0) * tvSpill;

      // Static snow directly inside the CRT glass rectangle
      float inScreen =
        step(0.172, uv.x) * step(uv.x, 0.292) *
        step(0.368, uv.y) * step(uv.y, 0.555);
      if (inScreen > 0.5) {
        float scan = sin(uv.y * 280.0 + u_time * 32.0) * 0.5 + 0.5;
        float grain = hash(floor(uv * vec2(180.0, 120.0)) + floor(u_time * 24.0));
        lit += vec3(0.62, 0.78, 0.95) * (grain * 0.22 + scan * 0.08) * tvFlicker;
      }
    }

    // Dining Room (u_profile == 4): Physically swinging warm bare hanging lightbulb casting moving light!
    if (u_profile == 4) {
      float swing = sin(u_time * 1.45) * 0.045;
      vec2 bulbPos = vec2(0.41 + swing, 0.30);
      float bulbDist = length((uv - bulbPos) * vec2(aspect, 1.0));
      float bulbFlicker = 0.85 + 0.15 * sin(u_time * 9.3) * sin(u_time * 23.0);
      vec3 bulbDir = normalize(vec3((bulbPos.x - uv.x) * aspect, bulbPos.y - uv.y, 0.28));
      float bulbNdl = max(0.35, dot(normal, bulbDir));
      float bulbFalloff = exp(-bulbDist * 2.55) * 0.72 * bulbFlicker * bulbNdl;
      lit += texCol * vec3(1.15, 0.92, 0.62) * bulbFalloff;
    }

    // ==================== TRUE DIRECTIONAL THUNDERSTORM LIGHTNING & RAIN ====================
    if (u_lightning > 0.01) {
      vec2 winPos = vec2(0.50, 0.25);
      if (u_profile == 6) winPos = vec2(0.39, 0.32); // Bedroom stormy window
      if (u_profile == 3) winPos = vec2(0.55, 0.36); // Living room window
      if (u_profile == 7) winPos = vec2(0.57, 0.34); // Map 4 barred lagoon window

      vec3 stormDir = normalize(vec3((winPos.x - uv.x) * aspect, winPos.y - uv.y, 0.25));
      float stormNdl = max(0.45, dot(normal, stormDir));
      float stormFlood = (0.65 + 0.85 * exp(-length(uv - winPos) * 1.4)) * stormNdl;
      lit += texCol * vec3(0.85, 0.94, 1.18) * stormFlood * u_lightning * 1.45;
      // Blinding electric sky flash boost
      lit += vec3(0.75, 0.86, 1.0) * pow(u_lightning, 1.8) * 0.55;
    }

    // Subtle rain streaks visible on Exterior / Bedroom / Ward windows
    if (u_profile == 1 || u_profile == 6 || u_profile == 7) {
      float rainMask = u_profile == 1
        ? 1.0
        : (u_profile == 6
            ? step(0.31, uv.x) * step(uv.x, 0.46) * step(0.11, uv.y) * step(uv.y, 0.53)
            : step(0.49, uv.x) * step(uv.x, 0.65) * step(0.10, uv.y) * step(uv.y, 0.56));
      if (rainMask > 0.5) {
        vec2 rainUv = uv * vec2(78.0, 18.0) + vec2(uv.y * 8.0, -u_time * 14.0);
        float drop = smoothstep(0.94, 0.995, hash(floor(rainUv)));
        float streak = drop * (0.14 + u_lightning * 0.55);
        lit += vec3(0.78, 0.86, 0.96) * streak * rainMask;
      }
    }

    // ==================== DEPTH FOG, VIGNETTE & ANALOG HORROR GRAIN ====================
    // Subtle dark atmospheric depth fog in far background planes
    float farFog = (1.0 - depth) * (u_isHouse > 0.5 ? 0.22 : 0.16) * (1.0 - u_lightning * 0.8);
    lit = mix(lit, vec3(0.015, 0.018, 0.025), farFog);

    // Cinematic dark edge vignette
    float vig = smoothstep(0.95, 0.28, length((v_uv - 0.5) * vec2(1.15, 1.05)));
    lit *= mix(0.28, 1.0, vig);

    // Subtle live 35mm dark film grain
    float grain = (hash(v_uv * u_resolution + fract(u_time) * 100.0) - 0.5) * 0.045;
    lit += grain;

    gl_FragColor = vec4(clamp(lit, 0.0, 1.0), 1.0);
  }
`;

function profileToInt(p: RoomFxProfile): number {
  switch (p) {
    case 'corridor':
      return 0;
    case 'exterior':
      return 1;
    case 'foyer':
      return 2;
    case 'living':
      return 3;
    case 'dining':
      return 4;
    case 'bathroom':
      return 5;
    case 'bedroom':
      return 6;
    case 'ward':
      return 7;
  }
}

function uploadBlackTexture(gl: WebGLRenderingContext) {
  gl.texImage2D(
    gl.TEXTURE_2D,
    0,
    gl.RGBA,
    1,
    1,
    0,
    gl.RGBA,
    gl.UNSIGNED_BYTE,
    new Uint8Array([0, 0, 0, 255])
  );
}

export function DepthRoomRenderer({
  imageSrc,
  alt,
  onImageReady,
  profile,
  normPointer,
  brightFlashlight,
  flashlightBlackout,
  lightningIntensity,
  waterAgitation,
  dreadIntensity,
  isHouse,
}: DepthRoomRendererProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  // Store dynamic props in refs so our 60fps RAF loop stays silky smooth without restarting WebGL!
  const stateRef = useRef({
    normPointer,
    brightFlashlight,
    flashlightBlackout,
    lightningIntensity,
    waterAgitation,
    dreadIntensity,
    isHouse,
    profile,
  });
  stateRef.current = {
    normPointer,
    brightFlashlight,
    flashlightBlackout,
    lightningIntensity,
    waterAgitation,
    dreadIntensity,
    isHouse,
    profile,
  };

  // Track smoothed parallax camera position
  const smoothParallaxRef = useRef({ x: 0, y: 0 });
  const textureRef = useRef<WebGLTexture | null>(null);
  const pendingFrameRef = useRef<string | null>(null);
  const imgSizeRef = useRef({ w: 1920, h: 1080 });
  const glRef = useRef<WebGLRenderingContext | null>(null);

  // Initialize WebGL context & shaders once
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl =
      (canvas.getContext('webgl', { alpha: false, antialias: false, preserveDrawingBuffer: false }) as WebGLRenderingContext | null) ||
      (canvas.getContext('experimental-webgl') as WebGLRenderingContext | null);

    if (!gl) {
      setWebglFailed(true);
      return;
    }
    glRef.current = gl;

    const compile = (type: number, source: string) => {
      const sh = gl.createShader(type);
      if (!sh) return null;
      gl.shaderSource(sh, source);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        gl.deleteShader(sh);
        return null;
      }
      return sh;
    };

    const vs = compile(gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = compile(gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vs || !fs) {
      setWebglFailed(true);
      return;
    }

    const prog = gl.createProgram();
    if (!prog) {
      setWebglFailed(true);
      return;
    }
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      setWebglFailed(true);
      return;
    }
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    const posLoc = gl.getAttribLocation(prog, 'a_pos');
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    // 1x1 black placeholder while image decodes
    uploadBlackTexture(gl);
    textureRef.current = tex;

    const uLoc = {
      resolution: gl.getUniformLocation(prog, 'u_resolution'),
      imgSize: gl.getUniformLocation(prog, 'u_imgSize'),
      pointer: gl.getUniformLocation(prog, 'u_pointer'),
      parallax: gl.getUniformLocation(prog, 'u_parallax'),
      time: gl.getUniformLocation(prog, 'u_time'),
      beamRadius: gl.getUniformLocation(prog, 'u_beamRadius'),
      blackout: gl.getUniformLocation(prog, 'u_blackout'),
      lightning: gl.getUniformLocation(prog, 'u_lightning'),
      waterChurn: gl.getUniformLocation(prog, 'u_waterChurn'),
      dread: gl.getUniformLocation(prog, 'u_dread'),
      isHouse: gl.getUniformLocation(prog, 'u_isHouse'),
      profile: gl.getUniformLocation(prog, 'u_profile'),
    };

    let rafId = 0;
    const startTime = performance.now();

    const resize = () => {
      if (!canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = Math.max(1, Math.floor(canvas.clientWidth * dpr));
      const h = Math.max(1, Math.floor(canvas.clientHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, canvas.width, canvas.height);
    };

    resize();
    window.addEventListener('resize', resize);
    const handleContextLost = () => setWebglFailed(true);
    canvas.addEventListener('webglcontextlost', handleContextLost);

    const render = () => {
      rafId = requestAnimationFrame(render);
      const s = stateRef.current;
      const elapsed = (performance.now() - startTime) * 0.001;

      // Smooth inertial camera parallax follow
      const targetPx = (s.normPointer.x - 0.5) * 2.0;
      const targetPy = (s.normPointer.y - 0.5) * 2.0;
      smoothParallaxRef.current.x += (targetPx - smoothParallaxRef.current.x) * 0.08;
      smoothParallaxRef.current.y += (targetPy - smoothParallaxRef.current.y) * 0.08;

      gl.uniform2f(uLoc.resolution, canvas.width, canvas.height);
      gl.uniform2f(uLoc.imgSize, imgSizeRef.current.w, imgSizeRef.current.h);
      gl.uniform2f(uLoc.pointer, s.normPointer.x, s.normPointer.y);
      gl.uniform2f(uLoc.parallax, smoothParallaxRef.current.x, smoothParallaxRef.current.y);
      gl.uniform1f(uLoc.time, elapsed);
      gl.uniform1f(uLoc.beamRadius, s.brightFlashlight ? 0.44 : 0.29);
      gl.uniform1f(uLoc.blackout, s.flashlightBlackout ? 1.0 : 0.0);
      gl.uniform1f(uLoc.lightning, s.lightningIntensity);
      gl.uniform1f(uLoc.waterChurn, s.waterAgitation);
      gl.uniform1f(uLoc.dread, s.dreadIntensity);
      gl.uniform1f(uLoc.isHouse, s.isHouse ? 1.0 : 0.0);
      gl.uniform1i(uLoc.profile, profileToInt(s.profile));

      gl.drawArrays(gl.TRIANGLES, 0, 6);
      if (pendingFrameRef.current !== null) {
        const drawnImage = pendingFrameRef.current;
        pendingFrameRef.current = null;
        onImageReady(drawnImage);
      }
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      gl.deleteTexture(tex);
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      glRef.current = null;
      textureRef.current = null;
      pendingFrameRef.current = null;
    };
  }, [onImageReady, webglFailed]);

  // Upload new room photograph cleanly to WebGL texture whenever imageSrc changes
  useEffect(() => {
    if (webglFailed) return;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.referrerPolicy = 'no-referrer';
    const uploadImage = () => {
      const gl = glRef.current;
      const texture = textureRef.current;
      if (!gl || !texture) return;

      gl.bindTexture(gl.TEXTURE_2D, texture);
      if (img.naturalWidth > 0) {
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      } else {
        uploadBlackTexture(gl);
      }
      imgSizeRef.current = {
        w: img.naturalWidth || 1920,
        h: img.naturalHeight || 1080,
      };
      pendingFrameRef.current = imageSrc;
    };
    img.onload = uploadImage;
    img.onerror = uploadImage;
    img.src = imageSrc;
    return () => {
      img.onload = null;
      img.onerror = null;
    };
  }, [imageSrc, webglFailed]);

  // Graceful CSS 3D fallback if WebGL is unavailable on a device
  if (webglFailed) {
    const tiltX = (0.5 - normPointer.y) * 5;
    const tiltY = (normPointer.x - 0.5) * 6;
    return (
      <div className="w-full h-full overflow-hidden bg-black" style={{ perspective: '1100px' }}>
        <img
          key={imageSrc}
          src={imageSrc}
          alt={alt}
          onLoad={() => onImageReady(imageSrc)}
          onError={() => onImageReady(imageSrc)}
          draggable={false}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover block pointer-events-none transition-transform duration-150"
          style={{
            transform: `scale(1.07) rotateX(${tiltX}deg) rotateY(${tiltY}deg)`,
          }}
        />
      </div>
    );
  }

  return (
    <canvas
      ref={canvasRef}
      aria-label={alt}
      className="w-full h-full block pointer-events-none"
    />
  );
}
