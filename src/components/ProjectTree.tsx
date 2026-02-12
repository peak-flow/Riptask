"use client";

import { useState } from "react";
import { ProjectNode } from "@/lib/types";
import {
  useAppState,
  createProject,
  addProjectToTree,
  updateProjectInTree,
  deleteProjectFromTree,
} from "@/lib/store";
import TagPicker, { TagBadges } from "./TagPicker";

interface ProjectNodeViewProps {
  node: ProjectNode;
  depth: number;
}

function ProjectNodeView({ node, depth }: ProjectNodeViewProps) {
  const { state, setState } = useAppState();
  const [expanded, setExpanded] = useState(true);
  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState(node.name);
  const [editDesc, setEditDesc] = useState(node.description);
  const [editTags, setEditTags] = useState<string[]>(node.tags);
  const [showAddChild, setShowAddChild] = useState(false);
  const [childName, setChildName] = useState("");
  const [childDesc, setChildDesc] = useState("");

  const handleSave = () => {
    setState({
      ...state,
      projects: updateProjectInTree(state.projects, node.id, {
        name: editName,
        description: editDesc,
        tags: editTags,
      }),
    });
    setEditing(false);
  };

  const handleDelete = () => {
    setState({
      ...state,
      projects: deleteProjectFromTree(state.projects, node.id),
    });
  };

  const handleAddChild = () => {
    if (!childName.trim()) return;
    const child = createProject(childName.trim(), childDesc.trim(), node.id);
    setState({
      ...state,
      projects: addProjectToTree(state.projects, child, node.id),
    });
    setChildName("");
    setChildDesc("");
    setShowAddChild(false);
    setExpanded(true);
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

          <div className="flex-1 min-w-0">
            {editing ? (
              <div className="space-y-2 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full px-3 py-1.5 text-sm border border-gray-200 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                />
                <textarea
                  value={editDesc}
                  onChange={(e) => setEditDesc(e.target.value)}
                  className="w-full px-3 py-1.5 text-sm border border-gray-200 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  rows={2}
                />
                <TagPicker selectedTagIds={editTags} onTagsChange={setEditTags} />
                <div className="flex gap-2">
                  <button onClick={handleSave} className="px-3 py-1 text-xs font-medium bg-blue-600 text-white rounded-md hover:bg-blue-700">Save</button>
                  <button onClick={() => setEditing(false)} className="px-3 py-1 text-xs font-medium bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-200 rounded-md hover:bg-gray-300 dark:hover:bg-gray-500">Cancel</button>
                </div>
              </div>
            ) : (
              <div>
                <div className="flex items-center gap-2">
                  <svg className="w-4 h-4 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
                  </svg>
                  <span className="font-medium text-sm text-gray-900 dark:text-white">{node.name}</span>
                  <span className="text-xs text-gray-400 dark:text-gray-500">
                    {node.children.length > 0 && `(${node.children.length})`}
                  </span>
                </div>
                {node.description && (
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 ml-6">{node.description}</p>
                )}
                <div className="ml-6 mt-1">
                  <TagBadges tagIds={node.tags} />
                </div>
              </div>
            )}
          </div>

          {!editing && (
            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <button
                onClick={() => setShowAddChild(!showAddChild)}
                className="p-1 text-gray-400 hover:text-blue-600 dark:hover:text-blue-400"
                title="Add sub-project"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
              </button>
              <button
                onClick={() => {
                  setEditName(node.name);
                  setEditDesc(node.description);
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
          <div className="ml-6 mt-2 p-3 bg-blue-50 dark:bg-blue-950 rounded-lg space-y-2">
            <input
              type="text"
              value={childName}
              onChange={(e) => setChildName(e.target.value)}
              placeholder="Sub-project name"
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
            <ProjectNodeView key={child.id} node={child} depth={depth + 1} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function ProjectTree() {
  const { state, setState } = useAppState();
  const [showAdd, setShowAdd] = useState(false);
  const [newName, setNewName] = useState("");
  const [newDesc, setNewDesc] = useState("");

  const handleAdd = () => {
    if (!newName.trim()) return;
    const project = createProject(newName.trim(), newDesc.trim());
    setState({ ...state, projects: [...state.projects, project] });
    setNewName("");
    setNewDesc("");
    setShowAdd(false);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Projects</h2>
        <button
          onClick={() => setShowAdd(!showAdd)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          New Project
        </button>
      </div>

      {showAdd && (
        <div className="mb-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg space-y-2">
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Project name"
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

      {state.projects.length === 0 && !showAdd ? (
        <div className="text-center py-12 text-gray-400 dark:text-gray-500">
          <svg className="w-12 h-12 mx-auto mb-3 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
          </svg>
          <p className="text-sm">No projects yet. Create your first project.</p>
        </div>
      ) : (
        <div className="space-y-1">
          {state.projects.map((project) => (
            <ProjectNodeView key={project.id} node={project} depth={0} />
          ))}
        </div>
      )}
    </div>
  );
}
