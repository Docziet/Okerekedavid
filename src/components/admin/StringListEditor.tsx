import { useState } from "react";
import { ArrowDown, ArrowUp, Plus, X } from "lucide-react";
import { INPUT_CLS } from "./adminTypes";

interface StringListEditorProps {
  label: string;
  items: string[];
  onChange: (next: string[]) => void;
  placeholder?: string;
  helperText?: string;
}

export default function StringListEditor({
  label,
  items,
  onChange,
  placeholder = "Add new item...",
  helperText,
}: StringListEditorProps) {
  const [draft, setDraft] = useState("");

  const handleAdd = () => {
    const trimmed = draft.trim();
    if (!trimmed) return;
    onChange([...items, trimmed]);
    setDraft("");
  };

  const handleMove = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  };

  const handleUpdate = (index: number, value: string) => {
    const next = [...items];
    next[index] = value;
    onChange(next);
  };

  const handleRemove = (index: number) => {
    onChange(items.filter((_, idx) => idx !== index));
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-[#111315] dark:text-white">
          {label} ({items.length})
        </span>
        {helperText && (
          <span className="text-[11px] text-[#525866] dark:text-zinc-400">
            {helperText}
          </span>
        )}
      </div>

      {items.length > 0 && (
        <div className="space-y-1.5">
          {items.map((item, idx) => (
            <div key={idx} className="flex items-center gap-1.5">
              <input
                type="text"
                value={item}
                onChange={(e) => handleUpdate(idx, e.target.value)}
                className={INPUT_CLS}
              />
              <button
                type="button"
                disabled={idx === 0}
                onClick={() => handleMove(idx, -1)}
                aria-label="Move item up"
                className="p-2 rounded-lg border border-stone-200 dark:border-zinc-800 disabled:opacity-40 cursor-pointer shrink-0"
              >
                <ArrowUp className="w-3 h-3" />
              </button>
              <button
                type="button"
                disabled={idx === items.length - 1}
                onClick={() => handleMove(idx, 1)}
                aria-label="Move item down"
                className="p-2 rounded-lg border border-stone-200 dark:border-zinc-800 disabled:opacity-40 cursor-pointer shrink-0"
              >
                <ArrowDown className="w-3 h-3" />
              </button>
              <button
                type="button"
                onClick={() => handleRemove(idx)}
                aria-label="Remove item"
                className="p-2 rounded-lg border border-red-200 dark:border-red-900/50 text-red-600 dark:text-red-400 cursor-pointer shrink-0"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="flex items-center gap-2">
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              handleAdd();
            }
          }}
          placeholder={placeholder}
          className={INPUT_CLS}
        />
        <button
          type="button"
          onClick={handleAdd}
          className="inline-flex items-center gap-1 px-3 py-2 text-xs font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg cursor-pointer whitespace-nowrap shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add</span>
        </button>
      </div>
    </div>
  );
}
