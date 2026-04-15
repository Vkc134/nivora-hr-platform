import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { UserProvider } from "@/contexts/UserContext";
import { GoogleOAuthProvider } from "@react-oauth/google";
import LandingPage from "./pages/LandingPage";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import SelectRole from "./pages/SelectRole";
import Dashboard from "./pages/Dashboard";
import Profile from "./pages/Profile";
import JobDiscovery from "./pages/JobDiscovery";
import JobDetail from "./pages/JobDetail";
import MyApplications from "./pages/MyApplications";
import ResumeOptimizer from "./pages/ResumeOptimizer";
import PublicCMSPage from "./pages/PublicCMSPage";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import NotFound from "./pages/NotFound";
import ResumeTemplates from "./pages/ResumeTemplates";
import Conversations from "./pages/Conversations";
import AssessmentTake from "./pages/AssessmentTake";
import AssessmentReview from "./pages/AssessmentReview";

import { ThemeProvider } from "@/components/ThemeProvider";
import { WebSocketProvider } from "@/contexts/WebSocketContext";
const queryClient = new QueryClient();

const App = () => (
  <ThemeProvider attribute="class" defaultTheme="dark" storageKey="nexzibyte-theme">
    <QueryClientProvider client={queryClient}>
      <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID || ""}>
        <UserProvider>
          <TooltipProvider>
            <Toaster />
            <Sonner />
            <BrowserRouter>
              <WebSocketProvider>
                <Routes>
                  <Route path="/" element={<LandingPage />} />
                  <Route path="/login" element={<Login />} />
                  <Route path="/signup" element={<Signup />} />
                  <Route path="/forgot-password" element={<ForgotPassword />} />
                  <Route path="/reset-password" element={<ResetPassword />} />
                  <Route path="/p/:slug" element={<PublicCMSPage />} />
                  <Route path="/select-role" element={<SelectRole />} />
                  <Route path="/jobs" element={<JobDiscovery />} />
                  <Route path="/companies" element={<LandingPage />} />
                  <Route path="/dashboard" element={<Dashboard />} />
                  <Route path="/dashboard/jobs" element={<JobDiscovery />} />
                  <Route path="/dashboard/jobs/:id" element={<JobDetail />} />
                  <Route path="/dashboard/profile" element={<Profile />} />
                  <Route path="/dashboard/candidates" element={<Dashboard />} />
                  <Route path="/dashboard/conversations" element={<Conversations />} />
                  <Route path="/dashboard/applications" element={<MyApplications />} />
                  <Route path="/dashboard/requirements" element={<Dashboard />} />
                  <Route path="/dashboard/promotions" element={<Dashboard />} />
                  <Route path="/dashboard/webinars" element={<Dashboard />} />
                  <Route path="/dashboard/projects" element={<Dashboard />} />
                  <Route path="/dashboard/hr-analytics" element={<Dashboard />} />
                  <Route path="/dashboard/team" element={<Dashboard />} />

                  <Route path="/dashboard/users" element={<Dashboard />} />
                  <Route path="/dashboard/users/students" element={<Dashboard />} />
                  <Route path="/dashboard/users/jobseekers" element={<Dashboard />} />
                  <Route path="/dashboard/users/hr" element={<Dashboard />} />
                  <Route path="/dashboard/hr-approvals" element={<Dashboard />} />
                  <Route path="/dashboard/cms" element={<Dashboard />} />
                  <Route path="/dashboard/analytics" element={<Dashboard />} />
                  <Route path="/dashboard/security" element={<Dashboard />} />
                  <Route path="/dashboard/resume-requests" element={<Dashboard />} />
                  <Route path="/dashboard/notifications" element={<Dashboard />} />
                  <Route path="/dashboard/subscription" element={<Dashboard />} />
                  <Route path="/dashboard/subscriptions-admin" element={<Dashboard />} />
                  <Route path="/dashboard/settings" element={<Dashboard />} />
                  <Route path="/resume-optimizer" element={<ResumeOptimizer />} />
                  <Route path="/resume-templates" element={<ResumeTemplates />} />
                  <Route path="/assessment/:id" element={<AssessmentTake />} />
                  <Route path="/assessment/:id/review" element={<AssessmentReview />} />
                  <Route path="/dashboard/assessments" element={<Dashboard />} />
                  <Route path="/profile" element={<Navigate to="/dashboard/profile" replace />} />
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </WebSocketProvider>
            </BrowserRouter>
          </TooltipProvider>
        </UserProvider>
      </GoogleOAuthProvider>
    </QueryClientProvider>
  </ThemeProvider>
);
export default App;
