"use client";

import { useSession } from "next-auth/react";
import { redirect, useSearchParams } from "next/navigation";
import { ApiTokenManager } from "@/components/settings/ApiTokenManager";
import { LLMConfigManager } from "@/components/settings/LLMConfigManager";
import { Navigation } from "@/components/navigation";
import { Footer } from "@/components/Footer";
import { Key, User, Bell, Shield, Sparkles } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Suspense } from "react";

function SettingsContent() {
  const { data: session, status } = useSession();
  const searchParams = useSearchParams();
  const tabParam = searchParams.get("tab") || "api-tokens";

  // Show loading state
  if (status === "loading") {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-blue-400 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-400">Loading...</p>
        </div>
      </div>
    );
  }

  if (!session?.user) {
    redirect("/login");
  }

  return (
    <div className="min-h-screen">
      <Navigation />

      <div className="relative">
        {/* Hero Section */}
        <section className="pt-24 pb-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h1 className="text-3xl md:text-4xl font-bold text-white mb-4">
                Settings
              </h1>
              <p className="text-slate-400 text-base">
                Manage your account settings and preferences
              </p>
            </div>

            {/* Settings Tabs */}
            <Tabs defaultValue={tabParam} className="space-y-6">
              <TabsList className="bg-slate-800/50 backdrop-blur-xl border border-slate-700/50 p-1">
                <TabsTrigger
                  value="api-tokens"
                  className="flex items-center gap-2 data-[state=active]:bg-slate-700/80 data-[state=active]:text-white"
                >
                  <Key className="w-4 h-4" />
                  API Tokens
                </TabsTrigger>
                <TabsTrigger
                  value="ai-config"
                  className="flex items-center gap-2 data-[state=active]:bg-slate-700/80 data-[state=active]:text-white"
                >
                  <Sparkles className="w-4 h-4" />
                  AI Configuration
                </TabsTrigger>
                <TabsTrigger
                  value="profile"
                  className="flex items-center gap-2 data-[state=active]:bg-slate-700/80 data-[state=active]:text-white"
                >
                  <User className="w-4 h-4" />
                  Profile
                </TabsTrigger>
                <TabsTrigger
                  value="notifications"
                  className="flex items-center gap-2 data-[state=active]:bg-slate-700/80 data-[state=active]:text-white"
                >
                  <Bell className="w-4 h-4" />
                  Notifications
                </TabsTrigger>
                <TabsTrigger
                  value="security"
                  className="flex items-center gap-2 data-[state=active]:bg-slate-700/80 data-[state=active]:text-white"
                >
                  <Shield className="w-4 h-4" />
                  Security
                </TabsTrigger>
              </TabsList>

              {/* API Tokens Tab */}
              <TabsContent value="api-tokens">
                <ApiTokenManager />
              </TabsContent>

              {/* AI Configuration Tab */}
              <TabsContent value="ai-config">
                <LLMConfigManager />
              </TabsContent>

              {/* Profile Tab */}
              <TabsContent value="profile">
                <div className="bg-slate-800/50 backdrop-blur-xl border border-slate-700/50 rounded-lg p-8 text-center">
                  <User className="w-12 h-12 text-slate-600 mx-auto mb-3" />
                  <p className="text-slate-400">Profile settings coming soon</p>
                </div>
              </TabsContent>

              {/* Notifications Tab */}
              <TabsContent value="notifications">
                <div className="bg-slate-800/50 backdrop-blur-xl border border-slate-700/50 rounded-lg p-8 text-center">
                  <Bell className="w-12 h-12 text-slate-600 mx-auto mb-3" />
                  <p className="text-slate-400">
                    Notification settings coming soon
                  </p>
                </div>
              </TabsContent>

              {/* Security Tab */}
              <TabsContent value="security">
                <div className="bg-slate-800/50 backdrop-blur-xl border border-slate-700/50 rounded-lg p-8 text-center">
                  <Shield className="w-12 h-12 text-slate-600 mx-auto mb-3" />
                  <p className="text-slate-400">
                    Security settings coming soon
                  </p>
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </section>
      </div>

      <Footer />
    </div>
  );
}

export default function SettingsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-gray-950 flex items-center justify-center">
          <div className="text-center">
            <div className="w-8 h-8 border-4 border-blue-400 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-gray-400">Loading...</p>
          </div>
        </div>
      }
    >
      <SettingsContent />
    </Suspense>
  );
}
