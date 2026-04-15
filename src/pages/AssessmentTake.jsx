import React, { useState, useEffect, useRef, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Loader2, Clock, CheckCircle2, ChevronLeft, ChevronRight, ClipboardList,
  AlertTriangle, Brain, ArrowRight, Play, Code2, FileText, SendHorizonal,
  Terminal, XCircle, Timer, Zap, Trophy, Shield, Eye, Hash
} from "lucide-react";

/* ═══════════════════════════════════════════════════════════════════════════
   LANGUAGE CONFIG
   ═══════════════════════════════════════════════════════════════════════════ */
const LANG_MAP = {
  python:     { label: "Python 3", icon: "🐍" },
  javascript: { label: "JavaScript", icon: "⚡" },
  java:       { label: "Java", icon: "☕" },
  cpp:        { label: "C++", icon: "⚙️" },
};

/* ═══════════════════════════════════════════════════════════════════════════
   INTRO SCREEN — Clean professional entrance
   ═══════════════════════════════════════════════════════════════════════════ */
const IntroScreen = ({ assessment, onStart }) => {
  const qTypes = (assessment.questions || []).reduce((acc, q) => {
    acc[q.type] = (acc[q.type] || 0) + 1;
    return acc;
  }, {});

  return (
    <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center p-4">
      <div className="max-w-xl w-full">
        {/* Card */}
        <div className="rounded-2xl border border-white/[0.06] bg-[#12121a] overflow-hidden shadow-2xl">
          {/* Header gradient */}
          <div className="h-1.5 bg-gradient-to-r from-emerald-500 via-cyan-500 to-purple-500" />

          <div className="p-8 sm:p-10 space-y-8">
            {/* Title */}
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500/20 to-cyan-500/20 border border-emerald-500/20 flex items-center justify-center">
                  <Shield className="w-6 h-6 text-emerald-400" />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-emerald-400 uppercase tracking-[0.2em]">Assessment</p>
                  <h1 className="text-xl font-black text-white">{assessment.title}</h1>
                </div>
              </div>
              {assessment.description && (
                <p className="text-sm text-gray-400 leading-relaxed">{assessment.description}</p>
              )}
            </div>

            {/* Stats grid */}
            <div className="grid grid-cols-3 gap-3">
              <div className="p-4 rounded-xl bg-white/[0.03] border border-white/[0.06] text-center">
                <Timer className="w-4 h-4 mx-auto mb-2 text-cyan-400" />
                <p className="text-xl font-black text-white">{assessment.duration_minutes}</p>
                <p className="text-[9px] text-gray-500 font-bold uppercase mt-0.5">Minutes</p>
              </div>
              <div className="p-4 rounded-xl bg-white/[0.03] border border-white/[0.06] text-center">
                <Hash className="w-4 h-4 mx-auto mb-2 text-purple-400" />
                <p className="text-xl font-black text-white">{(assessment.questions || []).length}</p>
                <p className="text-[9px] text-gray-500 font-bold uppercase mt-0.5">Questions</p>
              </div>
              <div className="p-4 rounded-xl bg-white/[0.03] border border-white/[0.06] text-center">
                <Brain className="w-4 h-4 mx-auto mb-2 text-emerald-400" />
                <p className="text-xl font-black text-white">AI</p>
                <p className="text-[9px] text-gray-500 font-bold uppercase mt-0.5">Graded</p>
              </div>
            </div>

            {/* Question breakdown */}
            {Object.keys(qTypes).length > 0 && (
              <div className="flex flex-wrap gap-2">
                {qTypes.mcq && <Badge className="bg-blue-500/10 text-blue-400 border border-blue-500/20 text-[10px] font-bold">{qTypes.mcq} MCQ</Badge>}
                {qTypes.open_ended && <Badge className="bg-amber-500/10 text-amber-400 border border-amber-500/20 text-[10px] font-bold">{qTypes.open_ended} Written</Badge>}
                {qTypes.coding && <Badge className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] font-bold">{qTypes.coding} Coding</Badge>}
              </div>
            )}

            {/* Rules */}
            <div className="p-4 rounded-xl bg-amber-500/[0.04] border border-amber-500/10 space-y-2.5">
              <p className="text-[10px] font-black text-amber-500 uppercase tracking-widest flex items-center gap-1.5">
                <AlertTriangle className="w-3 h-3" /> Rules
              </p>
              <div className="text-[11px] text-gray-400 space-y-1.5 leading-relaxed">
                <p className="flex items-center gap-2"><span className="w-1 h-1 rounded-full bg-amber-500/60 shrink-0" />Timer starts immediately after clicking "Begin"</p>
                <p className="flex items-center gap-2"><span className="w-1 h-1 rounded-full bg-amber-500/60 shrink-0" />You may navigate between questions freely</p>
                <p className="flex items-center gap-2"><span className="w-1 h-1 rounded-full bg-amber-500/60 shrink-0" />Coding solutions are tested against hidden test cases</p>
                <p className="flex items-center gap-2"><span className="w-1 h-1 rounded-full bg-amber-500/60 shrink-0" />Test auto-submits when time expires</p>
                <p className="flex items-center gap-2"><span className="w-1 h-1 rounded-full bg-amber-500/60 shrink-0" />You can only submit <strong className="text-amber-400">once</strong></p>
              </div>
            </div>

            {/* Start */}
            <button
              onClick={onStart}
              className="w-full h-14 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-black font-black text-sm tracking-wide flex items-center justify-center gap-3 transition-all duration-300 hover:shadow-lg hover:shadow-emerald-500/20"
            >
              <Zap className="w-5 h-5" />
              BEGIN ASSESSMENT
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ═══════════════════════════════════════════════════════════════════════════
   SUBMITTED / ALREADY SUBMITTED
   ═══════════════════════════════════════════════════════════════════════════ */
const SubmittedScreen = ({ navigate }) => (
  <div className="min-h-screen bg-[#0a0a0f] flex flex-col items-center justify-center gap-6 text-center p-8">
    <div className="w-20 h-20 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
      <Trophy className="w-10 h-10 text-emerald-400" />
    </div>
    <div>
      <h1 className="text-2xl font-black text-white">Assessment Complete!</h1>
      <p className="text-gray-400 max-w-sm mt-2 text-sm leading-relaxed">
        Your solutions have been submitted and are being evaluated. Results will be available once the recruiter completes the review.
      </p>
    </div>
    <div className="flex gap-3">
      <Button variant="outline" onClick={() => navigate("/dashboard/assessments")} className="rounded-xl border-white/10 text-gray-300 hover:bg-white/5">
        My Tests
      </Button>
      <Button onClick={() => navigate("/dashboard")} className="rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold">
        Dashboard
      </Button>
    </div>
  </div>
);

const AlreadySubmittedScreen = ({ navigate }) => (
  <div className="min-h-screen bg-[#0a0a0f] flex flex-col items-center justify-center gap-4 text-center p-8">
    <CheckCircle2 className="w-12 h-12 text-emerald-400" />
    <h1 className="text-xl font-black text-white">Already Submitted</h1>
    <p className="text-gray-400 text-sm max-w-xs">Your results are being reviewed. Check My Tests for updates.</p>
    <Button onClick={() => navigate("/dashboard/assessments")} className="rounded-xl mt-2 bg-white/10 hover:bg-white/15 text-white">View My Tests</Button>
  </div>
);

/* ═══════════════════════════════════════════════════════════════════════════
   MAIN COMPONENT — HackerEarth-style assessment UI
   ═══════════════════════════════════════════════════════════════════════════ */
const AssessmentTake = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [assessment, setAssessment] = useState(null);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [screen, setScreen] = useState("intro");
  const [timeLeft, setTimeLeft] = useState(null);
  const timerRef = useRef(null);
  const [runningCode, setRunningCode] = useState({});
  const [codeOutput, setCodeOutput] = useState({});
  const [activeQ, setActiveQ] = useState(0);
  const [outputTab, setOutputTab] = useState("output"); // output | testcases
  const codeRef = useRef(null);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await api.getAssessment(id);
        setAssessment(data);
        if (data.status === "submitted" || data.status === "reviewed") {
          setScreen("already_submitted");
        } else {
          const initial = {};
          (data.questions || []).forEach(q => {
            if (q.type === "coding" && q.starter_code) initial[q.id] = q.starter_code;
          });
          setAnswers(initial);
        }
      } catch (err) {
        toast.error("Could not load test: " + err.message);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  useEffect(() => {
    if (screen !== "test" || timeLeft === null) return;
    if (timeLeft <= 0) { handleSubmit(); return; }
    timerRef.current = setTimeout(() => setTimeLeft(t => t - 1), 1000);
    return () => clearTimeout(timerRef.current);
  }, [screen, timeLeft]);

  const startTest = () => {
    setTimeLeft(assessment.duration_minutes * 60);
    setScreen("test");
  };

  const handleAnswer = useCallback((questionId, value) => {
    setAnswers(prev => ({ ...prev, [questionId]: value }));
  }, []);

  const handleRunCode = async (questionId, language) => {
    setRunningCode(prev => ({ ...prev, [questionId]: true }));
    setOutputTab("output");
    try {
      const resp = await api.post("/api/assessments/compile_code", {
        language: language || "python",
        code: answers[questionId] || "",
        stdin: "",
      });
      setCodeOutput(prev => ({ ...prev, [questionId]: resp }));
    } catch (err) {
      setCodeOutput(prev => ({ ...prev, [questionId]: { stderr: "Execution failed: " + err.message } }));
    } finally {
      setRunningCode(prev => ({ ...prev, [questionId]: false }));
    }
  };

  const handleSubmit = async () => {
    clearTimeout(timerRef.current);
    const payload = assessment.questions.map(q => ({
      question_id: q.id,
      answer_text: answers[q.id] || "",
    }));
    setSubmitting(true);
    try {
      await api.submitAssessment(id, payload);
      setScreen("submitted");
    } catch (err) {
      toast.error("Submission failed: " + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const fmt = secs => {
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    if (h > 0) return `${h}:${String(m).padStart(2,"0")}:${String(s).padStart(2,"0")}`;
    return `${String(m).padStart(2,"0")}:${String(s).padStart(2,"0")}`;
  };

  // ── Loading / Error / Screen routing ──
  if (loading) return (
    <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center">
      <Loader2 className="w-10 h-10 animate-spin text-emerald-400" />
    </div>
  );
  if (!assessment) return (
    <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center text-gray-500">
      Test not found. Check your link and try again.
    </div>
  );
  if (screen === "already_submitted") return <AlreadySubmittedScreen navigate={navigate} />;
  if (screen === "submitted") return <SubmittedScreen navigate={navigate} />;
  if (screen === "intro") return <IntroScreen assessment={assessment} onStart={startTest} />;

  // ── TEST SCREEN ──
  const questions = assessment.questions || [];
  const total = questions.length;
  const q = questions[activeQ];
  const isUrgent = timeLeft !== null && timeLeft < 120;
  const isCoding = q?.type === "coding";
  const answeredCount = Object.keys(answers).filter(k => answers[k]).length;
  const langCfg = LANG_MAP[q?.language] || LANG_MAP.python;

  return (
    <div className="h-screen flex flex-col bg-[#0a0a0f] text-gray-200 overflow-hidden select-none">
      {/* ═══════ TOP BAR ═══════ */}
      <header className="h-12 shrink-0 bg-[#12121a] border-b border-white/[0.06] flex items-center justify-between px-4 z-20">
        {/* Left: Logo + Title */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-emerald-500 to-cyan-500 flex items-center justify-center shrink-0">
            <Code2 className="w-4 h-4 text-black" />
          </div>
          <span className="text-sm font-bold text-white truncate hidden sm:block">{assessment.title}</span>
        </div>

        {/* Center: Timer */}
        <div className={`flex items-center gap-2 px-4 py-1.5 rounded-lg font-mono font-black text-sm tracking-wider transition-all ${
          isUrgent ? "bg-red-500/15 text-red-400 animate-pulse border border-red-500/20" : "bg-white/[0.04] text-emerald-400 border border-white/[0.06]"
        }`}>
          <Clock className="w-3.5 h-3.5" />
          {timeLeft !== null ? fmt(timeLeft) : "--:--"}
        </div>

        {/* Right: Submit */}
        <button
          onClick={handleSubmit}
          disabled={submitting}
          className="h-8 px-5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs flex items-center gap-2 transition-colors disabled:opacity-50"
        >
          {submitting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <SendHorizonal className="w-3.5 h-3.5" />}
          Submit
        </button>
      </header>

      {/* ═══════ QUESTION NAVIGATOR BAR ═══════ */}
      <div className="h-11 shrink-0 bg-[#0e0e16] border-b border-white/[0.04] flex items-center px-4 gap-2 overflow-x-auto scrollbar-none">
        {questions.map((qs, i) => {
          const isActive = i === activeQ;
          const isAnswered = !!answers[qs.id];
          const typeIcon = qs.type === "coding" ? "💻" : qs.type === "mcq" ? "📝" : "✍️";
          return (
            <button
              key={qs.id}
              onClick={() => setActiveQ(i)}
              className={`shrink-0 h-7 min-w-[2rem] px-3 rounded-md text-[11px] font-bold flex items-center gap-1.5 transition-all ${
                isActive
                  ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 shadow-sm shadow-emerald-500/10"
                  : isAnswered
                    ? "bg-white/[0.04] text-gray-300 border border-white/[0.08]"
                    : "bg-transparent text-gray-500 border border-transparent hover:bg-white/[0.03] hover:text-gray-300"
              }`}
            >
              <span>{typeIcon}</span>
              <span>Q{i + 1}</span>
              {isAnswered && !isActive && <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />}
            </button>
          );
        })}
        {/* Progress indicator */}
        <div className="ml-auto shrink-0 text-[10px] text-gray-500 font-bold flex items-center gap-2">
          <span>{answeredCount}/{total}</span>
          <div className="w-16 h-1 bg-white/[0.06] rounded-full overflow-hidden">
            <div className="h-full bg-emerald-500 rounded-full transition-all duration-500" style={{ width: `${total > 0 ? (answeredCount / total) * 100 : 0}%` }} />
          </div>
        </div>
      </div>

      {/* ═══════ MAIN CONTENT ═══════ */}
      {q ? (
        <div className="flex-1 flex min-h-0">
          {/* ─── LEFT PANEL: Problem Statement ─── */}
          <div className={`${isCoding ? "w-[40%]" : "w-full max-w-3xl mx-auto"} flex flex-col border-r border-white/[0.04] min-h-0`}>
            {/* Problem header */}
            <div className="p-4 border-b border-white/[0.04] bg-[#0e0e16]">
              <div className="flex items-center gap-2.5">
                <span className="w-7 h-7 rounded-lg bg-white/[0.06] flex items-center justify-center text-[11px] font-black text-emerald-400">
                  {activeQ + 1}
                </span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <Badge className={`text-[9px] font-black uppercase border ${
                      q.type === "coding" ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                        : q.type === "mcq" ? "bg-blue-500/10 text-blue-400 border-blue-500/20"
                          : "bg-amber-500/10 text-amber-400 border-amber-500/20"
                    }`}>
                      {q.type === "coding" ? "Coding" : q.type === "mcq" ? "MCQ" : "Written"}
                    </Badge>
                    {q.type === "coding" && (
                      <Badge className="text-[9px] font-bold bg-white/[0.04] text-gray-400 border border-white/[0.08]">
                        {langCfg.icon} {langCfg.label}
                      </Badge>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Problem body — scrollable */}
            <div className="flex-1 overflow-y-auto p-5 space-y-5">
              <div className="prose prose-invert prose-sm max-w-none">
                <p className="text-sm text-gray-200 leading-relaxed whitespace-pre-wrap font-medium">{q.text}</p>
              </div>

              {/* MCQ options */}
              {q.type === "mcq" && (
                <div className="space-y-2 pt-2">
                  {(q.options || []).map((opt, oi) => (
                    <button
                      key={opt}
                      onClick={() => handleAnswer(q.id, opt)}
                      className={`w-full text-left px-4 py-3.5 rounded-xl border text-sm font-medium transition-all flex items-center gap-3 group ${
                        answers[q.id] === opt
                          ? "border-emerald-500/50 bg-emerald-500/10 text-emerald-300"
                          : "border-white/[0.06] hover:border-white/[0.12] hover:bg-white/[0.02] text-gray-300"
                      }`}
                    >
                      <span className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 text-[10px] font-black transition-all ${
                        answers[q.id] === opt
                          ? "border-emerald-500 bg-emerald-500 text-black"
                          : "border-white/20 group-hover:border-white/30 text-gray-500"
                      }`}>
                        {String.fromCharCode(65 + oi)}
                      </span>
                      {opt}
                    </button>
                  ))}
                </div>
              )}

              {/* Open-ended answer */}
              {q.type === "open_ended" && (
                <Textarea
                  placeholder="Write your answer here. Be clear and detailed — your response is reviewed by AI."
                  className="!bg-[#12121a] !border-white/[0.08] rounded-xl min-h-[200px] resize-y text-sm text-gray-200 placeholder:text-gray-600 focus:!border-emerald-500/30 focus:!ring-emerald-500/10"
                  value={answers[q.id] || ""}
                  onChange={(e) => handleAnswer(q.id, e.target.value)}
                />
              )}
            </div>

            {/* Navigation footer */}
            <div className="p-3 border-t border-white/[0.04] bg-[#0e0e16] flex items-center justify-between">
              <Button
                variant="ghost"
                size="sm"
                className="text-gray-400 hover:text-white hover:bg-white/[0.05] gap-1.5 h-8"
                disabled={activeQ === 0}
                onClick={() => setActiveQ(prev => prev - 1)}
              >
                <ChevronLeft className="w-4 h-4" /> Prev
              </Button>
              <span className="text-[10px] text-gray-500 font-mono">{activeQ + 1} / {total}</span>
              <Button
                variant="ghost"
                size="sm"
                className="text-gray-400 hover:text-white hover:bg-white/[0.05] gap-1.5 h-8"
                disabled={activeQ === total - 1}
                onClick={() => setActiveQ(prev => prev + 1)}
              >
                Next <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* ─── RIGHT PANEL: Code Editor (Only for coding) ─── */}
          {isCoding && (
            <div className="flex-1 flex flex-col min-h-0 min-w-0">
              {/* Editor header */}
              <div className="h-10 shrink-0 bg-[#1a1a25] border-b border-white/[0.04] flex items-center justify-between px-4">
                <div className="flex items-center gap-2">
                  <FileText className="w-3.5 h-3.5 text-gray-500" />
                  <span className="text-[11px] text-gray-400 font-mono font-bold">solution.{q.language === "python" ? "py" : q.language === "javascript" ? "js" : q.language === "java" ? "java" : "cpp"}</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleRunCode(q.id, q.language)}
                    disabled={runningCode[q.id]}
                    className="h-7 px-3 rounded-md bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-400 text-[11px] font-bold flex items-center gap-1.5 transition-colors disabled:opacity-50 border border-emerald-500/20"
                  >
                    {runningCode[q.id] ? <Loader2 className="w-3 h-3 animate-spin" /> : <Play className="w-3 h-3" />}
                    Run
                  </button>
                </div>
              </div>

              {/* Code textarea — dark IDE style */}
              <div className="flex-1 relative min-h-0">
                <textarea
                  ref={codeRef}
                  value={answers[q.id] || ""}
                  onChange={e => handleAnswer(q.id, e.target.value)}
                  spellCheck={false}
                  className="absolute inset-0 w-full h-full bg-[#0d0d14] text-gray-200 font-mono text-[13px] leading-6 p-4 resize-none outline-none border-none placeholder:text-gray-600 overflow-auto"
                  placeholder="// Write your solution here..."
                  style={{ tabSize: 4 }}
                  onKeyDown={(e) => {
                    if (e.key === "Tab") {
                      e.preventDefault();
                      const start = e.target.selectionStart;
                      const end = e.target.selectionEnd;
                      const val = e.target.value;
                      const newVal = val.substring(0, start) + "    " + val.substring(end);
                      handleAnswer(q.id, newVal);
                      requestAnimationFrame(() => {
                        e.target.selectionStart = e.target.selectionEnd = start + 4;
                      });
                    }
                  }}
                />
                {/* Line number gutter overlay */}
                <div className="absolute left-0 top-0 bottom-0 w-10 bg-[#0a0a11] border-r border-white/[0.04] pointer-events-none flex flex-col pt-4 overflow-hidden">
                  {Array.from({ length: Math.max((answers[q.id] || "").split("\n").length, 20) }, (_, i) => (
                    <span key={i} className="text-[11px] font-mono text-gray-600 leading-6 text-right pr-2 select-none">{i + 1}</span>
                  ))}
                </div>
                <style>{`textarea { padding-left: 3rem !important; }`}</style>
              </div>

              {/* Output console */}
              <div className="h-[180px] shrink-0 border-t border-white/[0.06] bg-[#0e0e16] flex flex-col">
                {/* Console tabs */}
                <div className="h-8 shrink-0 flex items-center gap-0 border-b border-white/[0.04] px-3">
                  <button
                    onClick={() => setOutputTab("output")}
                    className={`h-full px-3 text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 border-b-2 transition-colors ${
                      outputTab === "output" ? "border-emerald-500 text-emerald-400" : "border-transparent text-gray-500 hover:text-gray-300"
                    }`}
                  >
                    <Terminal className="w-3 h-3" /> Output
                  </button>
                  <button
                    onClick={() => setOutputTab("testcases")}
                    className={`h-full px-3 text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 border-b-2 transition-colors ${
                      outputTab === "testcases" ? "border-emerald-500 text-emerald-400" : "border-transparent text-gray-500 hover:text-gray-300"
                    }`}
                  >
                    <Eye className="w-3 h-3" /> Test Cases
                  </button>
                </div>

                {/* Console body */}
                <div className="flex-1 overflow-auto p-3 font-mono text-xs">
                  {outputTab === "output" ? (
                    runningCode[q.id] ? (
                      <div className="flex items-center gap-2 text-gray-400">
                        <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-400" />
                        <span>Compiling and executing...</span>
                      </div>
                    ) : codeOutput[q.id] ? (
                      <div className="whitespace-pre-wrap">
                        {codeOutput[q.id].stdout && (
                          <div className="text-emerald-300">{codeOutput[q.id].stdout}</div>
                        )}
                        {codeOutput[q.id].stderr && (
                          <div className="text-red-400">{codeOutput[q.id].stderr}</div>
                        )}
                        {!codeOutput[q.id].stdout && !codeOutput[q.id].stderr && (
                          <span className="text-gray-600 italic">Program executed successfully with no output.</span>
                        )}
                      </div>
                    ) : (
                      <span className="text-gray-600 italic">Click "Run" to execute your code...</span>
                    )
                  ) : (
                    /* Test cases tab */
                    (q.test_cases && q.test_cases.length > 0) ? (
                      <div className="space-y-3">
                        {q.test_cases.slice(0, 2).map((tc, i) => (
                          <div key={i} className="p-2.5 rounded-lg bg-white/[0.02] border border-white/[0.04] space-y-1.5">
                            <p className="text-[10px] text-gray-500 font-bold uppercase">Sample Test Case {i + 1}</p>
                            <div className="grid grid-cols-2 gap-3">
                              <div>
                                <p className="text-[9px] text-gray-500 font-bold mb-0.5">Input</p>
                                <code className="text-gray-300 text-[11px]">{tc.input || "(empty)"}</code>
                              </div>
                              <div>
                                <p className="text-[9px] text-gray-500 font-bold mb-0.5">Expected Output</p>
                                <code className="text-emerald-400 text-[11px]">{tc.expected_output}</code>
                              </div>
                            </div>
                          </div>
                        ))}
                        {q.test_cases.length > 2 && (
                          <p className="text-[10px] text-gray-500 italic">+ {q.test_cases.length - 2} hidden test case{q.test_cases.length - 2 > 1 ? "s" : ""}</p>
                        )}
                      </div>
                    ) : (
                      <span className="text-gray-600 italic">No sample test cases available. Your code will be evaluated against hidden tests on submission.</span>
                    )
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="flex-1 flex items-center justify-center text-gray-500">No question data.</div>
      )}

      {/* Submit confirmation overlay */}
      {submitting && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center">
          <div className="text-center space-y-4">
            <Loader2 className="w-10 h-10 animate-spin text-emerald-400 mx-auto" />
            <p className="text-white font-bold">Submitting your solutions...</p>
            <p className="text-gray-400 text-sm">Please wait while we evaluate your answers.</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default AssessmentTake;
