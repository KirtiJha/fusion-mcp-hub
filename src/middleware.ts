import NextAuth from "next-auth";
import authMiddlewareConfig from "./auth.middleware.config";

export const { auth: middleware } = NextAuth(authMiddlewareConfig);

export const config = {
  matcher: [
    "/servers/:path*",
    "/admin/:path*",
    "/community/:path*",
    "/composition/:path*",
    "/custom-server/:path*",
    "/workspaces/:path*",
  ],
};
