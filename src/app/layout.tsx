import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { MCPProvider } from "@/contexts/MCPContext";
import { ServersProvider } from "@/contexts/ServersContext";
import { WorkspaceProvider } from "@/contexts/WorkspaceContext";
import { QueryProvider } from "@/providers/QueryProvider";
import { GlobalLoadingIndicator } from "@/components/GlobalLoadingIndicator";
import { FeedbackButton } from "@/components/FeedbackButton";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { Toaster } from "sonner";
import { Toaster as ToasterUI } from "@/components/ui/toaster";
import NextAuthSessionProvider from "@/components/SessionProvider";
import { auth } from "@/auth";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Analytics } from "@vercel/analytics/react";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap", // Prevents FOIT (Flash of Invisible Text)
  preload: true,
  fallback: ['system-ui', 'arial'],
  adjustFontFallback: true, // Reduce layout shift
});

export const metadata: Metadata = {
  title: "Fusion MCP Hub",
  description:
    "AI-powered MCP servers for enterprise development. Streamline your workflow with intelligent automation tools.",
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
    apple: "/favicon.svg",
  },
  openGraph: {
    title: "Fusion MCP Hub",
    description: "AI-powered MCP servers for enterprise development",
    type: "website",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await auth();

  return (
    <html lang="en">
      <body
        className={`${inter.variable} font-sans antialiased min-h-screen bg-gray-950 relative`}
      >
        <NextAuthSessionProvider session={session}>
          {/* Global Hero-style background for entire application */}
          <div className="fixed inset-0 bg-gray-950 z-0">
            {/* Gradient Orbs - optimized with will-change and GPU acceleration */}
            <div className="absolute top-20 left-20 w-72 h-72 bg-gradient-to-r from-blue-500/30 to-purple-500/30 rounded-full blur-3xl animate-pulse-slow optimize-animations"></div>
            <div className="absolute top-40 right-20 w-96 h-96 bg-gradient-to-r from-purple-500/20 to-pink-500/20 rounded-full blur-3xl animate-float optimize-animations"></div>
            <div className="absolute bottom-20 left-1/3 w-64 h-64 bg-gradient-to-r from-cyan-500/25 to-blue-500/25 rounded-full blur-3xl animate-pulse-slow [animation-delay:2s] optimize-animations"></div>

            {/* Grid Pattern - optimized with transform for GPU acceleration */}
            <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,.05)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.05)_1px,transparent_1px)] bg-[size:50px_50px] [mask-image:radial-gradient(ellipse_80%_80%_at_50%_50%,black,transparent)] gpu-accelerated"></div>

            {/* Floating Particles - optimized with CSS containment */}
            <div className="absolute inset-0 contain-layout">
              <div className="absolute top-[20%] left-[15%] w-1 h-1 bg-white/30 rounded-full animate-pulse optimize-animations"></div>
              <div className="absolute top-[40%] left-[80%] w-1 h-1 bg-white/30 rounded-full animate-pulse delay-1000 optimize-animations"></div>
              <div className="absolute top-[60%] left-[15%] w-1 h-1 bg-white/30 rounded-full animate-pulse delay-2000 optimize-animations"></div>
              <div className="absolute top-[30%] left-[70%] w-1 h-1 bg-white/30 rounded-full animate-pulse delay-3000 optimize-animations"></div>
            </div>
          </div>

          {/* Content wrapper with relative positioning */}
          <div className="relative z-10 min-h-screen">
            <GlobalLoadingIndicator />
            <ErrorBoundary>
              <QueryProvider>
                <WorkspaceProvider>
                  <ServersProvider>
                    <MCPProvider>{children}</MCPProvider>
                  </ServersProvider>
                </WorkspaceProvider>
              </QueryProvider>
            </ErrorBoundary>
            <FeedbackButton />
          </div>
          <ToasterUI />
          <Toaster />
          {/* Only load Vercel analytics in production */}
          {process.env.NODE_ENV === "production" && (
            <>
              <SpeedInsights />
              <Analytics />
            </>
          )}
        </NextAuthSessionProvider>
      </body>
    </html>
  );
}
