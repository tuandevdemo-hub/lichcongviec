import React, { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Search,
  CheckCircle2,
  Clock,
  FileText,
  ArrowUpRight,
} from 'lucide-react';
import {
  CATEGORIES,
  DailyJournal,
  PRIORITY_LABELS,
  TaskCategory,
  WorkTask,
  calculateDaySummary,
  formatVietnameseDateFull,
  getMonthCalendarGrid,
  getWeekDateKeys,
  hasNonEmptyJournal,
  parseDateKey,
} from '../utils/workNotesLogic';

interface MonthCalendarViewProps {
  selectedDateKey: string;
  todayKey: string;
  tasks: WorkTask[];
  journals: Record<string, DailyJournal>;
  onSelectDateAndOpenDay: (dateKey: string) => void;
}

export const MonthCalendarView: React.FC<MonthCalendarViewProps> = ({
  selectedDateKey,
  todayKey,
  tasks,
  journals,
  onSelectDateAndOpenDay,
}) => {
  const initialDate = parseDateKey(selectedDateKey);
  const [year, setYear] = useState(initialDate.getFullYear());
  const [month, setMonth] = useState(initialDate.getMonth());

  const cells = getMonthCalendarGrid(year, month);

  const prevMonth = () => {
    if (month === 0) {
      setMonth(11);
      setYear((y) => y - 1);
    } else {
      setMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (month === 11) {
      setMonth(0);
      setYear((y) => y + 1);
    } else {
      setMonth((m) => m + 1);
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
            Lịch công việc tháng {month + 1}/{year}
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Nhấn vào bất kỳ ngày nào để mở chi tiết danh sách đầu việc và sổ tay ghi chú của ngày đó.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={prevMonth}
            className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center gap-1"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            <span>Tháng trước</span>
          </button>
          <button
            type="button"
            onClick={() => {
              const t = parseDateKey(todayKey);
              setYear(t.getFullYear());
              setMonth(t.getMonth());
            }}
            className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            Tháng hiện tại
          </button>
          <button
            type="button"
            onClick={nextMonth}
            className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center gap-1"
          >
            <span>Tháng sau</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
        <div className="grid grid-cols-7 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50">
          {['Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy', 'Chủ Nhật'].map(
            (d) => (
              <div
                key={d}
                className="px-3 py-2.5 text-xs font-semibold text-slate-600 dark:text-slate-300 text-center"
              >
                {d}
              </div>
            )
          )}
        </div>

        <div className="grid grid-cols-7 divide-x divide-y divide-slate-200 dark:divide-slate-800">
          {cells.map((cell) => {
            const dayTasks = tasks.filter((t) => t.dateKey === cell.dateKey);
            const journal = journals[cell.dateKey];
            const hasJournal = hasNonEmptyJournal(journal);
            const completedCount = dayTasks.filter((t) => t.completed).length;
            const isToday = cell.dateKey === todayKey;
            const isSelected = cell.dateKey === selectedDateKey;

            return (
              <button
                key={cell.dateKey}
                type="button"
                onClick={() => onSelectDateAndOpenDay(cell.dateKey)}
                className={`min-h-[120px] p-2.5 text-left flex flex-col justify-between transition-colors ${
                  !cell.inCurrentMonth
                    ? 'bg-slate-50/50 dark:bg-slate-950/40 text-slate-400'
                    : 'bg-white dark:bg-slate-900 hover:bg-blue-50/40 dark:hover:bg-slate-800/60'
                } ${isSelected ? 'ring-2 ring-inset ring-blue-600' : ''}`}
              >
                <div className="w-full flex items-center justify-between">
                  <span
                    className={`text-xs font-mono tabular-nums font-semibold px-1.5 py-0.5 rounded ${
                      isToday
                        ? 'bg-blue-600 text-white'
                        : cell.inCurrentMonth
                        ? 'text-slate-900 dark:text-slate-100'
                        : 'text-slate-400 dark:text-slate-600'
                    }`}
                  >
                    {cell.dayNumber}
                  </span>

                  {dayTasks.length > 0 && (
                    <span className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                      {completedCount}/{dayTasks.length}
                    </span>
                  )}
                </div>

                <div className="w-full my-1.5 space-y-1 overflow-hidden">
                  {dayTasks.slice(0, 2).map((t) => (
                    <div
                      key={t.id}
                      className={`text-[11px] truncate ${
                        t.completed
                          ? 'line-through text-slate-400 dark:text-slate-500'
                          : 'text-slate-700 dark:text-slate-200 font-medium'
                      }`}
                    >
                      • {t.title}
                    </div>
                  ))}
                  {dayTasks.length > 2 && (
                    <div className="text-[10px] font-mono tabular-nums text-slate-400">
                      +{dayTasks.length - 2} công việc khác
                    </div>
                  )}
                </div>

                <div className="w-full flex items-center justify-between text-[10px] text-slate-400">
                  {hasJournal ? (
                    <span className="inline-flex items-center gap-1 text-blue-600 dark:text-blue-400 font-medium">
                      <FileText className="w-3 h-3" />
                      <span>Có sổ tay</span>
                    </span>
                  ) : (
                    <span />
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

interface NotesArchiveViewProps {
  tasks: WorkTask[];
  journals: Record<string, DailyJournal>;
  onSelectDateAndOpenDay: (dateKey: string) => void;
}

export const NotesArchiveView: React.FC<NotesArchiveViewProps> = ({
  tasks,
  journals,
  onSelectDateAndOpenDay,
}) => {
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | TaskCategory>('all');

  // Collect all unique dateKeys that have tasks or non-empty journals
  const allDatesSet = new Set<string>();
  tasks.forEach((t) => allDatesSet.add(t.dateKey));
  Object.values(journals).forEach((j) => {
    if (hasNonEmptyJournal(j)) allDatesSet.add(j.dateKey);
  });

  const sortedDateKeys = Array.from(allDatesSet).sort((a, b) => b.localeCompare(a));
  const q = query.trim().toLowerCase();

  const matchingDateRecords = sortedDateKeys
    .map((dateKey) => {
      const dayTasks = tasks.filter((t) => {
        if (t.dateKey !== dateKey) return false;
        if (categoryFilter !== 'all' && t.category !== categoryFilter) return false;
        if (!q) return true;
        return (
          t.title.toLowerCase().includes(q) ||
          t.note.toLowerCase().includes(q) ||
          t.category.toLowerCase().includes(q)
        );
      });

      const journal = journals[dateKey];
      const journalMatches =
        hasNonEmptyJournal(journal) &&
        (categoryFilter === 'all') &&
        (!q ||
          journal.focusGoal.toLowerCase().includes(q) ||
          journal.workLog.toLowerCase().includes(q) ||
          journal.blockersAndIdeas.toLowerCase().includes(q) ||
          journal.endOfDayReview.toLowerCase().includes(q));

      return {
        dateKey,
        dayTasks,
        journal: journalMatches ? journal : undefined,
      };
    })
    .filter((rec) => rec.dayTasks.length > 0 || Boolean(rec.journal));

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
            Kho lưu trữ & Tìm kiếm ghi chú các ngày
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Tra cứu nhanh toàn bộ lịch sử công việc, biên bản họp và nhật ký theo từ khóa hoặc danh mục.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative min-w-[240px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              aria-label="Tìm kiếm toàn bộ kho ghi chú"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm theo từ khóa công việc, biên bản họp..."
              className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-600"
            />
          </div>

          <select
            aria-label="Lọc kho ghi chú theo danh mục"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as 'all' | TaskCategory)}
            className="px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200"
          >
            <option value="all">Tất cả danh mục</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      </div>

      {matchingDateRecords.length === 0 ? (
        <div className="p-10 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-center">
          <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
            Không tìm thấy ghi chú hoặc công việc nào khớp với từ khóa "{query}".
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {matchingDateRecords.map(({ dateKey, dayTasks, journal }) => (
            <div
              key={dateKey}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3"
            >
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                <div>
                  <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {formatVietnameseDateFull(dateKey)}
                  </h2>
                  <span className="text-xs font-mono tabular-nums text-slate-500">
                    {dateKey} · {dayTasks.length} công việc
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectDateAndOpenDay(dateKey)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-slate-800 transition-colors"
                >
                  <span>Mở sổ ngày này</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {journal && (
                <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/50 text-xs space-y-1.5">
                  {journal.focusGoal && (
                    <p className="text-slate-800 dark:text-slate-200">
                      <strong className="font-semibold">Trọng tâm:</strong> {journal.focusGoal}
                    </p>
                  )}
                  {journal.workLog && (
                    <p className="text-slate-600 dark:text-slate-400 whitespace-pre-line">
                      {journal.workLog}
                    </p>
                  )}
                </div>
              )}

              {dayTasks.length > 0 && (
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {dayTasks.map((t) => (
                    <div
                      key={t.id}
                      className="py-2 flex items-center justify-between gap-4 text-xs"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <CheckCircle2
                          className={`w-3.5 h-3.5 shrink-0 ${
                            t.completed
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-slate-300 dark:text-slate-600'
                          }`}
                        />
                        <span
                          className={`truncate font-medium ${
                            t.completed
                              ? 'line-through text-slate-400'
                              : 'text-slate-800 dark:text-slate-200'
                          }`}
                        >
                          {t.title}
                        </span>
                      </div>
                      <div className="text-slate-500 dark:text-slate-400 whitespace-nowrap shrink-0 font-mono tabular-nums">
                        {t.timeRange} · {t.category} · {PRIORITY_LABELS[t.priority]}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

interface WeeklyReportViewProps {
  selectedDateKey: string;
  tasks: WorkTask[];
  journals: Record<string, DailyJournal>;
  onSelectDateAndOpenDay: (dateKey: string) => void;
}

export const WeeklyReportView: React.FC<WeeklyReportViewProps> = ({
  selectedDateKey,
  tasks,
  journals,
  onSelectDateAndOpenDay,
}) => {
  const weekDateKeys = getWeekDateKeys(selectedDateKey);
  const weekSummaries = weekDateKeys.map((dk) =>
    calculateDaySummary(dk, tasks, journals)
  );

  const totalWeekTasks = weekSummaries.reduce((acc, s) => acc + s.totalTasks, 0);
  const completedWeekTasks = weekSummaries.reduce((acc, s) => acc + s.completedTasks, 0);
  const totalWeekMinutes = weekSummaries.reduce((acc, s) => acc + s.totalMinutes, 0);
  const weekCompletionRate =
    totalWeekTasks === 0 ? 0 : Math.round((completedWeekTasks / totalWeekTasks) * 100);

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
          Báo cáo hiệu suất tuần ({weekDateKeys[0]} đến {weekDateKeys[6]})
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          Tổng hợp khối lượng công việc, tỷ lệ hoàn thành và quỹ thời gian làm việc theo từng ngày trong tuần.
        </p>
      </div>

      {/* Top KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Tổng đầu việc trong tuần
          </span>
          <div className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100 mt-1">
            {completedWeekTasks}/{totalWeekTasks}
          </div>
          <span className="text-xs text-slate-500 mt-1 block">
            Còn {totalWeekTasks - completedWeekTasks} việc chưa hoàn tất
          </span>
        </div>

        <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Tỷ lệ hoàn thành tuần
          </span>
          <div className="text-2xl font-bold font-mono tabular-nums text-blue-600 dark:text-blue-400 mt-1">
            {weekCompletionRate}%
          </div>
          <span className="text-xs text-slate-500 mt-1 block">
            Tính trên tất cả các ngày có lịch
          </span>
        </div>

        <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Tổng thời lượng hoạch định
          </span>
          <div className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100 mt-1">
            {totalWeekMinutes} phút
          </div>
          <span className="text-xs text-slate-500 mt-1 block">
            Tương đương {(totalWeekMinutes / 60).toFixed(1)} giờ làm việc
          </span>
        </div>
      </div>

      {/* 7-Day Table Breakdown */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-xs font-semibold text-slate-600 dark:text-slate-300">
              <th className="py-3 px-4">Ngày trong tuần</th>
              <th className="py-3 px-4">Trọng tâm ghi nhận</th>
              <th className="py-3 px-4 text-right">Hoàn thành</th>
              <th className="py-3 px-4 text-right">Thời lượng</th>
              <th className="py-3 px-4 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-xs">
            {weekSummaries.map((s) => {
              const j = journals[s.dateKey];
              return (
                <tr
                  key={s.dateKey}
                  className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                >
                  <td className="py-3 px-4 font-medium text-slate-900 dark:text-slate-100">
                    <div>{formatVietnameseDateFull(s.dateKey)}</div>
                    <div className="text-[11px] font-mono tabular-nums text-slate-400">
                      {s.dateKey}
                    </div>
                  </td>
                  <td className="py-3 px-4 text-slate-600 dark:text-slate-400 max-w-xs truncate">
                    {j?.focusGoal ? j.focusGoal : '—'}
                  </td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-800 dark:text-slate-200">
                    {s.completedTasks}/{s.totalTasks} ({s.completionRate}%)
                  </td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-600 dark:text-slate-400">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {s.totalMinutes} phút
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => onSelectDateAndOpenDay(s.dateKey)}
                      className="text-blue-600 dark:text-blue-400 hover:underline font-medium"
                    >
                      Chi tiết
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
