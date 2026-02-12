"use client";

import { useAppState } from "@/lib/store";
import { TaskNode, ProjectNode } from "@/lib/types";
import Link from "next/link";

function countNodes(nodes: TaskNode[] | ProjectNode[]): number {
  let count = nodes.length;
  for (const node of nodes) {
    if ("children" in node) {
      count += countNodes(node.children as TaskNode[] | ProjectNode[]);
    }
  }
  return count;
}

function countByStatus(tasks: TaskNode[], status: string): number {
  let count = 0;
  for (const t of tasks) {
    if (t.status === status) count++;
    count += countByStatus(t.children, status);
  }
  return count;
}

export default function Dashboard() {
  const { state } = useAppState();

  const totalProjects = countNodes(state.projects);
  const totalTasks = countNodes(state.tasks);
  const doneTasks = countByStatus(state.tasks, "done");
  const inProgressTasks = countByStatus(state.tasks, "in_progress");
  const todoTasks = countByStatus(state.tasks, "todo");

  const stats = [
    {
      label: "Projects",
      value: totalProjects,
      icon: "M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z",
      color: "text-blue-600 dark:text-blue-400",
      bg: "bg-blue-50 dark:bg-blue-950",
      href: "/projects",
    },
    {
      label: "Total Tasks",
      value: totalTasks,
      icon: "M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2",
      color: "text-purple-600 dark:text-purple-400",
      bg: "bg-purple-50 dark:bg-purple-950",
      href: "/tasks",
    },
    {
      label: "In Progress",
      value: inProgressTasks,
      icon: "M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z",
      color: "text-amber-600 dark:text-amber-400",
      bg: "bg-amber-50 dark:bg-amber-950",
      href: "/tasks",
    },
    {
      label: "Completed",
      value: doneTasks,
      icon: "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z",
      color: "text-green-600 dark:text-green-400",
      bg: "bg-green-50 dark:bg-green-950",
      href: "/tasks",
    },
  ];

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Dashboard
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Overview of your projects and tasks
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map((stat) => (
          <Link
            key={stat.label}
            href={stat.href}
            className={`${stat.bg} rounded-xl p-4 transition-transform hover:scale-[1.02]`}
          >
            <div className="flex items-center gap-3">
              <svg
                className={`w-8 h-8 ${stat.color}`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                strokeWidth={1.5}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d={stat.icon}
                />
              </svg>
              <div>
                <p className={`text-2xl font-bold ${stat.color}`}>
                  {stat.value}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {stat.label}
                </p>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {totalTasks > 0 && (
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-5 mb-6">
          <h2 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">
            Task Progress
          </h2>
          <div className="w-full h-3 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden flex">
            {doneTasks > 0 && (
              <div
                className="h-full bg-green-500 transition-all"
                style={{ width: `${(doneTasks / totalTasks) * 100}%` }}
              />
            )}
            {inProgressTasks > 0 && (
              <div
                className="h-full bg-blue-500 transition-all"
                style={{ width: `${(inProgressTasks / totalTasks) * 100}%` }}
              />
            )}
            {todoTasks > 0 && (
              <div
                className="h-full bg-gray-300 dark:bg-gray-600 transition-all"
                style={{ width: `${(todoTasks / totalTasks) * 100}%` }}
              />
            )}
          </div>
          <div className="flex gap-4 mt-2 text-xs text-gray-500 dark:text-gray-400">
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-green-500" />
              Done ({doneTasks})
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-blue-500" />
              In Progress ({inProgressTasks})
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-gray-300 dark:bg-gray-600" />
              To Do ({todoTasks})
            </span>
          </div>
        </div>
      )}

      {totalProjects === 0 && totalTasks === 0 && (
        <div className="text-center py-16">
          <svg
            className="w-16 h-16 mx-auto mb-4 text-gray-300 dark:text-gray-600"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            strokeWidth={1}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M13 10V3L4 14h7v7l9-11h-7z"
            />
          </svg>
          <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-2">
            Welcome to Riptask
          </h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 max-w-md mx-auto mb-6">
            An AI-powered task and project manager with infinite nesting.
            Create your first project or task to get started. Use AI to
            automatically break tasks into micro-tasks.
          </p>
          <div className="flex gap-3 justify-center">
            <Link
              href="/projects"
              className="px-4 py-2 text-sm font-medium bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Create Project
            </Link>
            <Link
              href="/tasks"
              className="px-4 py-2 text-sm font-medium bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
            >
              Create Task
            </Link>
          </div>
        </div>
      )}

      {state.tags.length > 0 && (
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-5">
          <h2 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">
            Tags
          </h2>
          <div className="flex flex-wrap gap-2">
            {state.tags.map((tag) => (
              <span
                key={tag.id}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium"
                style={{
                  backgroundColor: tag.color + "22",
                  color: tag.color,
                }}
              >
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: tag.color }}
                />
                {tag.name}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
