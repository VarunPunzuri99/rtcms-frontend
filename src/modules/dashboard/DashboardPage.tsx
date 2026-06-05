import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckSquare,
  Briefcase,
  Clock,
  AlertCircle,
  ArrowRight,
  LayoutTemplate,
} from "lucide-react";
import DashboardLayout from "@/layouts/DashboardLayout";
import { useAuth } from "@/hooks/useAuth";
import { taskService } from "@/services/tasks";
import { clientService } from "@/services/clients";
import { StatCard } from "@/components/ui/PageHeader";
import { cn, getInitials } from "@/lib/utils";

const DashboardPage = () => {
  const { user } = useAuth();
  const [tasks, setTasks] = useState<any[]>([]);
  const [clients, setClients] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([taskService.getAll(), clientService.getAll()])
      .then(([t, c]) => {
        setTasks(t);
        setClients(c);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return "Good morning";
    if (h < 17) return "Good afternoon";
    return "Good evening";
  };

  const myTasks = tasks.filter((t) => t.assignee_id === user?.id);
  const reviewTasks = tasks.filter((t) => t.reviewer_id === user?.id && t.status === "IN_REVIEW");
  const pendingCount = myTasks.filter((t) => t.status === "PENDING" || t.status === "IN_PROGRESS").length;
  const activeClients = clients.filter((c) => c.is_active).length;

  const recentTasks = [...tasks]
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, 5);

  const STATUS_DOT: Record<string, string> = {
    PENDING: "bg-gray-400",
    IN_PROGRESS: "bg-blue-500",
    IN_REVIEW: "bg-amber-500",
    COMPLETED: "bg-green-500",
    REJECTED: "bg-red-500",
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Greeting header — Asana-style */}
        <div>
          <p className="text-sm text-gray-500">
            {new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
          </p>
          <h1 className="text-2xl font-semibold text-gray-900 mt-0.5">
            {greeting()}, {user?.full_name?.split(" ")[0] || "there"}
          </h1>
        </div>

        {/* Stats widgets */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <StatCard label="My open tasks" value={loading ? "—" : pendingCount} color="blue" />
          <StatCard label="Pending review" value={loading ? "—" : reviewTasks.length} color="amber" />
          <StatCard label="Active clients" value={loading ? "—" : activeClients} color="green" />
          <StatCard label="Total tasks" value={loading ? "—" : tasks.length} color="gray" />
        </div>

        {/* Widget grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* My tasks widget */}
          <div className="bg-white rounded-lg border border-gray-200 shadow-card">
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
              <div className="flex items-center gap-2">
                <CheckSquare className="w-4 h-4 text-brand" />
                <h2 className="text-sm font-semibold text-gray-900">My tasks</h2>
              </div>
              <Link href="/dashboard/tasks" className="text-xs text-brand hover:underline flex items-center gap-1">
                View all <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
            <div className="divide-y divide-gray-50">
              {loading ? (
                [1, 2, 3].map((i) => <div key={i} className="h-12 mx-5 my-2 bg-gray-50 rounded animate-pulse" />)
              ) : myTasks.length === 0 ? (
                <p className="px-5 py-8 text-sm text-gray-400 text-center">No tasks assigned to you</p>
              ) : (
                myTasks.slice(0, 4).map((task) => (
                  <div key={task.id} className="flex items-center gap-3 px-5 py-3 hover:bg-gray-50/50 transition-colors">
                    <div className={cn("w-2 h-2 rounded-full shrink-0", STATUS_DOT[task.status])} />
                    <span className="text-sm text-gray-800 truncate flex-1">{task.title}</span>
                    <span className="text-[11px] text-gray-400 shrink-0 capitalize">
                      {task.status.replace("_", " ").toLowerCase()}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Review inbox widget */}
          <div className="bg-white rounded-lg border border-gray-200 shadow-card">
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-amber-500" />
                <h2 className="text-sm font-semibold text-gray-900">Review inbox</h2>
                {reviewTasks.length > 0 && (
                  <span className="text-[10px] font-semibold bg-amber-50 text-amber-700 px-1.5 py-0.5 rounded-full">
                    {reviewTasks.length}
                  </span>
                )}
              </div>
              <Link href="/dashboard/tasks" className="text-xs text-brand hover:underline flex items-center gap-1">
                Open inbox <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
            <div className="divide-y divide-gray-50">
              {loading ? (
                [1, 2].map((i) => <div key={i} className="h-12 mx-5 my-2 bg-gray-50 rounded animate-pulse" />)
              ) : reviewTasks.length === 0 ? (
                <p className="px-5 py-8 text-sm text-gray-400 text-center">No tasks awaiting your review</p>
              ) : (
                reviewTasks.slice(0, 4).map((task) => (
                  <div key={task.id} className="flex items-center gap-3 px-5 py-3 hover:bg-gray-50/50 transition-colors">
                    <AlertCircle className="w-4 h-4 text-amber-500 shrink-0" />
                    <span className="text-sm text-gray-800 truncate flex-1">{task.title}</span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Clients widget */}
          <div className="bg-white rounded-lg border border-gray-200 shadow-card">
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
              <div className="flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-brand" />
                <h2 className="text-sm font-semibold text-gray-900">Clients</h2>
              </div>
              <Link href="/dashboard/clients" className="text-xs text-brand hover:underline flex items-center gap-1">
                Manage <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
            <div className="p-4 grid grid-cols-2 gap-2">
              {loading ? (
                [1, 2, 3, 4].map((i) => <div key={i} className="h-10 bg-gray-50 rounded animate-pulse" />)
              ) : clients.length === 0 ? (
                <p className="col-span-2 text-sm text-gray-400 text-center py-4">No clients yet</p>
              ) : (
                clients.slice(0, 6).map((c) => (
                  <div key={c.id} className="flex items-center gap-2 p-2 rounded-md hover:bg-gray-50 transition-colors">
                    <div className="w-7 h-7 rounded-full bg-brand-light flex items-center justify-center text-brand text-[10px] font-semibold">
                      {getInitials(c.name)}
                    </div>
                    <span className="text-xs text-gray-700 truncate">{c.name}</span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Recent activity */}
          <div className="bg-white rounded-lg border border-gray-200 shadow-card">
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
              <div className="flex items-center gap-2">
                <LayoutTemplate className="w-4 h-4 text-gray-400" />
                <h2 className="text-sm font-semibold text-gray-900">Recent tasks</h2>
              </div>
            </div>
            <div className="divide-y divide-gray-50">
              {loading ? (
                [1, 2, 3].map((i) => <div key={i} className="h-10 mx-5 my-2 bg-gray-50 rounded animate-pulse" />)
              ) : recentTasks.length === 0 ? (
                <p className="px-5 py-8 text-sm text-gray-400 text-center">No activity yet</p>
              ) : (
                recentTasks.map((task) => (
                  <div key={task.id} className="flex items-center gap-3 px-5 py-2.5">
                    <div className={cn("w-1.5 h-1.5 rounded-full shrink-0", STATUS_DOT[task.status])} />
                    <span className="text-xs text-gray-700 truncate flex-1">{task.title}</span>
                    <span className="text-[10px] text-gray-400 shrink-0">
                      {new Date(task.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default DashboardPage;
