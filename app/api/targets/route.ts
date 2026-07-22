import { NextRequest, NextResponse } from "next/server";
import { getAnalysisFilter, setAnalysisFilter, getMarketingData } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  const { applications } = await getMarketingData();
  return NextResponse.json({ filter: getAnalysisFilter(), applications });
}

export async function PATCH(req: NextRequest) {
  const body = await req.json().catch(() => null);
  if (!body) {
    return NextResponse.json({ error: "リクエストの形式が正しくありません。" }, { status: 400 });
  }

  const filter = setAnalysisFilter({
    applicationIds: Array.isArray(body.applicationIds) ? body.applicationIds : undefined,
    from: typeof body.from === "string" ? body.from : undefined,
    to: typeof body.to === "string" ? body.to : undefined,
  });

  return NextResponse.json({ filter });
}
