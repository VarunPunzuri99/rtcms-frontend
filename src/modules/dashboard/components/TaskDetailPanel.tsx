import React, { useEffect, useState } from "react";
import {
  X,
  Calendar,
  Hash,
  User,
  Clock,
  Play,
  Send,
  Check,
  AlertCircle,
  Loader2,
  RotateCcw,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { STATUS_COLORS, STATUS_LABELS, TaskStatus } from "@/lib/taskWorkflow";
import { RevisionModal } from "./RevisionModal";

interface TaskDetailPanelProps {
  task: any | null;
  isOpen: boolean;
  onClose: () => void;
  allowedStatuses: string[];
  loadingTransitions?: boolean;
  onStatusUpdate: (taskId: number, newStatus: string, reason?: string) => void;
  isUpdating?: boolean;
  userId?: number;
}

const TaskDetailPanel: React.FC<TaskDetailPanelProps> = ({
  task,
  isOpen,
  onClose,
  allowedStatuses,
  loadingTransitions,
  onStatusUpdate,
  isUpdating,
  userId,
}) => {
  const [showRevision, setShowRevision] = useState(false);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (isOpen) document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (isOpen) document.body.style.overflow = "hidden";
    else document.body.style.overflow = "";
    return () => { document.body.style.overflow = ""; };
  }, [isOpen]);

  if (!isOpen || !task) return null;

  const status = (task.status as TaskStatus) || "PENDING";
  const statusStyle = STATUS_COLORS[status] || STATUS_COLORS.PENDING;
  const isAssignee = task.assignee_id === userId;
  const isReviewer = task.reviewer_id === userId;
  const isLocked = status === "IN_REVIEW" && isAssignee && !isReviewer;

  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return "Not set";
    return new Intl.DateTimeFormat("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric",
    }).format(new Date(dateStr));
  };

  const formatDateTime = (dateStr: string | null) => {
    if (!dateStr) return "—";
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    }).format(new Date(dateStr));
  };

  return (
    <>
      <div className="fixed inset-0 bg-black/30 z-40 animate-fade-in" onClick={onClose} />

      <aside className="fixed top-0 right-0 h-full w-full max-w-[480px] bg-white shadow-modal z-50 flex flex-col animate-slide-in border-l border-gray-200">
        {/* Header */}
        <div className="flex items-start justify-between px-5 py-4 border-b border-gray-100 shrink-0">
          <div className="flex-1 min-w-0 pr-4">
            <span className={cn("inline-flex text-[11px] font-semibold px-2 py-0.5 rounded-full mb-2", statusStyle.bg, statusStyle.text)}>
              {STATUS_LABELS[status]}
            </span>
            <h2 className="text-lg font-semibold text-gray-900 leading-snug">{task.title}</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-md hover:bg-gray-100 text-gray-400 shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto scrollbar-thin px-5 py-5 space-y-6">
          {task.description && (
            <section>
              <h3 className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-2">Description</h3>
              <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">{task.description}</p>
            </section>
          )}

          {task.rejection_reason && (
            <section className="p-3 bg-amber-50 border border-amber-100 rounded-lg">
              <div className="flex items-center gap-1.5 mb-1">
                <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
                <h3 className="text-[11px] font-semibold text-amber-700 uppercase tracking-wider">Revision notes</h3>
              </div>
              <p className="text-sm text-amber-900">{task.rejection_reason}</p>
            </section>
          )}

          {isLocked && (
            <div className="flex items-center gap-2 p-3 bg-amber-50 border border-amber-100 rounded-lg text-sm text-amber-800">
              <Clock className="w-4 h-4 shrink-0" />
              This task is locked while under review.
            </div>
          )}

          {/* Meta grid */}
          <section className="grid grid-cols-2 gap-4">
            <MetaItem icon={Hash} label="Task ID" value={`#${task.id}`} />
            <MetaItem icon={Calendar} label="Due date" value={formatDate(task.due_date)} />
            <MetaItem icon={User} label="Assignee" value={task.assignee_id ? `User #${task.assignee_id}` : "Unassigned"} />
            <MetaItem icon={User} label="Reviewer" value={task.reviewer_id ? `User #${task.reviewer_id}` : "None"} />
            <MetaItem icon={Clock} label="Created" value={formatDateTime(task.created_at)} />
            {task.completed_at && (
              <MetaItem icon={Check} label="Completed" value={formatDateTime(task.completed_at)} />
            )}
          </section>

          {/* Activity placeholder */}
          <section>
            <h3 className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-3">Activity</h3>
            <div className="space-y-3">
              <ActivityItem
                label={`Task created`}
                time={formatDateTime(task.created_at)}
              />
              {task.status !== "PENDING" && (
                <ActivityItem label={`Status: ${STATUS_LABELS[status]}`} time={formatDateTime(task.updated_at)} />
              )}
              {task.completed_at && (
                <ActivityItem label="Task approved & completed" time={formatDateTime(task.completed_at)} />
              )}
            </div>
          </section>
        </div>

        {/* Actions footer */}
        <div className="shrink-0 border-t border-gray-100 px-5 py-4 bg-gray-50/50">
          {loadingTransitions ? (
            <div className="flex items-center justify-center gap-2 py-2 text-sm text-gray-500">
              <Loader2 className="w-4 h-4 animate-spin" /> Loading actions...
            </div>
          ) : allowedStatuses.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-1">No actions available</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {allowedStatuses.includes("IN_PROGRESS") && (
                <ActionBtn icon={Play} label="Start work" onClick={() => onStatusUpdate(task.id, "IN_PROGRESS")} variant="primary" disabled={isUpdating} />
              )}
              {allowedStatuses.includes("IN_REVIEW") && (
                <ActionBtn icon={Send} label="Submit for review" onClick={() => onStatusUpdate(task.id, "IN_REVIEW")} variant="primary" disabled={isUpdating} />
              )}
              {allowedStatuses.includes("COMPLETED") && (
                <ActionBtn icon={Check} label="Approve" onClick={() => onStatusUpdate(task.id, "COMPLETED")} variant="success" disabled={isUpdating} />
              )}
              {allowedStatuses.includes("IN_PROGRESS") && task.status === "IN_REVIEW" && (
                <ActionBtn icon={RotateCcw} label="Revision required" onClick={() => setShowRevision(true)} variant="revision" disabled={isUpdating} />
              )}
            </div>
          )}
        </div>
      </aside>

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

function MetaItem({ icon: Icon, label, value }: { icon: React.ElementType; label: string; value: string }) {
  return (
    <div>
      <p className="flex items-center gap-1 text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1">
        <Icon className="w-3 h-3" /> {label}
      </p>
      <p className="text-sm text-gray-800">{value}</p>
    </div>
  );
}

function ActivityItem({ label, time }: { label: string; time: string }) {
  return (
    <div className="flex gap-3">
      <div className="w-1.5 h-1.5 rounded-full bg-gray-300 mt-1.5 shrink-0" />
      <div>
        <p className="text-sm text-gray-700">{label}</p>
        <p className="text-xs text-gray-400 mt-0.5">{time}</p>
      </div>
    </div>
  );
}

function ActionBtn({
  icon: Icon,
  label,
  onClick,
  variant,
  disabled,
}: {
  icon: React.ElementType;
  label: string;
  onClick: () => void;
  variant: "primary" | "success" | "revision";
  disabled?: boolean;
}) {
  const styles = {
    primary: "bg-brand text-white hover:bg-brand-hover",
    success: "bg-green-600 text-white hover:bg-green-700",
    revision: "bg-amber-600 text-white hover:bg-amber-700",
  };
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-colors disabled:opacity-50",
        styles[variant]
      )}
    >
      <Icon className="w-4 h-4" />
      {label}
    </button>
  );
}

export default TaskDetailPanel;
