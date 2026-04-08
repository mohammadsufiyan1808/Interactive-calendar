"use client";

import { useState, useEffect, useCallback } from "react";
import { format } from "date-fns";
import { saveNote, loadNote } from "@/lib/noteStorage";

type Props = {
  startDate: Date | null;
  endDate: Date | null;
  isReadOnly: boolean;
  statusMessage: string | null;
  onNotesChanged: () => void;
};

export default function Notes({
  startDate,
  endDate,
  isReadOnly,
  statusMessage,
  onNotesChanged,
}: Props) {
  const [note, setNote] = useState<string>("");
  const [saved, setSaved] = useState<boolean>(false);

  const hasRange = startDate !== null && endDate !== null;
  const canEdit = hasRange && !isReadOnly;

  // Load existing note when the selected range changes
  useEffect(() => {
    if (hasRange) {
      setNote(loadNote(startDate, endDate));
    } else {
      setNote("");
    }
    setSaved(false);
  }, [startDate, endDate, hasRange]);

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      if (!canEdit) return;
      const value = e.target.value;
      setNote(value);
      saveNote(startDate!, endDate!, value);
      onNotesChanged();

      setSaved(true);
      setTimeout(() => setSaved(false), 1500);
    },
    [canEdit, startDate, endDate, onNotesChanged]
  );

  const rangeLabel = hasRange
    ? startDate!.getTime() === endDate!.getTime()
      ? format(startDate!, "MMM d, yyyy")
      : `${format(startDate!, "MMM d, yyyy")} – ${format(endDate!, "MMM d, yyyy")}`
    : null;

  return (
    <div className="flex flex-col h-full">
      {/* Section heading */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="w-1 h-5 rounded-full bg-gradient-to-b from-primary-500 to-accent-500" />
          <h3 className="text-sm font-semibold text-text-primary tracking-wide uppercase">
            Task Notes
          </h3>
        </div>

        {/* Save indicator */}
        <span
          className={`text-xs font-medium transition-all duration-300 ${
            saved
              ? "opacity-100 text-green-500 translate-y-0"
              : "opacity-0 translate-y-1"
          }`}
        >
          ✓ Saved
        </span>
      </div>

      {/* Status message (overlap, past-date warning, etc.) */}
      {statusMessage && (
        <div className="mb-3 px-3 py-2 rounded-lg bg-amber-50 border border-amber-200 animate-slide-in">
          <p className="text-xs text-amber-700 leading-relaxed">
            {statusMessage}
          </p>
        </div>
      )}

      {/* Range badge or placeholder */}
      {hasRange ? (
        <div
          className={`mb-3 px-3 py-2 rounded-lg border animate-slide-in ${
            isReadOnly
              ? "bg-gray-50 border-gray-200"
              : "bg-primary-50 border-primary-200"
          }`}
        >
          <div className="flex items-center justify-between">
            <p
              className={`text-[11px] font-semibold uppercase tracking-wider mb-0.5 ${
                isReadOnly ? "text-gray-400" : "text-primary-500"
              }`}
            >
              {isReadOnly
                ? "Viewing Range (Read-Only)"
                : hasRange && startDate?.getTime() === endDate?.getTime()
                ? "Selected Date"
                : "Selected Range"}
            </p>
            {isReadOnly && (
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-gray-200 text-gray-500 font-medium">
                PAST
              </span>
            )}
          </div>
          <p
            className={`text-sm font-medium ${
              isReadOnly ? "text-gray-500" : "text-primary-700"
            }`}
          >
            {rangeLabel}
          </p>
        </div>
      ) : (
        <div className="mb-3 px-3 py-3 rounded-lg bg-surface-dim border border-border-soft text-center">
          <p className="text-xs text-text-muted leading-relaxed">
            Select a date range on the calendar to add tasks.
          </p>
        </div>
      )}

      {/* Textarea */}
      <textarea
        id="notes-textarea"
        value={note}
        onChange={handleChange}
        disabled={!canEdit}
        readOnly={isReadOnly && hasRange}
        placeholder={
          !hasRange
            ? "No selection"
            : isReadOnly
            ? "This selection is in the past (read-only)"
            : "Describe your task..."
        }
        className={`flex-1 min-h-[140px] sm:min-h-0 w-full p-3
                   text-sm placeholder-text-muted
                   bg-surface-dim border border-border-soft rounded-xl
                   resize-none
                   focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400 focus:shadow-md
                   transition-all duration-200
                   ${!canEdit ? "opacity-50 cursor-not-allowed" : "text-text-primary"}
                   ${isReadOnly && hasRange ? "bg-gray-50 italic text-gray-500" : ""}`}
      />

      {/* Character count */}
      {canEdit && (
        <p className="mt-2 text-[11px] text-text-muted text-right tabular-nums">
          {note.length} characters
        </p>
      )}
    </div>
  );
}