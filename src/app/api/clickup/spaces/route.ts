import { NextRequest, NextResponse } from "next/server";
import { getTeams, getSpaces } from "@/lib/clickup";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const teamId = searchParams.get("teamId");

    if (!teamId) {
      // Return teams first so user can select one
      const teams = await getTeams();
      return NextResponse.json({ teams });
    }

    const spaces = await getSpaces(teamId);
    return NextResponse.json({ spaces });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to fetch spaces";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
