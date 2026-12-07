"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  API_BASE_URL,
  ApiEnvelope,
  ApiError,
  extractErrorDisplay,
} from "./api";

export interface AdminUser {
  id: string;
  email: string;
  fullName: string;
  role: "SUPER_ADMIN" | "HUMAS_EDITOR" | "BKK_OFFICER" | "SPMB_PANITIA";
  avatarUrl: string | null;
}

export interface ToastItem {
  id: string;
  message: string;
  detail?: string;
  tone: "success" | "error" | "info";
}

export interface ConfirmDialogOptions {
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: "warning" | "danger" | "info";
  badgeText?: string;
}

interface ActiveConfirmState extends ConfirmDialogOptions {
  resolve: (accepted: boolean) => void;
}

interface QuickBadges {
  unreadInquiries: number;
  newApplications: number;
}

interface AdminContextValue {
  user: AdminUser | null;
  accessToken: string | null;
  authReady: boolean;
  isDark: boolean;
  toggleTheme: () => void;
  setDarkTheme: (next: boolean) => void;
  badges: QuickBadges;
  refreshBadges: (force?: boolean) => Promise<void>;
  fetchDashboardStats: <T = unknown>(force?: boolean) => Promise<T>;
  login: (
    email: string,
    password: string,
  ) => Promise<{ ok: boolean; error?: string; technicalDetail?: string }>;
  logout: () => Promise<void>;
  adminRequest: <T>(
    path: string,
    options?: RequestInit & { isFormData?: boolean },
  ) => Promise<T>;
  showToast: (
    message: string,
    tone?: "success" | "error" | "info",
    detail?: string,
  ) => void;
  showErrorToast: (err: unknown, fallbackMessage?: string) => void;
  toasts: ToastItem[];
  dismissToast: (id: string) => void;
  confirmDialog: ActiveConfirmState | null;
  confirmAction: (options: ConfirmDialogOptions) => Promise<boolean>;
  resolveConfirm: (accepted: boolean) => void;
}

const AdminContext = createContext<AdminContextValue | null>(null);

const TOKEN_STORAGE_KEY = "marhas_admin_at";
const THEME_STORAGE_KEY = "marhas_admin_theme";

export function AdminProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AdminUser | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isDark, setIsDark] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [confirmDialog, setConfirmDialog] =
    useState<ActiveConfirmState | null>(null);
  const [badges, setBadges] = useState<QuickBadges>({
    unreadInquiries: 0,
    newApplications: 0,
  });

  const tokenRef = useRef<string | null>(null);
  const confirmQueueRef = useRef<ActiveConfirmState | null>(null);
  const statsCacheRef = useRef<{ data: unknown; expiresAt: number } | null>(
    null,
  );
  const statsInFlightRef = useRef<Promise<unknown> | null>(null);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const showToast = useCallback(
    (
      message: string,
      tone: "success" | "error" | "info" = "success",
      detail?: string,
    ) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { id, message, detail, tone }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((item) => item.id !== id));
      }, tone === "error" ? 6500 : 4200);
    },
    [],
  );

  const showErrorToast = useCallback(
    (err: unknown, fallbackMessage = "Terjadi kendala saat memproses data.") => {
      const { userMessage, technicalDetail } = extractErrorDisplay(
        err,
        fallbackMessage,
      );
      showToast(userMessage, "error", technicalDetail);
    },
    [showToast],
  );

  const confirmAction = useCallback(
    (options: ConfirmDialogOptions): Promise<boolean> => {
      return new Promise<boolean>((resolve) => {
        if (confirmQueueRef.current) {
          confirmQueueRef.current.resolve(false);
        }
        const entry: ActiveConfirmState = { ...options, resolve };
        confirmQueueRef.current = entry;
        setConfirmDialog(entry);
      });
    },
    [],
  );

  const resolveConfirm = useCallback((accepted: boolean) => {
    const current = confirmQueueRef.current;
    confirmQueueRef.current = null;
    setConfirmDialog(null);
    if (current) {
      current.resolve(accepted);
    }
  }, []);

  const setDarkTheme = useCallback((next: boolean) => {
    setIsDark(next);
    if (typeof document !== "undefined") {
      document.documentElement.classList.toggle("dark", next);
    }
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, next ? "dark" : "light");
      window.localStorage.setItem("theme", next ? "dark" : "light");
    } catch {
      // ignore storage errors
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setIsDark((prev) => {
      const next = !prev;
      if (typeof document !== "undefined") {
        document.documentElement.classList.toggle("dark", next);
      }
      try {
        window.localStorage.setItem(THEME_STORAGE_KEY, next ? "dark" : "light");
        window.localStorage.setItem("theme", next ? "dark" : "light");
      } catch {
        // ignore storage errors
      }
      return next;
    });
  }, []);

  const tryRefreshSession = useCallback(async (): Promise<string | null> => {
    try {
      const res = await fetch(`${API_BASE_URL}/auth/refresh`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      if (!res.ok) return null;
      const json = (await res.json()) as ApiEnvelope<{
        accessToken: string;
        user: AdminUser;
      }>;
      if (!json.success || !json.data?.accessToken) return null;

      tokenRef.current = json.data.accessToken;
      setAccessToken(json.data.accessToken);
      setUser(json.data.user);
      try {
        window.sessionStorage.setItem(TOKEN_STORAGE_KEY, json.data.accessToken);
      } catch {
        // ignore
      }
      return json.data.accessToken;
    } catch {
      return null;
    }
  }, []);

  const adminRequest = useCallback(
    async <T,>(
      path: string,
      options?: RequestInit & { isFormData?: boolean },
    ): Promise<T> => {
      const execute = async (bearer: string | null) => {
        const headers = new Headers(options?.headers || undefined);
        headers.set("Accept", "application/json");
        if (!options?.isFormData && !headers.has("Content-Type")) {
          headers.set("Content-Type", "application/json");
        }
        if (bearer) {
          headers.set("Authorization", `Bearer ${bearer}`);
        }

        return fetch(`${API_BASE_URL}${path}`, {
          ...options,
          credentials: "include",
          headers,
        });
      };

      let activeToken = tokenRef.current;
      let res: Response;
      try {
        res = await execute(activeToken);
      } catch {
        throw new ApiError({
          statusCode: 0,
          errorCode: "NETWORK_UNREACHABLE",
          userMessage:
            "Tidak dapat terhubung ke server API. Periksa koneksi jaringan atau status layanan backend.",
          technicalMessage: `Fetch failed for ${path}`,
        });
      }

      if (res.status === 401) {
        activeToken = await tryRefreshSession();
        if (activeToken) {
          res = await execute(activeToken);
        }
      }

      let json: ApiEnvelope<T>;
      try {
        json = (await res.json()) as ApiEnvelope<T>;
      } catch {
        throw new ApiError({
          statusCode: res.status,
          errorCode: "INVALID_SERVER_RESPONSE",
          userMessage:
            "Server memberikan respons yang tidak dapat dibaca. Silakan coba lagi.",
          technicalMessage: `Non-JSON HTTP ${res.status} from ${path}`,
        });
      }

      if (!res.ok || !json.success) {
        if (res.status === 401) {
          tokenRef.current = null;
          setAccessToken(null);
          setUser(null);
          try {
            window.sessionStorage.removeItem(TOKEN_STORAGE_KEY);
          } catch {
            // ignore
          }
        }
        throw new ApiError({
          statusCode: json.statusCode ?? res.status,
          errorCode: json.errorCode ?? `HTTP_${res.status}`,
          requestId: json.requestId,
          userMessage:
            json.userMessage ||
            json.message ||
            "Gagal memproses permintaan admin.",
          technicalMessage: json.technicalMessage || json.message,
          details: json.details,
        });
      }

      const method = (options?.method || "GET").toUpperCase();
      if (method !== "GET") {
        statsCacheRef.current = null;
      }

      return json.data;
    },
    [tryRefreshSession],
  );

  const fetchDashboardStats = useCallback(
    async <T = unknown,>(force = false): Promise<T> => {
      const now = Date.now();
      if (
        !force &&
        statsCacheRef.current &&
        statsCacheRef.current.expiresAt > now
      ) {
        return statsCacheRef.current.data as T;
      }

      if (!force && statsInFlightRef.current) {
        return statsInFlightRef.current as Promise<T>;
      }

      const req = adminRequest<{
        kpis: { unreadInquiriesCount: number; newApplicationsCount: number };
      }>("/admin/dashboard/stats")
        .then((data) => {
          statsCacheRef.current = {
            data,
            expiresAt: Date.now() + 10_000,
          };
          if (data?.kpis) {
            setBadges({
              unreadInquiries: data.kpis.unreadInquiriesCount,
              newApplications: data.kpis.newApplicationsCount,
            });
          }
          return data;
        })
        .finally(() => {
          statsInFlightRef.current = null;
        });

      statsInFlightRef.current = req;
      return req as Promise<T>;
    },
    [adminRequest],
  );

  const refreshBadges = useCallback(
    async (force = false) => {
      if (!tokenRef.current) return;
      try {
        await fetchDashboardStats(force);
      } catch {
        // ignore background badge refresh error
      }
    },
    [fetchDashboardStats],
  );

  // Bootstrap theme & session asynchronously
  useEffect(() => {
    let mounted = true;
    const bootstrap = async () => {
      try {
        const savedTheme =
          window.localStorage.getItem(THEME_STORAGE_KEY) ||
          window.localStorage.getItem("theme");
        if (savedTheme === "dark" && mounted) {
          setIsDark(true);
          document.documentElement.classList.add("dark");
        }
      } catch {
        // ignore
      }

      let storedToken: string | null = null;
      try {
        storedToken = window.sessionStorage.getItem(TOKEN_STORAGE_KEY);
      } catch {
        // ignore
      }

      if (storedToken) {
        try {
          const meRes = await fetch(`${API_BASE_URL}/auth/me`, {
            headers: { Authorization: `Bearer ${storedToken}` },
            credentials: "include",
          });
          if (meRes.ok) {
            const meJson = (await meRes.json()) as ApiEnvelope<AdminUser>;
            if (meJson.success && mounted) {
              tokenRef.current = storedToken;
              setAccessToken(storedToken);
              setUser(meJson.data);
              setAuthReady(true);
              return;
            }
          }
        } catch {
          // fallback to refresh cookie
        }
      }

      await tryRefreshSession();
      if (mounted) {
        setAuthReady(true);
      }
    };

    void bootstrap();
    return () => {
      mounted = false;
    };
  }, [tryRefreshSession]);

  useEffect(() => {
    if (!user) return;
    const id = window.requestAnimationFrame(() => {
      void refreshBadges();
    });
    return () => window.cancelAnimationFrame(id);
  }, [user, refreshBadges]);

  const login = useCallback(
    async (
      email: string,
      password: string,
    ): Promise<{ ok: boolean; error?: string; technicalDetail?: string }> => {
      try {
        const res = await fetch(`${API_BASE_URL}/auth/login`, {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({ email, password }),
        });
        const json = (await res.json()) as ApiEnvelope<{
          accessToken: string;
          user: AdminUser;
        }>;

        if (!res.ok || !json.success) {
          return {
            ok: false,
            error:
              json.userMessage ||
              json.message ||
              "Email atau kata sandi tidak sesuai.",
            technicalDetail: [json.errorCode, `HTTP ${res.status}`, json.requestId]
              .filter(Boolean)
              .join(" | "),
          };
        }

        tokenRef.current = json.data.accessToken;
        setAccessToken(json.data.accessToken);
        setUser(json.data.user);
        try {
          window.sessionStorage.setItem(TOKEN_STORAGE_KEY, json.data.accessToken);
        } catch {
          // ignore
        }
        return { ok: true };
      } catch {
        return {
          ok: false,
          error:
            "Server API Backend belum terjangkau. Pastikan layanan backend aktif.",
          technicalDetail: "NETWORK_UNREACHABLE | POST /auth/login",
        };
      }
    },
    [],
  );

  const logout = useCallback(async () => {
    try {
      await fetch(`${API_BASE_URL}/auth/logout`, {
        method: "POST",
        credentials: "include",
        headers: tokenRef.current
          ? { Authorization: `Bearer ${tokenRef.current}` }
          : undefined,
      });
    } catch {
      // ignore
    } finally {
      tokenRef.current = null;
      statsCacheRef.current = null;
      statsInFlightRef.current = null;
      setAccessToken(null);
      setUser(null);
      try {
        window.sessionStorage.removeItem(TOKEN_STORAGE_KEY);
      } catch {
        // ignore
      }
    }
  }, []);

  const value = useMemo<AdminContextValue>(
    () => ({
      user,
      accessToken,
      authReady,
      isDark,
      toggleTheme,
      setDarkTheme,
      badges,
      refreshBadges,
      fetchDashboardStats,
      login,
      logout,
      adminRequest,
      showToast,
      showErrorToast,
      toasts,
      dismissToast,
      confirmDialog,
      confirmAction,
      resolveConfirm,
    }),
    [
      user,
      accessToken,
      authReady,
      isDark,
      toggleTheme,
      setDarkTheme,
      badges,
      refreshBadges,
      fetchDashboardStats,
      login,
      logout,
      adminRequest,
      showToast,
      showErrorToast,
      toasts,
      dismissToast,
      confirmDialog,
      confirmAction,
      resolveConfirm,
    ],
  );

  return <AdminContext.Provider value={value}>{children}</AdminContext.Provider>;
}

export function useAdmin() {
  const ctx = useContext(AdminContext);
  if (!ctx) {
    throw new Error("useAdmin must be used within AdminProvider");
  }
  return ctx;
}
