import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle, XCircle, Download, ArrowLeft, Loader2, TrendingUp, AlertTriangle, Lightbulb } from "lucide-react";
import { motion } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import jsPDF from "jspdf";

interface QuestionResult {
  correct: boolean;
  wellDone: string;
  needsImprovement: string;
  areasToImprove: string;
  studyTips: string;
}

export default function Results() {
  const { sessionId } = useParams();
  const { user } = useAuth();
  const [session, setSession] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase
      .from("study_sessions")
      .select("*")
      .eq("id", sessionId)
      .single()
      .then(({ data }) => {
        setSession(data);
        setLoading(false);
      });
  }, [sessionId]);

  const downloadPDF = () => {
    if (!session) return;

    const doc = new jsPDF();
    const questions = session.questions as any[];
    const answers = session.answers as Record<number, string>;
    const results = session.results as QuestionResult[];
    const userName = user?.user_metadata?.full_name || user?.email || "Student";
    const date = new Date().toLocaleDateString();

    let y = 20;
    doc.setFontSize(20);
    doc.setTextColor(16, 185, 129);
    doc.text("SmartStudy - Results Report", 20, y);
    y += 12;

    doc.setFontSize(11);
    doc.setTextColor(100, 100, 100);
    doc.text(`Student: ${userName}`, 20, y);
    y += 7;
    doc.text(`Date: ${date}`, 20, y);
    y += 7;
    doc.text(`Score: ${session.score}%`, 20, y);
    y += 14;

    questions.forEach((q: any, i: number) => {
      if (y > 260) { doc.addPage(); y = 20; }

      const result = results[i];
      doc.setFontSize(11);
      doc.setTextColor(40, 40, 40);
      const qLines = doc.splitTextToSize(`Q${i + 1}: ${q.question}`, 170);
      doc.text(qLines, 20, y);
      y += qLines.length * 6;

      doc.setFontSize(10);
      doc.setTextColor(80, 80, 80);
      doc.text(`Your Answer: ${answers[q.id] || "Not answered"}`, 25, y);
      y += 6;
      doc.text(`Correct Answer: ${q.correctAnswer}`, 25, y);
      y += 6;

      doc.setTextColor(result?.correct ? 16 : 220, result?.correct ? 185 : 38, result?.correct ? 129 : 38);
      doc.text(result?.correct ? "✓ Correct" : "✗ Incorrect", 25, y);
      y += 8;

      if (result) {
        doc.setTextColor(80, 80, 80);
        const feedback = doc.splitTextToSize(`Feedback: ${result.wellDone} ${result.needsImprovement}`, 160);
        doc.text(feedback, 25, y);
        y += feedback.length * 5 + 8;
      }
    });

    doc.save(`SmartStudy_Results_${date}.pdf`);
  };

  if (loading) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-10 w-10 animate-spin text-primary" />
        </div>
      </AppLayout>
    );
  }

  if (!session) {
    return (
      <AppLayout>
        <div className="text-center py-20">
          <p className="text-muted-foreground">Session not found</p>
          <Link to="/dashboard"><Button className="mt-4">Back to Dashboard</Button></Link>
        </div>
      </AppLayout>
    );
  }

  const questions = (session.questions || []) as any[];
  const answers = (session.answers || {}) as Record<number, string>;
  const results = (session.results || []) as QuestionResult[];
  const score = session.score || 0;

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto space-y-8 relative z-10 pt-4">
        {/* Background ambient glow */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/5 rounded-full blur-[100px] -mr-40 -mt-20 pointer-events-none" />

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-medium uppercase tracking-wider mx-auto">
            <TrendingUp className="h-3 w-3" /> Performance
          </div>
          <h1 className="font-heading text-4xl md:text-5xl font-bold tracking-tight">Your Results</h1>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Here's a detailed breakdown of your assessment.
          </p>
        </motion.div>

        {/* Score Card */}
        <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="relative">
          <div className={`absolute inset-0 blur-3xl rounded-full opacity-20 -z-10 ${score >= 70 ? "bg-primary" : score >= 40 ? "bg-accent" : "bg-destructive"}`} />
          <Card className={`glass shadow-glow overflow-hidden relative border-t-4 ${score >= 70 ? "border-t-primary border-x-white/5 border-b-white/5" : score >= 40 ? "border-t-accent border-x-white/5 border-b-white/5" : "border-t-destructive border-x-white/5 border-b-white/5"}`}>
            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-5 mix-blend-overlay" />
            <CardContent className="py-12 md:py-16 text-center relative z-10">
              <div className={`text-7xl md:text-8xl font-heading font-extrabold tracking-tighter drop-shadow-lg ${score >= 70 ? "text-primary text-glow-primary" : score >= 40 ? "text-accent text-glow-accent" : "text-destructive text-glow-destructive"}`}>
                {score}%
              </div>
              <p className="text-xl md:text-2xl font-medium mt-4 text-foreground/90">
                {score >= 70 ? "Excellent work!" : score >= 40 ? "Good effort, keep studying!" : "More practice needed"}
              </p>
              <div className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-sm font-medium">
                <span className="text-primary">{results.filter((r) => r.correct).length}</span> correct out of <span className="text-foreground">{questions.length}</span>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Per-question results */}
        <div className="space-y-6">
          <h3 className="font-heading text-2xl font-bold">Detailed Analysis</h3>
          {questions.map((q: any, i: number) => {
            const result = results[i];
            const isCorrect = result?.correct;
            return (
              <motion.div key={q.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                <Card className={`glass shadow-soft overflow-hidden transition-all border-l-4 ${isCorrect ? "border-l-primary border-y-white/5 border-r-white/5 hover:border-r-primary/30 hover:border-y-primary/30" : "border-l-destructive border-y-white/5 border-r-white/5 hover:border-r-destructive/30 hover:border-y-destructive/30"}`}>
                  <CardHeader className="pb-4 bg-white/5">
                    <CardTitle className="text-lg md:text-xl leading-relaxed flex items-start gap-3 text-foreground/90">
                      {isCorrect ? (
                        <CheckCircle className="h-6 w-6 text-primary mt-0.5 shrink-0" />
                      ) : (
                        <XCircle className="h-6 w-6 text-destructive mt-0.5 shrink-0" />
                      )}
                      <span>{q.question}</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-6 space-y-6">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className={`rounded-xl p-4 border ${isCorrect ? 'bg-primary/5 border-primary/20' : 'bg-destructive/5 border-destructive/20'}`}>
                        <p className={`text-xs font-semibold uppercase tracking-wider mb-2 ${isCorrect ? 'text-primary/80' : 'text-destructive/80'}`}>Your Answer</p>
                        <p className="font-medium text-base">{answers[q.id] || "Not answered"}</p>
                      </div>
                      <div className="bg-primary/10 rounded-xl p-4 border border-primary/30">
                        <p className="text-primary/80 text-xs font-semibold uppercase tracking-wider mb-2">Correct Answer</p>
                        <p className="font-medium text-primary text-base">{q.correctAnswer}</p>
                      </div>
                    </div>

                    {result && (
                      <div className="space-y-3 pt-4 border-t border-white/10">
                        {result.wellDone && (
                          <div className="flex gap-3 bg-primary/5 p-3 rounded-lg border border-primary/10">
                            <CheckCircle className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                            <span className="text-sm leading-relaxed">{result.wellDone}</span>
                          </div>
                        )}
                        {result.needsImprovement && (
                          <div className="flex gap-3 bg-accent/5 p-3 rounded-lg border border-accent/10">
                            <AlertTriangle className="h-5 w-5 text-accent shrink-0 mt-0.5" />
                            <span className="text-sm leading-relaxed">{result.needsImprovement}</span>
                          </div>
                        )}
                        {result.studyTips && (
                          <div className="flex gap-3 bg-purple-500/5 p-3 rounded-lg border border-purple-500/10">
                            <Lightbulb className="h-5 w-5 text-purple-400 shrink-0 mt-0.5" />
                            <span className="text-sm leading-relaxed">{result.studyTips}</span>
                          </div>
                        )}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-4 pt-6 pb-10">
          <Button onClick={downloadPDF} className="gap-2 flex-1 h-14 text-base font-semibold bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg transition-transform hover:scale-[1.02]">
            <Download className="h-5 w-5" /> Download Results PDF
          </Button>
          <Link to="/analyze" className="flex-1">
            <Button variant="outline" className="gap-2 w-full h-14 text-base font-semibold border-white/10 hover:bg-white/5 transition-transform hover:scale-[1.02]">
              <ArrowLeft className="h-5 w-5" /> Analyze New Content
            </Button>
          </Link>
        </div>
      </div>
    </AppLayout>
  );
}
