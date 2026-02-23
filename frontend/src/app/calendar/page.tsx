import { Calendar } from "@/components/Calendar";

export default function CalendarPage() {
  return (
    <div className="p-8">
      <header className="mb-8">
        <h2 className="text-3xl font-bold text-slate-100">Calendar</h2>
        <p className="text-slate-400 mt-2">Scheduled jobs and agent tasks</p>
      </header>

      <Calendar />
    </div>
  );
}
