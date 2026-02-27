import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Upload, FileText, Brain, Loader2, BookOpen, Lightbulb, Wrench, Search, Scale, Sparkles, ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import * as pdfjsLib from "pdfjs-dist";

pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js`;

const bloomLevels = [
  { key: "remember", label: "Remember", icon: BookOpen, description: "Key facts, terms, definitions" },
  { key: "understand", label: "Understand", icon: Lightbulb, description: "Explanations, summaries" },
  { key: "apply", label: "Apply", icon: Wrench, description: "Real-world applications" },
  { key: "analyze", label: "Analyze", icon: Search, description: "Breakdowns, comparisons" },
  { key: "evaluate", label: "Evaluate", icon: Scale, description: "Critical thinking, judgements" },
  { key: "create", label: "Create", icon: Sparkles, description: "Projects, synthesis, creative ideas" },
] as const;

export default function Analyze() {
  const { user, deductCredits, credits } = useAuth();
  const navigate = useNavigate();
  const fileRef = useRef<HTMLInputElement>(null);
  const [text, setText] = useState("");
  const [analyzing, setAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<Record<string, string> | null>(null);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState("remember");

  const extractPdfText = async (file: File): Promise<string> => {
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    let fullText = "";
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      fullText += content.items.map((item: any) => item.str).join(" ") + "\n";
    }
    return fullText;
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type !== "application/pdf") {
      toast.error("Please upload a PDF file");
      return;
    }
    try {
      toast.info("Extracting text from PDF...");
      const extracted = await extractPdfText(file);
      if (extracted.trim().length < 50) {
        toast.error("Could not extract enough text from this PDF");
        return;
      }
      setText(extracted);
      toast.success("PDF text extracted successfully!");
    } catch {
      toast.error("Failed to read PDF file");
    }
  };

  const handleAnalyze = async () => {
    if (text.trim().length < 50) {
      toast.error("Please enter at least 50 characters of content");
      return;
    }

    if (credits < 4) {
      toast.error("Insufficient Credits", {
        description: "You need 4 credits to analyze content. Please upgrade your plan.",
      });
      navigate("/plans");
      return;
    }

    setAnalyzing(true);
    try {
      const { data, error } = await supabase.functions.invoke("analyze-content", {
        body: { content: text, type: "bloom" },
      });

      if (error) throw error;

      setAnalysis(data.analysis);

      // Save session
      const { data: session, error: sessionError } = await supabase
        .from("study_sessions")
        .insert({
          user_id: user!.id,
          content_text: text.substring(0, 10000),
          bloom_analysis: data.analysis,
          status: "analyzed",
        })
        .select("id")
        .single();

      if (sessionError) throw sessionError;
      setSessionId(session.id);

      const success = deductCredits(4);
      if (success) {
        toast.success("Content analyzed successfully (-4 Credits)");
      } else {
        toast.success("Content analyzed successfully!");
      }

    } catch (err: any) {
      toast.error(err.message || "Analysis failed");
    } finally {
      setAnalyzing(false);
    }
  };

  const handleGenerateQuestions = async () => {
    if (!sessionId) return;
    navigate(`/quiz/${sessionId}`);
  };

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="font-heading text-3xl font-bold">Content Analysis</h1>
          <p className="text-muted-foreground mt-1">Upload or paste your study material for AI-powered Bloom's Taxonomy analysis</p>
        </motion.div>

        {!analysis ? (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            <Card className="glass shadow-glow border-white/5 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl -mr-32 -mt-32 pointer-events-none" />
              <CardHeader>
                <CardTitle className="font-heading text-2xl flex items-center gap-3">
                  <div className="bg-primary/20 p-2 rounded-xl">
                    <Brain className="h-6 w-6 text-primary" />
                  </div>
                  Input Study Content
                </CardTitle>
                <CardDescription className="text-muted-foreground text-base">Upload a PDF or paste your study text</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex flex-col sm:flex-row gap-4">
                  <input ref={fileRef} type="file" accept=".pdf" className="hidden" onChange={handleFileUpload} />
                  <Button variant="outline" onClick={() => fileRef.current?.click()} className="gap-2 h-12 px-6 border-primary/30 hover:bg-primary/10 hover:text-primary transition-colors">
                    <Upload className="h-5 w-5" /> Upload PDF
                  </Button>
                  {text && (
                    <div className="flex items-center gap-2 px-4 py-2 bg-white/5 rounded-lg border border-white/10">
                      <FileText className="h-4 w-4 text-primary" />
                      <span className="text-sm font-medium">{text.length} characters loaded</span>
                    </div>
                  )}
                </div>

                <Textarea
                  placeholder="Or paste your study content here... (minimum 50 characters)"
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  className="min-h-[250px] font-body bg-background/50 border-white/10 focus-visible:ring-primary text-base p-4"
                />

                <Button onClick={handleAnalyze} disabled={analyzing || text.trim().length < 50} className="w-full gap-2 h-14 text-lg font-semibold bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg transition-transform hover:scale-[1.02]" size="lg">
                  {analyzing ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" /> Analyzing with AI...
                    </>
                  ) : (
                    <>
                      <Brain className="h-5 w-5" /> Analyze Content
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        ) : (
          <AnimatePresence>
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
              <Card className="glass shadow-glow border-white/5 overflow-hidden">
                <CardHeader className="bg-primary/5 border-b border-white/5">
                  <CardTitle className="font-heading text-2xl flex items-center gap-3">
                    <div className="bg-primary/20 p-2 rounded-xl">
                      <Brain className="h-6 w-6 text-primary" />
                    </div>
                    Bloom's Taxonomy Analysis
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-6">
                  <Tabs value={activeTab} onValueChange={setActiveTab}>
                    <TabsList className="grid grid-cols-3 md:grid-cols-6 mb-8 h-auto p-1 bg-background/50 border border-white/5 rounded-xl">
                      {bloomLevels.map((level) => (
                        <TabsTrigger key={level.key} value={level.key} className="text-xs md:text-sm py-2.5 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-lg rounded-lg transition-all">
                          {level.label}
                        </TabsTrigger>
                      ))}
                    </TabsList>
                    <div className="bg-background/40 border border-white/5 p-6 rounded-2xl">
                      {bloomLevels.map((level) => (
                        <TabsContent key={level.key} value={level.key} className="mt-0">
                          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
                            <div className="flex items-center gap-3 mb-4">
                              <div className="rounded-xl p-2.5 bg-primary/20 border border-primary/30">
                                <level.icon className="h-6 w-6 text-primary" />
                              </div>
                              <div>
                                <h3 className="font-heading font-bold text-xl">{level.label}</h3>
                                <p className="text-sm text-primary/80">{level.description}</p>
                              </div>
                            </div>
                            <div className="prose prose-invert max-w-none text-foreground leading-relaxed whitespace-pre-wrap">
                              {analysis[level.key] || "No data available for this level."}
                            </div>
                          </motion.div>
                        </TabsContent>
                      ))}
                    </div>
                  </Tabs>
                </CardContent>
              </Card>

              <Card className="relative overflow-hidden border-0 shadow-glow bg-gradient-to-r from-primary/90 to-primary/60">
                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10 mix-blend-overlay" />
                <div className="absolute -right-20 -top-20 w-64 h-64 bg-white/20 rounded-full blur-3xl" />

                <CardContent className="relative z-10 p-8 md:p-10 flex flex-col sm:flex-row items-center justify-between gap-6">
                  <div className="text-center sm:text-left">
                    <h3 className="font-heading text-3xl font-bold text-white">Ready to Test Your Knowledge?</h3>
                    <p className="text-white/80 text-lg mt-2">Generate AI-powered questions based on your content</p>
                  </div>
                  <Button size="lg" onClick={handleGenerateQuestions} className="bg-white text-primary hover:bg-white/90 gap-2 font-bold h-14 px-8 text-base shadow-lg transition-transform hover:scale-105 shrink-0">
                    Generate Questions <ArrowRight className="h-5 w-5" />
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          </AnimatePresence>
        )}
      </div>
    </AppLayout>
  );
}
