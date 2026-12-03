import { useEffect, useEffectEvent } from 'react';

export function useBeamScare(targetId: string | undefined, onScare: (id: string) => void) {
  const triggerScare = useEffectEvent(onScare);

  useEffect(() => {
    if (!targetId) return;
    const timer = setTimeout(() => triggerScare(targetId), 1000);
    return () => clearTimeout(timer);
  }, [targetId]);
}
