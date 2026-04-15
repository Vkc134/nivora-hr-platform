import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Loader2, CheckCircle2, ArrowLeft, Star, Brain } from "lucide-react";
import { Label } from "@/components/ui/label";

const ScoreBadge = ({ score }) => {
  if (score === null || score === undefined) return <Badge variant="outline">Not graded</Badge>;
  const color = score >= 8 ? "text-emerald-500 bg-emerald-500/10 border-emerald-500/20"
    : score >= 5 ? "text-amber-500 bg-amber-500/10 border-amber-500/20"
    : "text-red-500 bg-red-500/10 border-red-500/20";
  return <Badge className={`font-black border ${color}`}>{score}/10</Badge>;
};

const AssessmentReview = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [assessment, setAssessment] = useState(null);
  const [submission, setSubmission] = useState(null);
  const [loading, setLoading] = useState(true);
  const [hrScore, setHrScore] = useState("");
  const [hrFeedback, setHrFeedback] = useState("");
  const [saving, setSaving] = useState(false);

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
    <div className="min-h-screen flex items-center justify-center">
      <Loader2 className="w-10 h-10 animate-spin text-primary" />
    </div>
  );

  if (!assessment || !submission) return (
    <div className="min-h-screen flex items-center justify-center text-muted-foreground">
      No submission found for this assessment.
    </div>
  );

  const questionMap = Object.fromEntries((assessment.questions || []).map((q) => [q.id, q]));
  const totalAiScore = (submission.graded_answers || []).reduce((sum, a) => sum + (a.ai_score || 0), 0);
  const maxScore = (assessment.questions || []).length * 10;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-background/90 backdrop-blur border-b border-border/50 px-6 py-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)} className="rounded-xl h-9 w-9">
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div>
            <h1 className="text-lg font-black flex items-center gap-2">
              <Brain className="w-5 h-5 text-purple-500" />
              Review: {assessment.title}
            </h1>
            <p className="text-xs text-muted-foreground">AI-graded submission — total AI score: {totalAiScore}/{maxScore}</p>
          </div>
        </div>
        {submission.status === "reviewed" && (
          <Badge className="bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 font-black">
            <CheckCircle2 className="w-3 h-3 mr-1" />
            Reviewed
          </Badge>
        )}
      </div>

      <div className="max-w-3xl mx-auto py-10 px-6 space-y-8">
        {/* Graded Answers */}
        {(submission.graded_answers || []).map((ga, idx) => (
          <div key={ga.question_id} className="p-6 rounded-2xl border border-border/50 bg-card shadow-sm space-y-4">
            <div className="flex items-start justify-between gap-3">
              <p className="font-bold text-sm"><span className="text-purple-500 font-black mr-2">Q{idx + 1}.</span>{ga.question_text}</p>
              <ScoreBadge score={ga.ai_score} />
            </div>

            <div className="p-4 rounded-xl bg-secondary/30 border border-border/30">
              <p className="text-[10px] font-black text-muted-foreground/60 uppercase tracking-widest mb-1.5">Candidate's Answer</p>
              <p className="text-sm text-foreground/90 leading-relaxed whitespace-pre-wrap">{ga.answer_text || <span className="italic text-muted-foreground">No answer provided</span>}</p>
            </div>

            {ga.question_type === "mcq" && (
              <div className={`flex items-center gap-2 text-sm font-bold ${ga.is_correct ? "text-emerald-500" : "text-red-500"}`}>
                <CheckCircle2 className="w-4 h-4" />
                {ga.is_correct ? "Correct" : `Incorrect — ${ga.ai_feedback}`}
              </div>
            )}

            {ga.question_type === "open_ended" && ga.ai_feedback && (
              <div className="p-3 rounded-xl bg-blue-500/5 border border-blue-500/10 flex gap-3 items-start">
                <Brain className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                <p className="text-xs text-blue-600 dark:text-blue-300 font-medium leading-relaxed">{ga.ai_feedback}</p>
              </div>
            )}
          </div>
        ))}

        {/* HR Override Panel */}
        <div className="p-6 rounded-2xl border border-purple-500/20 bg-purple-500/5 space-y-4">
          <h3 className="text-sm font-black uppercase tracking-widest flex items-center gap-2">
            <Star className="w-4 h-4 text-purple-500" />
            HR Final Review
          </h3>
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest opacity-60">Final Score (0–{maxScore})</Label>
              <Input
                type="number"
                min={0}
                max={maxScore}
                placeholder={`e.g. ${Math.round(totalAiScore * 0.8)}`}
                value={hrScore}
                onChange={(e) => setHrScore(e.target.value)}
                className="rounded-xl"
              />
            </div>
            <div className="sm:col-span-2 space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest opacity-60">Feedback to Candidate</Label>
              <Textarea
                placeholder="Write overall feedback..."
                className="rounded-xl min-h-[100px]"
                value={hrFeedback}
                onChange={(e) => setHrFeedback(e.target.value)}
              />
            </div>
          </div>
          <div className="flex justify-end">
            <Button
              onClick={handleFinalize}
              disabled={saving}
              className="rounded-xl bg-purple-500 hover:bg-purple-600 font-black gap-2"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
              Finalize Review
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AssessmentReview;
