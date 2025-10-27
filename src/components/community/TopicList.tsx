"use client";

import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";

interface Topic {
  _id: string;
  title: string;
  excerpt: string;
  createdAt: string;
}

export function TopicList() {
  const [topics, setTopics] = useState<Topic[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    fetch("/api/community/topics")
      .then((r) => r.json())
      .then((json) => {
        if (mounted && json.success) setTopics(json.data || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
    return () => {
      mounted = false;
    };
  }, []);

  if (loading) return <div>Loading topics...</div>;

  return (
    <div className="space-y-3">
      {topics.length === 0 && (
        <div className="text-sm text-gray-400">No topics yet — be the first to start a discussion.</div>
      )}
      {topics.map((t) => (
        <Card key={t._id} className="bg-slate-800/40 border-slate-700">
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-white font-semibold">{t.title}</h3>
                <p className="text-sm text-gray-400 mt-1">{t.excerpt}</p>
              </div>
              <div className="text-xs text-gray-400">{new Date(t.createdAt).toLocaleString()}</div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
