const STORAGE_KEY = "lingxi-planning-history";

export function readPlanningHistory() {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) return [];

  try {
    const records = JSON.parse(stored);
    return Array.isArray(records) ? records : [];
  } catch (error) {
    console.error("读取历史规划失败", error);
    return [];
  }
}

export function findPlanningRecord(id) {
  return readPlanningHistory().find((record) => record.id === id) || null;
}

export function savePlanningRecord(record) {
  const records = readPlanningHistory().filter((item) => item.id !== record.id);
  records.unshift(record);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  return records;
}

export function deletePlanningRecord(id) {
  const records = readPlanningHistory().filter((record) => record.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  return records;
}

export function createPlanningRecordId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}
