import type { Metadata } from "next";
import "./globals.css";
import Sidebar from "@/components/Sidebar";

export const metadata: Metadata = {
  title: "MyCRM - Microsoft 365 & ClickUp CRM",
  description:
    "Personal CRM connected to Microsoft 365 and ClickUp for managing contacts, emails, calendar, and tasks.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="font-sans">
        <Sidebar />
        <main className="pl-64">
          <div className="mx-auto max-w-7xl px-6 py-8">{children}</div>
        </main>
      </body>
    </html>
  );
}
