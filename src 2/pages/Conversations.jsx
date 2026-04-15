import { useState, useEffect } from "react";
import { DashboardLayout } from "@/layouts/DashboardLayout";
import { api } from "@/lib/api";
import { useUser } from "@/contexts/UserContext";
import { 
  MessageSquare, 
  Search, 
  Loader2, 
  User, 
  Clock, 
  Briefcase,
  ChevronRight,
  Zap
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { CandidateChat } from "@/components/dashboard/CandidateChat";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

export default function Conversations() {
  const { user } = useUser();
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedConv, setSelectedConv] = useState(null);

  useEffect(() => {
    fetchConversations();
  }, []);

  const fetchConversations = async () => {
    try {
      const data = await api.listConversations();
      setConversations(data || []);
    } catch (err) {
      console.error("Failed to load conversations", err);
    } finally {
      setLoading(false);
    }
  };

  const filteredConversations = conversations.filter(conv => {
    const searchStr = searchQuery.toLowerCase();
    return (
      conv.job_title?.toLowerCase().includes(searchStr) ||
      conv.candidate_name?.toLowerCase().includes(searchStr) ||
      conv.application_id.toLowerCase().includes(searchStr)
    );
  });

  return (
    <DashboardLayout>
      <div className="flex flex-col h-[calc(100vh-180px)]">
        <div className="mb-8">
            <h1 className="text-4xl font-black font-display tracking-tight text-foreground flex items-center gap-4">
                Transmissions <div className="w-3 h-3 rounded-full bg-primary animate-pulse" />
            </h1>
            <p className="text-sm text-muted-foreground mt-3 font-medium max-w-xl opacity-70">
                Secure binary links for recruitment intelligence and candidate engagement.
            </p>
        </div>

        <div className="flex-1 flex gap-8 min-h-0">
          {/* Conversation List */}
          <div className="w-96 flex flex-col gap-6">
            <div className="relative group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
              <Input
                placeholder="Search encrypted channels..."
                className="h-12 pl-12 rounded-2xl bg-secondary/20 border-border/50 focus:bg-background"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <div className="flex-1 overflow-y-auto space-y-3 pr-2 custom-scrollbar">
              {loading ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="w-6 h-6 animate-spin text-primary opacity-20" />
                </div>
              ) : filteredConversations.length === 0 ? (
                <div className="text-center py-12 px-6 rounded-3xl border border-dashed border-border/60 opacity-40">
                  <MessageSquare className="w-10 h-10 mx-auto mb-4" />
                  <p className="text-[10px] font-black uppercase tracking-widest leading-relaxed">
                    Zero Active Transmissions Found
                  </p>
                </div>
              ) : (
                filteredConversations.map((conv) => (
                  <button
                    key={conv.id}
                    onClick={() => setSelectedConv(conv)}
                    className={cn(
                      "w-full p-4 rounded-2xl border transition-all text-left flex items-start gap-4 group",
                      selectedConv?.id === conv.id
                        ? "bg-primary/10 border-primary/20 shadow-lg shadow-primary/5"
                        : "bg-card/40 border-border/50 hover:bg-secondary/40"
                    )}
                  >
                    <div className="w-10 h-10 rounded-xl bg-secondary/80 flex items-center justify-center border border-border/50 group-hover:scale-105 transition-transform">
                      <User className="w-5 h-5 text-muted-foreground/60" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-black uppercase tracking-tight text-foreground truncate">
                          {user?.role === 'hr' ? conv.candidate_name : conv.job_title}
                        </span>
                        <span className="text-[8px] font-black text-muted-foreground/40 uppercase">
                          {format(new Date(conv.last_message_at), "HH:mm")}
                        </span>
                      </div>
                      <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest truncate flex items-center gap-2">
                        {conv.last_message || `Application #${conv.application_id.slice(-6).toUpperCase()}`}
                      </p>
                    </div>
                    <ChevronRight className={cn(
                      "w-4 h-4 mt-1 transition-all",
                      selectedConv?.id === conv.id ? "text-primary translate-x-1" : "text-muted-foreground/20"
                    )} />
                  </button>
                ))
              )}
            </div>
          </div>

          {/* Chat Pane */}
          <div className="flex-1 bg-card/40 backdrop-blur-md rounded-[2.5rem] border border-border/50 overflow-hidden relative shadow-2xl">
            {selectedConv ? (
                <div className="absolute inset-0 flex flex-col">
                     <div className="px-8 py-5 border-b border-border/10 flex items-center justify-between bg-primary/[0.02]">
                        <div className="flex items-center gap-4">
                            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/20 shadow-inner">
                                <User className="w-5 h-5 text-primary" />
                            </div>
                            <div>
                                <h3 className="text-sm font-black uppercase tracking-widest leading-none mb-1 text-primary/80">
                                    {user?.role === 'hr' ? selectedConv.candidate_name : selectedConv.job_title}
                                </h3>
                                <p className="text-[10px] font-bold text-muted-foreground/40 uppercase tracking-tighter">
                                    {user?.role === 'hr' ? selectedConv.job_title : 'Direct Messaging'} • Secure Connection
                                </p>
                            </div>
                        </div>
                        <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
                            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                            <span className="text-[9px] font-black uppercase tracking-widest font-mono">Active Connection</span>
                        </div>
                     </div>
                     <CandidateChat 
                        applicationId={selectedConv.application_id} 
                        currentUser={user}
                        isFloating={false}
                     />
                </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center p-12 space-y-6 opacity-30">
                <div className="w-20 h-20 rounded-[2rem] bg-secondary/50 flex items-center justify-center border border-border shadow-inner">
                   <Zap className="w-10 h-10" />
                </div>
                <div>
                    <h3 className="text-xl font-black uppercase tracking-widest mb-2">Message Center</h3>
                    <p className="text-xs font-medium uppercase tracking-[2px] max-w-xs leading-loose">
                        Select a conversation from the left to start messaging.
                    </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
