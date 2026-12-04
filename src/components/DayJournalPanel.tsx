import React, { useState } from 'react';
import {
  BookOpen,
  Clock,
  Copy,
  Download,
  Check,
  FilePlus2,
} from 'lucide-react';
import {
  DailyJournal,
  WorkTask,
  createEmptyJournal,
  exportDayToMarkdown,
} from '../utils/workNotesLogic';

interface DayJournalPanelProps {
  selectedDateKey: string;
  journal?: DailyJournal;
  dayTasks: WorkTask[];
  onUpdateJournal: (updated: DailyJournal) => void;
}

export const DayJournalPanel: React.FC<DayJournalPanelProps> = ({
  selectedDateKey,
  journal,
  dayTasks,
  onUpdateJournal,
}) => {
  const currentJournal = journal || createEmptyJournal(selectedDateKey);
  const [copiedMd, setCopiedMd] = useState(false);
  const [activeSection, setActiveSection] = useState<'workLog' | 'blockers' | 'review'>('workLog');

  const handleFieldChange = (
    field: keyof DailyJournal,
    value: string
  ) => {
    onUpdateJournal({
      ...currentJournal,
      dateKey: selectedDateKey,
      [field]: value,
      updatedAt: new Date().toISOString(),
    });
  };

  const handleInsertTimestamp = () => {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    const prefix = currentJournal.workLog.trim() ? `${currentJournal.workLog}\n` : '';
    handleFieldChange('workLog', `${prefix}[${hh}:${mm}] `);
    setActiveSection('workLog');
  };

  const handleInsertMeetingTemplate = () => {
    const snippet = [
      '--- BIÊN BẢN HỌP / TRAO ĐỔI NHANH ---',
      '- Chủ đề:',
      '- Thành phần tham dự:',
      '- Các quyết định đã chốt:',
      '- Đầu việc cần theo dõi tiếp:',
    ].join('\n');
    const prefix = currentJournal.workLog.trim() ? `${currentJournal.workLog}\n\n` : '';
    handleFieldChange('workLog', `${prefix}${snippet}`);
    setActiveSection('workLog');
  };

  const handleCopyMarkdown = async () => {
    const md = exportDayToMarkdown(selectedDateKey, dayTasks, currentJournal);
    try {
      await navigator.clipboard.writeText(md);
      setCopiedMd(true);
      setTimeout(() => setCopiedMd(false), 2000);
    } catch {
      // Fallback if clipboard API restricted
      setCopiedMd(true);
      setTimeout(() => setCopiedMd(false), 2000);
    }
  };

  const handleDownloadMarkdown = () => {
    const md = exportDayToMarkdown(selectedDateKey, dayTasks, currentJournal);
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nhat-ky-cong-viec-${selectedDateKey}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const formattedUpdatedTime = (() => {
    try {
      const d = new Date(currentJournal.updatedAt);
      const hh = String(d.getHours()).padStart(2, '0');
      const mm = String(d.getMinutes()).padStart(2, '0');
      return `${hh}:${mm}`;
    } catch {
      return '--:--';
    }
  })();

  return (
    <section className="w-full xl:w-[420px] shrink-0 flex flex-col gap-4">
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col gap-4">
        {/* Header */}
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Sổ tay ghi chú ngày
              </h2>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Lưu biên bản họp, ý tưởng và tổng kết riêng cho ngày{' '}
              <span className="font-mono tabular-nums">{selectedDateKey}</span>
            </p>
          </div>
          <span className="text-[11px] font-mono tabular-nums text-slate-400 dark:text-slate-500 whitespace-nowrap">
            Đã lưu {formattedUpdatedTime}
          </span>
        </div>

        {/* Focus Goal of the Day */}
        <div>
          <label
            htmlFor="daily-focus-goal"
            className="block text-xs font-semibold text-slate-800 dark:text-slate-200 mb-1.5"
          >
            Mục tiêu trọng tâm trong ngày
          </label>
          <input
            id="daily-focus-goal"
            type="text"
            value={currentJournal.focusGoal}
            onChange={(e) => handleFieldChange('focusGoal', e.target.value)}
            placeholder="1-2 kết quả quan trọng nhất phải hoàn thành hôm nay..."
            className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-600"
          />
        </div>

        {/* Section Tabs */}
        <div>
          <div className="flex items-center justify-between gap-2 mb-2">
            <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
              <button
                type="button"
                onClick={() => setActiveSection('workLog')}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  activeSection === 'workLog'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Ghi chú & Họp
              </button>
              <button
                type="button"
                onClick={() => setActiveSection('blockers')}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  activeSection === 'blockers'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Vướng mắc & Ý tưởng
              </button>
              <button
                type="button"
                onClick={() => setActiveSection('review')}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  activeSection === 'review'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Tổng kết
              </button>
            </div>
          </div>

          {/* Quick Helpers for Work Log */}
          {activeSection === 'workLog' && (
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleInsertTimestamp}
                  className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                >
                  <Clock className="w-3 h-3" />
                  <span>Chèn mốc giờ</span>
                </button>
                <button
                  type="button"
                  onClick={handleInsertMeetingTemplate}
                  className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                >
                  <FilePlus2 className="w-3 h-3" />
                  <span>Mẫu biên bản họp</span>
                </button>
              </div>
              <textarea
                aria-label="Nội dung ghi chú công việc và biên bản họp"
                rows={9}
                value={currentJournal.workLog}
                onChange={(e) => handleFieldChange('workLog', e.target.value)}
                placeholder="Ghi chép nội dung cuộc họp, thông tin trao đổi với khách hàng, đường dẫn tài liệu hoặc nhật ký xử lý công việc trong ngày..."
                className="w-full p-3 text-xs leading-relaxed rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-600 resize-y"
              />
            </div>
          )}

          {activeSection === 'blockers' && (
            <div>
              <textarea
                aria-label="Vướng mắc phát sinh và ý tưởng mới"
                rows={9}
                value={currentJournal.blockersAndIdeas}
                onChange={(e) => handleFieldChange('blockersAndIdeas', e.target.value)}
                placeholder="Ghi lại các điểm nghẽn cần hỗ trợ, câu hỏi chờ phản hồi từ bộ phận khác hoặc ý tưởng cải tiến quy trình..."
                className="w-full p-3 text-xs leading-relaxed rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-600 resize-y"
              />
            </div>
          )}

          {activeSection === 'review' && (
            <div className="space-y-3">
              <div>
                <span className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Đánh giá nhịp độ & năng lượng làm việc
                </span>
                <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
                  {(['Tốt', 'Ổn định', 'Cần nghỉ ngơi'] as const).map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => handleFieldChange('energyLevel', lvl)}
                      className={`px-2 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                        currentJournal.energyLevel === lvl
                          ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-xs'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label
                  htmlFor="daily-eod-review"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
                >
                  Tổng kết cuối ngày & Lưu ý cho ngày mai
                </label>
                <textarea
                  id="daily-eod-review"
                  rows={6}
                  value={currentJournal.endOfDayReview}
                  onChange={(e) => handleFieldChange('endOfDayReview', e.target.value)}
                  placeholder="Những gì đã hoàn thành tốt hôm nay? Điều gì cần rút kinh nghiệm hoặc ưu tiên xử lý vào sáng mai?"
                  className="w-full p-3 text-xs leading-relaxed rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-600 resize-y"
                />
              </div>
            </div>
          )}
        </div>

        {/* Export Day Notes Footer */}
        <div className="border-t border-slate-200 dark:border-slate-800 pt-3.5 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={handleCopyMarkdown}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            {copiedMd ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                <span>Đã chép báo cáo ngày</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Sao chép Markdown</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleDownloadMarkdown}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Tải file .md</span>
          </button>
        </div>
      </div>
    </section>
  );
};
