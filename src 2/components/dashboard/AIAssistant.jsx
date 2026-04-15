import { useState, useRef, useEffect } from "react";
import { Send, X, Minimize2, Maximize2, Bot, User, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useUser } from "@/contexts/UserContext";
import { cn } from "@/lib/utils";
const mockResponses = {
  skills: [
    "Based on your profile, I'd recommend focusing on **Kubernetes** and **System Design** - these skills are in high demand and could increase your job matches by 23%.",
    "Your React and TypeScript skills are strong! Consider adding **GraphQL** to complement your frontend expertise.",
    "I've analyzed 500+ job postings matching your profile. The top requested skills you're missing are: Docker, CI/CD, and Cloud Architecture."
  ],
  jobs: [
    "I found 3 new job matches today that align with your skills! The top match is a **Senior Frontend Developer** role at TechCorp with a 94% match score.",
    "Based on your experience level and skills, you're well-positioned for mid-senior roles. I recommend applying to companies with strong engineering cultures.",
    "The job market for your skill set is competitive. Highlighting your TypeScript and React experience will make you stand out."
  ],
  career: [
    "Looking at your career trajectory, transitioning to a **Tech Lead** role in 2-3 years is achievable. Focus on system design and leadership skills.",
    "Your profile shows strong individual contributor skills. Consider mentoring juniors to develop leadership experience.",
    "The average salary for your skill set in San Francisco is $145,000-$180,000. You're well-positioned for the higher end."
  ],
  internship: [
    "For summer internships, I recommend applying 3-6 months in advance. Top companies like Google and Microsoft open applications in August-September.",
    "Based on your coursework, you'd be a great fit for **Software Engineering** and **Data Engineering** internships.",
    "Consider building 2-3 portfolio projects showcasing your skills. This significantly improves internship acceptance rates."
  ],
  default: [
    "I'm here to help with your career journey! Ask me about skills to learn, job recommendations, or career advice.",
    "I can analyze your profile and suggest improvements, find job matches, or help you prepare for interviews.",
    "Need help with resume tips, interview prep, or skill gap analysis? Just ask!"
  ]
};
function getRandomResponse(category) {
  const responses = mockResponses[category] || mockResponses.default;
  return responses[Math.floor(Math.random() * responses.length)];
}
function categorizeMessage(message) {
  const lower = message.toLowerCase();
  if (lower.includes("skill") || lower.includes("learn") || lower.includes("improve")) return "skills";
  if (lower.includes("job") || lower.includes("position") || lower.includes("apply") || lower.includes("match")) return "jobs";
  if (lower.includes("career") || lower.includes("salary") || lower.includes("growth") || lower.includes("future")) return "career";
  if (lower.includes("intern") || lower.includes("student") || lower.includes("course") || lower.includes("study")) return "internship";
  return "default";
}
export function AIAssistant() {
  const { user } = useUser();
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: "1",
      role: "assistant",
      content: `Hi ${user?.name?.split(" ")[0] || "there"}! \u{1F44B} I'm your AI Career Assistant. I can help you with:

\u2022 **Job recommendations** tailored to your skills
\u2022 **Skill gap analysis** and learning paths
\u2022 **Career advice** and salary insights
\u2022 **Interview preparation** tips

How can I help you today?`,
      timestamp: /* @__PURE__ */ new Date()
    }
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef(null);
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);
  const handleSend = async () => {
    if (!input.trim()) return;
    const userMessage = {
      id: Date.now().toString(),
      role: "user",
      content: input,
      timestamp: /* @__PURE__ */ new Date()
    };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsTyping(true);
    setTimeout(() => {
      const category = categorizeMessage(input);
      const response = getRandomResponse(category);
      const assistantMessage = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: response,
        timestamp: /* @__PURE__ */ new Date()
      };
      setMessages((prev) => [...prev, assistantMessage]);
      setIsTyping(false);
    }, 1e3 + Math.random() * 1e3);
  };
  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };
  if (!isOpen) {
    return <Button
      onClick={() => setIsOpen(true)}
      className="fixed bottom-6 right-6 h-16 w-16 rounded-3xl shadow-2xl shadow-primary/20 bg-gradient-to-br from-primary to-primary/80 hover:shadow-primary/40 transition-all duration-500 z-50 group hover:-translate-y-1 hover:rotate-3"
      size="icon"
    >
      <div className="relative">
        <Bot className="w-7 h-7 text-white group-hover:scale-110 transition-transform" />
        <span className="absolute -top-1 -right-1 flex h-3 w-3">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-40"></span>
          <span className="relative inline-flex rounded-full h-3 w-3 bg-white/20"></span>
        </span>
      </div>
    </Button>;
  }

  return (
    <div
      className={cn(
        "fixed bottom-6 right-6 bg-card/95 backdrop-blur-xl border border-border/50 rounded-[2.5rem] shadow-[0_20px_60px_-15px_rgba(0,0,0,0.3)] z-50 transition-all duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] flex flex-col overflow-hidden",
        isMinimized ? "w-72 h-16" : "w-[400px] h-[550px]"
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-border/50 bg-gradient-to-r from-primary/5 to-secondary/30 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center shadow-lg shadow-primary/20 overflow-hidden relative group">
            <Bot className="w-5 h-5 text-white z-10" />
            <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>
          </div>
          <div>
            <h3 className="font-black text-xs uppercase tracking-widest text-foreground leading-none mb-1">Career Agent</h3>
            {!isMinimized && <p className="text-[10px] text-muted-foreground font-bold tracking-tight">AI & MATCHING ENGINE</p>}
          </div>
        </div>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 rounded-xl hover:bg-primary/10 transition-colors"
            onClick={() => setIsMinimized(!isMinimized)}
          >
            {isMinimized ? <Maximize2 className="w-4 h-4" /> : <Minimize2 className="w-4 h-4" />}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 rounded-xl hover:bg-rose-500/10 hover:text-rose-500 transition-colors"
            onClick={() => setIsOpen(false)}
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {!isMinimized && (
        <>
          {/* Messages */}
          <ScrollArea className="flex-1 px-4 py-6" ref={scrollRef}>
            <div className="space-y-6">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={cn(
                    "flex gap-4 animate-in slide-in-from-bottom-2 duration-300",
                    message.role === "user" ? "justify-end" : "justify-start"
                  )}
                >
                  {message.role === "assistant" && (
                    <div className="w-9 h-9 rounded-2xl bg-secondary flex items-center justify-center shrink-0 shadow-sm border border-border/50">
                      <Bot className="w-5 h-5 text-primary" />
                    </div>
                  )}
                  <div
                    className={cn(
                      "max-w-[75%] rounded-[1.5rem] px-5 py-4 text-sm leading-relaxed shadow-sm",
                      message.role === "user"
                        ? "bg-primary text-primary-foreground rounded-tr-none font-medium"
                        : "bg-muted/50 border border-border/30 rounded-tl-none font-medium"
                    )}
                  >
                    <div
                      className="prose prose-sm prose-invert"
                      dangerouslySetInnerHTML={{
                        __html: message.content.replace(/\*\*(.*?)\*\*/g, "<b class='text-primary decoration-primary/30'>$1</b>").replace(/\n/g, "<br/>")
                      }}
                    />
                  </div>
                  {message.role === "user" && (
                    <div className="w-9 h-9 rounded-2xl bg-primary/10 flex items-center justify-center shrink-0 border border-primary/20">
                      <User className="w-5 h-5 text-primary" />
                    </div>
                  )}
                </div>
              ))}
              {isTyping && (
                <div className="flex gap-4">
                  <div className="w-9 h-9 rounded-2xl bg-secondary flex items-center justify-center shrink-0 border border-border/50">
                    <Bot className="w-5 h-5 text-primary" />
                  </div>
                  <div className="bg-muted/30 rounded-[1.5rem] rounded-tl-none px-6 py-4 flex items-center border border-border/20">
                    <div className="flex gap-1.5">
                      <span className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                      <span className="w-1.5 h-1.5 bg-primary/60 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                      <span className="w-1.5 h-1.5 bg-primary/30 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>

          {/* Input */}
          <div className="p-6 pt-2 shrink-0">
            <div className="flex gap-3 bg-muted/30 p-2 rounded-[1.8rem] border border-border/50 focus-within:border-primary/30 transition-all focus-within:shadow-lg focus-within:shadow-primary/5">
              <Input
                placeholder="Ask your career coach..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={handleKeyPress}
                className="flex-1 bg-transparent border-0 focus-visible:ring-0 h-10 px-4 font-medium"
              />
              <Button
                size="icon"
                onClick={handleSend}
                disabled={!input.trim() || isTyping}
                className="h-10 w-10 rounded-2xl bg-primary hover:bg-primary/90 transition-all shadow-md shadow-primary/20 active:scale-95"
              >
                <Send className="w-4 h-4" />
              </Button>
            </div>
            <div className="flex items-center justify-center gap-2 mt-4 px-2">
              <div className="h-[1px] flex-1 bg-border/30"></div>
              <span className="text-[9px] font-black uppercase tracking-[2px] text-muted-foreground/60 whitespace-nowrap">
                AI Intelligence Enabled
              </span>
              <div className="h-[1px] flex-1 bg-border/30"></div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
