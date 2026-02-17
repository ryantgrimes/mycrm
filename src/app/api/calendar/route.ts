import { NextRequest, NextResponse } from "next/server";
import { getCalendarEvents, createCalendarEvent } from "@/lib/microsoft-graph";
import { connectToDatabase } from "@/lib/mongodb";
import Activity from "@/models/Activity";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const start =
      searchParams.get("start") || new Date().toISOString();
    const end =
      searchParams.get("end") ||
      new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

    const events = await getCalendarEvents(start, end);
    return NextResponse.json({ events });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to fetch calendar events";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const event = await createCalendarEvent({
      subject: body.subject,
      start: {
        dateTime: body.startDateTime,
        timeZone: body.timeZone || "UTC",
      },
      end: {
        dateTime: body.endDateTime,
        timeZone: body.timeZone || "UTC",
      },
      body: body.description
        ? { contentType: "HTML", content: body.description }
        : undefined,
      location: body.location ? { displayName: body.location } : undefined,
      attendees: body.attendees?.map((email: string) => ({
        emailAddress: { address: email },
        type: "required",
      })),
    });

    await connectToDatabase();
    await Activity.create({
      type: "meeting",
      title: `Created event: ${body.subject}`,
      description: `${body.startDateTime} - ${body.endDateTime}`,
    });

    return NextResponse.json(event, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to create event";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
