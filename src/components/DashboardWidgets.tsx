"use client";

import { useState, useEffect } from "react";
import {
  Users,
  Mail,
  Calendar,
  CheckSquare,
  ArrowRight,
  Clock,
} from "lucide-react";
import Link from "next/link";
import { format, parseISO } from "date-fns";

interface DashboardData {
  contacts: { total: number };
  recentEmails: {
    id: string;
    subject: string;
    from: { emailAddress: { name: string; address: string } };
    receivedDateTime: string;
    isRead: boolean;
  }[];
  upcomingEvents: {
    id: string;
    subject: string;
    start: { dateTime: string };
    end: { dateTime: string };
    location?: { displayName: string };
  }[];
  recentActivity: {
    _id: string;
    type: string;
    title: string;
    createdAt: string;
  }[];
}

export default function DashboardWidgets() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchDashboard() {
      try {
        const [contactsRes, emailsRes, calendarRes, activityRes] =
          await Promise.allSettled([
            fetch("/api/contacts?limit=1"),
            fetch("/api/email?limit=5"),
            fetch("/api/calendar"),
            fetch("/api/activity?limit=10"),
          ]);

        const contacts =
          contactsRes.status === "fulfilled"
            ? await contactsRes.value.json()
            : { total: 0 };
        const emails =
          emailsRes.status === "fulfilled"
            ? await emailsRes.value.json()
            : { emails: [] };
        const calendar =
          calendarRes.status === "fulfilled"
            ? await calendarRes.value.json()
            : { events: [] };
        const activity =
          activityRes.status === "fulfilled"
            ? await activityRes.value.json()
            : { activities: [] };

        setData({
          contacts: { total: contacts.total || 0 },
          recentEmails: emails.emails || [],
          upcomingEvents: calendar.events || [],
          recentActivity: activity.activities || [],
        });
      } catch {
        // Dashboard will show empty state
      } finally {
        setLoading(false);
      }
    }

    fetchDashboard();
  }, []);

  if (loading) {
    return (
      <div className="grid gap-6">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="card animate-pulse">
              <div className="h-20 bg-gray-100 rounded" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  const stats = [
    {
      name: "Total Contacts",
      value: data?.contacts.total || 0,
      icon: Users,
      href: "/contacts",
      color: "text-blue-600 bg-blue-100",
    },
    {
      name: "Unread Emails",
      value: data?.recentEmails.filter((e) => !e.isRead).length || 0,
      icon: Mail,
      href: "/email",
      color: "text-purple-600 bg-purple-100",
    },
    {
      name: "Upcoming Events",
      value: data?.upcomingEvents.length || 0,
      icon: Calendar,
      href: "/calendar",
      color: "text-green-600 bg-green-100",
    },
    {
      name: "Recent Activities",
      value: data?.recentActivity.length || 0,
      icon: CheckSquare,
      href: "/tasks",
      color: "text-orange-600 bg-orange-100",
    },
  ];

  return (
    <div className="grid gap-6">
      {/* Stats cards */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Link key={stat.name} href={stat.href} className="card hover:shadow-md transition-shadow">
            <div className="flex items-center gap-4">
              <div className={`rounded-lg p-3 ${stat.color}`}>
                <stat.icon className="h-6 w-6" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                <p className="text-sm text-gray-500">{stat.name}</p>
              </div>
            </div>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Recent Emails */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Recent Emails</h3>
            <Link href="/email" className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1">
              View all <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          {data?.recentEmails.length ? (
            <div className="space-y-3">
              {data.recentEmails.slice(0, 5).map((email) => (
                <div
                  key={email.id}
                  className={`flex items-start gap-3 rounded-lg p-3 ${
                    email.isRead ? "bg-white" : "bg-blue-50"
                  }`}
                >
                  <Mail className="h-5 w-5 mt-0.5 text-gray-400 flex-shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className={`text-sm truncate ${email.isRead ? "text-gray-700" : "font-semibold text-gray-900"}`}>
                      {email.subject || "(No subject)"}
                    </p>
                    <p className="text-xs text-gray-500 truncate">
                      {email.from.emailAddress.name || email.from.emailAddress.address}
                    </p>
                  </div>
                  <span className="text-xs text-gray-400 whitespace-nowrap">
                    {format(parseISO(email.receivedDateTime), "MMM d")}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-500 py-4 text-center">
              Connect Microsoft 365 to see your emails
            </p>
          )}
        </div>

        {/* Upcoming Events */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Upcoming Events</h3>
            <Link href="/calendar" className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1">
              View all <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          {data?.upcomingEvents.length ? (
            <div className="space-y-3">
              {data.upcomingEvents.slice(0, 5).map((event) => (
                <div key={event.id} className="flex items-start gap-3 rounded-lg p-3 bg-white">
                  <Calendar className="h-5 w-5 mt-0.5 text-green-500 flex-shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-gray-900 truncate">{event.subject}</p>
                    <div className="flex items-center gap-1 text-xs text-gray-500">
                      <Clock className="h-3 w-3" />
                      {format(parseISO(event.start.dateTime), "MMM d, h:mm a")}
                    </div>
                    {event.location?.displayName && (
                      <p className="text-xs text-gray-400 truncate">{event.location.displayName}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-500 py-4 text-center">
              Connect Microsoft 365 to see your calendar
            </p>
          )}
        </div>

        {/* Recent Activity */}
        <div className="card lg:col-span-2">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
          {data?.recentActivity.length ? (
            <div className="space-y-3">
              {data.recentActivity.map((activity) => (
                <div key={activity._id} className="flex items-center gap-3 text-sm">
                  <div className="h-2 w-2 rounded-full bg-primary-500 flex-shrink-0" />
                  <span className="text-gray-700 flex-1">{activity.title}</span>
                  <span className="text-xs text-gray-400">
                    {format(parseISO(activity.createdAt), "MMM d, h:mm a")}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-500 py-4 text-center">
              No recent activity yet. Start by connecting your accounts in Settings.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
