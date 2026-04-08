"use client";

type Props = {
  day: Date;
  isToday: boolean;
  isPast: boolean;
  startDate: Date | null;
  endDate: Date | null;
  hasNote: boolean;
  notePreview: string;
  onDayClick: (day: Date) => void;
};

export default function DayCell({
  day,
  isToday,
  isPast,
  startDate,
  endDate,
  hasNote,
  notePreview,
  onDayClick,
}: Props) {
  const dayStr = day.toDateString();
  const isStart = startDate?.toDateString() === dayStr;
  const isEnd = endDate?.toDateString() === dayStr;
  const isInRange =
    startDate && endDate && day > startDate && day < endDate;

  // --- Styling ---
  const base =
    "relative flex items-center justify-center h-9 sm:h-10 rounded-xl text-sm font-medium select-none transition-all duration-200";

  let state: string;

  if (isStart || isEnd) {
    state =
      "bg-gradient-to-br from-primary-500 to-accent-600 text-white shadow-md shadow-primary-500/25 day-select-pulse cursor-pointer hover:scale-[1.03] active:scale-[0.97]";
  } else if (isInRange) {
    state = "bg-primary-100 text-primary-700 hover:bg-primary-200 cursor-pointer hover:scale-[1.03] active:scale-[0.97]";
  } else if (isPast && !hasNote) {
    state = "text-text-muted/50 cursor-default";
  } else if (isPast && hasNote) {
    state = "text-text-muted cursor-pointer hover:scale-[1.03] active:scale-[0.97]";
  } else {
    state =
      "text-text-primary hover:bg-primary-50 hover:text-primary-700 active:scale-[0.97] cursor-pointer hover:scale-[1.03]";
  }

  const todayRing =
    isToday && !isStart && !isEnd
      ? "ring-2 ring-blue-500 ring-offset-[1px] font-bold text-blue-600"
      : "";

  return (
    <div
      onClick={() => onDayClick(day)}
      title={hasNote ? notePreview : undefined}
      className={`${base} ${state} ${todayRing}`}
    >
      {day.getDate()}

      {/* Note indicator dot */}
      {hasNote && (
        <span
          className={`absolute bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full ${
            isStart || isEnd
              ? "bg-white"
              : isPast
              ? "bg-gray-400 opacity-80"
              : "bg-blue-600 shadow-sm"
          }`}
        />
      )}
    </div>
  );
}