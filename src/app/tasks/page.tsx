import TaskBoard from "@/components/TaskBoard";

export default function TasksPage() {
  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Tasks</h1>
        <p className="text-gray-500 mt-1">
          Manage your ClickUp tasks, lists, and spaces.
        </p>
      </div>
      <TaskBoard />
    </div>
  );
}
