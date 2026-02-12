"use client";

import { useState } from "react";
import { TaskNode } from "@/lib/types";
import {
  useAppState,
  createTask,
  addTaskToTree,
  updateTaskInTree,
  deleteTaskFromTree,
} from "@/lib/store";
import { STATUS_STYLES } from "@/lib/colors";
import TagPicker, { TagBadges } from "./TagPicker";
import AIBreakdownButton from "./AIBreakdownButton";

interface TaskNodeViewProps {
  node: TaskNode;
  depth: number;
}

function TaskNodeView({ node, depth }: TaskNodeViewProps) {
  const { state, setState } = useAppState();
  const [expanded, setExpanded] = useState(true);
  const [editing, setEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(node.title);
  const [editDesc, setEditDesc] = useState(node.description);
  const [editStatus, setEditStatus] = useState(node.status);
  const [editTags, setEditTags] = useState<string[]>(node.tags);
  const [showAddChild, setShowAddChild] = useState(false);
  const [childTitle, setChildTitle] = useState("");
  const [childDesc, setChildDesc] = useState("");

  const statusStyle = STATUS_STYLES[node.status];

  const handleSave = () => {
    setState({
      ...state,
      tasks: updateTaskInTree(state.tasks, node.id, {
        title: editTitle,
        description: editDesc,
        status: editStatus,
        tags: editTags,
      }),
    });
    setEditing(false);
  };

  const handleDelete = () => {
    setState({
      ...state,
      tasks: deleteTaskFromTree(state.tasks, node.id),
    });
  };

  const handleAddChild = () => {
    if (!childTitle.trim()) return;
    const child = createTask(childTitle.trim(), childDesc.trim(), node.id, node.projectId);
    setState({
      ...state,
      tasks: addTaskToTree(state.tasks, child, node.id),
    });
    setChildTitle("");
    setChildDesc("");
    setShowAddChild(false);
    setExpanded(true);
  };

  const cycleStatus = () => {
    const statuses: TaskNode["status"][] = ["todo", "in_progress", "done"];
    const next = statuses[(statuses.indexOf(node.status) + 1) % 3];
    setState({
      ...state,
      tasks: updateTaskInTree(state.tasks, node.id, { status: next }),
    });
  };

  return (
    <div className={depth > 0 ? "ml-6 border-l-2 border-gray-100 dark:border-gray-800 pl-4" : ""}>
      <div className="group py-2">
        <div className="flex items-start gap-2">
          <button
            onClick={() => setExpanded(!expanded)}
            className="mt-1 p-0.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
          >
            <svg
              className={`w-4 h-4 transition-transform ${expanded ? "rotate-90" : ""}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>

          <button
            onClick={cycleStatus}
            className="mt-0.5 shrink-0"
            title={`Status: ${statusStyle.label} (click to change)`}
          >
            {node.status === "done" ? (
              <svg className="w-5 h-5 text-green-500" fill="currentColor" viewBox="0 0 24 24">
                <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            ) : node.status === "in_progress" ? (
              <svg className="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            ) : (
              <svg className="w-5 h-5 text-gray-300 dark:text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="9" strokeWidth={2} />
              </svg>
            )}
          </button>

          <div className="flex-1 min-w-0">
            {editing ? (
              <div className="space-y-2 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <input
                  type="text"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full px-3 py-1.5 text-sm border border-gray-200 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                />
                <textarea
                  value={editDesc}
                  onChange={(e) => setEditDesc(e.target.value)}
                  className="w-full px-3 py-1.5 text-sm border border-gray-200 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  rows={2}
                />
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value as TaskNode["status"])}
                  className="px-3 py-1.5 text-sm border border-gray-200 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                >
                  <option value="todo">To Do</option>
                  <option value="in_progress">In Progress</option>
                  <option value="done">Done</option>
                </select>
                <TagPicker selectedTagIds={editTags} onTagsChange={setEditTags} />
                <div className="flex gap-2">
                  <button onClick={handleSave} className="px-3 py-1 text-xs font-medium bg-blue-600 text-white rounded-md hover:bg-blue-700">Save</button>
                  <button onClick={() => setEditing(false)} className="px-3 py-1 text-xs font-medium bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-200 rounded-md hover:bg-gray-300 dark:hover:bg-gray-500">Cancel</button>
                </div>
              </div>
            ) : (
              <div>
                <div className="flex items-center gap-2">
                  <span className={`font-medium text-sm ${node.status === "done" ? "line-through text-gray-400 dark:text-gray-500" : "text-gray-900 dark:text-white"}`}>
                    {node.title}
                  </span>
                  <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded ${statusStyle.bg} ${statusStyle.text}`}>
                    {statusStyle.label}
                  </span>
                  {node.children.length > 0 && (
                    <span className="text-xs text-gray-400 dark:text-gray-500">
                      ({node.children.filter((c) => c.status === "done").length}/{node.children.length})
                    </span>
                  )}
                </div>
                {node.description && (
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{node.description}</p>
                )}
                <div className="mt-1">
                  <TagBadges tagIds={node.tags} />
                </div>
              </div>
            )}
          </div>

          {!editing && (
            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <AIBreakdownButton taskId={node.id} taskTitle={node.title} taskDescription={node.description} />
              <button
                onClick={() => setShowAddChild(!showAddChild)}
                className="p-1 text-gray-400 hover:text-blue-600 dark:hover:text-blue-400"
                title="Add sub-task"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
              </button>
              <button
                onClick={() => {
                  setEditTitle(node.title);
                  setEditDesc(node.description);
                  setEditStatus(node.status);
                  setEditTags(node.tags);
                  setEditing(true);
                }}
                className="p-1 text-gray-400 hover:text-yellow-600 dark:hover:text-yellow-400"
                title="Edit"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
              </button>
              <button
                onClick={handleDelete}
                className="p-1 text-gray-400 hover:text-red-600 dark:hover:text-red-400"
                title="Delete"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            </div>
          )}
        </div>

        {showAddChild && (
          <div className="ml-7 mt-2 p-3 bg-blue-50 dark:bg-blue-950 rounded-lg space-y-2">
            <input
              type="text"
              value={childTitle}
              onChange={(e) => setChildTitle(e.target.value)}
              placeholder="Sub-task title"
              className="w-full px-3 py-1.5 text-sm border border-gray-200 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              autoFocus
              onKeyDown={(e) => e.key === "Enter" && handleAddChild()}
            />
            <input
              type="text"
              value={childDesc}
              onChange={(e) => setChildDesc(e.target.value)}
              placeholder="Description (optional)"
              className="w-full px-3 py-1.5 text-sm border border-gray-200 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            />
            <div className="flex gap-2">
              <button onClick={handleAddChild} className="px-3 py-1 text-xs font-medium bg-blue-600 text-white rounded-md hover:bg-blue-700">Add</button>
              <button onClick={() => setShowAddChild(false)} className="px-3 py-1 text-xs font-medium bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-200 rounded-md hover:bg-gray-300 dark:hover:bg-gray-500">Cancel</button>
            </div>
          </div>
        )}
      </div>

      {expanded && node.children.length > 0 && (
        <div>
          {node.children.map((child) => (
            <TaskNodeView key={child.id} node={child} depth={depth + 1} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function TaskTree({ projectId }: { projectId?: string | null }) {
  const { state, setState } = useAppState();
  const [showAdd, setShowAdd] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newDesc, setNewDesc] = useState("");

  const filteredTasks = projectId
    ? state.tasks.filter((t) => t.projectId === projectId)
    : state.tasks;

  const handleAdd = () => {
    if (!newTitle.trim()) return;
    const task = createTask(newTitle.trim(), newDesc.trim(), null, projectId || null);
    setState({ ...state, tasks: [...state.tasks, task] });
    setNewTitle("");
    setNewDesc("");
    setShowAdd(false);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Tasks</h2>
        <button
          onClick={() => setShowAdd(!showAdd)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          New Task
        </button>
      </div>

      {showAdd && (
        <div className="mb-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg space-y-2">
          <input
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Task title"
            className="w-full px-3 py-2 text-sm border border-gray-200 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            autoFocus
            onKeyDown={(e) => e.key === "Enter" && handleAdd()}
          />
          <input
            type="text"
            value={newDesc}
            onChange={(e) => setNewDesc(e.target.value)}
            placeholder="Description (optional)"
            className="w-full px-3 py-2 text-sm border border-gray-200 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
          />
          <div className="flex gap-2">
            <button onClick={handleAdd} className="px-4 py-1.5 text-sm font-medium bg-blue-600 text-white rounded-md hover:bg-blue-700">Create</button>
            <button onClick={() => setShowAdd(false)} className="px-4 py-1.5 text-sm font-medium bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-200 rounded-md hover:bg-gray-300 dark:hover:bg-gray-500">Cancel</button>
          </div>
        </div>
      )}

      {filteredTasks.length === 0 && !showAdd ? (
        <div className="text-center py-12 text-gray-400 dark:text-gray-500">
          <svg className="w-12 h-12 mx-auto mb-3 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
          </svg>
          <p className="text-sm">No tasks yet. Create your first task.</p>
        </div>
      ) : (
        <div className="space-y-1">
          {filteredTasks.map((task) => (
            <TaskNodeView key={task.id} node={task} depth={0} />
          ))}
        </div>
      )}
    </div>
  );
}
