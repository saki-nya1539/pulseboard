export interface Application {
  applicationId: string;
  name: string;
  category: string;
}

export type AgeGroup = "10代" | "20代" | "30代" | "40代" | "50代以上";
export type Gender = "男性" | "女性" | "その他";
export type Region = "北海道・東北" | "関東" | "中部" | "近畿" | "中国・四国" | "九州・沖縄";
export type AcquisitionChannel =
  | "SNS広告"
  | "検索広告"
  | "オーガニック検索"
  | "紹介"
  | "メールマーケティング";

export interface Customer {
  customerId: string;
  ageGroup: AgeGroup;
  gender: Gender;
  region: Region;
  acquisitionChannel: AcquisitionChannel;
  firstPurchaseDate: string; // ISO date
}

export interface Sale {
  saleId: string;
  applicationId: string;
  customerId: string;
  amount: number;
  date: string; // ISO date
}

export interface MonthlySalesPoint {
  month: string; // "2026-01"
  label: string; // "1月"
  amount: number;
}

export interface LtvByApplication {
  applicationId: string;
  applicationName: string;
  avgLtv: number;
  customerCount: number;
}

export interface AttributeBreakdownItem {
  label: string;
  amount: number;
  ratio: number;
}

export interface DashboardSummary {
  totalSales: number;
  previousTotalSales: number;
  monthOverMonthChangePercent: number;
  avgLtv: number;
  activeCustomerCount: number;
  topApplicationName: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "ai";
  content: string;
  createdAt: string;
}

export interface AnalysisFilter {
  applicationIds: string[]; // 空配列は「すべて」を意味する
  from: string; // ISO date
  to: string; // ISO date
}

export interface NotificationSettings {
  weeklyDigest: boolean;
  anomalyAlert: boolean;
}

export interface Profile {
  name: string;
  email: string;
}

export const ALL_AGE_GROUPS: AgeGroup[] = ["10代", "20代", "30代", "40代", "50代以上"];
export const ALL_GENDERS: Gender[] = ["男性", "女性", "その他"];
export const ALL_REGIONS: Region[] = [
  "北海道・東北",
  "関東",
  "中部",
  "近畿",
  "中国・四国",
  "九州・沖縄",
];
export const ALL_CHANNELS: AcquisitionChannel[] = [
  "SNS広告",
  "検索広告",
  "オーガニック検索",
  "紹介",
  "メールマーケティング",
];
