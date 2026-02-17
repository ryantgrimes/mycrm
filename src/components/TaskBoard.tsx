"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Plus,
  ChevronRight,
  ExternalLink,
  X,
  AlertCircle,
  Clock,
  User,
  FolderOpen,
  List,
} from "lucide-react";
import { format } from "date-fns";

interface Space {
  id: string;
  name: string;
}

interface CUList {
  id: string;
  name: string;
  task_count?: number;
}

interface Folder {
  id: string;
  name: string;
  lists: CUList[];
}

interface Task {
  id: string;
  name: string;
  description?: string;
  status: { status: string; color: string };
  priority?: { id: string; priority: string; color: string };
  assignees: { id: number; username: string; profilePicture?: string }[];
  due_date?: string;
  date_created: string;
  list: { id: string; name: string };
  tags: { name: string; tag_bg: string; tag_fg: string }[];
  url: string;
}

interface Team {
  id: string;
  name: string;
}

export default function TaskBoard() {
  const [teams, setTeams] = useState<Team[]>([]);
  const [spaces, setSpaces] = useState<Space[]>([]);
  const [folders, setFolders] = useState<Folder[]>([]);
  const [folderlessLists, setFolderlessLists] = useState<CUList[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedTeam, setSelectedTeam] = useState<string>("");
  const [selectedSpace, setSelectedSpace] = useState<string>("");
  const [selectedList, setSelectedList] = useState<string>("");

  const [showCreateTask, setShowCreateTask] = useState(false);
  const [newTask, setNewTask] = useState({
    name: "",
    description: "",
    priority: 3,
  });

  // Fetch teams on mount
  useEffect(() => {
    async function fetchTeams() {
      try {
        const res = await fetch("/api/clickup/spaces");
        const data = await res.json();
        if (data.teams) {
          setTeams(data.teams);
          if (data.teams.length === 1) {
            setSelectedTeam(data.teams[0].id);
          }
        }
      } catch {
        setError("Failed to connect to ClickUp. Check your API token in Settings.");
      } finally {
        setLoading(false);
      }
    }
    fetchTeams();
  }, []);

  // Fetch spaces when team selected
  useEffect(() => {
    if (!selectedTeam) return;
    async function fetchSpaces() {
      setLoading(true);
      try {
        const res = await fetch(`/api/clickup/spaces?teamId=${selectedTeam}`);
        const data = await res.json();
        setSpaces(data.spaces || []);
      } catch {
        setError("Failed to fetch spaces");
      } finally {
        setLoading(false);
      }
    }
    fetchSpaces();
  }, [selectedTeam]);

  // Fetch lists when space selected
  useEffect(() => {
    if (!selectedSpace) return;
    async function fetchLists() {
      setLoading(true);
      try {
        const res = await fetch(`/api/clickup/lists?spaceId=${selectedSpace}`);
        const data = await res.json();
        setFolders(data.folders || []);
        setFolderlessLists(data.folderlessLists || []);
      } catch {
        setError("Failed to fetch lists");
      } finally {
        setLoading(false);
      }
    }
    fetchLists();
  }, [selectedSpace]);

  // Fetch tasks when list selected
  const fetchTasks = useCallback(async () => {
    if (!selectedList) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/clickup/tasks?listId=${selectedList}`);
      const data = await res.json();
      setTasks(data.tasks || []);
    } catch {
      setError("Failed to fetch tasks");
    } finally {
      setLoading(false);
    }
  }, [selectedList]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  async function handleCreateTask(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedList) return;
    try {
      const res = await fetch("/api/clickup/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ listId: selectedList, ...newTask }),
      });
      if (res.ok) {
        setShowCreateTask(false);
        setNewTask({ name: "", description: "", priority: 3 });
        fetchTasks();
      } else {
        const data = await res.json();
        alert(data.error || "Failed to create task");
      }
    } catch {
      alert("Failed to create task");
    }
  }

  function getPriorityLabel(priority?: { priority: string }) {
    if (!priority) return null;
    const colors: Record<string, string> = {
      urgent: "bg-red-100 text-red-800",
      high: "bg-orange-100 text-orange-800",
      normal: "bg-blue-100 text-blue-800",
      low: "bg-gray-100 text-gray-800",
    };
    return (
      <span className={`badge ${colors[priority.priority] || "badge-gray"}`}>
        {priority.priority}
      </span>
    );
  }

  // Group tasks by status
  const tasksByStatus = tasks.reduce<Record<string, Task[]>>((acc, task) => {
    const status = task.status.status;
    if (!acc[status]) acc[status] = [];
    acc[status].push(task);
    return acc;
  }, {});

  return (
    <div>
      {/* Breadcrumb navigation */}
      <div className="flex items-center gap-2 mb-6 text-sm">
        {/* Team selector */}
        {teams.length > 1 && (
          <>
            <select
              value={selectedTeam}
              onChange={(e) => {
                setSelectedTeam(e.target.value);
                setSelectedSpace("");
                setSelectedList("");
                setSpaces([]);
                setFolders([]);
                setFolderlessLists([]);
                setTasks([]);
              }}
              className="input w-auto"
            >
              <option value="">Select Workspace</option>
              {teams.map((t) => (
                <option key={t.id} value={t.id}>{t.name}</option>
              ))}
            </select>
            <ChevronRight className="h-4 w-4 text-gray-400" />
          </>
        )}

        {/* Space selector */}
        {selectedTeam && (
          <>
            <select
              value={selectedSpace}
              onChange={(e) => {
                setSelectedSpace(e.target.value);
                setSelectedList("");
                setFolders([]);
                setFolderlessLists([]);
                setTasks([]);
              }}
              className="input w-auto"
            >
              <option value="">Select Space</option>
              {spaces.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
            <ChevronRight className="h-4 w-4 text-gray-400" />
          </>
        )}

        {/* List selector */}
        {selectedSpace && (
          <select
            value={selectedList}
            onChange={(e) => {
              setSelectedList(e.target.value);
              setTasks([]);
            }}
            className="input w-auto"
          >
            <option value="">Select List</option>
            {folders.map((folder) => (
              <optgroup key={folder.id} label={folder.name}>
                {folder.lists.map((list) => (
                  <option key={list.id} value={list.id}>{list.name}</option>
                ))}
              </optgroup>
            ))}
            {folderlessLists.length > 0 && (
              <optgroup label="Lists">
                {folderlessLists.map((list) => (
                  <option key={list.id} value={list.id}>{list.name}</option>
                ))}
              </optgroup>
            )}
          </select>
        )}

        {selectedList && (
          <button onClick={() => setShowCreateTask(true)} className="btn-primary ml-auto">
            <Plus className="h-4 w-4" />
            New Task
          </button>
        )}
      </div>

      {error && (
        <div className="card bg-red-50 border-red-200 mb-6">
          <div className="flex items-center gap-2 text-red-800">
            <AlertCircle className="h-5 w-5" />
            <p className="text-sm">{error}</p>
          </div>
        </div>
      )}

      {!selectedTeam && !loading && !error && (
        <div className="card text-center py-16">
          <FolderOpen className="h-12 w-12 mx-auto text-gray-300 mb-3" />
          <p className="text-gray-500">Select a workspace to get started</p>
          <p className="text-sm text-gray-400 mt-1">
            Make sure your ClickUp API token is configured in Settings
          </p>
        </div>
      )}

      {selectedTeam && !selectedSpace && !loading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {spaces.map((space) => (
            <button
              key={space.id}
              onClick={() => setSelectedSpace(space.id)}
              className="card hover:shadow-md transition-shadow text-left"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-100 text-purple-600">
                  <FolderOpen className="h-5 w-5" />
                </div>
                <span className="font-medium text-gray-900">{space.name}</span>
              </div>
            </button>
          ))}
        </div>
      )}

      {selectedSpace && !selectedList && !loading && (
        <div className="space-y-6">
          {folders.map((folder) => (
            <div key={folder.id}>
              <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">
                {folder.name}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {folder.lists.map((list) => (
                  <button
                    key={list.id}
                    onClick={() => setSelectedList(list.id)}
                    className="card hover:shadow-md transition-shadow text-left"
                  >
                    <div className="flex items-center gap-3">
                      <List className="h-5 w-5 text-gray-400" />
                      <div>
                        <p className="font-medium text-gray-900">{list.name}</p>
                        {list.task_count !== undefined && (
                          <p className="text-xs text-gray-500">
                            {list.task_count} tasks
                          </p>
                        )}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ))}

          {folderlessLists.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">
                Lists
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {folderlessLists.map((list) => (
                  <button
                    key={list.id}
                    onClick={() => setSelectedList(list.id)}
                    className="card hover:shadow-md transition-shadow text-left"
                  >
                    <div className="flex items-center gap-3">
                      <List className="h-5 w-5 text-gray-400" />
                      <div>
                        <p className="font-medium text-gray-900">{list.name}</p>
                        {list.task_count !== undefined && (
                          <p className="text-xs text-gray-500">
                            {list.task_count} tasks
                          </p>
                        )}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Task board - Kanban style grouped by status */}
      {selectedList && !loading && (
        <div className="flex gap-4 overflow-x-auto pb-4">
          {Object.entries(tasksByStatus).length === 0 ? (
            <div className="card text-center py-12 w-full">
              <List className="h-12 w-12 mx-auto text-gray-300 mb-3" />
              <p className="text-gray-500">No tasks in this list</p>
            </div>
          ) : (
            Object.entries(tasksByStatus).map(([status, statusTasks]) => (
              <div key={status} className="flex-shrink-0 w-80">
                <div className="flex items-center gap-2 mb-3">
                  <div
                    className="h-3 w-3 rounded-full"
                    style={{
                      backgroundColor: statusTasks[0]?.status.color || "#999",
                    }}
                  />
                  <h3 className="text-sm font-semibold text-gray-700 uppercase">
                    {status}
                  </h3>
                  <span className="badge-gray">{statusTasks.length}</span>
                </div>
                <div className="space-y-2">
                  {statusTasks.map((task) => (
                    <div key={task.id} className="card hover:shadow-md transition-shadow">
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <p className="text-sm font-medium text-gray-900 flex-1">
                          {task.name}
                        </p>
                        <a
                          href={task.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-gray-400 hover:text-primary-600"
                        >
                          <ExternalLink className="h-4 w-4" />
                        </a>
                      </div>

                      {task.description && (
                        <p className="text-xs text-gray-500 mb-2 line-clamp-2">
                          {task.description}
                        </p>
                      )}

                      <div className="flex items-center gap-2 flex-wrap">
                        {getPriorityLabel(task.priority)}
                        {task.due_date && (
                          <span className="flex items-center gap-1 text-xs text-gray-500">
                            <Clock className="h-3 w-3" />
                            {format(new Date(parseInt(task.due_date)), "MMM d")}
                          </span>
                        )}
                        {task.tags.map((tag) => (
                          <span
                            key={tag.name}
                            className="badge text-xs"
                            style={{
                              backgroundColor: tag.tag_bg,
                              color: tag.tag_fg,
                            }}
                          >
                            {tag.name}
                          </span>
                        ))}
                      </div>

                      {task.assignees.length > 0 && (
                        <div className="flex items-center gap-1 mt-2">
                          {task.assignees.map((a) => (
                            <span
                              key={a.id}
                              className="flex items-center gap-1 text-xs text-gray-500"
                              title={a.username}
                            >
                              <User className="h-3 w-3" />
                              {a.username}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {loading && selectedList && (
        <div className="flex gap-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="w-80 space-y-2">
              <div className="h-6 bg-gray-100 rounded w-24 animate-pulse" />
              {[...Array(3)].map((_, j) => (
                <div key={j} className="card animate-pulse">
                  <div className="h-20 bg-gray-100 rounded" />
                </div>
              ))}
            </div>
          ))}
        </div>
      )}

      {/* Create task modal */}
      {showCreateTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="card w-full max-w-lg mx-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">New Task</h3>
              <button onClick={() => setShowCreateTask(false)} className="text-gray-400 hover:text-gray-600">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleCreateTask} className="space-y-4">
              <div>
                <label className="label">Task Name *</label>
                <input
                  type="text"
                  required
                  value={newTask.name}
                  onChange={(e) => setNewTask({ ...newTask, name: e.target.value })}
                  className="input"
                  placeholder="What needs to be done?"
                />
              </div>
              <div>
                <label className="label">Description</label>
                <textarea
                  value={newTask.description}
                  onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                  className="input"
                  rows={4}
                  placeholder="Task details..."
                />
              </div>
              <div>
                <label className="label">Priority</label>
                <select
                  value={newTask.priority}
                  onChange={(e) => setNewTask({ ...newTask, priority: parseInt(e.target.value) })}
                  className="input"
                >
                  <option value={1}>Urgent</option>
                  <option value={2}>High</option>
                  <option value={3}>Normal</option>
                  <option value={4}>Low</option>
                </select>
              </div>
              <div className="flex justify-end gap-3">
                <button type="button" onClick={() => setShowCreateTask(false)} className="btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Create Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
