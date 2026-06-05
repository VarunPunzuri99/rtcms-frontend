import React, { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { LayoutGrid, List, Filter, RefreshCw } from "lucide-react";
import { taskService, getApiErrorMessage } from "@/services/tasks";
import { useAuth } from "@/hooks/useAuth";
import { PageHeader, ViewTabs, StatCard } from "@/components/ui/PageHeader";
import { useToast } from "@/components/ui/Toast";
import TaskKanban from "./components/TaskKanban";
import TaskListRow from "./components/TaskListRow";
import TaskCard from "./components/TaskCard";
import TaskDetailPanel from "./components/TaskDetailPanel";
import { RevisionModal } from "./components/RevisionModal";
import { cn } from "@/lib/utils";

type WorkTab = "MY_WORK" | "REVIEW" | "ALL";
type ViewMode = "board" | "list" | "grid";

const TaskManagement = () => {
  const router = useRouter();
  const { user } = useAuth();
  const { showToast, ToastContainer } = useToast();
  const [tasks, setTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<WorkTab>("MY_WORK");
  const [viewMode, setViewMode] = useState<ViewMode>("board");
  const [updatingTaskId, setUpdatingTaskId] = useState<number | null>(null);
  const [revisionTaskId, setRevisionTaskId] = useState<number | null>(null);

  // Detail panel state
  const [selectedTask, setSelectedTask] = useState<any | null>(null);
  const [allowedStatuses, setAllowedStatuses] = useState<string[]>([]);
  const [loadingTransitions, setLoadingTransitions] = useState(false);

  const fetchTasks = async () => {
    setLoading(true);
    try {
      const data = await taskService.getAll();
      setTasks(data);
      // Refresh selected task if panel is open
      if (selectedTask) {
        const updated = data.find((t: any) => t.id === selectedTask.id);
        if (updated) setSelectedTask(updated);
      }
    } catch {
      showToast("Failed to load tasks.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  // Open task from URL ?task=123
  useEffect(() => {
    const taskId = router.query.task;
    if (taskId && tasks.length > 0) {
      const id = Number(taskId);
      const found = tasks.find((t) => t.id === id);
      if (found) openTaskPanel(found);
    }
  }, [router.query.task, tasks]);

  const loadTransitions = async (taskId: number) => {
    setLoadingTransitions(true);
    try {
      const statuses = await taskService.getTransitions(taskId);
      setAllowedStatuses(statuses);
    } catch {
      setAllowedStatuses([]);
    } finally {
      setLoadingTransitions(false);
    }
  };

  const openTaskPanel = (task: any) => {
    setSelectedTask(task);
    loadTransitions(task.id);
    router.replace({ pathname: router.pathname, query: { ...router.query, task: task.id } }, undefined, { shallow: true });
  };

  const closeTaskPanel = () => {
    setSelectedTask(null);
    setAllowedStatuses([]);
    const { task, ...rest } = router.query;
    router.replace({ pathname: router.pathname, query: rest }, undefined, { shallow: true });
  };

  const handleStatusUpdate = async (taskId: number, newStatus: string, reason?: string) => {
    setUpdatingTaskId(taskId);
    try {
      const updated = await taskService.updateStatus(taskId, newStatus, reason);
      showToast(
        newStatus === "COMPLETED" ? "Task approved!" :
        newStatus === "IN_PROGRESS" && reason ? "Sent back to assignee for revision." :
        newStatus === "IN_REVIEW" ? "Submitted for review." :
        "Status updated.",
        "success"
      );
      setTasks((prev) => prev.map((t) => (t.id === taskId ? updated : t)));
      if (selectedTask?.id === taskId) {
        setSelectedTask(updated);
        loadTransitions(taskId);
      }
    } catch (err) {
      showToast(getApiErrorMessage(err), "error");
    } finally {
      setUpdatingTaskId(null);
    }
  };

  const userRoles = user?.roles.map((r: any) => r.name) || [];
  const isAdminOrManager = userRoles.includes("ADMIN") || userRoles.includes("MANAGER");

  const resolveRole = () =>
    userRoles.find(
      (r) =>
        (activeTab === "MY_WORK" && r === "CREATOR") ||
        (activeTab === "REVIEW" && r === "REVIEWER") ||
        r === "ADMIN" ||
        r === "MANAGER"
    ) || userRoles[0];

  const filteredTasks = tasks.filter((task) => {
    if (activeTab === "MY_WORK") return task.assignee_id === user?.id;
    if (activeTab === "REVIEW") return task.reviewer_id === user?.id;
    return true;
  });

  const workTabs = [
    { id: "MY_WORK", label: "My work", count: tasks.filter((t) => t.assignee_id === user?.id).length },
    { id: "REVIEW", label: "Review inbox", count: tasks.filter((t) => t.reviewer_id === user?.id && t.status === "IN_REVIEW").length },
    ...(isAdminOrManager ? [{ id: "ALL", label: "All tasks", count: tasks.length }] : []),
  ];

  return (
    <div>
      {ToastContainer}

      <PageHeader
        title="My tasks"
        subtitle="Drag cards between columns or click a task for details"
        actions={
          <button
            onClick={fetchTasks}
            className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-100 rounded-md transition-colors"
          >
            <RefreshCw className={cn("w-4 h-4", loading && "animate-spin")} />
            Refresh
          </button>
        }
        tabs={
          <ViewTabs tabs={workTabs} active={activeTab} onChange={(id) => setActiveTab(id as WorkTab)} />
        }
      />

      <div className="flex flex-wrap gap-3 mb-5">
        <StatCard label="In progress" value={filteredTasks.filter((t) => t.status === "IN_PROGRESS").length} color="blue" />
        <StatCard label="To do" value={filteredTasks.filter((t) => t.status === "PENDING").length} color="gray" />
        <StatCard label="In review" value={filteredTasks.filter((t) => t.status === "IN_REVIEW").length} color="amber" />
        <StatCard label="Completed" value={filteredTasks.filter((t) => t.status === "COMPLETED").length} color="green" />
      </div>

      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-1 bg-white border border-gray-200 rounded-lg p-0.5">
          {([
            { mode: "board" as ViewMode, icon: LayoutGrid, label: "Board" },
            { mode: "list" as ViewMode, icon: List, label: "List" },
            { mode: "grid" as ViewMode, icon: LayoutGrid, label: "Cards" },
          ]).map(({ mode, icon: Icon, label }) => (
            <button
              key={mode}
              onClick={() => setViewMode(mode)}
              className={cn(
                "flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors",
                viewMode === mode ? "bg-gray-100 text-gray-900" : "text-gray-500 hover:text-gray-700"
              )}
            >
              <Icon className="w-3.5 h-3.5" />
              {label}
            </button>
          ))}
        </div>
        <button className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-gray-500 hover:bg-gray-100 rounded-md transition-colors">
          <Filter className="w-3.5 h-3.5" />
          Filter
        </button>
      </div>

      {loading ? (
        <div className="space-y-3 animate-pulse">
          {[1, 2, 3, 4].map((i) => <div key={i} className="h-14 bg-gray-100 rounded-lg" />)}
        </div>
      ) : filteredTasks.length === 0 ? (
        <div className="bg-white rounded-lg border border-dashed border-gray-200 py-16 text-center">
          <p className="text-gray-500 font-medium">No tasks in this view</p>
          <p className="text-sm text-gray-400 mt-1">Check other tabs or ask a manager to generate tasks from a template.</p>
        </div>
      ) : viewMode === "board" ? (
        <TaskKanban
          tasks={filteredTasks}
          onTaskClick={openTaskPanel}
          onStatusUpdate={handleStatusUpdate}
          updatingTaskId={updatingTaskId}
          onRevisionDrop={(id) => setRevisionTaskId(id)}
        />
      ) : viewMode === "list" ? (
        <div className="bg-white rounded-lg border border-gray-200 shadow-card overflow-hidden">
          <div className="hidden sm:flex items-center gap-4 px-4 py-2.5 bg-gray-50/80 border-b border-gray-100 text-[11px] font-semibold text-gray-400 uppercase tracking-wider">
            <div className="w-[18px]" />
            <div className="flex-1">Name</div>
            <div className="w-24">Due date</div>
            <div className="hidden md:block w-28">Status</div>
            <div className="w-24" />
          </div>
          {filteredTasks.map((task) => (
            <TaskListRow
              key={task.id}
              task={task}
              userRole={resolveRole()}
              onStatusUpdate={handleStatusUpdate}
              isUpdating={updatingTaskId === task.id}
              onRevision={(id) => setRevisionTaskId(id)}
              onClick={() => openTaskPanel(task)}
            />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredTasks.map((task) => (
            <div key={task.id} onClick={() => openTaskPanel(task)} className="cursor-pointer">
              <TaskCard
                task={task}
                userRole={resolveRole()}
                onStatusUpdate={handleStatusUpdate}
                isUpdating={updatingTaskId === task.id}
              />
            </div>
          ))}
        </div>
      )}

      <TaskDetailPanel
        task={selectedTask}
        isOpen={selectedTask !== null}
        onClose={closeTaskPanel}
        allowedStatuses={allowedStatuses}
        loadingTransitions={loadingTransitions}
        onStatusUpdate={handleStatusUpdate}
        isUpdating={updatingTaskId === selectedTask?.id}
        userId={user?.id}
      />

      <RevisionModal
        isOpen={revisionTaskId !== null}
        onClose={() => setRevisionTaskId(null)}
        onConfirm={(notes) => {
          if (revisionTaskId) handleStatusUpdate(revisionTaskId, "IN_PROGRESS", notes);
          setRevisionTaskId(null);
        }}
        isSubmitting={updatingTaskId !== null}
      />
    </div>
  );
};

export default TaskManagement;
