import { useState, useEffect } from "react";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Loader2, Mail, User, Download } from "lucide-react";
import { api } from "@/lib/api";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export function AttendeeListDialog({ open, onOpenChange, webinar }) {
    const [attendees, setAttendees] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (open && webinar?.id) {
            fetchAttendees();
        }
    }, [open, webinar]);

    const fetchAttendees = async () => {
        try {
            setLoading(true);
            const data = await api.getWebinarAttendees(webinar.id);
            setAttendees(data);
        } catch (err) {
            toast.error("Failed to load attendees");
        } finally {
            setLoading(false);
        }
    };

    const handleExport = () => {
        if (attendees.length === 0) return;
        
        const headers = ["Name", "Email", "Registration Date"];
        const csvContent = [
            headers.join(","),
            ...attendees.map(a => [
                a.user_details?.full_name || "N/A",
                a.user_details?.email || "N/A",
                new Date(a.registration_date).toLocaleDateString()
            ].join(","))
        ].join("\n");

        const blob = new Blob([csvContent], { type: "text/csv" });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `attendees_${webinar.title.replace(/\s+/g, "_")}.csv`;
        a.click();
    };

    const handleReview = async (regId, status, feedback = "") => {
        try {
            await api.reviewTechTalkSubmission(regId, { status, feedback });
            toast.success(`Candidate ${status}`);
            fetchAttendees();
        } catch (err) {
            toast.error("Review failed");
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-4xl max-h-[85vh] overflow-hidden flex flex-col">
                <DialogHeader className="flex-shrink-0">
                    <div className="flex items-center justify-between pr-8">
                        <div>
                            <DialogTitle>Candidate Project Registry</DialogTitle>
                            <DialogDescription>
                                {webinar?.title} — {attendees.length} registrations, {webinar?.accepted_count || 0} slots filled
                            </DialogDescription>
                        </div>
                        <Button 
                            variant="outline" 
                            size="sm" 
                            onClick={handleExport}
                            disabled={attendees.length === 0}
                            className="gap-2 font-bold"
                        >
                            <Download className="w-4 h-4" />
                            Export CSV
                        </Button>
                    </div>
                </DialogHeader>

                <div className="flex-1 overflow-y-auto mt-4 border rounded-xl shadow-inner bg-secondary/5">
                    {loading ? (
                        <div className="flex flex-col items-center justify-center py-20 gap-4">
                            <Loader2 className="w-8 h-8 text-primary animate-spin" />
                            <p className="text-sm text-muted-foreground font-medium">Scanning project directory...</p>
                        </div>
                    ) : attendees.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-20 text-center opacity-50">
                            <User className="w-12 h-12 mb-4" />
                            <p className="text-lg font-semibold">No candidates yet</p>
                            <p className="text-sm">Positions will appear once students submit project ideas.</p>
                        </div>
                    ) : (
                        <Table>
                            <TableHeader className="bg-secondary/30 sticky top-0 z-10 backdrop-blur-sm">
                                <TableRow>
                                    <TableHead className="text-[10px] font-black uppercase tracking-wider py-4">Candidate</TableHead>
                                    <TableHead className="text-[10px] font-black uppercase tracking-wider">Project PPT</TableHead>
                                    <TableHead className="text-[10px] font-black uppercase tracking-wider">Status</TableHead>
                                    <TableHead className="text-[10px] font-black uppercase tracking-wider text-right">Selection</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {attendees.map((attendee) => (
                                    <TableRow key={attendee.id} className="hover:bg-secondary/20 transition-colors">
                                        <TableCell>
                                            <div className="flex items-center gap-3">
                                                <Avatar className="h-8 w-8">
                                                    <AvatarImage src={attendee.user_details?.avatar_url} />
                                                    <AvatarFallback className="bg-primary/10 text-primary text-[10px] font-bold">
                                                        {attendee.user_details?.full_name?.charAt(0) || "U"}
                                                    </AvatarFallback>
                                                </Avatar>
                                                <div className="flex flex-col">
                                                    <span className="text-sm font-bold tracking-tight">
                                                        {attendee.user_details?.full_name || "Anonymous User"}
                                                    </span>
                                                    <span className="text-[10px] text-muted-foreground font-medium">Joined {new Date(attendee.registered_at || attendee.registration_date).toLocaleDateString()}</span>
                                                </div>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            {attendee.ppt_url ? (
                                                <Button 
                                                    variant="ghost" 
                                                    size="sm" 
                                                    className="h-7 px-2 text-primary font-bold gap-1.5 hover:bg-primary/10"
                                                    onClick={() => window.open(attendee.ppt_url, "_blank")}
                                                >
                                                    <Download className="w-3.5 h-3.5" />
                                                    View PPT
                                                </Button>
                                            ) : (
                                                <span className="text-[10px] font-bold text-muted-foreground italic">No Submission</span>
                                            )}
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant="outline" className={cn(
                                                "font-black text-[9px] px-2 py-0.5 rounded-full uppercase tracking-wider",
                                                attendee.submission_status === "accepted" ? "bg-emerald-50 text-emerald-700 border-emerald-200" :
                                                attendee.submission_status === "rejected" ? "bg-rose-50 text-rose-700 border-rose-200" :
                                                "bg-amber-50 text-amber-700 border-amber-200"
                                            )}>
                                                {attendee.submission_status}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <div className="flex justify-end gap-2">
                                                <Button 
                                                    size="sm" 
                                                    variant="secondary"
                                                    className="h-7 px-3 text-[10px] font-bold bg-emerald-500/10 text-emerald-700 hover:bg-emerald-500/20"
                                                    onClick={() => handleReview(attendee.id, "accepted")}
                                                >
                                                    Accept
                                                </Button>
                                                <Button 
                                                    size="sm" 
                                                    variant="secondary"
                                                    className="h-7 px-3 text-[10px] font-bold bg-rose-500/10 text-rose-700 hover:bg-rose-500/20"
                                                    onClick={() => {
                                                        const feedback = prompt("Enter feedback for rejection:");
                                                        if (feedback !== null) handleReview(attendee.id, "rejected", feedback);
                                                    }}
                                                >
                                                    Reject
                                                </Button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    );
}
