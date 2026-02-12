"use client";

import { useState } from "react";
import {
  useAppState,
  createTask,
  addTaskToTree,
} from "@/lib/store";

interface AIBreakdownButtonProps {
  taskId: string;
  taskTitle: string;
  taskDescription: string;
}

interface SubTaskSuggestion {
  title: string;
  description: string;
}

export default function AIBreakdownButton({
  taskId,
  taskTitle,
  taskDescription,
}: AIBreakdownButtonProps) {
  const { state, setState } = useAppState();
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [suggestions, setSuggestions] = useState<SubTaskSuggestion[]>([]);
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [error, setError] = useState("");
  const [apiKey, setApiKey] = useState(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("riptask_api_key") || "";
    }
    return "";
  });
  const [showKeyInput, setShowKeyInput] = useState(false);

  const handleBreakdown = async () => {
    const key = apiKey || localStorage.getItem("riptask_api_key") || "";
    if (!key) {
      setShowKeyInput(true);
      setShowModal(true);
      return;
    }

    setLoading(true);
    setError("");
    setShowModal(true);
    setShowKeyInput(false);

    try {
      const res = await fetch("/api/ai-breakdown", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: taskTitle,
          description: taskDescription,
          apiKey: key,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to get AI suggestions");
      }

      const data = await res.json();
      setSuggestions(data.subtasks);
      setSelected(new Set(data.subtasks.map((_: SubTaskSuggestion, i: number) => i)));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const handleSaveKey = () => {
    if (apiKey.trim()) {
      localStorage.setItem("riptask_api_key", apiKey.trim());
      setShowKeyInput(false);
      handleBreakdown();
    }
  };

  const toggleSelection = (index: number) => {
    const next = new Set(selected);
    if (next.has(index)) next.delete(index);
    else next.add(index);
    setSelected(next);
  };

  const handleApply = () => {
    let updatedTasks = state.tasks;
    const selectedSuggestions = suggestions.filter((_, i) => selected.has(i));

    for (const suggestion of selectedSuggestions) {
      const child = createTask(suggestion.title, suggestion.description, taskId, null);
      updatedTasks = addTaskToTree(updatedTasks, child, taskId);
    }

    setState({ ...state, tasks: updatedTasks });
    setShowModal(false);
    setSuggestions([]);
    setSelected(new Set());
  };

  return (
    <>
      <button
        onClick={handleBreakdown}
        className="p-1 text-gray-400 hover:text-purple-600 dark:hover:text-purple-400"
        title="AI: Break into micro-tasks"
        disabled={loading}
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M13 10V3L4 14h7v7l9-11h-7z"
          />
        </svg>
      </button>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-lg max-h-[80vh] overflow-hidden flex flex-col">
            <div className="px-5 py-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white">
                  AI Task Breakdown
                </h3>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                  Breaking down: {taskTitle}
                </p>
              </div>
              <button
                onClick={() => {
                  setShowModal(false);
                  setError("");
                  setShowKeyInput(false);
                }}
                className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5">
              {showKeyInput && (
                <div className="space-y-3">
                  <p className="text-sm text-gray-600 dark:text-gray-300">
                    Enter your Anthropic API key to use AI task breakdown. Your key is stored locally in your browser.
                  </p>
                  <input
                    type="password"
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                    placeholder="sk-ant-..."
                    className="w-full px-3 py-2 text-sm border border-gray-200 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    onKeyDown={(e) => e.key === "Enter" && handleSaveKey()}
                  />
                  <button
                    onClick={handleSaveKey}
                    className="w-full px-4 py-2 text-sm font-medium bg-purple-600 text-white rounded-md hover:bg-purple-700"
                  >
                    Save & Continue
                  </button>
                </div>
              )}

              {loading && (
                <div className="flex flex-col items-center justify-center py-8">
                  <div className="w-8 h-8 border-2 border-purple-600 border-t-transparent rounded-full animate-spin mb-3" />
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    AI is analyzing your task...
                  </p>
                </div>
              )}

              {error && (
                <div className="p-3 bg-red-50 dark:bg-red-950 text-red-700 dark:text-red-300 rounded-lg text-sm">
                  {error}
                  <button
                    onClick={() => { setShowKeyInput(true); setError(""); }}
                    className="block mt-2 text-xs underline"
                  >
                    Update API key
                  </button>
                </div>
              )}

              {!loading && !error && !showKeyInput && suggestions.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs text-gray-500 dark:text-gray-400 mb-3">
                    Select the micro-tasks to add as sub-tasks:
                  </p>
                  {suggestions.map((s, i) => (
                    <label
                      key={i}
                      className={`flex items-start gap-3 p-3 rounded-lg cursor-pointer transition-colors ${
                        selected.has(i)
                          ? "bg-purple-50 dark:bg-purple-950 border border-purple-200 dark:border-purple-800"
                          : "bg-gray-50 dark:bg-gray-700 border border-transparent hover:bg-gray-100 dark:hover:bg-gray-600"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={selected.has(i)}
                        onChange={() => toggleSelection(i)}
                        className="mt-0.5 accent-purple-600"
                      />
                      <div>
                        <span className="text-sm font-medium text-gray-900 dark:text-white">
                          {s.title}
                        </span>
                        {s.description && (
                          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                            {s.description}
                          </p>
                        )}
                      </div>
                    </label>
                  ))}
                </div>
              )}
            </div>

            {suggestions.length > 0 && !loading && (
              <div className="px-5 py-3 border-t border-gray-200 dark:border-gray-700 flex items-center justify-between">
                <span className="text-xs text-gray-500 dark:text-gray-400">
                  {selected.size} of {suggestions.length} selected
                </span>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleBreakdown()}
                    className="px-3 py-1.5 text-xs font-medium bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-200 rounded-md hover:bg-gray-300 dark:hover:bg-gray-500"
                  >
                    Regenerate
                  </button>
                  <button
                    onClick={handleApply}
                    disabled={selected.size === 0}
                    className="px-3 py-1.5 text-xs font-medium bg-purple-600 text-white rounded-md hover:bg-purple-700 disabled:opacity-50"
                  >
                    Add Selected
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
