import AsyncStorage from "@react-native-async-storage/async-storage";
import type { AuthSession, StoredAccount } from "../types/auth";
import type { ChatMessage, ChatThread } from "../types/messages";

const ACCOUNTS_KEY = "@netnet/accounts";
const SESSION_KEY = "@netnet/session";

export type MessagesStore = {
  threads: ChatThread[];
  messagesByThread: Record<string, ChatMessage[]>;
};

function messagesKey(userId: string) {
  return `@netnet/messages/${userId}`;
}

async function readAccounts(): Promise<Record<string, StoredAccount>> {
  const raw = await AsyncStorage.getItem(ACCOUNTS_KEY);
  if (!raw) return {};
  try {
    return JSON.parse(raw) as Record<string, StoredAccount>;
  } catch {
    return {};
  }
}

async function writeAccounts(accounts: Record<string, StoredAccount>) {
  await AsyncStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
}

export async function loadSession(): Promise<AuthSession | null> {
  const raw = await AsyncStorage.getItem(SESSION_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as AuthSession;
  } catch {
    return null;
  }
}

export async function saveSession(session: AuthSession | null) {
  if (!session) {
    await AsyncStorage.removeItem(SESSION_KEY);
    return;
  }
  await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export async function findAccountByPhone(
  phone: string,
): Promise<StoredAccount | null> {
  const accounts = await readAccounts();
  return Object.values(accounts).find((a) => a.phone === phone) ?? null;
}

export async function getAccountById(
  userId: string,
): Promise<StoredAccount | null> {
  const accounts = await readAccounts();
  return accounts[userId] ?? null;
}

export async function createAccount(
  account: StoredAccount,
): Promise<StoredAccount> {
  const accounts = await readAccounts();
  accounts[account.id] = account;
  await writeAccounts(accounts);
  return account;
}

export async function updateAccount(
  userId: string,
  patch: Partial<StoredAccount>,
): Promise<StoredAccount | null> {
  const accounts = await readAccounts();
  const existing = accounts[userId];
  if (!existing) return null;
  const next = { ...existing, ...patch };
  accounts[userId] = next;
  await writeAccounts(accounts);
  return next;
}

export async function loadMessagesStore(
  userId: string,
): Promise<MessagesStore> {
  const raw = await AsyncStorage.getItem(messagesKey(userId));
  if (!raw) return { threads: [], messagesByThread: {} };
  try {
    return JSON.parse(raw) as MessagesStore;
  } catch {
    return { threads: [], messagesByThread: {} };
  }
}

export async function saveMessagesStore(
  userId: string,
  store: MessagesStore,
) {
  await AsyncStorage.setItem(messagesKey(userId), JSON.stringify(store));
}
