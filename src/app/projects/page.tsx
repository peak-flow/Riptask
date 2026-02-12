"use client";

import ProjectTree from "@/components/ProjectTree";

export default function ProjectsPage() {
  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Projects
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Organize your work into projects with infinite sub-projects
        </p>
      </div>
      <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-5">
        <ProjectTree />
      </div>
    </div>
  );
}
