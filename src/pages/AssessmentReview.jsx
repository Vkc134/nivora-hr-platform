import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import {
  Loader2, CheckCircle2, ArrowLeft, Star, Brain, Code2,
  XCircle, MessageSquare, Trophy, Clock, FileText, Terminal,
  ChevronRight, Sparkles, Send, Hash, Eye, Shield
} from "lucide-react";

/* ═══════════════════════════════════════════════════════════════════════════
   Score Ring — circular progress indicator
   ═══════════════════════════════════════════════════════════════════════════ */
const ScoreRing = ({ score, max = 10, size = 44 }) => {
  const pct = max > 0 ? score / max : 0;
  const r = (size - 6) / 2;
  const circ = 2 * Math.PI * r;
  const color = pct >= 0.8 ? "#22c55e" : pct >= 0.5 ? "#f59e0b" : "#ef4444";
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="3" />
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth="3"
          strokeDasharray={circ} strokeDashoffset={circ * (1 - pct)} strokeLinecap="round"
          style={{ transition: "stroke-dashoffset 1s ease" }} />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-[11px] font-black" style={{ color }}>
        {score}
      </span>
    </div>
  );
};

/* ═══════════════════════════════════════════════════════════════════════════
   Test Case Result Badge
   ═══════════════════════════════════════════════════════════════════════════ */
const TestBadge = ({ passed, total }) => {
  const allPassed = passed === total;
  return (
    <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-[11px] font-bold ${
      allPassed ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400" : "bg-amber-500/10 border-amber-500/20 text-amber-400"
    }`}>
      {allPassed ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Clock className="w-3.5 h-3.5" />}
      {passed}/{total} Test Cases Passed
    </div>
  );
};

/* ═══════════════════════════════════════════════════════════════════════════
   MAIN COMPONENT
   ═══════════════════════════════════════════════════════════════════════════ */
const AssessmentReview = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [assessment, setAssessment] = useState(null);
  const [submission, setSubmission] = useState(null);
  const [loading, setLoading] = useState(true);
  const [hrScore, setHrScore] = useState("");
  const [hrFeedback, setHrFeedback] = useState("");
  const [saving, setSaving] = useState(false);
  const [activeQ, setActiveQ] = useState(0);

  useEffect(() => {
    const load = async () => {
      try {
        const [a, s] = await Promise.all([
          api.getAssessment(id),
          api.getAssessmentSubmission(id),
        ]);
        setAssessment(a);
        setSubmission(s);
        if (s.hr_score != null) setHrScore(String(s.hr_score));
        if (s.hr_feedback) setHrFeedback(s.hr_feedback);
      } catch (err) {
        toast.error("Failed to load review: " + err.message);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  const handleFinalize = async () => {
    if (!hrScore || isNaN(Number(hrScore))) {
      toast.error("Please enter a valid score");
      return;
    }
    setSaving(true);
    try {
      await api.reviewAssessment(id, {
        hr_score: Number(hrScore),
        hr_feedback: hrFeedback,
      });
      toast.success("Review finalized!");
      navigate(-1);
    } catch (err) {
      toast.error("Failed to save review: " + err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return (
    <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center">
      <Loader2 className="w-10 h-10 animate-spin text-emerald-400" />
    </div>
  );

  if (!assessment || !submission) return (
    <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center text-gray-500">
      No submission found for this assessment.
    </div>
  );

  const gradedAnswers = submission.graded_answers || [];
  const totalAiScore = gradedAnswers.reduce((sum, a) => sum + (a.ai_score || 0), 0);
  const maxScore = (assessment.questions || []).length * 10;
  const aiPct = maxScore > 0 ? Math.round((totalAiScore / maxScore) * 100) : 0;
  const ga = gradedAnswers[activeQ];
  const isCoding = ga?.question_type === "coding";
  const isMcq = ga?.question_type === "mcq";

  return (
    <div className="h-screen flex flex-col bg-[#0a0a0f] text-gray-200 overflow-hidden">
      {/* ═══════ TOP BAR ═══════ */}
      <header className="h-12 shrink-0 bg-[#12121a] border-b border-white/[0.06] flex items-center justify-between px-4 z-20">
        <div className="flex items-center gap-3 min-w-0">
          <button onClick={() => navigate(-1)} className="w-8 h-8 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] flex items-center justify-center transition-colors">
            <ArrowLeft className="w-4 h-4 text-gray-400" />
          </button>
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-emerald-500 to-cyan-500 flex items-center justify-center shrink-0">
            <Eye className="w-4 h-4 text-black" />
          </div>
          <div className="min-w-0">
            <span className="text-sm font-bold text-white truncate block">{assessment.title}</span>
            <span className="text-[10px] text-gray-500">Submission Review</span>
          </div>
        </div>

        {/* Score summary */}
        <div className="flex items-center gap-4">
          <div className="hidden sm:flex items-center gap-2 px-3 py-1 rounded-lg bg-white/[0.03] border border-white/[0.06]">
            <Brain className="w-3.5 h-3.5 text-cyan-400" />
            <span className="text-[11px] text-gray-400 font-bold">AI Score:</span>
            <span className={`text-sm font-black ${aiPct >= 80 ? "text-emerald-400" : aiPct >= 50 ? "text-amber-400" : "text-red-400"}`}>
              {totalAiScore}/{maxScore}
            </span>
          </div>
          {submission.status === "reviewed" && (
            <Badge className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-bold text-[10px]">
              <CheckCircle2 className="w-3 h-3 mr-1" /> Reviewed
            </Badge>
          )}
        </div>
      </header>

      {/* ═══════ QUESTION NAVIGATOR ═══════ */}
      <div className="h-11 shrink-0 bg-[#0e0e16] border-b border-white/[0.04] flex items-center px-4 gap-2 overflow-x-auto scrollbar-none">
        {gradedAnswers.map((ans, i) => {
          const isActive = i === activeQ;
          const typeIcon = ans.question_type === "coding" ? "💻" : ans.question_type === "mcq" ? "📝" : "✍️";
          const score = ans.ai_score;
          const scoreColor = score >= 8 ? "text-emerald-400" : score >= 5 ? "text-amber-400" : "text-red-400";
          return (
            <button
              key={ans.question_id}
              onClick={() => setActiveQ(i)}
              className={`shrink-0 h-7 px-3 rounded-md text-[11px] font-bold flex items-center gap-1.5 transition-all ${
                isActive
                  ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                  : "bg-transparent text-gray-500 border border-transparent hover:bg-white/[0.03] hover:text-gray-300"
              }`}
            >
              <span>{typeIcon}</span>
              <span>Q{i + 1}</span>
              <span className={`text-[10px] font-black ${isActive ? scoreColor : "text-gray-600"}`}>{score}/10</span>
            </button>
          );
        })}
      </div>

      {/* ═══════ MAIN CONTENT ═══════ */}
      {ga ? (
        <div className="flex-1 flex min-h-0">
          {/* ─── LEFT PANEL: Question + AI Feedback ─── */}
          <div className={`${isCoding ? "w-[42%]" : "w-full max-w-4xl mx-auto"} flex flex-col border-r border-white/[0.04] min-h-0`}>
            {/* Question header */}
            <div className="p-4 border-b border-white/[0.04] bg-[#0e0e16]">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span className="w-7 h-7 rounded-lg bg-white/[0.06] flex items-center justify-center text-[11px] font-black text-emerald-400">
                    {activeQ + 1}
                  </span>
                  <Badge className={`text-[9px] font-black uppercase border ${
                    isCoding ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                      : isMcq ? "bg-blue-500/10 text-blue-400 border-blue-500/20"
                        : "bg-amber-500/10 text-amber-400 border-amber-500/20"
                  }`}>
                    {isCoding ? "Coding" : isMcq ? "MCQ" : "Written"}
                  </Badge>
                </div>
                <ScoreRing score={ga.ai_score} />
              </div>
            </div>

            {/* Scrollable content */}
            <div className="flex-1 overflow-y-auto p-5 space-y-5">
              {/* Problem text */}
              <div>
                <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-2 flex items-center gap-1.5">
                  <FileText className="w-3 h-3" /> Problem Statement
                </p>
                <p className="text-sm text-gray-200 leading-relaxed whitespace-pre-wrap">{ga.question_text}</p>
              </div>

              {/* Non-coding answer display */}
              {!isCoding && (
                <div>
                  <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-2 flex items-center gap-1.5">
                    <MessageSquare className="w-3 h-3" /> Candidate's Answer
                  </p>
                  <div className="p-4 rounded-xl bg-[#12121a] border border-white/[0.06]">
                    {isMcq ? (
                      <div className="flex items-center gap-3">
                        <span className={`w-6 h-6 rounded-full flex items-center justify-center ${ga.is_correct ? "bg-emerald-500 text-black" : "bg-red-500 text-white"}`}>
                          {ga.is_correct ? <CheckCircle2 className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                        </span>
                        <span className="text-sm font-medium text-gray-200">{ga.answer_text || "No answer"}</span>
                      </div>
                    ) : (
                      <p className="text-sm text-gray-300 leading-relaxed whitespace-pre-wrap">
                        {ga.answer_text || <span className="italic text-gray-600">No answer provided</span>}
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* AI Feedback */}
              {ga.ai_feedback && (
                <div>
                  <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-2 flex items-center gap-1.5">
                    <Sparkles className="w-3 h-3" /> AI Evaluation
                  </p>
                  <div className={`p-4 rounded-xl border ${
                    isCoding ? "bg-emerald-500/[0.04] border-emerald-500/10" : "bg-cyan-500/[0.04] border-cyan-500/10"
                  }`}>
                    <p className={`text-xs leading-relaxed font-medium ${isCoding ? "text-emerald-300" : "text-cyan-300"}`}>
                      {ga.ai_feedback}
                    </p>
                    {/* Test case results for coding */}
                    {isCoding && ga.total_tests !== undefined && ga.total_tests > 0 && (
                      <div className="mt-3">
                        <TestBadge passed={ga.tests_passed} total={ga.total_tests} />
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* MCQ correct/incorrect */}
              {isMcq && !ga.ai_feedback && (
                <div className={`flex items-center gap-2 text-sm font-bold ${ga.is_correct ? "text-emerald-400" : "text-red-400"}`}>
                  {ga.is_correct ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                  {ga.is_correct ? "Correct Answer" : "Incorrect Answer"}
                </div>
              )}
            </div>

            {/* Navigation */}
            <div className="p-3 border-t border-white/[0.04] bg-[#0e0e16] flex items-center justify-between">
              <Button variant="ghost" size="sm" className="text-gray-400 hover:text-white hover:bg-white/[0.05] gap-1.5 h-8"
                disabled={activeQ === 0} onClick={() => setActiveQ(p => p - 1)}>
                <ArrowLeft className="w-4 h-4" /> Prev
              </Button>
              <span className="text-[10px] text-gray-500 font-mono">{activeQ + 1} / {gradedAnswers.length}</span>
              <Button variant="ghost" size="sm" className="text-gray-400 hover:text-white hover:bg-white/[0.05] gap-1.5 h-8"
                disabled={activeQ === gradedAnswers.length - 1} onClick={() => setActiveQ(p => p + 1)}>
                Next <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* ─── RIGHT PANEL: Code View (coding questions) OR HR Review (non-coding) ─── */}
          {isCoding ? (
            <div className="flex-1 flex flex-col min-h-0 min-w-0">
              {/* Editor header */}
              <div className="h-10 shrink-0 bg-[#1a1a25] border-b border-white/[0.04] flex items-center px-4">
                <Terminal className="w-3.5 h-3.5 text-gray-500 mr-2" />
                <span className="text-[11px] text-gray-400 font-mono font-bold">Candidate's Solution</span>
              </div>

              {/* Code display */}
              <div className="flex-1 relative min-h-0 overflow-auto bg-[#0d0d14]">
                <div className="flex min-h-full">
                  {/* Line numbers */}
                  <div className="w-12 shrink-0 bg-[#0a0a11] border-r border-white/[0.04] pt-4 pb-4 select-none">
                    {(ga.answer_text || "").split("\n").map((_, i) => (
                      <div key={i} className="text-[11px] font-mono text-gray-600 leading-6 text-right pr-3">{i + 1}</div>
                    ))}
                  </div>
                  {/* Code content */}
                  <pre className="flex-1 p-4 text-[13px] font-mono text-gray-200 leading-6 overflow-x-auto whitespace-pre">
                    {ga.answer_text || "// No code submitted"}
                  </pre>
                </div>
              </div>

              {/* Test results footer */}
              {ga.total_tests !== undefined && ga.total_tests > 0 && (
                <div className="shrink-0 border-t border-white/[0.06] bg-[#0e0e16] p-4">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest flex items-center gap-1.5">
                      <Shield className="w-3 h-3" /> Test Results
                    </span>
                    <TestBadge passed={ga.tests_passed} total={ga.total_tests} />
                  </div>
                  {/* Progress bar */}
                  <div className="h-2 bg-white/[0.04] rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-700 ${
                        ga.tests_passed === ga.total_tests ? "bg-emerald-500" : "bg-amber-500"
                      }`}
                      style={{ width: `${(ga.tests_passed / ga.total_tests) * 100}%` }}
                    />
                  </div>
                </div>
              )}
            </div>
          ) : null}
        </div>
      ) : (
        <div className="flex-1 flex items-center justify-center text-gray-500">No answer data.</div>
      )}

      {/* ═══════ BOTTOM HR REVIEW PANEL ═══════ */}
      <div className="shrink-0 border-t border-white/[0.06] bg-[#12121a]">
        <div className="max-w-full px-5 py-4">
          <div className="flex items-center gap-6 flex-wrap">
            {/* Label */}
            <div className="flex items-center gap-2 shrink-0">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-purple-500/20 to-pink-500/20 border border-purple-500/20 flex items-center justify-center">
                <Star className="w-3.5 h-3.5 text-purple-400" />
              </div>
              <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">HR Review</span>
            </div>

            {/* Score input */}
            <div className="flex items-center gap-2">
              <label className="text-[10px] font-bold text-gray-500 uppercase shrink-0">Score</label>
              <Input
                type="number"
                min={0}
                max={maxScore}
                placeholder={`0-${maxScore}`}
                value={hrScore}
                onChange={(e) => setHrScore(e.target.value)}
                className="w-20 h-8 rounded-lg bg-white/[0.04] border-white/[0.08] text-sm text-white font-bold text-center focus:border-purple-500/40 focus:ring-purple-500/10"
              />
              <span className="text-[10px] text-gray-600">/ {maxScore}</span>
            </div>

            {/* Feedback input */}
            <div className="flex-1 min-w-[200px]">
              <Input
                placeholder="Write feedback to candidate..."
                value={hrFeedback}
                onChange={(e) => setHrFeedback(e.target.value)}
                className="h-8 rounded-lg bg-white/[0.04] border-white/[0.08] text-sm text-gray-300 placeholder:text-gray-600 focus:border-purple-500/40 focus:ring-purple-500/10"
              />
            </div>

            {/* Submit button */}
            <button
              onClick={handleFinalize}
              disabled={saving}
              className="h-8 px-5 rounded-lg bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-400 hover:to-pink-400 text-white font-bold text-xs flex items-center gap-2 transition-all disabled:opacity-50 shrink-0"
            >
              {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
              Finalize
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AssessmentReview;
