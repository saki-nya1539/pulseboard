/**
 * 練習用の簡易認証まわりの処理。
 * 本番の社内データ連携時は、OAuth等の適切な認証基盤に置き換える想定。
 */

export const SESSION_COOKIE_NAME = "pulseboard_session";

/** デモ用の固定アカウント（実装確認用。本番では絶対にこの方式を使わない） */
const DEMO_EMAIL = "demo@pulseboard.app";
const DEMO_PASSWORD = "pulseboard2026";

export function verifyCredentials(email: string, password: string): boolean {
  return email.trim().toLowerCase() === DEMO_EMAIL && password === DEMO_PASSWORD;
}

/** cookieに保存する値。中身に意味は持たせず、存在確認のみに使う簡易トークン */
export function createSessionToken(email: string): string {
  return Buffer.from(`${email}:${Date.now()}`).toString("base64");
}

export const DEMO_ACCOUNT_HINT = {
  email: DEMO_EMAIL,
  password: DEMO_PASSWORD,
};
