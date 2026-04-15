import { createContext, useContext, useState, useEffect } from "react";
import { api } from "@/lib/api";
import { toast } from "sonner";

const UserContext = createContext(void 0);

export function UserProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const calculateProfileCompletion = (userObj) => {
    if (!userObj || !userObj.profile) return 0;
    const profile = userObj.profile;
    const role = userObj.role;

    // Base fields required for everyone
    const baseFields = [
      { key: "full_name", weight: 1 },
      { key: "location", weight: 1 },
      { key: "mobile", weight: 1, altKey: "mobile_number" },
      { key: "skills", weight: 1, check: (val) => val && val.length > 0 }
    ];

    // Role-specific fields
    const roleFields = role === "student" ? [
      { key: "institution", weight: 1.5 },
      { key: "course", weight: 1.5 },
      { key: "year_of_study", weight: 1 },
      { key: "expected_graduation", weight: 1 }
    ] : [
      { key: "education", weight: 1, altKey: "highest_education" },
      { key: "experience_years", weight: 1, check: (val) => val !== undefined && val !== null },
      { key: "notice_period", weight: 1 },
      { key: "resume_url", weight: 2 }
    ];

    const requiredFields = [...baseFields, ...roleFields];

    let completedWeight = 0;
    let totalWeight = 0;

    requiredFields.forEach(field => {
      totalWeight += field.weight;
      const val = profile[field.key] || (field.altKey ? profile[field.altKey] : undefined);
      const isCompleted = field.check ? field.check(val) : (val !== undefined && val !== null && val !== "");
      if (isCompleted) {
        completedWeight += field.weight;
      }
    });

    return Math.round((completedWeight / totalWeight) * 100);
  };

  const normalizeUser = (apiUser) => {
    const profile = apiUser.profile || {};
    const completion = calculateProfileCompletion(apiUser);

    return {
      id: apiUser.id,
      email: apiUser.email,
      name: profile.full_name || apiUser.email,
      lastName: profile.last_name || "",
      role: apiUser.role,
      avatar: profile.avatar_url,
      profileCompletion: completion,
      // Spread all profile fields to ensure new fields are available
      profile: profile,
      // Keep backward compatibility for existing accesses
      skills: profile.skills || [],
      experience: profile.experience_years || 0,
      location: profile.location || "",
      headline: profile.headline || "",
      company_id: apiUser.company_id || null,
      createdAt: apiUser.created_at || new Date(),
    };
  };

  const refreshUser = async () => {
    try {
      const userData = await api.getMe();
      const normalized = normalizeUser(userData);
      setUser(normalized);
      return normalized;
    } catch (error) {
      console.error("Refresh user failed:", error);
      throw error;
    }
  };

  const checkAuth = async () => {
    try {
      const token = api.getToken();
      if (token) {
        const userData = await api.getMe();
        setUser(normalizeUser(userData));
      }
    } catch (error) {
      console.error("Auth check failed:", error);
      api.logout();
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    api.logout();
    setUser(null);
    toast.success("Logged out successfully");
  };

  const login = async (email, password, role) => {
    try {
      const data = await api.login(email, password, role);
      // api.login sets the token internally
      setUser(normalizeUser(data.user));
      return data;
    } catch (error) {
      throw error;
    }
  };

  const signup = async (email, password, fullName, role, companyName = null) => {
    try {
      const data = await api.signup(email, password, fullName, role, companyName);
      setUser(normalizeUser(data.user));
      return data;
    } catch (error) {
      throw error;
    }
  };

  useEffect(() => {
    api.onUnauthorized = () => {
      logout();
      toast.error("Session expired. Please log in again.");
    };
    checkAuth();
    return () => {
      api.onUnauthorized = null;
    };
  }, []);

  const updateProfile = async (data) => {
    try {
      const updatedProfile = await api.updateProfile(data);
      // We need to re-normalize because updateProfile only returns the profile, 
      // but normalizeUser expects the full user response.
      // Easiest is to just fetch the full user again or manually construct.
      const userData = await api.getMe();
      const normalized = normalizeUser(userData);
      setUser(normalized);
      return normalized.profile;
    } catch (error) {
      throw error;
    }
  };

  const googleLogin = async (idToken, role) => {
    try {
      const data = await api.googleLogin(idToken, role);
      setUser(normalizeUser(data.user));
      return data;
    } catch (error) {
      throw error;
    }
  };

  return (
    <UserContext.Provider value={{
      user,
      setUser,
      login,
      signup,
      googleLogin,
      logout,
      updateProfile,
      refreshUser,
      loading,
      isAuthenticated: !!user
    }}>
      {children}
    </UserContext.Provider>
  );
}
export function useUser() {
  const context = useContext(UserContext);
  if (context === void 0) {
    throw new Error("useUser must be used within a UserProvider");
  }
  return context;
}