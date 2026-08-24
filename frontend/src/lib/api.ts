import {
  DashboardSummary, CustomerListItem, CustomerDetail,
  SegmentSummary, ChurnSummary, CLVSummary, JourneyFunnel,
  CohortAnalysis, ProductAnalytics, Insight, Recommendation,
  CSVValidationReport, SystemStats, AuditLog, User, AuthResponse
} from "@/types";

const getApiBaseUrl = (): string => {
  if (process.env.NEXT_PUBLIC_API_URL) {
    return process.env.NEXT_PUBLIC_API_URL.replace(/\/+$/, "");
  }
  if (typeof window !== "undefined") {
    return "/api/v1";
  }
  return "http://127.0.0.1:8000/api/v1";
};

const API_BASE_URL = getApiBaseUrl();

export function getStoredToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("analytics_token");
}

export function setStoredToken(token: string | null) {
  if (typeof window === "undefined") return;
  if (token) {
    localStorage.setItem("analytics_token", token);
  } else {
    localStorage.removeItem("analytics_token");
  }
}

async function fetchWithAuth<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = getStoredToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const url = `${API_BASE_URL}${endpoint}`;
  const response = await fetch(url, {
    ...options,
    headers,
  });

  if (!response.ok) {
    let errorMsg = `API Error: ${response.status} ${response.statusText}`;
    try {
      const errData = await response.json();
      if (errData.detail) {
        errorMsg = typeof errData.detail === "string" ? errData.detail : JSON.stringify(errData.detail);
      }
    } catch {
      // ignore
    }
    throw new Error(errorMsg);
  }

  return response.json();
}

export const api = {
  // Auth
  login: async (email: string, password: string): Promise<AuthResponse> => {
    return fetchWithAuth<AuthResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
  },

  register: async (email: string, password: string, full_name?: string, role?: string): Promise<User> => {
    return fetchWithAuth<User>("/auth/register", {
      method: "POST",
      body: JSON.stringify({ email, password, full_name, role }),
    });
  },

  getMe: async (): Promise<User> => {
    return fetchWithAuth<User>("/auth/me");
  },

  // Dashboard
  getDashboardSummary: async (filters: Record<string, string> = {}): Promise<DashboardSummary> => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([k, v]) => {
      if (v) params.append(k, v);
    });
    const qs = params.toString() ? `?${params.toString()}` : "";
    return fetchWithAuth<DashboardSummary>(`/dashboard/summary${qs}`);
  },

  // Customers
  getCustomers: async (params: Record<string, any> = {}): Promise<{
    items: CustomerListItem[];
    total: number;
    page: number;
    page_size: number;
    total_pages: number;
  }> => {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== "") {
        searchParams.append(k, String(v));
      }
    });
    return fetchWithAuth<{
      items: CustomerListItem[];
      total: number;
      page: number;
      page_size: number;
      total_pages: number;
    }>(`/customers?${searchParams.toString()}`);
  },

  getCustomerDetail: async (id: string): Promise<CustomerDetail> => {
    return fetchWithAuth<CustomerDetail>(`/customers/${id}`);
  },

  // Segments
  getSegments: async (): Promise<SegmentSummary[]> => {
    return fetchWithAuth<SegmentSummary[]>("/segments");
  },

  getSegmentCustomers: async (segmentName: string, page = 1, pageSize = 20): Promise<{
    items: CustomerListItem[];
    total: number;
    page: number;
    page_size: number;
    total_pages: number;
  }> => {
    return fetchWithAuth<{
      items: CustomerListItem[];
      total: number;
      page: number;
      page_size: number;
      total_pages: number;
    }>(`/segments/${encodeURIComponent(segmentName)}/customers?page=${page}&page_size=${pageSize}`);
  },

  // Churn
  getChurnSummary: async (): Promise<ChurnSummary> => {
    return fetchWithAuth<ChurnSummary>("/churn/summary");
  },

  retrainChurnModel: async (): Promise<any> => {
    return fetchWithAuth<any>("/churn/retrain", { method: "POST" });
  },

  // CLV
  getCLVSummary: async (): Promise<CLVSummary> => {
    return fetchWithAuth<CLVSummary>("/clv/summary");
  },

  recalculateCLV: async (): Promise<any> => {
    return fetchWithAuth<any>("/clv/recalculate", { method: "POST" });
  },

  // Journey & Cohorts
  getJourneyFunnel: async (filters: Record<string, string> = {}): Promise<JourneyFunnel> => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([k, v]) => {
      if (v) params.append(k, v);
    });
    return fetchWithAuth<JourneyFunnel>(`/journey/funnel?${params.toString()}`);
  },

  getCohorts: async (): Promise<CohortAnalysis> => {
    return fetchWithAuth<CohortAnalysis>("/cohorts");
  },

  // Products & Basket
  getProductAnalytics: async (): Promise<ProductAnalytics> => {
    return fetchWithAuth<ProductAnalytics>("/products");
  },

  // Insights & Recommendations
  getInsights: async (): Promise<Insight[]> => {
    return fetchWithAuth<Insight[]>("/insights");
  },

  refreshInsights: async (): Promise<Insight[]> => {
    return fetchWithAuth<Insight[]>("/insights/refresh", { method: "POST" });
  },

  getRecommendations: async (): Promise<Recommendation[]> => {
    return fetchWithAuth<Recommendation[]>("/recommendations");
  },

  refreshRecommendations: async (): Promise<Recommendation[]> => {
    return fetchWithAuth<Recommendation[]>("/recommendations/refresh", { method: "POST" });
  },

  // Data Import & Seed
  validateCSV: async (file: File): Promise<CSVValidationReport> => {
    const formData = new FormData();
    formData.append("file", file);
    const token = getStoredToken();
    const headers: Record<string, string> = {};
    if (token) headers["Authorization"] = `Bearer ${token}`;

    const res = await fetch(`${API_BASE_URL}/data/validate`, {
      method: "POST",
      headers,
      body: formData,
    });
    if (!res.ok) throw new Error("Validation failed");
    return res.json();
  },

  uploadCSV: async (file: File): Promise<any> => {
    const formData = new FormData();
    formData.append("file", file);
    const token = getStoredToken();
    const headers: Record<string, string> = {};
    if (token) headers["Authorization"] = `Bearer ${token}`;

    const res = await fetch(`${API_BASE_URL}/data/upload`, {
      method: "POST",
      headers,
      body: formData,
    });
    if (!res.ok) throw new Error("Upload failed");
    return res.json();
  },

  seedDemoData: async (): Promise<any> => {
    return fetchWithAuth<any>("/data/seed-demo", { method: "POST" });
  },

  getImportHistory: async (): Promise<any[]> => {
    return fetchWithAuth<any[]>("/data/imports");
  },

  // Admin
  getUsers: async (): Promise<User[]> => {
    return fetchWithAuth<User[]>("/admin/users");
  },

  createUser: async (userData: any): Promise<User> => {
    return fetchWithAuth<User>("/admin/users", {
      method: "POST",
      body: JSON.stringify(userData),
    });
  },

  updateUser: async (id: string, userData: any): Promise<User> => {
    return fetchWithAuth<User>(`/admin/users/${id}`, {
      method: "PUT",
      body: JSON.stringify(userData),
    });
  },

  deleteUser: async (id: string): Promise<any> => {
    return fetchWithAuth<any>(`/admin/users/${id}`, { method: "DELETE" });
  },

  getSystemStats: async (): Promise<SystemStats> => {
    return fetchWithAuth<SystemStats>("/admin/stats");
  },

  recalculateAllAnalytics: async (): Promise<any> => {
    return fetchWithAuth<any>("/admin/recalculate", { method: "POST" });
  },

  getAuditLogs: async (): Promise<AuditLog[]> => {
    return fetchWithAuth<AuditLog[]>("/admin/audit-logs");
  },

  // Reports
  getExecutiveReport: async (): Promise<any> => {
    return fetchWithAuth<any>("/reports");
  },

  getExportCsvUrl: () => `${API_BASE_URL}/reports/export/csv`,
};
