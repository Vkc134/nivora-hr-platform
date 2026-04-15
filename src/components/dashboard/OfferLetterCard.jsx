import { useState } from "react";
import { format } from "date-fns";
import { 
  Trophy, 
  Calendar, 
  DollarSign, 
  FileText, 
  Check, 
  X, 
  Loader2,
  PartyPopper,
  ShieldCheck
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";

export function OfferLetterCard({ offer, onUpdate }) {
  const [submitting, setSubmitting] = useState(false);
  const { toast } = useToast();

  if (!offer) return null;

  const handleResponse = async (status) => {
    setSubmitting(true);
    try {
      await api.respondToOffer(offer.id, status);
      
      if (status === "accepted") {
        toast({
          title: "Congratulations!",
          description: "You have accepted the offer letter. Welcome aboard!",
          // Using a custom toast style for celebration if possible, or just standard
        });
      } else {
        toast({
          title: "Offer Declined",
          description: "You have declined this offer.",
        });
      }
      
      if (onUpdate) onUpdate();
    } catch (err) {
      toast({
        title: "Response Failed",
        description: err.message,
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const statusColors = {
    pending: "bg-amber-500/10 text-amber-500 border-amber-500/20",
    accepted: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
    declined: "bg-rose-500/10 text-rose-500 border-rose-500/20",
    expired: "bg-muted text-muted-foreground border-border",
  };

  return (
    <div className="relative group p-8 rounded-[2.5rem] border border-border/50 bg-card/50 backdrop-blur-xl overflow-hidden shadow-2xl transition-all">
      {offer.status === "accepted" && (
        <div className="absolute top-0 right-0 p-8">
           <PartyPopper className="w-12 h-12 text-emerald-500/20 animate-bounce" />
        </div>
      )}

      <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/[0.02] to-transparent pointer-events-none" />
      
      <div className="relative z-10 space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <div className="w-16 h-16 rounded-[1.5rem] bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20 shadow-xl shadow-emerald-500/5">
              <Trophy className="w-8 h-8 text-emerald-500" />
            </div>
            <div>
              <div className="flex items-center gap-3">
                <h3 className="text-2xl font-black uppercase tracking-tight text-foreground">Offer Letter</h3>
                <Badge className={`rounded-lg px-2 py-0.5 text-[10px] font-black uppercase tracking-widest border ${statusColors[offer.status]}`}>
                  {offer.status}
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground font-medium mt-1 uppercase tracking-wider opacity-60">
                Offer of employment and compensation details
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 text-2xl font-black text-foreground">
            <span className="text-emerald-500/60 font-bold text-sm tracking-widest uppercase mr-2">{offer.currency}</span>
            {offer.salary}
            <span className="text-muted-foreground/40 font-bold text-xs tracking-tighter ml-1">/ YEAR</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 p-6 rounded-3xl bg-secondary/20 border border-border/50">
          <div className="flex items-center gap-4">
            <Calendar className="w-5 h-5 text-emerald-500/60" />
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">Join Date</p>
              <p className="text-sm font-bold">{format(new Date(offer.start_date), "MMMM dd, yyyy")}</p>
            </div>
          </div>
          <div className="flex items-center gap-4 border-l border-border/50 pl-6">
            <ShieldCheck className="w-5 h-5 text-emerald-500/60" />
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">Offer Expiry</p>
              <p className="text-sm font-bold text-rose-500">{format(new Date(offer.expiry_date), "MMMM dd, yyyy")}</p>
            </div>
          </div>
          <div className="flex items-center gap-4 border-l border-border/50 pl-6">
            <FileText className="w-5 h-5 text-emerald-500/60" />
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">Documents</p>
              <p className="text-sm font-bold underline decoration-emerald-500/30 cursor-pointer">Offer_Letter.pdf</p>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <h4 className="text-[11px] font-black uppercase tracking-[3px] text-muted-foreground/60">Terms & Conditions</h4>
          <div className="p-6 rounded-2xl bg-secondary/10 border border-border/30 text-sm font-medium leading-relaxed opacity-80 italic">
            "{offer.terms}"
          </div>
        </div>

        {offer.status === "pending" && (
          <div className="flex flex-col md:flex-row gap-4 pt-4">
            <Button
              onClick={() => handleResponse("declined")}
              disabled={submitting}
              variant="outline"
              className="flex-1 h-14 rounded-2xl border-rose-500/20 bg-rose-500/5 hover:bg-rose-500/10 text-rose-500 font-black text-xs uppercase tracking-[3px] transition-all"
            >
              Decline Offer
            </Button>
            <Button
              onClick={() => handleResponse("accepted")}
              disabled={submitting}
              className="flex-[2] h-14 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-black text-sm uppercase tracking-[3px] shadow-2xl shadow-emerald-500/30 gap-3 transition-all active:scale-95"
            >
              {submitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <Check className="w-5 h-5" />}
              Accept Offer
            </Button>
          </div>
        )}

        {offer.status === "accepted" && (
          <div className="p-6 rounded-2xl bg-emerald-500/5 border border-emerald-500/20 flex items-center justify-center gap-4">
             <div className="w-10 h-10 rounded-full bg-emerald-500/20 flex items-center justify-center">
                <Check className="w-6 h-6 text-emerald-500" />
             </div>
             <p className="text-emerald-500 font-black uppercase tracking-[2px] text-sm">Offer Accepted — Welcome Aboard!</p>
          </div>
        )}
      </div>
    </div>
  );
}
