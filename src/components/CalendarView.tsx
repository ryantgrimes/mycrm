"use client";

import { useState, useEffect, useCallback } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  MapPin,
  Clock,
  Users,
  X,
  ExternalLink,
} from "lucide-react";
import {
  format,
  parseISO,
  startOfWeek,
  endOfWeek,
  addWeeks,
  subWeeks,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  isSameDay,
  isToday,
} from "date-fns";

interface CalendarEvent {
  id: string;
  subject: string;
  start: { dateTime: string; timeZone: string };
  end: { dateTime: string; timeZone: string };
  location?: { displayName: string };
  organizer?: { emailAddress: { address: string; name: string } };
  attendees?: {
    emailAddress: { address: string; name: string };
    type: string;
    status: { response: string };
  }[];
  isAllDay: boolean;
  bodyPreview?: string;
  webLink?: string;
}

export default function CalendarView() {
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [view, setView] = useState<"week" | "month">("week");
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [formData, setFormData] = useState({
    subject: "",
    startDate: "",
    startTime: "",
    endDate: "",
    endTime: "",
    location: "",
    description: "",
    attendees: "",
  });

  const fetchEvents = useCallback(async () => {
    setLoading(true);
    try {
      let start: Date, end: Date;
      if (view === "week") {
        start = startOfWeek(currentDate, { weekStartsOn: 1 });
        end = endOfWeek(currentDate, { weekStartsOn: 1 });
      } else {
        start = startOfMonth(currentDate);
        end = endOfMonth(currentDate);
      }

      const params = new URLSearchParams({
        start: start.toISOString(),
        end: end.toISOString(),
      });

      const res = await fetch(`/api/calendar?${params}`);
      const data = await res.json();
      setEvents(data.events || []);
    } catch {
      // Failed to fetch
    } finally {
      setLoading(false);
    }
  }, [currentDate, view]);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  function navigateDate(direction: "prev" | "next") {
    if (view === "week") {
      setCurrentDate(
        direction === "next"
          ? addWeeks(currentDate, 1)
          : subWeeks(currentDate, 1)
      );
    } else {
      const newDate = new Date(currentDate);
      newDate.setMonth(newDate.getMonth() + (direction === "next" ? 1 : -1));
      setCurrentDate(newDate);
    }
  }

  async function handleCreateEvent(e: React.FormEvent) {
    e.preventDefault();
    try {
      const res = await fetch("/api/calendar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subject: formData.subject,
          startDateTime: `${formData.startDate}T${formData.startTime}:00`,
          endDateTime: `${formData.endDate}T${formData.endTime}:00`,
          location: formData.location || undefined,
          description: formData.description || undefined,
          attendees: formData.attendees
            ? formData.attendees
                .split(",")
                .map((a) => a.trim())
                .filter(Boolean)
            : undefined,
          timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        }),
      });

      if (res.ok) {
        setShowCreateForm(false);
        setFormData({
          subject: "",
          startDate: "",
          startTime: "",
          endDate: "",
          endTime: "",
          location: "",
          description: "",
          attendees: "",
        });
        fetchEvents();
      } else {
        const data = await res.json();
        alert(data.error || "Failed to create event");
      }
    } catch {
      alert("Failed to create event");
    }
  }

  const days =
    view === "week"
      ? eachDayOfInterval({
          start: startOfWeek(currentDate, { weekStartsOn: 1 }),
          end: endOfWeek(currentDate, { weekStartsOn: 1 }),
        })
      : eachDayOfInterval({
          start: startOfMonth(currentDate),
          end: endOfMonth(currentDate),
        });

  function getEventsForDay(day: Date) {
    return events.filter((event) =>
      isSameDay(parseISO(event.start.dateTime), day)
    );
  }

  return (
    <div>
      {/* Header controls */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <button onClick={() => navigateDate("prev")} className="btn-secondary p-2">
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button onClick={() => navigateDate("next")} className="btn-secondary p-2">
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
          <h2 className="text-lg font-semibold text-gray-900">
            {view === "week"
              ? `${format(days[0], "MMM d")} - ${format(days[days.length - 1], "MMM d, yyyy")}`
              : format(currentDate, "MMMM yyyy")}
          </h2>
          <button
            onClick={() => setCurrentDate(new Date())}
            className="btn-secondary text-xs"
          >
            Today
          </button>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex rounded-lg border border-gray-300 overflow-hidden">
            <button
              onClick={() => setView("week")}
              className={`px-3 py-1.5 text-sm ${
                view === "week"
                  ? "bg-primary-50 text-primary-700"
                  : "bg-white text-gray-600 hover:bg-gray-50"
              }`}
            >
              Week
            </button>
            <button
              onClick={() => setView("month")}
              className={`px-3 py-1.5 text-sm ${
                view === "month"
                  ? "bg-primary-50 text-primary-700"
                  : "bg-white text-gray-600 hover:bg-gray-50"
              }`}
            >
              Month
            </button>
          </div>
          <button onClick={() => setShowCreateForm(true)} className="btn-primary">
            <Plus className="h-4 w-4" />
            New Event
          </button>
        </div>
      </div>

      {loading ? (
        <div className="card animate-pulse">
          <div className="h-96 bg-gray-100 rounded" />
        </div>
      ) : (
        <div className="card overflow-hidden">
          {/* Day headers */}
          <div className={`grid ${view === "week" ? "grid-cols-7" : "grid-cols-7"} border-b`}>
            {(view === "week" ? days : ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]).map(
              (day, i) => (
                <div key={i} className="px-3 py-2 text-center text-sm font-medium text-gray-500 border-r last:border-r-0">
                  {typeof day === "string" ? day : format(day, "EEE d")}
                </div>
              )
            )}
          </div>

          {/* Calendar grid */}
          {view === "week" ? (
            <div className="grid grid-cols-7 min-h-[500px]">
              {days.map((day) => {
                const dayEvents = getEventsForDay(day);
                return (
                  <div
                    key={day.toISOString()}
                    className={`border-r last:border-r-0 p-2 ${
                      isToday(day) ? "bg-primary-50/50" : ""
                    }`}
                  >
                    {dayEvents.map((event) => (
                      <button
                        key={event.id}
                        onClick={() => setSelectedEvent(event)}
                        className="w-full text-left rounded-md bg-primary-100 text-primary-800 px-2 py-1 text-xs mb-1 hover:bg-primary-200 transition-colors truncate"
                      >
                        <span className="font-medium">
                          {event.isAllDay
                            ? "All day"
                            : format(parseISO(event.start.dateTime), "h:mm a")}
                        </span>
                        <br />
                        {event.subject}
                      </button>
                    ))}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="grid grid-cols-7">
              {days.map((day) => {
                const dayEvents = getEventsForDay(day);
                return (
                  <div
                    key={day.toISOString()}
                    className={`border-r border-b last:border-r-0 p-2 min-h-[100px] ${
                      isToday(day) ? "bg-primary-50/50" : ""
                    }`}
                  >
                    <span
                      className={`text-sm ${
                        isToday(day) ? "font-bold text-primary-700" : "text-gray-500"
                      }`}
                    >
                      {format(day, "d")}
                    </span>
                    {dayEvents.slice(0, 3).map((event) => (
                      <button
                        key={event.id}
                        onClick={() => setSelectedEvent(event)}
                        className="w-full text-left rounded bg-primary-100 text-primary-800 px-1.5 py-0.5 text-xs mt-1 truncate hover:bg-primary-200"
                      >
                        {event.subject}
                      </button>
                    ))}
                    {dayEvents.length > 3 && (
                      <p className="text-xs text-gray-400 mt-1">
                        +{dayEvents.length - 3} more
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Event detail modal */}
      {selectedEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="card w-full max-w-lg mx-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">{selectedEvent.subject}</h3>
              <button onClick={() => setSelectedEvent(null)} className="text-gray-400 hover:text-gray-600">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-3">
              <div className="flex items-center gap-3 text-sm">
                <Clock className="h-4 w-4 text-gray-400" />
                <span>
                  {selectedEvent.isAllDay
                    ? format(parseISO(selectedEvent.start.dateTime), "MMMM d, yyyy") + " (All day)"
                    : `${format(parseISO(selectedEvent.start.dateTime), "MMM d, h:mm a")} - ${format(parseISO(selectedEvent.end.dateTime), "h:mm a")}`}
                </span>
              </div>
              {selectedEvent.location?.displayName && (
                <div className="flex items-center gap-3 text-sm">
                  <MapPin className="h-4 w-4 text-gray-400" />
                  <span>{selectedEvent.location.displayName}</span>
                </div>
              )}
              {selectedEvent.attendees && selectedEvent.attendees.length > 0 && (
                <div className="flex items-start gap-3 text-sm">
                  <Users className="h-4 w-4 text-gray-400 mt-0.5" />
                  <div>
                    {selectedEvent.attendees.map((a, i) => (
                      <p key={i} className="text-gray-600">
                        {a.emailAddress.name || a.emailAddress.address}
                        <span className="text-gray-400 ml-2">
                          ({a.status?.response || a.type})
                        </span>
                      </p>
                    ))}
                  </div>
                </div>
              )}
              {selectedEvent.bodyPreview && (
                <p className="text-sm text-gray-600 mt-4 pt-4 border-t">
                  {selectedEvent.bodyPreview}
                </p>
              )}
              {selectedEvent.webLink && (
                <a
                  href={selectedEvent.webLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-sm text-primary-600 hover:underline mt-2"
                >
                  Open in Outlook <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Create event modal */}
      {showCreateForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="card w-full max-w-lg mx-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">New Event</h3>
              <button onClick={() => setShowCreateForm(false)} className="text-gray-400 hover:text-gray-600">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleCreateEvent} className="space-y-4">
              <div>
                <label className="label">Subject *</label>
                <input
                  type="text"
                  required
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  className="input"
                  placeholder="Meeting title"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Start Date *</label>
                  <input
                    type="date"
                    required
                    value={formData.startDate}
                    onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                    className="input"
                  />
                </div>
                <div>
                  <label className="label">Start Time *</label>
                  <input
                    type="time"
                    required
                    value={formData.startTime}
                    onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                    className="input"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">End Date *</label>
                  <input
                    type="date"
                    required
                    value={formData.endDate}
                    onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                    className="input"
                  />
                </div>
                <div>
                  <label className="label">End Time *</label>
                  <input
                    type="time"
                    required
                    value={formData.endTime}
                    onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                    className="input"
                  />
                </div>
              </div>
              <div>
                <label className="label">Location</label>
                <input
                  type="text"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  className="input"
                  placeholder="Meeting room or link"
                />
              </div>
              <div>
                <label className="label">Attendees (comma-separated emails)</label>
                <input
                  type="text"
                  value={formData.attendees}
                  onChange={(e) => setFormData({ ...formData, attendees: e.target.value })}
                  className="input"
                  placeholder="john@example.com, jane@example.com"
                />
              </div>
              <div>
                <label className="label">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="input"
                  rows={3}
                  placeholder="Event details..."
                />
              </div>
              <div className="flex justify-end gap-3">
                <button type="button" onClick={() => setShowCreateForm(false)} className="btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Create Event
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
