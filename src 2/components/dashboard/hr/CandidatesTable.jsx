import { useState, useEffect, useCallback, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  MoreHorizontal,
  Calendar,
  Star,
  StarOff,
  FileText,
  UserCheck,
  UserX,
  ExternalLink,
  Loader2,
  Lock,
  Eye,
  ShieldAlert,
  Zap,
  ArrowUpRight,
  Filter,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Search,
  ChevronRightIcon
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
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
import { CandidateDetailView } from "./CandidateDetailView";
import { ResumePreviewModal } from "./ResumePreviewModal";
import { Download, ScanEye } from "lucide-react";
import { InterviewScheduler } from "./InterviewScheduler";
import { OfferLetterComposer } from "./OfferLetterComposer";

const stageConfig = {
  new: { label: "Shortlisted", className: "bg-blue-500/10 text-blue-500 border-blue-500/20" },
  screening: { label: "Screening", className: "bg-purple-500/10 text-purple-500 border-purple-500/20" },
  interview: { label: "Interviewing", className: "bg-indigo-500/10 text-indigo-500 border-indigo-500/20" },
  offer: { label: "Offer Sent", className: "bg-teal-500/10 text-teal-500 border-teal-500/20" },
  hired: { label: "Hired", className: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20" },
  rejected: { label: "Rejected", className: "bg-rose-500/10 text-rose-500 border-rose-500/20" },
  applied: { label: "Applied", className: "bg-blue-500/10 text-blue-500 border-blue-500/20" },
  pending_admin_review: { label: "Pending Review", className: "bg-amber-500/10 text-amber-500 border-amber-500/20" }
};

export function CandidatesTable({ searchQuery = "" }) {
  const navigate = useNavigate();
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [starredIds, setStarredIds] = useState(new Set());
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [requestingResume, setRequestingResume] = useState(new Set());
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewCandidate, setPreviewCandidate] = useState(null);
  const [pendingCount, setPendingCount] = useState(0);
  const [schedulingAppId, setSchedulingAppId] = useState(null);
  const [offeringAppId, setOfferingAppId] = useState(null);
  const [offeringCandidateId, setOfferingCandidateId] = useState(null);

  // Pagination & Filtering State
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [stageFilter, setStageFilter] = useState(new Set());
  const [minMatchScore, setMinMatchScore] = useState(0);

  const fetchCandidates = useCallback(async () => {
    try {
      setLoading(true);
      // Use the secure masked HR access endpoint
      const maskedApps = await api.listMaskedCandidates();
      const allCandidates = maskedApps.map((app) => ({
        id: app.id,
        name: app.candidate_name, // Already masked: "Candidate #A102"
        email: app.candidate_email, // Already masked: "Hidden"
        phone: app.candidate_phone, // Already masked: "Hidden"
        appliedFor: app.job?.title || "Unknown Position",
        stage: app.status || "new",
        matchScore: app.match_score,
        experience: app.experience_years || 0,
        skills: app.skills || [],
        appliedAt: app.created_at,
        resumeUrl: app.resume_url, // null unless unlocked
        userId: app.user_id,
        jobId: app.job_id,
        resumeRequested: app.resume_requested_by_hr,
        resumeUnlocked: app.resume_unlocked_by_admin,
        contactUnlocked: app.contact_unlocked,
        education: app.education,
        noticePeriod: app.notice_period,
        currentCtc: app.current_ctc,
        expectedCtc: app.expected_ctc,
        currentCompany: app.current_company,
        coverLetter: app.cover_letter,
        colleagueAlreadyUnlocked: app.colleague_already_unlocked || false,
        colleagueJobTitle: app.colleague_job_title || null,
      }));
      setCandidates(allCandidates);

      // Also refresh pending count
      try {
        const countData = await api.getPendingResumeCount();
        setPendingCount(countData.pending_count || 0);
      } catch (_) { /* non-fatal */ }
    } catch (err) {
      toast.error("Failed to load candidates: " + err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCandidates();
  }, [fetchCandidates]);

  const filteredCandidates = useMemo(() => {
    return candidates.filter(candidate => {
      const matchesSearch = candidate.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        candidate.appliedFor.toLowerCase().includes(searchQuery.toLowerCase()) ||
        candidate.skills.some(skill => skill.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesStage = stageFilter.size === 0 || stageFilter.has(candidate.stage);
      const matchesScore = (candidate.matchScore || 0) >= minMatchScore;

      return matchesSearch && matchesStage && matchesScore;
    });
  }, [candidates, searchQuery, stageFilter, minMatchScore]);

  // Pagination logic
  const totalPages = Math.ceil(filteredCandidates.length / itemsPerPage);
  const paginatedCandidates = filteredCandidates.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, stageFilter, minMatchScore]);

  const toggleStageFilter = (stage) => {
    const next = new Set(stageFilter);
    if (next.has(stage)) next.delete(stage);
    else next.add(stage);
    setStageFilter(next);
  };

  const toggleStar = (id, e) => {
    e.stopPropagation();
    setStarredIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const updateStatus = async (id, status) => {
    try {
      await api.updateApplication(id, status);
      setCandidates((prev) => prev.map((c) => c.id === id ? { ...c, stage: status } : c));
      toast.success(`Candidate moved to ${status}`);
    } catch (err) {
      toast.error("Failed to update status: " + err.message);
    }
  };

  const handleRequestResume = async (candidateId, e) => {
    if (e) e.stopPropagation();
    setRequestingResume(prev => new Set(prev).add(candidateId));
    try {
      const response = await api.requestResumeAccess(candidateId);
      if (response.auto_approved) {
        setCandidates(prev => prev.map(c =>
          c.id === candidateId ? { ...c, resumeRequested: true, resumeUnlocked: true } : c
        ));
        toast.success(response.message || "Resume automatically unlocked!");
      } else {
        setCandidates(prev => prev.map(c =>
          c.id === candidateId ? { ...c, resumeRequested: true } : c
        ));
        toast.success("Resume access request sent to Admin for approval");
      }
    } catch (err) {
      toast.error("Failed to request resume access: " + err.message);
    } finally {
      setRequestingResume(prev => {
        const next = new Set(prev);
        next.delete(candidateId);
        return next;
      });
    }
  };

  const handleViewResume = (candidate, e) => {
    if (e) e.stopPropagation();
    if (!candidate.resumeUnlocked) {
      toast.error("Resume access has not been approved yet.");
      return;
    }
    setPreviewCandidate(candidate);
    setPreviewOpen(true);
  };

  const handleDownloadResume = (candidate, e) => {
    if (e) e.stopPropagation();
    if (!candidate.resumeUnlocked) {
      toast.error("Resume access has not been approved yet.");
      return;
    }
    if (candidate.resumeUrl) {
      const url = candidate.resumeUrl.startsWith("http")
        ? candidate.resumeUrl
        : `${import.meta.env.VITE_API_URL || "http://localhost:8000"}${candidate.resumeUrl}`;

      const link = document.createElement('a');
      link.href = url;
      link.download = `Resume_${candidate.name.replace(/\s+/g, '_')}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } else {
      toast.info("No resume available for this candidate");
    }
  };

  const handleRowClick = (candidate) => {
    setSelectedCandidate(candidate);
    setDetailOpen(true);
  };

  const getInitials = (name) => {
    // For masked names like "Candidate #a1b2c3d4"
    if (name.startsWith("Candidate #")) {
      return "C#";
    }
    return name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);
  };

  const formatDate = (dateStr) => {
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric"
    }).format(new Date(dateStr));
  };

  if (loading && candidates.length === 0) {
    return <div className="flex items-center justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-muted-foreground" /></div>;
  }
  if (candidates.length === 0) {
    return <div className="rounded-xl border border-border bg-card p-12 text-center"><p className="text-muted-foreground">No candidates yet. Applications will appear here.</p></div>;
  }

  return (
    <>
      {/* Upgrade banner — elevated design */}
      {pendingCount > 0 && (
        <div className="mb-8 p-6 bg-gradient-to-r from-amber-500/10 via-amber-500/5 to-transparent rounded-[2rem] border border-amber-500/20 shadow-xl shadow-amber-500/5 flex items-center justify-between gap-6 animate-fade-in-up">
          <div className="flex items-center gap-5">
            <div className="w-14 h-14 rounded-2xl bg-amber-500/20 flex items-center justify-center border border-amber-500/20 shadow-lg shadow-amber-500/10">
              <Zap className="w-7 h-7 text-amber-600" />
            </div>
            <div>
              <h4 className="font-black text-lg tracking-tight text-foreground uppercase">Acceleration Required</h4>
              <p className="text-sm text-muted-foreground font-medium max-w-md">
                You have <span className="text-amber-600 font-bold">{pendingCount} resume access requests</span> pending manual review.
                <span className="opacity-70 ml-1">Upgrade to Premium for instant, zero-latency unlocks.</span>
              </p>
            </div>
          </div>
          <Button
            size="lg"
            className="h-14 px-8 rounded-2xl gap-3 bg-amber-500 hover:bg-amber-600 text-white font-black text-xs uppercase tracking-widest shadow-2xl shadow-amber-500/20 transition-all hover:scale-[1.02]"
            onClick={() => navigate("/dashboard/subscription")}
          >
            <Zap className="w-4 h-4 shadow-sm" />
            Upgrade Plan
            <ChevronRightIcon className="w-4 h-4 opacity-50" />
          </Button>
        </div>
      )}

      <div className="bg-card/40 backdrop-blur-md rounded-[2rem] border border-border/50 shadow-2xl shadow-primary/5 overflow-hidden transition-all duration-500 hover:shadow-primary/10">
        {/* Advanced Filters Header */}
        <div className="flex items-center justify-between px-8 py-4 bg-secondary/10 border-b border-border/50">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-3">
              <div className="w-3 h-3 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
              <span className="text-[10px] font-black text-muted-foreground uppercase tracking-[2px]">Filter Engine</span>
            </div>
            <div className="flex gap-2">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm" className="h-9 px-4 rounded-xl gap-2 font-black text-[10px] uppercase tracking-widest border-border/50 hover:bg-secondary transition-all">
                    <Filter className="w-3.5 h-3.5" />
                    Stage: {stageFilter.size === 0 ? "All" : stageFilter.size}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-56 p-2 rounded-2xl border-border/50 shadow-2xl backdrop-blur-xl bg-card/90">
                  <DropdownMenuLabel className="font-black text-[10px] uppercase tracking-widest px-3 py-2 opacity-50">Filter by Stage</DropdownMenuLabel>
                  {Object.entries(stageConfig).map(([key, cfg]) => (
                    <DropdownMenuCheckboxItem
                      key={key}
                      checked={stageFilter.has(key)}
                      onCheckedChange={() => toggleStageFilter(key)}
                      className="rounded-xl py-2.5 font-bold text-xs uppercase tracking-wider"
                    >
                      {cfg.label}
                    </DropdownMenuCheckboxItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm" className="h-9 px-4 rounded-xl gap-2 font-black text-[10px] uppercase tracking-widest border-border/50 hover:bg-secondary transition-all">
                    <Zap className="w-3.5 h-3.5" />
                    Match: {minMatchScore}%+
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-48 p-2 rounded-2xl border-border/50 shadow-2xl backdrop-blur-xl bg-card/90">
                  <DropdownMenuLabel className="font-black text-[10px] uppercase tracking-widest px-3 py-2 opacity-50">Min AI Score</DropdownMenuLabel>
                  {[0, 20, 50, 80].map((score) => (
                    <DropdownMenuItem
                      key={score}
                      onClick={() => setMinMatchScore(score)}
                      className={cn("rounded-xl py-2.5 font-bold text-xs uppercase tracking-wider", minMatchScore === score && "bg-primary/10 text-primary")}
                    >
                      {score === 0 ? "All Scores" : `${score}% or higher`}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
          <div className="text-[10px] font-black text-muted-foreground uppercase tracking-widest opacity-60">
            {filteredCandidates.length} Candidates Screened
          </div>
        </div>

        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-secondary/20 hover:bg-secondary/20 border-b border-border/50">
                <TableHead className="w-16 px-6 text-center" />
                <TableHead className="py-6 px-4 font-black text-[11px] uppercase tracking-[2px] text-muted-foreground">Candidate</TableHead>
                <TableHead className="py-6 font-black text-[11px] uppercase tracking-[2px] text-muted-foreground">Position</TableHead>
                <TableHead className="py-6 font-black text-[11px] uppercase tracking-[2px] text-muted-foreground">Stage</TableHead>
                <TableHead className="py-6 text-center font-black text-[11px] uppercase tracking-[2px] text-muted-foreground">AI Match</TableHead>
                <TableHead className="py-6 font-black text-[11px] uppercase tracking-[2px] text-muted-foreground">Skills</TableHead>
                <TableHead className="py-6 font-black text-[11px] uppercase tracking-[2px] text-muted-foreground">Applied</TableHead>
                <TableHead className="py-6 font-black text-[11px] uppercase tracking-[2px] text-muted-foreground">Resume</TableHead>
                <TableHead className="py-6 px-8 text-right font-black text-[11px] uppercase tracking-[2px] text-muted-foreground">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginatedCandidates.map((candidate, idx) => {
                const stage = stageConfig[candidate.stage] || stageConfig.new;
                return (
                  <TableRow
                    key={candidate.id}
                    className="group border-b border-border/30 hover:bg-primary/[0.02] transition-all duration-300 cursor-pointer animate-fade-in-up"
                    style={{ animationDelay: `${idx * 40}ms` }}
                    onClick={() => handleRowClick(candidate)}
                  >
                    <TableCell className="px-6 text-center" onClick={(e) => e.stopPropagation()}>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-9 w-9 rounded-xl hover:bg-secondary transition-all"
                        onClick={(e) => toggleStar(candidate.id, e)}
                      >
                        {starredIds.has(candidate.id) ? (
                          <Star className="w-4.5 h-4.5 text-amber-500 fill-amber-500 shadow-sm" />
                        ) : (
                          <Star className="w-4.5 h-4.5 text-muted-foreground opacity-30 group-hover:opacity-100 transition-opacity" />
                        )}
                      </Button>
                    </TableCell>
                    <TableCell className="py-5 px-4">
                      <div className="flex items-center gap-4">
                        <Avatar className="h-12 w-12 rounded-2xl border-2 border-background shadow-lg shadow-primary/5">
                          <AvatarFallback className="bg-gradient-ai text-white text-xs font-black tracking-tighter shadow-inner">
                            {getInitials(candidate.name)}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-black text-base tracking-tight text-foreground group-hover:text-primary transition-colors">
                            {candidate.name}
                          </p>
                          <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest opacity-60">
                            {candidate.experience}Y Tenure Profile
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="py-5">
                      <p className="text-sm font-bold text-foreground/80 truncate max-w-[180px]">
                        {candidate.appliedFor}
                      </p>
                    </TableCell>
                    <TableCell className="py-5">
                      <Badge variant="outline" className={cn("px-3 py-1 font-black text-[10px] uppercase tracking-[1.5px] rounded-xl border shadow-sm", stage.className)}>
                        {stage.label}
                      </Badge>
                    </TableCell>
                    <TableCell className="py-5 text-center">
                      {candidate.matchScore != null ? (
                        <div className={cn(
                          "inline-flex flex-col items-center gap-0.5 px-4 py-1.5 rounded-2xl border transition-all",
                          candidate.matchScore >= 80
                            ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20 shadow-lg shadow-emerald-500/5"
                            : candidate.matchScore >= 50
                              ? "bg-amber-500/10 text-amber-600 border-amber-500/20"
                              : "bg-rose-500/10 text-rose-600 border-rose-500/20"
                        )}>
                          <span className="flex items-center gap-1.5 text-sm font-black tracking-tighter">
                            {candidate.matchScore >= 80 ? <Zap className="w-3.5 h-3.5" /> : null}
                            {candidate.matchScore}%
                          </span>
                          <span className="text-[8px] font-black uppercase tracking-[1px] opacity-60">Match Index</span>
                        </div>
                      ) : (
                        <span className="text-[10px] font-black text-muted-foreground/30 uppercase tracking-widest pl-2">Unranked</span>
                      )}
                    </TableCell>
                    <TableCell className="py-5">
                      <div className="flex flex-wrap gap-1.5 max-w-[220px]">
                        {candidate.skills.slice(0, 2).map((skill) => (
                          <Badge key={skill} variant="secondary" className="px-2 py-0.5 rounded-lg bg-secondary/50 text-muted-foreground text-[10px] font-bold uppercase tracking-wider border-border/30">
                            {skill}
                          </Badge>
                        ))}
                        {candidate.skills.length > 2 && (
                          <Badge variant="secondary" className="px-2 py-0.5 rounded-lg bg-primary/5 text-primary text-[10px] font-black uppercase tracking-wider border-primary/10">
                            +{candidate.skills.length - 2}
                          </Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="py-5">
                      <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-secondary/30 border border-border/50 w-fit">
                        <Calendar className="w-3.5 h-3.5 text-muted-foreground opacity-60" />
                        <span className="text-[11px] font-black text-muted-foreground uppercase tracking-wider">
                          {formatDate(candidate.appliedAt)}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="py-5" onClick={(e) => e.stopPropagation()}>
                      {/* Colleague notice — inform but no free access */}
                      {candidate.colleagueAlreadyUnlocked && !candidate.resumeUnlocked && (
                        <div className="mb-2 px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center gap-2">
                          <span className="text-[9px] font-black uppercase tracking-widest text-amber-600">
                            Colleague viewed for {candidate.colleagueJobTitle || "another role"}
                          </span>
                        </div>
                      )}
                      {candidate.resumeUnlocked ? (
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-9 px-4 rounded-xl gap-2 font-black text-[10px] uppercase tracking-widest border-primary/20 hover:bg-primary/5 text-primary transition-all"
                            onClick={(e) => handleViewResume(candidate, e)}
                          >
                            <ScanEye className="w-4 h-4" />
                            Preview
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-9 w-9 rounded-xl hover:bg-emerald-500/10 text-emerald-600 transition-all"
                            onClick={(e) => handleDownloadResume(candidate, e)}
                            title="Download PDF"
                          >
                            <Download className="w-4.5 h-4.5" />
                          </Button>
                        </div>
                      ) : candidate.resumeRequested ? (
                        <div className="px-4 py-2 rounded-xl bg-amber-500/5 border border-amber-500/20 border-dashed flex items-center gap-2 text-amber-600">
                          <Loader2 className="w-3 h-3 animate-spin" />
                          <span className="text-[10px] font-black uppercase tracking-widest">Awaiting Admin</span>
                        </div>
                      ) : (
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-10 px-5 rounded-2xl gap-2.5 font-black text-[10px] uppercase tracking-widest border-primary border-dashed hover:bg-primary/5 text-primary shadow-xl shadow-primary/5 group/unlock transition-all"
                          disabled={requestingResume.has(candidate.id)}
                          onClick={(e) => handleRequestResume(candidate.id, e)}
                        >
                          {requestingResume.has(candidate.id) ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <Lock className="w-4 h-4 group-hover/unlock:scale-110 transition-transform" />
                          )}
                          Unlock Record
                        </Button>
                      )}
                    </TableCell>
                    <TableCell className="py-5 px-8 text-right" onClick={(e) => e.stopPropagation()}>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-10 w-10 rounded-xl opacity-0 group-hover:opacity-100 transition-all hover:bg-secondary"
                          >
                            <MoreHorizontal className="w-5 h-5" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-60 p-2 rounded-2xl border-border/50 shadow-2xl backdrop-blur-xl bg-card/90">
                          <DropdownMenuItem className="cursor-pointer rounded-xl py-3 px-4 font-bold text-xs uppercase tracking-wider gap-3" onSelect={() => handleRowClick(candidate)}>
                            <div className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center">
                              <Eye className="w-4 h-4" />
                            </div>
                            View Profile
                          </DropdownMenuItem>
                          <DropdownMenuSeparator className="my-2 bg-border/50" />
                          <DropdownMenuItem className="cursor-pointer rounded-xl py-3 px-4 font-bold text-xs uppercase tracking-wider gap-3" onSelect={() => updateStatus(candidate.id, "screening")}>
                            <div className="w-8 h-8 rounded-lg bg-purple-500/10 flex items-center justify-center">
                              <Search className="w-4 h-4 text-purple-500" />
                            </div>
                            Move to Screening
                          </DropdownMenuItem>
                          <DropdownMenuItem className="cursor-pointer rounded-xl py-3 px-4 font-bold text-xs uppercase tracking-wider gap-3" onSelect={() => updateStatus(candidate.id, "interview")}>
                            <div className="w-8 h-8 rounded-lg bg-amber-500/10 flex items-center justify-center">
                              <Calendar className="w-4 h-4 text-amber-500" />
                            </div>
                            Move to Interview
                          </DropdownMenuItem>
                          <DropdownMenuItem className="cursor-pointer rounded-xl py-3 px-4 font-bold text-xs uppercase tracking-wider gap-3" onSelect={() => setSchedulingAppId(candidate.id)}>
                            <div className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center">
                              <Calendar className="w-4 h-4 text-blue-500" />
                            </div>
                            Schedule Interview
                          </DropdownMenuItem>
                          <DropdownMenuItem className="cursor-pointer rounded-xl py-3 px-4 font-bold text-xs uppercase tracking-wider gap-3" onSelect={() => {
                            setOfferingAppId(candidate.id);
                            setOfferingCandidateId(candidate.user_id);
                          }}>
                            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center">
                              <Zap className="w-4 h-4 text-emerald-500" />
                            </div>
                            Send Offer Letter
                          </DropdownMenuItem>
                          <DropdownMenuSeparator className="my-2 bg-border/50" />
                          <DropdownMenuItem className="cursor-pointer rounded-xl py-3 px-4 font-bold text-xs uppercase tracking-wider gap-3 text-emerald-600 focus:text-emerald-600" onSelect={() => updateStatus(candidate.id, "hired")}>
                            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center">
                              <UserCheck className="w-4 h-4" />
                            </div>
                            Mark as Hired
                          </DropdownMenuItem>
                          <DropdownMenuItem className="cursor-pointer rounded-xl py-3 px-4 font-bold text-xs uppercase tracking-wider gap-3 text-destructive focus:text-destructive" onSelect={() => updateStatus(candidate.id, "rejected")}>
                            <div className="w-8 h-8 rounded-lg bg-destructive/10 flex items-center justify-center">
                              <UserX className="w-4 h-4" />
                            </div>
                            Mark as Rejected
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
              Showing <span className="text-foreground">{(currentPage - 1) * itemsPerPage + 1}</span> - <span className="text-foreground">{Math.min(currentPage * itemsPerPage, filteredCandidates.length)}</span> of <span className="text-foreground">{filteredCandidates.length}</span> Candidates
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="icon"
                className="h-9 w-9 rounded-xl border-border/50 group hover:bg-secondary transition-all"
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


      {/* Candidate Detail Modal */}
      <CandidateDetailView
        candidateId={selectedCandidate?.id}
        open={detailOpen}
        onOpenChange={setDetailOpen}
        onResumeRequest={handleRequestResume}
        onResumeView={handleViewResume}
      />
      <ResumePreviewModal
        open={previewOpen}
        onOpenChange={setPreviewOpen}
        applicationId={previewCandidate?.id}
        candidateName={previewCandidate?.name}
      />
      {schedulingAppId && (
        <InterviewScheduler 
            applicationId={schedulingAppId} 
            onSuccess={() => {
                setSchedulingAppId(null);
                fetchCandidates();
            }}
            open={!!schedulingAppId}
            onOpenChange={(open) => !open && setSchedulingAppId(null)}
        />
      )}
      {offeringAppId && (
        <OfferLetterComposer
            applicationId={offeringAppId}
            candidateId={offeringCandidateId}
            onSuccess={() => {
                setOfferingAppId(null);
                fetchCandidates();
            }}
            open={!!offeringAppId}
            onOpenChange={(open) => !open && setOfferingAppId(null)}
        />
      )}
    </>
  );
}