import { NextRequest, NextResponse } from "next/server";
import { getFolders, getLists, getFolderlessLists } from "@/lib/clickup";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const spaceId = searchParams.get("spaceId");
    const folderId = searchParams.get("folderId");

    if (folderId) {
      const lists = await getLists(folderId);
      return NextResponse.json({ lists });
    }

    if (!spaceId) {
      return NextResponse.json(
        { error: "spaceId or folderId is required" },
        { status: 400 }
      );
    }

    // Get both folder lists and folderless lists
    const [folders, folderlessLists] = await Promise.all([
      getFolders(spaceId),
      getFolderlessLists(spaceId),
    ]);

    return NextResponse.json({ folders, folderlessLists });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to fetch lists";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
