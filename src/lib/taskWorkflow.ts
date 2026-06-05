/** Mirrors backend ALLOWED_TRANSITIONS — JIRA-style revision flow */

export type TaskStatus =
  | "PENDING"
  | "IN_PROGRESS"
  | "IN_REVIEW"
  | "COMPLETED"
  | "REJECTED"; // legacy only — displayed in In progress column

export const ALLOWED_TRANSITIONS: Record<TaskStatus, TaskStatus[]> = {
  PENDING: ["IN_PROGRESS"],
  IN_PROGRESS: ["IN_REVIEW"],
  IN_REVIEW: ["COMPLETED", "IN_PROGRESS"],
  REJECTED: ["IN_PROGRESS", "IN_REVIEW"],
  COMPLETED: [],
};

export const STATUS_LABELS: Record<TaskStatus, string> = {
  PENDING: "To do",
  IN_PROGRESS: "In progress",
  IN_REVIEW: "In review",
  COMPLETED: "Completed",
  REJECTED: "In progress",
};

export const STATUS_COLORS: Record<TaskStatus, { bg: string; text: string; dot: string }> = {
  PENDING: { bg: "bg-gray-100", text: "text-gray-600", dot: "bg-gray-400" },
  IN_PROGRESS: { bg: "bg-blue-50", text: "text-blue-700", dot: "bg-blue-500" },
  IN_REVIEW: { bg: "bg-amber-50", text: "text-amber-700", dot: "bg-amber-500" },
  COMPLETED: { bg: "bg-green-50", text: "text-green-700", dot: "bg-green-500" },
  REJECTED: { bg: "bg-blue-50", text: "text-blue-700", dot: "bg-blue-500" },
};

/** Kanban columns — no separate revisions column; rework lands in In progress */
export const KANBAN_COLUMNS: { id: TaskStatus; label: string; color: string }[] = [
  { id: "PENDING", label: "To do", color: "border-t-gray-400" },
  { id: "IN_PROGRESS", label: "In progress", color: "border-t-blue-500" },
  { id: "IN_REVIEW", label: "In review", color: "border-t-amber-500" },
  { id: "COMPLETED", label: "Completed", color: "border-t-green-500" },
];

/** Map task to the Kanban column it should appear in */
export function kanbanColumnForTask(status: string): TaskStatus {
  if (status === "REJECTED") return "IN_PROGRESS";
  return status as TaskStatus;
}

export function canTransition(from: TaskStatus, to: TaskStatus): boolean {
  const effectiveFrom = from === "REJECTED" ? "IN_PROGRESS" : from;
  return ALLOWED_TRANSITIONS[effectiveFrom]?.includes(to) ?? false;
}

export function isAdminOrManager(roles: string[]): boolean {
  return roles.includes("ADMIN") || roles.includes("MANAGER");
}

/** True when reviewer is sending task back for rework */
export function isRevisionReturn(from: string, to: string): boolean {
  return from === "IN_REVIEW" && to === "IN_PROGRESS";
}
