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
import NextAuthSessionProvider from "@/components/SessionProvider";
import { auth } from "@/auth";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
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
            {/* Gradient Orbs - exact same as Hero */}
            <div className="absolute top-20 left-20 w-72 h-72 bg-gradient-to-r from-blue-500/30 to-purple-500/30 rounded-full blur-3xl animate-pulse-slow"></div>
            <div className="absolute top-40 right-20 w-96 h-96 bg-gradient-to-r from-purple-500/20 to-pink-500/20 rounded-full blur-3xl animate-float"></div>
            <div className="absolute bottom-20 left-1/3 w-64 h-64 bg-gradient-to-r from-cyan-500/25 to-blue-500/25 rounded-full blur-3xl animate-pulse-slow [animation-delay:2s]"></div>

            {/* Grid Pattern - exact same as Hero */}
            <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,.05)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.05)_1px,transparent_1px)] bg-[size:50px_50px] [mask-image:radial-gradient(ellipse_80%_80%_at_50%_50%,black,transparent)]"></div>

            {/* Floating Particles - simplified version */}
            <div className="absolute inset-0">
              <div className="absolute top-[20%] left-[15%] w-1 h-1 bg-white/30 rounded-full animate-pulse"></div>
              <div className="absolute top-[40%] left-[80%] w-1 h-1 bg-white/30 rounded-full animate-pulse delay-1000"></div>
              <div className="absolute top-[60%] left-[15%] w-1 h-1 bg-white/30 rounded-full animate-pulse delay-2000"></div>
              <div className="absolute top-[30%] left-[70%] w-1 h-1 bg-white/30 rounded-full animate-pulse delay-3000"></div>
              <div className="absolute top-[80%] left-[40%] w-1 h-1 bg-white/30 rounded-full animate-pulse delay-4000"></div>
              <div className="absolute top-[15%] left-[60%] w-1 h-1 bg-white/30 rounded-full animate-pulse delay-500"></div>
              <div className="absolute top-[70%] left-[85%] w-1 h-1 bg-white/30 rounded-full animate-pulse delay-1500"></div>
              <div className="absolute top-[50%] left-[25%] w-1 h-1 bg-white/30 rounded-full animate-pulse delay-2500"></div>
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
          <Toaster />
        </NextAuthSessionProvider>
      </body>
    </html>
  );
}
