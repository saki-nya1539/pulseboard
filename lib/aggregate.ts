import {
  Sale,
  Customer,
  Application,
  MonthlySalesPoint,
  LtvByApplication,
  AttributeBreakdownItem,
  DashboardSummary,
  AnalysisFilter,
} from "@/types";

function monthKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

/** 分析対象フィルタ（アプリケーション・期間）で売上データを絞り込む */
export function filterSales(sales: Sale[], filter: AnalysisFilter): Sale[] {
  return sales.filter((s) => {
    const inApp = filter.applicationIds.length === 0 || filter.applicationIds.includes(s.applicationId);
    const inFrom = filter.from ? s.date.slice(0, 10) >= filter.from : true;
    const inTo = filter.to ? s.date.slice(0, 10) <= filter.to : true;
    return inApp && inFrom && inTo;
  });
}

export function getMonthlySales(sales: Sale[], monthsBack = 8): MonthlySalesPoint[] {
  const now = new Date();
  const points: MonthlySalesPoint[] = [];

  for (let offset = monthsBack - 1; offset >= 0; offset--) {
    const d = new Date(now.getFullYear(), now.getMonth() - offset, 1);
    const key = monthKey(d);
    const amount = sales
      .filter((s) => monthKey(new Date(s.date)) === key)
      .reduce((sum, s) => sum + s.amount, 0);

    points.push({ month: key, label: `${d.getMonth() + 1}月`, amount });
  }

  return points;
}

export function getLtvByApplication(sales: Sale[], applications: Application[]): LtvByApplication[] {
  return applications
    .map((app) => {
      const appSales = sales.filter((s) => s.applicationId === app.applicationId);
      const customerIds = new Set(appSales.map((s) => s.customerId));
      const total = appSales.reduce((sum, s) => sum + s.amount, 0);
      const customerCount = customerIds.size;

      return {
        applicationId: app.applicationId,
        applicationName: app.name,
        avgLtv: customerCount === 0 ? 0 : Math.round(total / customerCount),
        customerCount,
      };
    })
    .sort((a, b) => b.avgLtv - a.avgLtv);
}

type AttributeDimension = "ageGroup" | "gender" | "region" | "acquisitionChannel";

export function getAttributeBreakdown(
  sales: Sale[],
  customers: Customer[],
  dimension: AttributeDimension
): AttributeBreakdownItem[] {
  const customerMap = new Map(customers.map((c) => [c.customerId, c]));
  const total = sales.reduce((sum, s) => sum + s.amount, 0);

  const byLabel = new Map<string, number>();
  for (const sale of sales) {
    const customer = customerMap.get(sale.customerId);
    if (!customer) continue;
    const label = customer[dimension];
    byLabel.set(label, (byLabel.get(label) ?? 0) + sale.amount);
  }

  return Array.from(byLabel.entries())
    .map(([label, amount]) => ({
      label,
      amount,
      ratio: total === 0 ? 0 : Math.round((amount / total) * 100),
    }))
    .sort((a, b) => b.amount - a.amount);
}

export function getDashboardSummary(
  sales: Sale[],
  applications: Application[]
): DashboardSummary {
  const now = new Date();
  const currentMonth = monthKey(now);
  const previousMonth = monthKey(new Date(now.getFullYear(), now.getMonth() - 1, 1));

  const totalSales = sales
    .filter((s) => monthKey(new Date(s.date)) === currentMonth)
    .reduce((sum, s) => sum + s.amount, 0);

  const previousTotalSales = sales
    .filter((s) => monthKey(new Date(s.date)) === previousMonth)
    .reduce((sum, s) => sum + s.amount, 0);

  const monthOverMonthChangePercent =
    previousTotalSales === 0 ? 0 : Math.round(((totalSales - previousTotalSales) / previousTotalSales) * 100);

  const activeCustomerCount = new Set(
    sales.filter((s) => monthKey(new Date(s.date)) === currentMonth).map((s) => s.customerId)
  ).size;

  const ltvByApp = getLtvByApplication(sales, applications);
  const avgLtv =
    ltvByApp.length === 0
      ? 0
      : Math.round(ltvByApp.reduce((sum, a) => sum + a.avgLtv, 0) / ltvByApp.length);

  const salesByApp = new Map<string, number>();
  for (const s of sales) {
    salesByApp.set(s.applicationId, (salesByApp.get(s.applicationId) ?? 0) + s.amount);
  }
  let topApplicationName = "-";
  let topAmount = -1;
  for (const app of applications) {
    const amount = salesByApp.get(app.applicationId) ?? 0;
    if (amount > topAmount) {
      topAmount = amount;
      topApplicationName = app.name;
    }
  }

  return {
    totalSales,
    previousTotalSales,
    monthOverMonthChangePercent,
    avgLtv,
    activeCustomerCount,
    topApplicationName,
  };
}
