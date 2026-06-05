import React from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import {
  Home,
  CheckSquare,
  Users,
  LayoutTemplate,
  Briefcase,
  Settings,
  Plus,
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useSidebar } from "@/contexts/SidebarContext";
import { cn } from "@/lib/utils";

interface NavItem {
  name: string;
  href: string;
  icon: React.ElementType;
}

const Sidebar = () => {
  const router = useRouter();
  const { user, hasAnyRole } = useAuth(false);
  const { isCollapsed, isMobileOpen, closeMobile } = useSidebar();

  const isManagerOrAdmin = hasAnyRole("ADMIN", "MANAGER");

  const mainItems: NavItem[] = [
    { name: "Home", href: "/", icon: Home },
    { name: "My tasks", href: "/dashboard/tasks", icon: CheckSquare },
  ];

  const mgmtItems: NavItem[] = [
    { name: "Clients", href: "/dashboard/clients", icon: Briefcase },
    { name: "Templates", href: "/dashboard/templates", icon: LayoutTemplate },
    { name: "Users", href: "/dashboard/users", icon: Users },
  ];

  const NavLink = ({ item }: { item: NavItem }) => {
    const isActive = router.pathname === item.href;
    const Icon = item.icon;

    return (
      <Link
        href={item.href}
        onClick={closeMobile}
        title={isCollapsed ? item.name : undefined}
        className={cn(
          "flex items-center rounded-lg text-sm font-medium transition-all duration-150 group relative",
          isCollapsed ? "justify-center px-0 py-2.5 mx-2" : "px-3 py-2 mx-2",
          isActive
            ? "bg-sidebar-active text-white"
            : "text-gray-400 hover:bg-sidebar-hover hover:text-gray-200"
        )}
      >
        <Icon
          className={cn(
            "shrink-0 transition-colors",
            isCollapsed ? "w-5 h-5" : "w-[18px] h-[18px] mr-3",
            isActive ? "text-white" : "text-gray-500 group-hover:text-gray-300"
          )}
        />
        {!isCollapsed && <span>{item.name}</span>}

        {isCollapsed && (
          <span className="absolute left-full ml-3 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all whitespace-nowrap z-50 pointer-events-none">
            {item.name}
          </span>
        )}
      </Link>
    );
  };

  const sidebarContent = (
    <>
      {/* Logo area — height matches topbar feel */}
      <div
        className={cn(
          "flex items-center h-topbar border-b border-sidebar-border shrink-0 transition-sidebar",
          isCollapsed ? "justify-center px-0" : "px-4"
        )}
      >
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 bg-brand rounded-md flex items-center justify-center shrink-0">
            <span className="font-bold text-[10px] text-white tracking-tight">RT</span>
          </div>
          {!isCollapsed && (
            <span className="text-[15px] font-semibold text-white tracking-tight">RTCMS</span>
          )}
        </div>
      </div>

      {/* Create button */}
      <div className={cn("py-3 shrink-0", isCollapsed ? "px-2" : "px-3")}>
        <Link
          href="/dashboard/tasks"
          onClick={closeMobile}
          title={isCollapsed ? "Create" : undefined}
          className={cn(
            "flex items-center bg-brand hover:bg-brand-hover text-white text-sm font-medium rounded-lg transition-colors",
            isCollapsed ? "justify-center p-2.5" : "px-3 py-2 gap-2"
          )}
        >
          <Plus className="w-4 h-4 shrink-0" />
          {!isCollapsed && <span>Create</span>}
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto scrollbar-thin py-1 space-y-0.5">
        {!isCollapsed && (
          <p className="px-5 pt-2 pb-1 text-[10px] font-semibold text-gray-500 uppercase tracking-widest">
            Main
          </p>
        )}
        {mainItems.map((item) => (
          <NavLink key={item.name} item={item} />
        ))}

        {isManagerOrAdmin && (
          <>
            {!isCollapsed && (
              <p className="px-5 pt-5 pb-1 text-[10px] font-semibold text-gray-500 uppercase tracking-widest">
                Management
              </p>
            )}
            {isCollapsed && <div className="my-2 mx-4 border-t border-sidebar-border" />}
            {mgmtItems.map((item) => (
              <NavLink key={item.name} item={item} />
            ))}
          </>
        )}
      </nav>

      {/* Footer */}
      <div className={cn("border-t border-sidebar-border py-3 shrink-0", isCollapsed ? "px-0" : "px-1")}>
        <NavLink item={{ name: "Settings", href: "/settings", icon: Settings }} />
        {!isCollapsed && user && (
          <div className="mx-3 mt-3 p-3 rounded-lg bg-sidebar-hover/60 border border-sidebar-border">
            <p className="text-xs font-medium text-gray-300 truncate">{user.full_name || user.email}</p>
            <p className="text-[10px] text-gray-500 mt-0.5 uppercase tracking-wide">
              {user.roles?.[0]?.name || "User"}
            </p>
          </div>
        )}
      </div>
    </>
  );

  return (
    <>
      {/* Mobile overlay */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden animate-fade-in"
          onClick={closeMobile}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed lg:sticky top-0 z-50 lg:z-auto flex flex-col bg-sidebar h-screen border-r border-sidebar-border transition-sidebar shrink-0",
          isCollapsed ? "w-sidebar-collapsed" : "w-sidebar",
          isMobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
      >
        {sidebarContent}
      </aside>
    </>
  );
};

export default Sidebar;
