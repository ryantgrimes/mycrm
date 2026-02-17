import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import Activity from "@/models/Activity";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get("limit") || "20");
    const contactId = searchParams.get("contactId");

    await connectToDatabase();

    const query: Record<string, unknown> = {};
    if (contactId) query.contactId = contactId;

    const activities = await Activity.find(query)
      .sort({ createdAt: -1 })
      .limit(limit)
      .populate("contactId", "displayName email")
      .lean();

    return NextResponse.json({ activities });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to fetch activities";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
