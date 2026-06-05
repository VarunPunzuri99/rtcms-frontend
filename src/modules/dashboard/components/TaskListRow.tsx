import React from "react";
import { Calendar, MoreHorizontal, Play, Send, Check, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";

interface TaskListRowProps {
  task: any;
  userRole: string;
  onStatusUpdate: (taskId: number, newStatus: string, reason?: string) => void;
  isUpdating?: boolean;
  onRevision?: (taskId: number) => void;
  onClick?: () => void;
}

const STATUS_STYLES: Record<string, string> = {
  PENDING: "text-gray-500",
  IN_PROGRESS: "text-blue-600",
  IN_REVIEW: "text-amber-600",
  COMPLETED: "text-green-600",
  REJECTED: "text-red-600",
};

const TaskListRow: React.FC<TaskListRowProps> = ({
  task,
  userRole,
  onStatusUpdate,
  isUpdating,
  onRevision,
  onClick,
}) => {
  const canStart =
    task.status === "PENDING" &&
    (userRole === "CREATOR" || userRole === "ADMIN" || userRole === "MANAGER");
  const canSubmit =
    (task.status === "IN_PROGRESS" || task.status === "REJECTED") &&
    (userRole === "CREATOR" || userRole === "ADMIN" || userRole === "MANAGER");
  const canReview =
    task.status === "IN_REVIEW" &&
    (userRole === "REVIEWER" || userRole === "ADMIN" || userRole === "MANAGER");

  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return "—";
    const d = new Date(dateStr);
    const today = new Date();
    const diff = Math.ceil((d.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    const formatted = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" }).format(d);
    if (diff < 0) return <span className="text-red-500 font-medium">{formatted}</span>;
    if (diff === 0) return <span className="text-green-600 font-medium">Today</span>;
    return formatted;
  };

  return (
    <div
      onClick={onClick}
      className={cn(
        "flex items-center gap-4 px-4 py-3 hover:bg-gray-50/80 transition-colors group border-b border-gray-100 last:border-0 cursor-pointer",
        isUpdating && "opacity-50 pointer-events-none"
      )}
    >
      {/* Checkbox placeholder */}
      <div
        className={cn(
          "w-[18px] h-[18px] rounded-full border-2 shrink-0 flex items-center justify-center",
          task.status === "COMPLETED" ? "border-green-500 bg-green-500" : "border-gray-300"
        )}
      >
        {task.status === "COMPLETED" && <Check className="w-2.5 h-2.5 text-white" />}
      </div>

      {/* Title */}
      <div className="flex-1 min-w-0">
        <p className={cn("text-sm font-medium truncate", task.status === "COMPLETED" ? "text-gray-400 line-through" : "text-gray-900")}>
          {task.title}
        </p>
        {task.rejection_reason && (
          <p className="text-xs text-amber-600 truncate mt-0.5">{task.rejection_reason}</p>
        )}
      </div>

      {/* Due date */}
      <div className="hidden sm:flex items-center gap-1.5 w-24 text-xs text-gray-500 shrink-0">
        <Calendar className="w-3.5 h-3.5" />
        {formatDate(task.due_date)}
      </div>

      {/* Status */}
      <div className={cn("hidden md:block w-28 text-xs font-medium shrink-0", STATUS_STYLES[task.status])}>
        {task.status.replace("_", " ").toLowerCase().replace(/^\w/, (c: string) => c.toUpperCase())}
      </div>

      {/* Quick actions */}
      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0" onClick={(e) => e.stopPropagation()}>
        {canStart && (
          <QuickBtn icon={Play} title="Start" onClick={() => onStatusUpdate(task.id, "IN_PROGRESS")} />
        )}
        {canSubmit && (
          <QuickBtn icon={Send} title="Submit" onClick={() => onStatusUpdate(task.id, "IN_REVIEW")} />
        )}
        {canReview && (
          <>
            <QuickBtn icon={Check} title="Approve" onClick={() => onStatusUpdate(task.id, "COMPLETED")} className="hover:bg-green-50 hover:text-green-600" />
            <QuickBtn icon={RotateCcw} title="Revision required" onClick={() => onRevision?.(task.id)} className="hover:bg-amber-50 hover:text-amber-600" />
          </>
        )}
        {!canStart && !canSubmit && !canReview && (
          <button className="p-1.5 rounded-md text-gray-300 hover:bg-gray-100 hover:text-gray-500">
            <MoreHorizontal className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
};

function QuickBtn({
  icon: Icon,
  title,
  onClick,
  className,
}: {
  icon: React.ElementType;
  title: string;
  onClick: () => void;
  className?: string;
}) {
  return (
    <button
      title={title}
      onClick={onClick}
      className={cn("p-1.5 rounded-md text-gray-400 hover:bg-brand-light hover:text-brand transition-colors", className)}
    >
      <Icon className="w-4 h-4" />
    </button>
  );
}

export default TaskListRow;
