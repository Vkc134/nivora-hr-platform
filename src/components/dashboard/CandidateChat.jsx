import { useState, useEffect, useRef } from "react";
import { 
  MessageSquare, 
  Send, 
  X, 
  ChevronDown, 
  User, 
  Loader2, 
  Maximize2,
  Minimize2,
  Zap
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { api } from "@/lib/api";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

export function CandidateChat({ applicationId, currentUser, isFloating = true }) {
  const [isOpen, setIsOpen] = useState(!isFloating);
  const [isMinimized, setIsMinimized] = useState(false);
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState("");
  const [loading, setLoading] = useState(false);
  const [conversation, setConversation] = useState(null);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (isOpen && applicationId) {
      fetchConversation();
    }
  }, [isOpen, applicationId]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const fetchConversation = async () => {
    setLoading(true);
    try {
      const conv = await api.getConversationByApplication(applicationId);
      if (conv) {
        setConversation(conv);
        const msgs = await api.getConversationMessages(conv.id);
        setMessages(msgs);
      }
    } catch (err) {
      console.error("Failed to fetch conversation", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputText.trim() || loading) return;

    const text = inputText;
    setInputText("");

    try {
      if (!conversation) {
        // Create new conversation
        const newConv = await api.initializeConversation(applicationId, text);
        setConversation(newConv);
        await fetchConversation(); // Refresh to get messages
      } else {
        // Send to existing conversation
        await api.sendConversationMessage(conversation.id, text);
        // Optimistic update or refetch
        const newMsg = {
           id: Date.now(), // Temp ID
           sender_id: currentUser.id,
           message_text: text,
           timestamp: new Date().toISOString()
        };
        setMessages([...messages, newMsg]);
        // Actually refetch to be sure
        const msgs = await api.getConversationMessages(conversation.id);
        setMessages(msgs);
      }
    } catch (err) {
      console.error("Failed to send message", err);
    }
  };

  if (!isOpen && isFloating) {
    return (
      <Button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-8 right-8 w-16 h-16 rounded-3xl bg-primary hover:bg-primary/90 text-white shadow-3xl shadow-primary/40 flex items-center justify-center transition-all hover:scale-105 active:scale-95 z-50 group"
      >
        <MessageSquare className="w-8 h-8 transition-transform group-hover:rotate-12" />
        {/* Optional Notification Dot */}
      </Button>
    );
  }

  if (!isOpen && !isFloating) return null;

  return (
    <div className={cn(
      isFloating 
        ? "fixed bottom-8 right-8 w-96 max-h-[600px] flex flex-col bg-card/95 backdrop-blur-3xl border border-border/50 rounded-[2.5rem] shadow-4xl overflow-hidden z-50 transition-all duration-500 animate-in slide-in-from-bottom-10"
        : "flex-1 flex flex-col w-full h-full bg-transparent overflow-hidden",
      isFloating && isMinimized ? "h-20" : isFloating ? "h-[600px]" : "h-full"
    )}>
      {/* Header - Only visible when floating */}
      {isFloating && (
        <div className="p-6 bg-gradient-to-br from-primary/[0.05] to-transparent border-b border-border/10 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/20">
              <Zap className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h3 className="font-black text-[12px] uppercase tracking-widest text-white">Communication Channel</h3>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-[9px] font-black text-white/40 uppercase tracking-widest text-muted-foreground uppercase tracking-widest">Secure Link Active</span>
              </div>
            </div>
          </div>
          <div className="flex gap-2">
            <button onClick={() => setIsMinimized(!isMinimized)} className="p-2 rounded-lg hover:bg-secondary transition-colors text-muted-foreground">
              {isMinimized ? <Maximize2 className="w-4 h-4" /> : <Minimize2 className="w-4 h-4" />}
            </button>
            <button onClick={() => setIsOpen(false)} className="p-2 rounded-lg hover:bg-rose-500/10 hover:text-rose-500 transition-colors text-muted-foreground">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {(!isMinimized || !isFloating) && (
        <>
          {/* Message Area */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-4 custom-scrollbar">
            {loading && !messages.length ? (
              <div className="flex items-center justify-center h-full">
                <Loader2 className="w-8 h-8 animate-spin text-primary opacity-20" />
              </div>
            ) : messages.length === 0 ? (
               <div className="flex flex-col items-center justify-center h-full text-center p-8 space-y-4 opacity-40">
                  <MessageSquare className="w-12 h-12 text-white" />
                  <p className="text-[10px] font-black uppercase tracking-widest leading-relaxed text-white">
                    No active transmissions.<br/>Direct communication protocol is ready.
                  </p>
               </div>
            ) : (
              messages.map((msg) => {
                const isMe = msg.sender_id === currentUser?.id;
                return (
                  <div key={msg.id} className={cn(
                    "flex flex-col max-w-[80%]",
                    isMe ? "ml-auto items-end" : "mr-auto items-start"
                  )}>
                    <div className={cn(
                      "px-4 py-3 rounded-2xl text-sm font-medium",
                      isMe 
                        ? "bg-primary text-white rounded-br-none shadow-lg shadow-primary/20" 
                        : "bg-secondary/40 text-white rounded-bl-none border border-border/30"
                    )}>
                      {msg.message_text}
                    </div>
                    <span className="text-[8px] font-black uppercase tracking-widest text-muted-foreground/40 mt-1.5 px-1">
                      {format(new Date(msg.timestamp), "HH:mm")}
                    </span>
                  </div>
                );
              })
            )}
          </div>

          {/* Input Area */}
          <form onSubmit={handleSendMessage} className="p-6 bg-transparent border-t border-border/10 shrink-0">
            <div className="flex items-center gap-3">
              <div className="relative flex-1">
                <Input
                  placeholder={
                    currentUser?.role === 'hr' 
                      ? "Type your message..." 
                      : messages.length === 0 
                        ? "Waiting for recruiter to initiate..." 
                        : "Reply to recruiter..."
                  }
                  disabled={currentUser?.role !== 'hr' && messages.length === 0}
                  className="h-12 bg-[#1A1D24]/50 border-none rounded-xl focus:ring-0 px-4 text-sm text-white placeholder:text-muted-foreground/40 disabled:opacity-50 disabled:cursor-not-allowed"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                />
              </div>
              <Button
                type="submit"
                size="icon"
                disabled={(currentUser?.role !== 'hr' && messages.length === 0) || !inputText.trim() || loading}
                className="w-11 h-11 rounded-xl bg-blue-600 hover:bg-blue-700 shadow-lg shadow-blue-600/20 transition-all active:scale-95 shrink-0 disabled:bg-gray-700 disabled:shadow-none"
              >
                <Send className="w-4 h-4 text-white" />
              </Button>
            </div>
          </form>
        </>
      )}
    </div>
  );
}
