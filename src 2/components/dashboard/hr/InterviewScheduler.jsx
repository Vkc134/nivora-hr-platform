import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { format } from "date-fns";
import {
  Calendar,
  Clock,
  Link as LinkIcon,
  Video,
  Zap,
  Loader2,
  RefreshCw
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";
import { cn } from "@/lib/utils";

const interviewSchema = z.object({
  date: z.string().min(1, "Date is required"),
  time: z.string().min(1, "Time is required"),
  duration: z.coerce.number().min(15).max(180),
  meetingLink: z.string().url("Must be a valid URL").optional().or(z.literal("")),
});

export function InterviewScheduler({
  applicationId,
  onSuccess,
  open: propOpen,
  onOpenChange: propOnOpenChange,
  mode = "schedule",
  existingSlotId = null,
  originalTime = null
}) {
  const [internalOpen, setInternalOpen] = useState(false);

  const open = propOpen !== undefined ? propOpen : internalOpen;
  const setOpen = propOnOpenChange !== undefined ? propOnOpenChange : setInternalOpen;

  const [submitting, setSubmitting] = useState(false);
  const { toast } = useToast();

  const form = useForm({
    resolver: zodResolver(interviewSchema),
    defaultValues: {
      date: "",
      time: "",
      duration: 60,
      meetingLink: "",
    },
  });

  const isReschedule = mode === "reschedule";

  const onSubmit = async (data) => {
    setSubmitting(true);
    try {
      const startDateTime = new Date(`${data.date}T${data.time}`);
      const endDateTime = new Date(startDateTime.getTime() + data.duration * 60000);

      if (isReschedule) {
        await api.rescheduleInterviewSlot(existingSlotId, {
          new_start_time: startDateTime.toISOString(),
          new_end_time: endDateTime.toISOString(),
          meeting_link: data.meetingLink || null,
          reason: "Rescheduled by recruiter"
        });
      } else {
        await api.createInterviewSlot({
          application_id: applicationId,
          start_time: startDateTime.toISOString(),
          end_time: endDateTime.toISOString(),
          meeting_link: data.meetingLink || null,
        });
      }

      toast({
        title: isReschedule ? "Interview Rescheduled" : "Interview Scheduled",
        description: "The other party has been notified.",
      });

      setOpen(false);
      if (onSuccess) onSuccess();
    } catch (err) {
      toast({
        title: isReschedule ? "Reschedule Failed" : "Scheduling Failed",
        description: err.message,
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {propOpen === undefined && (
        <DialogTrigger asChild>
          <Button className={cn(
            "h-10 px-4 rounded-xl gap-2 font-bold text-xs uppercase tracking-wider transition-all border",
            isReschedule
              ? "bg-amber-500/10 hover:bg-amber-500/20 text-amber-500 border-amber-500/20"
              : "bg-amber-500/10 hover:bg-amber-500/20 text-amber-500 border-amber-500/20"
          )}>
            {isReschedule ? <RefreshCw className="w-4 h-4" /> : <Calendar className="w-4 h-4" />}
            {isReschedule ? "Reschedule" : "Schedule Interview"}
          </Button>
        </DialogTrigger>
      )}

      <DialogContent className="max-w-md p-0 rounded-[2rem] border-border/50 bg-card/95 backdrop-blur-3xl shadow-3xl overflow-hidden focus:outline-none">
        <div className="p-8 pb-6 border-b border-border/10 bg-gradient-to-br from-amber-500/[0.05] to-transparent">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/10 flex items-center justify-center border border-amber-500/20">
              {isReschedule ? <RefreshCw className="w-6 h-6 text-amber-500" /> : <Video className="w-6 h-6 text-amber-500" />}
            </div>
            <div>
              <DialogTitle className="text-xl font-black uppercase tracking-widest">
                {isReschedule ? "Reschedule Interview" : "Schedule Interview"}
              </DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground font-medium mt-1 uppercase tracking-wider">
                {isReschedule
                  ? "Propose a new timeslot. The candidate will be notified."
                  : "Create an interview slot for the candidate to confirm."}
              </DialogDescription>
            </div>
          </div>
        </div>

        {/* Original time info box — reschedule mode only */}
        {isReschedule && originalTime && (
          <div className="mx-8 mt-6 p-4 rounded-xl bg-amber-500/5 border border-amber-500/10 flex items-center gap-3">
            <Clock className="w-4 h-4 text-amber-500 flex-shrink-0" />
            <div className="text-[10px] font-bold text-amber-600/80 uppercase tracking-widest">
              Original: {format(new Date(originalTime), "MMM dd, yyyy @ h:mm a")}
            </div>
          </div>
        )}

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="p-8 space-y-6">
            <div className="grid gap-6">
              {/* Date */}
              <FormField
                control={form.control}
                name="date"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/80">
                      {isReschedule ? "New Date" : "Date"}
                    </FormLabel>
                    <FormControl>
                      <div className="relative group">
                        <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/40 group-focus-within:text-amber-500 transition-colors" />
                        <Input
                          type="date"
                          className="h-12 pl-12 rounded-xl border-border/50 bg-secondary/20 focus:bg-background font-bold"
                          {...field}
                        />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-2 gap-4">
                {/* Time */}
                <FormField
                  control={form.control}
                  name="time"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/80">
                        Start Time
                      </FormLabel>
                      <FormControl>
                        <div className="relative group">
                          <Clock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/40 group-focus-within:text-amber-500 transition-colors" />
                          <Input
                            type="time"
                            className="h-12 pl-12 rounded-xl border-border/50 bg-secondary/20 focus:bg-background font-bold text-center"
                            {...field}
                          />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Duration */}
                <FormField
                  control={form.control}
                  name="duration"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/80">
                        Duration (Min)
                      </FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          className="h-12 rounded-xl border-border/50 bg-secondary/20 font-bold text-center"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Meeting Link */}
              <FormField
                control={form.control}
                name="meetingLink"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/80">
                      Meeting Link
                    </FormLabel>
                    <FormControl>
                      <div className="relative group">
                        <LinkIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/40 group-focus-within:text-amber-500 transition-colors" />
                        <Input
                          placeholder="https://zoom.us/j/..."
                          className="h-12 pl-12 rounded-xl border-border/50 bg-secondary/20 focus:bg-background font-medium"
                          {...field}
                        />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="flex gap-4 pt-4">
              <Button
                type="button"
                variant="ghost"
                onClick={() => setOpen(false)}
                className="flex-1 h-12 rounded-xl font-black text-[10px] uppercase tracking-widest text-muted-foreground hover:bg-secondary transition-all"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={submitting}
                className="flex-[2] h-12 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-black text-[10px] uppercase tracking-widest shadow-xl shadow-amber-500/20 flex items-center justify-center gap-2"
              >
                {submitting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : isReschedule ? (
                  <RefreshCw className="w-4 h-4" />
                ) : (
                  <Zap className="w-4 h-4" />
                )}
                {isReschedule ? "Confirm Reschedule" : "Confirm Schedule"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}