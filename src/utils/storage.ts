const CHECKLIST_PREFIX = 'qo-checklist-';

export function loadChecklistState(dropId: string): Record<string, boolean> {
  try {
    const raw = localStorage.getItem(`${CHECKLIST_PREFIX}${dropId}`);
    return raw ? (JSON.parse(raw) as Record<string, boolean>) : {};
  } catch {
    return {};
  }
}

export function saveChecklistState(
  dropId: string,
  state: Record<string, boolean>
): void {
  try {
    localStorage.setItem(`${CHECKLIST_PREFIX}${dropId}`, JSON.stringify(state));
  } catch {
    // ignore
  }
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 64);
}

export function makeId(prefix = 'id'): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 7)}`;
}
