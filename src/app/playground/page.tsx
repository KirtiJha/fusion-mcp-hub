"use client";

import { PlaygroundProvider } from "@/contexts/PlaygroundContext";
import PlaygroundClient from "@/components/playground/PlaygroundClient";
import { Navigation } from "@/components/navigation";
import { Footer } from "@/components/Footer";

export default function PlaygroundPage() {
  return (
    <>
      <Navigation />
      <PlaygroundProvider>
        <PlaygroundClient />
      </PlaygroundProvider>
      <Footer />
    </>
  );
}
