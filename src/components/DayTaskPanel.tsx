import React, { useState } from 'react';
import {
  Check,
  Plus,
  Trash2,
  Edit3,
  Clock,
  ChevronDown,
  ChevronUp,
  Search,
  ListChecks,
  CornerDownRight,
} from 'lucide-react';
import {
  CATEGORIES,
  PRIORITY_LABELS,
  TIME_BLOCK_LABELS,
  TaskCategory,
  TaskPriority,
  TimeBlock,
  WorkTask,
  filterAndSortTasks,
} from '../utils/workNotesLogic';

interface DayTaskPanelProps {
  selectedDateKey: string;
  tasks: WorkTask[];
  showQuickAddForm: boolean;
  onToggleQuickAddForm: (show: boolean) => void;
  onAddTask: (newTask: Omit<WorkTask, 'id' | 'createdAt'>) => void;
  onToggleTask: (taskId: string) => void;
  onDeleteTask: (taskId: string) => void;
  onUpdateTask: (task: WorkTask) => void;
  onToggleSubTask: (taskId: string, subTaskId: string) => void;
  onAddSubTask: (taskId: string, title: string) => void;
  onApplyDailyTemplate: () => void;
}

export const DayTaskPanel: React.FC<DayTaskPanelProps> = ({
  selectedDateKey,
  tasks,
  showQuickAddForm,
  onToggleQuickAddForm,
  onAddTask,
  onToggleTask,
  onDeleteTask,
  onUpdateTask,
  onToggleSubTask,
  onAddSubTask,
  onApplyDailyTemplate,
}) => {
  // Filter states
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'completed'>('all');
  const [timeBlockFilter, setTimeBlockFilter] = useState<'all' | TimeBlock>('all');
  const [categoryFilter, setCategoryFilter] = useState<'all' | TaskCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // New Task Form states
  const [title, setTitle] = useState('');
  const [note, setNote] = useState('');
  const [timeRange, setTimeRange] = useState('09:00 - 10:00');
  const [timeBlock, setTimeBlock] = useState<TimeBlock>('morning');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [category, setCategory] = useState<TaskCategory>('Dự án');
  const [estimateMinutes, setEstimateMinutes] = useState<number>(60);
  const [formError, setFormError] = useState('');

  // Editing task state
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editNote, setEditNote] = useState('');
  const [editTimeRange, setEditTimeRange] = useState('');
  const [editPriority, setEditPriority] = useState<TaskPriority>('medium');
  const [editCategory, setEditCategory] = useState<TaskCategory>('Dự án');
  const [editEstimate, setEditEstimate] = useState<number>(60);

  // Expanded subtasks & new subtask input per task
  const [expandedTaskIds, setExpandedTaskIds] = useState<Record<string, boolean>>({});
  const [newSubTaskInputs, setNewSubTaskInputs] = useState<Record<string, string>>({});

  const filteredTasks = filterAndSortTasks(tasks, {
    dateKey: selectedDateKey,
    status: statusFilter,
    timeBlock: timeBlockFilter,
    category: categoryFilter,
    searchQuery,
  });

  const allDayTasksCount = tasks.filter((t) => t.dateKey === selectedDateKey).length;

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) {
      setFormError('Vui lòng nhập tên đầu việc cần thực hiện.');
      return;
    }

    onAddTask({
      dateKey: selectedDateKey,
      title: trimmed,
      note: note.trim(),
      timeRange: timeRange.trim() || '09:00 - 10:00',
      timeBlock,
      priority,
      category,
      estimateMinutes: Math.max(5, Number(estimateMinutes) || 30),
      completed: false,
      subTasks: [],
    });

    setTitle('');
    setNote('');
    setFormError('');
    onToggleQuickAddForm(false);
  };

  const startEditing = (task: WorkTask) => {
    setEditingTaskId(task.id);
    setEditTitle(task.title);
    setEditNote(task.note);
    setEditTimeRange(task.timeRange);
    setEditPriority(task.priority);
    setEditCategory(task.category);
    setEditEstimate(task.estimateMinutes);
  };

  const handleSaveEdit = (task: WorkTask) => {
    if (!editTitle.trim()) return;
    onUpdateTask({
      ...task,
      title: editTitle.trim(),
      note: editNote.trim(),
      timeRange: editTimeRange.trim() || task.timeRange,
      priority: editPriority,
      category: editCategory,
      estimateMinutes: Math.max(5, Number(editEstimate) || 30),
    });
    setEditingTaskId(null);
  };

  const toggleExpandSubtasks = (taskId: string) => {
    setExpandedTaskIds((prev) => ({
      ...prev,
      [taskId]: !prev[taskId],
    }));
  };

  const handleSubTaskSubmit = (taskId: string, e: React.FormEvent) => {
    e.preventDefault();
    const val = (newSubTaskInputs[taskId] || '').trim();
    if (!val) return;
    onAddSubTask(taskId, val);
    setNewSubTaskInputs((prev) => ({ ...prev, [taskId]: '' }));
    setExpandedTaskIds((prev) => ({ ...prev, [taskId]: true }));
  };

  return (
    <section className="flex-1 min-w-0 flex flex-col gap-4">
      {/* Section Header & Quick Input Trigger */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Kế hoạch & Danh sách công việc
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Quản lý đầu việc theo khung giờ, mức ưu tiên và các bước kiểm tra chi tiết.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onToggleQuickAddForm(!showQuickAddForm)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
          <span>{showQuickAddForm ? 'Thu gọn biểu mẫu' : 'Thêm công việc mới'}</span>
        </button>
      </div>

      {/* Add Task Form */}
      {showQuickAddForm && (
        <form
          onSubmit={handleCreateSubmit}
          className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3.5"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
              Thêm đầu việc cho ngày {selectedDateKey}
            </span>
            {formError && (
              <span role="alert" className="text-xs font-medium text-red-600 dark:text-red-400">
                {formError}
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
            <div className="sm:col-span-8">
              <label
                htmlFor="new-task-title"
                className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1"
              >
                Tên công việc *
              </label>
              <input
                id="new-task-title"
                type="text"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (formError) setFormError('');
                }}
                placeholder="VD: Họp nghiệm thu giao diện với khách hàng..."
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-600"
              />
            </div>

            <div className="sm:col-span-4">
              <label
                htmlFor="new-task-time-range"
                className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1"
              >
                Khung giờ thực hiện
              </label>
              <input
                id="new-task-time-range"
                type="text"
                value={timeRange}
                onChange={(e) => setTimeRange(e.target.value)}
                placeholder="09:00 - 10:30"
                className="w-full px-3 py-2 text-sm font-mono tabular-nums rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-600"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label
                htmlFor="new-task-timeblock"
                className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1"
              >
                Buổi trong ngày
              </label>
              <select
                id="new-task-timeblock"
                value={timeBlock}
                onChange={(e) => setTimeBlock(e.target.value as TimeBlock)}
                className="w-full px-2.5 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-600"
              >
                <option value="morning">Buổi sáng</option>
                <option value="afternoon">Buổi chiều</option>
                <option value="evening">Buổi tối</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="new-task-category"
                className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1"
              >
                Danh mục
              </label>
              <select
                id="new-task-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as TaskCategory)}
                className="w-full px-2.5 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-600"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="new-task-priority"
                className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1"
              >
                Độ ưu tiên
              </label>
              <select
                id="new-task-priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value as TaskPriority)}
                className="w-full px-2.5 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-600"
              >
                <option value="high">Ưu tiên cao</option>
                <option value="medium">Trung bình</option>
                <option value="low">Ưu tiên thấp</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="new-task-estimate"
                className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1"
              >
                Thời lượng (phút)
              </label>
              <input
                id="new-task-estimate"
                type="number"
                min={5}
                max={480}
                step={5}
                value={estimateMinutes}
                onChange={(e) => setEstimateMinutes(Number(e.target.value))}
                className="w-full px-2.5 py-2 text-xs font-mono tabular-nums rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-600"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="new-task-note"
              className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1"
            >
              Ghi chú chi tiết / Yêu cầu đầu ra
            </label>
            <input
              id="new-task-note"
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Ghi chú tài liệu đính kèm, người phối hợp hoặc kết quả cần đạt..."
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-600"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => onToggleQuickAddForm(false)}
              className="px-3.5 py-1.5 text-xs font-medium rounded-lg text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              Đóng
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 text-xs font-medium rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors"
            >
              Lưu công việc
            </button>
          </div>
        </form>
      )}

      {/* Filter & Search Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        {/* Status Segmented Filter */}
        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg shrink-0">
          <button
            type="button"
            onClick={() => setStatusFilter('all')}
            className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              statusFilter === 'all'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Tất cả
          </button>
          <button
            type="button"
            onClick={() => setStatusFilter('pending')}
            className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              statusFilter === 'pending'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Chưa xong
          </button>
          <button
            type="button"
            onClick={() => setStatusFilter('completed')}
            className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              statusFilter === 'completed'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Đã xong
          </button>
        </div>

        {/* Category & TimeBlock Selects + Search */}
        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 flex-1 justify-end min-w-0">
          <select
            aria-label="Lọc theo buổi"
            value={timeBlockFilter}
            onChange={(e) => setTimeBlockFilter(e.target.value as 'all' | TimeBlock)}
            className="px-2 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 shrink-0"
          >
            <option value="all">Mọi buổi</option>
            <option value="morning">Buổi sáng</option>
            <option value="afternoon">Buổi chiều</option>
            <option value="evening">Buổi tối</option>
          </select>

          <select
            aria-label="Lọc theo danh mục"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as 'all' | TaskCategory)}
            className="px-2 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 shrink-0"
          >
            <option value="all">Mọi danh mục</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <div className="relative w-full sm:w-40 md:w-44 shrink-0">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              aria-label="Tìm công việc trong ngày"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm đầu việc..."
              className="w-full pl-8 pr-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-600"
            />
          </div>
        </div>
      </div>

      {/* Tasks List */}
      {filteredTasks.length === 0 ? (
        <div className="p-8 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-center space-y-3">
          <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 flex items-center justify-center mx-auto">
            <ListChecks className="w-5 h-5" />
          </div>
          <div className="max-w-sm mx-auto">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              {allDayTasksCount === 0
                ? 'Chưa có công việc nào trong ngày này'
                : 'Không tìm thấy công việc phù hợp bộ lọc'}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {allDayTasksCount === 0
                ? 'Bắt đầu ngày làm việc bằng cách thêm đầu việc mới hoặc áp dụng mẫu lịch trình tiêu chuẩn.'
                : 'Thử xóa từ khóa tìm kiếm hoặc chuyển bộ lọc trạng thái về "Tất cả".'}
            </p>
          </div>
          <div className="flex items-center justify-center gap-2.5 pt-1">
            {allDayTasksCount === 0 ? (
              <>
                <button
                  type="button"
                  onClick={() => onToggleQuickAddForm(true)}
                  className="px-3.5 py-2 text-xs font-medium rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors"
                >
                  Thêm công việc đầu tiên
                </button>
                <button
                  type="button"
                  onClick={onApplyDailyTemplate}
                  className="px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                >
                  Dùng mẫu ngày tiêu chuẩn
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setStatusFilter('all');
                  setTimeBlockFilter('all');
                  setCategoryFilter('all');
                  setSearchQuery('');
                }}
                className="px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
              >
                Xóa bộ lọc
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 divide-y divide-slate-200 dark:divide-slate-800">
          {filteredTasks.map((task) => {
            const isEditing = editingTaskId === task.id;
            const isExpanded =
              expandedTaskIds[task.id] ?? task.subTasks.length > 0;
            const completedSubCount = task.subTasks.filter((s) => s.completed).length;

            const priorityColorClass =
              task.priority === 'high'
                ? 'text-red-600 dark:text-red-400 font-medium'
                : task.priority === 'medium'
                ? 'text-amber-600 dark:text-amber-400'
                : 'text-slate-500 dark:text-slate-400';

            return (
              <div
                key={task.id}
                className={`p-4 transition-colors ${
                  task.completed
                    ? 'bg-slate-50/60 dark:bg-slate-900/40'
                    : 'hover:bg-slate-50/80 dark:hover:bg-slate-800/40'
                }`}
              >
                {isEditing ? (
                  <div className="space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      <input
                        type="text"
                        aria-label="Sửa tên công việc"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        className="sm:col-span-2 px-3 py-1.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                      />
                      <input
                        type="text"
                        aria-label="Sửa khung giờ"
                        value={editTimeRange}
                        onChange={(e) => setEditTimeRange(e.target.value)}
                        className="px-3 py-1.5 text-xs font-mono tabular-nums rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                      />
                    </div>
                    <div className="grid grid-cols-3 gap-2.5">
                      <select
                        aria-label="Sửa danh mục"
                        value={editCategory}
                        onChange={(e) => setEditCategory(e.target.value as TaskCategory)}
                        className="px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
                      >
                        {CATEGORIES.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                      <select
                        aria-label="Sửa độ ưu tiên"
                        value={editPriority}
                        onChange={(e) => setEditPriority(e.target.value as TaskPriority)}
                        className="px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
                      >
                        <option value="high">Ưu tiên cao</option>
                        <option value="medium">Trung bình</option>
                        <option value="low">Ưu tiên thấp</option>
                      </select>
                      <input
                        type="number"
                        aria-label="Sửa thời lượng phút"
                        value={editEstimate}
                        onChange={(e) => setEditEstimate(Number(e.target.value))}
                        className="px-2.5 py-1.5 text-xs font-mono tabular-nums rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
                      />
                    </div>
                    <input
                      type="text"
                      aria-label="Sửa ghi chú"
                      value={editNote}
                      onChange={(e) => setEditNote(e.target.value)}
                      placeholder="Ghi chú chi tiết..."
                      className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                    />
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingTaskId(null)}
                        className="px-3 py-1 text-xs rounded-md text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                      >
                        Hủy
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSaveEdit(task)}
                        className="px-3 py-1 text-xs font-medium rounded-md bg-blue-600 text-white hover:bg-blue-700"
                      >
                        Cập nhật
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-start gap-3">
                    {/* Accessible Completion Checkbox Button */}
                    <button
                      type="button"
                      onClick={() => onToggleTask(task.id)}
                      aria-label={
                        task.completed
                          ? `Bỏ đánh dấu hoàn thành '${task.title}'`
                          : `Đánh dấu hoàn thành '${task.title}'`
                      }
                      className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                        task.completed
                          ? 'bg-emerald-600 border-emerald-600 text-white'
                          : 'border-slate-300 dark:border-slate-600 hover:border-blue-600 dark:hover:border-blue-400'
                      }`}
                    >
                      {task.completed && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                    </button>

                    {/* Task Body */}
                    <div className="flex-1 min-w-0">
                      {/* Unboxed Metadata Line (Zero-Pill Discipline) */}
                      <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 mb-1">
                        <span className="font-mono tabular-nums text-slate-700 dark:text-slate-300">
                          {task.timeRange}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{TIME_BLOCK_LABELS[task.timeBlock].split(' ')[0] + ' ' + TIME_BLOCK_LABELS[task.timeBlock].split(' ')[1]}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-medium text-slate-700 dark:text-slate-300">
                          {task.category}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className={priorityColorClass}>
                          {PRIORITY_LABELS[task.priority]}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          <span className="font-mono tabular-nums">{task.estimateMinutes}</span>
                          <span>phút</span>
                        </span>
                      </div>

                      {/* Title */}
                      <h3
                        className={`text-sm font-medium leading-snug ${
                          task.completed
                            ? 'line-through text-slate-400 dark:text-slate-500'
                            : 'text-slate-900 dark:text-slate-100'
                        }`}
                      >
                        {task.title}
                      </h3>

                      {/* Task Note */}
                      {task.note && (
                        <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                          {task.note}
                        </p>
                      )}

                      {/* Subtasks Toggle & Inline Checklist */}
                      <div className="mt-2.5">
                        <button
                          type="button"
                          onClick={() => toggleExpandSubtasks(task.id)}
                          className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 transition-colors"
                        >
                          <CornerDownRight className="w-3 h-3" />
                          <span>
                            Việc nhỏ (<span className="font-mono tabular-nums">{completedSubCount}/{task.subTasks.length}</span>)
                          </span>
                          {isExpanded ? (
                            <ChevronUp className="w-3 h-3" />
                          ) : (
                            <ChevronDown className="w-3 h-3" />
                          )}
                        </button>

                        {isExpanded && (
                          <div className="mt-2 pl-3 border-l border-slate-200 dark:border-slate-800 space-y-1.5">
                            {task.subTasks.map((sub) => (
                              <div
                                key={sub.id}
                                className="flex items-center gap-2 text-xs"
                              >
                                <button
                                  type="button"
                                  onClick={() => onToggleSubTask(task.id, sub.id)}
                                  aria-label={`Đánh dấu bước nhỏ '${sub.title}'`}
                                  className={`w-3.5 h-3.5 rounded-xs border flex items-center justify-center shrink-0 ${
                                    sub.completed
                                      ? 'bg-blue-600 border-blue-600 text-white'
                                      : 'border-slate-300 dark:border-slate-600'
                                  }`}
                                >
                                  {sub.completed && <Check className="w-2.5 h-2.5" />}
                                </button>
                                <span
                                  className={
                                    sub.completed
                                      ? 'line-through text-slate-400 dark:text-slate-500'
                                      : 'text-slate-700 dark:text-slate-300'
                                  }
                                >
                                  {sub.title}
                                </span>
                              </div>
                            ))}

                            <form
                              onSubmit={(e) => handleSubTaskSubmit(task.id, e)}
                              className="flex items-center gap-1.5 pt-1"
                            >
                              <input
                                type="text"
                                aria-label={`Thêm bước nhỏ cho '${task.title}'`}
                                value={newSubTaskInputs[task.id] || ''}
                                onChange={(e) =>
                                  setNewSubTaskInputs((prev) => ({
                                    ...prev,
                                    [task.id]: e.target.value,
                                  }))
                                }
                                placeholder="+ Thêm bước kiểm tra nhỏ..."
                                className="flex-1 max-w-xs px-2 py-1 text-xs rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-slate-800 dark:text-slate-200 focus:outline-none focus:border-blue-600"
                              />
                              <button
                                type="submit"
                                className="px-2 py-1 text-xs font-medium rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
                              >
                                Thêm
                              </button>
                            </form>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Edit & Delete Actions */}
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => startEditing(task)}
                        aria-label={`Chỉnh sửa '${task.title}'`}
                        className="p-1.5 rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteTask(task.id)}
                        aria-label={`Xóa '${task.title}'`}
                        className="p-1.5 rounded-md text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
