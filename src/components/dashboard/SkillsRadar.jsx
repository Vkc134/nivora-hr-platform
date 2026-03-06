import { useUser } from "@/contexts/UserContext";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TrendingUp, Plus, Zap } from "lucide-react";
import { cn } from "@/lib/utils";
export function SkillsRadar() {
  const { user } = useUser();
  const userSkills = user?.profile?.skills || user?.skills || [];

  const skillCategories = [
    {
      name: "Strong Skills",
      skills: userSkills.length > 0 ? userSkills.slice(0, 5) : ["None listed"],
      color: "bg-emerald-500/10 text-emerald-600 border-emerald-200"
    },
    {
      name: "Growing Skills",
      skills: ["Python", "AWS"], // Placeholder
      color: "bg-primary/10 text-primary border-primary/20"
    },
    {
      name: "Recommended to Learn",
      skills: ["Kubernetes", "GraphQL", "System Design"], // Placeholder
      color: "bg-amber-500/10 text-amber-600 border-amber-200"
    }
  ];
  // Always show the panel to encourage adding skills
  return (
    <div className="p-8 bg-card rounded-2xl border border-border shadow-sm space-y-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
            <TrendingUp className="w-5 h-5 text-primary" />
          </div>
          <h2 className="font-display text-xl font-black uppercase tracking-tight">Skills Intelligence</h2>
        </div>
        <Button variant="outline" size="sm" className="gap-2 rounded-xl font-bold uppercase text-[10px] tracking-widest border-border/50 hover:bg-secondary">
          <Plus className="w-4 h-4" />
          Update Skills
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {skillCategories.map((category, index) => (
          <div key={index} className="space-y-3">
            <h4 className="text-[10px] font-black text-muted-foreground uppercase tracking-[2px]">{category.name}</h4>
            <div className="flex flex-wrap gap-2">
              {category.skills.map((skill, i) => (
                <Badge key={i} className={cn("px-3 py-1 rounded-lg border font-bold text-xs transition-all hover:scale-105", category.color)}>
                  {skill}
                </Badge>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Skills Insights Section */}
      <div className="pt-6 border-t border-border/50 space-y-4">
        <p className="text-[10px] font-black text-muted-foreground uppercase tracking-[2px]">Market Insights</p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 bg-secondary/30 rounded-xl border border-border/50">
            <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-1">Strongest</p>
            <p className="font-bold text-xs text-indigo-500">{userSkills[0] || "Foundational"}</p>
          </div>
          <div className="p-4 bg-secondary/30 rounded-xl border border-border/50">
            <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-1">In-Demand</p>
            <p className="font-bold text-xs text-purple-500">Cloud Architecture</p>
          </div>
          <div className="p-4 bg-secondary/30 rounded-xl border border-border/50">
            <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-1">Next Step</p>
            <p className="font-bold text-xs text-emerald-500">System Design</p>
          </div>
        </div>
      </div>

      <div className="mt-6 p-5 bg-gradient-to-br from-indigo-500/5 to-purple-500/5 rounded-2xl border border-indigo-500/10">
        <div className="flex items-start gap-4">
          <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center shrink-0">
            <Zap className="w-5 h-5 text-indigo-500" />
          </div>
          <div>
            <p className="text-xs font-black uppercase tracking-widest text-indigo-900 dark:text-indigo-100 mb-1">AI Recommendation</p>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Learning <strong className="text-foreground">System Design</strong> aligns you with 150+ senior-level matches and increases visibility by 35%.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
