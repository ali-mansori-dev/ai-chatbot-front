import env from '@/lib/env';
import axios from 'axios';

export interface RefreshTokenResponsesType {
  data: {
    token: string;
    expires_in: number;
  };
}

export async function refreshTokenRequest(refreshToken: string) {
  return axios.post<RefreshTokenResponsesType>(
    `${env.apiUrl}client/auth/refresh`,
    {},
    {
      headers: {
        Authorization: `Bearer ${refreshToken}`,
        'Content-Type': 'application/json',
      },
    },
  );
}
