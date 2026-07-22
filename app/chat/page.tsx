"use client";

import { useEffect, useRef, useState } from "react";
import { ChatMessage } from "@/types";
import { AppShell } from "@/components/AppShell";

const SUGGESTIONS = [
  "今月のLTVはどうなっていますか？",
  "売上を伸ばすための改善施策を教えて",
  "どの顧客属性が売上に貢献していますか？",
];

export default function ChatPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(true);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch("/api/chat")
      .then((res) => res.json())
      .then((json: { messages: ChatMessage[] }) => setMessages(json.messages))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function sendMessage(text: string) {
    if (!text.trim() || sending) return;
    setSending(true);
    setInput("");

    setMessages((prev) => [
      ...prev,
      { id: `tmp_${Date.now()}`, role: "user", content: text, createdAt: new Date().toISOString() },
    ]);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text }),
      });
      const json = await res.json();
      if (res.ok) {
        setMessages(json.messages);
      }
    } finally {
      setSending(false);
    }
  }

  async function handleClear() {
    await fetch("/api/chat", { method: "DELETE" });
    setMessages([]);
  }

  return (
    <AppShell>
      <section className="mt-6 mb-10 max-w-3xl">
        <div className="flex items-center justify-between mb-1">
          <h1 className="text-xl font-bold text-ink">AIコンサルティング</h1>
          <button onClick={handleClear} className="text-xs text-muted hover:text-red-500">
            会話をクリア
          </button>
        </div>
        <p className="text-sm text-muted mb-5">
          現在の分析対象データをもとに、AIがマーケティング指標について質問に答えます。
        </p>

        <div className="bg-white rounded-xl border border-gray-200 flex flex-col h-[520px]">
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {loading && <p className="text-sm text-muted">読み込み中...</p>}

            {!loading && messages.length === 0 && (
              <div className="text-center text-sm text-muted mt-10">
                <p className="mb-4">気になることを聞いてみましょう。</p>
                <div className="flex flex-col gap-2 items-center">
                  {SUGGESTIONS.map((s) => (
                    <button
                      key={s}
                      onClick={() => sendMessage(s)}
                      className="text-xs px-3 py-1.5 rounded-full border border-primary/30 text-primary hover:bg-primary/5"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((m) => (
              <div key={m.id} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                <div
                  className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-sm whitespace-pre-line leading-relaxed ${
                    m.role === "user" ? "bg-primary text-white" : "bg-[#F1EEFF] text-ink"
                  }`}
                >
                  {m.role === "ai" && (
                    <span className="text-[10px] font-bold text-primary block mb-1">AI</span>
                  )}
                  {m.content}
                </div>
              </div>
            ))}

            {sending && (
              <div className="flex justify-start">
                <div className="max-w-[75%] rounded-2xl px-4 py-2.5 text-sm bg-[#F1EEFF] text-muted">
                  入力中...
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="border-t border-gray-200 p-3 flex gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="質問を入力..."
              className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              className="px-4 py-2 rounded-lg bg-primary text-white text-sm font-semibold disabled:opacity-50"
            >
              送信
            </button>
          </form>
        </div>
      </section>
    </AppShell>
  );
}
