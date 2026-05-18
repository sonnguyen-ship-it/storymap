import { createContext, useContext, type ReactNode } from "react";
import {
  useMobileFrameMetrics,
  type MobileFrameMetrics,
} from "../hooks/useMobileFrameMetrics";

const MobileFrameContext = createContext<MobileFrameMetrics | null>(null);

export function MobileFrameProvider({ children }: { children: ReactNode }) {
  const metrics = useMobileFrameMetrics();
  return (
    <MobileFrameContext.Provider value={metrics}>
      {children}
    </MobileFrameContext.Provider>
  );
}

export function useMobileFrame(): MobileFrameMetrics {
  const ctx = useContext(MobileFrameContext);
  if (!ctx) {
    throw new Error("useMobileFrame requires MobileFrameProvider");
  }
  return ctx;
}
