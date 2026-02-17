import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import Settings from "@/models/Settings";

export async function GET() {
  try {
    await connectToDatabase();

    const microsoftSettings = await Settings.findOne({ key: "microsoft" });
    const clickupConfigured = !!process.env.CLICKUP_API_TOKEN;

    return NextResponse.json({
      microsoft: {
        connected: !!microsoftSettings?.value?.connected,
        configured: !!(
          process.env.MICROSOFT_CLIENT_ID &&
          process.env.MICROSOFT_CLIENT_SECRET
        ),
      },
      clickup: {
        connected: clickupConfigured,
        configured: clickupConfigured,
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to fetch settings";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { key, value } = body;

    await connectToDatabase();

    await Settings.findOneAndUpdate(
      { key },
      { key, value },
      { upsert: true }
    );

    return NextResponse.json({ message: "Settings updated" });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to update settings";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
