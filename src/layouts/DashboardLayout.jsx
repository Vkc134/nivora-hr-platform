import { useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useUser } from "@/contexts/UserContext";
import { SidebarProvider, useSidebar } from "@/contexts/SidebarContext";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { cn } from "@/lib/utils";

function LayoutInner({ children }) {
  const { user, loading } = useUser();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { collapsed } = useSidebar();

  useEffect(() => {
    if (!loading && !user) {
      navigate("/");
      return;
    }
    if (user && (user.role === "student" || user.role === "jobseeker")) {
      const isProfileIncomplete = (user.profileCompletion || 0) < 90;
      const isNotProfilePage = pathname !== "/dashboard/profile";
      if (isProfileIncomplete && isNotProfilePage) {
        navigate("/dashboard/profile");
      }
    }
  }, [user, loading, navigate, pathname]);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-5">
          {/* Branded double-ring spinner */}
          <div className="relative w-14 h-14">
            <div className="absolute inset-0 rounded-full border-4 border-primary/20" />
            <div className="absolute inset-0 rounded-full border-4 border-primary border-t-transparent animate-spin" />
          </div>
          <div className="text-center space-y-1">
            <p className="text-sm font-bold text-foreground">Career Compass AI</p>
            <p className="text-xs text-muted-foreground animate-pulse">Loading your workspace…</p>
          </div>
        </div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-background">
      {/* Sidebar */}
      <DashboardSidebar />

      {/* Main content — shifts right based on sidebar state */}
      <div
        className={cn(
          "transition-all duration-300 ease-in-out",
          "lg:pl-64",
          collapsed && "lg:pl-16"
        )}
      >
        <DashboardHeader />
        {/* key triggers re-mount → re-runs fade-in on every route change */}
        <main
          key={pathname}
          className="p-4 sm:p-6 lg:p-8 max-w-[1600px] mx-auto animate-fade-in-up"
          style={{ animationDuration: "180ms" }}
        >
          {children}
        </main>
      </div>
    </div>
  );
}

export function DashboardLayout({ children }) {
  return (
    <SidebarProvider>
      <LayoutInner>{children}</LayoutInner>
    </SidebarProvider>
  );
}
