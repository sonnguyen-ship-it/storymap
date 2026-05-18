import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import * as Clipboard from "expo-clipboard";
import {
  createAccount,
  findAccountByPhone,
  getAccountById,
  loadSession,
  saveSession,
  updateAccount,
} from "../lib/authStorage";
import { generateStrongPassword } from "../lib/generatePassword";
import { isValidPhone, normalizePhone } from "../lib/normalizePhone";
import { initialsFromName } from "../data/feedUsers";
import type { StoredAccount, UserProfile } from "../types/auth";

type SignUpResult = {
  password: string;
};

type AuthContextValue = {
  user: UserProfile | null;
  loading: boolean;
  profileComplete: boolean;
  signUp: (phoneRaw: string) => Promise<SignUpResult>;
  signIn: (phoneRaw: string, password: string) => Promise<void>;
  completeProfile: (input: {
    name: string;
    companyName: string;
    companyCategory: string;
    district: string;
  }) => Promise<void>;
  signOut: () => Promise<void>;
  copyPassword: (password: string) => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

function toProfile(account: StoredAccount): UserProfile {
  const { password: _pw, ...profile } = account;
  return profile;
}

function randomAvatarBg() {
  const palette = ["#3c3489", "#085041", "#633806", "#712b13", "#DDE8DD"];
  return palette[Math.floor(Math.random() * palette.length)]!;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const session = await loadSession();
        if (!session) {
          if (!cancelled) setUser(null);
          return;
        }
        const account = await getAccountById(session.userId);
        if (!cancelled) {
          setUser(account ? toProfile(account) : null);
        }
      } catch {
        if (!cancelled) setUser(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const signUp = useCallback(async (phoneRaw: string) => {
    const phone = normalizePhone(phoneRaw);
    if (!isValidPhone(phone)) {
      throw new Error("invalid_phone");
    }
    const existing = await findAccountByPhone(phone);
    if (existing) throw new Error("phone_taken");

    const password = generateStrongPassword();
    const id = `user-${Date.now()}`;
    const account: StoredAccount = {
      id,
      phone,
      password,
      name: "",
      initials: "?",
      avatarBg: randomAvatarBg(),
      avatarColor: "#FAF7F0",
      companyName: "",
      companyCategory: "",
      district: "",
      verified: false,
      profileComplete: false,
      createdAt: new Date().toISOString(),
    };
    await createAccount(account);
    await saveSession({ userId: id });
    setUser(toProfile(account));
    return { password };
  }, []);

  const signIn = useCallback(async (phoneRaw: string, password: string) => {
    const phone = normalizePhone(phoneRaw);
    if (!isValidPhone(phone)) throw new Error("invalid_phone");
    const account = await findAccountByPhone(phone);
    if (!account || account.password !== password) {
      throw new Error("invalid_credentials");
    }
    await saveSession({ userId: account.id });
    setUser(toProfile(account));
  }, []);

  const completeProfile = useCallback(
    async (input: {
      name: string;
      companyName: string;
      companyCategory: string;
      district: string;
    }) => {
      if (!user) return;
      const name = input.name.trim();
      if (!name) throw new Error("name_required");
      const updated = await updateAccount(user.id, {
        name,
        initials: initialsFromName(name),
        companyName: input.companyName.trim(),
        companyCategory: input.companyCategory.trim(),
        district: input.district.trim(),
        profileComplete: true,
      });
      if (updated) setUser(toProfile(updated));
    },
    [user],
  );

  const signOut = useCallback(async () => {
    await saveSession(null);
    setUser(null);
  }, []);

  const copyPassword = useCallback(async (password: string) => {
    await Clipboard.setStringAsync(password);
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      profileComplete: Boolean(user?.profileComplete),
      signUp,
      signIn,
      completeProfile,
      signOut,
      copyPassword,
    }),
    [
      user,
      loading,
      signUp,
      signIn,
      completeProfile,
      signOut,
      copyPassword,
    ],
  );

  return (
    <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth requires AuthProvider");
  return ctx;
}
