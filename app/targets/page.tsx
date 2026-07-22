"use client";

import { useEffect, useState } from "react";
import { Application, AnalysisFilter } from "@/types";
import { AppShell } from "@/components/AppShell";

interface TargetsResponse {
  filter: AnalysisFilter;
  applications: Application[];
}

function todayStr(): string {
  return new Date().toISOString().slice(0, 10);
}

function monthsAgoStr(months: number): string {
  const d = new Date();
  d.setMonth(d.getMonth() - months);
  return d.toISOString().slice(0, 10);
}

export default function TargetsPage() {
  const [data, setData] = useState<TargetsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetch("/api/targets")
      .then((res) => res.json())
      .then((json: TargetsResponse) => {
        setData(json);
        setSelectedIds(json.filter.applicationIds);
        setFrom(json.filter.from);
        setTo(json.filter.to);
        setLoading(false);
      });
  }, []);

  function toggleApp(id: string) {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  function applyPreset(months: number) {
    setFrom(monthsAgoStr(months));
    setTo(todayStr());
  }

  async function handleSave() {
    setSaving(true);
    try {
      const res = await fetch("/api/targets", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ applicationIds: selectedIds, from, to }),
      });
      if (res.ok) {
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
      }
    } finally {
      setSaving(false);
    }
  }

  if (loading || !data) {
    return (
      <AppShell>
        <p className="text-sm text-muted mt-6">読み込み中...</p>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <section className="mt-6 mb-10 max-w-2xl">
        <h1 className="text-xl font-bold text-ink mb-1">分析対象設定</h1>
        <p className="text-sm text-muted mb-5">
          ダッシュボード・AIコンサルティングで参照するアプリケーションと期間を設定します。
        </p>

        <div className="bg-white rounded-xl border border-gray-200 p-6 mb-5">
          <h2 className="font-bold text-ink mb-3">対象アプリケーション</h2>
          <p className="text-xs text-muted mb-3">未選択の場合はすべてのアプリケーションが対象になります。</p>
          <div className="space-y-2">
            {data.applications.map((app) => (
              <label key={app.applicationId} className="flex items-center gap-3 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={selectedIds.includes(app.applicationId)}
                  onChange={() => toggleApp(app.applicationId)}
                  className="w-4 h-4 accent-primary"
                />
                <span className="text-ink">{app.name}</span>
                <span className="text-xs text-muted">（{app.category}）</span>
              </label>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6 mb-5">
          <h2 className="font-bold text-ink mb-3">対象期間</h2>
          <div className="flex gap-2 mb-4">
            <button onClick={() => applyPreset(1)} className="text-xs px-3 py-1.5 rounded-lg border border-gray-300 text-muted hover:border-primary hover:text-primary">
              直近1ヶ月
            </button>
            <button onClick={() => applyPreset(3)} className="text-xs px-3 py-1.5 rounded-lg border border-gray-300 text-muted hover:border-primary hover:text-primary">
              直近3ヶ月
            </button>
            <button onClick={() => applyPreset(8)} className="text-xs px-3 py-1.5 rounded-lg border border-gray-300 text-muted hover:border-primary hover:text-primary">
              全期間（8ヶ月）
            </button>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-muted block mb-1">開始日</label>
              <input
                type="date"
                value={from}
                onChange={(e) => setFrom(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
            <div>
              <label className="text-xs text-muted block mb-1">終了日</label>
              <input
                type="date"
                value={to}
                onChange={(e) => setTo(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleSave}
            disabled={saving}
            className="text-sm px-5 py-2.5 rounded-lg bg-primary text-white font-semibold disabled:opacity-50"
          >
            {saving ? "保存中..." : "この条件を分析に適用する"}
          </button>
          {saved && <span className="text-sm text-emerald-500">保存しました。ダッシュボードに反映されます。</span>}
        </div>
      </section>
    </AppShell>
  );
}
