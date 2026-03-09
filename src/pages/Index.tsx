import { Link, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { BookOpen, Brain, FileText, BarChart3, ArrowRight, ShieldCheck, Layers, Link as LinkIcon, FileImage, FileCode, CheckCircle2, Zap } from "lucide-react";
import { motion } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";

export default function Index() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [userCount, setUserCount] = useState<number>(542);

  // Removing automatic redirect to allow users to see the landing page
  /*
  useEffect(() => {
    if (!loading && user) {
      navigate("/dashboard");
    }
  }, [user, loading, navigate]);
  */

  useEffect(() => {
    const fetchUserCount = async () => {
      const { count } = await supabase
        .from('profiles')
        .select('*', { count: 'exact', head: true });

      if (count !== null) {
        setUserCount(542 + count);
      }
    };
    fetchUserCount();

    // Subscribe to new profile inserts to update count in real-time
    const channel = supabase
      .channel('schema-db-changes')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'profiles',
        },
        () => {
          setUserCount((prev) => prev + 1);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const floatAnim = (delay: number) => ({
    animate: {
      y: [-8, 8, -8],
      transition: {
        duration: 4,
        repeat: Infinity,
        ease: "easeInOut" as const,
        delay: delay,
      }
    }
  });

  return (
    <div className="min-h-screen bg-[#0d1117] text-slate-200 relative overflow-x-hidden flex flex-col font-sans">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[600px] bg-primary/10 rounded-[100%] blur-[140px] pointer-events-none" />

      <header className="absolute top-0 w-full z-50 border-b border-white/5 bg-[#0d1117]/50 backdrop-blur-md">
        <div className="container max-w-7xl mx-auto flex h-24 items-center justify-between px-6">
          <div className="flex items-center gap-3">
            <div className="text-primary font-bold text-2xl flex flex-col leading-none">
              <span className="text-xs text-slate-400 font-medium uppercase tracking-widest mb-1">Online</span>
              <span className="flex items-center gap-2 text-white text-xl tracking-tight">
                <Brain className="h-6 w-6 text-primary" /> SmartStudy
              </span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            {user ? (
              <Link to="/dashboard">
                <Button className="hidden md:flex gap-2 bg-primary hover:bg-primary/90 text-white shadow-glow h-10 px-8 rounded-lg font-medium">
                  Dashboard <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            ) : (
              <>
                <Link to="/signin" className="hidden sm:block">
                  <Button variant="ghost" className="h-10 px-6 rounded-lg font-medium text-slate-300 hover:text-white hover:bg-white/5 border border-white/5 bg-[#161b22]/50 backdrop-blur-md">
                    <ArrowRight className="h-4 w-4 mr-2 opacity-50" /> Log in
                  </Button>
                </Link>
                <Link to="/signup">
                  <Button className="bg-[#161b22] hover:bg-[#1f2937] border border-white/10 text-white h-10 px-6 rounded-lg font-medium shadow-md transition-all">
                    <ArrowRight className="h-4 w-4 mr-2 text-primary" /> Sign up
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center justify-start pt-40 pb-20 relative z-10 w-full">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="max-w-4xl mx-auto text-center space-y-6 px-4"
        >
          <h1 className="text-5xl md:text-7xl font-bold leading-[1.1] tracking-tight uppercase text-white">
            WE MAKE <br />
            <span className="text-primary">STUDYING</span> EASY
          </h1>
          <p className="text-lg text-slate-400 max-w-2xl mx-auto leading-relaxed">
            Our AI-powered study software is highly functional and customizable, yet easy to use for all. It's the only tool you'll need to build powerful, high-performing study habits.
          </p>
          <div className="flex justify-center pt-6">
            <Link to={user ? "/dashboard" : "/signup"}>
              <Button size="lg" className="text-base px-10 h-14 rounded-full bg-primary hover:bg-primary/90 text-white shadow-[0_0_30px_rgba(59,130,246,0.5)] font-semibold transition-transform hover:scale-105">
                <BookOpen className="h-5 w-5 mr-2" /> Create Study Plan
              </Button>
            </Link>
          </div>
        </motion.div>

        {/* 3 Steps Process BENTO Grid matching reference layout but dark theme */}
        <div className="w-full max-w-6xl mx-auto mt-24 px-4 pb-20 relative z-20">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">Our Simple<br />3 Steps Process</h2>
            <p className="text-slate-400 max-w-xl mx-auto leading-relaxed">
              Everything you need to accelerate your learning, retain knowledge longer, and study smarter.
            </p>
          </div>

          {/* 3 Columns Layout matching reference */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Step 1 */}
            <div className="bg-[#facc15]/10 border border-[#facc15]/20 rounded-[2rem] p-8 flex flex-col h-[400px]">
              <div className="h-[220px] flex items-center justify-center">
                <div className="grid grid-cols-3 gap-3 bg-[#facc15]/20 p-6 rounded-3xl w-[180px] h-[180px]">
                  {Array.from({ length: 9 }).map((_, i) => (
                    <div key={i} className="w-full h-full rounded-full bg-[#facc15] shadow-[0_4px_10px_rgba(250,204,21,0.3)] flex items-center justify-center">
                      {[FileText, LinkIcon, FileImage, FileCode][i % 4] &&
                        (() => {
                          const Icon = [FileText, LinkIcon, FileImage, FileCode][i % 4];
                          return <Icon className="w-4 h-4 text-[#854d0e]" />;
                        })()}
                    </div>
                  ))}
                </div>
              </div>
              <div className="mt-4">
                <span className="text-sm font-bold text-[#facc15] mb-2 block tracking-widest">001</span>
                <h3 className="text-2xl font-bold text-white mb-2">Upload Content</h3>
                <p className="text-slate-400 text-sm leading-relaxed">Upload your notes, PDFs, or paste links to instantly get started generating material.</p>
              </div>
            </div>

            {/* Step 2 */}
            <div className="bg-[#4f46e5]/10 border border-[#4f46e5]/20 rounded-[2rem] p-8 flex flex-col h-[400px]">
              <div className="h-[220px] flex flex-col justify-center items-center gap-2">
                <div className="bg-[#4f46e5]/20 border border-[#4f46e5]/30 rounded-2xl p-3 flex items-center gap-4 w-full max-w-[240px]">
                  <div className="w-8 h-8 rounded-xl bg-[#4f46e5] flex items-center justify-center shadow-[0_4px_10px_rgba(79,70,229,0.3)]">
                    <Brain className="w-4 h-4 text-white" />
                  </div>
                  <div className="flex flex-col gap-2">
                    <div className="h-2 w-24 bg-[#4f46e5]/40 rounded-full" />
                    <div className="h-2 w-16 bg-[#4f46e5]/20 rounded-full" />
                  </div>
                </div>
                <div className="bg-[#4f46e5]/20 border border-[#4f46e5]/30 rounded-2xl p-3 flex items-center gap-4 w-[90%] max-w-[220px]">
                  <div className="w-8 h-8 rounded-xl bg-[#4f46e5] flex items-center justify-center shadow-[0_4px_10px_rgba(79,70,229,0.3)]">
                    <CheckCircle2 className="w-4 h-4 text-white" />
                  </div>
                  <div className="flex flex-col gap-2">
                    <div className="h-2 w-20 bg-[#4f46e5]/40 rounded-full" />
                    <div className="h-2 w-12 bg-[#4f46e5]/20 rounded-full" />
                  </div>
                </div>
                <div className="bg-[#4f46e5]/20 border border-[#4f46e5]/30 rounded-2xl p-3 flex items-center gap-4 w-[95%] max-w-[230px]">
                  <div className="w-8 h-8 rounded-xl bg-[#4f46e5] flex items-center justify-center shadow-[0_4px_10px_rgba(79,70,229,0.3)]">
                    <Layers className="w-4 h-4 text-white" />
                  </div>
                  <div className="flex flex-col gap-2">
                    <div className="h-2 w-28 bg-[#4f46e5]/40 rounded-full" />
                    <div className="h-2 w-20 bg-[#4f46e5]/20 rounded-full" />
                  </div>
                </div>
              </div>
              <div className="mt-4">
                <span className="text-sm font-bold text-[#4f46e5] mb-2 block tracking-widest">002</span>
                <h3 className="text-2xl font-bold text-white mb-2">AI Processing</h3>
                <p className="text-slate-400 text-sm leading-relaxed">Our deeply trained engine structures and deeply analyzes all the underlying data.</p>
              </div>
            </div>

            {/* Step 3 */}
            <div className="bg-[#e11d48]/10 border border-[#e11d48]/20 rounded-[2rem] p-8 flex flex-col h-[400px]">
              <div className="h-[220px] flex items-end justify-center gap-3 pb-8">
                <div className="w-14 h-24 bg-[#e11d48]/60 rounded-t-2xl shadow-[0_-4px_15px_rgba(225,29,72,0.2)]" />
                <div className="w-14 h-40 bg-[#e11d48] rounded-t-2xl shadow-[0_-4px_15px_rgba(225,29,72,0.4)] flex justify-center pt-4">
                  <BarChart3 className="w-6 h-6 text-white" />
                </div>
                <div className="w-14 h-16 bg-[#e11d48]/40 rounded-t-2xl shadow-[0_-4px_15px_rgba(225,29,72,0.1)]" />
              </div>
              <div className="mt-4">
                <span className="text-sm font-bold text-[#e11d48] mb-2 block tracking-widest">003</span>
                <h3 className="text-2xl font-bold text-white mb-2">Start Tracking</h3>
                <p className="text-slate-400 text-sm leading-relaxed">Review generated quizzes, access summaries, and thoroughly master your subjects.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Bento Grid matching 2nd reference */}
        <div className="w-full max-w-6xl mx-auto px-4 mt-8 mb-32 relative z-20">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 auto-rows-[160px]">
            {/* Big Stat Square */}
            <div className="col-span-1 md:col-span-5 row-span-2 bg-[#facc15] rounded-[2rem] p-8 flex flex-col justify-between text-[#854d0e] shadow-xl">
              <div>
                <h4 className="font-bold text-2xl leading-snug">Flexible Rates, Massive<br />Savings And A Choice For</h4>
              </div>
              <div>
                <span className="text-sm font-bold mb-1 block uppercase tracking-wider text-[#a16207]">Happy</span>
                <div className="text-6xl md:text-7xl font-black mb-1 text-[#422006] tracking-tighter">
                  {userCount >= 1000000 ? `${(userCount / 1000000).toFixed(0)}M+` : userCount.toLocaleString()}
                </div>
                <div className="text-sm font-bold tracking-wide uppercase text-[#a16207]">Global users</div>
              </div>
            </div>

            {/* Dark Quote Box 1 */}
            <div className="col-span-1 md:col-span-4 row-span-2 bg-[#1a1525] border border-white/5 rounded-[2rem] p-8 flex flex-col justify-between shadow-xl">
              <p className="text-white/90 text-[17px] font-medium leading-relaxed italic">
                "SmartStudy fundamentally reshaped how our students prepare. The personalized AI quiz generation is absolutely unmatched."
              </p>
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-primary/20 rounded-full border-2 border-primary flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-6 h-6 text-primary" />
                </div>
                <div className="flex flex-col">
                  <div className="text-white font-bold text-sm">ASWIN</div>
                  <div className="text-primary text-[10px] font-bold tracking-widest uppercase mt-0.5">DIRECTOR OF BYTE BLAZERS</div>
                </div>
              </div>
            </div>

            {/* Pink Followers Box */}
            <div className="col-span-1 md:col-span-3 row-span-1 bg-[#e11d48] rounded-[2rem] p-6 flex flex-col justify-center items-center text-center text-white shadow-xl">
              <div className="text-[2.75rem] font-black mb-1 tracking-tighter">156M+</div>
              <div className="text-xs font-semibold text-white/80 uppercase tracking-widest">Overall Quizzes</div>
            </div>

            {/* Yellow startups box */}
            <div className="col-span-1 md:col-span-5 row-span-1 bg-[#facc15] rounded-[2rem] p-6 flex flex-col justify-center items-center text-center text-[#422006] shadow-xl">
              <div className="text-4xl font-black mb-1">1000</div>
              <div className="text-xs font-bold uppercase tracking-widest text-[#a16207]">Students ready to connect</div>
            </div>

            {/* Premium Quote Box */}
            <div className="col-span-1 md:col-span-4 row-span-1 bg-[#1a1525] border border-white/5 rounded-[2rem] p-6 flex flex-col justify-center shadow-xl">
              <p className="text-slate-400 text-sm italic leading-relaxed">
                "Excellence is not a destination, it's a continuous journey of learning and adaptation."
              </p>
              <div className="mt-2 text-primary text-[10px] font-bold tracking-widest uppercase italic">
                — Empowering the Next Generation of Thinkers
              </div>
            </div>

            {/* Star Rating Box */}
            <div className="col-span-1 md:col-span-3 row-span-1 bg-[#e11d48] rounded-[2rem] flex items-center justify-center gap-2 shadow-xl">
              {[1, 2, 3, 4, 5].map(star => (
                <svg key={star} className="w-7 h-7 text-white fill-current" viewBox="0 0 24 24">
                  <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
                </svg>
              ))}
            </div>
          </div>
        </div>

        {/* Pricing Section */}
        <div id="pricing" className="w-full max-w-6xl mx-auto px-4 mt-24 pb-20 relative z-20">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">Transparent Pricing</h2>
            <p className="text-slate-400 max-w-xl mx-auto leading-relaxed">
              Choose the plan that fits your study needs. Upgrade anytime to unlock more power.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-[#161b22] border border-white/5 p-8 rounded-[2rem] flex flex-col hover:border-primary/50 transition-all group">
              <div className="text-primary font-bold text-lg mb-4">Student</div>
              <div className="text-4xl font-bold text-white mb-6">₹499<span className="text-sm font-normal text-slate-500">/mo</span></div>
              <ul className="space-y-3 mb-8 flex-1 text-left">
                <li className="text-slate-400 flex items-center gap-2 text-sm"><CheckCircle2 className="h-4 w-4 text-primary shrink-0" /> 100 Monthly Credits</li>
                <li className="text-slate-400 flex items-center gap-2 text-sm"><CheckCircle2 className="h-4 w-4 text-primary shrink-0" /> 5,000 Chars / Analysis</li>
                <li className="text-slate-400 flex items-center gap-2 text-sm"><CheckCircle2 className="h-4 w-4 text-primary shrink-0" /> Standard PDF extraction</li>
              </ul>
              <Link to="/signup" className="w-full mt-auto">
                <Button variant="outline" className="w-full rounded-xl border-white/10 group-hover:border-primary group-hover:bg-primary group-hover:text-white transition-all">Get Started</Button>
              </Link>
            </div>
            <div className="bg-[#1a1525] border-2 border-primary p-8 rounded-[2rem] flex flex-col relative shadow-glow">
              <div className="absolute top-0 right-8 -translate-y-1/2 bg-primary text-white text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full">Popular</div>
              <div className="text-primary font-bold text-lg mb-4">Standard</div>
              <div className="text-4xl font-bold text-white mb-6">₹999<span className="text-sm font-normal text-slate-500">/mo</span></div>
              <ul className="space-y-3 mb-8 flex-1 text-left">
                <li className="text-slate-300 flex items-center gap-2 text-sm"><Zap className="h-4 w-4 text-primary shrink-0" /> 500 Monthly Credits</li>
                <li className="text-slate-300 flex items-center gap-2 text-sm"><CheckCircle2 className="h-4 w-4 text-primary shrink-0" /> 20,000 Chars / Analysis</li>
                <li className="text-slate-300 flex items-center gap-2 text-sm"><CheckCircle2 className="h-4 w-4 text-primary shrink-0" /> Priority Processing</li>
                <li className="text-slate-300 flex items-center gap-2 text-sm"><CheckCircle2 className="h-4 w-4 text-primary shrink-0" /> Advanced Analytics</li>
              </ul>
              <Link to="/signup" className="w-full mt-auto">
                <Button className="w-full rounded-xl bg-primary text-white hover:bg-primary/90">Get Started</Button>
              </Link>
            </div>
            <div className="bg-[#161b22] border border-white/5 p-8 rounded-[2rem] flex flex-col hover:border-primary/50 transition-all group">
              <div className="text-primary font-bold text-lg mb-4">Custom</div>
              <div className="text-4xl font-bold text-white mb-6">₹2499<span className="text-sm font-normal text-slate-500">/mo</span></div>
              <ul className="space-y-3 mb-8 flex-1 text-left">
                <li className="text-slate-400 flex items-center gap-2 text-sm"><CheckCircle2 className="h-4 w-4 text-primary shrink-0" /> 2000 Monthly Credits</li>
                <li className="text-slate-400 flex items-center gap-2 text-sm"><CheckCircle2 className="h-4 w-4 text-primary shrink-0" /> 100,000 Chars / Analysis</li>
                <li className="text-slate-400 flex items-center gap-2 text-sm"><CheckCircle2 className="h-4 w-4 text-primary shrink-0" /> API Access</li>
                <li className="text-slate-400 flex items-center gap-2 text-sm"><CheckCircle2 className="h-4 w-4 text-primary shrink-0" /> 24/7 Dedicated Support</li>
              </ul>
              <Link to="/signup" className="w-full mt-auto">
                <Button variant="outline" className="w-full rounded-xl border-white/10 group-hover:border-primary group-hover:bg-primary group-hover:text-white transition-all">Contact Sales</Button>
              </Link>
            </div>
          </div>
        </div>

        <div className="mb-20 pb-8 flex flex-col items-center justify-center space-y-6 relative z-20">
          <Link to={user ? "/dashboard" : "/signin"}>
            <Button size="lg" className="h-16 px-12 text-lg rounded-full bg-primary hover:bg-primary/90 text-white font-bold shadow-[0_0_30px_rgba(59,130,246,0.5)] transition-transform hover:-translate-y-1">
              {user ? "Go to Dashboard" : "Sign in / Register"}
            </Button>
          </Link>
          <p className="text-slate-500 text-sm font-medium">Start your free journey today</p>
        </div>
      </main>

      <footer className="w-full border-t border-white/5 py-8 bg-[#090b0f] text-center relative z-20 mt-auto">
        <p className="text-slate-500 text-sm flex items-center justify-center gap-2">
          &copy; {new Date().getFullYear()} SmartStudy. A <span className="text-primary font-bold">Byte blazers</span> production.
        </p>
      </footer>
    </div>
  );
}

function Node({ icon: Icon, label, highlight = false }: { icon: any, label: string, highlight?: boolean }) {
  return (
    <div className={`flex items-center gap-3 px-6 py-4 rounded-xl border shadow-lg transition-colors cursor-default w-[160px]
      ${highlight
        ? 'bg-[#1e2738] border-primary/30'
        : 'bg-[#161b22] border-white/10'}`}
    >
      <Icon className={`h-5 w-5 shrink-0 ${highlight ? 'text-primary' : 'text-slate-400'}`} />
      <span className="text-sm font-semibold tracking-wide text-white truncate">{label}</span>
    </div>
  );
}

function FeatureCard({ icon: Icon, title, description, iconColor, iconBg, cardBg }: any) {
  return (
    <div className={`p-8 rounded-3xl border border-white/5 ${cardBg} hover:bg-[#1a202c] transition-colors relative overflow-hidden group`}>
      <div className={`absolute top-0 right-0 w-32 h-32 blur-3xl rounded-full ${iconBg} opacity-0 group-hover:opacity-100 transition-opacity duration-500`} />
      <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-6 bg-[#0d1117] border border-white/5 ${iconColor}`}>
        <Icon className="h-7 w-7" />
      </div>
      <h3 className="text-2xl font-bold text-white mb-4">{title}</h3>
      <p className="text-slate-400 leading-relaxed text-[15px]">{description}</p>
    </div>
  );
}
