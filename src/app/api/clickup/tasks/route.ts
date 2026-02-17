import { NextRequest, NextResponse } from "next/server";
import { getTasks, getTask, createTask, updateTask, deleteTask } from "@/lib/clickup";
import { connectToDatabase } from "@/lib/mongodb";
import Activity from "@/models/Activity";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const listId = searchParams.get("listId");
    const taskId = searchParams.get("taskId");

    if (taskId) {
      const task = await getTask(taskId);
      return NextResponse.json(task);
    }

    if (!listId) {
      return NextResponse.json(
        { error: "listId is required" },
        { status: 400 }
      );
    }

    const tasks = await getTasks(listId, {
      page: parseInt(searchParams.get("page") || "0"),
      subtasks: searchParams.get("subtasks") === "true",
    });

    return NextResponse.json({ tasks });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to fetch tasks";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { listId, ...taskData } = body;

    if (!listId) {
      return NextResponse.json(
        { error: "listId is required" },
        { status: 400 }
      );
    }

    const task = await createTask(listId, taskData);

    await connectToDatabase();
    await Activity.create({
      type: "task_created",
      title: `Created task: ${taskData.name}`,
      metadata: { clickupTaskId: task.id, listId },
    });

    return NextResponse.json(task, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to create task";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { taskId, ...updates } = body;

    if (!taskId) {
      return NextResponse.json(
        { error: "taskId is required" },
        { status: 400 }
      );
    }

    const task = await updateTask(taskId, updates);
    return NextResponse.json(task);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to update task";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const taskId = searchParams.get("taskId");

    if (!taskId) {
      return NextResponse.json(
        { error: "taskId is required" },
        { status: 400 }
      );
    }

    await deleteTask(taskId);
    return NextResponse.json({ message: "Task deleted" });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to delete task";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
