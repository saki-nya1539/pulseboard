import { NextResponse } from "next/server";
import { getMarketingData, getAnalysisFilter } from "@/lib/store";
import {
  filterSales,
  getMonthlySales,
  getLtvByApplication,
  getDashboardSummary,
  getAttributeBreakdown,
} from "@/lib/aggregate";

// 分析対象設定の変更を毎回反映させるため、静的最適化を無効化する
export const dynamic = "force-dynamic";

export async function GET() {
  const { applications, customers, sales, source } = await getMarketingData();
  const filter = getAnalysisFilter();
  const filteredSales = filterSales(sales, filter);

  const monthlySales = getMonthlySales(filteredSales);
  const ltvByApp = getLtvByApplication(filteredSales, applications);
  const summary = getDashboardSummary(filteredSales, applications);
  const byAgeGroup = getAttributeBreakdown(filteredSales, customers, "ageGroup");
  const byRegion = getAttributeBreakdown(filteredSales, customers, "region");
  const byChannel = getAttributeBreakdown(filteredSales, customers, "acquisitionChannel");

  return NextResponse.json({
    applications,
    filter,
    monthlySales,
    ltvByApp,
    summary,
    byAgeGroup,
    byRegion,
    byChannel,
    source,
  });
}
