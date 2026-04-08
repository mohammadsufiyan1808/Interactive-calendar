import { format } from "date-fns";

type Props = {
  currentDate: Date;
  onPrev: () => void;
  onNext: () => void;
};

export default function Header({ currentDate, onPrev, onNext }: Props) {
  return (
    <div className="flex items-center justify-between mb-5">
      <button
        onClick={onPrev}
        aria-label="Previous month"
        className="group flex items-center justify-center w-9 h-9 rounded-xl
                   bg-primary-50 text-primary-600
                   hover:bg-primary-100 hover:shadow-sm
                   active:scale-95
                   transition-all duration-200 cursor-pointer"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="w-4 h-4 transition-transform group-hover:-translate-x-0.5"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2.5}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
        </svg>
      </button>

      <h2 className="text-lg sm:text-xl font-semibold tracking-tight text-text-primary select-none">
        {format(currentDate, "MMMM yyyy")}
      </h2>

      <button
        onClick={onNext}
        aria-label="Next month"
        className="group flex items-center justify-center w-9 h-9 rounded-xl
                   bg-primary-50 text-primary-600
                   hover:bg-primary-100 hover:shadow-sm
                   active:scale-95
                   transition-all duration-200 cursor-pointer"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="w-4 h-4 transition-transform group-hover:translate-x-0.5"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2.5}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
        </svg>
      </button>
    </div>
  );
}