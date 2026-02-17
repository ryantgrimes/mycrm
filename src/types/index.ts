import "next-auth";

declare module "next-auth" {
  interface Session {
    accessToken?: string;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    accessToken?: string;
    refreshToken?: string;
    expiresAt?: number;
  }
}

// Microsoft Graph types
export interface MSContact {
  id: string;
  displayName: string;
  givenName?: string;
  surname?: string;
  emailAddresses: { address: string; name?: string }[];
  businessPhones: string[];
  mobilePhone?: string;
  companyName?: string;
  jobTitle?: string;
  department?: string;
}

export interface MSEmail {
  id: string;
  subject: string;
  from: {
    emailAddress: { address: string; name: string };
  };
  toRecipients: {
    emailAddress: { address: string; name: string };
  }[];
  ccRecipients?: {
    emailAddress: { address: string; name: string };
  }[];
  receivedDateTime: string;
  bodyPreview: string;
  body?: {
    contentType: string;
    content: string;
  };
  isRead: boolean;
  hasAttachments: boolean;
  importance: string;
}

export interface MSCalendarEvent {
  id: string;
  subject: string;
  start: { dateTime: string; timeZone: string };
  end: { dateTime: string; timeZone: string };
  location?: { displayName: string };
  organizer?: {
    emailAddress: { address: string; name: string };
  };
  attendees?: {
    emailAddress: { address: string; name: string };
    type: string;
    status: { response: string };
  }[];
  isAllDay: boolean;
  bodyPreview?: string;
  webLink?: string;
}

// ClickUp types
export interface CUTeam {
  id: string;
  name: string;
  members: { user: { id: number; username: string; email: string } }[];
}

export interface CUSpace {
  id: string;
  name: string;
  statuses: { status: string; color: string }[];
}

export interface CUList {
  id: string;
  name: string;
  content?: string;
  status?: { status: string; color: string };
  task_count?: number;
  folder?: { id: string; name: string };
  space?: { id: string; name: string };
}

export interface CUTask {
  id: string;
  name: string;
  description?: string;
  status: { status: string; color: string };
  priority?: { id: string; priority: string; color: string };
  assignees: { id: number; username: string; email: string; profilePicture?: string }[];
  due_date?: string;
  date_created: string;
  date_updated: string;
  list: { id: string; name: string };
  folder?: { id: string; name: string };
  space: { id: string };
  tags: { name: string; tag_bg: string; tag_fg: string }[];
  url: string;
}

// CRM-specific types
export interface CRMContact {
  _id: string;
  microsoftId?: string;
  displayName: string;
  email?: string;
  phone?: string;
  company?: string;
  jobTitle?: string;
  notes?: string;
  tags: string[];
  lastContactedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface Activity {
  _id: string;
  type: "email_sent" | "email_received" | "meeting" | "task_created" | "task_completed" | "note" | "contact_added";
  contactId?: string;
  title: string;
  description?: string;
  metadata?: Record<string, unknown>;
  createdAt: Date;
}
