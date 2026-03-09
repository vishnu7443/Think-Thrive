import { useAuth } from "@/contexts/AuthContext";
import { Link, useLocation } from "react-router-dom";
import { BookOpen, BarChart3, LogOut, Home, Brain } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";

const navItems = [
  { to: "/dashboard", label: "Dashboard", icon: Home },
  { to: "/analyze", label: "Analyze", icon: Brain },
  { to: "/history", label: "History", icon: BarChart3 },
  { to: "/plans", label: "Plans", icon: BookOpen },
];

export const AppLayout = ({ children }: { children: React.ReactNode }) => {
  const { user, signOut, credits, currentPlan } = useAuth();
  const location = useLocation();

  return (
    <div className="min-h-screen bg-background relative selection:bg-primary/30">
      {/* Background ambient glow */}
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[300px] bg-primary/5 rounded-full blur-[120px] pointer-events-none z-0" />

      <header className="sticky top-0 z-50 glass border-b border-white/5">
        <div className="container flex h-16 items-center justify-between">
          <Link to="/dashboard" className="flex items-center gap-3 relative z-10">
            <div className="bg-primary/20 border border-primary/30 rounded-lg p-1.5 flex items-center justify-center shadow-glow">
              <BookOpen className="h-5 w-5 text-primary" />
            </div>
            <span className="font-heading text-xl font-bold text-foreground">SmartStudy <span className="text-xs text-primary/70 font-medium ml-1">by Byte blazers</span></span>
          </Link>

          <nav className="hidden md:flex items-center gap-2 relative z-10">
            {navItems.map((item) => {
              const isActive = location.pathname === item.to;
              return (
                <Link key={item.to} to={item.to}>
                  <Button
                    variant={isActive ? "default" : "ghost"}
                    size="sm"
                    className={`gap-2 h-9 px-4 rounded-md transition-all ${isActive
                      ? "bg-primary text-primary-foreground shadow-glow font-medium"
                      : "text-muted-foreground hover:text-foreground hover:bg-white/5"
                      }`}
                  >
                    <item.icon className="h-4 w-4" />
                    {item.label}
                  </Button>
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 sm:gap-4 relative z-10">
            <div className="flex flex-col items-end mr-1 sm:mr-2">
              <span className="hidden sm:inline text-sm font-medium text-primary truncate max-w-[150px]">
                {user?.email}
              </span>
              <div className="flex items-center gap-1.5 sm:gap-2 text-[10px] sm:text-xs text-muted-foreground mt-0.5">
                <motion.span
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="font-bold px-1.5 py-0.5 rounded bg-secondary/80 border border-primary/20 text-primary shadow-glow-sm"
                >
                  {credits} Credits
                </motion.span>
                <span className="hidden xs:inline px-1.5 py-0.5 rounded bg-primary/10 text-primary border border-primary/20">
                  {currentPlan}
                </span>
              </div>
            </div>
            <Button variant="ghost" size="sm" onClick={signOut} className="h-8 w-8 sm:h-9 sm:w-auto sm:px-3 p-0 sm:gap-2 text-muted-foreground hover:text-destructive hover:bg-destructive/10">
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline font-medium">Sign Out</span>
            </Button>
          </div>
        </div>
      </header>

      {/* Mobile nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 glass border-t border-white/5 bg-background/80 backdrop-blur-xl">
        <div className="flex justify-around py-2">
          {navItems.map((item) => {
            const isActive = location.pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`flex flex-col items-center gap-1 px-3 py-1.5 rounded-lg text-xs transition-colors ${isActive ? "text-primary" : "text-muted-foreground"
                  }`}
              >
                <item.icon className="h-5 w-5" />
                {item.label}
              </Link>
            );
          })}
        </div>
      </nav>

      <motion.main
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="container py-6 pb-20 md:pb-6"
      >
        {children}
      </motion.main>
    </div>
  );
};
