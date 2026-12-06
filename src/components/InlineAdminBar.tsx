import { useState, type MouseEvent } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import toast from "react-hot-toast";

export function SectionAdminBar({
  label,
  onEdit,
  onAdd,
  addLabel = "Add Item",
}: {
  label: string;
  onEdit?: () => void;
  onAdd?: () => void;
  addLabel?: string;
}) {
  return (
    <div className="inline-flex flex-wrap items-center gap-1.5 rounded-lg border border-blue-200 dark:border-blue-900/60 bg-blue-50/90 dark:bg-blue-950/40 px-2.5 py-1 text-[11px] font-medium text-[#1D4ED8] dark:text-blue-300">
      <span className="font-mono-nums font-semibold mr-1">{label}</span>
      {onEdit && (
        <button
          type="button"
          onClick={onEdit}
          className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-blue-200 dark:border-blue-800 bg-white dark:bg-[#0B0F18] hover:border-[#1D4ED8] text-[#0C1018] dark:text-white cursor-pointer whitespace-nowrap"
        >
          <Pencil className="w-3 h-3 text-[#1D4ED8] dark:text-blue-400" />
          <span>Edit</span>
        </button>
      )}
      {onAdd && (
        <button
          type="button"
          onClick={onAdd}
          className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#1D4ED8] hover:bg-[#1E40AF] text-white cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-3 h-3" />
          <span>{addLabel}</span>
        </button>
      )}
    </div>
  );
}

export function CardAdminActions({
  onEdit,
  onDelete,
  itemName = "item",
}: {
  onEdit?: () => void;
  onDelete?: () => Promise<void> | void;
  itemName?: string;
}) {
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);

  const stop = (e: MouseEvent) => {
    e.stopPropagation();
  };

  return (
    <div
      onClick={stop}
      className="inline-flex items-center gap-1.5"
    >
      {onEdit && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onEdit();
          }}
          className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111826] text-[#0C1018] dark:text-slate-100 hover:border-[#1D4ED8] cursor-pointer whitespace-nowrap"
        >
          <Pencil className="w-3 h-3 text-[#1D4ED8] dark:text-blue-400" />
          <span>Edit</span>
        </button>
      )}

      {onDelete &&
        (confirming ? (
          <div className="inline-flex items-center gap-1">
            <button
              type="button"
              disabled={busy}
              onClick={async (e) => {
                e.stopPropagation();
                try {
                  setBusy(true);
                  await onDelete();
                  toast.success(`Deleted ${itemName}.`);
                  setConfirming(false);
                } catch (err) {
                  toast.error(
                    err instanceof Error ? err.message : "Delete failed."
                  );
                } finally {
                  setBusy(false);
                }
              }}
              className="px-2 py-1 text-[11px] font-semibold rounded bg-red-600 hover:bg-red-700 text-white cursor-pointer whitespace-nowrap"
            >
              Confirm
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={(e) => {
                e.stopPropagation();
                setConfirming(false);
              }}
              className="px-2 py-1 text-[11px] font-semibold rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111826] text-[#475569] dark:text-slate-300 cursor-pointer whitespace-nowrap"
            >
              Cancel
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setConfirming(true);
            }}
            className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold rounded border border-red-200 dark:border-red-900/60 text-red-600 dark:text-red-400 bg-white dark:bg-[#111826] hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer whitespace-nowrap"
          >
            <Trash2 className="w-3 h-3" />
            <span>Delete</span>
          </button>
        ))}
    </div>
  );
}
