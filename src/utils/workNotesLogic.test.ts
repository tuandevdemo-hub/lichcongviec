import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addDaysToDateKey,
  calculateDaySummary,
  carryOverPendingTasks,
  createSeedWorkStore,
  exportDayToMarkdown,
  filterAndSortTasks,
  getWeekDateKeys,
  toDateKey,
} from './workNotesLogic';

test('date key utilities compute week and day offsets accurately', () => {
  const anchor = '2026-12-03'; // Thursday
  assert.equal(addDaysToDateKey(anchor, 1), '2026-12-04');
  assert.equal(addDaysToDateKey(anchor, -1), '2026-12-02');

  const week = getWeekDateKeys(anchor);
  assert.equal(week.length, 7);
  assert.equal(week[0], '2026-11-30'); // Monday
  assert.equal(week[3], '2026-12-03'); // Thursday
  assert.equal(week[6], '2026-12-06'); // Sunday
});

test('calculateDaySummary returns accurate completion metrics and minutes', () => {
  const todayKey = '2026-12-03';
  const store = createSeedWorkStore(todayKey);
  const summary = calculateDaySummary(todayKey, store.tasks, store.journals);

  assert.equal(summary.totalTasks, 5);
  assert.equal(summary.completedTasks, 1);
  assert.equal(summary.pendingTasks, 4);
  assert.equal(summary.completionRate, 20);
  assert.equal(summary.totalMinutes, 315);
  assert.equal(summary.completedMinutes, 75);
  assert.equal(summary.highPriorityPending, 1);
  assert.equal(summary.hasJournalContent, true);
});

test('filterAndSortTasks filters by status, priority, category, and search query', () => {
  const todayKey = '2026-12-03';
  const store = createSeedWorkStore(todayKey);

  const highTasks = filterAndSortTasks(store.tasks, {
    dateKey: todayKey,
    priority: 'high',
  });
  assert.equal(highTasks.length, 2);

  const pendingTasks = filterAndSortTasks(store.tasks, {
    dateKey: todayKey,
    status: 'pending',
  });
  assert.equal(pendingTasks.length, 4);
  assert.equal(pendingTasks.every((t) => !t.completed), true);

  const searchMatches = filterAndSortTasks(store.tasks, {
    searchQuery: 'Minh Long',
  });
  assert.equal(searchMatches.length, 1);
  assert.equal(searchMatches[0].category, 'Khách hàng');
});

test('carryOverPendingTasks moves only uncompleted tasks without duplicating existing titles', () => {
  const todayKey = '2026-12-03';
  const tomorrowKey = '2026-12-04';
  const store = createSeedWorkStore(todayKey);

  const firstRollover = carryOverPendingTasks(store.tasks, todayKey, tomorrowKey);
  assert.equal(firstRollover.movedCount, 4);

  // Calling rollover a second time should not duplicate already carried-over tasks
  const secondRollover = carryOverPendingTasks(
    firstRollover.updatedTasks,
    todayKey,
    tomorrowKey
  );
  assert.equal(secondRollover.movedCount, 0);
});

test('exportDayToMarkdown includes both journal sections and task checklist', () => {
  const todayKey = toDateKey(new Date(2026, 11, 3));
  const store = createSeedWorkStore(todayKey);
  const md = exportDayToMarkdown(
    todayKey,
    store.tasks,
    store.journals[todayKey]
  );

  assert.equal(md.includes('Nhật Ký Công Việc'), true);
  assert.equal(md.includes('Mục tiêu trọng tâm:'), true);
  assert.equal(md.includes('- [x] **Rà soát lộ trình phát hành sản phẩm Quý 4**'), true);
  assert.equal(md.includes('- [ ] **Gửi báo giá & phương án triển khai cho đối tác Minh Long**'), true);
});
