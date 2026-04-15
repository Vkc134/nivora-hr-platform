import { useState, useEffect } from "react";
import { api } from "@/lib/api";
import { useUser } from "@/contexts/UserContext";
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle, 
  CardDescription 
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogFooter,
  DialogTrigger
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  Building2, 
  Users2, 
  UserPlus, 
  Mail, 
  Shield, 
  Plus, 
  Loader2 
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export function CompanyTeamPanel() {
  const { user, refreshUser } = useUser();
  const [team, setTeam] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creatingCompany, setCreatingCompany] = useState(false);
  const [invitingHR, setInvitingHR] = useState(false);
  const [companyName, setCompanyName] = useState("");
  const [inviteEmail, setInviteEmail] = useState("");
  const [pendingInvites, setPendingInvites] = useState([]);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isInviteDialogOpen, setIsInviteDialogOpen] = useState(false);

  const companyId = user?.company_id;

  useEffect(() => {
    fetchPendingInvites();
    if (companyId) {
      fetchTeam();
    }
  }, [companyId]);

  const fetchPendingInvites = async () => {
    try {
      const data = await api.listMyPendingInvites();
      setPendingInvites(data);
    } catch (error) {
       console.error("Failed to fetch invites:", error);
    }
  };

  const handleRespondToInvite = async (inviteId, action) => {
    try {
      setLoading(true);
      await api.respondToInvite(inviteId, action);
      toast.success(`Invitation ${action === "accept" ? "accepted" : "declined"}!`);
      fetchPendingInvites();
      await refreshUser();
    } catch (error) {
      toast.error(error.message || "Action failed");
    } finally {
      setLoading(false);
    }
  };

  const fetchTeam = async () => {
    try {
      setLoading(true);
      const data = await api.getCompanyTeam(companyId);
      setTeam(data);
    } catch (error) {
      console.error("Failed to fetch team:", error);
      toast.error("Failed to load team members");
    } finally {
      setLoading(false);
    }
  };

  const handleCreateCompany = async (e) => {
    e.preventDefault();
    if (!companyName.trim()) return;

    try {
      setCreatingCompany(true);
      await api.createCompany({ name: companyName });
      toast.success("Company created successfully!");
      setIsCreateDialogOpen(false);
      await refreshUser();
    } catch (error) {
      console.error("Failed to create company:", error);
      toast.error(error.message || "Failed to create company");
    } finally {
      setCreatingCompany(false);
    }
  };

  const handleInviteHR = async (e) => {
    e.preventDefault();
    if (!inviteEmail.trim()) return;

    try {
      setInvitingHR(true);
      await api.inviteHRToCompany(companyId, inviteEmail);
      toast.success("HR invitation sent!");
      setIsInviteDialogOpen(false);
      setInviteEmail("");
      fetchTeam();
    } catch (error) {
      console.error("Failed to invite HR:", error);
      toast.error(error.message || "Failed to send invitation");
    } finally {
      setInvitingHR(false);
    }
  };

  // State A: No Company Linked
  if (!companyId) {
    return (
      <Card className="rounded-[2rem] border-border/50 bg-card/40 backdrop-blur-xl p-12 text-center flex flex-col items-center justify-center">
        <div className="w-20 h-20 rounded-3xl bg-primary/10 flex items-center justify-center mb-6">
          <Building2 className="w-10 h-10 text-primary" />
        </div>
        <CardTitle className="text-3xl font-black uppercase tracking-widest mb-4">No Company Linked</CardTitle>
        <CardDescription className="text-muted-foreground text-lg max-w-md mb-8">
          You need to link your account to a company to manage your recruitment team.
        </CardDescription>

        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button className="h-14 px-8 rounded-2xl font-black uppercase tracking-widest gap-3 shadow-xl shadow-primary/20 transition-all hover:scale-105 active:scale-95">
              <Plus className="w-5 h-5" />
              Create Company
            </Button>
          </DialogTrigger>
          <DialogContent className="rounded-[2rem] border-border/50 bg-card/95 backdrop-blur-2xl p-8 max-w-md">
            <DialogHeader>
              <DialogTitle className="text-2xl font-black uppercase tracking-widest">Create Your Company</DialogTitle>
              <CardDescription className="font-medium">
                Enter your company's official name to get started.
              </CardDescription>
            </DialogHeader>
            <form onSubmit={handleCreateCompany} className="space-y-6 mt-4">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Company Name</label>
                <Input 
                  placeholder="e.g. Acme Corporation"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  className="h-14 bg-secondary/30 border-border/50 rounded-2xl px-6 font-bold"
                  required
                />
              </div>
              <DialogFooter>
                <Button 
                  type="submit" 
                  disabled={creatingCompany || !companyName.trim()}
                  className="w-full h-14 rounded-2xl font-black uppercase tracking-[2px] text-xs shadow-xl"
                >
                  {creatingCompany ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    "Confirm & Create"
                  )}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </Card>
    );
  }

  // State B: Company Team View
  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* PENDING INVITATIONS SECTION */}
      {pendingInvites.length > 0 && (
        <Card className="rounded-[2rem] border-primary/20 bg-primary/5 p-8 mb-12">
           <div className="flex items-center gap-4 mb-6">
             <div className="w-10 h-10 rounded-2xl bg-primary/20 flex items-center justify-center">
                <UserPlus className="w-5 h-5 text-primary" />
             </div>
             <div>
               <h4 className="text-lg font-black uppercase tracking-widest">Invitations for You</h4>
               <p className="text-xs text-muted-foreground font-medium">You have been invited to join the following companies.</p>
             </div>
           </div>
           <div className="space-y-4">
             {pendingInvites.map((invite, idx) => (
               <div key={invite.invite_id || `invite-${idx}`} className="flex items-center justify-between p-4 rounded-2xl bg-card border border-border/50">
                 <div className="flex items-center gap-4">
                    <Building2 className="w-5 h-5 text-muted-foreground" />
                    <div>
                      <p className="font-bold text-sm tracking-tight">{invite.company_name}</p>
                      <p className="text-[10px] uppercase font-black tracking-widest opacity-40">Role: {invite.role}</p>
                    </div>
                 </div>
                 <div className="flex gap-2">
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={() => handleRespondToInvite(invite.invite_id, "reject")}
                      className="rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-destructive/10 hover:text-destructive"
                    >
                      Decline
                    </Button>
                    <Button 
                      size="sm" 
                      onClick={() => handleRespondToInvite(invite.invite_id, "accept")}
                      className="rounded-xl px-6 text-[10px] font-black uppercase tracking-widest shadow-lg shadow-primary/20"
                    >
                      Accept & Join
                    </Button>
                 </div>
               </div>
             ))}
           </div>
        </Card>
      )}

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h3 className="text-2xl font-black uppercase tracking-tight text-foreground flex items-center gap-3">
            <Users2 className="w-6 h-6 text-primary" />
            Company Team
          </h3>
          <p className="text-sm text-muted-foreground mt-1 font-medium opacity-70">
            Collaborate with your team members and manage recruiter access.
          </p>
        </div>

        <Dialog open={isInviteDialogOpen} onOpenChange={setIsInviteDialogOpen}>
          <DialogTrigger asChild>
            <Button className="h-12 px-6 rounded-2xl font-black uppercase tracking-widest text-[10px] gap-2 shadow-xl shadow-primary/10">
              <UserPlus className="w-4 h-4" />
              Invite HR
            </Button>
          </DialogTrigger>
          <DialogContent className="rounded-[2rem] border-border/50 bg-card/95 backdrop-blur-2xl p-8 max-w-md">
            <DialogHeader>
              <DialogTitle className="text-2xl font-black uppercase tracking-widest">Invite HR Member</DialogTitle>
              <CardDescription>
                Provide the Email address of the person you want to invite to your company.
              </CardDescription>
            </DialogHeader>
            <form onSubmit={handleInviteHR} className="space-y-6 mt-4">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Work Email</label>
                <Input 
                   type="email"
                  placeholder="e.g. colleague@company.com"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  className="h-14 bg-secondary/30 border-border/50 rounded-2xl px-6 font-bold"
                  required
                />
              </div>
              <DialogFooter>
                <Button 
                  type="submit" 
                  disabled={invitingHR || !inviteEmail.trim()}
                  className="w-full h-14 rounded-2xl font-black uppercase tracking-[2px] text-xs shadow-xl"
                >
                  {invitingHR ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    "Send Invitation"
                  )}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          Array(3).fill(0).map((_, i) => (
            <Card key={`skeleton-${i}`} className="rounded-[2rem] border-border/50 bg-card/40 overflow-hidden">
              <CardContent className="p-8 space-y-4">
                <div className="flex items-center gap-4">
                  <Skeleton className="h-12 w-12 rounded-full" />
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-3 w-24" />
                  </div>
                </div>
                <Skeleton className="h-4 w-full mt-4" />
                <Skeleton className="h-4 w-2/3" />
              </CardContent>
            </Card>
          ))
        ) : team.length === 0 ? (
          <Card className="col-span-full rounded-[2rem] border-border/50 bg-card/40 p-12 text-center flex flex-col items-center justify-center">
            <Users2 className="w-12 h-12 text-muted-foreground/30 mb-4" />
            <p className="text-muted-foreground font-bold italic opacity-50 uppercase tracking-widest text-xs">Team list is empty</p>
          </Card>
        ) : (
          team.map((member, idx) => (
            <Card 
              key={member.id || `member-${idx}`} 
              className="rounded-[2rem] border-border/50 bg-card/40 hover:bg-card/60 transition-all duration-300 group shadow-lg hover:shadow-primary/5"
            >
              <CardContent className="p-8">
                <div className="flex items-start justify-between mb-6">
                  <Avatar className="h-14 w-14 rounded-2xl border-2 border-primary/20 p-0.5">
                    <AvatarImage src={member.avatar_url} />
                    <AvatarFallback className="bg-primary/10 text-primary font-black text-xl rounded-2xl">
                      {member.full_name?.split(" ").map(n => n[0]).join("").toUpperCase() || "HR"}
                    </AvatarFallback>
                  </Avatar>
                  <Badge 
                    variant="secondary" 
                    className={cn(
                      "rounded-xl px-3 py-1 text-[10px] font-black uppercase tracking-widest",
                      member.status === "pending" ? "bg-amber-500/10 text-amber-500" : (member.company_role === "manager" ? "bg-amber-500/10 text-amber-500" : "bg-primary/10 text-primary")
                    )}
                  >
                    {member.status === "pending" ? "INVITED" : (member.company_role || "Recruiter")}
                  </Badge>
                </div>

                <div className="space-y-1">
                  <h4 className="text-lg font-black tracking-tight text-foreground truncate">{member.full_name}</h4>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Mail className="w-3.5 h-3.5 opacity-50" />
                    <span className="text-xs font-medium truncate">{member.email}</span>
                  </div>
                </div>

                <div className="mt-8 pt-6 border-t border-border/30 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className={cn("w-2 h-2 rounded-full", member.is_approved ? "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" : "bg-amber-500")} />
                    <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground opacity-60">
                      {member.is_approved ? "Active Member" : "Pending Approval"}
                    </span>
                  </div>
                  <Shield className="w-3.5 h-3.5 text-muted-foreground opacity-30" />
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
