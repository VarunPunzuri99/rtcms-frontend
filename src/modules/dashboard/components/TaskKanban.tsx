import React from "react";
import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragStartEvent,
  DragEndEvent,
  useDroppable,
  useDraggable,
} from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { cn } from "@/lib/utils";
import {
  KANBAN_COLUMNS,
  TaskStatus,
  canTransition,
  kanbanColumnForTask,
  isRevisionReturn,
} from "@/lib/taskWorkflow";
import { Calendar, MessageSquare } from "lucide-react";

interface TaskKanbanProps {
  tasks: any[];
  onTaskClick: (task: any) => void;
  onStatusUpdate: (taskId: number, newStatus: string, reason?: string) => void;
  updatingTaskId: number | null;
  onRevisionDrop?: (taskId: number) => void;
}

function DraggableCard({
  task,
  onClick,
  isUpdating,
}: {
  task: any;
  onClick: () => void;
  isUpdating: boolean;
}) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: `task-${task.id}`,
    data: { task, type: "task" },
  });

  const style = transform ? { transform: CSS.Translate.toString(transform) } : undefined;

  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return null;
    return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" }).format(new Date(dateStr));
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "bg-white rounded-lg border border-gray-200 shadow-card p-3 cursor-grab active:cursor-grabbing transition-shadow",
        isDragging && "opacity-40 shadow-none",
        isUpdating && "opacity-50 pointer-events-none",
        task.rejection_reason && "border-amber-200",
        "hover:shadow-card-hover"
      )}
      {...listeners}
      {...attributes}
    >
      <button type="button" onClick={(e) => { e.stopPropagation(); onClick(); }} className="w-full text-left">
        <p className="text-sm font-medium text-gray-900 leading-snug line-clamp-2 hover:text-brand transition-colors">
          {task.title}
        </p>
        {task.rejection_reason && (
          <p className="flex items-start gap-1 text-[10px] text-amber-700 mt-1.5 line-clamp-2">
            <MessageSquare className="w-3 h-3 shrink-0 mt-0.5" />
            {task.rejection_reason}
          </p>
        )}
        <div className="flex items-center justify-between mt-2 pt-2 border-t border-gray-50">
          {formatDate(task.due_date) ? (
            <span className="flex items-center gap-1 text-[10px] text-gray-400">
              <Calendar className="w-3 h-3" /> {formatDate(task.due_date)}
            </span>
          ) : (
            <span />
          )}
          <span className="text-[10px] text-gray-300">#{task.id}</span>
        </div>
      </button>
    </div>
  );
}

function KanbanColumn({
  column,
  tasks,
  onTaskClick,
  updatingTaskId,
}: {
  column: (typeof KANBAN_COLUMNS)[0];
  tasks: any[];
  onTaskClick: (task: any) => void;
  updatingTaskId: number | null;
}) {
  const { setNodeRef, isOver } = useDroppable({
    id: column.id,
    data: { type: "column", status: column.id },
  });

  return (
    <div className="flex-shrink-0 w-[280px] sm:w-[300px] flex flex-col">
      <div
        className={cn(
          "flex items-center justify-between px-3 py-2.5 bg-white rounded-t-lg border border-b-0 border-gray-200 border-t-[3px]",
          column.color
        )}
      >
        <h3 className="text-sm font-semibold text-gray-700">{column.label}</h3>
        <span className="text-xs font-medium text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full tabular-nums">
          {tasks.length}
        </span>
      </div>
      <div
        ref={setNodeRef}
        className={cn(
          "flex-1 bg-gray-50/80 rounded-b-lg border border-gray-200 p-2 space-y-2 min-h-[220px] max-h-[calc(100vh-280px)] overflow-y-auto scrollbar-thin transition-colors",
          isOver && "bg-brand-light/40 border-brand/30"
        )}
      >
        {tasks.length === 0 ? (
          <div className="flex items-center justify-center h-20 text-xs text-gray-400 border border-dashed border-gray-200 rounded-lg">
            Drop here
          </div>
        ) : (
          tasks.map((task) => (
            <DraggableCard
              key={task.id}
              task={task}
              onClick={() => onTaskClick(task)}
              isUpdating={updatingTaskId === task.id}
            />
          ))
        )}
      </div>
    </div>
  );
}

const TaskKanban: React.FC<TaskKanbanProps> = ({
  tasks,
  onTaskClick,
  onStatusUpdate,
  updatingTaskId,
  onRevisionDrop,
}) => {
  const [activeTask, setActiveTask] = React.useState<any | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor)
  );

  const tasksForColumn = (columnId: TaskStatus) =>
    tasks.filter((t) => kanbanColumnForTask(t.status) === columnId);

  const handleDragStart = (event: DragStartEvent) => {
    const task = event.active.data.current?.task;
    if (task) setActiveTask(task);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveTask(null);
    const { active, over } = event;
    if (!over) return;

    const task = active.data.current?.task as any;
    if (!task) return;

    let targetStatus: TaskStatus | undefined;
    if (KANBAN_COLUMNS.some((c) => c.id === over.id)) {
      targetStatus = over.id as TaskStatus;
    } else if (String(over.id).startsWith("task-")) {
      targetStatus = kanbanColumnForTask(over.data.current?.task?.status);
    }

    if (!targetStatus || kanbanColumnForTask(task.status) === targetStatus) return;
    if (!canTransition(kanbanColumnForTask(task.status) as TaskStatus, targetStatus)) return;

    // Reviewer sends back for revision — requires notes modal
    if (isRevisionReturn(task.status, targetStatus)) {
      onRevisionDrop?.(task.id);
      return;
    }

    onStatusUpdate(task.id, targetStatus);
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-thin -mx-1 px-1">
        {KANBAN_COLUMNS.map((col) => (
          <KanbanColumn
            key={col.id}
            column={col}
            tasks={tasksForColumn(col.id)}
            onTaskClick={onTaskClick}
            updatingTaskId={updatingTaskId}
          />
        ))}
      </div>

      <DragOverlay>
        {activeTask ? (
          <div className="bg-white rounded-lg border border-brand/40 shadow-modal p-3 w-[280px] rotate-1 opacity-95">
            <p className="text-sm font-medium text-gray-900 line-clamp-2">{activeTask.title}</p>
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
};

export default TaskKanban;
