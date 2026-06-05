import React from "react";
import { useAuth } from "@/hooks/useAuth";
import { SidebarProvider } from "@/contexts/SidebarContext";
import Sidebar from "./Sidebar";
import TopNav from "./TopNav";

interface DashboardLayoutProps {
  children: React.ReactNode;
}

const DashboardLayoutInner: React.FC<DashboardLayoutProps> = ({ children }) => {
  const { loading, isAuthenticated } = useAuth(true);

  if (loading) {
    return (
      <div className="min-h-screen bg-surface-page flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-brand border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-gray-500">Loading workspace...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) return null;

  return (
    <div className="min-h-screen bg-surface-page flex">
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0 lg:ml-0">
        <TopNav />
        <main className="flex-1 overflow-y-auto scrollbar-thin">
          <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-6 animate-fade-in">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

const DashboardLayout: React.FC<DashboardLayoutProps> = ({ children }) => (
  <SidebarProvider>
    <DashboardLayoutInner>{children}</DashboardLayoutInner>
  </SidebarProvider>
);

export default DashboardLayout;
