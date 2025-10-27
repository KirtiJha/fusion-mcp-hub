"use client";

import { MotionDiv } from "@/lib/motion";
import {
  MessageCircle,
  Users,
  // BookOpen,
  Sparkles,
  // TrendingUp,
} from "lucide-react";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { TopicList } from "./TopicList";
import { Footer } from "@/components/Footer";

export function CommunityPageContent() {
  // discussionCategories intentionally removed; community is driven by user-created topics

  // const communityStats = [
  //   { label: "Active Users", value: "2.5K+", icon: Users },
  //   { label: "Custom Servers", value: "500+", icon: Sparkles },
  //   { label: "Tools Available", value: "238+", icon: BookOpen },
  //   { label: "Growing Fast", value: "+25%", icon: TrendingUp },
  // ];

  // resources handled by sidebar links

  return (
    <div className="min-h-screen bg-background text-white">
      {/* Hero Section */}
      <div className="relative overflow-hidden border-b border-slate-800">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 via-purple-500/5 to-pink-500/10" />
        <div className="relative max-w-6xl mx-auto px-4 py-20">
          <MotionDiv
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center"
          >
            <div className="inline-flex items-center space-x-2 bg-purple-500/10 border border-purple-500/20 rounded-full px-4 py-2 mb-6">
              <Users className="w-4 h-4 text-purple-400" />
              <span className="text-sm text-purple-300">Community Hub</span>
            </div>
            <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 text-transparent bg-clip-text">
              Join the Fusion MCP Community
            </h1>
            <p className="text-xl text-gray-400 max-w-3xl mx-auto mb-8">
              A place to discuss, get help, and share best practices. Start a
              topic, comment, and help others — all conversations are available
              to logged-in users.
            </p>
          </MotionDiv>
          {/* Stats */}
          {/* <MotionDiv
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto mt-12"
          >
            {communityStats.map((stat, index) => (
              <Card
                key={index}
                className="bg-slate-800/50 border-slate-700 text-center"
              >
                <CardContent className="pt-6">
                  <stat.icon className="w-8 h-8 mx-auto mb-2 text-blue-400" />
                  <div className="text-2xl font-bold text-white">
                    {stat.value}
                  </div>
                  <div className="text-sm text-gray-400">{stat.label}</div>
                </CardContent>
              </Card>
            ))}
          </MotionDiv> */}
        </div>
      </div>

      {/* Discussion Categories */}
      <div className="max-w-6xl mx-auto px-4 py-16">
        <MotionDiv
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <h2 className="text-3xl font-bold text-white mb-6 flex items-center">
                <MessageCircle className="w-8 h-8 mr-3 text-purple-400" />
                Community Discussions
              </h2>

              <p className="text-gray-400 mb-6">
                A living discussion board where logged-in users can create
                topics, provide answers, and share best practices. Use the
                button below to start a new topic.
              </p>

              <div className="mb-6 flex items-center justify-between">
                <div className="text-sm text-gray-400">
                  View and participate in recent discussions
                </div>
                <Link
                  href="/community/new"
                  className="text-sm bg-blue-500/20 hover:bg-blue-500/30 text-blue-400 px-3 py-1.5 rounded-lg transition-colors border border-blue-500/30"
                >
                  Start a topic
                </Link>
              </div>

              <TopicList />
            </div>

            <aside className="space-y-6">
              <Card className="bg-slate-800/50 border-slate-700 p-4">
                <CardContent>
                  <h4 className="text-white font-semibold mb-2">
                    Helpful Links
                  </h4>
                  <ul className="text-sm text-gray-400 space-y-2">
                    <li>
                      <Link href="/docs" className="text-blue-400">
                        Documentation
                      </Link>
                    </li>
                    <li>
                      <Link href="/support" className="text-blue-400">
                        Support
                      </Link>
                    </li>
                    <li>
                      <Link
                        href="/settings?tab=feedback"
                        className="text-blue-400"
                      >
                        Submit Feedback
                      </Link>
                    </li>
                  </ul>
                </CardContent>
              </Card>

              {/* <Card className="bg-slate-800/50 border-slate-700 p-4">
                <CardContent>
                  <h4 className="text-white font-semibold mb-2">
                    Community Stats
                  </h4>
                  <div className="text-sm text-gray-400 space-y-1">
                    <div>Active Users: 2.5K+</div>
                    <div>Custom Servers: 500+</div>
                    <div>Tools Available: 238+</div>
                  </div>
                </CardContent>
              </Card> */}
            </aside>
          </div>
        </MotionDiv>

        {/* CTA Section */}
        <MotionDiv
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.2 }}
          className="mt-16 bg-gradient-to-br from-blue-600/20 to-purple-600/20 border border-blue-500/30 rounded-xl p-8 text-center"
        >
          <Sparkles className="w-12 h-12 mx-auto mb-4 text-purple-400" />
          <h3 className="text-2xl font-bold text-white mb-4">
            Have Feedback or Ideas?
          </h3>
          <p className="text-gray-300 mb-6 max-w-2xl mx-auto">
            We value your input! Use the feedback system to report bugs, request
            features, or suggest improvements — or start a discussion right here
            in the community.
          </p>
          <Link
            href="/settings?tab=feedback"
            className="inline-flex items-center space-x-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3 rounded-lg hover:shadow-lg hover:shadow-blue-500/25 transition-all"
          >
            <MessageCircle className="w-5 h-5" />
            <span>Share Your Feedback</span>
          </Link>
        </MotionDiv>
      </div>

      <Footer />
    </div>
  );
}
