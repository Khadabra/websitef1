import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { useReducedMotion } from '../hooks/useKieranMotion';

interface CurtainState {
  active: boolean;
  phase: 'in' | 'hold' | 'out';
  label: string;
}

interface RouteCurtainContextValue {
  curtain: CurtainState;
  transitionTo: (to: string, label?: string) => void;
  dismissNow: () => void;
}

const RouteCurtainContext = createContext<RouteCurtainContextValue | null>(null);

export function RouteCurtainProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const reduced = useReducedMotion();
  const [curtain, setCurtain] = useState<CurtainState>({
    active: false,
    phase: 'in',
    label: '',
  });
  const timersRef = useRef<number[]>([]);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  const dismissNow = useCallback(() => {
    clearTimers();
    setCurtain({ active: false, phase: 'out', label: '' });
  }, []);

  const transitionTo = useCallback(
    (to: string, label = 'CIRCUIT DOSSIER') => {
      if (reduced) {
        navigate(to);
        return;
      }

      clearTimers();
      setCurtain({ active: true, phase: 'in', label });

      const tSwap = window.setTimeout(() => {
        navigate(to);
        setCurtain({ active: true, phase: 'hold', label });
      }, 420);

      const tOut = window.setTimeout(() => {
        setCurtain({ active: true, phase: 'out', label });
      }, 1220);

      const tDone = window.setTimeout(() => {
        setCurtain({ active: false, phase: 'out', label: '' });
      }, 1740);

      timersRef.current = [tSwap, tOut, tDone];
    },
    [navigate, reduced]
  );

  return (
    <RouteCurtainContext.Provider value={{ curtain, transitionTo, dismissNow }}>
      {children}
    </RouteCurtainContext.Provider>
  );
}

export function useRouteCurtain() {
  const ctx = useContext(RouteCurtainContext);
  const navigate = useNavigate();
  if (!ctx) {
    return {
      curtain: { active: false, phase: 'out' as const, label: '' },
      transitionTo: (to: string) => navigate(to),
      dismissNow: () => {},
    };
  }
  return ctx;
}
