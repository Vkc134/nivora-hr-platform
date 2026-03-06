const getBaseUrl = () => {
  // 1. Check for manual environment variable override
  if (import.meta.env.VITE_API_URL) return import.meta.env.VITE_API_URL;

  // 2. In browser, detect the current host (works for internal networking/IPs)
  if (typeof window !== "undefined") {
    const { hostname, protocol } = window.location;
    // Common local development patterns
    if (hostname !== "localhost" && hostname !== "127.0.0.1") {
      return `${protocol}//${hostname}:8000`; // Assume backend is on port 8000
    }
  }

  // 3. Fallback
  return "http://localhost:8000";
};

const API_URL = getBaseUrl();
class ApiClient {
  token = null;
  onUnauthorized = null;
  constructor() {
    this.token = localStorage.getItem("auth_token");
  }
  setToken(token) {
    this.token = token;
    if (token) {
      localStorage.setItem("auth_token", token);
    } else {
      localStorage.removeItem("auth_token");
    }
  }
  getToken() {
    return this.token;
  }
  getBaseUrl() {
    return API_URL;
  }
  async request(path, options = {}) {
    const headers = {
      "Content-Type": "application/json",
      ...options.headers || {}
    };
    if (this.token) {
      headers["Authorization"] = `Bearer ${this.token}`;
    }

    if (headers["Content-Type"] === undefined) {
      delete headers["Content-Type"];
    }
    const response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers
    });
    if (!response.ok) {
      if (response.status === 401 && this.onUnauthorized && !path.includes("/auth/login") && !path.includes("/auth/google-login")) {
        this.onUnauthorized();
      }
      const error = await response.json().catch(() => ({ detail: "Request failed" }));
      throw new Error(error.detail || `HTTP ${response.status}`);
    }
    return response.json();
  }

  async get(path) {
    return this.request(path);
  }

  async post(path, body) {
    return this.request(path, {
      method: "POST",
      body: body ? JSON.stringify(body) : undefined,
    });
  }

  async put(path, body) {
    return this.request(path, {
      method: "PUT",
      body: body ? JSON.stringify(body) : undefined,
    });
  }

  async delete(path) {
    return this.request(path, { method: "DELETE" });
  }

  // Auth
  async signup(email, password, fullName, role) {
    const data = await this.request("/api/auth/signup", {
      method: "POST",
      body: JSON.stringify({ email, password, full_name: fullName, role })
    });
    this.setToken(data.access_token);
    return data;
  }
  async adminProvisionUser(email, password, fullName, role) {
    return this.request("/api/auth/signup", {
      method: "POST",
      body: JSON.stringify({ email, password, full_name: fullName, role })
    });
  }
  async login(email, password, role) {
    const data = await this.request("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password, role })
    });
    this.setToken(data.access_token);
    return data;
  }
  async forgotPassword(email) {
    return this.request("/api/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify({ email })
    });
  }
  async resetPassword(token, new_password) {
    return this.request("/api/auth/reset-password", {
      method: "POST",
      body: JSON.stringify({ token, new_password })
    });
  }
  async googleLogin(idToken, role = "jobseeker") {
    const data = await this.request("/api/auth/google-login", {
      method: "POST",
      body: JSON.stringify({ id_token: idToken, role })
    });
    this.setToken(data.access_token);
    return data;
  }
  logout() {
    this.setToken(null);
  }
  // Users
  async getMe() {
    return this.request("/api/users/me");
  }
  async updateProfile(data) {
    return this.request("/api/users/me/profile", {
      method: "PUT",
      body: JSON.stringify(data)
    });
  }
  async uploadResume(file) {
    const formData = new FormData();
    formData.append("file", file);
    return this.request("/api/users/me/resume", {
      method: "POST",
      body: formData,
      headers: {
        // Fetch will set the correct boundary automatically if we don't set Content-Type
        "Content-Type": undefined
      }
    });
  }
  // Admin User Management
  async listUsers() {
    return this.request("/api/users");
  }
  async deleteUser(id) {
    return this.request(`/api/users/${id}`, {
      method: "DELETE"
    });
  }
  async updateUserRole(id, role) {
    return this.request(`/api/users/${id}/role`, {
      method: "PUT",
      body: JSON.stringify({
        role
      })
    });
  }
  async listStudents() {
    return this.request("/api/admin/users/students");
  }
  async listJobSeekers() {
    return this.request("/api/admin/users/job-seekers");
  }
  async listHRAccounts() {
    return this.request("/api/admin/users/hr");
  }
  async listPendingHR() {
    return this.request("/api/admin/hr/pending");
  }
  async approveHR(id) {
    return this.request(`/api/admin/hr/${id}/approve`, {
      method: "PATCH"
    });
  }
  async rejectHR(id) {
    return this.request(`/api/admin/hr/${id}/reject`, {
      method: "PATCH"
    });
  }
  // Jobs
  async listJobs(params) {
    const query = new URLSearchParams();
    if (params?.status) query.set("status", params.status);
    if (params?.department) query.set("department", params.department);
    if (params?.search) query.set("search", params.search);
    const qs = query.toString();
    return this.request(`/api/jobs${qs ? "?" + qs : ""}`);
  }
  async listMyJobs() {
    return this.request("/api/jobs/my");
  }
  async getJob(id) {
    return this.request(`/api/jobs/${id}`);
  }
  async createJob(data) {
    return this.request("/api/jobs", {
      method: "POST",
      body: JSON.stringify(data)
    });
  }
  async updateJob(id, data) {
    return this.request(`/api/jobs/${id}`, {
      method: "PUT",
      body: JSON.stringify(data)
    });
  }
  async deleteJob(id) {
    return this.request(`/api/jobs/${id}`, { method: "DELETE" });
  }
  async bulkUploadJobs(file) {
    const formData = new FormData();
    formData.append("file", file);
    return this.request("/api/jobs/bulk-upload", {
      method: "POST",
      body: formData,
      headers: {
        "Content-Type": undefined
      }
    });
  }
  async bulkDeleteJobs(jobIds) {
    return this.request("/api/jobs/bulk/delete", {
      method: "POST",
      body: JSON.stringify({ job_ids: jobIds })
    });
  }
  async bulkUpdateJobStatus(jobIds, status) {
    return this.request("/api/jobs/bulk/status", {
      method: "POST",
      body: JSON.stringify({ job_ids: jobIds, status })
    });
  }
  async bulkUploadViaImage(file) {
    const formData = new FormData();
    formData.append("file", file);
    return this.request("/api/jobs/image-upload", {
      method: "POST",
      body: formData,
      headers: {
        "Content-Type": undefined
      }
    });
  }
  // Applications
  async myApplications() {
    return this.request("/api/applications/my");
  }
  async jobApplications(jobId) {
    return this.request(`/api/applications/job/${jobId}`);
  }
  async applyToJob(jobId, coverLetter) {
    return this.request("/api/applications", {
      method: "POST",
      body: JSON.stringify({ job_id: jobId, cover_letter: coverLetter })
    });
  }
  async applyToJobWithResume(jobId, coverLetter, resumeFile) {
    const formData = new FormData();
    formData.append("job_id", jobId);
    if (coverLetter) formData.append("cover_letter", coverLetter);
    if (resumeFile) formData.append("resume_file", resumeFile);

    const token = this.getToken();
    const response = await fetch(`${API_URL}/api/applications/with-resume`, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${token}`
      },
      body: formData
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || "Failed to apply with resume");
    }
    return response.json();
  }
  async updateApplication(id, status) {
    return this.request(`/api/applications/${id}`, {
      method: "PUT",
      body: JSON.stringify({ status })
    });
  }
  async deleteApplication(id) {
    return this.request(`/api/applications/${id}`, {
      method: "DELETE"
    });
  }
  // Companies
  async listCompanies() {
    return this.request("/api/companies");
  }
  async createCompany(data) {
    return this.request("/api/companies", {
      method: "POST",
      body: JSON.stringify(data)
    });
  }
  // Generic Methods
  async get(path) {
    return this.request(path, { method: "GET" });
  }

  async post(path, data) {
    return this.request(path, {
      method: "POST",
      body: JSON.stringify(data)
    });
  }

  async put(path, data) {
    return this.request(path, {
      method: "PUT",
      body: JSON.stringify(data)
    });
  }

  async delete(path) {
    return this.request(path, { method: "DELETE" });
  }

  // Notifications
  async listNotifications(params = {}) {
    const query = new URLSearchParams();
    if (params.unread_only) query.set("unread_only", "true");
    if (params.type) query.set("type", params.type);
    const qs = query.toString();
    return this.get(`/api/notifications${qs ? "?" + qs : ""}`);
  }

  async markNotificationRead(id) {
    return this.put(`/api/notifications/${id}/read`);
  }

  async markAllNotificationsRead() {
    return this.put("/api/notifications/mark-all-read");
  }

  async clearAllNotifications() {
    return this.delete("/api/notifications/clear-all");
  }

  async getNotificationPreferences() {
    return this.get("/api/notifications/preferences");
  }

  async updateNotificationPreferences(data) {
    return this.put("/api/notifications/preferences", data);
  }

  // Webinars
  async listWebinars(params = {}) {
    const query = new URLSearchParams();
    if (params.category) query.set("category", params.category);
    if (params.event_type) query.set("event_type", params.event_type);
    if (params.only_upcoming !== undefined) query.set("only_upcoming", params.only_upcoming);
    const qs = query.toString();
    return this.get(`/api/webinars${qs ? "?" + qs : ""}`);
  }

  async registerWebinar(id) {
    return this.post(`/api/webinars/${id}/register`);
  }

  async myWebinars() {
    return this.get("/api/webinars/my");
  }

  async getWebinarStats() {
    return this.get("/api/webinars/admin/stats");
  }

  // Projects (Student Portfolio)
  async listMyProjects() {
    return this.get("/api/projects/my");
  }

  async createProject(data) {
    return this.post("/api/projects", data);
  }

  async updateProject(id, data) {
    return this.put(`/api/projects/${id}`, data);
  }

  async deleteProject(id) {
    return this.delete(`/api/projects/${id}`);
  }

  // Project Tasks (Admin Assigned)
  async listTasks(params = {}) {
    const query = new URLSearchParams();
    if (params.category) query.set("category", params.category);
    if (params.status) query.set("status", params.status);
    const qs = query.toString();
    return this.get(`/api/projects/tasks${qs ? "?" + qs : ""}`);
  }

  async createTask(data) {
    return this.post("/api/projects/tasks", data);
  }

  async submitTask(taskId, data) {
    return this.post(`/api/projects/tasks/${taskId}/submit`, data);
  }

  async mySubmissions() {
    return this.get("/api/projects/submissions/my");
  }

  async listTaskSubmissions(taskId) {
    return this.get(`/api/projects/tasks/${taskId}/submissions`);
  }

  async reviewSubmission(id, data) {
    return this.put(`/api/projects/submissions/${id}/review`, data);
  }

  // Admin Project Tasks
  async adminListTasks() {
    return this.get("/api/admin/tasks");
  }
  async adminCreateTask(data) {
    return this.post("/api/admin/tasks", data);
  }
  async adminUpdateTask(id, data) {
    return this.put(`/api/admin/tasks/${id}`, data);
  }
  async adminDeleteTask(id) {
    return this.delete(`/api/admin/tasks/${id}`);
  }

  // Admin Webinars
  async adminListWebinars() {
    return this.get("/api/admin/webinars");
  }
  async adminCreateWebinar(data) {
    return this.post("/api/admin/webinars", data);
  }
  async adminUpdateWebinar(id, data) {
    return this.put(`/api/admin/webinars/${id}`, data);
  }
  async adminDeleteWebinar(id) {
    return this.delete(`/api/admin/webinars/${id}`);
  }

  // Notifications
  async listNotifications(params = {}) {
    const query = new URLSearchParams(params).toString();
    return this.get(`/api/notifications${query ? `?${query}` : ""}`);
  }
  async markNotificationRead(id) {
    return this.put(`/api/notifications/${id}/read`);
  }
  async markAllNotificationsRead() {
    return this.put("/api/notifications/mark-all-read");
  }
  async clearNotifications() {
    return this.delete("/api/notifications/clear-all");
  }
  async getNotificationPreferences() {
    return this.get("/api/notifications/preferences");
  }
  async updateNotificationPreferences(data) {
    return this.put("/api/notifications/preferences", data);
  }

  // HR Subscriptions
  async getSubscriptionPlans() {
    return this.get("/api/subscriptions/plans");
  }

  async getSubscriptionUsage() {
    return this.get("/api/subscriptions/usage");
  }

  async getMySubscription() {
    return this.get("/api/subscriptions/me");
  }

  async createSubscriptionOrder(planId) {
    return this.post("/api/subscriptions/create-order", { plan_id: planId });
  }

  async verifySubscriptionPayment(data) {
    return this.post("/api/subscriptions/webhook", data);
  }

  async downgradeToFree() {
    return this.post("/api/subscriptions/downgrade-to-free");
  }

  async adminGetAllSubscriptions() {
    return this.get("/api/subscriptions/admin/all");
  }

  // HR Access System (Masked Candidates)
  listMaskedCandidates() {
    return this.get("/api/hr-access/applications");
  }

  getCandidateDetail(applicationId) {
    return this.get(`/api/hr-access/application/${applicationId}`);
  }

  requestResumeAccess(applicationId) {
    return this.post(`/api/hr-access/request-resume/${applicationId}`);
  }

  getPendingResumeCount() {
    return this.get("/api/hr-access/pending-count");
  }

  getResumePreviewUrl(applicationId) {
    const baseUrl = getBaseUrl();
    const token = this.getToken();
    return `${baseUrl}/api/hr-access/resume-preview/${applicationId}?token=${token}`;
  }

  // Admin Resume Access Management
  async fetchResumeRequests() {
    return this.get("/api/hr-access/admin/requests");
  }

  async approveResumeRequest(applicationId) {
    return this.post(`/api/hr-access/admin/unlock/${applicationId}`);
  }

  async bulkApproveResumeRequests() {
    return this.post("/api/hr-access/admin/unlock-all");
  }

  async clearAllResumeRequests() {
    return this.post("/api/hr-access/admin/clear-all");
  }

  // CMS
  async listCMSPages() {
    return this.get("/api/admin/cms/pages");
  }
  async createCMSPage(data) {
    return this.post("/api/admin/cms/pages", data);
  }
  async updateCMSPage(id, data) {
    return this.put(`/api/admin/cms/pages/${id}`, data);
  }
  async deleteCMSPage(id) {
    return this.delete(`/api/admin/cms/pages/${id}`);
  }
  async listCMSAssets() {
    return this.get("/api/admin/cms/assets");
  }
  async createCMSAsset(data) {
    return this.post("/api/admin/cms/assets", data);
  }
  async toggleCMSAsset(id) {
    return this.put(`/api/admin/cms/assets/${id}/toggle`);
  }
  async deleteCMSAsset(id) {
    return this.delete(`/api/admin/cms/assets/${id}`);
  }

  // Security
  async getSecurityLoginAttempts() {
    return this.get("/api/admin/security/login-attempts");
  }
  async getSecurityAuditLogs() {
    return this.get("/api/admin/security/audit-logs");
  }
  async getSecuritySummary() {
    return this.get("/api/admin/security/summary");
  }
  async clearSecurityLoginAttempts() {
    return this.delete("/api/admin/security/login-attempts");
  }
  async clearSecurityAuditLogs() {
    return this.delete("/api/admin/security/audit-logs");
  }

  // Analytics
  async getAnalyticsPlatform(timeframe = "monthly") {
    return this.get(`/api/admin/analytics/platform?timeframe=${timeframe}`);
  }
  async getAnalyticsUserDistribution() {
    return this.get("/api/admin/analytics/user-distribution");
  }
  async getAnalyticsApplicationTrend() {
    return this.get("/api/admin/analytics/application-trend");
  }

  // Health
  async healthCheck() {
    return this.request("/api/health");
  }
}
export const api = new ApiClient();
