import {
  Application,
  Customer,
  Sale,
  AnalysisFilter,
  NotificationSettings,
  Profile,
  ChatMessage,
} from "@/types";
import { getApplications, generateCustomers, generateSales } from "@/lib/mockData";
import { fetchMarketingDataFromApi, hasMarketingApiCredentials } from "@/lib/marketingClient";

/**
 * サーバー上の簡易インメモリストア。
 *
 * 本来はDB（ER図参照）に保存するデータだが、練習用リポジトリでは
 * Node.jsプロセスのメモリ上に保持するだけの簡易実装にしている。
 * サーバーを再起動すると内容はリセットされる。
 */

interface Store {
  applications: Application[] | null;
  customers: Customer[] | null;
  sales: Sale[] | null;
  dataSource: "api" | "mock";
  analysisFilter: AnalysisFilter;
  notificationSettings: NotificationSettings;
  profile: Profile;
  chatHistory: ChatMessage[];
}

const globalForStore = globalThis as unknown as { __pulseboardStore?: Store };

function defaultFilter(): AnalysisFilter {
  const now = new Date();
  const from = new Date(now.getFullYear(), now.getMonth() - 7, 1);
  return {
    applicationIds: [],
    from: from.toISOString().slice(0, 10),
    to: now.toISOString().slice(0, 10),
  };
}

function createDefaultStore(): Store {
  return {
    applications: null,
    customers: null,
    sales: null,
    dataSource: "mock",
    analysisFilter: defaultFilter(),
    notificationSettings: {
      weeklyDigest: true,
      anomalyAlert: true,
    },
    profile: {
      name: "山田 花子",
      email: "demo@pulseboard.app",
    },
    chatHistory: [],
  };
}

function getStore(): Store {
  if (!globalForStore.__pulseboardStore) {
    globalForStore.__pulseboardStore = createDefaultStore();
  }
  return globalForStore.__pulseboardStore;
}

export async function getMarketingData(): Promise<{
  applications: Application[];
  customers: Customer[];
  sales: Sale[];
  source: "api" | "mock";
}> {
  const store = getStore();

  if (store.applications && store.customers && store.sales) {
    return {
      applications: store.applications,
      customers: store.customers,
      sales: store.sales,
      source: store.dataSource,
    };
  }

  let data: { applications: Application[]; customers: Customer[]; sales: Sale[] } | null = null;
  let source: "api" | "mock" = "mock";

  if (hasMarketingApiCredentials()) {
    data = await fetchMarketingDataFromApi();
    if (data) source = "api";
  }

  if (!data) {
    const applications = getApplications();
    const customers = generateCustomers();
    const sales = generateSales(applications, customers);
    data = { applications, customers, sales };
  }

  store.applications = data.applications;
  store.customers = data.customers;
  store.sales = data.sales;
  store.dataSource = source;

  return { ...data, source };
}

export function getAnalysisFilter(): AnalysisFilter {
  return getStore().analysisFilter;
}

export function setAnalysisFilter(partial: Partial<AnalysisFilter>): AnalysisFilter {
  const store = getStore();
  store.analysisFilter = { ...store.analysisFilter, ...partial };
  return store.analysisFilter;
}

export function getNotificationSettings(): NotificationSettings {
  return getStore().notificationSettings;
}

export function updateNotificationSettings(partial: Partial<NotificationSettings>): NotificationSettings {
  const store = getStore();
  store.notificationSettings = { ...store.notificationSettings, ...partial };
  return store.notificationSettings;
}

export function getProfile(): Profile {
  return getStore().profile;
}

export function updateProfile(partial: Partial<Profile>): Profile {
  const store = getStore();
  store.profile = { ...store.profile, ...partial };
  return store.profile;
}

export function getChatHistory(): ChatMessage[] {
  return getStore().chatHistory;
}

export function appendChatMessage(message: ChatMessage): ChatMessage[] {
  const store = getStore();
  store.chatHistory = [...store.chatHistory, message];
  return store.chatHistory;
}

export function clearChatHistory(): void {
  getStore().chatHistory = [];
}
