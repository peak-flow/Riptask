"use client";

import TaskTree from "@/components/TaskTree";

export default function TasksPage() {
  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Tasks
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Manage tasks with infinite sub-tasks. Use AI to break tasks into
          micro-tasks.
        </p>
      </div>
      <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-5">
        <TaskTree />
      </div>
    </div>
  );
}
