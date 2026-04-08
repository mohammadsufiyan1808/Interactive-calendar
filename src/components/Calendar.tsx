"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import {
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  getDay,
  isToday as checkIsToday,
  startOfDay,
  isBefore,
} from "date-fns";
import Header from "./Header";
import Notes from "./Notes";
import DayCell from "./DayCell";
import {
  getAllNotes,
  findOverlap,
  findRangeForDate,
  type NoteEntry,
} from "@/lib/noteStorage";

const DAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

/** Month-based hero images (0 = January … 11 = December) */
const monthImages: Record<number, string> = {
  0: "https://images.unsplash.com/photo-1519681393784-d120267933ba?w=1600&h=900&fit=crop",
  1: "https://images.unsplash.com/photo-1492724441997-5dc865305da7?w=1600&h=900&fit=crop",
  2: "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=1600&h=900&fit=crop",
  3: "https://images.unsplash.com/photo-1515879218367-8466d910aaa4?w=1600&h=900&fit=crop",
  4: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=1600&h=900&fit=crop",
  5: "https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=1600&h=900&fit=crop",
  6: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=1600&h=900&fit=crop",
  7: "https://images.unsplash.com/photo-1552664730-d307ca884978?w=1600&h=900&fit=crop",
  8: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=1600&h=900&fit=crop",
  9: "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=1600&h=900&fit=crop",
  10: "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?w=1600&h=900&fit=crop",
  11: "https://images.unsplash.com/photo-1485217988980-11786ced9454?w=1600&h=900&fit=crop",
};

/** Static motivational quotes — one per month */
const monthQuotes: Record<number, string> = {
  0: "New year, new goals. Start strong.",
  1: "Stay consistent, even when it’s hard.",
  2: "Growth begins outside your comfort zone.",
  3: "Focus on progress, not perfection.",
  4: "Discipline will take you where motivation can’t.",
  5: "Push yourself — you’re capable of more.",
  6: "Small daily efforts lead to big results.",
  7: "Stay patient and trust your journey.",
  8: "Success is built on daily habits.",
  9: "Don’t stop until you’re proud.",
  10: "Hard work beats talent when talent doesn’t work hard.",
  11: "Reflect, reset, and come back stronger."
};

export default function Calendar() {
  const [currentDate, setCurrentDate] = useState<Date>(new Date());
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);
  const [isReadOnly, setIsReadOnly] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // The "today" baseline — start of today with no time component
  const today = useMemo(() => startOfDay(new Date()), []);

  // Month-specific motivational quote
  const monthQuote = monthQuotes[currentDate.getMonth()];

  // Hero image for the currently-displayed month
  const heroImage = monthImages[currentDate.getMonth()];

  // Revision counter — bumped whenever notes change so we recalculate dots
  const [notesRevision, setNotesRevision] = useState(0);
  const handleNotesChanged = useCallback(
    () => setNotesRevision((r) => r + 1),
    []
  );

  // Read all saved notes from localStorage (recalculated when revision bumps)
  const [savedNotes, setSavedNotes] = useState<NoteEntry[]>([]);
  useEffect(() => {
    setSavedNotes(getAllNotes());
  }, [notesRevision]);

  // Calendar grid data
  const start = startOfMonth(currentDate);
  const end = endOfMonth(currentDate);
  const days = eachDayOfInterval({ start, end });
  const startDayOffset = (getDay(start) + 6) % 7;
  const TOTAL_CELLS = 42;
  const emptyEndCount = Math.max(0, TOTAL_CELLS - (startDayOffset + days.length));

  // Build Sets for O(1) lookup of note dots

  const { noteSet, notePreviewMap } = useMemo(() => {
    const set = new Set<string>();
    const previewMap = new Map<string, string>();

    for (const entry of savedNotes) {
      const rangeDays = eachDayOfInterval({
        start: entry.startDate,
        end: entry.endDate,
      });
      const preview =
        entry.text.length > 60
          ? entry.text.slice(0, 60) + "…"
          : entry.text;
      for (const d of rangeDays) {
        const key = d.toDateString();
        set.add(key);
        const existing = previewMap.get(key);
        previewMap.set(key, existing ? existing + " | " + preview : preview);
      }
    }
    return { noteSet: set, notePreviewMap: previewMap };
  }, [savedNotes]);

  // Clear status message after a timeout
  useEffect(() => {
    if (!statusMessage) return;
    const timer = setTimeout(() => setStatusMessage(null), 4000);
    return () => clearTimeout(timer);
  }, [statusMessage]);

  /**
   * Central click handler — owns ALL the scheduling rules.
   */
  const handleDayClick = useCallback(
    (day: Date) => {
      const dayStart = startOfDay(day);
      const dayIsPast = isBefore(dayStart, today);

      // ── Check if clicked date belongs to an existing saved range ──
      const existingRange = findRangeForDate(dayStart, savedNotes);

      if (existingRange) {
        // Select the existing range — allow viewing (and editing if not past)
        const rangeIsPast = isBefore(existingRange.endDate, today);
        setStartDate(existingRange.startDate);
        setEndDate(existingRange.endDate);
        setIsReadOnly(rangeIsPast);
        setStatusMessage(
          rangeIsPast
            ? "You cannot create or edit tasks for past dates."
            : "Loaded existing task — you can edit the notes."
        );
        return;
      }

      // ── Past date with no existing range — block new selection ──
      if (dayIsPast) {
        setStatusMessage("You cannot create or edit tasks for past dates.");
        return;
      }

      // ── Fresh selection logic (present/future only) ──
      if (!startDate) {
        // First click → set start
        setStartDate(dayStart);
        setEndDate(null);
        setIsReadOnly(false);
        setStatusMessage(null);
      } else if (!endDate) {
        // Second click → set end, auto-swap if needed
        let s = startDate;
        let e = dayStart;
        if (e < s) {
          [s, e] = [e, s];
        }

        // Block if start is in the past
        if (isBefore(s, today)) {
          setStatusMessage(
            "Cannot create a range starting in the past. Select today or a future date."
          );
          setStartDate(null);
          setEndDate(null);
          setIsReadOnly(false);
          return;
        }

        // Check for overlap with any existing task
        const overlap = findOverlap(s, e, savedNotes);
        if (overlap) {
          // Auto-select the overlapping range instead
          const overlapIsPast = isBefore(overlap.endDate, today);
          setStartDate(overlap.startDate);
          setEndDate(overlap.endDate);
          setIsReadOnly(overlapIsPast);
          setStatusMessage(
            "This range overlaps an existing task. Showing the existing task instead."
          );
          return;
        }

        // Valid new range
        setStartDate(s);
        setEndDate(e);
        setIsReadOnly(false);
        setStatusMessage(null);
      } else {
        // Third click → reset and start new selection
        setStartDate(dayStart);
        setEndDate(null);
        setIsReadOnly(false);
        setStatusMessage(null);
      }
    },
    [startDate, endDate, today, savedNotes]
  );

  // Month navigation — smooth fade transition
  const [isFading, setIsFading] = useState(false);

  const handlePrevMonth = () => {
    setIsFading(true);
    setTimeout(() => {
      setCurrentDate(
        new Date(currentDate.getFullYear(), currentDate.getMonth() - 1)
      );
      setIsFading(false);
    }, 200); // 200ms to allow fade out
  };

  const handleNextMonth = () => {
    setIsFading(true);
    setTimeout(() => {
      setCurrentDate(
        new Date(currentDate.getFullYear(), currentDate.getMonth() + 1)
      );
      setIsFading(false);
    }, 200);
  };

  return (
    <div className="calendar-card bg-surface rounded-3xl overflow-hidden max-w-5xl w-full animate-fade-in-up">
      {/* Hero Image with motivational quote */}
      <div
        className="relative h-48 sm:h-56 bg-cover bg-center transition-all duration-500"
        style={{ backgroundImage: `url(${heroImage})` }}
      >
        {/* Dark overlay for text readability */}
        <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
          <p className="text-white text-lg md:text-xl font-semibold text-center px-4 drop-shadow-lg leading-relaxed max-w-2xl">
            &ldquo;{monthQuote}&rdquo;
          </p>
        </div>

        {/* Month badge — bottom-left */}
        <div className="absolute bottom-4 left-4 md:left-6">
          <span className="inline-block px-4 py-1.5 rounded-full 
            bg-white/70 backdrop-blur-lg 
            border border-white/40 
            text-sm md:text-base font-semibold tracking-wide 
            text-gray-800 shadow-md">
            
            📅{" "}
            {currentDate.toLocaleString("default", {
              month: "long",
              year: "numeric",
            })}
            
          </span>
        </div>
      </div>

      {/* Main content: Notes + Calendar */}
      <div className="grid grid-cols-1 md:grid-cols-[280px_1fr]">
        {/* Notes sidebar */}
        <div className="p-5 border-b md:border-b-0 md:border-r border-border-soft">
          <Notes
            startDate={startDate}
            endDate={endDate}
            isReadOnly={isReadOnly}
            statusMessage={statusMessage}
            onNotesChanged={handleNotesChanged}
          />
        </div>

        {/* Calendar grid container with fade transition */}
        <div className="p-5 sm:p-6 flex flex-col">
          <Header
            currentDate={currentDate}
            onPrev={handlePrevMonth}
            onNext={handleNextMonth}
          />

          <div
            className={`transition-opacity duration-300 ease-in-out ${
              isFading ? "opacity-0" : "opacity-100"
            }`}
          >
            {/* Day labels */}
          <div className="grid grid-cols-7 gap-1 mb-2">
            {DAY_LABELS.map((label) => (
              <div
                key={label}
                className="text-center text-xs font-semibold text-text-muted uppercase tracking-wider py-2"
              >
                {label}
              </div>
            ))}
          </div>

          {/* Day cells grid */}
          <div className="grid grid-cols-7 gap-1">
            {Array.from({ length: startDayOffset }).map((_, i) => (
              <div key={`empty-start-${i}`} className="h-9 sm:h-10 bg-gray-50/60 rounded-xl" />
            ))}

            {days.map((day) => {
              const key = day.toDateString();
              const dayIsPast = isBefore(startOfDay(day), today);
              return (
                <DayCell
                  key={day.toISOString()}
                  day={day}
                  isToday={checkIsToday(day)}
                  isPast={dayIsPast}
                  startDate={startDate}
                  endDate={endDate}
                  hasNote={noteSet.has(key)}
                  notePreview={notePreviewMap.get(key) ?? ""}
                  onDayClick={handleDayClick}
                />
              );
            })}

            {Array.from({ length: emptyEndCount }).map((_, i) => (
              <div key={`empty-end-${i}`} className="h-9 sm:h-10 bg-gray-50/60 rounded-xl" />
            ))}
          </div>

          {/* Selection info bar */}
          {startDate && (
            <div className="mt-4 pt-3 border-t border-border-soft animate-slide-in">
              <div className="flex flex-wrap items-center gap-2 text-xs text-text-secondary">
                {endDate && startDate.getTime() === endDate.getTime() ? (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-primary-50 text-primary-700 font-medium">
                    <span className="w-2 h-2 rounded-full bg-primary-500" />
                    Selected:{" "}
                    {startDate.toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                    })}
                  </span>
                ) : (
                  <>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-primary-50 text-primary-700 font-medium">
                      <span className="w-2 h-2 rounded-full bg-primary-500" />
                      Start:{" "}
                      {startDate.toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                      })}
                    </span>
                    {endDate && (
                      <>
                        <span className="text-text-muted">→</span>
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-accent-400/15 text-accent-600 font-medium">
                          <span className="w-2 h-2 rounded-full bg-accent-500" />
                          End:{" "}
                          {endDate.toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                          })}
                        </span>
                      </>
                    )}
                  </>
                )}
                {isReadOnly && (
                  <span className="ml-auto px-2 py-0.5 rounded bg-gray-200 text-gray-500 text-[10px] font-semibold uppercase">
                    Read-Only
                  </span>
                )}
              </div>
            </div>
          )}
          </div>
        </div>
      </div>
    </div>
  );
}