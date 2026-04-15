import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { User, Bell, Shield, Trash2, Download, AlertCircle } from "lucide-react";
import { useUser } from "@/contexts/UserContext";
import { toast } from "sonner";
import { api } from "@/lib/api";

export function SettingsContent() {
    const { user } = useUser();
    const [loading, setLoading] = useState(false);
    const [prefs, setPrefs] = useState({
        email_enabled: true,
        push_enabled: true,
        marketing_enabled: false,
        webinar_alerts: true,
        job_match_alerts: true,
        min_match_score: 75
    });

    useEffect(() => {
        api.getNotificationPreferences().then((result) => setPrefs(result));
    }, []);

    const handleUpdatePrefs = async (key, value) => {
        const newPrefs = { ...prefs, [key]: value };
        setPrefs(newPrefs);
        try {
            await api.updateNotificationPreferences({ [key]: value });
            toast.success("Preferences updated");
        } catch (err) {
            toast.error("Failed to save preference");
        }
    };

    const handleExportData = async () => {
        try {
            const data = await api.get("/api/users/me/gdpr/export");
            const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = `career_compass_data_${user.name.replace(/\s+/g, '_').toLowerCase()}.json`;
            a.click();
            toast.success("Data export successful");
        } catch (err) {
            toast.error("Export failed");
        }
    };

    const handleDeleteAccount = async () => {
        if (confirm("CRITICAL: This will permanently delete all your profile data, applications, and account history. This cannot be undone. Proceed?")) {
            try {
                await api.delete("/api/users/me/gdpr/delete");
                toast.success("Account deleted successfully");
                window.location.href = "/";
            } catch (err) {
                toast.error("Deletion failed");
            }
        }
    };

    const handleUpdateAccount = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const name = e.target.name.value;
            const phone = e.target.phone.value;
            await api.updateProfile({
                full_name: name,
                mobile: phone
            });
            toast.success("Account settings updated");
        } catch (err) {
            toast.error("Failed to update account settings");
        } finally {
            setLoading(false);
        }
    };

    const handleUpdatePassword = async (e) => {
        e.preventDefault();
        const currPass = e.target["curr-pass"].value;
        const newPass = e.target["new-pass"].value;

        if (!newPass || newPass.length < 6) {
            toast.error("New password must be at least 6 characters");
            return;
        }

        try {
            setLoading(true);
            await api.put("/api/users/me", { password: newPass });
            toast.success("Password updated successfully");
            e.target.reset();
        } catch (err) {
            toast.error("Failed to update password");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            {/* Dashboard Layout already injects a global header, so local title is removed to prevent duplication */}

            <Tabs defaultValue="account" className="w-full">
                <TabsList className="grid w-full grid-cols-4 lg:w-[600px] h-11 bg-slate-100 p-1 border border-slate-200">
                    <TabsTrigger value="account" className="gap-2 data-[state=active]:bg-primary data-[state=active]:text-white">
                        <User className="w-4 h-4" /> Account
                    </TabsTrigger>
                    <TabsTrigger value="notifications" className="gap-2 data-[state=active]:bg-primary data-[state=active]:text-white">
                        <Bell className="w-4 h-4" /> Notifications
                    </TabsTrigger>
                    <TabsTrigger value="privacy" className="gap-2 data-[state=active]:bg-primary data-[state=active]:text-white">
                        <Shield className="w-4 h-4" /> Privacy
                    </TabsTrigger>
                    <TabsTrigger value="security" className="gap-2 data-[state=active]:bg-primary data-[state=active]:text-white">
                        <AlertCircle className="w-4 h-4" /> Security
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="account" className="mt-6">
                    <Card className="border-slate-200 shadow-sm rounded-[2rem] overflow-hidden bg-white">
                        <CardHeader className="bg-slate-50 border-b border-slate-100 py-6 px-8">
                            <CardTitle className="text-xl font-bold font-display">Account Information</CardTitle>
                            <CardDescription className="text-sm font-medium">Update your personal details and contact information.</CardDescription>
                        </CardHeader>
                        <CardContent className="p-8">
                            <form onSubmit={handleUpdateAccount} className="space-y-4">
                                <div className="grid gap-4 sm:grid-cols-2">
                                    <div className="space-y-2">
                                        <Label htmlFor="name">Full Name</Label>
                                        <Input id="name" defaultValue={user?.name} className="bg-slate-50 border-slate-200" />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="email">Email Address</Label>
                                        <Input id="email" type="email" defaultValue={user?.email} disabled className="bg-slate-100 border-slate-200 font-medium text-slate-500" />
                                        <p className="text-[10px] text-muted-foreground italic">Email changes require support verification.</p>
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="phone">Phone Number</Label>
                                    <Input id="phone" defaultValue={user?.profile?.mobile || ""} placeholder="+1 (555) 000-0000" className="bg-slate-50 border-slate-200" />
                                </div>
                                <div className="flex justify-end">
                                    <Button type="submit" disabled={loading} className="font-bold">
                                        {loading ? "Saving..." : "Save Changes"}
                                    </Button>
                                </div>
                            </form>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="notifications" className="mt-0">
                    <Card className="border-slate-200 shadow-sm rounded-[2rem] overflow-hidden bg-white">
                        <CardHeader className="bg-slate-50 border-b border-slate-100 py-6 px-8">
                            <CardTitle className="text-xl font-bold font-display">Notification Preferences</CardTitle>
                            <CardDescription className="text-sm font-medium">Control how and when you receive updates across different channels.</CardDescription>
                        </CardHeader>
                        <CardContent className="p-8 space-y-8">
                            <div className="p-6 bg-gradient-to-r from-[#F5A623]/10 to-[#14B8A6]/10 rounded-[1.5rem] border border-[#F5A623]/20 flex items-start gap-5">
                                <div className="w-12 h-12 rounded-2xl bg-white shadow-sm flex items-center justify-center shrink-0 border border-slate-100">
                                    <Shield className="w-6 h-6 text-[#F5A623]" />
                                </div>
                                <div className="pt-1">
                                    <h4 className="text-sm font-black text-slate-800 uppercase tracking-widest mb-1.5">Transactional Alerts</h4>
                                    <p className="text-sm text-slate-600 leading-relaxed font-medium">Critical alerts like password resets, security notifications, and application confirmations are securely locked and always enabled for your safety.</p>
                                </div>
                            </div>

                            <div className="space-y-6">
                                <div className="flex items-center justify-between group">
                                    <div className="space-y-1">
                                        <Label className="text-sm font-bold text-slate-800">Email Notifications</Label>
                                        <p className="text-sm text-slate-500 font-medium">Receive match alerts and status updates via email.</p>
                                    </div>
                                    <Switch checked={prefs.email_enabled} onCheckedChange={(v) => handleUpdatePrefs("email_enabled", v)} className="data-[state=checked]:bg-[#14B8A6]" />
                                </div>

                                <div className="flex items-center justify-between group pt-6 border-t border-slate-100">
                                    <div className="space-y-1">
                                        <Label className="text-sm font-bold text-slate-800">Webinar & Event Alerts</Label>
                                        <p className="text-sm text-slate-500 font-medium">Get reminded of upcoming live sessions and workshops.</p>
                                    </div>
                                    <Switch checked={prefs.webinar_alerts} onCheckedChange={(v) => handleUpdatePrefs("webinar_alerts", v)} className="data-[state=checked]:bg-[#14B8A6]" />
                                </div>

                                <div className="flex items-center justify-between group pt-6 border-t border-slate-100">
                                    <div className="space-y-1">
                                        <Label className="text-sm font-bold text-slate-800">AI Job Match Smarts</Label>
                                        <p className="text-sm text-slate-500 font-medium">Only notify me when match score is over {prefs.min_match_score}%</p>
                                    </div>
                                    <div className="flex items-center gap-6">
                                        <div className="flex items-center gap-2 bg-slate-50 p-1.5 rounded-xl border border-slate-200">
                                            <Input
                                                type="number"
                                                className="w-16 h-8 bg-transparent border-0 text-center font-black text-sm text-slate-700 focus-visible:ring-0"
                                                value={prefs.min_match_score}
                                                onChange={(e) => handleUpdatePrefs("min_match_score", parseInt(e.target.value))}
                                            />
                                            <span className="text-xs font-black text-slate-400 pr-2">%</span>
                                        </div>
                                        <Switch checked={prefs.job_match_alerts} onCheckedChange={(v) => handleUpdatePrefs("job_match_alerts", v)} className="data-[state=checked]:bg-[#14B8A6]" />
                                    </div>
                                </div>

                                <div className="flex items-center justify-between group pt-6 border-t border-slate-100">
                                    <div className="space-y-1">
                                        <Label className="text-sm font-bold text-slate-800">Marketing & Discounts</Label>
                                        <p className="text-sm text-slate-500 font-medium">Opt-in for premium subscription offers and career success kits.</p>
                                    </div>
                                    <Switch checked={prefs.marketing_enabled} onCheckedChange={(v) => handleUpdatePrefs("marketing_enabled", v)} className="data-[state=checked]:bg-[#14B8A6]" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="privacy" className="mt-0">
                    <Card className="border-slate-200 shadow-sm rounded-[2rem] overflow-hidden bg-white">
                        <CardHeader className="bg-slate-50 border-b border-slate-100 py-6 px-8">
                            <CardTitle className="text-xl font-bold font-display">Privacy & Data</CardTitle>
                            <CardDescription className="text-sm font-medium">Control your visibility and manage your personal footprint.</CardDescription>
                        </CardHeader>
                        <CardContent className="p-8 space-y-10">
                            <div className="flex items-center justify-between group">
                                    <div className="space-y-1">
                                        <Label className="text-sm font-bold text-slate-800">Public Profile Discovery</Label>
                                        <p className="text-sm text-slate-500 font-medium">Allow verified recruiters to find your profile in talent searches.</p>
                                    </div>
                                    <Switch defaultChecked className="data-[state=checked]:bg-[#14B8A6]" />
                            </div>

                            <div className="pt-10 border-t border-border/50 space-y-6">
                                <div className="space-y-1">
                                    <h4 className="text-sm font-bold text-slate-800">Data Portability</h4>
                                    <p className="text-sm text-slate-500 font-medium italic">Download all your profile data and historical applications in a standard JSON format.</p>
                                </div>
                                <Button variant="outline" size="lg" className="h-12 px-8 rounded-xl font-bold gap-3 border-slate-200 hover:bg-slate-50 transition-all text-slate-700" onClick={handleExportData}>
                                    <Download className="w-4 h-4" /> Export Data Archive
                                </Button>
                            </div>

                            <div className="pt-10 border-t border-rose-500/20 space-y-6">
                                <div className="space-y-1">
                                    <h4 className="text-sm font-black uppercase tracking-widest text-rose-500">Danger Zone</h4>
                                    <p className="text-xs text-muted-foreground font-medium italic">Permanently erase your account and all associated data. This action is irreversible.</p>
                                </div>
                                <Button variant="destructive" size="lg" className="h-12 px-8 rounded-xl font-black text-xs uppercase tracking-widest gap-3 shadow-lg shadow-rose-500/10 hover:shadow-rose-500/20 transition-all" onClick={handleDeleteAccount}>
                                    <Trash2 className="w-4 h-4" /> Delete Account
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="security" className="mt-0">
                    <Card className="border-slate-200 shadow-sm rounded-[2rem] overflow-hidden bg-white">
                        <CardHeader className="bg-slate-50 border-b border-slate-100 py-6 px-8">
                            <CardTitle className="text-xl font-bold font-display">Security Settings</CardTitle>
                            <CardDescription className="text-sm font-medium">Maintain a secure environment for your career credentials.</CardDescription>
                        </CardHeader>
                        <CardContent className="p-8">
                            <form onSubmit={handleUpdatePassword} className="space-y-6 max-w-lg">
                                <div className="space-y-2">
                                    <Label htmlFor="curr-pass" className="text-sm font-bold text-slate-700">Current Password</Label>
                                    <Input id="curr-pass" type="password" required className="h-12 bg-slate-50 border-slate-200 rounded-xl focus-visible:ring-[#14B8A6]/40" />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="new-pass" className="text-sm font-bold text-slate-700">New Password</Label>
                                    <Input id="new-pass" type="password" required className="h-12 bg-slate-50 border-slate-200 rounded-xl focus-visible:ring-[#14B8A6]/40" />
                                </div>
                                <div className="flex justify-end pt-4">
                                    <Button type="submit" disabled={loading} className="h-12 px-8 rounded-xl font-bold shadow-lg shadow-[#14B8A6]/20 bg-[#14B8A6] hover:bg-[#14B8A6]/90 transition-all text-white">
                                        {loading ? "Updating..." : "Update Credentials"}
                                    </Button>
                                </div>
                            </form>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    );
}
