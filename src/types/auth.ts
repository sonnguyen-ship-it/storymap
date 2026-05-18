/** Logged-in NetNet profile (maps to feed author fields). */
export type UserProfile = {
  id: string;
  phone: string;
  name: string;
  initials: string;
  avatarBg: string;
  avatarColor: string;
  companyName: string;
  companyCategory: string;
  district: string;
  verified: boolean;
  profileComplete: boolean;
  createdAt: string;
};

export type StoredAccount = UserProfile & {
  /** Device-local credential for demo auth (not sent to server). */
  password: string;
};

export type AuthSession = {
  userId: string;
};
