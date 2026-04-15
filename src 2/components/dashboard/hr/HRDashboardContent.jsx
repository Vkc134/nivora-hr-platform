import { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { JobPostingsTable } from "./JobPostingsTable";
import { CandidatesTable } from "./CandidatesTable";
import { CreateJobDialog } from "./CreateJobDialog";
import { BulkJobUpload } from "./BulkJobUpload";
import { FileText, Users, Filter, Search, Zap, BarChart3, Users2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { AnalyticsContent } from "./AnalyticsContent";
import { PromotionsContent } from "./PromotionsContent";
import { CompanyTeamPanel } from "./CompanyTeamPanel";

export function HRDashboardContent() {
  const location = useLocation();
  const [activeTab, setActiveTab] = useState("jobs");
  const [searchQuery, setSearchQuery] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  const handleRefresh = () => setRefreshKey(prev => prev + 1);

  useEffect(() => {
    if (location.pathname.includes("candidates") || location.pathname.includes("resume-requests")) {
      setActiveTab("candidates");
    } else if (location.pathname.includes("requirements") || location.pathname.includes("jobs")) {
      setActiveTab("jobs");
    } else if (location.pathname.includes("promotions")) {
      setActiveTab("promotions");
    } else if (location.pathname.includes("hr-analytics")) {
      setActiveTab("analytics");
    } else if (location.pathname.includes("team")) {
      setActiveTab("team");
    }
  }, [location.pathname]);

  return (
    <div className="space-y-10">
      {/* Header */}
      <div className="bg-card/40 backdrop-blur-xl rounded-[2.5rem] border border-border/50 p-10 shadow-2xl shadow-primary/5 flex flex-col lg:flex-row lg:items-center justify-between gap-8 group transition-all duration-500 hover:shadow-primary/10">
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/20">
              <Zap className="w-5 h-5 text-primary animate-pulse" />
            </div>
            <h2 className="text-3xl font-black tracking-tight text-foreground uppercase tracking-widest bg-gradient-to-br from-foreground to-foreground/60 bg-clip-text text-transparent">
              Recruitment Engine
            </h2>
          </div>
          <p className="text-sm font-medium text-muted-foreground max-w-md leading-relaxed opacity-70">
            Orchestrate your talent acquisition funnel with AI-powered matching and real-time pipeline visibility.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-5">
          <div className="relative w-full sm:min-w-[340px] group/search">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-muted-foreground group-focus-within/search:text-primary transition-all duration-300" />
            <Input
              placeholder="Search talent database..."
              className="h-14 pl-12 pr-6 bg-secondary/30 border-border/50 focus-visible:ring-2 focus-visible:ring-primary/20 transition-all rounded-2xl font-bold tracking-tight shadow-inner"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {activeTab === "jobs" && (
            <div className="flex items-center gap-4 animate-fade-in">
              <BulkJobUpload onSuccess={handleRefresh} />
              <div className="h-10 w-px bg-border/30 mx-1" />
              <CreateJobDialog onSuccess={handleRefresh} />
            </div>
          )}
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <div className="flex items-center justify-between mb-8 overflow-x-auto pb-2 scrollbar-hide">
          <TabsList className="bg-secondary/30 p-1.5 rounded-[1.5rem] border border-border/40 backdrop-blur-md">
            <TabsTrigger
              value="jobs"
              className="rounded-2xl data-[state=active]:bg-background data-[state=active]:shadow-xl data-[state=active]:text-primary px-8 py-3.5 flex items-center gap-3 text-xs font-black uppercase tracking-[1.5px] transition-all duration-300"
            >
              <FileText className="w-4 h-4" />
              Requirements
            </TabsTrigger>
            <TabsTrigger
              value="candidates"
              className="rounded-2xl data-[state=active]:bg-background data-[state=active]:shadow-xl data-[state=active]:text-primary px-8 py-3.5 flex items-center gap-3 text-xs font-black uppercase tracking-[1.5px] transition-all duration-300"
            >
              <Users className="w-4 h-4" />
              Talent Pool
            </TabsTrigger>
            <TabsTrigger
              value="analytics"
              className="rounded-2xl data-[state=active]:bg-background data-[state=active]:shadow-xl data-[state=active]:text-primary px-8 py-3.5 flex items-center gap-3 text-xs font-black uppercase tracking-[1.5px] transition-all duration-300"
            >
              <BarChart3 className="w-4 h-4" />
              Intelligence
            </TabsTrigger>
            <TabsTrigger
              value="team"
              className="rounded-2xl data-[state=active]:bg-background data-[state=active]:shadow-xl data-[state=active]:text-primary px-8 py-3.5 flex items-center gap-3 text-xs font-black uppercase tracking-[1.5px] transition-all duration-300"
            >
              <Users2 className="w-4 h-4" />
              Team
            </TabsTrigger>
          </TabsList>

          <div className="hidden lg:flex items-center gap-3 px-4 py-2 rounded-xl bg-emerald-500/5 border border-emerald-500/10">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-[10px] font-black text-emerald-700 uppercase tracking-widest">System Synchronized</span>
          </div>
        </div>

        <div className="mt-2 transition-all duration-500 animate-in fade-in slide-in-from-bottom-4">
          <TabsContent value="jobs" className="mt-0 focus-visible:ring-0">
            <JobPostingsTable
              key={`jobs-${refreshKey}`}
              searchQuery={searchQuery}
              onTabChange={setActiveTab}
            />
          </TabsContent>
          <TabsContent value="candidates" className="mt-0 focus-visible:ring-0">
            <CandidatesTable searchQuery={searchQuery} />
          </TabsContent>
          <TabsContent value="analytics" className="mt-0 focus-visible:ring-0">
            <AnalyticsContent />
          </TabsContent>
          <TabsContent value="team" className="mt-0 focus-visible:ring-0">
            <CompanyTeamPanel />
          </TabsContent>
        </div>
      </Tabs>
    </div>
  );
}