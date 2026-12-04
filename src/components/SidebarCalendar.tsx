import React, { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon,
  ArrowRightCircle,
  CheckCircle2,
  Clock,
  FileText,
  Sparkles,
} from 'lucide-react';
import {
  DailyJournal,
  WorkTask,
  addDaysToDateKey,
  calculateDaySummary,
  getMonthCalendarGrid,
  parseDateKey,
} from '../utils/workNotesLogic';

interface SidebarCalendarProps {
  selectedDateKey: string;
  todayKey: string;
  tasks: WorkTask[];
  journals: Record<string, DailyJournal>;
  onSelectDate: (dateKey: string) => void;
  onCarryOverFromYesterday: () => void;
  onCarryOverToTomorrow: () => void;
  onApplyDailyTemplate: () => void;
}

const WEEKDAY_HEADERS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

export const SidebarCalendar: React.FC<SidebarCalendarProps> = ({
  selectedDateKey,
  todayKey,
  tasks,
  journals,
  onSelectDate,
  onCarryOverFromYesterday,
  onCarryOverToTomorrow,
  onApplyDailyTemplate,
}) => {
  const selectedDateObj = parseDateKey(selectedDateKey);
  const [viewYear, setViewYear] = useState<number>(selectedDateObj.getFullYear());
  const [viewMonth, setViewMonth] = useState<number>(selectedDateObj.getMonth());

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleJumpToDate = (dateKey: string) => {
    const dt = parseDateKey(dateKey);
    setViewYear(dt.getFullYear());
    setViewMonth(dt.getMonth());
    onSelectDate(dateKey);
  };

  const calendarCells = getMonthCalendarGrid(viewYear, viewMonth);
  const daySummary = calculateDaySummary(selectedDateKey, tasks, journals);
  const yesterdayKey = addDaysToDateKey(selectedDateKey, -1);
  const yesterdaySummary = calculateDaySummary(yesterdayKey, tasks, journals);

  return (
    <aside className="w-full lg:w-72 shrink-0 border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col gap-6">
      {/* Quick Day Jumpers */}
      <div>
        <div className="flex items-center justify-between mb-2.5">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Chọn nhanh ngày
          </span>
          <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
            {selectedDateKey}
          </span>
        </div>
        <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-lg">
          <button
            type="button"
            onClick={() => handleJumpToDate(addDaysToDateKey(todayKey, -1))}
            className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              selectedDateKey === addDaysToDateKey(todayKey, -1)
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Hôm qua
          </button>
          <button
            type="button"
            onClick={() => handleJumpToDate(todayKey)}
            className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              selectedDateKey === todayKey
                ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Hôm nay
          </button>
          <button
            type="button"
            onClick={() => handleJumpToDate(addDaysToDateKey(todayKey, 1))}
            className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              selectedDateKey === addDaysToDateKey(todayKey, 1)
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Ngày mai
          </button>
        </div>
      </div>

      {/* Mini Month Calendar */}
      <div className="border-t border-slate-200 dark:border-slate-800 pt-5">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Tháng {viewMonth + 1}, {viewYear}
          </h2>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={handlePrevMonth}
              aria-label="Tháng trước"
              className="p-1.5 rounded-md text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleNextMonth}
              aria-label="Tháng sau"
              className="p-1.5 rounded-md text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-1 text-center mb-1.5">
          {WEEKDAY_HEADERS.map((wd) => (
            <span
              key={wd}
              className="text-[11px] font-medium text-slate-400 dark:text-slate-500 py-1"
            >
              {wd}
            </span>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1">
          {calendarCells.map((cell) => {
            const isSelected = cell.dateKey === selectedDateKey;
            const isToday = cell.dateKey === todayKey;
            const cellStats = calculateDaySummary(cell.dateKey, tasks, journals);
            const hasActivity =
              cellStats.totalTasks > 0 || cellStats.hasJournalContent;
            const allCompleted =
              cellStats.totalTasks > 0 &&
              cellStats.completedTasks === cellStats.totalTasks;

            return (
              <button
                key={cell.dateKey}
                type="button"
                onClick={() => onSelectDate(cell.dateKey)}
                aria-label={`Chọn ngày ${cell.dateKey}${
                  cellStats.totalTasks > 0
                    ? `, có ${cellStats.totalTasks} công việc`
                    : ''
                }`}
                className={`relative h-9 rounded-md flex flex-col items-center justify-center text-xs font-mono tabular-nums transition-colors ${
                  isSelected
                    ? 'bg-blue-600 text-white font-semibold'
                    : isToday
                    ? 'border border-blue-600/60 text-blue-600 dark:text-blue-400 font-semibold hover:bg-blue-50 dark:hover:bg-slate-800'
                    : cell.inCurrentMonth
                    ? 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                    : 'text-slate-300 dark:text-slate-600 hover:bg-slate-50 dark:hover:bg-slate-800/40'
                }`}
              >
                <span>{cell.dayNumber}</span>
                {hasActivity && (
                  <span
                    className={`w-3 h-[2px] mt-0.5 rounded-xs ${
                      isSelected
                        ? 'bg-white'
                        : allCompleted
                        ? 'bg-emerald-600 dark:bg-emerald-400'
                        : 'bg-blue-600 dark:bg-blue-400'
                    }`}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Day Snapshot Metrics */}
      <div className="border-t border-slate-200 dark:border-slate-800 pt-5">
        <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100 mb-3">
          Thống kê ngày đang chọn
        </h3>
        <div className="space-y-2.5 text-xs">
          <div className="flex items-center justify-between text-slate-600 dark:text-slate-400">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              Hoàn thành
            </span>
            <span className="font-medium text-slate-900 dark:text-slate-100">
              <span className="font-mono tabular-nums">
                {daySummary.completedTasks}/{daySummary.totalTasks}
              </span>{' '}
              việc (<span className="font-mono tabular-nums">{daySummary.completionRate}%</span>)
            </span>
          </div>
          <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-blue-600 dark:bg-blue-500 transition-all duration-200"
              style={{ width: `${daySummary.completionRate}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-slate-600 dark:text-slate-400 pt-1">
            <span className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
              Quỹ thời gian
            </span>
            <span className="font-medium text-slate-900 dark:text-slate-100">
              <span className="font-mono tabular-nums">
                {daySummary.completedMinutes}/{daySummary.totalMinutes}
              </span>{' '}
              phút
            </span>
          </div>
          <div className="flex items-center justify-between text-slate-600 dark:text-slate-400">
            <span className="flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-slate-500" />
              Sổ tay nhật ký
            </span>
            <span className="font-medium text-slate-900 dark:text-slate-100">
              {daySummary.hasJournalContent ? 'Đã ghi chép' : 'Chưa có ghi chú'}
            </span>
          </div>
        </div>
      </div>

      {/* Daily Rollover & Quick Actions */}
      <div className="border-t border-slate-200 dark:border-slate-800 pt-5 space-y-2">
        <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100 mb-2">
          Thao tác điều phối ngày
        </h3>
        <button
          type="button"
          onClick={onCarryOverToTomorrow}
          disabled={daySummary.pendingTasks === 0}
          className="w-full flex items-center justify-between px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/70 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          <span className="flex items-center gap-2 truncate">
            <ArrowRightCircle className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
            <span className="truncate">Chuyển việc tồn sang ngày mai</span>
          </span>
          <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400 ml-1">
            {daySummary.pendingTasks}
          </span>
        </button>

        {yesterdaySummary.pendingTasks > 0 && (
          <button
            type="button"
            onClick={onCarryOverFromYesterday}
            className="w-full flex items-center justify-between px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/70 transition-colors"
          >
            <span className="flex items-center gap-2 truncate">
              <CalendarIcon className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
              <span className="truncate">Kéo việc tồn từ hôm qua</span>
            </span>
            <span className="font-mono tabular-nums text-amber-600 dark:text-amber-400 ml-1">
              +{yesterdaySummary.pendingTasks}
            </span>
          </button>
        )}

        <button
          type="button"
          onClick={onApplyDailyTemplate}
          className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/70 transition-colors"
        >
          <Sparkles className="w-3.5 h-3.5 text-slate-500 shrink-0" />
          <span className="truncate">Chèn mẫu khung việc chuẩn</span>
        </button>
      </div>
    </aside>
  );
};
