export type TaskPriority = 'high' | 'medium' | 'low';
export type TaskCategory = 'Dự án' | 'Họp' | 'Khách hàng' | 'Vận hành' | 'Cá nhân';
export type TimeBlock = 'morning' | 'afternoon' | 'evening';

export interface SubTask {
  id: string;
  title: string;
  completed: boolean;
}

export interface WorkTask {
  id: string;
  dateKey: string; // YYYY-MM-DD
  title: string;
  note: string;
  timeRange: string; // e.g., "08:30 - 10:00"
  timeBlock: TimeBlock;
  priority: TaskPriority;
  category: TaskCategory;
  estimateMinutes: number;
  completed: boolean;
  subTasks: SubTask[];
  createdAt: string;
}

export interface DailyJournal {
  dateKey: string; // YYYY-MM-DD
  focusGoal: string; // Mục tiêu trọng tâm trong ngày
  workLog: string; // Ghi chú chi tiết công việc / Biên bản họp
  blockersAndIdeas: string; // Vướng mắc & Ý tưởng phát sinh
  endOfDayReview: string; // Tổng kết cuối ngày
  energyLevel: 'Tốt' | 'Ổn định' | 'Cần nghỉ ngơi';
  updatedAt: string;
}

export interface WorkStoreData {
  tasks: WorkTask[];
  journals: Record<string, DailyJournal>;
}

export interface DaySummaryStats {
  dateKey: string;
  totalTasks: number;
  completedTasks: number;
  pendingTasks: number;
  completionRate: number;
  totalMinutes: number;
  completedMinutes: number;
  highPriorityPending: number;
  hasJournalContent: boolean;
}

export const CATEGORIES: TaskCategory[] = [
  'Dự án',
  'Họp',
  'Khách hàng',
  'Vận hành',
  'Cá nhân',
];

export const PRIORITY_LABELS: Record<TaskPriority, string> = {
  high: 'Ưu tiên cao',
  medium: 'Trung bình',
  low: 'Ưu tiên thấp',
};

export const TIME_BLOCK_LABELS: Record<TimeBlock, string> = {
  morning: 'Buổi sáng (06:00 - 12:00)',
  afternoon: 'Buổi chiều (12:00 - 18:00)',
  evening: 'Buổi tối (18:00 - 23:00)',
};

export function toDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseDateKey(dateKey: string): Date {
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1, 12, 0, 0);
}

export function addDaysToDateKey(dateKey: string, deltaDays: number): string {
  const dt = parseDateKey(dateKey);
  dt.setDate(dt.getDate() + deltaDays);
  return toDateKey(dt);
}

export function getWeekDateKeys(anchorDateKey: string): string[] {
  const dt = parseDateKey(anchorDateKey);
  const dayOfWeek = dt.getDay(); // 0 (Sun) - 6 (Sat)
  // Start week on Monday (Thứ 2)
  const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  const monday = new Date(dt);
  monday.setDate(dt.getDate() + mondayOffset);

  const keys: string[] = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    keys.push(toDateKey(d));
  }
  return keys;
}

export function getMonthCalendarGrid(year: number, monthIndex: number): {
  dateKey: string;
  dayNumber: number;
  inCurrentMonth: boolean;
}[] {
  const firstDay = new Date(year, monthIndex, 1, 12, 0, 0);
  const startDayOfWeek = firstDay.getDay(); // 0=Sun..6=Sat
  const leadDays = startDayOfWeek === 0 ? 6 : startDayOfWeek - 1; // Monday start

  const gridStart = new Date(year, monthIndex, 1 - leadDays, 12, 0, 0);
  const cells: { dateKey: string; dayNumber: number; inCurrentMonth: boolean }[] = [];

  for (let i = 0; i < 42; i++) {
    const cellDate = new Date(gridStart);
    cellDate.setDate(gridStart.getDate() + i);
    cells.push({
      dateKey: toDateKey(cellDate),
      dayNumber: cellDate.getDate(),
      inCurrentMonth: cellDate.getMonth() === monthIndex,
    });
  }
  return cells;
}

export function formatVietnameseDateFull(dateKey: string): string {
  const dt = parseDateKey(dateKey);
  const weekdays = [
    'Chủ Nhật',
    'Thứ Hai',
    'Thứ Ba',
    'Thứ Tư',
    'Thứ Năm',
    'Thứ Sáu',
    'Thứ Bảy',
  ];
  const dayName = weekdays[dt.getDay()];
  const day = String(dt.getDate()).padStart(2, '0');
  const month = String(dt.getMonth() + 1).padStart(2, '0');
  const year = dt.getFullYear();
  return `${dayName}, ${day}/${month}/${year}`;
}

export function formatVietnameseShortWeekday(dateKey: string): string {
  const dt = parseDateKey(dateKey);
  const shortDays = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
  return shortDays[dt.getDay()];
}

export function createEmptyJournal(dateKey: string): DailyJournal {
  return {
    dateKey,
    focusGoal: '',
    workLog: '',
    blockersAndIdeas: '',
    endOfDayReview: '',
    energyLevel: 'Tốt',
    updatedAt: new Date().toISOString(),
  };
}

export function hasNonEmptyJournal(journal?: DailyJournal): boolean {
  if (!journal) return false;
  return Boolean(
    journal.focusGoal.trim() ||
      journal.workLog.trim() ||
      journal.blockersAndIdeas.trim() ||
      journal.endOfDayReview.trim()
  );
}

export function calculateDaySummary(
  dateKey: string,
  tasks: WorkTask[],
  journals: Record<string, DailyJournal>
): DaySummaryStats {
  const dayTasks = tasks.filter((t) => t.dateKey === dateKey);
  const totalTasks = dayTasks.length;
  const completedTasks = dayTasks.filter((t) => t.completed).length;
  const pendingTasks = totalTasks - completedTasks;
  const completionRate =
    totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);
  const totalMinutes = dayTasks.reduce(
    (acc, t) => acc + (Number(t.estimateMinutes) || 0),
    0
  );
  const completedMinutes = dayTasks
    .filter((t) => t.completed)
    .reduce((acc, t) => acc + (Number(t.estimateMinutes) || 0), 0);
  const highPriorityPending = dayTasks.filter(
    (t) => !t.completed && t.priority === 'high'
  ).length;

  return {
    dateKey,
    totalTasks,
    completedTasks,
    pendingTasks,
    completionRate,
    totalMinutes,
    completedMinutes,
    highPriorityPending,
    hasJournalContent: hasNonEmptyJournal(journals[dateKey]),
  };
}

export interface TaskFilterOptions {
  dateKey?: string;
  status?: 'all' | 'pending' | 'completed';
  priority?: 'all' | TaskPriority;
  category?: 'all' | TaskCategory;
  timeBlock?: 'all' | TimeBlock;
  searchQuery?: string;
}

const PRIORITY_WEIGHT: Record<TaskPriority, number> = {
  high: 3,
  medium: 2,
  low: 1,
};

const TIME_BLOCK_WEIGHT: Record<TimeBlock, number> = {
  morning: 1,
  afternoon: 2,
  evening: 3,
};

export function filterAndSortTasks(
  tasks: WorkTask[],
  options: TaskFilterOptions
): WorkTask[] {
  const query = (options.searchQuery || '').trim().toLowerCase();

  return tasks
    .filter((task) => {
      if (options.dateKey && task.dateKey !== options.dateKey) return false;
      if (options.status === 'pending' && task.completed) return false;
      if (options.status === 'completed' && !task.completed) return false;
      if (
        options.priority &&
        options.priority !== 'all' &&
        task.priority !== options.priority
      ) {
        return false;
      }
      if (
        options.category &&
        options.category !== 'all' &&
        task.category !== options.category
      ) {
        return false;
      }
      if (
        options.timeBlock &&
        options.timeBlock !== 'all' &&
        task.timeBlock !== options.timeBlock
      ) {
        return false;
      }
      if (query) {
        const inTitle = task.title.toLowerCase().includes(query);
        const inNote = task.note.toLowerCase().includes(query);
        const inCategory = task.category.toLowerCase().includes(query);
        const inSubtasks = task.subTasks.some((s) =>
          s.title.toLowerCase().includes(query)
        );
        if (!inTitle && !inNote && !inCategory && !inSubtasks) return false;
      }
      return true;
    })
    .sort((a, b) => {
      if (a.completed !== b.completed) {
        return a.completed ? 1 : -1;
      }
      if (TIME_BLOCK_WEIGHT[a.timeBlock] !== TIME_BLOCK_WEIGHT[b.timeBlock]) {
        return TIME_BLOCK_WEIGHT[a.timeBlock] - TIME_BLOCK_WEIGHT[b.timeBlock];
      }
      if (PRIORITY_WEIGHT[b.priority] !== PRIORITY_WEIGHT[a.priority]) {
        return PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority];
      }
      return a.timeRange.localeCompare(b.timeRange);
    });
}

export function carryOverPendingTasks(
  tasks: WorkTask[],
  fromDateKey: string,
  toDateKey: string
): { updatedTasks: WorkTask[]; movedCount: number } {
  if (fromDateKey === toDateKey) {
    return { updatedTasks: tasks, movedCount: 0 };
  }

  const pendingOnSource = tasks.filter(
    (t) => t.dateKey === fromDateKey && !t.completed
  );
  if (pendingOnSource.length === 0) {
    return { updatedTasks: tasks, movedCount: 0 };
  }

  const existingTitlesOnTarget = new Set(
    tasks
      .filter((t) => t.dateKey === toDateKey)
      .map((t) => t.title.trim().toLowerCase())
  );

  const clonedForTarget: WorkTask[] = [];
  for (const item of pendingOnSource) {
    if (!existingTitlesOnTarget.has(item.title.trim().toLowerCase())) {
      clonedForTarget.push({
        ...item,
        id: `${item.id}-rollover-${toDateKey}`,
        dateKey: toDateKey,
        note: item.note
          ? `${item.note} (Chuyển từ ${fromDateKey})`
          : `Chuyển từ ngày ${fromDateKey}`,
        subTasks: item.subTasks.map((s) => ({ ...s })),
      });
    }
  }

  return {
    updatedTasks: [...tasks, ...clonedForTarget],
    movedCount: clonedForTarget.length,
  };
}

export function exportDayToMarkdown(
  dateKey: string,
  tasks: WorkTask[],
  journal?: DailyJournal
): string {
  const dayTasks = filterAndSortTasks(tasks, { dateKey });
  const completedCount = dayTasks.filter((t) => t.completed).length;

  const lines: string[] = [
    `# Nhật Ký Công Việc — ${formatVietnameseDateFull(dateKey)} (${dateKey})`,
    '',
    `Tiến độ: ${completedCount}/${dayTasks.length} công việc hoàn thành`,
    '',
  ];

  if (journal && hasNonEmptyJournal(journal)) {
    lines.push('## 1. Trọng Tâm & Ghi Chú Ngày');
    if (journal.focusGoal.trim()) {
      lines.push(`- **Mục tiêu trọng tâm:** ${journal.focusGoal.trim()}`);
    }
    if (journal.workLog.trim()) {
      lines.push('', '### Ghi chú công việc & Biên bản họp', journal.workLog.trim());
    }
    if (journal.blockersAndIdeas.trim()) {
      lines.push('', '### Vướng mắc & Ý tưởng', journal.blockersAndIdeas.trim());
    }
    if (journal.endOfDayReview.trim()) {
      lines.push('', '### Tổng kết cuối ngày', journal.endOfDayReview.trim());
    }
    lines.push('');
  }

  lines.push('## 2. Danh Sách Công Việc Trong Ngày');
  if (dayTasks.length === 0) {
    lines.push('_Chưa có công việc nào được ghi nhận._');
  } else {
    for (const t of dayTasks) {
      const check = t.completed ? '[x]' : '[ ]';
      lines.push(
        `- ${check} **${t.title}** (${t.timeRange} · ${t.category} · ${PRIORITY_LABELS[t.priority]} · ${t.estimateMinutes} phút)`
      );
      if (t.note.trim()) {
        lines.push(`  - Ghi chú: ${t.note.trim()}`);
      }
      for (const sub of t.subTasks) {
        lines.push(`  - ${sub.completed ? '[x]' : '[ ]'} ${sub.title}`);
      }
    }
  }

  return lines.join('\n');
}

export function createSeedWorkStore(todayKey: string): WorkStoreData {
  const yesterdayKey = addDaysToDateKey(todayKey, -1);
  const tomorrowKey = addDaysToDateKey(todayKey, 1);

  const tasks: WorkTask[] = [
    {
      id: 'task-today-1',
      dateKey: todayKey,
      title: 'Rà soát lộ trình phát hành sản phẩm Quý 4',
      note: 'Chốt danh sách tính năng ưu tiên với nhóm Kỹ thuật và Thiết kế trước 10h.',
      timeRange: '08:30 - 09:45',
      timeBlock: 'morning',
      priority: 'high',
      category: 'Dự án',
      estimateMinutes: 75,
      completed: true,
      subTasks: [
        { id: 'st-1', title: 'Kiểm tra tiến độ 4 hạng mục giao diện', completed: true },
        { id: 'st-2', title: 'Cập nhật tài liệu đặc tả kỹ thuật', completed: true },
      ],
      createdAt: new Date().toISOString(),
    },
    {
      id: 'task-today-2',
      dateKey: todayKey,
      title: 'Họp đồng bộ tiến độ tuần cùng đội Vận hành',
      note: 'Thống nhất quy trình bàn giao ticket hỗ trợ khách hàng doanh nghiệp.',
      timeRange: '10:15 - 11:15',
      timeBlock: 'morning',
      priority: 'medium',
      category: 'Họp',
      estimateMinutes: 60,
      completed: false,
      subTasks: [
        { id: 'st-3', title: 'Chuẩn bị số liệu SLA tuần trước', completed: true },
        { id: 'st-4', title: 'Ghi biên bản phân công đầu mối trực', completed: false },
      ],
      createdAt: new Date().toISOString(),
    },
    {
      id: 'task-today-3',
      dateKey: todayKey,
      title: 'Gửi báo giá & phương án triển khai cho đối tác Minh Long',
      note: 'Đính kèm bảng phân tích chi phí hạ tầng và lịch trình 6 tuần.',
      timeRange: '14:00 - 15:30',
      timeBlock: 'afternoon',
      priority: 'high',
      category: 'Khách hàng',
      estimateMinutes: 90,
      completed: false,
      subTasks: [
        { id: 'st-5', title: 'Kiểm tra lại chiết khấu gói năm', completed: false },
      ],
      createdAt: new Date().toISOString(),
    },
    {
      id: 'task-today-4',
      dateKey: todayKey,
      title: 'Tối ưu bảng đối soát chi phí vận hành tháng',
      note: 'Rà soát các khoản chi dịch vụ đám mây và bản quyền phần mềm.',
      timeRange: '16:00 - 17:00',
      timeBlock: 'afternoon',
      priority: 'low',
      category: 'Vận hành',
      estimateMinutes: 60,
      completed: false,
      subTasks: [],
      createdAt: new Date().toISOString(),
    },
    {
      id: 'task-today-5',
      dateKey: todayKey,
      title: 'Tổng hợp ghi chú ngày & lên danh sách 3 việc quan trọng cho ngày mai',
      note: 'Dành 20 phút cuối ngày làm sạch hộp thư đến.',
      timeRange: '18:30 - 19:00',
      timeBlock: 'evening',
      priority: 'medium',
      category: 'Cá nhân',
      estimateMinutes: 30,
      completed: false,
      subTasks: [],
      createdAt: new Date().toISOString(),
    },
    {
      id: 'task-yesterday-1',
      dateKey: yesterdayKey,
      title: 'Hoàn thiện bản thiết kế luồng thanh toán tự động',
      note: 'Đã duyệt cùng trưởng nhóm sản phẩm và chuyển sang giai đoạn lập trình.',
      timeRange: '09:00 - 11:00',
      timeBlock: 'morning',
      priority: 'high',
      category: 'Dự án',
      estimateMinutes: 120,
      completed: true,
      subTasks: [],
      createdAt: new Date().toISOString(),
    },
    {
      id: 'task-yesterday-2',
      dateKey: yesterdayKey,
      title: 'Đối chiếu hợp đồng dịch vụ bảo trì máy chủ',
      note: 'Cần xác nhận lại phụ lục bảo mật dữ liệu trước khi ký.',
      timeRange: '15:00 - 16:00',
      timeBlock: 'afternoon',
      priority: 'medium',
      category: 'Vận hành',
      estimateMinutes: 60,
      completed: false,
      subTasks: [],
      createdAt: new Date().toISOString(),
    },
    {
      id: 'task-tomorrow-1',
      dateKey: tomorrowKey,
      title: 'Buổi trình bày giải pháp kỹ thuật với khách hàng khu vực phía Nam',
      note: 'Chuẩn bị bản demo trực tiếp và tài liệu hỏi đáp kỹ thuật.',
      timeRange: '09:30 - 11:00',
      timeBlock: 'morning',
      priority: 'high',
      category: 'Khách hàng',
      estimateMinutes: 90,
      completed: false,
      subTasks: [],
      createdAt: new Date().toISOString(),
    },
  ];

  const journals: Record<string, DailyJournal> = {
    [todayKey]: {
      dateKey: todayKey,
      focusGoal: 'Chốt lộ trình phát hành Quý 4 và hoàn tất báo giá cho đối tác Minh Long.',
      workLog:
        '- Cuộc họp sáng với đội Kỹ thuật diễn ra đúng tiến độ: đã thống nhất cắt giảm 2 tính năng phụ để ưu tiên tốc độ tải trang.\n- Đã nhận phản hồi từ bộ phận Tài chính về khung chiết khấu mới cho hợp đồng 12 tháng.',
      blockersAndIdeas:
        '- Cần xác nhận thêm thời gian bàn giao môi trường thử nghiệm từ nhóm Hạ tầng.\n- Ý tưởng: Tạo mẫu biên bản bàn giao chuẩn để tiết kiệm 30 phút mỗi tuần cho đội Vận hành.',
      endOfDayReview:
        'Hoàn thành tốt hạng mục trọng tâm buổi sáng. Buổi chiều tập trung dứt điểm hồ sơ báo giá.',
      energyLevel: 'Tốt',
      updatedAt: new Date().toISOString(),
    },
    [yesterdayKey]: {
      dateKey: yesterdayKey,
      focusGoal: 'Nghiệm thu luồng thanh toán mới và rà soát hợp đồng bảo trì.',
      workLog:
        '- Đã kiểm thử 14 kịch bản thanh toán qua cổng nội địa và quốc tế.\n- Ghi nhận 1 mục cần bổ sung ở phụ lục bảo mật hợp đồng bảo trì.',
      blockersAndIdeas: 'Pháp chế sẽ gửi lại bản hiệu đính phụ lục vào sáng hôm sau.',
      endOfDayReview: 'Tiến độ dự án đảm bảo, còn 1 việc hành chính chuyển sang ngày kế tiếp.',
      energyLevel: 'Ổn định',
      updatedAt: new Date().toISOString(),
    },
  };

  return { tasks, journals };
}
