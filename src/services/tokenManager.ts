import { userAuthStore } from '@/store/userAuthStore';

export interface RefreshTokenCookieType {
  token: string;
  expires: Date | string;
}

export const tokenManager = {
  getAccessToken() {
    return userAuthStore.getState().accessToken;
  },
  setAccessToken(token: string) {
    userAuthStore.getState().setTokens({ accessToken: token });
  },
  deleteAccessToken() {
    userAuthStore.getState().clearProfile();
  },
  getRefreshToken() {
    const { refreshToken, refreshTokenExpires } = userAuthStore.getState();
    if (!refreshToken || !refreshTokenExpires) return null;

    return {
      token: refreshToken,
      expires: refreshTokenExpires,
    };
  },
  setRefreshToken({ expires, token }: RefreshTokenCookieType) {
    const expiresDate = new Date(expires);
    userAuthStore.getState().setTokens({
      refreshToken: token,
      refreshTokenExpires: Number.isNaN(expiresDate.getTime())
        ? expires.toString()
        : expiresDate.toUTCString(),
    });
  },
  deleteRefreshToken() {
    userAuthStore.getState().setTokens({ refreshToken: null, refreshTokenExpires: null });
  },
};
