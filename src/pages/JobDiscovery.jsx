import { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { DashboardLayout } from "@/layouts/DashboardLayout";
import { JobCard } from "@/components/dashboard/JobCard";
import { EmptyState } from "@/components/dashboard/EmptyState";
import { SkeletonJobCard } from "@/components/dashboard/SkeletonCards";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { api } from "@/lib/api";
import {
  Search,
  SlidersHorizontal,
  MapPin,
  X,
  RefreshCw,
  Briefcase,
  Filter,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const quickFilters = [
  { label: "Remote", active: false },
  { label: "Full-time", active: false },
  { label: "Internship", active: false },
];

const JobDiscovery = () => {
  const location = useLocation();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState(new URLSearchParams(location.search).get("q") || "");
  const [locationQuery, setLocationQuery] = useState("");
  const [activeFilters, setActiveFilters] = useState(quickFilters);
  const [sortBy, setSortBy] = useState("match");

  useEffect(() => {
    const q = new URLSearchParams(location.search).get("q");
    if (q !== null) {
      setSearchQuery(q);
    }
  }, [location.search]);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const data = await api.listJobs();
      setJobs(data);
    } catch (err) {
      console.error("Failed to fetch jobs:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchJobs(); }, []);

  const toggleFilter = (index) => {
    const newFilters = [...activeFilters];
    newFilters[index].active = !newFilters[index].active;
    setActiveFilters(newFilters);
  };

  const filteredJobs = jobs.filter((job) => {
    const matchesSearch =
      job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.company?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.company_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.description?.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesLocation = !locationQuery || 
      job.location?.toLowerCase().includes(locationQuery.toLowerCase());

    const activeFilterLabels = activeFilters.filter(f => f.active).map(f => f.label.toLowerCase());
    const matchesQuickFilters = activeFilterLabels.every(label => {
      if (label === "remote") return job.location?.toLowerCase().includes("remote");
      if (label === "full-time") return job.type?.toLowerCase().includes("full-time");
      if (label === "internship") return job.type?.toLowerCase().includes("internship");
      return true;
    });

    return matchesSearch && matchesLocation && matchesQuickFilters;
  });

  const sortedJobs = [...filteredJobs].sort((a, b) => {
    if (sortBy === "match") {
      const scoreA = a.ai_match_score ?? a.matchScore ?? 0;
      const scoreB = b.ai_match_score ?? b.matchScore ?? 0;
      return scoreB - scoreA;
    }
    if (sortBy === "salary") return (b.salary_max || 0) - (a.salary_max || 0);
    return 0;
  });

  return (
    <DashboardLayout>
      {/* Page Header */}
      <div className="mb-6">
        <h1 className="page-title">Job Discovery</h1>
        <p className="text-sm text-muted-foreground mt-1">
          AI-curated job opportunities matched to your skills and experience.
        </p>
      </div>

      {/* Search + Filters Card */}
      <div className="content-card mb-8 p-0 border-none shadow-xl shadow-primary/5 bg-gradient-to-b from-card to-background">
        <div className="p-6 border-b border-border/50">
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Search */}
            <div className="relative flex-1 group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
              <Input
                id="job-search-input"
                placeholder="Search job titles, companies, or keywords..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-12 h-14 bg-secondary/20 border-border/50 focus-visible:ring-primary/20 rounded-2xl text-base font-medium shadow-inner"
              />
            </div>
            <div className="flex flex-col sm:flex-row gap-4">
              {/* Location */}
              <div className="relative group sm:w-64">
                <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
                <Input
                  placeholder="Location / Remote"
                  value={locationQuery}
                  onChange={(e) => setLocationQuery(e.target.value)}
                  className="pl-12 h-14 bg-secondary/20 border-border/50 focus-visible:ring-primary/20 rounded-2xl text-base font-medium shadow-inner"
                />
              </div>
              <Button 
                variant="default" 
                className="h-14 px-8 rounded-2xl gap-3 font-bold shadow-lg shadow-primary/20 hover:shadow-primary/30 transition-all shrink-0"
                onClick={fetchJobs}
              >
                <SlidersHorizontal className="w-5 h-5" />
                Find Jobs
              </Button>
            </div>
          </div>
        </div>

        {/* Quick filters */}
        <div className="flex flex-wrap items-center gap-3 px-6 py-4 bg-muted/20">
          <div className="flex items-center gap-2 mr-2">
            <Filter className="w-4 h-4 text-primary" />
            <span className="text-[11px] font-black uppercase tracking-widest text-muted-foreground">Quick Filters</span>
          </div>
          {activeFilters.map((filter, index) => (
            <Badge
              key={index}
              variant={filter.active ? "default" : "outline"}
              className={cn(
                "cursor-pointer transition-all px-4 py-1.5 text-[11px] font-bold uppercase tracking-wider rounded-xl select-none",
                filter.active
                  ? "bg-primary text-primary-foreground border-primary shadow-md"
                  : "bg-background/50 hover:bg-primary/10 hover:border-primary/30 text-muted-foreground"
              )}
              onClick={() => toggleFilter(index)}
            >
              {filter.label}
              {filter.active && <X className="w-3 h-3 ml-2" />}
            </Badge>
          ))}
        </div>
      </div>

      {/* Results bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 px-1">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-primary/10">
            <Search className="w-5 h-5 text-primary" />
          </div>
          <div>
            <span className="text-sm font-black uppercase tracking-widest text-foreground block">
              {loading ? "Discovering…" : "Available Roles"}
            </span>
            <span className="text-xs text-muted-foreground font-medium">
              {loading ? "Matching your profile..." : `${sortedJobs.length} opportunities matched for you`}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-3 self-end sm:self-auto">
          <div className="flex items-center gap-2 mr-2">
            <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Sort by:</span>
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="h-10 text-xs w-40 bg-card border-border/50 rounded-xl font-bold">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="rounded-xl border-border/50">
                <SelectItem value="match" className="text-xs font-medium">✨ AI Recommended</SelectItem>
                <SelectItem value="recent" className="text-xs font-medium">📅 Most Recent</SelectItem>
                <SelectItem value="salary" className="text-xs font-medium">💰 Highest Salary</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="h-10 w-10 rounded-xl bg-secondary/50 hover:bg-primary/10 hover:text-primary transition-all shadow-sm"
            onClick={fetchJobs}
            title="Refresh"
          >
            <RefreshCw className={cn("w-4 h-5", loading && "animate-spin")} />
          </Button>
        </div>
      </div>

      {/* Job list */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 items-stretch">
          {Array(6).fill(0).map((_, i) => <SkeletonJobCard key={i} />)}
        </div>
      ) : sortedJobs.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 items-stretch">
          {sortedJobs.map((job, index) => (
            <div
              key={job.id}
              className="animate-fade-in-up"
              style={{ animationDelay: `${index * 40}ms` }}
            >
              <JobCard job={job} />
            </div>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Briefcase}
          title={searchQuery ? "No jobs match your search" : "No jobs available right now"}
          description={
            searchQuery
              ? `Try adjusting your search term "${searchQuery}" or clearing filters.`
              : "New opportunities are added regularly. Check back soon or refresh the list."
          }
          action={
            searchQuery
              ? { label: "Clear Search", onClick: () => setSearchQuery("") }
              : { label: "Refresh Jobs", onClick: fetchJobs, icon: RefreshCw }
          }
        />
      )}
    </DashboardLayout>
  );
};

export default JobDiscovery;
