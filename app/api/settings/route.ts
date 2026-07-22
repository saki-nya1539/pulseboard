import { NextRequest, NextResponse } from "next/server";
import {
  getNotificationSettings,
  updateNotificationSettings,
  getProfile,
  updateProfile,
} from "@/lib/store";

export async function GET() {
  return NextResponse.json({
    notificationSettings: getNotificationSettings(),
    profile: getProfile(),
  });
}

export async function PATCH(req: NextRequest) {
  const body = await req.json().catch(() => null);
  if (!body) {
    return NextResponse.json({ error: "リクエストの形式が正しくありません。" }, { status: 400 });
  }

  if (body.notificationSettings) {
    updateNotificationSettings(body.notificationSettings);
  }
  if (body.profile) {
    updateProfile(body.profile);
  }

  return NextResponse.json({
    notificationSettings: getNotificationSettings(),
    profile: getProfile(),
  });
}
