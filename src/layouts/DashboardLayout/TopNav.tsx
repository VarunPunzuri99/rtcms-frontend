import React, { useState, useRef, useEffect } from "react";
import { Menu, Search, Bell, HelpCircle, LogOut, ChevronDown } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useSidebar } from "@/contexts/SidebarContext";
import { cn, getInitials } from "@/lib/utils";

const TopNav = () => {
  const { user, logout } = useAuth(false);
  const { toggleCollapsed, toggleMobile } = useSidebar();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const displayName = user?.full_name || user?.email || "Guest";
  const roleName = user?.roles?.[0]?.name || "Viewer";

  return (
    <header className="h-topbar bg-white border-b border-gray-200 flex items-center px-3 lg:px-4 sticky top-0 z-30 shrink-0">
      {/* Hamburger — mobile opens drawer, desktop toggles collapse */}
      <button
        onClick={() => {
          if (window.innerWidth < 1024) toggleMobile();
          else toggleCollapsed();
        }}
        className="p-2 -ml-1 rounded-md text-gray-500 hover:bg-gray-100 hover:text-gray-700 transition-colors"
        aria-label="Toggle sidebar"
      >
        <Menu className="w-[18px] h-[18px]" />
      </button>

      {/* Search */}
      <div className="flex-1 max-w-xl mx-3 hidden sm:block">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
          <input
            type="text"
            placeholder="Search tasks, clients..."
            className="w-full h-8 pl-9 pr-3 bg-gray-50 border border-gray-200 rounded-md text-sm text-gray-700 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand/40 transition-all"
          />
        </div>
      </div>

      {/* Right actions */}
      <div className="flex items-center gap-1 ml-auto">
        <button className="p-2 rounded-md text-gray-500 hover:bg-gray-100 transition-colors relative sm:hidden">
          <Search className="w-[18px] h-[18px]" />
        </button>
        <button className="p-2 rounded-md text-gray-500 hover:bg-gray-100 transition-colors relative">
          <Bell className="w-[18px] h-[18px]" />
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-red-500 rounded-full" />
        </button>
        <button className="p-2 rounded-md text-gray-500 hover:bg-gray-100 transition-colors hidden sm:block">
          <HelpCircle className="w-[18px] h-[18px]" />
        </button>

        <div className="w-px h-5 bg-gray-200 mx-1 hidden sm:block" />

        {/* User menu */}
        <div className="relative" ref={menuRef}>
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="flex items-center gap-2 pl-1 pr-2 py-1 rounded-md hover:bg-gray-100 transition-colors"
          >
            <div className="w-7 h-7 rounded-full bg-brand flex items-center justify-center text-white text-xs font-semibold">
              {getInitials(displayName)}
            </div>
            <div className="hidden md:block text-left">
              <p className="text-xs font-medium text-gray-800 leading-tight max-w-[120px] truncate">
                {displayName.split(" ")[0]}
              </p>
              <p className="text-[10px] text-gray-400 leading-tight">{roleName}</p>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-gray-400 hidden md:block" />
          </button>

          {menuOpen && (
            <div className="absolute right-0 mt-1.5 w-52 bg-white rounded-lg shadow-modal border border-gray-200 py-1 animate-slide-in z-50">
              <div className="px-3 py-2 border-b border-gray-100">
                <p className="text-sm font-medium text-gray-900 truncate">{displayName}</p>
                <p className="text-xs text-gray-500">{user?.email}</p>
              </div>
              <button
                onClick={() => { logout(); setMenuOpen(false); }}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-gray-600 hover:bg-red-50 hover:text-red-600 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default TopNav;
