"use client";

import { useEffect, useState } from "react";
import { NotificationSettings, Profile } from "@/types";
import { AppShell } from "@/components/AppShell";

interface SettingsResponse {
  notificationSettings: NotificationSettings;
  profile: Profile;
}

export default function SettingsPage() {
  const [settings, setSettings] = useState<SettingsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [profileDraft, setProfileDraft] = useState<Profile>({ name: "", email: "" });
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileSaved, setProfileSaved] = useState(false);

  useEffect(() => {
    fetch("/api/settings")
      .then((res) => res.json())
      .then((json: SettingsResponse) => {
        setSettings(json);
        setProfileDraft(json.profile);
        setLoading(false);
      });
  }, []);

  async function toggleNotification(key: keyof NotificationSettings) {
    if (!settings) return;
    const next = { ...settings.notificationSettings, [key]: !settings.notificationSettings[key] };
    setSettings({ ...settings, notificationSettings: next });
    await fetch("/api/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ notificationSettings: next }),
    });
  }

  async function handleSaveProfile() {
    setSavingProfile(true);
    try {
      const res = await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profile: profileDraft }),
      });
      if (res.ok) {
        const json = await res.json();
        setSettings((prev) => (prev ? { ...prev, profile: json.profile } : prev));
        setProfileSaved(true);
        setTimeout(() => setProfileSaved(false), 2000);
      }
    } finally {
      setSavingProfile(false);
    }
  }

  if (loading || !settings) {
    return (
      <AppShell>
        <p className="text-sm text-muted mt-6">読み込み中...</p>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <section className="mt-6 mb-10 max-w-2xl space-y-5">
        <h1 className="text-xl font-bold text-ink">設定</h1>

        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="font-bold text-ink mb-4">プロフィール</h2>
          <div className="space-y-3">
            <div>
              <label className="text-xs text-muted block mb-1">名前</label>
              <input
                type="text"
                value={profileDraft.name}
                onChange={(e) => setProfileDraft({ ...profileDraft, name: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
            <div>
              <label className="text-xs text-muted block mb-1">メールアドレス</label>
              <input
                type="email"
                value={profileDraft.email}
                onChange={(e) => setProfileDraft({ ...profileDraft, email: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={handleSaveProfile}
                disabled={savingProfile}
                className="text-xs px-4 py-2 rounded-lg bg-primary text-white font-semibold disabled:opacity-50"
              >
                {savingProfile ? "保存中..." : "保存"}
              </button>
              {profileSaved && <span className="text-xs text-emerald-500">保存しました</span>}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="font-bold text-ink mb-4">通知設定</h2>
          <div className="space-y-4">
            <label className="flex items-center justify-between text-sm cursor-pointer">
              <span>
                週次ダイジェスト
                <span className="block text-xs text-muted mt-0.5">
                  週の売上・LTVサマリーを通知します
                </span>
              </span>
              <input
                type="checkbox"
                checked={settings.notificationSettings.weeklyDigest}
                onChange={() => toggleNotification("weeklyDigest")}
                className="w-4 h-4 accent-primary"
              />
            </label>
            <label className="flex items-center justify-between text-sm cursor-pointer">
              <span>
                異常検知アラート
                <span className="block text-xs text-muted mt-0.5">
                  売上・LTVに急激な変化があった場合に通知します
                </span>
              </span>
              <input
                type="checkbox"
                checked={settings.notificationSettings.anomalyAlert}
                onChange={() => toggleNotification("anomalyAlert")}
                className="w-4 h-4 accent-primary"
              />
            </label>
          </div>
        </div>
      </section>
    </AppShell>
  );
}
