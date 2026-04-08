# Student Productivity Calendar Planner

A modern, fast, and feature-rich calendar application designed specifically as a student productivity planner. Built with **Next.js (App Router)**, **TypeScript**, and **Tailwind CSS**.

## ✨ Key Features

- **Advanced Date Selection**: Support for both multi-day range selections and single-day tasks. Smart clicking automatically determines start/end dates and handles seamless cross-month planning.

- **Strict Scheduling Constraints**:
  - **Past-Date Blocking**: You cannot create or edit tasks in the past (historical assignments are strictly read-only).

  - **Overlap Prevention**: Intelligent mapping logic ensures two assignments cannot share the same date. Overlapping selections will gracefully fallback to opening the existing, previously occupied task.

- **Dynamic UX/UI**:
  - Month-specific high-quality Unsplash Hero image banners.
  - Daily/Monthly deterministic motivational quotes.
  - Refined micro-interactions: Smooth fade transitions when navigating between months, and beautiful `hover`/`active` CSS scale transforms rendering a premium tactile feel.
  - 42-cell locked grid rendering ensures no vertical layout jumps between small and large months.

- **Zero Backend Required (Local Persistence)**:
  - All data is firmly persisted to your browser's native `localStorage` utilizing highly-optimized $O(1)$ set mapping to render note indicators across the calendar instantaneously.

## 🛠️ Technology Choices

- **Next.js (React 18)**: We opted for the Next.js App Router layout for robust, structural components and an easily expandable architectural foundation.

- **Tailwind CSS**: Kept our styling strictly scoped through utility classes, allowing us to generate micro-interactions (`hover:scale`, `transition-all`, etc.) with virtually zero CSS overhead or third-party animation libraries (like Framer Motion).

- **date-fns**: Used exclusively for lightweight, native date manipulation algorithms avoiding heavy dependencies like Moment.js.

## 🚀 How to Run Locally

1. **Clone the repository** (if not already local) and navigate into the project directory:
   ```bash
   cd calendar-app
   ```

2. **Install dependencies**:
   Make sure you have Node installed (preferably `v18.x` or higher). Run:
   ```bash
   npm install
   ```

3. **Start the Development Server**:
   ```bash
   npm run dev
   ```

4. **Open the Application**:
   Open your browser and navigate to [http://localhost:3000](http://localhost:3000) to view the fully interactive calendar.

## 📝 Usage Guide
- **Create a multi-day task**: Click a start date, then click an end date. Type your task in the notes panel on the left (or bottom, on mobile).

- **Create a single-day task**: Double-click any single date to select it exclusively.

- **Navigate months**: Use the `<` and `>` chevron arrows on top of the numbered grid to seamlessly plan ahead.
