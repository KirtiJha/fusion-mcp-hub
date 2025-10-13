import { DefaultSession, NextAuthConfig } from "next-auth";
import type { Provider } from "next-auth/providers";
import Google from "next-auth/providers/google";
import Credentials from "next-auth/providers/credentials";
import {
  getUserByEmail,
  verifyPassword,
  updateUserLastLogin,
  createUser,
} from "@/lib/db/users";

declare module "next-auth" {
  /**
   * Returned by `auth`, `useSession`, `getSession` and received as a prop on the `SessionProvider` React Context
   */
  interface Session {
    user: {
      id: string;
      name?: string | null;
      email?: string | null;
      image?: string | null;
      lastLogin?: Date;
      role?: string;
      githubLogin?: string;
      /** The user's access level. */
      /**
       * By default, TypeScript merges new interface properties and overwrites existing ones.
       * In this case, the default session user properties will be overwritten,
       * with the new ones defined above. To keep the default session user properties,
       * you need to add them back into the newly declared interface.
       */
    } & DefaultSession["user"];
    githubAccessToken?: string;
  }
}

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
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      async request(context: any) {
        const url = `${process.env.GITHUB_URL}/login/oauth/access_token`;
        const redirectUri = `${process.env.NEXTAUTH_URL}/api/auth/callback/github`;
        const response = await fetch(url, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            client_id: context.provider.clientId,
            client_secret: context.provider.clientSecret,
            code: context.params.code,
            redirect_uri: redirectUri,
          }),
        });

        const tokens = await response.json();
        return { tokens };
      },
    },
    userinfo: {
      url: `${process.env.GITHUB_URL}/api/v3/user`,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      async request(context: any) {
        const response = await fetch(`${process.env.GITHUB_URL}/api/v3/user`, {
          headers: {
            Authorization: `Bearer ${context.tokens.access_token}`,
            Accept: "application/json",
          },
        });
        return await response.json();
      },
    },
    clientId: process.env.GITHUB_ID ?? "",
    clientSecret: process.env.GITHUB_SECRET ?? "",
    profile(profile) {
      return {
        id: profile.id.toString(),
        name: profile.name || profile.login,
        email: profile.email,
        image: profile.avatar_url,
        login: profile.login,
      };
    },
    allowDangerousEmailAccountLinking: true,
  },
  // Google OAuth Provider
  Google({
    clientId: process.env.GOOGLE_CLIENT_ID ?? "",
    clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? "",
    allowDangerousEmailAccountLinking: true,
  }),
  // Email/Password Credentials Provider
  Credentials({
    name: "credentials",
    credentials: {
      email: { label: "Email", type: "email" },
      password: { label: "Password", type: "password" },
    },
    async authorize(credentials) {
      if (!credentials?.email || !credentials?.password) {
        return null;
      }

      const email = credentials.email as string;
      const password = credentials.password as string;

      try {
        // Verify user credentials (includes account lock and email verification check)
        const isValid = await verifyPassword(email, password);
        if (!isValid) {
          return null;
        }

        // Get user data
        const user = await getUserByEmail(email);
        if (!user) {
          return null;
        }

        // Update last login
        await updateUserLastLogin(email);

        return {
          id: user._id?.toString() || "",
          email: user.email,
          name: user.name,
          image: user.image,
          role: user.role,
        };
      } catch (error) {
        // Return error message for specific cases (account locked, email not verified)
        if (error instanceof Error) {
          console.error("Authorization error:", error.message);
          throw error; // This will be caught by NextAuth
        }
        return null;
      }
    },
  }),
];

const authConfig = {
  basePath: "/api/auth",
  trustHost: true, // Trust the host header in production
  pages: {
    signIn: "/login",
    signOut: "/login",
    error: "/auth/error",
  },
  providers: providers,
  secret: process.env.NEXTAUTH_SECRET,
  session: {
    strategy: "jwt",
    maxAge: parseInt(process.env.TOKEN_EXPIRY ?? "7200"),
  },
  cookies: {
    sessionToken: {
      name: `authjsmcphub.session-token`,
      options: {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
      },
    },
  },
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user;
      const pathname = nextUrl.pathname;
      const isOnProtectedRoute =
        pathname.startsWith("/servers") ||
        pathname.startsWith("/admin") ||
        pathname.startsWith("/community") ||
        pathname.startsWith("/composition") ||
        pathname.startsWith("/custom-server");
      const isOnLogin = pathname === "/login";
      const isOnAdminRoute = pathname.startsWith("/admin");

      // Redirect from login page if already logged in
      if (isLoggedIn && isOnLogin) {
        return Response.redirect(new URL("/", nextUrl as unknown as URL));
      }

      // Always allow access to login page and home page
      if (isOnLogin || pathname === "/") {
        return true;
      }

      // Check admin access
      if (isOnAdminRoute) {
        if (!isLoggedIn) {
          return false;
        }
        // Only allow admin role to access admin routes
        if (auth?.user?.role !== "admin") {
          return Response.redirect(new URL("/", nextUrl as unknown as URL));
        }
        return true;
      }

      // Handle other protected routes
      if (isOnProtectedRoute) {
        return isLoggedIn;
      }

      return true;
    },
    async jwt({ token, account, user, profile }) {
      if (account) {
        if (account.provider === "github") {
          token.githubAccessToken = account.access_token;
          // Store GitHub username in token for session
          if (profile && typeof profile === "object" && "login" in profile) {
            token.githubLogin = profile.login as string;
          }
        }
        if (account.provider === "ibmw3id") {
          token.w3idAccessToken = account.access_token;
        }
      }

      // Get user role from database
      if (token.email) {
        const dbUser = await getUserByEmail(token.email);
        if (dbUser) {
          token.role = dbUser.role;
        }
      }

      // If user object is available (on sign in), use its role
      if (user && typeof user === "object" && "role" in user) {
        token.role = user.role as string;
      }

      return token;
    },
    async session({ session, token }) {
      session.user.id = token.sub ?? "";
      session.githubAccessToken = token.githubAccessToken as string;
      session.user.githubLogin = token.githubLogin as string;
      session.user.role = token.role as string;
      return session;
    },
    async signIn({ account, profile, user }) {
      if (!user?.email) {
        return false;
      }

      // Handle IBM W3ID authentication
      if (account?.provider === "ibmw3id") {
        if (
          Array.isArray(profile?.blueGroups) &&
          profile?.blueGroups.includes(process.env.BLUE_GROUP)
        ) {
          // Check if user exists, if not create one
          const existingUser = await getUserByEmail(user.email);
          if (!existingUser) {
            await createUser({
              name: user.name || "",
              email: user.email,
              role: "user", // Default role, can be changed by admin
              provider: "ibmw3id",
              image: user.image || undefined,
              isActive: true, // OAuth providers are auto-verified
              failedLoginAttempts: 0,
            });
          } else {
            await updateUserLastLogin(user.email);
          }
          return true;
        } else {
          return false;
        }
      }

      // Handle GitHub authentication
      if (account?.provider === "github") {
        if (!account?.access_token) return false;

        try {
          // Allow any IBM user authenticated with GitHub Enterprise
          // Check if user exists, if not create one
          const existingUser = await getUserByEmail(user.email);
          if (!existingUser) {
            await createUser({
              name: user.name || "",
              email: user.email,
              role: "user",
              provider: "github",
              image: user.image || undefined,
              githubLogin: (profile as { login?: string })?.login,
              isActive: true, // OAuth providers are auto-verified
              failedLoginAttempts: 0,
            });
          } else {
            await updateUserLastLogin(user.email);
          }
          return true;
        } catch (error) {
          console.error("GitHub Auth Failed:", error);
          return false;
        }
      }

      // Handle Google authentication
      if (account?.provider === "google") {
        const existingUser = await getUserByEmail(user.email);
        if (!existingUser) {
          await createUser({
            name: user.name || "",
            email: user.email,
            role: "user",
            provider: "google",
            image: user.image || undefined,
            isActive: true, // OAuth providers are auto-verified
            failedLoginAttempts: 0,
          });
        } else {
          await updateUserLastLogin(user.email);
        }
        return true;
      }

      // For credentials provider, user is already validated
      if (account?.provider === "credentials") {
        return true;
      }

      return true;
    },
  },
} satisfies NextAuthConfig;

export default authConfig;

export const providerMap = providers.map((provider) => {
  if (typeof provider === "function") {
    const providerData = provider();
    return { id: providerData.id, name: providerData.name };
  } else {
    return { id: provider.id, name: provider.name };
  }
});
