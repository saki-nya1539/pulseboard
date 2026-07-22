import { NextResponse } from "next/server";
import { getMarketingData, getAnalysisFilter } from "@/lib/store";
import { filterSales, getMonthlySales, getLtvByApplication, getDashboardSummary, getAttributeBreakdown } from "@/lib/aggregate";
import { getInsightExplanation } from "@/lib/aiClient";

export const dynamic = "force-dynamic";

export async function GET() {
  const { applications, customers, sales } = await getMarketingData();
  const filter = getAnalysisFilter();
  const filteredSales = filterSales(sales, filter);

  const ctx = {
    summary: getDashboardSummary(filteredSales, applications),
    monthlySales: getMonthlySales(filteredSales),
    ltvByApp: getLtvByApplication(filteredSales, applications),
    attributeBreakdown: getAttributeBreakdown(filteredSales, customers, "ageGroup"),
  };

  const { text, source } = await getInsightExplanation(ctx);
  return NextResponse.json({ text, source });
}
