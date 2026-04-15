import { useState, useEffect } from "react";
import { useUser } from "@/contexts/UserContext";
import { DashboardLayout } from "@/layouts/DashboardLayout";
import { StatsCard } from "@/components/dashboard/StatsCard";
import { SkeletonStatCard } from "@/components/dashboard/SkeletonCards";
import { api } from "@/lib/api";
import { useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";

import { RecommendedJobs } from "@/components/dashboard/RecommendedJobs";
import { TopMatchingJobs } from "@/components/dashboard/TopMatchingJobs";
import { SkillsRadar } from "@/components/dashboard/SkillsRadar";
import { RecentApplications } from "@/components/dashboard/RecentApplications";
import { JobSeekerProfileSummary } from "@/components/dashboard/JobSeekerProfileSummary";
import { StudentProfileSummary } from "@/components/dashboard/StudentProfileSummary";
import { AIAssistant } from "@/components/dashboard/AIAssistant";
import { HRDashboardContent } from "@/components/dashboard/hr/HRDashboardContent";
import { AdminDashboardContent } from "@/components/dashboard/admin/AdminDashboardContent";
import { WebinarList } from "@/components/dashboard/webinars/WebinarList";
import { WebinarManagement } from "@/components/dashboard/admin/WebinarManagement";
import { PortfolioBuilder } from "@/components/dashboard/projects/PortfolioBuilder";
import { ProjectTasks } from "@/components/dashboard/projects/ProjectTasks";
import { SettingsContent } from "@/components/dashboard/settings/SettingsContent";
import { PromotionsContent } from "@/components/dashboard/hr/PromotionsContent";
import { AnalyticsContent } from "@/components/dashboard/hr/AnalyticsContent";
import { CompanyTeamPanel } from "@/components/dashboard/hr/CompanyTeamPanel";
import { MyAssessmentsContent } from "@/pages/MyAssessments";

import { PlatformAnalytics } from "@/components/dashboard/admin/PlatformAnalytics";
import { CMSContent } from "@/components/dashboard/admin/CMSContent";
import { SecurityContent } from "@/components/dashboard/admin/SecurityContent";
import { ResumeAccessRequests } from "@/components/dashboard/admin/ResumeAccessRequests";
import { HRApprovals } from "@/components/dashboard/admin/HRApprovals";
import { NotificationScreen } from "@/components/dashboard/notifications/NotificationScreen";
import { SubscriptionContent } from "@/components/dashboard/hr/SubscriptionContent";
import { AdminSubscriptions } from "@/components/dashboard/admin/AdminSubscriptions";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Briefcase,
  Eye,
  CheckCircle,
  TrendingUp,
  Users2,
  FileText,
  Building2,
  BarChart3,
  ShieldAlert,
  Calendar,
  Zap,
  UserCheck,
  Target
} from "lucide-react";
import NotificationBell from "@/components/NotificationBell";
import { useWebSocket } from "@/hooks/useWebSocket";

const Dashboard = () => {
  const { user } = useUser();
  const { isConnected, notifications, clearNotifications } = useWebSocket();
  const location = useLocation();
  const path = location.pathname;
  const [stats, setStats] = useState([]);
  const [loadingStats, setLoadingStats] = useState(true);

  const fetchStats = async () => {
    try {
      setLoadingStats(true);
      let data;
      if (user?.role === "admin") {
        data = await api.get("/api/admin/analytics/platform");
        setStats([
          { title: "Total Users", value: data.total_users?.toLocaleString() || "0", icon: Users2, iconColor: "text-primary", iconBg: "bg-primary/10" },
          { title: "Active Jobs", value: data.total_jobs?.toLocaleString() || "0", icon: Briefcase, iconColor: "text-blue-500", iconBg: "bg-blue-500/10" },
          { title: "Platform Revenue", value: data.total_revenue !== undefined ? `$${data.total_revenue.toLocaleString()}` : "$0", icon: TrendingUp, iconColor: "text-emerald-500", iconBg: "bg-emerald-500/10" },
          { title: "Active Subs", value: data.total_subscriptions?.toLocaleString() || "0", icon: Zap, iconColor: "text-purple-500", iconBg: "bg-purple-500/10" }
        ]);
      } else if (user?.role === "hr") {
        data = await api.get("/api/admin/analytics/hr");
        setStats([
          {
            title: "Active Positions",
            value: data.active_jobs?.toString() || "0",
            icon: Briefcase,
            iconColor: "text-primary",
            iconBg: "bg-primary/10",
            change: { value: 12, label: "vs last month" }
          },
          {
            title: "Total Applicants",
            value: data.total_candidates?.toString() || "0",
            icon: Users2,
            iconColor: "text-blue-500",
            iconBg: "bg-blue-500/10",
            change: { value: 8, label: "new today" }
          },
          {
            title: "Pending Unlocks",
            value: data.resume_requests?.toString() || "0",
            icon: ShieldAlert,
            iconColor: "text-amber-500",
            iconBg: "bg-amber-500/10",
            change: { value: -2, label: "awaiting approval" }
          },
          {
            title: "Subscription Cap",
            value: `${data.subscription_usage || 0}%`,
            icon: Zap,
            iconColor: "text-emerald-500",
            iconBg: "bg-emerald-500/10",
            change: { value: data.subscription_usage || 0, label: "quota usage" }
          }
        ]);
      } else {
        data = await api.get("/api/admin/analytics/user");
        if (user?.role === "student") {
          setStats([
            { title: "Profile Completion", value: `${user.profileCompletion || 0}%`, icon: UserCheck, iconColor: "text-indigo-500", iconBg: "bg-indigo-500/10", change: { value: 100 - (user.profileCompletion || 0), label: "remaining" } },
            { title: "New AI Job Matches", value: data.job_matches.toLocaleString(), icon: Zap, iconColor: "text-purple-500", iconBg: "bg-purple-500/10", change: { value: 5, label: "today" } },
            { title: "Active Applications", value: data.applications.toLocaleString(), icon: Target, iconColor: "text-emerald-500", iconBg: "bg-emerald-500/10" }
          ]);
        } else {
          setStats([
            { title: "New AI Job Matches", value: data.job_matches.toLocaleString(), icon: Zap, iconColor: "text-purple-500", iconBg: "bg-purple-500/10", change: { value: 12, label: "today" } },
            { title: "Active Applications", value: data.applications.toLocaleString(), icon: Target, iconColor: "text-emerald-500", iconBg: "bg-emerald-500/10" },
            { title: "Profile Strength", value: `${user.profileCompletion || 0}%`, icon: TrendingUp, iconColor: "text-amber-500", iconBg: "bg-amber-500/10", change: { value: 8, label: "above average" } }
          ]);
        }
      }
    } catch (err) {
      console.error("Failed to fetch dashboard stats:", err);
    } finally {
      setLoadingStats(false);
    }
  };

  useEffect(() => {
    if (user) fetchStats();
  }, [user]);

  const isJobSeekerOrStudent = user?.role === "student" || user?.role === "jobseeker";

  const renderContent = () => {
    // Student Routes
    if (path.includes("/dashboard/webinars")) {
      return user?.role === "admin" ? <WebinarManagement /> : <WebinarList />;
    }
    if (path.includes("/dashboard/projects")) {
      return (
        <Tabs defaultValue="portfolio" className="w-full">
          <TabsList className="mb-6 bg-secondary/30 p-1 rounded-xl w-fit">
            <TabsTrigger value="portfolio" className="rounded-lg data-[state=active]:bg-background data-[state=active]:shadow-sm px-6">
              My Portfolio
            </TabsTrigger>
            <TabsTrigger value="tasks" className="rounded-lg data-[state=active]:bg-background data-[state=active]:shadow-sm px-6">
              Assigned Tasks
            </TabsTrigger>
          </TabsList>
          <TabsContent value="portfolio">
            <PortfolioBuilder />
          </TabsContent>
          <TabsContent value="tasks">
            <ProjectTasks />
          </TabsContent>
        </Tabs>
      );
    }
    if (path.includes("/dashboard/applications")) return <WebinarList />;
    if (path.includes("/dashboard/assessments")) return <MyAssessmentsContent />;


    // HR Routes
    if (path.includes("/dashboard/candidates")) return <HRDashboardContent />;
    if (path.includes("/dashboard/requirements")) return <HRDashboardContent />;
    if (path.includes("/dashboard/promotions")) return <PromotionsContent />;
    if (path.includes("/dashboard/hr-analytics")) return <AnalyticsContent />;
    if (path.includes("/dashboard/team")) return <CompanyTeamPanel />;

    // Admin Routes
    if (path === "/dashboard/users/students") return <AdminDashboardContent defaultRole="student" />;
    if (path === "/dashboard/users/jobseekers") return <AdminDashboardContent defaultRole="jobseeker" />;
    if (path === "/dashboard/users/hr") return <AdminDashboardContent defaultRole="hr" />;
    if (path === "/dashboard/hr-approvals") return <HRApprovals />;
    if (path === "/dashboard/subscriptions-admin") return <AdminSubscriptions />;
    if (path.includes("/dashboard/users")) return <AdminDashboardContent />;
    if (path.includes("/dashboard/cms")) return <CMSContent />;
    if (path.includes("/dashboard/analytics")) return <PlatformAnalytics />;
    if (path.includes("/dashboard/security")) return <SecurityContent />;
    if (path.includes("/dashboard/resume-requests")) {
      return user?.role === "admin" ? <ResumeAccessRequests /> : <HRDashboardContent />;
    }

    // Common Routes
    if (path.includes("/dashboard/settings")) return <SettingsContent />;
    if (path.includes("/dashboard/subscription")) return <SubscriptionContent />;
    if (path.includes("/dashboard/notifications")) return <NotificationScreen />;

    // Main Dashboard View
    return (
      <div className="space-y-8">
        {/* Stats grid with skeleton loading */}
        <div className={cn(
          "grid gap-4",
          (user?.role === "student" || user?.role === "jobseeker") ? "grid-cols-1 md:grid-cols-3" : "grid-cols-1 sm:grid-cols-2 xl:grid-cols-4"
        )}>
          {loadingStats
            ? Array(user?.role === "student" ? 3 : 4).fill(0).map((_, i) => <SkeletonStatCard key={i} />)
            : stats.map((stat, index) => (
              <StatsCard key={index} {...stat} animationDelay={index * 80} />
            ))
          }
        </div>

        {isJobSeekerOrStudent && (
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
            <div className="xl:col-span-2 space-y-8">
              {user?.role === "jobseeker" && <JobSeekerProfileSummary />}
              {user?.role === "student" && <StudentProfileSummary />}
              <TopMatchingJobs />
            </div>

            <div className="space-y-8">
              {user?.role === "jobseeker" && (
                <div className="bg-gradient-to-br from-indigo-500/10 via-purple-500/5 to-transparent border border-indigo-500/20 rounded-[2rem] p-8 shadow-xl relative overflow-hidden group">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full -mr-16 -mt-16 blur-3xl group-hover:bg-indigo-500/10 transition-colors" />
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-xl bg-indigo-500/20 flex items-center justify-center border border-indigo-500/20">
                      <Zap className="w-5 h-5 text-indigo-600" />
                    </div>
                    <span className="text-[10px] font-black text-indigo-600 uppercase tracking-[3px]">AI Insight</span>
                  </div>
                  <p className="text-lg font-bold text-foreground leading-snug">
                    "Our AI predicts <span className="text-indigo-600">strong demand</span> for Backend Engineers with <span className="text-purple-600">your skillset</span>."
                  </p>
                  <p className="text-xs text-muted-foreground mt-4 font-medium opacity-70">Based on recent market trends and 124 new matching positions.</p>
                </div>
              )}
              <SkillsRadar />
              <RecentApplications />
            </div>
          </div>
        )}

        {user?.role === "hr" && <HRDashboardContent />}
        {user?.role === "admin" && <AdminDashboardContent />}
      </div>
    );
  };

  return (
    <DashboardLayout>
      {/* Page header */}
      <div className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 text-[10px] font-black text-primary uppercase tracking-[3px] mb-3">
            <div className="w-1.5 h-1.5 rounded-full bg-primary animate-ping" />
            Live Dashboard
          </div>
          <h1 className="text-4xl font-[900] font-display tracking-tight text-foreground flex flex-wrap items-center gap-x-4 gap-y-2">
            {path === "/dashboard"
              ? <>Welcome back, {user?.name?.split(' ')[0] || 'Member'} 👋 </>
              : path.includes("/webinars") ? "Tecktals" : path.split("/").pop().replace(/-/g, " ").replace(/\b\w/g, l => l.toUpperCase())}
          </h1>
          <p className="text-base text-muted-foreground mt-2 font-medium max-w-xl leading-relaxed opacity-70">
            {path.includes("settings") 
              ? "Manage your account, preferences, security, and privacy."
              : path.includes("projects")
              ? "Build your portfolio footprint and track assigned project tasks."
              : user?.role === "student"
              ? "Here are your AI career insights today. Let's find your dream opportunity."
              : isJobSeekerOrStudent
                ? "Your career trajectory is live. Explore AI-curated roles, track your progress, and optimize your professional footprint."
                : user?.role === "hr"
                  ? "Recruitment intelligence at scale. Monitor your talent pipeline and engage high-match candidates."
                  : "System oversight and platform health. Manage ecosystem growth and infrastructure security."}
          </p>
        </div>

        <div className="flex flex-col items-end gap-3">
          <div className="px-4 py-2 bg-[#14B8A6]/10 rounded-xl border border-[#14B8A6]/20 backdrop-blur-sm shadow-sm">
            <p className="text-[10px] font-black text-muted-foreground uppercase tracking-wider text-right">Current Session</p>
            <p className="text-sm font-bold text-foreground mt-0.5">{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}</p>
          </div>
        </div>
      </div>

      {renderContent()}

    </DashboardLayout>
  );
};

export default Dashboard;