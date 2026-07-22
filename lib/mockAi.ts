import { DashboardSummary, MonthlySalesPoint, LtvByApplication, AttributeBreakdownItem } from "@/types";

/**
 * 実LLM APIを使わずに、集計済みの数値からそれらしい解説文・チャット応答を
 * ルールベースで生成する模擬AIロジック。
 *
 * 実際のLLM APIキーが設定された場合は lib/aiClient.ts がこちらではなく
 * 本物のAPIを呼び出すため、このファイルは「キー未設定時のフォールバック」
 * および「デモ・オフライン動作用」の役割を持つ。
 */

export interface AiContext {
  summary: DashboardSummary;
  monthlySales: MonthlySalesPoint[];
  ltvByApp: LtvByApplication[];
  attributeBreakdown: AttributeBreakdownItem[];
}

export function generateInsightExplanation(ctx: AiContext): string {
  const { summary, monthlySales, ltvByApp } = ctx;
  const lines: string[] = [];

  const trendDirection = summary.monthOverMonthChangePercent >= 0 ? "増加" : "減少";
  lines.push(
    `今月の売上は¥${summary.totalSales.toLocaleString()}で、先月比${
      summary.monthOverMonthChangePercent >= 0 ? "+" : ""
    }${summary.monthOverMonthChangePercent}%（${trendDirection}傾向）です。`
  );

  if (ltvByApp.length > 0) {
    const top = ltvByApp[0];
    lines.push(
      `平均LTVが最も高いのは「${top.applicationName}」で、1顧客あたり¥${top.avgLtv.toLocaleString()}となっています。全体平均は¥${summary.avgLtv.toLocaleString()}なので、この差が収益の中心を支えていると考えられます。`
    );
  }

  const recentTrend = monthlySales.slice(-3);
  if (recentTrend.length === 3) {
    const [m1, m2, m3] = recentTrend;
    if (m3.amount > m2.amount && m2.amount > m1.amount) {
      lines.push(
        `直近3ヶ月（${m1.label}→${m2.label}→${m3.label}）は連続して売上が伸びており、良い上昇トレンドが継続しています。`
      );
    } else if (m3.amount < m2.amount && m2.amount < m1.amount) {
      lines.push(
        `直近3ヶ月（${m1.label}→${m2.label}→${m3.label}）は連続して売上が減少しています。獲得チャネルや解約要因を確認することをおすすめします。`
      );
    } else {
      lines.push(`直近3ヶ月の売上は横ばい〜小幅な増減で推移しています。`);
    }
  }

  lines.push(
    `今月のアクティブ顧客数は${summary.activeCustomerCount}人、最も売上に貢献しているアプリケーションは「${summary.topApplicationName}」です。`
  );

  return lines.join("\n");
}

const KEYWORD_RULES: { keywords: string[]; respond: (ctx: AiContext) => string }[] = [
  {
    keywords: ["ltv", "顧客生涯価値"],
    respond: (ctx) => {
      if (ctx.ltvByApp.length === 0) return "現在、LTVを計算できるデータがありません。";
      const sorted = [...ctx.ltvByApp].sort((a, b) => b.avgLtv - a.avgLtv);
      const top = sorted[0];
      const bottom = sorted[sorted.length - 1];
      return `平均LTVが最も高いのは「${top.applicationName}」（¥${top.avgLtv.toLocaleString()}／人）、最も低いのは「${bottom.applicationName}」（¥${bottom.avgLtv.toLocaleString()}／人）です。低LTVのアプリケーションは、購入頻度を高める施策（リテンションメール、クロスセルなど）を検討する余地があります。`;
    },
  },
  {
    keywords: ["売上", "セールス", "sales"],
    respond: (ctx) => {
      const last = ctx.monthlySales[ctx.monthlySales.length - 1];
      return `直近の月間売上は¥${last.amount.toLocaleString()}（${last.label}）で、先月比${
        ctx.summary.monthOverMonthChangePercent >= 0 ? "+" : ""
      }${ctx.summary.monthOverMonthChangePercent}%です。トップアプリケーションは「${ctx.summary.topApplicationName}」でした。`;
    },
  },
  {
    keywords: ["顧客", "属性", "customer", "セグメント"],
    respond: (ctx) => {
      if (ctx.attributeBreakdown.length === 0) return "現在、顧客属性データがありません。";
      const top = ctx.attributeBreakdown[0];
      return `現在選択中の分析条件では、「${top.label}」セグメントが売上構成比${top.ratio}%と最も大きい割合を占めています。このセグメント向けの施策を強化すると効果が出やすいと考えられます。`;
    },
  },
  {
    keywords: ["改善", "施策", "アドバイス", "提案", "おすすめ"],
    respond: (ctx) => {
      const trendNote =
        ctx.summary.monthOverMonthChangePercent < 0
          ? "売上が先月より減少傾向にあるため、まずは離脱顧客の傾向を調べ、リテンション施策（クーポン配布・メール再エンゲージメントなど）を優先することをおすすめします。"
          : "売上は堅調に推移しているため、伸びているセグメント・アプリケーションへの追加投資（広告予算の再配分など）を検討する余地があります。";
      return `${trendNote} 特に「${ctx.summary.topApplicationName}」は主要な収益源なので、この体験価値を落とさないことが重要です。`;
    },
  },
];

export function generateChatReply(userMessage: string, ctx: AiContext): string {
  const lower = userMessage.toLowerCase();
  for (const rule of KEYWORD_RULES) {
    if (rule.keywords.some((k) => lower.includes(k.toLowerCase()))) {
      return rule.respond(ctx);
    }
  }

  return `ご質問ありがとうございます。現在のデータでは、今月の売上は¥${ctx.summary.totalSales.toLocaleString()}（先月比${
    ctx.summary.monthOverMonthChangePercent >= 0 ? "+" : ""
  }${ctx.summary.monthOverMonthChangePercent}%）、平均LTVは¥${ctx.summary.avgLtv.toLocaleString()}です。「LTV」「売上」「顧客属性」「改善施策」などのキーワードを含めて聞いていただくと、より詳しい解説ができます。`;
}
