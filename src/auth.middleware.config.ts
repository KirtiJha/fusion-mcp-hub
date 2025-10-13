import { NextAuthConfig } from "next-auth";
import type { Provider } from "next-auth/providers";
import Google from "next-auth/providers/google";

// Edge-compatible auth config for middleware (no MongoDB/crypto)
const providers: Provider[] = [
  // IBM W3 SSO Provider
  {
    id: "ibmw3id",
    name: "IBM W3ID",
    type: "oauth",
    authorization: process.env.AUTHORIZATION_BASE_URL,
    token: process.env.TOKEN_URL,
    userinfo: process.env.USERINFO_URL,
    clientId: process.env.OIDC_CLIENT_ID,
    clientSecret: process.env.OIDC_CLIENT_SECRET,
    issuer: process.env.ISSUER_URL,
    profile(profile) {
      return {
        id: profile.sub,
        name: profile.name,
        email: profile.email,
        image: profile.uid,
      };
    },
    allowDangerousEmailAccountLinking: true,
  },
  // GitHub Enterprise Provider
  {
    id: "github",
    name: "GitHub Enterprise",
    type: "oauth",
    authorization: {
      url: `${process.env.GITHUB_URL}/login/oauth/authorize`,
      params: {
        scope: "read:user user:email read:org repo",
        redirect_uri: `${process.env.NEXTAUTH_URL}/api/auth/callback/github`,
      },
    },
    token: {
      url: `${process.env.GITHUB_URL}/login/oauth/access_token`,
    },
    userinfo: {
      url: `${process.env.GITHUB_URL}/api/v3/user`,
    },
    clientId: process.env.GITHUB_ID,
    clientSecret: process.env.GITHUB_SECRET,
    allowDangerousEmailAccountLinking: true,
  },
  // Google Provider
  Google({
    clientId: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    allowDangerousEmailAccountLinking: true,
  }),
];

export const authMiddlewareConfig: NextAuthConfig = {
  providers,
  secret: process.env.NEXTAUTH_SECRET,
  pages: {
    signIn: "/login",
    error: "/auth/error",
  },
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  cookies: {
    sessionToken: {
      name: `authjsmcphub.session-token`,
      options: {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        secure: process.env.NODE_ENV === "production",
      },
    },
  },
  callbacks: {
    async jwt({ token, user }) {
      // Add role to token on sign in
      if (user && typeof user === "object" && "role" in user) {
        token.role = user.role as string;
      }
      return token;
    },
    async session({ session, token }) {
      // Add role to session
      if (token.role) {
        session.user.role = token.role as string;
      }
      return session;
    },
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user;
      const isOnProtectedRoute = 
        nextUrl.pathname.startsWith("/servers") ||
        nextUrl.pathname.startsWith("/admin") ||
        nextUrl.pathname.startsWith("/community") ||
        nextUrl.pathname.startsWith("/composition") ||
        nextUrl.pathname.startsWith("/custom-server");

      console.log("[Middleware Auth Check]", {
        pathname: nextUrl.pathname,
        isLoggedIn,
        userRole: auth?.user?.role,
        isOnProtectedRoute,
      });

      if (isOnProtectedRoute) {
        if (isLoggedIn) {
          // Check if user is trying to access admin routes
          if (nextUrl.pathname.startsWith("/admin")) {
            const isAdmin = auth.user.role === "admin";
            console.log("[Admin Check]", { role: auth.user.role, isAdmin });
            return isAdmin;
          }
          return true;
        }
        return false; // Redirect unauthenticated users to login page
      }

      return true;
    },
  },
};

export default authMiddlewareConfig;
