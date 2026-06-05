import React, { useState } from "react";
import { Calendar, MoreHorizontal, Play, Send, Check, RotateCcw, MessageSquare } from "lucide-react";
import { cn } from "@/lib/utils";
import { RevisionModal } from "./RevisionModal";

interface TaskCardProps {
  task: any;
  userRole: string;
  onStatusUpdate: (taskId: number, newStatus: string, reason?: string) => void;
  isUpdating?: boolean;
  compact?: boolean;
}

const STATUS_CONFIG: Record<string, { label: string; bg: string; text: string; dot: string }> = {
  PENDING: { label: "To do", bg: "bg-gray-100", text: "text-gray-600", dot: "bg-gray-400" },
  IN_PROGRESS: { label: "In progress", bg: "bg-blue-50", text: "text-blue-700", dot: "bg-blue-500" },
  IN_REVIEW: { label: "In review", bg: "bg-amber-50", text: "text-amber-700", dot: "bg-amber-500" },
  COMPLETED: { label: "Completed", bg: "bg-green-50", text: "text-green-700", dot: "bg-green-500" },
  REJECTED: { label: "In progress", bg: "bg-blue-50", text: "text-blue-700", dot: "bg-blue-500" },
};

const TaskCard: React.FC<TaskCardProps> = ({
  task,
  userRole,
  onStatusUpdate,
  isUpdating,
  compact = false,
}) => {
  const [showRevision, setShowRevision] = useState(false);
  const [showActions, setShowActions] = useState(false);

  const displayStatus = task.status === "REJECTED" ? "IN_PROGRESS" : task.status;
  const status = STATUS_CONFIG[displayStatus] || STATUS_CONFIG.PENDING;

  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return null;
    return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" }).format(new Date(dateStr));
  };

  const canStart =
    task.status === "PENDING" &&
    (userRole === "CREATOR" || userRole === "ADMIN" || userRole === "MANAGER");
  const canSubmit =
    (task.status === "IN_PROGRESS" || task.status === "REJECTED") &&
    (userRole === "CREATOR" || userRole === "ADMIN" || userRole === "MANAGER");
  const canReview =
    task.status === "IN_REVIEW" &&
    (userRole === "REVIEWER" || userRole === "ADMIN" || userRole === "MANAGER");

  const dueDate = formatDate(task.due_date);
  const hasActions = canStart || canSubmit || canReview;

  return (
    <>
      <div
        className={cn(
          "bg-white rounded-lg border border-gray-200 shadow-card hover:shadow-card-hover transition-all duration-200 group",
          compact ? "p-3" : "p-4",
          task.rejection_reason && "border-amber-200",
          isUpdating && "opacity-60 pointer-events-none"
        )}
      >
        {task.rejection_reason && (
          <div className="mb-3 p-2.5 bg-amber-50 border border-amber-100 rounded-md">
            <p className="text-[10px] font-semibold text-amber-600 uppercase tracking-wide mb-0.5">Revision notes</p>
            <p className="text-xs text-amber-900">{task.rejection_reason}</p>
          </div>
        )}

        <div className="flex items-start gap-2">
          <div className={cn("w-2 h-2 rounded-full mt-1.5 shrink-0", status.dot)} />
          <div className="flex-1 min-w-0">
            <h3 className="text-sm font-medium text-gray-900 leading-snug group-hover:text-brand transition-colors line-clamp-2">
              {task.title}
            </h3>
            {!compact && task.description && (
              <p className="text-xs text-gray-500 mt-1 line-clamp-2">{task.description}</p>
            )}
          </div>
          {hasActions && (
            <div className="relative shrink-0">
              <button
                onClick={() => setShowActions(!showActions)}
                className="p-1 rounded opacity-0 group-hover:opacity-100 hover:bg-gray-100 text-gray-400 transition-all"
              >
                <MoreHorizontal className="w-4 h-4" />
              </button>
              {showActions && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setShowActions(false)} />
                  <div className="absolute right-0 top-6 z-20 bg-white rounded-lg shadow-modal border border-gray-200 py-1 min-w-[180px] animate-slide-in">
                    {canStart && (
                      <ActionItem icon={Play} label="Start work" onClick={() => { onStatusUpdate(task.id, "IN_PROGRESS"); setShowActions(false); }} />
                    )}
                    {canSubmit && (
                      <ActionItem icon={Send} label="Submit for review" onClick={() => { onStatusUpdate(task.id, "IN_REVIEW"); setShowActions(false); }} />
                    )}
                    {canReview && (
                      <>
                        <ActionItem icon={Check} label="Approve" onClick={() => { onStatusUpdate(task.id, "COMPLETED"); setShowActions(false); }} className="text-green-600" />
                        <ActionItem icon={RotateCcw} label="Revision required" onClick={() => { setShowRevision(true); setShowActions(false); }} className="text-amber-600" />
                      </>
                    )}
                  </div>
                </>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-gray-50">
          <div className="flex items-center gap-3">
            <span className={cn("text-[10px] font-semibold px-2 py-0.5 rounded-full", status.bg, status.text)}>
              {status.label}
            </span>
            {dueDate && (
              <span className="flex items-center gap-1 text-[11px] text-gray-400">
                <Calendar className="w-3 h-3" />
                {dueDate}
              </span>
            )}
            {task.rejection_reason && compact && (
              <MessageSquare className="w-3 h-3 text-amber-500" />
            )}
          </div>
          <span className="text-[10px] text-gray-300">#{task.id}</span>
        </div>

        {hasActions && (
          <div className="flex gap-1.5 mt-3">
            {canStart && (
              <ActionButton icon={Play} label="Start" onClick={(e) => { e?.stopPropagation?.(); onStatusUpdate(task.id, "IN_PROGRESS"); }} variant="primary" />
            )}
            {canSubmit && (
              <ActionButton icon={Send} label="Submit" onClick={(e) => { e?.stopPropagation?.(); onStatusUpdate(task.id, "IN_REVIEW"); }} variant="success" />
            )}
            {canReview && (
              <>
                <ActionButton icon={Check} label="Approve" onClick={(e) => { e?.stopPropagation?.(); onStatusUpdate(task.id, "COMPLETED"); }} variant="success" />
                <ActionButton icon={RotateCcw} label="Revise" onClick={(e) => { e?.stopPropagation?.(); setShowRevision(true); }} variant="revision" />
              </>
            )}
          </div>
        )}
      </div>

      <RevisionModal
        isOpen={showRevision}
        onClose={() => setShowRevision(false)}
        onConfirm={(notes) => {
          onStatusUpdate(task.id, "IN_PROGRESS", notes);
          setShowRevision(false);
        }}
        isSubmitting={isUpdating}
      />
    </>
  );
};

function ActionItem({
  icon: Icon,
  label,
  onClick,
  className,
}: {
  icon: React.ElementType;
  label: string;
  onClick: () => void;
  className?: string;
}) {
  return (
    <button
      onClick={onClick}
      className={cn("w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors", className)}
    >
      <Icon className="w-3.5 h-3.5" />
      {label}
    </button>
  );
}

function ActionButton({
  icon: Icon,
  label,
  onClick,
  variant,
}: {
  icon: React.ElementType;
  label: string;
  onClick: (e?: React.MouseEvent) => void;
  variant: "primary" | "success" | "revision";
}) {
  const styles = {
    primary: "bg-brand-light text-brand hover:bg-blue-100",
    success: "bg-green-50 text-green-700 hover:bg-green-100",
    revision: "bg-amber-50 text-amber-700 hover:bg-amber-100",
  };

  return (
    <button
      onClick={(e) => { e.stopPropagation(); onClick(e); }}
      className={cn("flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-md text-xs font-medium transition-colors", styles[variant])}
    >
      <Icon className="w-3 h-3" />
      {label}
    </button>
  );
}

export default TaskCard;
