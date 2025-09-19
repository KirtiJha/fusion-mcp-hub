"use client";

import { AdminDashboard } from "@/components/admin/admin-dashboard";
import { Navigation } from "@/components/navigation";
import { Footer } from "@/components/Footer";

export default function AdminPage() {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <div className="relative z-10">
        <AdminDashboard />
      </div>
      <Footer />
    </div>
  );
}
