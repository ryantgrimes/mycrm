const CLICKUP_API = "https://api.clickup.com/api/v2";

function getToken(): string {
  const token = process.env.CLICKUP_API_TOKEN;
  if (!token) throw new Error("ClickUp API token not configured");
  return token;
}

async function clickupFetch(path: string, options: RequestInit = {}) {
  const token = getToken();
  const response = await fetch(`${CLICKUP_API}${path}`, {
    ...options,
    headers: {
      Authorization: token,
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`ClickUp API error (${response.status}): ${error}`);
  }

  return response.json();
}

// Teams (Workspaces)
export async function getTeams() {
  const data = await clickupFetch("/team");
  return data.teams;
}

// Spaces
export async function getSpaces(teamId: string) {
  const data = await clickupFetch(`/team/${teamId}/space?archived=false`);
  return data.spaces;
}

export async function getSpace(spaceId: string) {
  return clickupFetch(`/space/${spaceId}`);
}

// Folders
export async function getFolders(spaceId: string) {
  const data = await clickupFetch(
    `/space/${spaceId}/folder?archived=false`
  );
  return data.folders;
}

// Lists
export async function getLists(folderId: string) {
  const data = await clickupFetch(
    `/folder/${folderId}/list?archived=false`
  );
  return data.lists;
}

export async function getFolderlessLists(spaceId: string) {
  const data = await clickupFetch(
    `/space/${spaceId}/list?archived=false`
  );
  return data.lists;
}

// Tasks
export async function getTasks(
  listId: string,
  options?: {
    page?: number;
    subtasks?: boolean;
    statuses?: string[];
    assignees?: string[];
  }
) {
  const params = new URLSearchParams();
  if (options?.page) params.set("page", String(options.page));
  if (options?.subtasks) params.set("subtasks", "true");
  if (options?.statuses) {
    options.statuses.forEach((s) => params.append("statuses[]", s));
  }
  if (options?.assignees) {
    options.assignees.forEach((a) => params.append("assignees[]", a));
  }

  const data = await clickupFetch(`/list/${listId}/task?${params.toString()}`);
  return data.tasks;
}

export async function getTask(taskId: string) {
  return clickupFetch(`/task/${taskId}`);
}

export async function createTask(
  listId: string,
  task: {
    name: string;
    description?: string;
    status?: string;
    priority?: number; // 1=urgent, 2=high, 3=normal, 4=low
    due_date?: number; // unix timestamp ms
    assignees?: number[];
    tags?: string[];
  }
) {
  return clickupFetch(`/list/${listId}/task`, {
    method: "POST",
    body: JSON.stringify(task),
  });
}

export async function updateTask(
  taskId: string,
  updates: {
    name?: string;
    description?: string;
    status?: string;
    priority?: number;
    due_date?: number;
    assignees?: { add?: number[]; rem?: number[] };
  }
) {
  return clickupFetch(`/task/${taskId}`, {
    method: "PUT",
    body: JSON.stringify(updates),
  });
}

export async function deleteTask(taskId: string) {
  return clickupFetch(`/task/${taskId}`, { method: "DELETE" });
}
