import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Loader2, ClipboardList, Clock, CheckCircle2, RotateCcw, Star } from "lucide-react";

const statusConfig = {
  assigned: {
    label: "Pending — Take Now",
    badge: "bg-blue-500/10 text-blue-600 border-blue-500/20",
    dot: "bg-blue-500 animate-pulse",
    cta: true,
  },
  submitted: {
    label: "Submitted — Under Review",
    badge: "bg-amber-500/10 text-amber-600 border-amber-500/20",
    dot: "bg-amber-500",
    cta: false,
  },
  reviewed: {
    label: "Reviewed — Score Available",
    badge: "bg-emerald-500/10 text-emerald-600 border-emerald-500/20",
    dot: "bg-emerald-500",
    cta: false,
  },
};

// Content-only component — rendered inside Dashboard layout (no Sidebar/Header here)
export function MyAssessmentsContent() {
  const navigate = useNavigate();
  const [assessments, setAssessments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await api.getMyAssessments();
        setAssessments(data || []);
      } catch (err) {
        toast.error("Could not load tests: " + err.message);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center py-24">
      <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
    </div>
  );

  if (assessments.length === 0) return (
    <div className="flex flex-col items-center justify-center py-24 text-center gap-4">
      <div className="w-20 h-20 rounded-3xl bg-secondary flex items-center justify-center">
        <ClipboardList className="w-9 h-9 text-muted-foreground/40" />
      </div>
      <div>
        <p className="font-bold text-lg">No tests assigned yet</p>
        <p className="text-muted-foreground text-sm mt-1">When a recruiter assigns you a test, it will appear here.</p>
      </div>
    </div>
  );

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {assessments.map((item) => {
        const cfg = statusConfig[item.status] || statusConfig.assigned;
        return (
          <div
            key={item.id}
            className="group p-6 rounded-2xl bg-card border border-border/50 hover:border-purple-500/30 hover:shadow-lg hover:shadow-purple-500/5 transition-all duration-200 flex flex-col gap-4"
          >
            <div className="flex-1 min-w-0">
              <p className="font-bold text-sm">{item.title}</p>
              {item.description && (
                <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{item.description}</p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="outline" className="gap-1.5 text-[10px] font-bold">
                <Clock className="w-3 h-3" />
                {item.duration_minutes} min
              </Badge>
              <Badge variant="outline" className="gap-1.5 text-[10px] font-bold">
                <ClipboardList className="w-3 h-3" />
                {(item.questions || []).length} question{(item.questions || []).length !== 1 ? "s" : ""}
              </Badge>
            </div>

            <div className={`flex items-center gap-2 px-3 py-2 rounded-xl border ${cfg.badge}`}>
              <span className={`w-2 h-2 rounded-full shrink-0 ${cfg.dot}`} />
              <span className="text-[11px] font-bold">{cfg.label}</span>
            </div>

            {item.status === "reviewed" && item.score != null && (
              <div className="flex items-center gap-2 text-emerald-600">
                <Star className="w-4 h-4 fill-emerald-500 text-emerald-500" />
                <span className="text-sm font-black">Score: {item.score}</span>
              </div>
            )}
            {item.status === "reviewed" && item.feedback && (
              <p className="text-xs text-muted-foreground italic line-clamp-2">{item.feedback}</p>
            )}

            {cfg.cta && (item.questions || []).length > 0 ? (
              <Button
                className="w-full rounded-xl bg-purple-500 hover:bg-purple-600 font-black gap-2"
                onClick={() => navigate(`/assessment/${item.id}`)}
              >
                <RotateCcw className="w-4 h-4" />
                Start Test
              </Button>
            ) : cfg.cta ? (
              <Button variant="outline" className="w-full rounded-xl font-bold text-muted-foreground" disabled>
                Questions not ready yet
              </Button>
            ) : (
              <Button
                variant="outline"
                className="w-full rounded-xl font-bold border-dashed"
                onClick={() => navigate(`/assessment/${item.id}`)}
              >
                <CheckCircle2 className="w-4 h-4 mr-2 text-emerald-500" />
                View Submission
              </Button>
            )}
          </div>
        );
      })}
    </div>
  );
}

// Default export kept for backwards compat but shouldn't be used as a standalone route
export default MyAssessmentsContent;
