import { useState, useEffect } from "react";

import { format } from "date-fns";
import { 
  Calendar, 
  Clock, 
  Video, 
  ExternalLink, 
  CheckCircle2, 
  XCircle, 
  AlertCircle,
  Loader2,
  RefreshCw,
  MessageSquare
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { cn } from "@/lib/utils";

export function InterviewDetailsCard({ interview, onBooked }) {
  const [booking, setBooking] = useState(false);
  const [rescheduling, setRescheduling] = useState(false);
  const [showRescheduleForm, setShowRescheduleForm] = useState(false);
  const [rescheduleData, setRescheduleData] = useState({
    date: "",
    time: "",
    reason: "",
    meetingLink: ""
  });

  // Sync internal state with interview prop
  useEffect(() => {
    if (interview?.start_time) {
      setRescheduleData(prev => ({
        ...prev,
        date: format(new Date(interview.start_time), "yyyy-MM-dd"),
        time: format(new Date(interview.start_time), "HH:mm"),
        meetingLink: interview.meeting_link || ""
      }));
    }
  }, [interview?.id]);


  if (!interview) return null;

  const startTime = new Date(interview.start_time);
  const endTime = new Date(interview.end_time);
  const durationMins = Math.round((endTime - startTime) / (1000 * 60));

  const statusConfig = {
    available: {
      color: "text-blue-500",
      bg: "bg-blue-500/10",
      border: "border-blue-500/20",
      icon: <Clock className="w-5 h-5 text-blue-500" />,
      label: "Available Slot"
    },
    scheduled: {
      color: "text-amber-500",
      bg: "bg-amber-500/10",
      border: "border-amber-500/20",
      icon: <Video className="w-5 h-5 text-amber-500" />,
      label: "Interview Scheduled"
    },
    completed: {
      color: "text-emerald-500",
      bg: "bg-emerald-500/10",
      border: "border-emerald-500/20",
      icon: <CheckCircle2 className="w-5 h-5 text-emerald-500" />,
      label: "Interview Completed"
    },
    cancelled: {
      color: "text-rose-500",
      bg: "bg-rose-500/10",
      border: "border-rose-500/20",
      icon: <XCircle className="w-5 h-5 text-rose-500" />,
      label: "Cancelled"
    },
  };

  const config = statusConfig[interview.status] || statusConfig.available;

  const handleBook = async () => {
    if (interview.status !== "available") {
      toast.error("This slot is no longer available.");
      return;
    }
    setBooking(true);
    try {
      await api.bookInterviewSlot(interview.id);
      if (onBooked) onBooked();
    } catch (err) {

      console.error("Booking failed:", err);
      toast.error(err.message || "Failed to book slot");
    } finally {
      setBooking(false);
    }
  };

  const handleRescheduleSubmit = async (e) => {
    e.preventDefault();
    setRescheduling(true);
    try {
      const startDateTime = new Date(`${rescheduleData.date}T${rescheduleData.time}`);
      const durationMs = endTime - startTime;
      const endDateTime = new Date(startDateTime.getTime() + durationMs);

      await api.rescheduleInterviewSlot(interview.id, {
        new_start_time: startDateTime.toISOString(),
        new_end_time: endDateTime.toISOString(),
        reason: rescheduleData.reason || null,
        meeting_link: rescheduleData.meetingLink || null
      });

      toast.success("Reschedule request sent. The other party has been notified.");
      setShowRescheduleForm(false);
      if (onBooked) onBooked();
    } catch (err) {
      console.error("Reschedule failed:", err);
      toast.error(err.message || "Failed to request reschedule");
    } finally {
      setRescheduling(false);
    }
  };

  return (
    <div className={cn(
      "relative group p-8 rounded-[2.5rem] border backdrop-blur-3xl transition-all duration-500 overflow-hidden",
      interview.status === "available"
        ? "border-blue-500/20 bg-blue-500/[0.03] hover:bg-blue-500/[0.06] shadow-2xl shadow-blue-500/5"
        : "border-amber-500/10 bg-[#0F1117] hover:bg-amber-500/[0.03] shadow-2xl shadow-amber-500/5"
    )}>
      {/* Decorative Aura */}
      <div className={cn(
        "absolute -top-24 -right-24 w-48 h-48 rounded-full blur-[80px] opacity-20 pointer-events-none transition-transform duration-1000 group-hover:scale-150",
        interview.status === "available" ? "bg-blue-500" : "bg-amber-500"
      )} />

      <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-center gap-5">
          <div className={cn(
            "w-14 h-14 rounded-2xl flex items-center justify-center border shadow-xl transition-transform duration-500 group-hover:scale-105",
            config.bg, config.border
          )}>
            {config.icon}
          </div>

          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-3">
              <h3 className="text-xl font-bold tracking-tight text-white/95">
                {format(startTime, "h:mm a")}
              </h3>
              <Badge variant="outline" className={cn(
                "rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider border-0",
                config.bg, config.color
              )}>
                {config.label}
              </Badge>
              {interview.reschedule_requested && (
                <Badge variant="outline" className="rounded-md px-2 py-0.5 text-[10px] font-black uppercase tracking-widest bg-amber-500/10 text-amber-500 border-amber-500/20 flex items-center gap-1">
                  <RefreshCw className="w-2.5 h-2.5" />
                  Rescheduled
                </Badge>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-medium text-muted-foreground opacity-80">
              <div className="flex items-center gap-1.5">
                <Calendar className="w-4 h-4" />
                {format(startTime, "EEEE, MMMM dd")}
              </div>
              <div className="hidden sm:block w-1 h-1 rounded-full bg-border" />
              <div className="flex items-center gap-1.5">
                <Clock className="w-4 h-4" />
                {durationMins} Mins
              </div>
            </div>
          </div>
        </div>

        <div className="w-full md:w-auto min-w-[220px] shrink-0">
          {interview.status === "available" && (
            <Button
              onClick={handleBook}
              disabled={booking}
              className="w-full h-12 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-xl shadow-blue-600/20 gap-2 transition-all active:scale-95 group/btn"
            >
              {booking ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  <Calendar className="w-4 h-4 transition-transform group-hover/btn:scale-110" />
                  Confirm Timeslot
                </>
              )}
            </Button>
          )}

          {interview.status === "scheduled" && (
            <div className="flex flex-col sm:flex-row w-full gap-3">
              {interview.meeting_link ? (
                <a
                  href={interview.meeting_link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 flex items-center justify-center h-12 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-sm shadow-xl shadow-amber-500/20 gap-2 transition-all active:scale-95 px-6"
                >
                  <Video className="w-4 h-4" />
                  Join Meeting
                </a>
              ) : (
                <div className="flex-1 flex items-center justify-center gap-2 px-6 h-12 rounded-xl bg-amber-500/5 border border-amber-500/10 text-amber-500/80 text-sm font-medium">
                  <AlertCircle className="w-4 h-4" />
                  Pending Link
                </div>
              )}

              <Button
                onClick={() => setShowRescheduleForm(!showRescheduleForm)}
                className="flex-[0.5] flex items-center justify-center h-12 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-500 border border-amber-500/20 font-bold text-xs uppercase tracking-wider gap-2 px-4 shadow-lg shadow-amber-500/5 transition-all"
              >
                <RefreshCw className={cn("w-4 h-4 transition-transform duration-300", showRescheduleForm && "rotate-180")} />
                Reschedule
              </Button>
            </div>
          )}

          {interview.status === "completed" && (
            <div className="px-6 h-12 rounded-xl bg-emerald-500/5 border border-emerald-500/10 flex items-center justify-center gap-2 w-full">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span className="text-sm font-bold text-emerald-500/80">Completed</span>
            </div>
          )}
        </div>
      </div>

      {/* Reschedule Form — expands inline */}
      {showRescheduleForm && (
        <div className="relative z-10 mt-8 pt-8 border-t border-white/5 animate-in slide-in-from-top-4 duration-300">
          <form onSubmit={handleRescheduleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">
                  Proposed New Date
                </label>
                <Input
                  type="date"
                  value={rescheduleData.date}
                  onChange={(e) => setRescheduleData({ ...rescheduleData, date: e.target.value })}
                  className="h-12 bg-white/5 border-white/10 rounded-xl font-bold"
                  required
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">
                  Proposed New Time
                </label>
                <Input
                  type="time"
                  value={rescheduleData.time}
                  onChange={(e) => setRescheduleData({ ...rescheduleData, time: e.target.value })}
                  className="h-12 bg-white/5 border-white/10 rounded-xl font-bold"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">
                Reason (optional)
              </label>
              <Textarea
                placeholder="Briefly explain why you need to reschedule..."
                value={rescheduleData.reason}
                onChange={(e) => setRescheduleData({ ...rescheduleData, reason: e.target.value })}
                className="bg-white/5 border-white/10 rounded-xl min-h-[90px] resize-none"
              />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">
                New Meeting Link (optional)
              </label>
              <Input
                placeholder="https://zoom.us/..."
                value={rescheduleData.meetingLink}
                onChange={(e) => setRescheduleData({ ...rescheduleData, meetingLink: e.target.value })}
                className="h-12 bg-white/5 border-white/10 rounded-xl"
              />
            </div>

            <div className="flex items-center gap-4 pt-2">
              <Button
                type="button"
                variant="ghost"
                onClick={() => setShowRescheduleForm(false)}
                className="flex-1 h-12 rounded-xl text-xs font-black uppercase tracking-widest text-muted-foreground hover:bg-white/5"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={rescheduling}
                className="flex-[2] h-12 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-black text-xs uppercase tracking-widest gap-2 shadow-xl shadow-amber-500/20"
              >
                {rescheduling ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <RefreshCw className="w-4 h-4" />
                )}
                Confirm Reschedule
              </Button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}