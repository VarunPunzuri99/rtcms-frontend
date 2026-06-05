import React from "react";
import { cn } from "@/lib/utils";

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  tabs?: React.ReactNode;
  className?: string;
}

export function PageHeader({ title, subtitle, actions, tabs, className }: PageHeaderProps) {
  return (
    <div className={cn("mb-6", className)}>
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900 tracking-tight">{title}</h1>
          {subtitle && <p className="text-sm text-gray-500 mt-1">{subtitle}</p>}
        </div>
        {actions && <div className="flex items-center gap-2 shrink-0">{actions}</div>}
      </div>
      {tabs && <div className="mt-5">{tabs}</div>}
    </div>
  );
}

interface ViewTabsProps {
  tabs: { id: string; label: string; count?: number }[];
  active: string;
  onChange: (id: string) => void;
}

export function ViewTabs({ tabs, active, onChange }: ViewTabsProps) {
  return (
    <div className="flex items-center gap-1 border-b border-gray-200">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => onChange(tab.id)}
          className={cn(
            "relative px-4 py-2.5 text-sm font-medium transition-colors -mb-px",
            active === tab.id
              ? "text-gray-900 border-b-2 border-brand"
              : "text-gray-500 hover:text-gray-700"
          )}
        >
          {tab.label}
          {tab.count !== undefined && (
            <span
              className={cn(
                "ml-1.5 text-xs px-1.5 py-0.5 rounded-full",
                active === tab.id ? "bg-brand-light text-brand" : "bg-gray-100 text-gray-500"
              )}
            >
              {tab.count}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}

interface StatCardProps {
  label: string;
  value: number | string;
  color?: "blue" | "amber" | "green" | "red" | "gray";
}

const statColors = {
  blue: "text-brand",
  amber: "text-amber-600",
  green: "text-green-600",
  red: "text-red-600",
  gray: "text-gray-600",
};

export function StatCard({ label, value, color = "gray" }: StatCardProps) {
  return (
    <div className="bg-white rounded-lg border border-gray-200 px-4 py-3 shadow-card min-w-[100px]">
      <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider">{label}</p>
      <p className={cn("text-2xl font-semibold mt-0.5 tabular-nums", statColors[color])}>{value}</p>
    </div>
  );
}
