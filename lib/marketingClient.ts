import { Application, Customer, Sale } from "@/types";

/**
 * マーケティング指標（アプリケーション一覧・顧客属性・売上）を取得する社内APIのクライアント。
 *
 * ⚠️ 実際のエンドポイントURL・認証方式・レスポンス形式が共有されたら、このファイル
 * （特に fetchUrl の組み立てと mapToXxx）を実仕様に合わせて書き換えてください。
 * 現状は「環境変数が設定されていれば実APIを叩きに行く」という土台だけを用意した状態です。
 */

interface MarketingApiCredentials {
  baseUrl: string;
  apiKey: string;
}

function getCredentials(): MarketingApiCredentials | null {
  const baseUrl = process.env.MARKETING_API_BASE_URL;
  const apiKey = process.env.MARKETING_API_KEY;
  if (!baseUrl || !apiKey) return null;
  return { baseUrl, apiKey };
}

export function hasMarketingApiCredentials(): boolean {
  return getCredentials() !== null;
}

/**
 * 実APIからアプリケーション・顧客・売上データを取得する。
 * 認証情報が未設定、または通信・パースに失敗した場合は null を返す
 * （呼び出し側でモックデータへのフォールバックを行う）。
 */
export async function fetchMarketingDataFromApi(): Promise<{
  applications: Application[];
  customers: Customer[];
  sales: Sale[];
} | null> {
  const credentials = getCredentials();
  if (!credentials) return null;

  try {
    // TODO: 実際のパス・クエリパラメータに合わせて修正する
    const res = await fetch(`${credentials.baseUrl}/v1/marketing-summary`, {
      headers: {
        Authorization: `Bearer ${credentials.apiKey}`,
        Accept: "application/json",
      },
      cache: "no-store",
    });

    if (!res.ok) {
      console.error(`[marketingClient] APIエラー: status=${res.status}`);
      return null;
    }

    const json = await res.json();
    // TODO: 実レスポンスの形に合わせてマッピングを実装する
    return {
      applications: json.applications ?? [],
      customers: json.customers ?? [],
      sales: json.sales ?? [],
    };
  } catch (error) {
    console.error("[marketingClient] 実APIの呼び出しに失敗しました。モックデータにフォールバックします。", error);
    return null;
  }
}
