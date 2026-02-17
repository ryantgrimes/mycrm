# MyCRM

A personal CRM built with Next.js that connects to Microsoft 365 (Contacts, Email, Calendar) and ClickUp (Tasks, Lists, Spaces) to help organize and optimize your business connections.

## Tech Stack

- **Next.js 14** with App Router and TypeScript
- **MongoDB** for CRM data storage (contacts, activity logs, settings)
- **Microsoft Graph API** for Microsoft 365 integration
- **ClickUp API v2** for task management integration
- **Tailwind CSS** for styling

## Features

- **Dashboard** - Overview of contacts, recent emails, upcoming events, and activity
- **Contacts** - Manage contacts locally and sync with Microsoft 365
- **Email** - View inbox, sent items, and compose emails via Microsoft 365
- **Calendar** - Week/month view of Microsoft 365 calendar with event creation
- **Tasks** - Browse ClickUp spaces, lists, and tasks in a Kanban board view
- **Settings** - Connect and configure Microsoft 365 and ClickUp integrations

## Getting Started

### Prerequisites

- Node.js 18+
- MongoDB instance (local or Atlas)
- Microsoft Azure AD app registration
- ClickUp API token

### Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy the environment file and fill in your credentials:

   ```bash
   cp .env.example .env
   ```

3. Configure Microsoft 365:
   - Register an app at [Azure Portal](https://portal.azure.com) > Azure Active Directory > App registrations
   - Set redirect URI to `http://localhost:3000/api/auth/callback/microsoft`
   - Grant API permissions: `User.Read`, `Contacts.ReadWrite`, `Mail.ReadWrite`, `Mail.Send`, `Calendars.ReadWrite`
   - Copy the Client ID, Client Secret, and Tenant ID to your `.env`

4. Configure ClickUp:
   - Get your API token from [ClickUp Settings](https://app.clickup.com/settings/apps)
   - Add it to your `.env`

5. Start the development server:

   ```bash
   npm run dev
   ```

6. Open [http://localhost:3000](http://localhost:3000) and go to Settings to connect your accounts.
