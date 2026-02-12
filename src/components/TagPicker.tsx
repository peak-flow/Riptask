"use client";

import { useState } from "react";
import { useAppState } from "@/lib/store";
import { createTag } from "@/lib/store";
import { TAG_COLORS } from "@/lib/colors";
import { Tag } from "@/lib/types";

interface TagPickerProps {
  selectedTagIds: string[];
  onTagsChange: (tagIds: string[]) => void;
}

export default function TagPicker({ selectedTagIds, onTagsChange }: TagPickerProps) {
  const { state, setState } = useAppState();
  const [showCreate, setShowCreate] = useState(false);
  const [newTagName, setNewTagName] = useState("");
  const [newTagColor, setNewTagColor] = useState(TAG_COLORS[0]);

  const toggleTag = (tagId: string) => {
    if (selectedTagIds.includes(tagId)) {
      onTagsChange(selectedTagIds.filter((id) => id !== tagId));
    } else {
      onTagsChange([...selectedTagIds, tagId]);
    }
  };

  const handleCreateTag = () => {
    if (!newTagName.trim()) return;
    const tag: Tag = createTag(newTagName.trim(), newTagColor);
    setState({ ...state, tags: [...state.tags, tag] });
    onTagsChange([...selectedTagIds, tag.id]);
    setNewTagName("");
    setShowCreate(false);
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-1.5">
        {state.tags.map((tag) => {
          const selected = selectedTagIds.includes(tag.id);
          return (
            <button
              key={tag.id}
              onClick={() => toggleTag(tag.id)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium transition-all ${
                selected
                  ? "ring-2 ring-offset-1 ring-blue-400 dark:ring-blue-500"
                  : "opacity-60 hover:opacity-100"
              }`}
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
            </button>
          );
        })}
        <button
          onClick={() => setShowCreate(!showCreate)}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
        >
          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          New Tag
        </button>
      </div>
      {showCreate && (
        <div className="flex items-center gap-2 p-2 bg-gray-50 dark:bg-gray-800 rounded-lg">
          <input
            type="text"
            value={newTagName}
            onChange={(e) => setNewTagName(e.target.value)}
            placeholder="Tag name"
            className="flex-1 px-2 py-1 text-sm border border-gray-200 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            onKeyDown={(e) => e.key === "Enter" && handleCreateTag()}
          />
          <div className="flex gap-1">
            {TAG_COLORS.map((color) => (
              <button
                key={color}
                onClick={() => setNewTagColor(color)}
                className={`w-5 h-5 rounded-full transition-transform ${
                  newTagColor === color ? "scale-125 ring-2 ring-offset-1 ring-gray-400" : ""
                }`}
                style={{ backgroundColor: color }}
              />
            ))}
          </div>
          <button
            onClick={handleCreateTag}
            className="px-2 py-1 text-xs font-medium bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Add
          </button>
        </div>
      )}
    </div>
  );
}

export function TagBadges({ tagIds }: { tagIds: string[] }) {
  const { state } = useAppState();
  if (!tagIds.length) return null;
  return (
    <div className="flex flex-wrap gap-1">
      {tagIds.map((id) => {
        const tag = state.tags.find((t) => t.id === id);
        if (!tag) return null;
        return (
          <span
            key={id}
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium"
            style={{
              backgroundColor: tag.color + "22",
              color: tag.color,
            }}
          >
            <span
              className="w-1.5 h-1.5 rounded-full"
              style={{ backgroundColor: tag.color }}
            />
            {tag.name}
          </span>
        );
      })}
    </div>
  );
}
