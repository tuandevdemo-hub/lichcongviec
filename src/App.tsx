/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Sun,
  Moon,
  CheckCircle2,
  Clock,
  AlertCircle,
} from 'lucide-react';
import {
  DailyJournal,
  WorkStoreData,
  WorkTask,
  addDaysToDateKey,
  calculateDaySummary,
  carryOverPendingTasks,
  createSeedWorkStore,
  formatVietnameseDateFull,
  formatVietnameseShortWeekday,
  getWeekDateKeys,
  parseDateKey,
  toDateKey,
} from './utils/workNotesLogic';
import { SidebarCalendar } from './components/SidebarCalendar';
import { DayTaskPanel } from './components/DayTaskPanel';
import { DayJournalPanel } from './components/DayJournalPanel';
import {
  MonthCalendarView,
  NotesArchiveView,
  WeeklyReportView,
} from './components/SecondaryViews';

const STORAGE_KEY = 'ngaylam_work_notes_v1';
const THEME_STORAGE_KEY = 'ngaylam_theme_v1';

type ActiveTab = 'day' | 'calendar' | 'archive' | 'report';

export default function App() {
  const todayKey = toDateKey(new Date());
  const [selectedDateKey, setSelectedDateKey] = useState<string>(todayKey);
  const [activeTab, setActiveTab] = useState<ActiveTab>('day');
  const [showQuickAddForm, setShowQuickAddForm] = useState<boolean>(false);
  const [statusNotice, setStatusNotice] = useState<string>('');

  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem(THEME_STORAGE_KEY) === 'dark';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, darkMode ? 'dark' : 'light');
    } catch {
      // ignore storage quota errors
    }
  }, [darkMode]);

  const [store, setStore] = useState<WorkStoreData>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as WorkStoreData;
        if (Array.isArray(parsed.tasks) && parsed.journals) {
          return parsed;
        }
      }
    } catch {
      // fallback to seed
    }
    return createSeedWorkStore(todayKey);
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    } catch {
      // ignore storage errors
    }
  }, [store]);

  const triggerNotice = (msg: string) => {
    setStatusNotice(msg);
    setTimeout(() => {
      setStatusNotice((prev) => (prev === msg ? '' : prev));
    }, 3500);
  };

  const handleAddTask = (newTaskData: Omit<WorkTask, 'id' | 'createdAt'>) => {
    const newTask: WorkTask = {
      ...newTaskData,
      id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      createdAt: new Date().toISOString(),
    };
    setStore((prev) => ({
      ...prev,
      tasks: [newTask, ...prev.tasks],
    }));
    triggerNotice(`Đã thêm công việc "${newTask.title}" vào ngày ${newTask.dateKey}.`);
  };

  const handleToggleTask = (taskId: string) => {
    setStore((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) =>
        t.id === taskId ? { ...t, completed: !t.completed } : t
      ),
    }));
  };

  const handleDeleteTask = (taskId: string) => {
    setStore((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((t) => t.id !== taskId),
    }));
    triggerNotice('Đã xóa công việc khỏi danh sách ngày.');
  };

  const handleUpdateTask = (updated: WorkTask) => {
    setStore((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => (t.id === updated.id ? updated : t)),
    }));
    triggerNotice(`Đã cập nhật "${updated.title}".`);
  };

  const handleToggleSubTask = (taskId: string, subTaskId: string) => {
    setStore((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => {
        if (t.id !== taskId) return t;
        return {
          ...t,
          subTasks: t.subTasks.map((s) =>
            s.id === subTaskId ? { ...s, completed: !s.completed } : s
          ),
        };
      }),
    }));
  };

  const handleAddSubTask = (taskId: string, subTitle: string) => {
    setStore((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => {
        if (t.id !== taskId) return t;
        return {
          ...t,
          subTasks: [
            ...t.subTasks,
            {
              id: `sub-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
              title: subTitle,
              completed: false,
            },
          ],
        };
      }),
    }));
  };

  const handleUpdateJournal = (updatedJournal: DailyJournal) => {
    setStore((prev) => ({
      ...prev,
      journals: {
        ...prev.journals,
        [updatedJournal.dateKey]: updatedJournal,
      },
    }));
  };

  const handleCarryOverToTomorrow = () => {
    const tomorrowKey = addDaysToDateKey(selectedDateKey, 1);
    const { updatedTasks, movedCount } = carryOverPendingTasks(
      store.tasks,
      selectedDateKey,
      tomorrowKey
    );
    if (movedCount === 0) {
      triggerNotice('Không có công việc tồn đọng mới để chuyển sang ngày mai.');
      return;
    }
    setStore((prev) => ({ ...prev, tasks: updatedTasks }));
    triggerNotice(`Đã chuyển ${movedCount} công việc chưa xong sang ngày ${tomorrowKey}.`);
  };

  const handleCarryOverFromYesterday = () => {
    const yesterdayKey = addDaysToDateKey(selectedDateKey, -1);
    const { updatedTasks, movedCount } = carryOverPendingTasks(
      store.tasks,
      yesterdayKey,
      selectedDateKey
    );
    if (movedCount === 0) {
      triggerNotice('Các việc chưa xong của hôm qua đã có trong danh sách hôm nay.');
      return;
    }
    setStore((prev) => ({ ...prev, tasks: updatedTasks }));
    triggerNotice(`Đã kéo ${movedCount} công việc tồn từ ngày ${yesterdayKey} sang.`);
  };

  const handleApplyDailyTemplate = () => {
    const templateTasks: WorkTask[] = [
      {
        id: `tpl-1-${Date.now()}`,
        dateKey: selectedDateKey,
        title: 'Rà soát hộp thư & xác định 3 mục tiêu ưu tiên cao nhất trong ngày',
        note: 'Kiểm tra lịch họp và phản hồi các tin nhắn khẩn từ đối tác.',
        timeRange: '08:30 - 09:00',
        timeBlock: 'morning',
        priority: 'high',
        category: 'Vận hành',
        estimateMinutes: 30,
        completed: false,
        subTasks: [
          { id: `tpl-sub-1-${Date.now()}`, title: 'Chọn 1 việc quan trọng nhất cần xong trước 11h30', completed: false },
        ],
        createdAt: new Date().toISOString(),
      },
      {
        id: `tpl-2-${Date.now()}`,
        dateKey: selectedDateKey,
        title: 'Khung giờ tập trung sâu (Deep Work) giải quyết dự án trọng điểm',
        note: 'Tắt thông báo ngoài luồng để hoàn thành hạng mục chuyên môn.',
        timeRange: '09:15 - 11:15',
        timeBlock: 'morning',
        priority: 'high',
        category: 'Dự án',
        estimateMinutes: 120,
        completed: false,
        subTasks: [],
        createdAt: new Date().toISOString(),
      },
      {
        id: `tpl-3-${Date.now()}`,
        dateKey: selectedDateKey,
        title: 'Tổng kết tiến độ cuối ngày & ghi chú bàn giao cho ngày mai',
        note: 'Cập nhật trạng thái các đầu việc và điền sổ tay nhật ký ngày.',
        timeRange: '17:00 - 17:30',
        timeBlock: 'afternoon',
        priority: 'medium',
        category: 'Cá nhân',
        estimateMinutes: 30,
        completed: false,
        subTasks: [],
        createdAt: new Date().toISOString(),
      },
    ];

    setStore((prev) => ({
      ...prev,
      tasks: [...prev.tasks, ...templateTasks],
    }));
    triggerNotice(`Đã chèn 3 khung công việc mẫu cho ngày ${selectedDateKey}.`);
  };

  const weekDateKeys = getWeekDateKeys(selectedDateKey);
  const daySummary = calculateDaySummary(
    selectedDateKey,
    store.tasks,
    store.journals
  );
  const currentDayTasks = store.tasks.filter(
    (t) => t.dateKey === selectedDateKey
  );

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="flex items-center justify-between gap-8 px-6 py-3.5 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 sticky top-0 z-20">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            setActiveTab('day');
          }}
          className="text-lg font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0"
        >
          NgàyLàm
        </a>

        {/* Zone 2: 4 clean single-line text navigation links */}
        <nav
          aria-label="Điều hướng chính"
          className="flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300 overflow-x-auto"
        >
          <a
            href="#so-tay-ngay"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('day');
            }}
            className={`py-1 transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'day'
                ? 'text-blue-600 dark:text-blue-400 underline underline-offset-8 decoration-2'
                : 'hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Sổ Tay Ngày
          </a>
          <a
            href="#lich-thang"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('calendar');
            }}
            className={`py-1 transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'calendar'
                ? 'text-blue-600 dark:text-blue-400 underline underline-offset-8 decoration-2'
                : 'hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Lịch Tháng
          </a>
          <a
            href="#kho-ghi-chu"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('archive');
            }}
            className={`py-1 transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'archive'
                ? 'text-blue-600 dark:text-blue-400 underline underline-offset-8 decoration-2'
                : 'hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Kho Ghi Chú
          </a>
          <a
            href="#bao-cao-tuan"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('report');
            }}
            className={`py-1 transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'report'
                ? 'text-blue-600 dark:text-blue-400 underline underline-offset-8 decoration-2'
                : 'hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Báo Cáo Tuần
          </a>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={() => {
              setActiveTab('day');
              setShowQuickAddForm(true);
            }}
            className="px-4 py-2 text-xs font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0"
          >
            + Thêm Công Việc
          </button>
        </div>
      </header>

      {/* Workspace Date Bar & Week Strip */}
      <div className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-6 py-3">
        <div className="max-w-[1440px] mx-auto flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          {/* Active Date Heading & Prev/Next Day Controls */}
          <div className="flex items-center justify-between sm:justify-start gap-4">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() =>
                  setSelectedDateKey((d) => addDaysToDateKey(d, -1))
                }
                aria-label="Ngày hôm trước"
                className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() =>
                  setSelectedDateKey((d) => addDaysToDateKey(d, 1))
                }
                aria-label="Ngày kế tiếp"
                className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div>
              <div className="flex items-center gap-2.5">
                <h1 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                  {formatVietnameseDateFull(selectedDateKey)}
                </h1>
                {selectedDateKey === todayKey && (
                  <span className="text-xs font-medium text-blue-600 dark:text-blue-400">
                    · Hôm nay
                  </span>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                <span className="inline-flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span className="font-mono tabular-nums font-medium text-slate-700 dark:text-slate-200">
                    {daySummary.completedTasks}/{daySummary.totalTasks}
                  </span>
                  <span>hoàn thành</span>
                </span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                  <span className="font-mono tabular-nums font-medium text-slate-700 dark:text-slate-200">
                    {daySummary.totalMinutes}
                  </span>
                  <span>phút kế hoạch</span>
                </span>
                {daySummary.highPriorityPending > 0 && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 text-red-600 dark:text-red-400 font-medium">
                      <AlertCircle className="w-3.5 h-3.5" />
                      <span className="font-mono tabular-nums">{daySummary.highPriorityPending}</span>
                      <span>việc ưu tiên cao chưa xong</span>
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* 7-Day Week Strip & Theme Switch */}
          <div className="flex items-center justify-between sm:justify-end gap-3 overflow-x-auto">
            <div className="flex items-center gap-1.5">
              {weekDateKeys.map((dk) => {
                const dt = parseDateKey(dk);
                const isSelected = dk === selectedDateKey;
                const isToday = dk === todayKey;
                const stats = calculateDaySummary(dk, store.tasks, store.journals);

                return (
                  <button
                    key={dk}
                    type="button"
                    onClick={() => {
                      setSelectedDateKey(dk);
                      if (activeTab !== 'day') setActiveTab('day');
                    }}
                    aria-label={`Chuyển sang ${formatVietnameseDateFull(dk)}`}
                    className={`px-2.5 py-1.5 rounded-lg border text-center min-w-[54px] transition-colors ${
                      isSelected
                        ? 'bg-blue-600 border-blue-600 text-white'
                        : isToday
                        ? 'border-blue-600/50 bg-blue-50/50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400 hover:bg-blue-50'
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <div
                      className={`text-[10px] font-medium ${
                        isSelected
                          ? 'text-blue-100'
                          : 'text-slate-400 dark:text-slate-500'
                      }`}
                    >
                      {formatVietnameseShortWeekday(dk)}
                    </div>
                    <div className="text-xs font-bold font-mono tabular-nums">
                      {String(dt.getDate()).padStart(2, '0')}/{String(dt.getMonth() + 1).padStart(2, '0')}
                    </div>
                    <div
                      className={`text-[10px] font-mono tabular-nums mt-0.5 ${
                        isSelected
                          ? 'text-blue-100'
                          : 'text-slate-400 dark:text-slate-500'
                      }`}
                    >
                      {stats.completedTasks}/{stats.totalTasks}
                    </div>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setDarkMode((d) => !d)}
              aria-label={darkMode ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'}
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0"
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>

      {/* Feedback Banner if any */}
      {statusNotice && (
        <div
          role="status"
          className="bg-slate-900 dark:bg-slate-800 text-slate-100 text-xs font-medium px-6 py-2 text-center border-b border-slate-800"
        >
          {statusNotice}
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto">
        {activeTab === 'day' && (
          <div className="flex flex-col lg:flex-row min-h-[calc(100vh-135px)]">
            <SidebarCalendar
              selectedDateKey={selectedDateKey}
              todayKey={todayKey}
              tasks={store.tasks}
              journals={store.journals}
              onSelectDate={(dk) => setSelectedDateKey(dk)}
              onCarryOverFromYesterday={handleCarryOverFromYesterday}
              onCarryOverToTomorrow={handleCarryOverToTomorrow}
              onApplyDailyTemplate={handleApplyDailyTemplate}
            />

            <div className="flex-1 p-5 lg:p-6 flex flex-col xl:flex-row gap-6 min-w-0">
              <DayTaskPanel
                selectedDateKey={selectedDateKey}
                tasks={store.tasks}
                showQuickAddForm={showQuickAddForm}
                onToggleQuickAddForm={setShowQuickAddForm}
                onAddTask={handleAddTask}
                onToggleTask={handleToggleTask}
                onDeleteTask={handleDeleteTask}
                onUpdateTask={handleUpdateTask}
                onToggleSubTask={handleToggleSubTask}
                onAddSubTask={handleAddSubTask}
                onApplyDailyTemplate={handleApplyDailyTemplate}
              />

              <DayJournalPanel
                selectedDateKey={selectedDateKey}
                journal={store.journals[selectedDateKey]}
                dayTasks={currentDayTasks}
                onUpdateJournal={handleUpdateJournal}
              />
            </div>
          </div>
        )}

        {activeTab === 'calendar' && (
          <MonthCalendarView
            selectedDateKey={selectedDateKey}
            todayKey={todayKey}
            tasks={store.tasks}
            journals={store.journals}
            onSelectDateAndOpenDay={(dk) => {
              setSelectedDateKey(dk);
              setActiveTab('day');
            }}
          />
        )}

        {activeTab === 'archive' && (
          <NotesArchiveView
            tasks={store.tasks}
            journals={store.journals}
            onSelectDateAndOpenDay={(dk) => {
              setSelectedDateKey(dk);
              setActiveTab('day');
            }}
          />
        )}

        {activeTab === 'report' && (
          <WeeklyReportView
            selectedDateKey={selectedDateKey}
            tasks={store.tasks}
            journals={store.journals}
            onSelectDateAndOpenDay={(dk) => {
              setSelectedDateKey(dk);
              setActiveTab('day');
            }}
          />
        )}
      </main>
    </div>
  );
}
