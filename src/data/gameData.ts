import type { ScreamType } from '../lib/audio';

export type RoundMode = 'panorama' | 'point_and_click_simple' | 'point_and_click_house';

export type ArtifactType =
  | 'asylum_plaque'
  | 'quarantine_manifest'
  | 'envelope'
  | 'family_photo'
  | 'newspaper'
  | 'calendar'
  | 'key_note'
  | 'diary_deed';

export interface PanoramaClue {
  id: string;
  x: number; // %
  y: number; // %
  text: string;
  tone: 'normal' | 'haunted';
}

export interface PanoramaEntity {
  id: string;
  image: string;
  topPct: number;
  leftPct: number;
  widthPct: number;
  baseOpacity: number;
  focusOpacity: number;
}

export type HotspotKind = 'clue' | 'scare' | 'door' | 'spooky';

export interface RoomHotspot {
  id: string;
  label: string;
  x: number; // center %
  y: number; // center %
  w: number; // width %
  h: number; // height %
  kind: HotspotKind;
  artifactType?: ArtifactType;
  clueId?: string;
  clueRole?: 'trail' | 'location';
  clueTitle?: string;
  clueText?: string;
  clueSubtext?: string;
  grantsKey?: string;
  targetRoomId?: string;
  entersHouse?: boolean;
  requiresKey?: string;
  lockedMessage?: string;
  scareText?: string;
  scareEntityImg?: string;
  scareScream?: ScreamType;
  spookyMessage?: string;
  spookyEffect?:
    | 'flicker'
    | 'blood_eyes'
    | 'shadow_stairs'
    | 'clock'
    | 'bathtub'
    | 'lightning'
    | 'cabinet'
    | 'mirror_wipe'
    | 'window_watcher'
    | 'porch_steps';
  requiresSecondClickForScare?: boolean;
}

export interface PointClickRoom {
  id: string;
  name: string;
  subtitle: string;
  image: string;
  isExterior?: boolean;
  hotspots: RoomHotspot[];
  stalkerSpot: { x: number; y: number; widthPct: number };
}

export interface GameRound {
  id: number;
  name: string;
  country: string;
  lat: number;
  lng: number;
  mode: RoundMode;
  hauntLevel: 0 | 1 | 2 | 3 | 4;
  modeBadge: string;
  image: string;
  dossier: string;
  scatteredClues?: PanoramaClue[];
  entities?: PanoramaEntity[];
  rooms?: PointClickRoom[];
  totalClues: number;
  introHint: string;
}

export interface RoundResult {
  roundId: number;
  name: string;
  country: string;
  guessLat: number;
  guessLng: number;
  actualLat: number;
  actualLng: number;
  distanceKm: number;
  score: number;
  cluesFound: number;
  totalClues: number;
}

// 6 Unique Terrifying Ghosts + Drowned Bathtub Head + 1974 Family Portrait!
export const ENTITY_IMG_1 = '/assets/extracted/entity_1.jpg';
export const ENTITY_IMG_2 = '/assets/extracted/entity_2.jpg';
export const GHOST_HOLLOW_NUN = '/assets/images/ghost_hollow_nun_1796205090015.jpg';
export const GHOST_MIRROR_BRIDE = '/assets/images/ghost_mirror_bride_1796205091394.jpg';
export const GHOST_CLOSET_STALKER = '/assets/images/ghost_closet_stalker_1796205092888.jpg';
export const GHOST_TV_STATIC = '/assets/images/ghost_tv_static_1796205095091.jpg';
export const DROWNED_BATHTUB_HEAD = '/assets/images/drowned_head_bathtub_1796207807759.jpg';
export const FAMILY_PHOTO_NORMAL = '/assets/images/family_photo_normal_1796207809279.jpg';

export const ALL_GHOSTS: string[] = [
  GHOST_HOLLOW_NUN,
  GHOST_MIRROR_BRIDE,
  GHOST_CLOSET_STALKER,
  GHOST_TV_STATIC,
  ENTITY_IMG_1,
  ENTITY_IMG_2,
];

const MAP3_PRIPYAT_IMG = '/assets/images/map3_pripyat_creepy_1796207806843.jpg';
const MAP4_CORRIDOR_IMG = '/assets/images/map4_asylum_corridor_1796207805528.jpg';
const MAP4_WARD_IMG = '/assets/images/map4_ward_room_1796201685086.jpg';
const HOUSE_EXTERIOR_IMG = '/assets/images/house_exterior_1796203596044.jpg';
const HOUSE_FOYER_IMG = '/assets/images/house_foyer_1796201685179.jpg';
const HOUSE_LIVING_IMG = '/assets/images/house_living_room_1796201685846.jpg';
const HOUSE_DINING_IMG = '/assets/images/house_dining_room_1796201687101.jpg';
const HOUSE_BATHROOM_IMG = '/assets/images/house_bathroom_1796201689163.jpg';
const HOUSE_BEDROOM_IMG = '/assets/images/house_bedroom_1796201688427.jpg';

export const ROUNDS: GameRound[] = [
  // ═══════════════════════════════════════════════════════════════
  // MAP 1: Hallstatt — Cheerful, but one crack in the postcard
  // ═══════════════════════════════════════════════════════════════
  {
    id: 1,
    name: 'Hallstatt, Austria',
    country: 'Austria',
    lat: 47.562234,
    lng: 13.649262,
    mode: 'panorama',
    hauntLevel: 0,
    modeBadge: 'Street Panorama',
    image: '/assets/extracted/round1_hallstatt.jpg',
    totalClues: 3,
    introHint: 'Drag to look around. Press F for Focus Lens — uncover 3 geographic clues hidden in the scene.',
    scatteredClues: [
      { id: 'r1-1', x: 24, y: 46, text: 'HALLSTATT · UPPER AUSTRIA', tone: 'normal' },
      { id: 'r1-2', x: 54, y: 32, text: 'LAKE HALLSTÄTTER SEE · 47°N', tone: 'normal' },
      { id: 'r1-3', x: 78, y: 62, text: 'SALZKAMMERGUT ALPINE REGION · AUSTRIA', tone: 'normal' },
    ],
    entities: [],
    dossier:
      'Hallstatt, Austria (47.5622° N, 13.6493° E). A sunlit lakeside village in the Salzkammergut Alps — population 780, oldest continuously inhabited settlement in Central Europe. The tour begins here. It seems cheerful.',
  },

  // ═══════════════════════════════════════════════════════════════
  // MAP 2: Gion, Kyoto — Lanterns that watch
  // ═══════════════════════════════════════════════════════════════
  {
    id: 2,
    name: 'Gion, Kyoto, Japan',
    country: 'Japan',
    lat: 35.0034,
    lng: 135.7783,
    mode: 'panorama',
    hauntLevel: 0,
    modeBadge: 'Street Panorama',
    image: '/assets/extracted/round2_kyoto.jpg',
    totalClues: 3,
    introHint: 'A lantern-lit evening stroll. Press F and sweep every shadow — 3 clues wait in the warm light.',
    scatteredClues: [
      { id: 'r2-1', x: 26, y: 42, text: '祇園 · GION DISTRICT · KYOTO', tone: 'normal' },
      { id: 'r2-2', x: 52, y: 66, text: 'HIGASHIYAMA-KU · KYOTO-SHI · JAPAN', tone: 'normal' },
      { id: 'r2-3', x: 77, y: 38, text: 'WEST OF YASAKA JINJA · 35°N · JAPAN', tone: 'normal' },
    ],
    entities: [],
    dossier:
      'Gion District, Kyoto, Japan (35.0034° N, 135.7783° E). A historic lantern-lit hanamachi famed for wooden machiya townhouses and the last geisha district in Japan. The lanterns have never once gone out — not in four hundred years.',
  },

  // ═══════════════════════════════════════════════════════════════
  // MAP 3: Pripyat — The first crack. Something is here with you.
  // ═══════════════════════════════════════════════════════════════
  {
    id: 3,
    name: 'Abandoned Block, Pripyat, Ukraine',
    country: 'Ukraine',
    lat: 51.4083,
    lng: 30.0558,
    mode: 'panorama',
    hauntLevel: 2,
    modeBadge: 'Dead Zone Panorama',
    image: MAP3_PRIPYAT_IMG,
    totalClues: 3,
    introHint: 'The feed cuts to static for a moment. Something feels wrong. Use Focus Lens (F) and sweep every shadow.',
    scatteredClues: [
      { id: 'r3-1', x: 14, y: 31, text: "ВУЛИЦЯ ЛЕНІНА 12 · ПРИП'ЯТЬ · КВІТЕНЬ 1986", tone: 'haunted' },
      { id: 'r3-2', x: 63, y: 40, text: 'ABANDONED FERRIS WHEEL · CHERNOBYL EXCLUSION ZONE', tone: 'haunted' },
      { id: 'r3-3', x: 75, y: 60, text: "NORTH OF KYIV · UKRAINE · 51°24'N · EVACUATED", tone: 'haunted' },
    ],
    entities: [
      {
        id: 'r3-ent1',
        image: GHOST_HOLLOW_NUN,
        topPct: 55,
        leftPct: 5.8,
        widthPct: 9.2,
        baseOpacity: 0.14,
        focusOpacity: 0.88,
      },
      {
        id: 'r3-ent2',
        image: ENTITY_IMG_1,
        topPct: 42,
        leftPct: 82,
        widthPct: 7.4,
        baseOpacity: 0.08,
        focusOpacity: 0.72,
      },
    ],
    dossier:
      "Pripyat, Ukraine (51.4083° N, 30.0558° E). Evacuated ghost town inside the Chernobyl Exclusion Zone — 49,000 residents fled in 1986. Something hollow-eyed stood motionless in the pitch-black stairwell. When you looked again, it was closer.",
  },

  // MAP 4: SIMPLE POINT-AND-CLICK HORROR (Regenerated Asylum Corridor with exact matching props!)
  {
    id: 4,
    name: 'Poveglia Island Asylum, Venice, Italy',
    country: 'Italy',
    lat: 45.3756,
    lng: 12.3446,
    mode: 'point_and_click_simple',
    hauntLevel: 3,
    modeBadge: 'Abandoned Asylum',
    image: MAP4_CORRIDOR_IMG,
    totalClues: 2,
    introHint: 'Your flashlight flickers on. Inspect the corroded ward plaque, then step through the iron door. Something still lives in Cell 6.',
    dossier:
      "Poveglia Island, Venetian Lagoon, Italy (45.3756° N, 12.3446° E). A plague quarantine island turned psychiatric asylum — condemned 1968, sealed 1975. Dr. Carlo Barozzi died in Room 6 after reporting that the patients' reflections had stopped mimicking their movements. His body was found facing the mirror.",
    rooms: [
      {
        id: 'm4-hallway',
        name: 'Isolation Corridor',
        subtitle: '',
        image: MAP4_CORRIDOR_IMG,
        stalkerSpot: { x: 60, y: 38, widthPct: 14 },
        hotspots: [
          {
            id: 'm4-plaque',
            label: 'Read Corroded Ward Plaque',
            x: 17,
            y: 34,
            w: 25,
            h: 42,
            kind: 'clue',
            artifactType: 'asylum_plaque',
            clueId: 'm4-c1',
            clueRole: 'trail',
            clueTitle: 'Ward Intake Order — Stamped POVEGLIA',
            clueText: 'QUARANTINE RECORDS SEALED IN ISOLATION CELL 6 — THROUGH THE IRON DOOR',
            clueSubtext:
              'Pinned behind the rusted sign: a crumbling island transfer order stamped ISOLA DI POVEGLIA — VENEZIA. The final registry was locked inside Cell 6 before the last staff fled.',
          },
          {
            id: 'm4-files',
            label: 'Touch Scattered Patient Files',
            x: 49,
            y: 80,
            w: 30,
            h: 24,
            kind: 'spooky',
            spookyEffect: 'flicker',
            spookyMessage:
              'Every damp chart has the same note scratched across the patient photo: "DO NOT LOOK IN THE MIRROR INSIDE CELL 6." The handwriting gets more frantic on each page.',
          },
          {
            id: 'm4-drain',
            label: 'Look Down at Floor Drain',
            x: 73,
            y: 85,
            w: 18,
            h: 20,
            kind: 'spooky',
            spookyEffect: 'shadow_stairs',
            spookyMessage:
              'Black water seeps up through the grate. Something pale and fingerless presses upward from beneath — then goes completely still.',
          },
          {
            id: 'm4-switch',
            label: 'Pull Rusted Breaker Box',
            x: 84,
            y: 35,
            w: 20,
            h: 36,
            kind: 'spooky',
            spookyEffect: 'shadow_stairs',
            spookyMessage:
              'Sparks crack from dead wiring. The corridor blacks out for two full seconds. When light returns, the shadow at the far end of the hall is four feet closer than before.',
          },
          {
            id: 'm4-door',
            label: 'Force Open the Iron Door',
            x: 45,
            y: 47,
            w: 18,
            h: 48,
            kind: 'door',
            targetRoomId: 'm4-ward',
          },
        ],
      },
      {
        id: 'm4-ward',
        name: 'Isolation Cell 6',
        subtitle: '',
        image: MAP4_WARD_IMG,
        stalkerSpot: { x: 38, y: 42, widthPct: 14 },
        hotspots: [
          {
            id: 'm4-window',
            label: 'Read Quarantine Manifest on Window Sill',
            x: 57,
            y: 34,
            w: 18,
            h: 44,
            kind: 'clue',
            artifactType: 'quarantine_manifest',
            clueId: 'm4-c2',
            clueRole: 'location',
            clueTitle: "Venetian Quarantine Manifest — Final Entry",
            clueText: "ISOLA DI POVEGLIA · LAGUNA VENETA · ITALIA · 45°22'N, 12°20'E",
            clueSubtext:
              "The last shipping manifest wedged beneath the rusted bars: ISOLA DI POVEGLIA, Laguna Veneta, coordinates stamped in the registry seal. Through the fog outside you can see Venice's distant lights. You are on an island.",
          },
          {
            id: 'm4-mirror',
            label: 'Look Into the Cracked Wall Mirror',
            x: 20,
            y: 36,
            w: 12,
            h: 30,
            kind: 'scare',
            requiresSecondClickForScare: true,
            spookyEffect: 'mirror_wipe',
            spookyMessage:
              'Your reflection stares back — but its head turns slightly left while yours stays still. Written in grime: "DR. BAROZZI LOOKED TWICE."',
            scareEntityImg: GHOST_MIRROR_BRIDE,
            scareScream: 'asylum_shriek',
            scareText: 'SHE WAS ALREADY IN THE MIRROR',
          },
          {
            id: 'm4-chair',
            label: 'Touch the Restraint Chair',
            x: 76,
            y: 68,
            w: 20,
            h: 36,
            kind: 'spooky',
            spookyEffect: 'flicker',
            spookyMessage:
              'The leather straps are still buckled. Fresh scratch marks gouge the floor in a circle around the chair — as if whatever was restrained here spun in place for hours.',
          },
          {
            id: 'm4-back',
            label: 'Back to Corridor',
            x: 84,
            y: 48,
            w: 18,
            h: 58,
            kind: 'door',
            targetRoomId: 'm4-hallway',
          },
        ],
      },
    ],
  },

  // ═══════════════════════════════════════════════════════════════
  // MAP 5: Blackwood House — The Halloween Massacre, October 31 1974
  // ═══════════════════════════════════════════════════════════════
  // MAP 5: FULL "THE HOUSE" STORYLINE — THE BLACKWOOD FAMILY MASSACRE (OCTOBER 31, 1974)
  // Uncover all 6 pieces of the Blackwood tragedy to shatter the demonic seal locking the World Map!
  {
    id: 5,
    name: 'Blackwood House — Salem, Massachusetts, USA',
    country: 'United States',
    lat: 42.5195,
    lng: -70.8967,
    mode: 'point_and_click_house',
    hauntLevel: 4,
    modeBadge: 'The Blackwood House',
    image: HOUSE_EXTERIOR_IMG,
    totalClues: 6,
    introHint: 'Enter Blackwood House and uncover every piece of the 1974 tragedy to break the demonic seal.',
    dossier:
      'Blackwood House, 14 Derby Harbor Rd, Salem, Massachusetts, USA (42.5195° N, 70.8967° W). On Halloween night 1974, clockmaker Arthur Blackwood tried to summon his drowned daughter Clara back at 3:07 AM. What crawled out of the bathtub slaughtered the entire family.',
    rooms: [
      {
        id: 'house-exterior',
        name: 'Front Yard',
        subtitle: '',
        image: HOUSE_EXTERIOR_IMG,
        isExterior: true,
        stalkerSpot: { x: 51, y: 20, widthPct: 11 },
        hotspots: [
          {
            id: 'h-front-door',
            label: 'Step Inside Blackwood House',
            x: 51,
            y: 50,
            w: 12,
            h: 26,
            kind: 'door',
            targetRoomId: 'house-foyer',
            entersHouse: true,
          },
          {
            id: 'h-mailbox',
            label: 'Rusted Iron Mailbox',
            x: 22,
            y: 58,
            w: 18,
            h: 24,
            kind: 'spooky',
            spookyEffect: 'flicker',
            spookyMessage:
              'Carved deep into the rusted iron: "BLACKWOOD — DO NOT ENTER AFTER 3:07 AM." The town name was pried cleanly off.',
          },
          {
            id: 'h-upstairs-window',
            label: 'Shattered Upstairs Window',
            x: 51,
            y: 20,
            w: 12,
            h: 18,
            kind: 'spooky',
            spookyEffect: 'window_watcher',
            spookyMessage:
              'Lightning bleaches the porch white. In the upstairs window a pale figure in a soaked nightgown stands perfectly still — its face pressed flat against the glass from the inside.',
          },
          {
            id: 'h-dead-tree',
            label: 'Dead Tree by the Gate',
            x: 86,
            y: 65,
            w: 14,
            h: 36,
            kind: 'spooky',
            spookyEffect: 'flicker',
            spookyMessage:
              'Something carved deep into the bark: "THEY ARE ALL STILL INSIDE. DO NOT OPEN THE DOOR." The cuts are fresh.',
          },
          {
            id: 'h-side-porch',
            label: 'Dark Side Porch',
            x: 70,
            y: 52,
            w: 16,
            h: 26,
            kind: 'spooky',
            spookyEffect: 'porch_steps',
            spookyMessage:
              'Wet barefoot footsteps slap across the rotting porch boards, retreating inside the front doorway.',
          },
        ],
      },
      {
        id: 'house-foyer',
        name: 'Foyer',
        subtitle: '',
        image: HOUSE_FOYER_IMG,
        stalkerSpot: { x: 29, y: 26, widthPct: 14 },
        hotspots: [
          {
            id: 'h-envelopes',
            label: 'Read Scattered Bloodstained Letter',
            x: 56,
            y: 89,
            w: 24,
            h: 16,
            kind: 'clue',
            artifactType: 'envelope',
            clueId: 'h-c1',
            clueRole: 'trail',
            clueTitle: "Evelyn Blackwood's Unsent Letter",
            clueText: 'ARTHUR LOST HIS MIND AFTER CLARA DROWNED — READ THE NEWSPAPER IN THE LIVING ROOM',
            clueSubtext:
              'Written on Oct 29, 1974 in trembling ink. Evelyn begged her sister for help because Arthur kept whispering to the grandfather clock at night.',
          },
          {
            id: 'h-portrait',
            label: 'Inspect Blackwood Family Portrait',
            x: 71,
            y: 33,
            w: 18,
            h: 42,
            kind: 'clue',
            artifactType: 'family_photo',
            clueId: 'h-c2',
            clueRole: 'trail',
            clueTitle: '1974 Blackwood Family Photograph',
            clueText: 'ARTHUR, EVELYN, ELEANOR & LITTLE CLARA — ALL FOUR DEAD INSIDE THIS HOUSE',
            clueSubtext:
              'A faded sepia photograph taken weeks before Halloween 1974. Something behind their eyes is no longer human.',
          },
          {
            id: 'h-stairs',
            label: 'Climb Upstairs to Master Bedroom',
            x: 31,
            y: 44,
            w: 22,
            h: 44,
            kind: 'door',
            targetRoomId: 'house-bedroom',
            requiresKey: 'bedroom-key',
            lockedMessage:
              'The Master Bedroom door at the top of the stairs is bolted from the outside. Eleanor hid the brass key somewhere downstairs.',
          },
          {
            id: 'h-door-living',
            label: 'Enter Living Room',
            x: 94,
            y: 50,
            w: 11,
            h: 68,
            kind: 'door',
            targetRoomId: 'house-living',
          },
          {
            id: 'h-door-dining-left',
            label: 'Walk to Dining Room',
            x: 8,
            y: 56,
            w: 12,
            h: 46,
            kind: 'door',
            targetRoomId: 'house-dining',
          },
        ],
      },
      {
        id: 'house-living',
        name: 'Living Room',
        subtitle: '',
        image: HOUSE_LIVING_IMG,
        stalkerSpot: { x: 54, y: 36, widthPct: 13 },
        hotspots: [
          {
            id: 'h-newspaper',
            label: 'Read Old 1974 Newspaper',
            x: 63,
            y: 84,
            w: 22,
            h: 18,
            kind: 'clue',
            artifactType: 'newspaper',
            clueId: 'h-c3',
            clueRole: 'trail',
            clueTitle: 'The Local Echo — Nov 1, 1974',
            clueText: 'FAMILY SLAUGHTERED AT 3:07 AM — CHECK THE 1974 CALENDAR IN THE DINING ROOM',
            clueSubtext:
              'The masthead city was torn off. Fresh crimson margin ink directs you behind the 1974 calendar in the Dining Room.',
          },
          {
            id: 'h-tv',
            label: 'Touch Dusty CRT Television',
            x: 23,
            y: 46,
            w: 20,
            h: 26,
            kind: 'scare',
            scareEntityImg: GHOST_TV_STATIC,
            scareScream: 'tv_banshee',
            scareText: 'THE STATIC SCREAMED AT YOU',
          },
          {
            id: 'h-clock',
            label: 'Inspect Grandfather Clock',
            x: 68,
            y: 42,
            w: 12,
            h: 52,
            kind: 'spooky',
            spookyEffect: 'clock',
            spookyMessage:
              'DING... DONG... The rusted pendulum swings violently — the hands are frozen at 3:07 AM. Every clock in this house stopped at the same second.',
          },
          {
            id: 'h-rocking-chair',
            label: 'Touch the Empty Rocking Chair',
            x: 42,
            y: 68,
            w: 16,
            h: 24,
            kind: 'spooky',
            spookyEffect: 'flicker',
            spookyMessage:
              'The chair rocks one slow creak forward on its own and stops. A child-sized damp indentation is pressed into the cushion.',
          },
          {
            id: 'h-living-to-dining',
            label: 'Enter Dining Room',
            x: 94,
            y: 54,
            w: 10,
            h: 56,
            kind: 'door',
            targetRoomId: 'house-dining',
          },
          {
            id: 'h-living-to-foyer',
            label: 'Back to Foyer',
            x: 6,
            y: 54,
            w: 10,
            h: 56,
            kind: 'door',
            targetRoomId: 'house-foyer',
          },
        ],
      },
      {
        id: 'house-dining',
        name: 'Dining Room',
        subtitle: '',
        image: HOUSE_DINING_IMG,
        stalkerSpot: { x: 31, y: 34, widthPct: 14 },
        hotspots: [
          {
            id: 'h-calendar',
            label: 'Examine 1974 Wall Calendar',
            x: 89,
            y: 38,
            w: 14,
            h: 32,
            kind: 'clue',
            artifactType: 'calendar',
            clueId: 'h-c4',
            clueRole: 'trail',
            clueTitle: 'October 1974 Wall Calendar',
            clueText: 'BEDROOM KEY HIDDEN BY THE BATHROOM SINK — DO NOT DISTURB THE BATHTUB',
            clueSubtext:
              'October 31 is circled repeatedly in dried blood. Taped behind the page is Eleanor’s hiding spot for the brass Bedroom Key.',
          },
          {
            id: 'h-cabinet',
            label: 'Open Ajar China Cabinet',
            x: 68,
            y: 44,
            w: 20,
            h: 44,
            kind: 'spooky',
            spookyEffect: 'cabinet',
            spookyMessage:
              'CRASH! The wooden cabinet door slams shut by itself — wet pale fingers slipped back into the darkness inside.',
          },
          {
            id: 'h-bulb',
            label: 'Swaying Hanging Bulb',
            x: 41,
            y: 28,
            w: 12,
            h: 20,
            kind: 'spooky',
            spookyEffect: 'flicker',
            spookyMessage:
              'The bare bulb dies... when the filament glows again, dark wet handprints trail toward the Bathroom door.',
          },
          {
            id: 'h-overturned-chair',
            label: 'Overturned Chair at the Table',
            x: 25,
            y: 68,
            w: 20,
            h: 28,
            kind: 'scare',
            scareEntityImg: GHOST_HOLLOW_NUN,
            scareScream: 'corridor_screech',
            scareText: 'EVELYN NEVER LEFT THE TABLE',
          },
          {
            id: 'h-dining-to-bath',
            label: 'Enter Bathroom',
            x: 52,
            y: 42,
            w: 10,
            h: 34,
            kind: 'door',
            targetRoomId: 'house-bathroom',
          },
          {
            id: 'h-dining-to-foyer',
            label: 'Back to Foyer',
            x: 8,
            y: 52,
            w: 12,
            h: 54,
            kind: 'door',
            targetRoomId: 'house-foyer',
          },
        ],
      },
      {
        id: 'house-bathroom',
        name: 'Bathroom',
        subtitle: '',
        image: HOUSE_BATHROOM_IMG,
        stalkerSpot: { x: 74, y: 38, widthPct: 14 },
        hotspots: [
          {
            id: 'h-medicine',
            label: 'Search Medicine Bottles by Sink',
            x: 41,
            y: 57,
            w: 18,
            h: 22,
            kind: 'clue',
            artifactType: 'key_note',
            clueId: 'h-c5',
            clueRole: 'trail',
            grantsKey: 'bedroom-key',
            clueTitle: 'Tarnished Brass Key & Prescription Tag',
            clueText: 'MASTER BEDROOM KEY OBTAINED — UNLOCK THE FINAL ROOM NOW',
            clueSubtext:
              'Hidden behind Arthur’s sedative bottles sits the brass Master Bedroom Key tied to a soaked warning tag.',
          },
          {
            id: 'h-mirror',
            label: 'Wipe Foggy Cracked Mirror',
            x: 37,
            y: 26,
            w: 20,
            h: 36,
            kind: 'scare',
            requiresSecondClickForScare: true,
            spookyEffect: 'mirror_wipe',
            spookyMessage:
              'You wipe the condensation away... written in dark red across the glass: "DO NOT LOOK AGAIN."',
            scareEntityImg: GHOST_MIRROR_BRIDE,
            scareScream: 'mirror_wail',
            scareText: 'SHE SLAMMED AGAINST THE GLASS',
          },
          {
            id: 'h-curtain',
            label: 'Look Into Dark Bathtub',
            x: 78,
            y: 58,
            w: 30,
            h: 46,
            kind: 'spooky',
            spookyEffect: 'bathtub',
            spookyMessage:
              'The murky black bathwater begins rippling... slowly, Clara’s pale drowned head and bony fingers rise above the rim...',
          },
          {
            id: 'h-bath-to-bedroom',
            label: 'Unlock & Enter Master Bedroom',
            x: 92,
            y: 28,
            w: 14,
            h: 40,
            kind: 'door',
            targetRoomId: 'house-bedroom',
            requiresKey: 'bedroom-key',
            lockedMessage:
              'The door to the Master Bedroom is bolted tight. Search the medicine bottles by the Bathroom sink for the brass key.',
          },
          {
            id: 'h-bath-to-dining',
            label: 'Back to Dining Room',
            x: 8,
            y: 52,
            w: 12,
            h: 56,
            kind: 'door',
            targetRoomId: 'house-dining',
          },
        ],
      },
      {
        id: 'house-bedroom',
        name: 'Master Bedroom',
        subtitle: '',
        image: HOUSE_BEDROOM_IMG,
        stalkerSpot: { x: 63, y: 42, widthPct: 16 },
        hotspots: [
          {
            id: 'h-diary',
            label: "Open Eleanor's Diary & Property Deed",
            x: 86,
            y: 72,
            w: 22,
            h: 24,
            kind: 'clue',
            artifactType: 'diary_deed',
            clueId: 'h-c6',
            clueRole: 'location',
            clueTitle: "Eleanor's Final Diary & House Deed",
            clueText: "14 DERBY HARBOR RD · SALEM, MASSACHUSETTS, USA · 42°31'N, 70°53'W",
            clueSubtext:
              'Eleanor’s last entry reveals what really came out of the bathtub—and underneath lies the only surviving County Deed naming Salem, Massachusetts.',
          },
          {
            id: 'h-closet',
            label: 'Peer Into Open Wardrobe',
            x: 64,
            y: 47,
            w: 22,
            h: 56,
            kind: 'scare',
            scareEntityImg: GHOST_CLOSET_STALKER,
            scareScream: 'closet_roar',
            scareText: 'IT LUNGED FROM THE WARDROBE',
          },
          {
            id: 'h-bed',
            label: 'Look Under the Bed',
            x: 50,
            y: 82,
            w: 36,
            h: 20,
            kind: 'scare',
            scareEntityImg: GHOST_MIRROR_BRIDE,
            scareScream: 'mirror_wail',
            scareText: 'SOMETHING GRABBED YOUR ANKLE',
          },
          {
            id: 'h-window',
            label: 'Look Out Stormy Window',
            x: 39,
            y: 32,
            w: 16,
            h: 42,
            kind: 'spooky',
            spookyEffect: 'lightning',
            spookyMessage:
              'BLINDING LIGHTNING CRACKS THE SKY! A pale drowned woman hovers outside the second-story glass, pressing both palms to the rain-soaked pane!',
          },
          {
            id: 'h-bed-to-foyer',
            label: 'Go Downstairs to Foyer',
            x: 8,
            y: 52,
            w: 12,
            h: 56,
            kind: 'door',
            targetRoomId: 'house-foyer',
          },
        ],
      },
    ],
  },
];

export function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export function calculateScore(distanceKm: number): number {
  if (distanceKm < 25) return 5000;
  const score = Math.round(5000 * Math.exp(-distanceKm / 1850));
  return Math.max(0, Math.min(5000, score));
}

export function formatCoords(lat: number, lng: number): string {
  const ns = lat >= 0 ? 'N' : 'S';
  const ew = lng >= 0 ? 'E' : 'W';
  return `${Math.abs(lat).toFixed(2)}° ${ns}, ${Math.abs(lng).toFixed(2)}° ${ew}`;
}

export function getRankTitle(totalScore: number): string {
  if (totalScore >= 21000) return 'Master World Cartographer';
  if (totalScore >= 16500) return 'Fearless Explorer';
  if (totalScore >= 11500) return 'Nightmare Wayfarer';
  if (totalScore >= 6500) return 'Lost Traveler';
  return 'Claimed by the House';
}
