import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Sparkles, Zap, Building } from "lucide-react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";

const plans = [
    {
        name: "Student Plan",
        price: "499",
        description: "Perfect for high school and early college students.",
        icon: Sparkles,
        features: [
            "100 Credits per month",
            "Basic text analysis (up to 5,000 chars)",
            "Standard PDF extraction",
            "Email support",
        ],
        color: "from-blue-500/20 to-blue-500/5",
        borderColor: "border-blue-500/50",
        iconColor: "text-blue-400",
    },
    {
        name: "Standard Plan",
        price: "999",
        description: "Ideal for heavy learners and university students.",
        icon: Zap,
        features: [
            "500 Credits per month",
            "Advanced text analysis (up to 20,000 chars)",
            "Priority PDF extraction & formatting",
            "Priority email support",
            "Detailed Bloom's Taxonomy breakdown",
        ],
        popular: true,
        color: "from-primary/20 to-primary/5",
        borderColor: "border-primary",
        iconColor: "text-primary",
    },
    {
        name: "Custom Plan",
        price: "2499",
        description: "For institutions, study groups, and power users.",
        icon: Building,
        features: [
            "2000 Credits per month",
            "Unlimited text analysis length",
            "Batch PDF processing",
            "24/7 dedicated support",
            "Custom analytics & reporting",
            "Team sharing features",
        ],
        color: "from-purple-500/20 to-purple-500/5",
        borderColor: "border-purple-500/50",
        iconColor: "text-purple-400",
    },
];

const container = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.1 } },
};

const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 },
};

export default function Plans() {
    const navigate = useNavigate();

    const handleSelectPlan = (planName: string) => {
        navigate(`/payment?plan=${encodeURIComponent(planName)}`);
    };

    return (
        <AppLayout>
            <div className="max-w-6xl mx-auto space-y-12 relative z-10 pt-8 pb-16 px-4 md:px-0">
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center space-y-4">
                    <h1 className="font-heading text-4xl md:text-5xl font-bold tracking-tight">
                        Choose Your Learning Path
                    </h1>
                    <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
                        Unlock the full potential of SmartStudy with a plan tailored to your educational needs. Prices are in INR (₹).
                    </p>
                </motion.div>

                <motion.div
                    variants={container}
                    initial="hidden"
                    animate="show"
                    className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start pt-8"
                >
                    {plans.map((plan) => (
                        <motion.div key={plan.name} variants={item} className="relative h-full flex">
                            {plan.popular && (
                                <div className="absolute -top-4 left-0 right-0 flex justify-center z-20">
                                    <span className="bg-primary text-primary-foreground text-xs font-bold uppercase tracking-wider py-1 px-3 rounded-full shadow-glow">
                                        Most Popular
                                    </span>
                                </div>
                            )}
                            <Card
                                className={`flex flex-col h-full w-full glass shadow-soft relative overflow-hidden transition-all hover:-translate-y-2 hover:shadow-glow border-2 ${plan.popular ? "border-primary" : "border-white/5 hover:border-white/20"
                                    }`}
                            >
                                <div className={`absolute inset-0 bg-gradient-to-b ${plan.color} opacity-50 pointer-events-none`} />

                                <CardHeader className="pt-8 pb-4 relative z-10 flex-col items-center text-center">
                                    <div className={`p-3 rounded-2xl bg-background/50 border border-white/10 mb-4 ${plan.iconColor}`}>
                                        <plan.icon className="h-8 w-8" />
                                    </div>
                                    <CardTitle className="font-heading text-2xl mb-2">{plan.name}</CardTitle>
                                    <CardDescription className="text-muted-foreground min-h-[40px]">
                                        {plan.description}
                                    </CardDescription>
                                    <div className="mt-6 flex items-baseline gap-1">
                                        <span className="text-3xl font-bold text-muted-foreground">₹</span>
                                        <span className="text-5xl font-black tracking-tight text-white">{plan.price}</span>
                                        <span className="text-muted-foreground font-medium">/mo</span>
                                    </div>
                                </CardHeader>

                                <CardContent className="flex-grow pt-6 relative z-10 px-6">
                                    <ul className="space-y-4">
                                        {plan.features.map((feature, i) => (
                                            <li key={i} className="flex items-start gap-3">
                                                <CheckCircle2 className={`h-5 w-5 shrink-0 ${plan.iconColor}`} />
                                                <span className="text-slate-300 text-sm">{feature}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </CardContent>

                                <CardFooter className="pt-8 pb-8 relative z-10 px-6 mt-auto">
                                    <Button
                                        onClick={() => handleSelectPlan(plan.name)}
                                        className={`w-full h-12 text-base font-bold transition-all hover:scale-105 ${plan.popular
                                                ? "bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/25"
                                                : "bg-white/10 hover:bg-white/20 text-white"
                                            }`}
                                    >
                                        Select {plan.name}
                                    </Button>
                                </CardFooter>
                            </Card>
                        </motion.div>
                    ))}
                </motion.div>
            </div>
        </AppLayout>
    );
}
