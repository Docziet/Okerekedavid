import { useState } from "react";
import { Trash2 } from "lucide-react";

export default function ConfirmDeleteButton({
  disabled,
  onConfirm,
  label = "Delete",
}: {
  disabled?: boolean;
  onConfirm: () => Promise<void> | void;
  label?: string;
}) {
  const [confirming, setConfirming] = useState(false);

  if (confirming) {
    return (
      <div className="inline-flex items-center gap-1.5">
        <button
          type="button"
          disabled={disabled}
          onClick={async () => {
            await onConfirm();
            setConfirming(false);
          }}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg cursor-pointer whitespace-nowrap"
        >
          Confirm Delete
        </button>
        <button
          type="button"
          disabled={disabled}
          onClick={() => setConfirming(false)}
          className="px-2.5 py-1.5 text-xs font-semibold border border-stone-300 dark:border-zinc-700 rounded-lg cursor-pointer whitespace-nowrap"
        >
          Cancel
        </button>
      </div>
    );
  }

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => setConfirming(true)}
      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-red-600 dark:text-red-400 border border-red-200 dark:border-red-900/60 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg cursor-pointer whitespace-nowrap"
    >
      <Trash2 className="w-3.5 h-3.5" />
      <span>{label}</span>
    </button>
  );
}
