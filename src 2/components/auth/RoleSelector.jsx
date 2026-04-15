import { GraduationCap, Briefcase, Users2, Check } from "lucide-react";
import { cn } from "@/lib/utils";

const roles = [
    {
        id: "student",
        icon: GraduationCap,
        title: "Student",
        description: "Looking for internships and entry-level roles",
        bgColor: "bg-purple-500/10",
        iconColor: "text-purple-500",
        borderColor: "border-purple-200",
        selectedBg: "bg-purple-500/5",
        selectedBorder: "border-purple-500",
    },
    {
        id: "jobseeker",
        icon: Briefcase,
        title: "Job Seeker",
        description: "Experienced professional looking for new opportunities",
        bgColor: "bg-primary/10",
        iconColor: "text-primary",
        borderColor: "border-primary/20",
        selectedBg: "bg-primary/5",
        selectedBorder: "border-primary",
    },
    {
        id: "hr",
        icon: Users2,
        title: "HR / Recruiter",
        description: "Hiring top talent and managing recruitment",
        bgColor: "bg-teal-500/10",
        iconColor: "text-teal-500",
        borderColor: "border-teal-200",
        selectedBg: "bg-teal-500/5",
        selectedBorder: "border-teal-500",
    },
];

export function RoleSelector({ selectedRole, onSelect }) {
    return (
        <div className="grid grid-cols-1 gap-4 py-4">
            {roles.map((role) => {
                const isSelected = selectedRole === role.id;
                return (
                    <div
                        key={role.id}
                        onClick={() => onSelect(role.id)}
                        className={cn(
                            "group relative flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all duration-300 hover:shadow-md",
                            role.borderColor,
                            isSelected ? cn(role.selectedBg, role.selectedBorder, "shadow-sm") : "bg-card hover:bg-secondary/5"
                        )}
                    >
                        <div className={cn(
                            "w-12 h-12 rounded-lg flex items-center justify-center shrink-0 transition-transform group-hover:scale-105",
                            role.bgColor
                        )}>
                            <role.icon className={cn("w-6 h-6", role.iconColor)} />
                        </div>

                        <div className="flex-1 min-w-0 text-left">
                            <h4 className="font-bold text-base mb-0.5">{role.title}</h4>
                            <p className="text-xs text-muted-foreground leading-snug">
                                {role.description}
                            </p>
                        </div>

                        {isSelected && (
                            <div className={cn(
                                "w-6 h-6 rounded-full flex items-center justify-center shrink-0",
                                role.id === "student" ? "bg-purple-500" :
                                    role.id === "jobseeker" ? "bg-primary" : "bg-teal-500"
                            )}>
                                <Check className="w-4 h-4 text-white" />
                            </div>
                        )}
                    </div>
                );
            })}
        </div>
    );
}
