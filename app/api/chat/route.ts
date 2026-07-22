import { NextRequest, NextResponse } from "next/server";
import { getMarketingData, getAnalysisFilter, getChatHistory, appendChatMessage, clearChatHistory } from "@/lib/store";
import { filterSales, getMonthlySales, getLtvByApplication, getDashboardSummary, getAttributeBreakdown } from "@/lib/aggregate";
import { getChatReply } from "@/lib/aiClient";
import { ChatMessage } from "@/types";

export const dynamic = "force-dynamic";

async function buildContext() {
  const { applications, customers, sales } = await getMarketingData();
  const filter = getAnalysisFilter();
  const filteredSales = filterSales(sales, filter);

  return {
    summary: getDashboardSummary(filteredSales, applications),
    monthlySales: getMonthlySales(filteredSales),
    ltvByApp: getLtvByApplication(filteredSales, applications),
    attributeBreakdown: getAttributeBreakdown(filteredSales, customers, "ageGroup"),
  };
}

export async function GET() {
  return NextResponse.json({ messages: getChatHistory() });
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const message = typeof body?.message === "string" ? body.message.trim() : "";

  if (!message) {
    return NextResponse.json({ error: "メッセージを入力してください。" }, { status: 400 });
  }

  const userMessage: ChatMessage = {
    id: `msg_${Date.now()}_u`,
    role: "user",
    content: message,
    createdAt: new Date().toISOString(),
  };
  const historyBefore = getChatHistory();
  appendChatMessage(userMessage);

  const ctx = await buildContext();
  const { text, source } = await getChatReply(message, ctx, historyBefore);

  const aiMessage: ChatMessage = {
    id: `msg_${Date.now()}_a`,
    role: "ai",
    content: text,
    createdAt: new Date().toISOString(),
  };
  appendChatMessage(aiMessage);

  return NextResponse.json({ reply: aiMessage, source, messages: getChatHistory() });
}

export async function DELETE() {
  clearChatHistory();
  return NextResponse.json({ ok: true });
}
