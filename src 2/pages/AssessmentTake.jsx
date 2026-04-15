import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Loader2, Clock, CheckCircle2, ChevronRight, ClipboardList,
  AlertTriangle, Brain, ArrowRight, Play
} from "lucide-react";

// ─── Intro Screen ─────────────────────────────────────────────────────────────
const IntroScreen = ({ assessment, onStart }) => (
  <div className="min-h-screen bg-background flex items-center justify-center p-6">
    <div className="max-w-lg w-full space-y-6">
      {/* Icon + Title */}
      <div className="text-center space-y-3">
        <div className="w-16 h-16 rounded-3xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center mx-auto">
          <ClipboardList className="w-8 h-8 text-purple-500" />
        </div>
        <h1 className="text-2xl font-black">{assessment.title}</h1>
        {assessment.description && (
          <p className="text-muted-foreground text-sm leading-relaxed">{assessment.description}</p>
        )}
      </div>

      {/* Test details */}
      <div className="grid grid-cols-3 gap-3">
        <div className="p-4 rounded-2xl bg-secondary/30 border border-border/50 text-center">
          <Clock className="w-5 h-5 mx-auto mb-1.5 text-purple-500" />
          <p className="text-lg font-black">{assessment.duration_minutes}</p>
          <p className="text-[10px] text-muted-foreground font-bold uppercase">Minutes</p>
        </div>
        <div className="p-4 rounded-2xl bg-secondary/30 border border-border/50 text-center">
          <ClipboardList className="w-5 h-5 mx-auto mb-1.5 text-purple-500" />
          <p className="text-lg font-black">{(assessment.questions || []).length}</p>
          <p className="text-[10px] text-muted-foreground font-bold uppercase">Questions</p>
        </div>
        <div className="p-4 rounded-2xl bg-secondary/30 border border-border/50 text-center">
          <Brain className="w-5 h-5 mx-auto mb-1.5 text-purple-500" />
          <p className="text-lg font-black">AI</p>
          <p className="text-[10px] text-muted-foreground font-bold uppercase">Graded</p>
        </div>
      </div>

      {/* Instructions */}
      <div className="p-4 rounded-2xl bg-amber-500/5 border border-amber-500/20 space-y-2">
        <p className="text-xs font-black text-amber-600 uppercase tracking-wider flex items-center gap-1.5">
          <AlertTriangle className="w-3.5 h-3.5" /> Before you start
        </p>
        <ul className="text-sm text-muted-foreground space-y-1.5">
          <li className="flex items-start gap-2"><ArrowRight className="w-3.5 h-3.5 mt-0.5 shrink-0 text-muted-foreground/50" />Timer starts as soon as you click Start</li>
          <li className="flex items-start gap-2"><ArrowRight className="w-3.5 h-3.5 mt-0.5 shrink-0 text-muted-foreground/50" />MCQ answers are auto-graded immediately</li>
          <li className="flex items-start gap-2"><ArrowRight className="w-3.5 h-3.5 mt-0.5 shrink-0 text-muted-foreground/50" />Open-ended answers are reviewed by AI</li>
          <li className="flex items-start gap-2"><ArrowRight className="w-3.5 h-3.5 mt-0.5 shrink-0 text-muted-foreground/50" />You can only submit once — make it count</li>
          <li className="flex items-start gap-2"><ArrowRight className="w-3.5 h-3.5 mt-0.5 shrink-0 text-muted-foreground/50" />Time runs out → test auto-submits</li>
        </ul>
      </div>

      <Button
        size="lg"
        className="w-full rounded-2xl bg-purple-500 hover:bg-purple-600 font-black gap-2 h-14 text-base"
        onClick={onStart}
      >
        <Play className="w-5 h-5" />
        Start the Test
      </Button>

      <p className="text-center text-xs text-muted-foreground">
        Good luck! Your recruiter will review your results.
      </p>
    </div>
  </div>
);

// ─── Submitted Screen ─────────────────────────────────────────────────────────
const SubmittedScreen = ({ navigate }) => (
  <div className="min-h-screen flex flex-col items-center justify-center bg-background gap-6 text-center p-8">
    <div className="w-20 h-20 rounded-full bg-emerald-500/10 flex items-center justify-center">
      <CheckCircle2 className="w-10 h-10 text-emerald-500" />
    </div>
    <div>
      <h1 className="text-2xl font-black">Test Submitted!</h1>
      <p className="text-muted-foreground max-w-sm mt-2 text-sm">
        Great work! Your answers are being graded. You'll be able to see your results once the recruiter finishes the review.
      </p>
    </div>
    <div className="p-4 rounded-2xl bg-secondary/30 border border-border/50 text-sm text-muted-foreground max-w-xs">
      <p className="font-bold mb-1">What happens next?</p>
      <p>The recruiter will review your score and may add personalised feedback. Check <strong>My Tests</strong> for updates.</p>
    </div>
    <div className="flex gap-3">
      <Button variant="outline" onClick={() => navigate("/dashboard/assessments")} className="rounded-xl">
        Back to My Tests
      </Button>
      <Button onClick={() => navigate("/dashboard")} className="rounded-xl">
        Go to Dashboard
      </Button>
    </div>
  </div>
);

// ─── Already Submitted ────────────────────────────────────────────────────────
const AlreadySubmittedScreen = ({ navigate }) => (
  <div className="min-h-screen flex flex-col items-center justify-center bg-background gap-4 text-center p-8">
    <CheckCircle2 className="w-12 h-12 text-emerald-500" />
    <h1 className="text-xl font-black">You've already submitted this test</h1>
    <p className="text-muted-foreground text-sm max-w-xs">Your results are being reviewed by the recruiter. Check My Tests for score updates.</p>
    <Button onClick={() => navigate("/dashboard/assessments")} className="rounded-xl mt-2">View My Tests</Button>
  </div>
);

// ─── Main Component ───────────────────────────────────────────────────────────
const AssessmentTake = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [assessment, setAssessment] = useState(null);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [screen, setScreen] = useState("intro"); // intro | test | submitted | already_submitted
  const [timeLeft, setTimeLeft] = useState(null);
  const timerRef = useRef(null);

  useEffect(() => {
    const fetch = async () => {
      try {
        const data = await api.getAssessment(id);
        setAssessment(data);
        if (data.status === "submitted" || data.status === "reviewed") {
          setScreen("already_submitted");
        }
      } catch (err) {
        toast.error("Could not load test: " + err.message);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [id]);

  // Timer only runs when screen === "test"
  useEffect(() => {
    if (screen !== "test" || timeLeft === null) return;
    if (timeLeft <= 0) { handleSubmit(); return; }
    timerRef.current = setTimeout(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearTimeout(timerRef.current);
  }, [screen, timeLeft]);

  const startTest = () => {
    setTimeLeft(assessment.duration_minutes * 60);
    setScreen("test");
  };

  const handleAnswer = (questionId, value) => {
    setAnswers((prev) => ({ ...prev, [questionId]: value }));
  };

  const handleSubmit = async () => {
    clearTimeout(timerRef.current);
    const payload = assessment.questions.map((q) => ({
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

  const formatTime = (secs) => {
    const m = Math.floor(secs / 60).toString().padStart(2, "0");
    const s = (secs % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <Loader2 className="w-10 h-10 animate-spin text-primary" />
    </div>
  );

  if (!assessment) return (
    <div className="min-h-screen flex items-center justify-center text-muted-foreground">
      Test not found. Check your link and try again.
    </div>
  );

  if (screen === "already_submitted") return <AlreadySubmittedScreen navigate={navigate} />;
  if (screen === "submitted") return <SubmittedScreen navigate={navigate} />;
  if (screen === "intro") return <IntroScreen assessment={assessment} onStart={startTest} />;

  // Test screen
  const answeredCount = Object.keys(answers).filter(k => answers[k]).length;
  const isUrgent = timeLeft !== null && timeLeft < 120;
  const total = assessment.questions.length;

  return (
    <div className="min-h-screen bg-background">
      {/* Sticky Header */}
      <div className="sticky top-0 z-10 bg-background/95 backdrop-blur border-b border-border/50 px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-sm font-black truncate">{assessment.title}</h1>
          <p className="text-xs text-muted-foreground">{answeredCount}/{total} answered</p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          {/* Progress bar */}
          <div className="hidden sm:flex items-center gap-2">
            <div className="w-24 h-1.5 bg-secondary rounded-full overflow-hidden">
              <div
                className="h-full bg-purple-500 rounded-full transition-all"
                style={{ width: `${total > 0 ? (answeredCount / total) * 100 : 0}%` }}
              />
            </div>
          </div>
          {/* Timer */}
          <Badge className={`font-mono font-black text-sm px-3 py-1.5 border ${isUrgent ? "bg-red-500/10 text-red-500 border-red-500/30 animate-pulse" : "bg-secondary border-border"}`}>
            <Clock className="w-3.5 h-3.5 mr-1.5" />
            {timeLeft !== null ? formatTime(timeLeft) : "--:--"}
          </Badge>
          <Button
            onClick={handleSubmit}
            disabled={submitting}
            size="sm"
            className="rounded-xl bg-purple-500 hover:bg-purple-600 font-black gap-1.5"
          >
            {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <ChevronRight className="w-4 h-4" />}
            Submit
          </Button>
        </div>
      </div>

      {/* Questions */}
      <div className="max-w-2xl mx-auto py-8 px-4 sm:px-6 space-y-6">
        {assessment.questions.length === 0 ? (
          <div className="text-center p-12 rounded-3xl border border-dashed border-border text-muted-foreground text-sm">
            This test has no questions yet. Please inform your recruiter.
          </div>
        ) : assessment.questions.map((q, idx) => (
          <div
            key={q.id}
            className="p-5 sm:p-6 rounded-2xl border border-border/50 bg-card shadow-sm space-y-4"
            style={{ animationDelay: `${idx * 40}ms` }}
          >
            <div className="flex items-start gap-3">
              <span className="mt-0.5 shrink-0 w-6 h-6 rounded-full bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-[11px] font-black text-purple-500">
                {idx + 1}
              </span>
              <div className="flex-1">
                <p className="font-semibold text-sm leading-relaxed">{q.text}</p>
                <p className="text-[10px] text-muted-foreground mt-1 uppercase font-bold">
                  {q.type === "mcq" ? "Multiple choice — pick one" : "Written answer — explain in detail"}
                </p>
              </div>
            </div>

            {q.type === "mcq" ? (
              <div className="grid gap-2 pl-9">
                {(q.options || []).map((opt) => (
                  <button
                    key={opt}
                    onClick={() => handleAnswer(q.id, opt)}
                    className={`w-full text-left px-4 py-3 rounded-xl border text-sm font-medium transition-all ${
                      answers[q.id] === opt
                        ? "border-purple-500 bg-purple-500/10 text-purple-700 dark:text-purple-300 font-bold"
                        : "border-border hover:border-purple-400/50 hover:bg-purple-500/5"
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            ) : (
              <Textarea
                placeholder="Write your answer here. Be clear and specific — your answer is AI-reviewed."
                className="rounded-xl min-h-[110px] border-border/50 resize-y pl-9 ml-0"
                style={{ marginLeft: "0" }}
                value={answers[q.id] || ""}
                onChange={(e) => handleAnswer(q.id, e.target.value)}
              />
            )}

            {answers[q.id] && (
              <p className="text-xs text-emerald-500 font-bold flex items-center gap-1.5 pl-9">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Answered
              </p>
            )}
          </div>
        ))}

        {assessment.questions.length > 0 && (
          <div className="flex justify-center pt-2 pb-8">
            <Button
              size="lg"
              onClick={handleSubmit}
              disabled={submitting}
              className="rounded-2xl bg-purple-500 hover:bg-purple-600 font-black gap-2 px-8"
            >
              {submitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <CheckCircle2 className="w-5 h-5" />}
              {submitting ? "Submitting..." : "Submit Test"}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default AssessmentTake;
