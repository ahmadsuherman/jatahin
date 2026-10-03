"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import type { ReactNode } from "react";

interface Bite {
  id: number;
  date: string;
}
const KikiContext = createContext<{
  bite: Bite | null;
  feed: (date: string) => void;
}>({ bite: null, feed: () => {} });

export function KikiProvider({ children }: { children: ReactNode }) {
  const sequence = useRef(0);
  const [queue, setQueue] = useState<Bite[]>([]);
  const feed = useCallback((date: string) => {
    sequence.current++;
    const next = { id: sequence.current, date };
    setQueue((current) => [...current, next]);
  }, []);
  const bite = queue[0] ?? null;
  useEffect(() => {
    if (!bite) return;
    const timer = setTimeout(
      () => setQueue((current) => current.slice(1)),
      1800,
    );
    return () => clearTimeout(timer);
  }, [bite]);
  return (
    <KikiContext.Provider value={{ bite, feed }}>
      {children}
    </KikiContext.Provider>
  );
}

export function useKiki() {
  return useContext(KikiContext);
}
