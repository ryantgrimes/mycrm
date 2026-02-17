import { Client } from "@microsoft/microsoft-graph-client";
import { connectToDatabase } from "./mongodb";
import Settings from "@/models/Settings";

async function getAccessToken(): Promise<string | null> {
  await connectToDatabase();
  const settings = await Settings.findOne({ key: "microsoft" });
  if (!settings?.value?.accessToken) {
    return null;
  }
  return settings.value.accessToken;
}

export async function getGraphClient(): Promise<Client | null> {
  const accessToken = await getAccessToken();
  if (!accessToken) return null;

  return Client.init({
    authProvider: (done) => {
      done(null, accessToken);
    },
  });
}

export async function getContacts(top = 50, skip = 0) {
  const client = await getGraphClient();
  if (!client) throw new Error("Microsoft 365 not connected");

  const response = await client
    .api("/me/contacts")
    .top(top)
    .skip(skip)
    .select(
      "displayName,emailAddresses,businessPhones,mobilePhone,companyName,jobTitle,department"
    )
    .orderby("displayName")
    .get();

  return response.value;
}

export async function getContact(id: string) {
  const client = await getGraphClient();
  if (!client) throw new Error("Microsoft 365 not connected");

  return client.api(`/me/contacts/${id}`).get();
}

export async function createContact(contact: {
  givenName: string;
  surname?: string;
  emailAddresses?: { address: string; name?: string }[];
  businessPhones?: string[];
  mobilePhone?: string;
  companyName?: string;
  jobTitle?: string;
}) {
  const client = await getGraphClient();
  if (!client) throw new Error("Microsoft 365 not connected");

  return client.api("/me/contacts").post(contact);
}

export async function getEmails(
  folder = "inbox",
  top = 25,
  skip = 0,
  search?: string
) {
  const client = await getGraphClient();
  if (!client) throw new Error("Microsoft 365 not connected");

  let request = client
    .api(`/me/mailFolders/${folder}/messages`)
    .top(top)
    .skip(skip)
    .select(
      "subject,from,toRecipients,receivedDateTime,bodyPreview,isRead,hasAttachments,importance"
    )
    .orderby("receivedDateTime DESC");

  if (search) {
    request = request.search(`"${search}"`);
  }

  const response = await request.get();
  return response.value;
}

export async function getEmail(id: string) {
  const client = await getGraphClient();
  if (!client) throw new Error("Microsoft 365 not connected");

  return client
    .api(`/me/messages/${id}`)
    .select(
      "subject,from,toRecipients,ccRecipients,receivedDateTime,body,isRead,hasAttachments,importance"
    )
    .get();
}

export async function sendEmail(message: {
  subject: string;
  body: { contentType: "Text" | "HTML"; content: string };
  toRecipients: { emailAddress: { address: string; name?: string } }[];
  ccRecipients?: { emailAddress: { address: string; name?: string } }[];
}) {
  const client = await getGraphClient();
  if (!client) throw new Error("Microsoft 365 not connected");

  return client.api("/me/sendMail").post({ message });
}

export async function markEmailAsRead(id: string) {
  const client = await getGraphClient();
  if (!client) throw new Error("Microsoft 365 not connected");

  return client.api(`/me/messages/${id}`).patch({ isRead: true });
}

export async function getCalendarEvents(
  startDateTime: string,
  endDateTime: string
) {
  const client = await getGraphClient();
  if (!client) throw new Error("Microsoft 365 not connected");

  const response = await client
    .api("/me/calendarview")
    .query({ startDateTime, endDateTime })
    .select(
      "subject,start,end,location,organizer,attendees,isAllDay,bodyPreview,webLink"
    )
    .orderby("start/dateTime")
    .top(100)
    .get();

  return response.value;
}

export async function createCalendarEvent(event: {
  subject: string;
  start: { dateTime: string; timeZone: string };
  end: { dateTime: string; timeZone: string };
  body?: { contentType: "Text" | "HTML"; content: string };
  location?: { displayName: string };
  attendees?: {
    emailAddress: { address: string; name?: string };
    type: "required" | "optional";
  }[];
}) {
  const client = await getGraphClient();
  if (!client) throw new Error("Microsoft 365 not connected");

  return client.api("/me/events").post(event);
}
