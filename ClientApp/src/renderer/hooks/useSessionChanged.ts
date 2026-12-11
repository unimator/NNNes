import { useEffect } from 'react';
import type { Session } from '../../electron/emulator/session';

export function useSessionChanged(handler: (s: Session | null) => void) {
  useEffect(() => {
    const unsubscribe = window.emulator.onSessionChanged(handler);
    return unsubscribe;
  }, [handler]);
}
