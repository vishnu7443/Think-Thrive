import { useState, useEffect } from "react";
import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Loader2, CheckCircle, XCircle, ArrowRight, Send } from "lucide-react";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";

interface Question {
  id: number;
  type: "mcq" | "short";
  question: string;
  options?: string[];
  correctAnswer: string;
}

interface QuestionFeedback {
  correct: boolean;
  wellDone: string;
  needsImprovement: string;
  areasToImprove: string;
  studyTips: string;
}

export default function Quiz() {
  const { sessionId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const numQuestions = searchParams.get("num") || "10";
  const difficulty = searchParams.get("diff") || "Intermediate";
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [currentIdx, setCurrentIdx] = useState(0);

  useEffect(() => {
    generateQuestions();
  }, [sessionId]);

  const generateQuestions = async () => {
    try {
      const { data: session } = await supabase
        .from("study_sessions")
        .select("content_text, bloom_analysis")
        .eq("id", sessionId)
        .single();

      if (!session) throw new Error("Session not found");

      const { data, error } = await supabase.functions.invoke("analyze-content", {
        body: {
          content: session.content_text,
          bloomAnalysis: session.bloom_analysis,
          type: "questions",
          numQuestions,
          difficulty,
        },
      });

      if (error) throw error;
      if (!data.questions || data.questions.length === 0) {
        throw new Error("AI failed to generate questions. Please try again.");
      }
      setQuestions(data.questions);
    } catch (err: any) {
      toast.error(err.message || "Failed to generate questions");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    const unanswered = questions.filter((q) => !answers[q.id]);
    if (unanswered.length > 0) {
      toast.error(`Please answer all ${unanswered.length} remaining question(s)`);
      return;
    }

    setSubmitting(true);
    try {
      const { data, error } = await supabase.functions.invoke("analyze-content", {
        body: {
          type: "evaluate",
          questions,
          answers,
        },
      });

      if (error) throw error;

      // Save results
      const score = data.results.filter((r: QuestionFeedback) => r.correct).length;
      await supabase
        .from("study_sessions")
        .update({
          questions: questions as any,
          answers: answers as any,
          results: data.results as any,
          score: Math.round((score / questions.length) * 100),
          status: "completed",
        })
        .eq("id", sessionId);

      navigate(`/results/${sessionId}`);
    } catch (err: any) {
      toast.error(err.message || "Failed to evaluate answers");
    } finally {
      setSubmitting(false);
    }
  };

  const q = questions[currentIdx];

  if (loading) {
    return (
      <AppLayout>
        <div className="flex flex-col items-center justify-center py-20 gap-4">
          <Loader2 className="h-10 w-10 animate-spin text-primary" />
          <p className="text-muted-foreground font-heading text-lg text-center px-4">
            Generating {numQuestions} {difficulty} questions from your content...
          </p>
          <p className="text-xs text-muted-foreground">(This may take a minute for larger question counts)</p>
        </div>
      </AppLayout>
    );
  }

  if (questions.length === 0) {
    return (
      <AppLayout>
        <div className="flex flex-col items-center justify-center py-20 gap-4 text-center">
          <XCircle className="h-12 w-12 text-destructive opacity-50" />
          <h2 className="text-2xl font-bold font-heading">Failed to load questions</h2>
          <p className="text-muted-foreground max-w-md">There was an issue generating your quiz. This can happen with very large requests.</p>
          <Button onClick={generateQuestions} className="mt-4 bg-primary hover:bg-primary/90">
            Retry Generation
          </Button>
        </div>
      </AppLayout>
    )
  }

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto space-y-8 relative z-10 pt-4">
        {/* Background ambient glow */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/5 rounded-full blur-[100px] -mr-40 -mt-20 pointer-events-none" />

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-medium uppercase tracking-wider">
            Assessment
          </div>
          <h1 className="font-heading text-4xl font-bold tracking-tight">Knowledge Check</h1>
          <p className="text-muted-foreground text-lg">
            Question <span className="text-primary font-bold">{currentIdx + 1}</span> of {questions.length}
          </p>

          {/* Progress bar */}
          <div className="mt-4 h-2.5 bg-white/5 border border-white/10 rounded-full overflow-hidden shadow-inner">
            <motion.div
              className="h-full bg-gradient-to-r from-blue-500 to-primary rounded-full relative"
              initial={{ width: 0 }}
              animate={{ width: `${((Object.keys(answers).length) / questions.length) * 100}%` }}
              transition={{ duration: 0.4, ease: "easeOut" }}
            >
              <div className="absolute top-0 right-0 bottom-0 left-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-20 mix-blend-overlay" />
            </motion.div>
          </div>
        </motion.div>

        {q && (
          <motion.div key={q.id} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.4, type: "spring", stiffness: 100 }}>
            <Card className="glass shadow-glow border-white/10 overflow-hidden relative">
              <div className="absolute -left-20 -top-20 w-40 h-40 bg-primary/10 rounded-full blur-3xl" />
              <CardHeader className="bg-primary/5 border-b border-white/5 pb-6">
                <CardTitle className="font-heading text-xl md:text-2xl leading-relaxed font-semibold text-foreground/90">
                  {q.question}
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-8">
                {q.type === "mcq" && q.options ? (
                  <RadioGroup
                    value={answers[q.id] || ""}
                    onValueChange={(val) => setAnswers({ ...answers, [q.id]: val })}
                    className="space-y-4"
                  >
                    {q.options.map((opt, i) => (
                      <div key={i} className={`flex items-center gap-4 p-4 rounded-xl border transition-all cursor-pointer ${answers[q.id] === opt ? 'bg-primary/10 border-primary text-primary shadow-[0_0_15px_rgba(59,130,246,0.15)]' : 'bg-background/40 border-white/10 hover:border-primary/40 hover:bg-white/5'}`}>
                        <RadioGroupItem value={opt} id={`q${q.id}-opt${i}`} className="border-white/20 data-[state=checked]:border-primary" />
                        <Label htmlFor={`q${q.id}-opt${i}`} className="cursor-pointer flex-1 text-base leading-relaxed">{opt}</Label>
                      </div>
                    ))}
                  </RadioGroup>
                ) : (
                  <Input
                    placeholder="Type your answer here..."
                    value={answers[q.id] || ""}
                    onChange={(e) => setAnswers({ ...answers, [q.id]: e.target.value })}
                    className="h-14 text-lg bg-background/50 border-white/10 focus-visible:ring-primary shadow-inner"
                  />
                )}
              </CardContent>
            </Card>
          </motion.div>
        )}

        <div className="flex justify-between items-center gap-4 pt-4">
          <Button variant="outline" disabled={currentIdx === 0} onClick={() => setCurrentIdx(currentIdx - 1)} className="h-12 px-6 border-white/10 hover:bg-white/5 transition-colors">
            Previous
          </Button>
          {currentIdx < questions.length - 1 ? (
            <Button onClick={() => setCurrentIdx(currentIdx + 1)} className="h-12 px-8 gap-2 bg-white text-primary hover:bg-white/90 font-bold shadow-lg transition-transform hover:scale-105">
              Next <ArrowRight className="h-5 w-5" />
            </Button>
          ) : (
            <Button onClick={handleSubmit} disabled={submitting} className="h-12 px-8 gap-2 bg-primary hover:bg-primary/90 text-primary-foreground font-bold shadow-[0_0_20px_rgba(59,130,246,0.4)] transition-transform hover:scale-105">
              {submitting ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}
              Submit Answers
            </Button>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
