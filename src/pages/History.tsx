import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Loader2, FileText, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";

export default function History() {
  const { user } = useAuth();
  const [sessions, setSessions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      supabase
        .from("study_sessions")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .then(({ data }) => {
          setSessions(data || []);
          setLoading(false);
        });
    }
  }, [user]);


  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto space-y-8 relative z-10 pt-4">
        {/* Background ambient glow */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/5 rounded-full blur-[100px] -mr-40 -mt-20 pointer-events-none" />

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-medium uppercase tracking-wider">
            <FileText className="h-3 w-3" /> Activity
          </div>
          <h1 className="font-heading text-4xl md:text-5xl font-bold tracking-tight">Study History</h1>
          <p className="text-muted-foreground text-lg max-w-2xl">
            Review your past study sessions and track your progress over time.
          </p>
        </motion.div>

        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="h-10 w-10 animate-spin text-primary" />
          </div>
        ) : sessions.length === 0 ? (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <Card className="glass shadow-glow border-white/5 relative overflow-hidden">
              <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-5 mix-blend-overlay" />
              <CardContent className="py-16 text-center relative z-10 flex flex-col items-center">
                <div className="bg-primary/10 p-6 rounded-full mb-6 border border-primary/20 shadow-inner">
                  <FileText className="h-12 w-12 text-primary mx-auto" />
                </div>
                <h3 className="font-heading text-2xl font-bold mb-2">No study sessions yet</h3>
                <p className="text-muted-foreground text-lg mb-8 max-w-md mx-auto">Upload your first document to start generating AI-powered insights and quizzes.</p>
                <Link to="/analyze">
                  <Button className="h-14 px-8 text-base font-bold bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg transition-transform hover:scale-105">
                    Start Your First Session
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </motion.div>
        ) : (
          <div className="space-y-4">
            {sessions.map((s, i) => (
              <motion.div key={s.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                <Card className="glass shadow-soft hover:shadow-glow transition-all border-white/5 hover:border-primary/30 relative overflow-hidden group">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-2xl -mr-16 -mt-16 transition-all group-hover:bg-primary/10 pointer-events-none" />
                  <CardContent className="py-5 sm:py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 relative z-10">
                    <div className="space-y-2 flex-1 min-w-0 pr-4">
                      <p className="font-medium text-base text-foreground/90 truncate">
                        {s.content_text?.substring(0, 100) || "Untitled study session"}...
                      </p>
                      <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                        <Badge variant={s.status === "completed" ? "default" : "secondary"} className={s.status === "completed" ? "bg-primary/20 text-primary hover:bg-primary/30 border-none" : "bg-white/10 text-muted-foreground hover:bg-white/20 border-none"}>
                          {s.status === 'completed' ? 'Completed' : 'Pending Quiz'}
                        </Badge>
                        {s.score !== null && (
                          <span className={`text-sm font-semibold px-2 py-0.5 rounded ${s.score >= 70 ? "text-primary bg-primary/10" : s.score >= 40 ? "text-accent bg-accent/10" : "text-destructive bg-destructive/10"}`}>
                            Score: {s.score}%
                          </span>
                        )}
                        <span className="text-xs text-muted-foreground bg-background/50 px-2 py-1 rounded">
                          {new Date(s.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                        </span>
                      </div>
                    </div>

                    <div className="shrink-0 w-full sm:w-auto flex justify-end">
                      {s.status === "completed" ? (
                        <Link to={`/results/${s.id}`} className="w-full sm:w-auto">
                          <Button variant="outline" className="w-full sm:w-auto gap-2 border-white/10 hover:bg-white/5 hover:text-primary transition-colors">
                            View Results <ArrowRight className="h-4 w-4" />
                          </Button>
                        </Link>
                      ) : s.status === "analyzed" ? (
                        <Link to={`/quiz/${s.id}`} className="w-full sm:w-auto">
                          <Button className="w-full sm:w-auto gap-2 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold shadow-md transition-transform hover:scale-105">
                            Take Quiz <ArrowRight className="h-4 w-4" />
                          </Button>
                        </Link>
                      ) : null}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
