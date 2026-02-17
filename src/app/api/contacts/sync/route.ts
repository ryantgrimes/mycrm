import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { getContacts as getMSContacts } from "@/lib/microsoft-graph";
import Contact from "@/models/Contact";
import Activity from "@/models/Activity";

export async function POST() {
  try {
    await connectToDatabase();

    const msContacts = await getMSContacts(500, 0);
    let created = 0;
    let updated = 0;

    for (const mc of msContacts) {
      const email = mc.emailAddresses?.[0]?.address;
      const phone = mc.businessPhones?.[0] || mc.mobilePhone;

      const existing = await Contact.findOne({ microsoftId: mc.id });

      if (existing) {
        existing.displayName = mc.displayName;
        existing.email = email || existing.email;
        existing.phone = phone || existing.phone;
        existing.company = mc.companyName || existing.company;
        existing.jobTitle = mc.jobTitle || existing.jobTitle;
        await existing.save();
        updated++;
      } else {
        await Contact.create({
          microsoftId: mc.id,
          displayName: mc.displayName,
          email,
          phone,
          company: mc.companyName,
          jobTitle: mc.jobTitle,
        });
        created++;
      }
    }

    await Activity.create({
      type: "contact_added",
      title: `Synced contacts from Microsoft 365: ${created} new, ${updated} updated`,
    });

    return NextResponse.json({
      message: `Synced ${msContacts.length} contacts (${created} new, ${updated} updated)`,
      created,
      updated,
      total: msContacts.length,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to sync contacts";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
