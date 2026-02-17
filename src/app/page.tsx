import DashboardWidgets from "@/components/DashboardWidgets";

export default function DashboardPage() {
  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 mt-1">
          Overview of your contacts, emails, calendar, and tasks.
        </p>
      </div>
      <DashboardWidgets />
    </div>
  );
}
