import { useAuth } from "@/contexts/AuthContext";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { motion } from "framer-motion";
import { useLocation, useNavigate } from "react-router-dom";
import { useState } from "react";
import { CheckCircle2, MapPin, Truck, CreditCard, ShoppingBag, ShieldCheck, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Separator } from "@/components/ui/separator";

export default function Payment() {
    const { search } = useLocation();
    const navigate = useNavigate();
    const { setPlan, user } = useAuth();

    const queryParams = new URLSearchParams(search);
    const planName = queryParams.get("plan") || "Standard Plan";

    const [isProcessing, setIsProcessing] = useState(false);

    // Derive price based on plan name
    let price = 999;
    if (planName === "Student Plan") price = 499;
    else if (planName === "Custom Plan") price = 2499;

    const handleDemoPayment = () => {
        setIsProcessing(true);

        // Simulate payment delay
        setTimeout(() => {
            setPlan(planName);
            toast.success(`Successfully subscribed to ${planName}!`, {
                description: "Your credits have been updated.",
            });
            navigate("/dashboard");
        }, 1500);
    };

    return (
        <AppLayout>
            <div className="max-w-6xl mx-auto px-4 md:px-8 py-8 md:py-12 relative z-10">

                <div className="flex justify-center mb-10">
                    <h1 className="font-heading text-3xl font-bold tracking-tight">Checkout</h1>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
                    {/* Left Column - Forms */}
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="lg:col-span-7 space-y-10"
                    >

                        {/* Delivery Options / Details */}
                        <section className="space-y-6">
                            <h2 className="text-xl font-bold font-heading border-b border-white/10 pb-4">Account & Billing Details</h2>

                            <div className="grid grid-cols-2 gap-4">
                                <Button variant="outline" className="h-14 border-primary bg-primary/10 hover:bg-primary/20 hover:text-white flex items-center justify-center gap-2 text-white">
                                    <CreditCard className="w-5 h-5 text-primary" /> Pay Online
                                </Button>
                                <Button variant="outline" className="h-14 border-white/10 bg-background/50 hover:bg-white/5 flex items-center justify-center gap-2 text-muted-foreground">
                                    <Building className="w-5 h-5" /> Bank Transfer
                                </Button>
                            </div>

                            <div className="bg-background/40 border border-white/10 rounded-2xl p-6 space-y-5">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                    <div className="space-y-2">
                                        <Label className="text-muted-foreground text-xs uppercase tracking-wider">First Name*</Label>
                                        <Input className="bg-background border-white/10 h-12 focus-visible:ring-primary/50" placeholder="First Name" defaultValue={user?.user_metadata?.full_name?.split(" ")[0] || ""} />
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="text-muted-foreground text-xs uppercase tracking-wider">Last Name*</Label>
                                        <Input className="bg-background border-white/10 h-12 focus-visible:ring-primary/50" placeholder="Last Name" defaultValue={user?.user_metadata?.full_name?.split(" ")[1] || ""} />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label className="text-muted-foreground text-xs uppercase tracking-wider">Billing Address</Label>
                                    <Input className="bg-background border-white/10 h-12 focus-visible:ring-primary/50" placeholder="Start typing address..." />
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                    <div className="space-y-2">
                                        <Label className="text-muted-foreground text-xs uppercase tracking-wider">Email*</Label>
                                        <Input className="bg-background border-white/10 h-12 focus-visible:ring-primary/50" type="email" placeholder="Email" defaultValue={user?.email || ""} />
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="text-muted-foreground text-xs uppercase tracking-wider">Phone Number*</Label>
                                        <Input className="bg-background border-white/10 h-12 focus-visible:ring-primary/50" type="tel" placeholder="Phone Number" />
                                    </div>
                                </div>

                                <div className="pt-2 flex justify-end">
                                    <Button variant="secondary" className="h-12 px-8 bg-white/10 hover:bg-white/20 text-white rounded-full">
                                        Save Details
                                    </Button>
                                </div>
                            </div>
                        </section>

                        {/* Payment Section Placeholder */}
                        <section className="space-y-4">
                            <h2 className="text-xl font-bold text-muted-foreground border-b border-white/10 pb-4">Payment securely handled by Stripe</h2>
                            <div className="p-6 border border-dashed border-white/20 rounded-2xl bg-white/5 flex flex-col items-center justify-center text-center gap-3">
                                <ShieldCheck className="w-10 h-10 text-emerald-500 opacity-50" />
                                <p className="text-sm text-muted-foreground max-w-sm">
                                    For this demo, no real credit card is required. Click the "Demo Pay" button to simulate a successful transaction.
                                </p>
                            </div>
                        </section>

                    </motion.div>

                    {/* Right Column - Order Summary */}
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="lg:col-span-5"
                    >
                        <div className="sticky top-24 bg-background/60 backdrop-blur-xl border border-white/10 rounded-3xl p-8 shadow-2xl">
                            <h2 className="text-2xl font-bold font-heading mb-6 flex items-center justify-between">
                                Order Summary
                            </h2>

                            <div className="space-y-4 text-sm mb-6">
                                <div className="flex justify-between text-muted-foreground">
                                    <span>Subtotal</span>
                                    <span className="text-white font-medium">₹{price}.00</span>
                                </div>
                                <div className="flex justify-between text-muted-foreground">
                                    <span>Estimated Tax (18% GST)</span>
                                    <span className="text-white font-medium">₹{(price * 0.18).toFixed(2)}</span>
                                </div>
                                <Separator className="bg-white/10 my-4" />
                                <div className="flex justify-between text-base">
                                    <span className="font-bold text-white">Total</span>
                                    <span className="font-bold text-primary">₹{(price * 1.18).toFixed(2)}</span>
                                </div>
                            </div>

                            <div className="bg-primary/10 border border-primary/20 rounded-2xl p-4 mb-8 flex gap-4">
                                <div className="w-12 h-12 bg-primary/20 rounded-xl flex items-center justify-center shrink-0">
                                    <Sparkles className="w-6 h-6 text-primary" />
                                </div>
                                <div>
                                    <h4 className="font-bold text-white text-sm">{planName}</h4>
                                    <p className="text-xs text-muted-foreground mt-1">
                                        Billed monthly. Cancel anytime. Includes full access to Bloom's Taxonomy analysis.
                                    </p>
                                </div>
                            </div>

                            <Button
                                onClick={handleDemoPayment}
                                disabled={isProcessing}
                                className="w-full h-14 text-base font-bold bg-white text-black hover:bg-white/90 shadow-glow transition-transform hover:scale-[1.02] rounded-full"
                            >
                                {isProcessing ? "Processing..." : `Demo Pay ₹${(price * 1.18).toFixed(2)}`}
                            </Button>

                            <p className="text-center text-xs text-muted-foreground mt-4 mb-2 flex items-center justify-center gap-1">
                                <ShieldCheck className="w-3 h-3" /> Secure SSL encrypted payment
                            </p>
                        </div>
                    </motion.div>

                </div>
            </div>
        </AppLayout>
    );
}

// Dummy icon to avoid import errors for bank transfer
function Building(props: any) {
    return (
        <svg
            {...props}
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <rect width="16" height="20" x="4" y="2" rx="2" ry="2" />
            <path d="M9 22v-4h6v4" />
            <path d="M8 6h.01" />
            <path d="M16 6h.01" />
            <path d="M12 6h.01" />
            <path d="M12 10h.01" />
            <path d="M12 14h.01" />
            <path d="M16 10h.01" />
            <path d="M16 14h.01" />
            <path d="M8 10h.01" />
            <path d="M8 14h.01" />
        </svg>
    )
}
