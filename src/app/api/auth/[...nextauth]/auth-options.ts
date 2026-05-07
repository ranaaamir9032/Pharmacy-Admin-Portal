import { type NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import GoogleProvider from 'next-auth/providers/google';
import { env } from '@/env.mjs';
import { backendClient, getBackendApiBaseUrl } from '@/lib/api/backend-client';
import { pagesOptions } from './pages-options';

export const authOptions: NextAuthOptions = {
  debug: true, // Enable debug mode to see detailed logs
  pages: {
    ...pagesOptions,
  },
  session: {
    strategy: 'jwt',
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  callbacks: {
    async session({ session, token }) {
      return {
        ...session,
        user: {
          ...session.user,
          id: token.idToken as string,
        },
      };
    },
    async jwt({ token, user }) {
      if (user) {
        // return user as JWT
        token.user = user;
        token.idToken = user.id;
        token.accessToken = (user as any).accessToken;
      }
      return token;
    },
    async redirect({ url, baseUrl }) {
      // If redirecting to dashboard, allow it
      if (url.includes('/dashboard')) {
        return url;
      }
      return baseUrl;
    },
  },
  providers: [
    CredentialsProvider({
      id: 'credentials',
      name: 'Credentials',
      credentials: {},
      async authorize(credentials: any) {
        try {
          if (!credentials?.email || !credentials?.password) {
            console.error('[AUTH] Missing email or password');
            return null;
          }

          console.log('[AUTH] Attempting login for:', credentials.email);
          console.log('[AUTH] Backend login URL:', `${getBackendApiBaseUrl()}/auth/login`);
          
          // Call backend API for authentication
          const result = await backendClient.login({
            email: credentials.email,
            password: credentials.password,
          });

          console.log('[AUTH] Backend response received:', JSON.stringify(result, null, 2));

          if (!result) {
            console.error('[AUTH] No response from backend');
            return null;
          }

          // Handle your backend's response format:
          // { success: true, message: "...", data: { user: {...}, token: "..." } }
          let token: string | undefined;
          let user: any;

          // Check for your backend's response format
          if (result.data && result.data.user && result.data.token) {
            token = result.data.token;
            user = result.data.user;
          } else {
            // Fallback to other possible formats
            token = result.token || result.data?.token || (result as any).accessToken || (result as any).access_token;
            user = result.user || result.data?.user || result;
          }

          if (!user) {
            console.error('[AUTH] No user in response. Full response:', JSON.stringify(result, null, 2));
            return null;
          }

          if (!token) {
            console.warn('[AUTH] No token in response, but user found. Using user ID as token.');
            token = String(user.id);
          }

          console.log('[AUTH] Login successful for user:', user.email);

          // Handle user name - your backend uses 'fullName' (camelCase)
          const userName = user.fullName || user.name || user.full_name || user.username || user.email || 'User';
          
          return {
            id: String(user.id),
            email: user.email,
            name: userName,
            accessToken: token,
          } as any;
        } catch (error: any) {
          console.error('[AUTH] Error during authorization:', {
            message: error?.message,
            name: error?.name,
            stack: error?.stack?.split('\n').slice(0, 5).join('\n'),
            url: error?.url || `${getBackendApiBaseUrl()}/auth/login`,
          });
          
          // Return null to indicate authentication failed
          return null;
        }
      },
    }),
    GoogleProvider({
      clientId: env.GOOGLE_CLIENT_ID || '',
      clientSecret: env.GOOGLE_CLIENT_SECRET || '',
      allowDangerousEmailAccountLinking: true,
    }),
  ],
};
