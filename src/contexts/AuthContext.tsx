import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { User, Session } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  signOut: () => Promise<void>;
  credits: number;
  currentPlan: string;
  setPlan: (plan: string) => void;
  deductCredits: (amount: number) => boolean;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  session: null,
  loading: true,
  signOut: async () => { },
  credits: 20,
  currentPlan: "Free Plan",
  setPlan: () => { },
  deductCredits: () => false,
});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [credits, setCredits] = useState(20);
  const [currentPlan, setCurrentPlan] = useState("Free Plan");

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setSession(session);
        setUser(session?.user ?? null);
        setLoading(false);
      }
    );

    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const signOut = async () => {
    await supabase.auth.signOut();
  };

  const setPlan = (plan: string) => {
    setCurrentPlan(plan);
    // Give some bonus credits on plan change for demo purposes
    if (plan === "Student Plan") setCredits((prev) => prev + 100);
    else if (plan === "Standard Plan") setCredits((prev) => prev + 500);
    else if (plan === "Custom Plan") setCredits((prev) => prev + 2000);
  };

  const deductCredits = (amount: number) => {
    if (credits >= amount) {
      setCredits((prev) => prev - amount);
      return true;
    }
    return false;
  };

  return (
    <AuthContext.Provider value={{ user, session, loading, signOut, credits, currentPlan, setPlan, deductCredits }}>
      {children}
    </AuthContext.Provider>
  );
};
