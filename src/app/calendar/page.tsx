import CalendarView from "@/components/CalendarView";

export default function CalendarPage() {
  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Calendar</h1>
        <p className="text-gray-500 mt-1">
          View and manage your Microsoft 365 calendar events.
        </p>
      </div>
      <CalendarView />
    </div>
  );
}
