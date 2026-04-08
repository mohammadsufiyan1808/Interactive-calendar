import { format } from "date-fns";

const STORAGE_PREFIX = "cal-note:";

/** Build a localStorage key from a date range: "YYYY-MM-DD_YYYY-MM-DD" */
export function rangeKey(start: Date, end: Date): string {
  return `${format(start, "yyyy-MM-dd")}_${format(end, "yyyy-MM-dd")}`;
}

/** Save a note for a given date range */
export function saveNote(start: Date, end: Date, text: string): void {
  const key = STORAGE_PREFIX + rangeKey(start, end);
  if (text.trim() === "") {
    localStorage.removeItem(key);
  } else {
    localStorage.setItem(key, text);
  }
}

/** Load a note for a given date range */
export function loadNote(start: Date, end: Date): string {
  return localStorage.getItem(STORAGE_PREFIX + rangeKey(start, end)) ?? "";
}

/** Delete a note for a given date range */
export function deleteNote(start: Date, end: Date): void {
  localStorage.removeItem(STORAGE_PREFIX + rangeKey(start, end));
}

/** Parsed range entry returned by getAllNotes */
export type NoteEntry = {
  startDate: Date;
  endDate: Date;
  text: string;
};

/** Return every saved note as { startDate, endDate, text } */
export function getAllNotes(): NoteEntry[] {
  const entries: NoteEntry[] = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (!key || !key.startsWith(STORAGE_PREFIX)) continue;

    const raw = key.slice(STORAGE_PREFIX.length); // "YYYY-MM-DD_YYYY-MM-DD"
    const [startStr, endStr] = raw.split("_");
    if (!startStr || !endStr) continue;

    const s = new Date(startStr + "T00:00:00");
    const e = new Date(endStr + "T00:00:00");
    if (isNaN(s.getTime()) || isNaN(e.getTime())) continue;

    const text = localStorage.getItem(key) ?? "";
    if (text.trim()) entries.push({ startDate: s, endDate: e, text });
  }
  return entries;
}

/**
 * Check whether a proposed range [newStart, newEnd] overlaps any existing saved note.
 * Returns the first overlapping entry, or null if no overlap.
 *
 * Overlap condition: newStart <= existingEnd AND newEnd >= existingStart
 */
export function findOverlap(
  newStart: Date,
  newEnd: Date,
  allNotes: NoteEntry[]
): NoteEntry | null {
  for (const entry of allNotes) {
    if (newStart <= entry.endDate && newEnd >= entry.startDate) {
      return entry;
    }
  }
  return null;
}

/**
 * Find the saved note range that a given date belongs to.
 * Returns the first matching entry, or null.
 */
export function findRangeForDate(
  date: Date,
  allNotes: NoteEntry[]
): NoteEntry | null {
  for (const entry of allNotes) {
    if (date >= entry.startDate && date <= entry.endDate) {
      return entry;
    }
  }
  return null;
}
