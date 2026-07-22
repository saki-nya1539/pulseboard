"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface InsightResponse {
  text: string;
  source: "api" | "mock";
}

export function InsightCard() {
  const [insight, setInsight] = useState<InsightResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/insight")
      .then((res) => res.json())
      .then((json: InsightResponse) => setInsight(json))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="bg-gradient-to-br from-[#7C5CFC]/10 to-[#14B8A6]/10 rounded-xl border border-primary/20 p-5">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-primary text-white">AI</span>
          <h2 className="font-bold text-ink">AIによる自動解説</h2>
        </div>
        <Link href="/chat" className="text-xs text-primary hover:underline">
          AIに詳しく聞く →
        </Link>
      </div>
      {loading ? (
        <p className="text-sm text-muted">分析中...</p>
      ) : (
        <p className="text-sm text-ink whitespace-pre-line leading-relaxed">{insight?.text}</p>
      )}
    </div>
  );
}
