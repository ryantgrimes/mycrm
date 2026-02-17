import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { getContacts as getMSContacts, createContact as createMSContact } from "@/lib/microsoft-graph";
import Contact from "@/models/Contact";
import Activity from "@/models/Activity";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const source = searchParams.get("source") || "local";
    const search = searchParams.get("search") || "";
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "50");

    if (source === "microsoft") {
      const contacts = await getMSContacts(limit, (page - 1) * limit);
      return NextResponse.json({ contacts, source: "microsoft" });
    }

    await connectToDatabase();

    const query: Record<string, unknown> = {};
    if (search) {
      query.$text = { $search: search };
    }

    const contacts = await Contact.find(query)
      .sort({ updatedAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean();

    const total = await Contact.countDocuments(query);

    return NextResponse.json({
      contacts,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to fetch contacts";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { syncToMicrosoft, ...contactData } = body;

    await connectToDatabase();

    const contact = await Contact.create(contactData);

    await Activity.create({
      type: "contact_added",
      contactId: contact._id,
      title: `Added contact: ${contact.displayName}`,
    });

    if (syncToMicrosoft) {
      try {
        const msContact = await createMSContact({
          givenName: contactData.displayName.split(" ")[0],
          surname: contactData.displayName.split(" ").slice(1).join(" ") || undefined,
          emailAddresses: contactData.email
            ? [{ address: contactData.email }]
            : undefined,
          businessPhones: contactData.phone ? [contactData.phone] : undefined,
          companyName: contactData.company || undefined,
          jobTitle: contactData.jobTitle || undefined,
        });
        contact.microsoftId = msContact.id;
        await contact.save();
      } catch {
        // Microsoft sync failed but local contact was created
      }
    }

    return NextResponse.json(contact, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to create contact";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
