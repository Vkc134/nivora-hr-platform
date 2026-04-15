import { useState } from "react";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useUser } from "@/contexts/UserContext";
import { useToast } from "@/hooks/use-toast";
import { Loader2, ArrowLeft } from "lucide-react";
import { RoleSelector } from "@/components/auth/RoleSelector";
import { useNavigate } from "react-router-dom";
import { useGoogleLogin } from "@react-oauth/google";

export function AuthDialog({ open, onOpenChange, initialMode = "login" }) {
    const [mode, setMode] = useState(initialMode); // 'login' or 'signup'
    const [selectedRole, setSelectedRole] = useState(null);
    const [showForm, setShowForm] = useState(false);
    const [loading, setLoading] = useState(false);

    const [fullName, setFullName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const { login, signup, googleLogin } = useUser();
    const { toast } = useToast();
    const navigate = useNavigate();

    const handleRoleSelect = (role) => {
        setSelectedRole(role);
        setShowForm(true);
    };

    const handleBack = () => {
        setShowForm(false);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!selectedRole) return;

        setLoading(true);
        try {
            if (mode === "login") {
                await login(email, password);
                toast({ title: "Welcome back!" });
                onOpenChange(false);
                navigate("/dashboard");
            } else {
                await signup(email, password, fullName, selectedRole);
                toast({ title: "Account created successfully!" });
                onOpenChange(false);
                navigate("/dashboard/profile");
            }
        } catch (err) {
            toast({
                title: `${mode === "login" ? "Login" : "Signup"} failed`,
                description: err.message,
                variant: "destructive",
            });
        } finally {
            setLoading(false);
        }
    };

    const googleLoginHandler = useGoogleLogin({
        onSuccess: async (tokenResponse) => {
            setLoading(true);
            try {
                await googleLogin(tokenResponse.access_token, selectedRole);
                toast({ title: mode === "signup" ? "Account created!" : "Welcome back!" });
                onOpenChange(false);
                navigate(mode === "signup" ? "/dashboard/profile" : "/dashboard");
            } catch (err) {
                toast({
                    title: "Google Auth failed",
                    description: err.message,
                    variant: "destructive",
                });
            } finally {
                setLoading(false);
            }
        },
        onError: () => {
            toast({
                title: "Google Auth failed",
                description: "Could not authenticate with Google",
                variant: "destructive",
            });
        }
    });

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[440px] p-0 overflow-hidden border-2">
                <div className="p-6">
                    {!showForm ? (
                        <div className="space-y-4">
                            <DialogHeader className="text-center pt-2">
                                <DialogTitle className="text-3xl font-display font-bold">
                                    {mode === "login" ? "Welcome Back" : "Create Account"}
                                </DialogTitle>
                                <DialogDescription>
                                    Select your role to {mode === "login" ? "sign in" : "get started"}
                                </DialogDescription>
                            </DialogHeader>

                            <RoleSelector selectedRole={selectedRole} onSelect={handleRoleSelect} />

                            <div className="text-center pt-2">
                                <p className="text-sm text-muted-foreground">
                                    {mode === "login" ? "Don't have an account?" : "Already have an account?"}{" "}
                                    <button
                                        onClick={() => setMode(mode === "login" ? "signup" : "login")}
                                        className="text-primary hover:underline font-medium"
                                    >
                                        {mode === "login" ? "Sign up" : "Log in"}
                                    </button>
                                </p>
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            <DialogHeader className="relative items-center pt-2">
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="absolute left-0 top-0"
                                    onClick={handleBack}
                                >
                                    <ArrowLeft className="w-5 h-5" />
                                </Button>
                                <DialogTitle className="text-2xl font-display font-bold mt-2">
                                    {mode === "login" ? "Sign In" : "Join"} as {selectedRole?.charAt(0).toUpperCase() + selectedRole?.slice(1)}
                                </DialogTitle>
                                <DialogDescription>
                                    {mode === "login" ? "Enter your credentials" : "Fill in your details"}
                                </DialogDescription>
                            </DialogHeader>

                            <form onSubmit={handleSubmit} className="space-y-4 pt-2">
                                {mode === "signup" && (
                                    <div className="space-y-2">
                                        <Label htmlFor="dialog-fullname">Full Name</Label>
                                        <Input
                                            id="dialog-fullname"
                                            placeholder="Alex Chen"
                                            value={fullName}
                                            onChange={(e) => setFullName(e.target.value)}
                                            required
                                        />
                                    </div>
                                )}
                                <div className="space-y-2">
                                    <Label htmlFor="dialog-email">Email</Label>
                                    <Input
                                        id="dialog-email"
                                        type="email"
                                        placeholder="you@example.com"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        required
                                    />
                                </div>
                                <div className="space-y-2">
                                    <div className="flex items-center justify-between">
                                        <Label htmlFor="dialog-password">Password</Label>
                                        {mode === "login" && (
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    onOpenChange(false);
                                                    navigate("/forgot-password");
                                                }}
                                                className="text-xs text-primary hover:underline font-medium"
                                            >
                                                Forgot password?
                                            </button>
                                        )}
                                    </div>
                                    <Input
                                        id="dialog-password"
                                        type="password"
                                        placeholder="••••••••"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        required
                                        minLength={mode === "signup" ? 6 : undefined}
                                    />
                                </div>

                                <Button type="submit" className="w-full h-11 text-base font-semibold mt-4" disabled={loading}>
                                    {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                    {mode === "login" ? "Sign In" : "Create Account"}
                                </Button>

                                <div className="relative w-full">
                                    <div className="absolute inset-0 flex items-center">
                                        <span className="w-full border-t border-border" />
                                    </div>
                                    <div className="relative flex justify-center text-xs uppercase">
                                        <span className="bg-card px-2 text-muted-foreground">Or continue with</span>
                                    </div>
                                </div>

                                <Button
                                    variant="outline"
                                    type="button"
                                    className="w-full"
                                    onClick={() => {
                                        if (!selectedRole) {
                                            toast({ title: "Please select a role first", variant: "destructive" });
                                            return;
                                        }
                                        googleLoginHandler();
                                    }}
                                >
                                    {/* <svg className="mr-2 h-4 w-4" aria-hidden="true" focusable="false" data-prefix="fab" data-icon="google" role="img" 
                                    // xmlns="http://www.w3.org/2000/svg" 
                                    viewBox="0 0 488 512">
                                        <path fill="currentColor" d="M488 261.8C488 403.3 391.1 504 248 504 110.8 504 0 393.2 0 256S110.8 8 248 8c66.8 0 123 24.5 166.3 64.9l-67.5 64.9C258.5 52.6 94.3 116.6 94.3 256c0 86.5 69.1 156.6 153.7 156.6 98.2 0 135-70.4 140.8-106.9H248v-85.3h236.1c2.3 12.7 3.9 24.9 3.9 41.4z"></path>
                                    </svg> */}
                                    Google
                                </Button>

                                <p className="text-xs text-muted-foreground text-center pt-2">
                                    Need to change role?{" "}
                                    <button
                                        type="button"
                                        onClick={handleBack}
                                        className="text-primary hover:underline font-medium"
                                    >
                                        Go back
                                    </button>
                                </p>
                            </form>
                        </div>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    );
}
