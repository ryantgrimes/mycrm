import { NextRequest, NextResponse } from "next/server";
import { sendEmail } from "@/lib/microsoft-graph";
import { connectToDatabase } from "@/lib/mongodb";
import Activity from "@/models/Activity";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { to, cc, subject, content, contentType } = body;

    await sendEmail({
      subject,
      body: {
        contentType: contentType || "HTML",
        content,
      },
      toRecipients: to.map((addr: string) => ({
        emailAddress: { address: addr },
      })),
      ccRecipients: cc?.map((addr: string) => ({
        emailAddress: { address: addr },
      })),
    });

    await connectToDatabase();
    await Activity.create({
      type: "email_sent",
      title: `Sent email: ${subject}`,
      description: `To: ${to.join(", ")}`,
    });

    return NextResponse.json({ message: "Email sent successfully" });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to send email";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
