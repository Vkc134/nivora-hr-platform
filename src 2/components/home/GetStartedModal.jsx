import { useState, useEffect } from "react";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { RoleSelector } from "@/components/auth/RoleSelector";
import { useNavigate, useLocation } from "react-router-dom";
import { useUser } from "@/contexts/UserContext";

export function GetStartedModal() {
    const [open, setOpen] = useState(false);
    const { user } = useUser();
    const navigate = useNavigate();
    const { pathname } = useLocation();

    useEffect(() => {
        // Show every time if the user is not logged in AND we are on the home page
        if (!user && pathname === "/") {
            // Delay slightly for better UX
            const timer = setTimeout(() => {
                setOpen(true);
            }, 1000);
            return () => clearTimeout(timer);
        } else {
            setOpen(false);
        }
    }, [user, pathname]);

    const handleClose = () => {
        setOpen(false);
    };

    const handleRoleSelect = (role) => {
        setOpen(false);
        navigate("/signup", { state: { role } });
    };

    return (
        <Dialog open={open} onOpenChange={(val) => !val && handleClose()}>
            <DialogContent className="sm:max-w-[440px] border-2">
                <DialogHeader className="text-center pt-2">
                    <DialogTitle className="text-3xl font-display font-bold">
                        Welcome to Nexzibyte
                    </DialogTitle>
                    <DialogDescription className="text-base pt-2">
                        Your journey to a successful career starts here. Choose your path to get started.
                    </DialogDescription>
                </DialogHeader>

                <div className="py-2">
                    <RoleSelector onSelect={handleRoleSelect} />
                </div>

                <div className="text-center text-xs text-muted-foreground pt-2">
                    Already have an account?{" "}
                    <button
                        onClick={() => {
                            setOpen(false);
                            navigate("/login");
                        }}
                        className="text-primary hover:underline font-medium"
                    >
                        Sign in
                    </button>
                </div>
            </DialogContent>
        </Dialog>
    );
}
