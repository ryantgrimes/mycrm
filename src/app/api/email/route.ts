import { NextRequest, NextResponse } from "next/server";
import { getEmails, getEmail } from "@/lib/microsoft-graph";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const folder = searchParams.get("folder") || "inbox";
    const id = searchParams.get("id");
    const search = searchParams.get("search") || undefined;
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "25");

    if (id) {
      const email = await getEmail(id);
      return NextResponse.json(email);
    }

    const emails = await getEmails(folder, limit, (page - 1) * limit, search);
    return NextResponse.json({ emails, page });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to fetch emails";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
