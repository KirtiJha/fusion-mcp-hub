import NextAuth from "next-auth";
import authConfig from "./auth.config";

export const { auth: middleware } = NextAuth(authConfig);

export const config = {
  matcher: [
    "/servers/:path*",
    "/admin/:path*",
    "/community/:path*",
    "/composition/:path*",
    "/custom-server/:path*",
  ],
};
