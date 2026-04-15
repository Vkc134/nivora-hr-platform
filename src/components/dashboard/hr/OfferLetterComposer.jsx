import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { 
  FileText, 
  DollarSign, 
  Calendar, 
  Trophy, 
  Zap, 
  Loader2,
  ShieldCheck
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
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";

const offerSchema = z.object({
  salary: z.string().min(1, "Salary is required"),
  currency: z.string().default("INR"),
  startDate: z.string().min(1, "Start date is required"),
  expiryDate: z.string().min(1, "Expiry date is required"),
  terms: z.string().min(20, "Terms must be detailed (min 20 chars)"),
});

export function OfferLetterComposer({ applicationId, candidateId, onSuccess, open: propOpen, onOpenChange: propOnOpenChange }) {
  const [internalOpen, setInternalOpen] = useState(false);
  
  const open = propOpen !== undefined ? propOpen : internalOpen;
  const setOpen = propOnOpenChange !== undefined ? propOnOpenChange : setInternalOpen;

  const [submitting, setSubmitting] = useState(false);
  const { toast } = useToast();

  const form = useForm({
    resolver: zodResolver(offerSchema),
    defaultValues: {
      salary: "",
      currency: "INR",
      startDate: "",
      expiryDate: "",
      terms: "This is a formal offer of employment. Standard company policies apply regarding intellectual property and confidentiality.",
    },
  });

  const onSubmit = async (data) => {
    setSubmitting(true);
    try {
      const response = await api.createOfferLetter({
        application_id: applicationId,
        candidate_id: candidateId,
        salary: data.salary,
        currency: data.currency,
        start_date: new Date(data.startDate).toISOString(),
        expiry_date: new Date(data.expiryDate).toISOString(),
        terms: data.terms,
      });

      toast({
        title: "Offer Generated",
        description: "The offer letter has been sent to the candidate.",
      });

      setOpen(false);
      if (onSuccess) onSuccess(response);
    } catch (err) {
      toast({
        title: "Offer Failed",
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
          <Button className="h-10 px-4 rounded-xl gap-2 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-500 border border-emerald-500/20 font-bold text-xs uppercase tracking-wider transition-all">
            <Trophy className="w-4 h-4" />
            Send Offer
          </Button>
        </DialogTrigger>
      )}

      <DialogContent className="max-w-xl p-0 rounded-[2.5rem] border-border/50 bg-card/95 backdrop-blur-3xl shadow-3xl overflow-hidden focus:outline-none">
        <div className="p-8 pb-6 border-b border-border/10 bg-gradient-to-br from-emerald-500/[0.05] to-transparent">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20">
              <Trophy className="w-7 h-7 text-emerald-500" />
            </div>
            <div>
              <DialogTitle className="text-2xl font-black uppercase tracking-widest">
                Offer Letter
              </DialogTitle>
              <DialogDescription className="text-sm text-muted-foreground font-medium mt-1 uppercase tracking-wider opacity-70">
                Prepare and send a formal offer to this candidate.
              </DialogDescription>
            </div>
          </div>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="p-8 space-y-8">
            <div className="grid grid-cols-2 gap-6">
              <FormField
                control={form.control}
                name="salary"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-[10px] font-black uppercase tracking-[2px] text-muted-foreground/80">Annual Salary</FormLabel>
                    <FormControl>
                      <div className="relative group">
                        <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-500/40 group-focus-within:text-emerald-500 transition-colors" />
                        <Input
                          placeholder="8,00,000"
                          className="h-14 pl-12 rounded-2xl border-border/50 bg-secondary/20 focus:bg-background font-black tracking-tight"
                          {...field}
                        />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="currency"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-[10px] font-black uppercase tracking-[2px] text-muted-foreground/80">Denomination</FormLabel>
                    <FormControl>
                      <Input
                        className="h-14 rounded-2xl border-border/50 bg-secondary/20 font-black text-center"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-2 gap-6">
              <FormField
                control={form.control}
                name="startDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-[10px] font-black uppercase tracking-[2px] text-muted-foreground/80">Join Date</FormLabel>
                    <FormControl>
                      <div className="relative group">
                        <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/40 group-focus-within:text-emerald-500 transition-colors" />
                        <Input
                          type="date"
                          className="h-14 pl-12 rounded-2xl border-border/50 bg-secondary/20 focus:bg-background font-bold"
                          {...field}
                        />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="expiryDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-[10px] font-black uppercase tracking-[2px] text-muted-foreground/80">Offer Expiry</FormLabel>
                    <FormControl>
                      <div className="relative group">
                        <ShieldCheck className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/40 group-focus-within:text-emerald-500 transition-colors" />
                        <Input
                          type="date"
                          className="h-14 pl-12 rounded-2xl border-border/50 bg-secondary/20 focus:bg-background font-bold"
                          {...field}
                        />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="terms"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-[10px] font-black uppercase tracking-[2px] text-muted-foreground/80">Protocol Terms</FormLabel>
                  <FormControl>
                    <Textarea 
                      className="min-h-[120px] rounded-[1.5rem] border-border/50 bg-secondary/20 focus:bg-background p-4 font-medium"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex gap-6 pt-4">
              <Button
                type="button"
                variant="ghost"
                onClick={() => setOpen(false)}
                className="flex-1 h-14 rounded-2xl font-black text-[11px] uppercase tracking-[3px] text-muted-foreground hover:bg-secondary transition-all"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={submitting}
                className="flex-[2] h-14 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-black text-sm uppercase tracking-[3px] shadow-2xl shadow-emerald-500/20 flex items-center justify-center gap-3 transition-all active:scale-95"
              >
                {submitting ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <Zap className="w-5 h-5" />
                )}
                Send Offer Letter
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
