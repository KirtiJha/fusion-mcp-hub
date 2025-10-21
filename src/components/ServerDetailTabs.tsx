"use client";

import { MotionDiv } from "@/lib/motion";

interface ServerDetailTabsProps {
  activeTab: "overview" | "tools" | "installation" | "testing";
  setActiveTab: (
    tab: "overview" | "tools" | "installation" | "testing"
  ) => void;
}

export default function ServerDetailTabs({
  activeTab,
  setActiveTab,
}: ServerDetailTabsProps) {
  const tabs = [
    { id: "overview", label: "Overview" },
    { id: "tools", label: "Tools" },
    { id: "installation", label: "Installation" },
    // { id: 'testing', label: 'Test Tools' } // Hidden
  ] as const;

  return (
    <div className="bg-gradient-to-r from-slate-900/20 to-slate-800/20 backdrop-blur-xl shadow-lg">
      <div className="max-w-6xl mx-auto px-6">
        <nav className="flex space-x-8">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`relative py-6 px-2 text-sm font-semibold transition-all duration-200 ${
                activeTab === tab.id
                  ? "text-white"
                  : "text-white/60 hover:text-white/80"
              }`}
            >
              {tab.label}
              {activeTab === tab.id && (
                <MotionDiv
                  layoutId="activeTab"
                  className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full shadow-lg"
                  initial={false}
                  transition={{ type: "spring", stiffness: 500, damping: 30 }}
                />
              )}
            </button>
          ))}
        </nav>
      </div>
    </div>
  );
}
