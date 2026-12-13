"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Activity,
  Bell,
  FileText,
  HeartHandshake,
  HelpCircle,
  Lock,
  LogOut,
  Mail,
  MessageSquare,
  Settings,
  Shield,
  Users,
  BookOpen,
} from "lucide-react";
import { adminFetch, getAdminToken } from "@/lib/adminApi";
import { HealthData, OverviewHealthPanel } from "@/components/OverviewHealthPanel";
import { EmailStudioPanel, NotificationLogItem, NotificationsPanel } from "@/components/NotificationsEmailPanel";
import { SubscribersPanel, SubscriberItem, SupportCarePanel, SupportTicketItem } from "@/components/SupportSubscribersPanel";
import {
  FaqAdminItem,
  FaqManagerPanel,
  FeedbackAdminItem,
  FeedbackInboxPanel,
} from "@/components/FaqFeedbackPanel";
import {
  AppConfigItem,
  AppConfigPanel,
  LegalDocItem,
  LegalEditorPanel,
  ManagedBook,
  ManagedUser,
  UsersBooksPanel,
  WithdrawalItem,
} from "@/components/PlatformManagePanel";

type TabKey =
  | "health"
  | "notifications"
  | "email"
  | "support"
  | "faqs"
  | "feedback"
  | "subscribers"
  | "manage"
  | "terms"
  | "privacy"
  | "settings";

export default function AdminDashboardPage() {
  const [token, setToken] = useState("");
  const [passcode, setPasscode] = useState("");
  const [authError, setAuthError] = useState("");
  const [tab, setTab] = useState<TabKey>("health");
  const [loading, setLoading] = useState(false);

  const [health, setHealth] = useState<HealthData | null>(null);
  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [books, setBooks] = useState<ManagedBook[]>([]);
  const [withdrawals, setWithdrawals] = useState<WithdrawalItem[]>([]);
  const [notifications, setNotifications] = useState<NotificationLogItem[]>([]);
  const [subscribers, setSubscribers] = useState<SubscriberItem[]>([]);
  const [tickets, setTickets] = useState<SupportTicketItem[]>([]);
  const [faqs, setFaqs] = useState<FaqAdminItem[]>([]);
  const [feedbackList, setFeedbackList] = useState<FeedbackAdminItem[]>([]);
  const [termsDoc, setTermsDoc] = useState<LegalDocItem | null>(null);
  const [privacyDoc, setPrivacyDoc] = useState<LegalDocItem | null>(null);
  const [appConfig, setAppConfig] = useState<AppConfigItem | null>(null);

  useEffect(() => {
    setToken(getAdminToken());
  }, []);

  const loadAll = useCallback(async () => {
    if (!getAdminToken()) return;
    setLoading(true);
    try {
      const [h, u, b, w, n, s, t, fq, fb, td, pd, c] = await Promise.all([
        adminFetch<HealthData>("/api/admin/health"),
        adminFetch<{ users: ManagedUser[] }>("/api/admin/users"),
        adminFetch<{ books: ManagedBook[] }>("/api/admin/books"),
        adminFetch<{ withdrawals: WithdrawalItem[] }>("/api/admin/withdrawals"),
        adminFetch<{ notifications: NotificationLogItem[] }>("/api/admin/notifications"),
        adminFetch<{ subscribers: SubscriberItem[] }>("/api/admin/subscribers"),
        adminFetch<{ tickets: SupportTicketItem[] }>("/api/admin/support"),
        adminFetch<{ faqs: FaqAdminItem[] }>("/api/admin/faqs"),
        adminFetch<{ feedback: FeedbackAdminItem[] }>("/api/admin/feedback"),
        adminFetch<{ document: LegalDocItem }>("/api/legal/terms"),
        adminFetch<{ document: LegalDocItem }>("/api/legal/privacy"),
        adminFetch<{ config: AppConfigItem }>("/api/admin/config"),
      ]);
      setHealth(h);
      setUsers(u.users || []);
      setBooks(b.books || []);
      setWithdrawals(w.withdrawals || []);
      setNotifications(n.notifications || []);
      setSubscribers(s.subscribers || []);
      setTickets(t.tickets || []);
      setFaqs(fq.faqs || []);
      setFeedbackList(fb.feedback || []);
      setTermsDoc(td.document || null);
      setPrivacyDoc(pd.document || null);
      setAppConfig(c.config || null);
    } catch (err) {
      console.error("Admin load error:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (token) loadAll();
  }, [token, loadAll]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ passcode }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Invalid passcode");
      localStorage.setItem("draftleaf_admin_token", data.token);
      setToken(data.token);
      setPasscode("");
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : "Login failed");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("draftleaf_admin_token");
    setToken("");
  };

  if (!token) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FBF9F1] p-6">
        <form onSubmit={handleLogin} className="w-full max-w-md space-y-5 rounded-3xl border border-[#E2DEC9] bg-white p-8 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#059669] text-lg font-extrabold text-white">
              D
            </div>
            <div>
              <h1 className="text-xl font-extrabold text-[#0B1410]">Draftleaf Admin</h1>
              <p className="text-xs text-[#52665D]">Platform Operations & Support Care</p>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-[#52665D]">Admin Passcode</label>
            <input
              type="password"
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
              required
              placeholder="Enter ADMIN_SECRET passcode..."
              className="w-full rounded-xl border border-[#E2DEC9] bg-[#FBF9F1] px-3.5 py-2.5 text-sm text-[#0B1410]"
            />
          </div>

          {authError && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-bold text-red-700">
              {authError}
            </div>
          )}

          <button
            type="submit"
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#10B981] to-[#059669] px-4 py-3 text-sm font-bold text-white shadow-sm"
          >
            <Lock className="h-4 w-4" />
            <span>Sign In to Admin Portal</span>
          </button>
        </form>
      </div>
    );
  }

  const navItems: { key: TabKey; label: string; icon: typeof Activity }[] = [
    { key: "health", label: "Platform Health", icon: Activity },
    { key: "notifications", label: "App Notifications", icon: Bell },
    { key: "email", label: "Email Studio", icon: Mail },
    { key: "support", label: "Support Care", icon: HeartHandshake },
    { key: "faqs", label: "FAQs", icon: HelpCircle },
    { key: "feedback", label: "Feedback", icon: MessageSquare },
    { key: "subscribers", label: "Subscribed Users", icon: Users },
    { key: "manage", label: "Users & Books", icon: BookOpen },
    { key: "terms", label: "Terms & Conditions", icon: FileText },
    { key: "privacy", label: "Privacy Policy", icon: Shield },
    { key: "settings", label: "App Management", icon: Settings },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-[#FBF9F1] lg:flex-row">
      <aside className="w-full shrink-0 border-b border-[#E2DEC9] bg-white p-5 lg:w-64 lg:border-b-0 lg:border-r">
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#059669] text-base font-extrabold text-white">
              D
            </div>
            <div>
              <div className="text-sm font-extrabold text-[#0B1410]">Draftleaf Admin</div>
              <div className="text-[11px] font-medium text-[#52665D]">Control Center</div>
            </div>
          </div>
          <button
            onClick={handleLogout}
            title="Sign out"
            className="rounded-lg p-1.5 text-[#52665D] hover:bg-[#FBF9F1] hover:text-red-600"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>

        <nav className="flex gap-1.5 overflow-x-auto lg:flex-col">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = tab === item.key;
            return (
              <button
                key={item.key}
                onClick={() => setTab(item.key)}
                className={`flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-left text-xs font-bold transition ${active ? "bg-[#059669] text-white shadow-sm" : "text-[#3D4F45] hover:bg-[#FBF9F1]"}`}
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </aside>

      <main className="flex-1 p-5 sm:p-8">
        {tab === "health" && <OverviewHealthPanel health={health} loading={loading} onRefresh={loadAll} />}
        {tab === "notifications" && <NotificationsPanel users={users} notifications={notifications} onReload={loadAll} />}
        {tab === "email" && <EmailStudioPanel users={users} />}
        {tab === "support" && <SupportCarePanel tickets={tickets} onReload={loadAll} />}
        {tab === "faqs" && <FaqManagerPanel faqs={faqs} onReload={loadAll} />}
        {tab === "feedback" && <FeedbackInboxPanel feedbackList={feedbackList} onReload={loadAll} />}
        {tab === "subscribers" && <SubscribersPanel subscribers={subscribers} onReload={loadAll} />}
        {tab === "manage" && <UsersBooksPanel users={users} books={books} withdrawals={withdrawals} onReload={loadAll} />}
        {tab === "terms" && <LegalEditorPanel key={`terms-${termsDoc?.version}`} slug="terms" initialDoc={termsDoc} onSaved={loadAll} />}
        {tab === "privacy" && <LegalEditorPanel key={`privacy-${privacyDoc?.version}`} slug="privacy" initialDoc={privacyDoc} onSaved={loadAll} />}
        {tab === "settings" && <AppConfigPanel key={`cfg-${appConfig?.latestAppVersion}`} initialConfig={appConfig} onSaved={loadAll} />}
      </main>
    </div>
  );
}
