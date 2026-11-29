import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { SessionUser } from '@/types/content';

interface SessionResponse {
  user: SessionUser | null;
}

export const authApi = createApi({
  reducerPath: 'authApi',
  baseQuery: fetchBaseQuery({
    baseUrl: typeof window === 'undefined' ? 'http://localhost/api/auth/' : `${window.location.origin}/api/auth/`,
    fetchFn: (...args) => fetch(...args),
  }),
  tagTypes: ['Session'],
  endpoints: (build) => ({
    getSession: build.query<SessionResponse, void>({ query: () => 'session', providesTags: ['Session'] }),
    login: build.mutation<SessionResponse, { email: string; password: string; name?: string }>({
      query: (body) => ({ url: 'login', method: 'POST', body }),
      invalidatesTags: ['Session'],
    }),
    logout: build.mutation<SessionResponse, void>({
      query: () => ({ url: 'logout', method: 'POST' }),
      invalidatesTags: ['Session'],
    }),
    updateProfile: build.mutation<SessionResponse, Pick<SessionUser, 'name' | 'bio' | 'avatarColor'>>({
      query: (body) => ({ url: 'session', method: 'PATCH', body }),
      invalidatesTags: ['Session'],
    }),
  }),
});

export const { useGetSessionQuery, useLoginMutation, useLogoutMutation, useUpdateProfileMutation } = authApi;
