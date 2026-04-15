import React, { useState } from "react";
import {
  CheckCircle2, AlertTriangle, Search, Info,
  TrendingUp, ArrowRight, Plus, X, Loader2
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { api } from "@/lib/api";
import { toast } from "sonner";

// ─── Score Ring ──────────────────────────────────────────────────────────────
const ScoreRing = ({ score, label, color }) => {
  const clamp = Math.max(0, Math.min(100, score));
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const dashoffset = circumference - (clamp / 100) * circumference;

  const colorMap = {
    green: { stroke: "#22c55e", text: "text-green-500" },
    amber: { stroke: "#f59e0b", text: "text-amber-500" },
    red:   { stroke: "#ef4444", text: "text-red-500"   },
    blue:  { stroke: "#6366f1", text: "text-indigo-400" },
  };
  const c = colorMap[color] || colorMap.amber;

  return (
    <div className="flex flex-col items-center gap-1">
      <div className="relative w-32 h-32">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
          <circle cx="60" cy="60" r={radius} fill="none" stroke="currentColor"
            className="text-muted/20" strokeWidth="8" />
          <circle cx="60" cy="60" r={radius} fill="none" stroke={c.stroke}
            strokeWidth="8" strokeLinecap="round"
            strokeDasharray={circumference} strokeDashoffset={dashoffset}
            style={{ transition: "stroke-dashoffset 0.6s ease" }} />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className={`text-3xl font-black ${c.text}`}>{clamp}%</span>
        </div>
      </div>
      <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">{label}</span>
    </div>
  );
};

const getColor = (s) => s >= 80 ? "green" : s >= 55 ? "amber" : "red";

// ─── Inject skill into resume text ───────────────────────────────────────────
const injectSkillIntoResume = (resumeText, skill) => {
  if (!resumeText) return resumeText;

  // Try to find a Skills section and append there
  const skillsHeaderPattern = /(\*\*Skills\*\*|## Skills|### Skills|Skills:)([\s\S]*?)(\n##|\n###|\n\*\*[A-Z]|\n[A-Z][A-Z]|$)/i;
  const match = resumeText.match(skillsHeaderPattern);

  if (match) {
    const before   = resumeText.substring(0, match.index + match[1].length + match[2].length);
    const after    = resumeText.substring(match.index + match[1].length + match[2].length);
    const skillLine = match[2].trim().endsWith(",")
      ? ` ${skill}`
      : `, ${skill}`;
    return before + skillLine + after;
  }

  // Fallback: append a Skills section at the end
  return resumeText + `\n\n**Skills**\n${skill}`;
};

// ─── Main Component ──────────────────────────────────────────────────────────
const MatchOverview = ({
  score = 0,
  projectedScore = 0,
  matchedSkills = [],
  missingSkills = [],
  sessionId,
  optimizedResume = "",
  onUpdate,
}) => {
  const [profileSkills, setProfileSkills] = useState(matchedSkills);
  const [pendingSkills, setPendingSkills] = useState(missingSkills);
  const [addingSkill, setAddingSkill]     = useState(null);
  const [customSkill, setCustomSkill]     = useState("");
  const [savingCustom, setSavingCustom]   = useState(false);

  const improvement = Math.max(0, projectedScore - score);

  // ── Core: save skill to profile + inject into resume ────────────────────
  const persistSkill = async (skill) => {
    // 1. Update profile skills
    const updatedProfileSkills = [...profileSkills, skill];
    await api.updateProfile({ skills: updatedProfileSkills });

    // 2. Inject skill into optimized resume & save as new history version
    if (sessionId && optimizedResume) {
      const updatedResume = injectSkillIntoResume(optimizedResume, skill);
      await api.applyResumeEdit({
        session_id: sessionId,
        edit_type: "manual_edit",
        new_text: updatedResume,
        change_summary: `Added skill: ${skill}`,
      });
      // Refresh parent so History tab + Canvas update
      if (onUpdate) onUpdate();
    }

    return updatedProfileSkills;
  };

  // ── Add a missing skill ──────────────────────────────────────────────────
  const handleAddMissingSkill = async (skill) => {
    if (profileSkills.some(s => s.toLowerCase() === skill.toLowerCase())) {
      toast.info(`"${skill}" is already in your profile.`);
      return;
    }
    setAddingSkill(skill);
    try {
      const updated = await persistSkill(skill);
      setProfileSkills(updated);
      setPendingSkills(prev => prev.filter(s => s !== skill));
      toast.success(`"${skill}" added to your profile & resume!`);
    } catch (err) {
      toast.error("Failed to add skill: " + (err.message || "Try again"));
    } finally {
      setAddingSkill(null);
    }
  };

  // ── Remove a skill from profile ──────────────────────────────────────────
  const handleRemoveSkill = async (skill) => {
    const updated = profileSkills.filter(s => s !== skill);
    try {
      await api.updateProfile({ skills: updated });
      setProfileSkills(updated);
      if (!pendingSkills.some(s => s.toLowerCase() === skill.toLowerCase())) {
        setPendingSkills(prev => [skill, ...prev]);
      }
      toast.success(`"${skill}" removed from your profile.`);
    } catch (err) {
      toast.error("Failed to remove skill: " + (err.message || "Try again"));
    }
  };

  // ── Add custom typed skill ───────────────────────────────────────────────
  const handleAddCustom = async () => {
    const trimmed = customSkill.trim();
    if (!trimmed) return;
    if (profileSkills.some(s => s.toLowerCase() === trimmed.toLowerCase())) {
      toast.info(`"${trimmed}" is already in your profile.`);
      return;
    }
    setSavingCustom(true);
    try {
      const updated = await persistSkill(trimmed);
      setProfileSkills(updated);
      setPendingSkills(prev => prev.filter(s => s.toLowerCase() !== trimmed.toLowerCase()));
      setCustomSkill("");
      toast.success(`"${trimmed}" added to your profile & resume!`);
    } catch (err) {
      toast.error("Failed to add skill: " + (err.message || "Try again"));
    } finally {
      setSavingCustom(false);
    }
  };

  return (
    <div className="space-y-6">

      {/* ── Score Row ─────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

        <Card className="shadow-lg border-2 border-primary/20 bg-gradient-to-br from-primary/5 to-transparent">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-bold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-primary" /> Current Match Score
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-center py-4 gap-3">
            <ScoreRing score={score} label="Before Optimization" color={getColor(score)} />
            <Progress value={score} className="h-2 w-full rounded-full" />
            <p className="text-xs text-muted-foreground font-semibold text-center">
              {score >= 80 ? "Excellent Match!" : score >= 55 ? "Moderate — Needs Tweaks" : "High Improvement Needed"}
            </p>
          </CardContent>
        </Card>

        <Card className="flex flex-col items-center justify-center shadow-sm border-2 border-dashed border-primary/20 bg-secondary/10">
          <CardContent className="flex flex-col items-center gap-4 py-8">
            <div className="flex items-center gap-3 text-primary">
              <TrendingUp className="w-8 h-8" />
              <ArrowRight className="w-6 h-6 opacity-50" />
            </div>
            <div className="text-center">
              <p className="text-3xl font-black text-primary">+{improvement}%</p>
              <p className="text-xs text-muted-foreground font-bold uppercase tracking-widest mt-1">Potential Gain</p>
            </div>
            <p className="text-xs text-center text-muted-foreground px-4">
              By adding the missing skills, your resume could reach <strong>{projectedScore}%</strong> match.
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-lg border-2 border-indigo-500/20 bg-gradient-to-br from-indigo-500/5 to-transparent">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-bold flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-indigo-400" /> Projected Score
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-center py-4 gap-3">
            <ScoreRing score={projectedScore} label="After Optimization" color="blue" />
            <Progress value={projectedScore} className="h-2 w-full rounded-full" />
            <p className="text-xs text-muted-foreground font-semibold text-center">
              {projectedScore >= 80 ? "🎯 Target Achieved!" : projectedScore >= 55 ? "Good — Keep Optimizing" : "Add More Keywords"}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* ── Skill Gap Analysis ─────────────────────────────────────────────── */}
      <Card className="shadow-sm border-2 border-muted hover:border-primary/20 transition-all">
        <CardHeader className="pb-2">
          <CardTitle className="text-lg font-bold flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Search className="w-5 h-5 text-primary" /> Skill Gap Analysis
            </div>
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger>
                  <Info className="w-4 h-4 text-muted-foreground" />
                </TooltipTrigger>
                <TooltipContent className="max-w-[240px] text-xs">
                  Click <strong>+ skill</strong> to add it to your profile and automatically inject it into the optimized resume canvas. A history version is saved each time.
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </CardTitle>
        </CardHeader>

        <CardContent className="space-y-6">

          {/* Detected */}
          <div className="space-y-3">
            <p className="text-sm font-bold text-green-500 uppercase tracking-widest flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              Detected Skills ({profileSkills.length})
            </p>
            <div className="flex flex-wrap gap-2 min-h-[36px]">
              {profileSkills.length > 0 ? (
                profileSkills.map((skill, i) => (
                  <Badge
                    key={i}
                    variant="secondary"
                    className="px-3 py-1 bg-green-500/10 text-green-600 hover:bg-green-500/20 font-semibold border-none rounded-lg flex items-center gap-1.5 group"
                  >
                    ✓ {skill}
                    <button
                      onClick={() => handleRemoveSkill(skill)}
                      className="opacity-0 group-hover:opacity-100 transition-opacity ml-1 hover:text-red-400"
                      title={`Remove "${skill}"`}
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </Badge>
                ))
              ) : (
                <p className="text-sm text-muted-foreground italic">No matched skills found.</p>
              )}
            </div>
          </div>

          {/* Missing */}
          <div className="space-y-3">
            <p className="text-sm font-bold text-amber-500 uppercase tracking-widest flex items-center gap-2">
              <AlertTriangle className="w-4 h-4" />
              Missing Key Skills ({pendingSkills.length})
              {pendingSkills.length > 0 && (
                <span className="text-[10px] normal-case font-normal text-muted-foreground ml-auto">
                  Click to add to profile + resume
                </span>
              )}
            </p>
            <div className="flex flex-wrap gap-2 min-h-[36px]">
              {pendingSkills.length > 0 ? (
                pendingSkills.map((skill, i) => (
                  <button
                    key={i}
                    disabled={addingSkill === skill}
                    onClick={() => handleAddMissingSkill(skill)}
                    className="inline-flex items-center gap-1.5 px-3 py-1 text-amber-600 bg-amber-500/10 hover:bg-amber-500/25 border border-amber-500/20 hover:border-amber-500/50 rounded-lg text-sm font-semibold transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                    title={`Add "${skill}" to your profile & resume`}
                  >
                    {addingSkill === skill
                      ? <Loader2 className="w-3 h-3 animate-spin" />
                      : <Plus className="w-3 h-3" />
                    }
                    {skill}
                  </button>
                ))
              ) : (
                <p className="text-sm text-muted-foreground italic">
                  {profileSkills.length > 0 ? "🎉 All JD skills are in your profile!" : "No skills detected from the JD."}
                </p>
              )}
            </div>
          </div>

          {/* Custom input */}
          <div className="border-t border-border/50 pt-5 space-y-2">
            <p className="text-sm font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-2">
              <Plus className="w-4 h-4" /> Add a Custom Skill
            </p>
            <div className="flex items-center gap-2">
              <Input
                placeholder="e.g. Machine Learning, Figma, GraphQL…"
                value={customSkill}
                onChange={e => setCustomSkill(e.target.value)}
                onKeyDown={e => e.key === "Enter" && !savingCustom && handleAddCustom()}
                className="flex-1 rounded-xl border-border/60 focus:border-primary/50 bg-secondary/30 text-sm"
                disabled={savingCustom}
              />
              <Button
                onClick={handleAddCustom}
                disabled={!customSkill.trim() || savingCustom}
                className="rounded-xl px-5 font-bold gap-2 bg-primary hover:bg-primary/90"
                size="sm"
              >
                {savingCustom
                  ? <Loader2 className="w-4 h-4 animate-spin" />
                  : <Plus className="w-4 h-4" />
                }
                Add
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              Saved to your profile and injected into the optimized resume. Visible in History tab.
            </p>
          </div>

        </CardContent>
      </Card>
    </div>
  );
};

export default MatchOverview;
