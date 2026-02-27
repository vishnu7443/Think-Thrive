import { useAuth } from "@/contexts/AuthContext";
import { AppLayout } from "@/components/layout/AppLayout";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Brain, FileText, BarChart3, Sparkles, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.1 } },
};
const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 },
};

export default function Dashboard() {
  const { user } = useAuth();
  const [sessionCount, setSessionCount] = useState(0);

  useEffect(() => {
    if (user) {
      supabase
        .from("study_sessions")
        .select("*", { count: "exact", head: true })
        .eq("user_id", user.id)
        .then(({ count }) => setSessionCount(count ?? 0));
    }
  }, [user]);

  const firstName = user?.user_metadata?.full_name?.split(" ")[0] || "Student";

  return (
    <AppLayout>
      <div className="max-w-5xl mx-auto space-y-10 relative z-10 pt-4">
        {/* Hero */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-medium uppercase tracking-wider">
            <Sparkles className="h-3 w-3" /> Dashboard
          </div>
          <h1 className="font-heading text-4xl md:text-5xl font-bold tracking-tight">
            Welcome back, <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-primary font-extrabold">{firstName}</span> 👋
          </h1>
          <p className="text-muted-foreground text-lg max-w-2xl">
            Ready to study smarter? Upload content and let AI guide your learning.
          </p>
        </motion.div>

        {/* Quick Actions */}
        <motion.div variants={container} initial="hidden" animate="show" className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <motion.div variants={item}>
            <Link to="/analyze">
              <Card className="group h-full cursor-pointer glass shadow-soft hover:shadow-glow transition-all hover:-translate-y-1 border-white/5 hover:border-primary/50 overflow-hidden relative">
                <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-2xl -mr-16 -mt-16 transition-all group-hover:bg-primary/20" />
                <CardHeader className="pb-4">
                  <div className="bg-primary/20 border border-primary/30 rounded-xl p-3 w-fit mb-4">
                    <Brain className="h-6 w-6 text-primary" />
                  </div>
                  <CardTitle className="font-heading text-xl flex items-center justify-between">
                    Analyze Content
                    <ArrowRight className="h-5 w-5 opacity-0 group-hover:opacity-100 transition-all -translate-x-2 group-hover:translate-x-0 text-primary" />
                  </CardTitle>
                  <CardDescription className="text-muted-foreground text-sm mt-2 leading-relaxed">
                    Upload a PDF or paste text for AI-powered Bloom's Taxonomy analysis
                  </CardDescription>
                </CardHeader>
              </Card>
            </Link>
          </motion.div>

          <motion.div variants={item}>
            <Card className="h-full glass shadow-soft border-white/5 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/10 rounded-full blur-2xl -mr-16 -mt-16" />
              <CardHeader className="pb-4">
                <div className="bg-purple-500/20 border border-purple-500/30 rounded-xl p-3 w-fit mb-4">
                  <Sparkles className="h-6 w-6 text-purple-400" />
                </div>
                <CardTitle className="font-heading text-xl">AI-Powered</CardTitle>
                <CardDescription className="text-muted-foreground text-sm mt-2 leading-relaxed">
                  Questions generated from your content with detailed feedback
                </CardDescription>
              </CardHeader>
            </Card>
          </motion.div>

          <motion.div variants={item}>
            <Card className="h-full glass shadow-soft border-white/5 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-2xl -mr-16 -mt-16" />
              <CardHeader className="pb-4">
                <div className="bg-emerald-500/20 border border-emerald-500/30 rounded-xl p-3 w-fit mb-4">
                  <BarChart3 className="h-6 w-6 text-emerald-400" />
                </div>
                <CardTitle className="font-heading text-xl">Track Progress</CardTitle>
                <CardDescription className="text-muted-foreground text-sm mt-2 leading-relaxed">
                  {sessionCount > 0
                    ? `You've completed ${sessionCount} study session${sessionCount > 1 ? "s" : ""}`
                    : "Start your first study session today"}
                </CardDescription>
              </CardHeader>
            </Card>
          </motion.div>
        </motion.div>

        {/* CTA */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
          <Card className="relative overflow-hidden border-0 shadow-glow bg-gradient-to-r from-primary/90 to-primary/60">
            {/* Ambient background patterns for the banner */}
            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10 mix-blend-overlay" />
            <div className="absolute -right-20 -top-20 w-64 h-64 bg-white/20 rounded-full blur-3xl" />

            <CardContent className="relative z-10 p-8 md:p-10 flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="text-center md:text-left">
                <h2 className="font-heading text-3xl font-bold text-white">Start Studying Now</h2>
                <p className="text-white/80 mt-2 max-w-lg text-lg">Upload your study material and get AI-powered insights in seconds</p>
              </div>
              <Link to="/analyze" className="shrink-0">
                <Button size="lg" className="bg-white text-primary hover:bg-white/90 gap-2 font-bold h-14 px-8 text-base shadow-lg transition-transform hover:scale-105">
                  <FileText className="h-5 w-5" />
                  Analyze Content
                </Button>
              </Link>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </AppLayout>
  );
}
