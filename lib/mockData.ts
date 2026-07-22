import {
  Application,
  Customer,
  Sale,
  AgeGroup,
  Gender,
  Region,
  AcquisitionChannel,
  ALL_AGE_GROUPS,
  ALL_GENDERS,
  ALL_REGIONS,
  ALL_CHANNELS,
} from "@/types";

/**
 * 本来は社内のマーケティング分析基盤（アプリケーション別の売上・顧客データAPI）
 * から取得するデータ。このリポジトリではAPIキーがない状態でも動作確認できるよう、
 * 実行時の日付を基準にそれらしいダミーデータを生成する。
 */

const APPLICATIONS: Application[] = [
  { applicationId: "app_ec", name: "Store+（ECアプリ）", category: "EC" },
  { applicationId: "app_box", name: "Fresh Box（定期便アプリ）", category: "サブスクリプション" },
  { applicationId: "app_fit", name: "FitPass（フィットネス会員アプリ）", category: "会員サービス" },
  { applicationId: "app_study", name: "StudySprint（学習アプリ）", category: "教育" },
];

const AVG_ORDER_VALUE: Record<string, number> = {
  app_ec: 4200,
  app_box: 3200,
  app_fit: 7800,
  app_study: 1800,
};

function pseudoRandom(seed: number): number {
  const x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
}

function pick<T>(arr: T[], seed: number): T {
  return arr[Math.floor(pseudoRandom(seed) * arr.length)];
}

export function getApplications(): Application[] {
  return APPLICATIONS;
}

/** 顧客マスタのダミーデータを生成する（属性は固定シードで決定的に生成） */
export function generateCustomers(count = 60): Customer[] {
  const customers: Customer[] = [];
  const now = new Date();
  let seed = 1000;

  for (let i = 0; i < count; i++) {
    const ageGroup: AgeGroup = pick(ALL_AGE_GROUPS, seed++);
    const gender: Gender = pick(ALL_GENDERS, seed++);
    const region: Region = pick(ALL_REGIONS, seed++);
    const acquisitionChannel: AcquisitionChannel = pick(ALL_CHANNELS, seed++);
    const monthsAgo = Math.floor(pseudoRandom(seed++) * 8);
    const dayOfMonth = 1 + Math.floor(pseudoRandom(seed++) * 27);
    const firstPurchaseDate = new Date(now.getFullYear(), now.getMonth() - monthsAgo, dayOfMonth);

    customers.push({
      customerId: `c_${i}`,
      ageGroup,
      gender,
      region,
      acquisitionChannel,
      firstPurchaseDate: firstPurchaseDate.toISOString(),
    });
  }

  return customers;
}

/** 直近8ヶ月分の売上ダミーデータを生成する */
export function generateSales(applications: Application[], customers: Customer[]): Sale[] {
  const sales: Sale[] = [];
  const now = new Date();
  let seed = 5000;

  for (let monthOffset = 7; monthOffset >= 0; monthOffset--) {
    const monthDate = new Date(now.getFullYear(), now.getMonth() - monthOffset, 1);
    const isCurrentMonth = monthOffset === 0;
    const maxDay = isCurrentMonth ? Math.max(1, now.getDate()) : 27;

    for (const app of applications) {
      const salesCountThisMonth = 8 + Math.floor(pseudoRandom(seed++) * 10); // 8〜17件/月/アプリ

      for (let i = 0; i < salesCountThisMonth; i++) {
        const customer = pick(customers, seed++);
        const day = 1 + Math.floor(pseudoRandom(seed++) * maxDay);
        const date = new Date(monthDate.getFullYear(), monthDate.getMonth(), day);

        // 月ごとに緩やかな成長トレンドを持たせる
        const growthFactor = 1 + (7 - monthOffset) * 0.03;
        const variance = 0.6 + pseudoRandom(seed++) * 0.8;
        const amount = Math.round(AVG_ORDER_VALUE[app.applicationId] * growthFactor * variance);

        sales.push({
          saleId: `sale_${monthOffset}_${app.applicationId}_${i}`,
          applicationId: app.applicationId,
          customerId: customer.customerId,
          amount,
          date: date.toISOString(),
        });
      }
    }
  }

  return sales.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}
