export type UserProfile = {
  name: string;
  avatarUrl: string;
  isPro: boolean;
};

export type AuthUser = UserProfile & {
  email: string;
};

export type AuthInfo = AuthUser & {
  token: string;
};

export type LoginData = {
  email: string;
  password: string;
};
