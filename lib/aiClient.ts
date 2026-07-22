import { generateInsightExplanation, generateChatReply, AiContext } from "@/lib/mockAi";
import { ChatMessage } from "@/types";

/**
 * グラフ解説・チャット相談機能のAIクライアント。
 *
 * ⚠️ 実際のLLM API（OpenAI等）のエンドポイント・認証方式・レスポンス形式が
 * 決まったら、このファイル（特に callLlmApi）を実仕様に合わせて書き換えてください。
 * 現状は「環境変数が設定されていれば実APIを叩きに行く」という土台だけを用意し、
 * 未設定時は lib/mockAi.ts のルールベース模擬AIにフォールバックします。
 */

interface AiCredentials {
  baseUrl: string;
  apiKey: string;
}

function getCredentials(): AiCredentials | null {
  const baseUrl = process.env.AI_API_BASE_URL;
  const apiKey = process.env.AI_API_KEY;
  if (!baseUrl || !apiKey) return null;
  return { baseUrl, apiKey };
}

export function hasAiCredentials(): boolean {
  return getCredentials() !== null;
}

async function callLlmApi(prompt: string): Promise<string | null> {
  const credentials = getCredentials();
  if (!credentials) return null;

  try {
    // TODO: 実際のリクエスト形式（OpenAI Chat Completions等）に合わせて修正する
    const res = await fetch(`${credentials.baseUrl}/v1/chat/completions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${credentials.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messages: [{ role: "user", content: prompt }],
      }),
      cache: "no-store",
    });

    if (!res.ok) {
      console.error(`[aiClient] APIエラー: status=${res.status}`);
      return null;
    }

    const json = await res.json();
    // TODO: 実レスポンスの形に合わせて取り出すキーを修正する
    return json.choices?.[0]?.message?.content ?? null;
  } catch (error) {
    console.error("[aiClient] 実APIの呼び出しに失敗しました。模擬AIにフォールバックします。", error);
    return null;
  }
}

export async function getInsightExplanation(ctx: AiContext): Promise<{ text: string; source: "api" | "mock" }> {
  if (hasAiCredentials()) {
    const prompt = `以下のマーケティング指標データをもとに、日本語で簡潔に分析コメントを書いてください。\n${JSON.stringify(
      ctx
    )}`;
    const apiResult = await callLlmApi(prompt);
    if (apiResult) return { text: apiResult, source: "api" };
  }

  return { text: generateInsightExplanation(ctx), source: "mock" };
}

export async function getChatReply(
  userMessage: string,
  ctx: AiContext,
  history: ChatMessage[]
): Promise<{ text: string; source: "api" | "mock" }> {
  if (hasAiCredentials()) {
    const historyText = history.map((m) => `${m.role}: ${m.content}`).join("\n");
    const prompt = `あなたはマーケティングデータ分析のコンサルタントAIです。以下のデータとこれまでの会話を踏まえて、ユーザーの質問に日本語で答えてください。\n\nデータ: ${JSON.stringify(
      ctx
    )}\n\n会話履歴:\n${historyText}\n\nユーザーの質問: ${userMessage}`;
    const apiResult = await callLlmApi(prompt);
    if (apiResult) return { text: apiResult, source: "api" };
  }

  return { text: generateChatReply(userMessage, ctx), source: "mock" };
}
