import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useAuth } from "./AuthContext";

type AuthPromptContextValue = {
  visible: boolean;
  requireAuth: (onReady?: () => void) => boolean;
  dismiss: () => void;
};

const AuthPromptContext = createContext<AuthPromptContextValue | null>(null);

export function AuthPromptProvider({ children }: { children: ReactNode }) {
  const { user, profileComplete } = useAuth();
  const [visible, setVisible] = useState(false);
  const pendingRef = useRef<(() => void) | null>(null);

  const dismiss = useCallback(() => {
    setVisible(false);
    pendingRef.current = null;
  }, []);

  const requireAuth = useCallback(
    (onReady?: () => void) => {
      if (user && profileComplete) {
        onReady?.();
        return true;
      }
      pendingRef.current = onReady ?? null;
      setVisible(true);
      return false;
    },
    [user, profileComplete],
  );

  useEffect(() => {
    if (user) setVisible(false);
  }, [user]);

  useEffect(() => {
    if (!user || !profileComplete || !pendingRef.current) return;
    const action = pendingRef.current;
    pendingRef.current = null;
    action();
  }, [user, profileComplete]);

  const value: AuthPromptContextValue = {
    visible,
    requireAuth,
    dismiss,
  };

  return (
    <AuthPromptContext.Provider value={value}>
      {children}
    </AuthPromptContext.Provider>
  );
}

export function useAuthPrompt() {
  const ctx = useContext(AuthPromptContext);
  if (!ctx) {
    throw new Error("useAuthPrompt requires AuthPromptProvider");
  }
  return ctx;
}
