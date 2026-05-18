import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

type Value = {
  suppressRootTabs: boolean;
  setSuppressRootTabs: (v: boolean) => void;
};

const TagFocusChromeContext = createContext<Value | null>(null);

export function TagFocusChromeProvider({ children }: { children: ReactNode }) {
  const [suppressRootTabs, setSuppressRootTabs] = useState(false);

  const value = useMemo(
    () => ({ suppressRootTabs, setSuppressRootTabs }),
    [suppressRootTabs],
  );

  return (
    <TagFocusChromeContext.Provider value={value}>
      {children}
    </TagFocusChromeContext.Provider>
  );
}

export function useTagFocusChrome() {
  const ctx = useContext(TagFocusChromeContext);
  if (!ctx)
    throw new Error("useTagFocusChrome missing TagFocusChromeProvider");
  return ctx;
}
