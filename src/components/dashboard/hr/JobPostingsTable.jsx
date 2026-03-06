import { useState, useEffect, useMemo } from "react";
import {
  MoreHorizontal,
  Eye,
  Edit,
  Trash2,
  Users,
  Clock,
  MapPin,
  TrendingUp,
  Pause,
  Play,
  Loader2,
  ExternalLink,
  CheckSquare,
  Square,
  Filter,
  ChevronLeft,
  ChevronRight
} from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuCheckboxItem,
  DropdownMenuLabel
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { EditJobDialog } from "./EditJobDialog";

const statusConfig = {
  active: { label: "Active", className: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20" },
  paused: { label: "Paused", className: "bg-amber-500/10 text-amber-500 border-amber-500/20" },
  closed: { label: "Closed", className: "bg-muted text-muted-foreground border-border" },
  draft: { label: "Draft", className: "bg-slate-500/10 text-slate-400 border-slate-500/20" }
};

const typeConfig = {
  "full-time": { label: "Full-time", className: "bg-primary/10 text-primary" },
  "part-time": { label: "Part-time", className: "bg-purple-500/10 text-purple-500" },
  "contract": { label: "Contract", className: "bg-teal-500/10 text-teal-500" },
  "internship": { label: "Internship", className: "bg-amber-500/10 text-amber-500" }
};

export function JobPostingsTable({ searchQuery = "", onTabChange }) {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingJob, setEditingJob] = useState(null);
  const [editOpen, setEditOpen] = useState(false);
  const [selectedIds, setSelectedIds] = useState(new Set());

  // Pagination & Filtering State
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(8);
  const [statusFilter, setStatusFilter] = useState(new Set(["active", "paused", "draft"]));

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const data = await api.listMyJobs();
      setJobs(data);
    } catch (err) {
      toast.error("Failed to load jobs: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const filteredJobs = useMemo(() => {
    return jobs.filter(job => {
      const matchesSearch = job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (job.department && job.department.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (job.location && job.location.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesStatus = statusFilter.size === 0 || statusFilter.has(job.status);

      return matchesSearch && matchesStatus;
    });
  }, [jobs, searchQuery, statusFilter]);

  // Pagination logic
  const totalPages = Math.ceil(filteredJobs.length / itemsPerPage);
  const paginatedJobs = filteredJobs.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, statusFilter]);

  const toggleStatusFilter = (status) => {
    const next = new Set(statusFilter);
    if (next.has(status)) next.delete(status);
    else next.add(status);
    setStatusFilter(next);
  };

  const toggleJobStatus = async (id, currentStatus) => {
    const newStatus = currentStatus === "active" ? "paused" : "active";
    try {
      await api.updateJob(id, { status: newStatus });
      setJobs((prev) => prev.map((j) => j.id === id ? { ...j, status: newStatus } : j));
      toast.success(`Job status updated to ${newStatus}`);
    } catch (err) {
      toast.error("Failed to update status: " + err.message);
    }
  };

  const deleteJob = async (id) => {
    if (!confirm("Are you sure you want to delete this job posting? This action cannot be undone.")) return;
    try {
      await api.deleteJob(id);
      setJobs((prev) => prev.filter((j) => j.id !== id));
      toast.success("Job deleted");
    } catch (err) {
      toast.error("Failed to delete job: " + err.message);
    }
  };

  const handleEdit = (job) => {
    setEditingJob(job);
    setEditOpen(true);
  };

  const handleViewApplicants = () => {
    if (onTabChange) onTabChange("candidates");
  };

  const handlePromote = () => {
    if (onTabChange) onTabChange("promotions");
  };

  const handleViewDetails = (jobId) => {
    window.open(`/dashboard/jobs/${jobId}`, "_blank");
  };

  const handleSelectAll = (checked) => {
    if (checked) {
      setSelectedIds(new Set(paginatedJobs.map(j => j.id)));
    } else {
      setSelectedIds(new Set());
    }
  };

  const toggleSelect = (id) => {
    const newSelected = new Set(selectedIds);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedIds(newSelected);
  };

  const handleBulkDelete = async () => {
    const count = selectedIds.size;
    if (!confirm(`Are you sure you want to delete ${count} selected jobs?`)) return;

    try {
      setLoading(true);
      await api.bulkDeleteJobs(Array.from(selectedIds));
      toast.success(`Deleted ${count} jobs`);
      setSelectedIds(new Set());
      await fetchJobs();
    } catch (err) {
      toast.error("Bulk delete failed: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleBulkStatus = async (status) => {
    const count = selectedIds.size;
    try {
      setLoading(true);
      await api.bulkUpdateJobStatus(Array.from(selectedIds), status);
      toast.success(`Updated ${count} jobs to ${status}`);
      setSelectedIds(new Set());
      await fetchJobs();
    } catch (err) {
      toast.error("Bulk update failed: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const getDaysRemaining = (deadline) => {
    if (!deadline) return null;
    const diff = new Date(deadline).getTime() - Date.now();
    const days = Math.ceil(diff / (1e3 * 60 * 60 * 24));
    return days > 0 ? days : 0;
  };

  if (loading && jobs.length === 0) {
    return <div className="flex items-center justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-muted-foreground" /></div>;
  }

  if (jobs.length === 0) {
    return <div className="rounded-xl border border-border bg-card p-12 text-center"><p className="text-muted-foreground">No job postings yet. Create your first one!</p></div>;
  }

  return (
    <>
      <div className="bg-card/40 backdrop-blur-md rounded-[2rem] border border-border/50 shadow-2xl shadow-primary/5 overflow-hidden transition-all duration-500 hover:shadow-primary/10">
        <div className="flex items-center justify-between px-8 py-4 bg-secondary/10 border-b border-border/50">
          <div className="flex items-center gap-4">
            <span className="text-[10px] font-black text-muted-foreground uppercase tracking-[3px]">Filter Intelligence</span>
            <div className="flex gap-2">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm" className="h-9 px-4 rounded-xl gap-2 font-black text-[10px] uppercase tracking-widest border-border/50 hover:bg-secondary transition-all">
                    <Filter className="w-3.5 h-3.5" />
                    Status: {statusFilter.size === 0 ? "All" : Array.from(statusFilter).length}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-56 p-2 rounded-2xl border-border/50 shadow-2xl backdrop-blur-xl bg-card/90">
                  <DropdownMenuLabel className="font-black text-[10px] uppercase tracking-widest px-3 py-2 opacity-50">Filter by Lifecycle</DropdownMenuLabel>
                  {Object.entries(statusConfig).map(([key, cfg]) => (
                    <DropdownMenuCheckboxItem
                      key={key}
                      checked={statusFilter.has(key)}
                      onCheckedChange={() => toggleStatusFilter(key)}
                      className="rounded-xl py-2.5 font-bold text-xs uppercase tracking-wider"
                    >
                      {cfg.label}
                    </DropdownMenuCheckboxItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
          <div className="text-[10px] font-black text-muted-foreground uppercase tracking-widest opacity-60">
            {filteredJobs.length} Results Found
          </div>
        </div>

        {selectedIds.size > 0 && (
          <div className="bg-primary/10 backdrop-blur-xl border-b border-primary/20 px-8 py-4 flex items-center justify-between animate-in fade-in slide-in-from-top-4 duration-500">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center shadow-lg shadow-primary/20">
                <CheckSquare className="w-5 h-5 text-white" />
              </div>
              <div>
                <span className="text-sm font-black text-primary uppercase tracking-[2px]">
                  {selectedIds.size} Records Selected
                </span>
                <p className="text-[10px] text-primary/60 font-medium uppercase tracking-widest">Bulk processing active</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                size="sm"
                className="h-10 px-5 rounded-xl gap-2 font-black text-[10px] uppercase tracking-widest border-primary/20 hover:bg-primary/5 text-primary transition-all"
                onClick={() => handleBulkStatus("active")}
              >
                <Play className="w-4 h-4" />
                Activate
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="h-10 px-5 rounded-xl gap-2 font-black text-[10px] uppercase tracking-widest border-primary/20 hover:bg-primary/5 text-primary transition-all"
                onClick={() => handleBulkStatus("paused")}
              >
                <Pause className="w-4 h-4" />
                Pause
              </Button>
              <Button
                variant="destructive"
                size="sm"
                className="h-10 px-5 rounded-xl gap-2 font-black text-[10px] uppercase tracking-widest shadow-lg shadow-destructive/20"
                onClick={handleBulkDelete}
              >
                <Trash2 className="w-4 h-4" />
                Delete
              </Button>
              <div className="h-6 w-px bg-primary/20 mx-2" />
              <Button
                variant="ghost"
                size="sm"
                className="h-10 px-4 text-muted-foreground font-black text-[10px] uppercase tracking-widest hover:text-foreground"
                onClick={() => setSelectedIds(new Set())}
              >
                Cancel
              </Button>
            </div>
          </div>
        )}

        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-secondary/20 hover:bg-secondary/20 border-b border-border/50">
                <TableHead className="w-16 px-6 text-center">
                  <Checkbox
                    checked={selectedIds.size === paginatedJobs.length && paginatedJobs.length > 0}
                    onCheckedChange={handleSelectAll}
                    className="rounded-md border-border/50 data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                  />
                </TableHead>
                <TableHead className="py-6 px-4 font-black text-[11px] uppercase tracking-[2px] text-muted-foreground">Job Intelligence</TableHead>
                <TableHead className="py-6 font-black text-[11px] uppercase tracking-[2px] text-muted-foreground">Status</TableHead>
                <TableHead className="py-6 font-black text-[11px] uppercase tracking-[2px] text-muted-foreground">Model</TableHead>
                <TableHead className="py-6 text-center font-black text-[11px] uppercase tracking-[2px] text-muted-foreground">Candidates</TableHead>
                <TableHead className="py-6 font-black text-[11px] uppercase tracking-[2px] text-muted-foreground">Lifecycle</TableHead>
                <TableHead className="py-6 px-6 text-right font-black text-[11px] uppercase tracking-[2px] text-muted-foreground">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginatedJobs.map((job, idx) => {
                const daysRemaining = getDaysRemaining(job.deadline);
                const status = statusConfig[job.status] || statusConfig.draft;
                const type = typeConfig[job.type] || typeConfig["full-time"];
                return (
                  <TableRow
                    key={job.id}
                    className={cn(
                      "group border-b border-border/30 hover:bg-primary/[0.02] transition-all duration-300 animate-fade-in-up",
                      selectedIds.has(job.id) && "bg-primary/[0.05] hover:bg-primary/[0.08]"
                    )}
                    style={{ animationDelay: `${idx * 40}ms` }}
                  >
                    <TableCell className="px-6 text-center">
                      <Checkbox
                        checked={selectedIds.has(job.id)}
                        onCheckedChange={() => toggleSelect(job.id)}
                        className="rounded-md border-border/50 data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                      />
                    </TableCell>
                    <TableCell className="py-5 px-4">
                      <div className="max-w-[280px]">
                        <p className="font-black text-base tracking-tight text-foreground group-hover:text-primary transition-colors truncate">
                          {job.title}
                        </p>
                        <div className="flex items-center gap-3 mt-1.5 overflow-hidden">
                          {job.department && (
                            <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest bg-secondary/50 px-2 py-0.5 rounded-md truncate opacity-70">
                              {job.department}
                            </span>
                          )}
                          {job.location && (
                            <span className="flex items-center gap-1 text-[10px] font-bold text-muted-foreground uppercase tracking-widest truncate opacity-60">
                              <MapPin className="w-3 h-3" />
                              {job.location}
                            </span>
                          )}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="py-5">
                      <Badge variant="outline" className={cn("px-3 py-1 font-black text-[10px] uppercase tracking-[1.5px] rounded-xl border shadow-sm", status.className)}>
                        {status.label}
                      </Badge>
                    </TableCell>
                    <TableCell className="py-5">
                      <Badge variant="secondary" className={cn("px-3 py-1 font-black text-[10px] uppercase tracking-[1.5px] rounded-xl border border-transparent", type.className)}>
                        {type.label}
                      </Badge>
                    </TableCell>
                    <TableCell className="py-5 text-center">
                      <Button
                        variant="ghost"
                        className="h-10 px-4 rounded-xl flex items-center justify-center gap-2.5 hover:bg-primary/5 group/app transition-all"
                        onClick={handleViewApplicants}
                      >
                        <Users className="w-4.5 h-4.5 text-muted-foreground group-hover/app:text-primary transition-colors" />
                        <span className="font-black text-sm text-foreground group-hover/app:text-primary transition-colors">
                          {job.applicant_count}
                        </span>
                      </Button>
                    </TableCell>
                    <TableCell className="py-5">
                      {job.deadline ? (
                        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-secondary/30 border border-border/50 w-fit">
                          <Clock className={cn(
                            "w-4 h-4",
                            daysRemaining !== null && daysRemaining <= 7 ? "text-destructive" : "text-muted-foreground opacity-60"
                          )} />
                          <span className={cn(
                            "text-[11px] font-black uppercase tracking-wider",
                            daysRemaining !== null && daysRemaining <= 7 ? "text-destructive" : "text-muted-foreground opacity-80"
                          )}>
                            {daysRemaining}d left
                          </span>
                        </div>
                      ) : (
                        <span className="text-[10px] font-black text-muted-foreground/30 uppercase tracking-widest pl-2">Ongoing</span>
                      )}
                    </TableCell>
                    <TableCell className="py-5 px-6 text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-10 w-10 rounded-xl opacity-0 group-hover:opacity-100 transition-all hover:bg-secondary">
                            <MoreHorizontal className="w-5 h-5" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-56 p-2 rounded-2xl border-border/50 shadow-2xl backdrop-blur-xl bg-card/90">
                          <DropdownMenuItem className="cursor-pointer rounded-xl py-3 px-4 font-bold text-xs uppercase tracking-wider gap-3" onClick={() => handleViewDetails(job.id)}>
                            <div className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center">
                              <ExternalLink className="w-4 h-4" />
                            </div>
                            Public Page
                          </DropdownMenuItem>
                          <DropdownMenuItem className="cursor-pointer rounded-xl py-3 px-4 font-bold text-xs uppercase tracking-wider gap-3" onClick={handleViewApplicants}>
                            <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                              <Users className="w-4 h-4 text-primary" />
                            </div>
                            Talent Pool
                          </DropdownMenuItem>
                          <DropdownMenuItem className="cursor-pointer rounded-xl py-3 px-4 font-bold text-xs uppercase tracking-wider gap-3" onClick={handlePromote}>
                            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center">
                              <TrendingUp className="w-4 h-4 text-emerald-500" />
                            </div>
                            Boost Post
                          </DropdownMenuItem>
                          <DropdownMenuSeparator className="my-2 bg-border/50" />
                          <DropdownMenuItem className="cursor-pointer rounded-xl py-3 px-4 font-bold text-xs uppercase tracking-wider gap-3" onClick={() => handleEdit(job)}>
                            <div className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center">
                              <Edit className="w-4 h-4 text-blue-500" />
                            </div>
                            Edit Record
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            className="cursor-pointer rounded-xl py-3 px-4 font-bold text-xs uppercase tracking-wider gap-3"
                            onClick={() => toggleJobStatus(job.id, job.status)}
                          >
                            <div className={cn(
                              "w-8 h-8 rounded-lg flex items-center justify-center",
                              job.status === "active" ? "bg-amber-500/10" : "bg-emerald-500/10"
                            )}>
                              {job.status === "active" ? (
                                <Pause className="w-4 h-4 text-amber-500" />
                              ) : (
                                <Play className="w-4 h-4 text-emerald-500" />
                              )}
                            </div>
                            {job.status === "active" ? "Pause Lifecycle" : "Resume Flow"}
                          </DropdownMenuItem>
                          <DropdownMenuSeparator className="my-2 bg-border/50" />
                          <DropdownMenuItem
                            className="cursor-pointer rounded-xl py-3 px-4 font-bold text-xs uppercase tracking-wider gap-3 text-destructive focus:text-destructive focus:bg-destructive/5"
                            onClick={() => deleteJob(job.id)}
                          >
                            <div className="w-8 h-8 rounded-lg bg-destructive/10 flex items-center justify-center">
                              <Trash2 className="w-4 h-4" />
                            </div>
                            Destroy
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>

        {/* Premium Pagination Footer */}
        {totalPages > 1 && (
          <div className="px-8 py-5 border-t border-border/50 bg-secondary/10 flex items-center justify-between">
            <div className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">
              Showing <span className="text-foreground">{(currentPage - 1) * itemsPerPage + 1}</span> - <span className="text-foreground">{Math.min(currentPage * itemsPerPage, filteredJobs.length)}</span> of <span className="text-foreground">{filteredJobs.length}</span> Records
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="icon"
                className="h-9 w-9 rounded-xl border-border/50 group hovrer:bg-secondary transition-all"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(prev => prev - 1)}
              >
                <ChevronLeft className="w-4 h-4 opacity-50 group-hover:opacity-100" />
              </Button>
              <div className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-background border border-border/50 shadow-sm">
                <span className="text-[10px] font-black text-primary">{currentPage}</span>
                <span className="text-[10px] font-black text-muted-foreground/30 uppercase">/</span>
                <span className="text-[10px] font-black text-muted-foreground">{totalPages}</span>
              </div>
              <Button
                variant="outline"
                size="icon"
                className="h-9 w-9 rounded-xl border-border/50 group hover:bg-secondary transition-all"
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage(prev => prev + 1)}
              >
                <ChevronRight className="w-4 h-4 opacity-50 group-hover:opacity-100" />
              </Button>
            </div>
          </div>
        )}
      </div>

      <EditJobDialog
        job={editingJob}
        open={editOpen}
        onOpenChange={setEditOpen}
        onSuccess={fetchJobs}
      />
    </>
  );
}

