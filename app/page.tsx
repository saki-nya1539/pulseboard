"use client";

import { useEffect, useState } from "react";
import {
  Application,
  MonthlySalesPoint,
  LtvByApplication,
  DashboardSummary,
  AttributeBreakdownItem,
} from "@/types";
import { AppShell } from "@/components/AppShell";
import { SummaryCard } from "@/components/SummaryCard";
import { SalesTrendChart } from "@/components/SalesTrendChart";
import { LtvBarChart } from "@/components/LtvBarChart";
import { AttributeBarChart } from "@/components/AttributeBarChart";
import { InsightCard } from "@/components/InsightCard";

interface MetricsResponse {
  applications: Application[];
  monthlySales: MonthlySalesPoint[];
  ltvByApp: LtvByApplication[];
  summary: DashboardSummary;
  byAgeGroup: AttributeBreakdownItem[];
  byRegion: AttributeBreakdownItem[];
  byChannel: AttributeBreakdownItem[];
  source: "api" | "mock";
}

export default function DashboardPage() {
  const [data, setData] = useState<MetricsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/metrics")
      .then((res) => {
        if (!res.ok) throw new Error("データの取得に失敗しました");
        return res.json();
      })
      .then((json: MetricsResponse) => setData(json))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <main className="min-h-screen flex items-center justify-center text-muted">読み込み中...</main>
    );
  }

  if (error || !data) {
    return (
      <main className="min-h-screen flex items-center justify-center text-red-500">
        {error ?? "データの取得に失敗しました"}
      </main>
    );
  }

  const { summary } = data;

  return (
    <AppShell dataSourceBadge={{ source: data.source }}>
      <section className="flex flex-wrap gap-5 mt-6">
        <SummaryCard
          label="今月の売上"
          value={`¥${summary.totalSales.toLocaleString()}`}
          sub={`先月比 ${summary.monthOverMonthChangePercent >= 0 ? "+" : ""}${summary.monthOverMonthChangePercent}%`}
          subColor={summary.monthOverMonthChangePercent >= 0 ? "positive" : "negative"}
        />
        <SummaryCard
          label="平均LTV"
          value={`¥${summary.avgLtv.toLocaleString()}`}
          sub="顧客あたりの生涯価値（全アプリ平均）"
        />
        <SummaryCard
          label="アクティブ顧客数"
          value={`${summary.activeCustomerCount}人`}
          sub={`最多貢献アプリ：${summary.topApplicationName}`}
        />
      </section>

      <section className="mt-5">
        <InsightCard />
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-2 gap-5 mt-5">
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h2 className="font-bold text-ink mb-3">月別売上の推移</h2>
          <SalesTrendChart data={data.monthlySales} />
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h2 className="font-bold text-ink mb-3">アプリケーション別 平均LTV</h2>
          <LtvBarChart data={data.ltvByApp} />
        </div>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-2 gap-5 mt-5 mb-10">
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h2 className="font-bold text-ink mb-3">年代別 売上構成</h2>
          <AttributeBarChart data={data.byAgeGroup} />
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h2 className="font-bold text-ink mb-3">地域別 売上構成</h2>
          <AttributeBarChart data={data.byRegion} />
        </div>
      </section>
    </AppShell>
  );
}
