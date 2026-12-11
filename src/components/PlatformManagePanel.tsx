"use client";

import { useState } from "react";
import { AlertTriangle, BookOpen, CheckCircle2, FileText, Save, Settings, Shield, Trash2, Users } from "lucide-react";
import { adminFetch } from "@/lib/adminApi";

export interface ManagedUser {
  _id: string;
  name: string;
  email: string;
  role: "author" | "reader";
  isEmailVerified: boolean;
  walletBalanceUsd: number;
  totalWordsWritten: number;
  booksCreated: number;
}

export interface ManagedBook {
  _id: string;
  title: string;
  authorName: string;
  genre: string;
  wordCount: number;
  isPublished: boolean;
}

export interface WithdrawalItem {
  _id: string;
  amountUsd: number;
  currency: string;
  convertedAmount?: number;
  accountDetails?: string;
  status: "pending" | "completed" | "failed";
  destination?: string;
  createdAt: string;
  userId?: { name?: string; email?: string };
}

export interface LegalDocItem {
  slug: "terms" | "privacy";
  title: string;
  content: string;
  version: string;
  updatedAt?: string;
}

export interface AppConfigItem {
  maintenanceMode: boolean;
  minAppVersion: string;
  latestAppVersion: string;
  apkDownloadUrl: string;
  donationsEnabled: boolean;
  aiReviewEnabled: boolean;
  announcementBanner: string;
  flutterwavePublicKey?: string;
  flutterwaveSecretKey?: string;
  platformFeePercent?: number;
}

export function UsersBooksPanel({
  users,
  books,
  withdrawals,
  onReload,
}: {
  users: ManagedUser[];
  books: ManagedBook[];
  withdrawals: WithdrawalItem[];
  onReload: () => void;
}) {
  const [search, setSearch] = useState("");
  const [subTab, setSubTab] = useState<"users" | "books" | "withdrawals">("users");

  const toggleRole = async (u: ManagedUser) => {
    await adminFetch(`/api/admin/users/${u._id}`, {
      method: "PATCH",
      body: JSON.stringify({ role: u.role === "author" ? "reader" : "author" }),
    });
    onReload();
  };

  const toggleBookPublish = async (b: ManagedBook) => {
    await adminFetch(`/api/admin/books/${b._id}`, {
      method: "PATCH",
      body: JSON.stringify({ isPublished: !b.isPublished }),
    });
    onReload();
  };

  const deleteBook = async (id: string) => {
    await adminFetch(`/api/admin/books/${id}`, { method: "DELETE" });
    onReload();
  };

  const [payoutNotice, setPayoutNotice] = useState("");
  const setWithdrawalStatus = async (id: string, status: "completed" | "failed") => {
    setPayoutNotice("");
    try {
      await adminFetch(`/api/admin/withdrawals/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      setPayoutNotice(status === "completed" ? "Withdrawal granted via Flutterwave." : "Withdrawal rejected & refunded.");
      onReload();
    } catch (err) {
      setPayoutNotice(err instanceof Error ? err.message : "Payout action failed");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[#E2DEC9] bg-white p-5 shadow-sm">
        <div className="flex gap-2">
          <button
            onClick={() => setSubTab("users")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold ${subTab === "users" ? "bg-[#059669] text-white" : "bg-[#FBF9F1] text-[#0B1410]"}`}
          >
            <Users className="h-4 w-4" /> Users ({users.length})
          </button>
          <button
            onClick={() => setSubTab("books")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold ${subTab === "books" ? "bg-[#059669] text-white" : "bg-[#FBF9F1] text-[#0B1410]"}`}
          >
            <BookOpen className="h-4 w-4" /> Books ({books.length})
          </button>
          <button
            onClick={() => setSubTab("withdrawals")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold ${subTab === "withdrawals" ? "bg-[#059669] text-white" : "bg-[#FBF9F1] text-[#0B1410]"}`}
          >
            Payouts ({withdrawals.length})
          </button>
        </div>

        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search name, email, or book..."
          className="w-full max-w-xs rounded-xl border border-[#E2DEC9] bg-[#FBF9F1] px-3.5 py-2 text-sm text-[#0B1410]"
        />
      </div>

      {subTab === "users" && (
        <div className="overflow-x-auto rounded-3xl border border-[#E2DEC9] bg-white p-6 shadow-sm">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#F0ECE0] text-xs font-bold uppercase text-[#52665D]">
                <th className="py-3 pr-4">User</th>
                <th className="py-3 pr-4">Role</th>
                <th className="py-3 pr-4">Verified</th>
                <th className="py-3 pr-4">Words / Books</th>
                <th className="py-3 pr-4">Wallet</th>
                <th className="py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0ECE0]">
              {users
                .filter((u) => `${u.name} ${u.email}`.toLowerCase().includes(search.toLowerCase()))
                .map((u) => (
                  <tr key={u._id}>
                    <td className="py-3 pr-4">
                      <div className="font-bold text-[#0B1410]">{u.name}</div>
                      <div className="text-xs text-[#52665D]">{u.email}</div>
                    </td>
                    <td className="py-3 pr-4">
                      <span className="rounded-full bg-[#059669]/10 px-2.5 py-0.5 text-xs font-bold capitalize text-[#059669]">
                        {u.role}
                      </span>
                    </td>
                    <td className="py-3 pr-4 text-xs">{u.isEmailVerified ? "Verified" : "Pending"}</td>
                    <td className="py-3 pr-4 text-xs text-[#52665D]">
                      {u.totalWordsWritten.toLocaleString()} words • {u.booksCreated} books
                    </td>
                    <td className="py-3 pr-4 font-bold text-[#0B1410]">${(u.walletBalanceUsd || 0).toFixed(2)}</td>
                    <td className="py-3 text-right">
                      <button
                        onClick={() => toggleRole(u)}
                        className="rounded-lg border border-[#E2DEC9] bg-[#FBF9F1] px-2.5 py-1 text-xs font-bold text-[#0B1410] hover:border-[#059669]"
                      >
                        Switch to {u.role === "author" ? "Reader" : "Author"}
                      </button>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      )}

      {subTab === "books" && (
        <div className="overflow-x-auto rounded-3xl border border-[#E2DEC9] bg-white p-6 shadow-sm">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#F0ECE0] text-xs font-bold uppercase text-[#52665D]">
                <th className="py-3 pr-4">Title</th>
                <th className="py-3 pr-4">Author</th>
                <th className="py-3 pr-4">Genre</th>
                <th className="py-3 pr-4">Status</th>
                <th className="py-3 text-right">Moderation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0ECE0]">
              {books
                .filter((b) => `${b.title} ${b.authorName}`.toLowerCase().includes(search.toLowerCase()))
                .map((b) => (
                  <tr key={b._id}>
                    <td className="py-3 pr-4 font-bold text-[#0B1410]">{b.title || "Untitled Draft"}</td>
                    <td className="py-3 pr-4 text-xs text-[#52665D]">{b.authorName}</td>
                    <td className="py-3 pr-4 text-xs text-[#52665D]">{b.genre}</td>
                    <td className="py-3 pr-4">
                      <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${b.isPublished ? "bg-[#059669]/10 text-[#059669]" : "bg-gray-100 text-gray-600"}`}>
                        {b.isPublished ? "Published" : "Draft"}
                      </span>
                    </td>
                    <td className="py-3 text-right space-x-2">
                      <button
                        onClick={() => toggleBookPublish(b)}
                        className="rounded-lg border border-[#E2DEC9] bg-[#FBF9F1] px-2.5 py-1 text-xs font-bold text-[#0B1410]"
                      >
                        {b.isPublished ? "Unpublish" : "Publish"}
                      </button>
                      <button
                        onClick={() => deleteBook(b._id)}
                        className="rounded-lg p-1.5 text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4 inline" />
                      </button>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      )}

      {subTab === "withdrawals" && (
        <div className="overflow-x-auto rounded-3xl border border-[#E2DEC9] bg-white p-6 shadow-sm space-y-3">
          {payoutNotice && (
            <div className="rounded-xl border border-[#059669]/30 bg-[#059669]/10 px-3 py-2 text-xs font-bold text-[#047857]">
              {payoutNotice}
            </div>
          )}
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#F0ECE0] text-xs font-bold uppercase text-[#52665D]">
                <th className="py-3 pr-4">Author</th>
                <th className="py-3 pr-4">Amount</th>
                <th className="py-3 pr-4">Account</th>
                <th className="py-3 pr-4">Status</th>
                <th className="py-3 pr-4">Requested</th>
                <th className="py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0ECE0]">
              {withdrawals.map((w) => (
                <tr key={w._id}>
                  <td className="py-3 pr-4 font-bold text-[#0B1410]">{w.userId?.name || w.userId?.email || "Author"}</td>
                  <td className="py-3 pr-4 font-bold text-[#059669]">${w.amountUsd.toFixed(2)} ({w.currency} {w.convertedAmount || w.amountUsd})</td>
                  <td className="py-3 pr-4 text-xs text-[#52665D]">{w.accountDetails || "—"}</td>
                  <td className="py-3 pr-4 text-xs font-bold uppercase">{w.status}</td>
                  <td className="py-3 pr-4 text-xs text-[#52665D]">{new Date(w.createdAt).toLocaleDateString()}</td>
                  <td className="py-3 text-right space-x-2">
                    {w.status === "pending" && (
                      <>
                        <button
                          onClick={() => setWithdrawalStatus(w._id, "completed")}
                          className="rounded-lg bg-[#059669] px-3 py-1 text-xs font-bold text-white"
                        >
                          Grant via Flutterwave
                        </button>
                        <button
                          onClick={() => setWithdrawalStatus(w._id, "failed")}
                          className="rounded-lg border border-red-200 px-3 py-1 text-xs font-bold text-red-600"
                        >
                          Reject & Refund
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export function LegalEditorPanel({
  slug,
  initialDoc,
  onSaved,
}: {
  slug: "terms" | "privacy";
  initialDoc: LegalDocItem | null;
  onSaved: () => void;
}) {
  const [title, setTitle] = useState(initialDoc?.title || (slug === "terms" ? "Terms & Conditions" : "Privacy Policy"));
  const [version, setVersion] = useState(initialDoc?.version || "1.0.0");
  const [content, setContent] = useState(initialDoc?.content || "");
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");
  const [confirmText, setConfirmText] = useState("");
  const [resetting, setResetting] = useState(false);
  const [resetMsg, setResetMsg] = useState("");

  const handleResetDb = async () => {
    setResetMsg("");
    setResetting(true);
    try {
      const res = await adminFetch<{ cleared: boolean; totalDeleted: number }>(
        "/api/admin/reset-database",
        {
          method: "POST",
          body: JSON.stringify({ confirm: confirmText.trim() }),
        }
      );
      setResetMsg(`MongoDB cleared (${res.totalDeleted} documents deleted).`);
      setConfirmText("");
      onSaved();
    } catch (err) {
      setResetMsg(err instanceof Error ? err.message : "Failed to reset database");
    } finally {
      setResetting(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg("");
    try {
      await adminFetch(`/api/admin/legal/${slug}`, {
        method: "PUT",
        body: JSON.stringify({ title, version, content }),
      });
      setMsg(`${title} v${version} saved and published to /api/legal/${slug}.`);
      onSaved();
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Failed to save document");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-4 rounded-3xl border border-[#E2DEC9] bg-white p-6 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-lg font-extrabold text-[#0B1410]">
          {slug === "terms" ? <FileText className="h-5 w-5 text-[#059669]" /> : <Shield className="h-5 w-5 text-[#059669]" />}
          <span>{title}</span>
        </div>
        <div className="flex items-center gap-2">
          <label className="text-xs font-bold text-[#52665D]">Version</label>
          <input
            value={version}
            onChange={(e) => setVersion(e.target.value)}
            className="w-24 rounded-xl border border-[#E2DEC9] bg-[#FBF9F1] px-3 py-1.5 text-sm font-bold text-[#0B1410]"
          />
        </div>
      </div>

      <div>
        <label className="mb-1 block text-xs font-bold text-[#52665D]">Document Title</label>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full rounded-xl border border-[#E2DEC9] bg-[#FBF9F1] px-3.5 py-2.5 text-sm font-bold text-[#0B1410]"
        />
      </div>

      <div>
        <label className="mb-1 block text-xs font-bold text-[#52665D]">Markdown / Policy Content</label>
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={16}
          className="w-full rounded-2xl border border-[#E2DEC9] bg-[#FBF9F1] p-4 font-mono text-xs leading-relaxed text-[#0B1410]"
        />
      </div>

      {msg && (
        <div className="flex items-center gap-2 rounded-xl border border-[#059669]/30 bg-[#059669]/10 px-3 py-2 text-xs font-bold text-[#047857]">
          <CheckCircle2 className="h-4 w-4" />
          <span>{msg}</span>
        </div>
      )}

      <button
        type="submit"
        disabled={saving}
        className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#10B981] to-[#059669] px-5 py-3 text-sm font-bold text-white shadow-sm"
      >
        <Save className="h-4 w-4" />
        <span>{saving ? "Publishing..." : `Save & Publish ${title}`}</span>
      </button>
    </form>
  );
}

export function AppConfigPanel({
  initialConfig,
  onSaved,
}: {
  initialConfig: AppConfigItem | null;
  onSaved: () => void;
}) {
  const [cfg, setCfg] = useState<AppConfigItem>(
    initialConfig || {
      maintenanceMode: false,
      minAppVersion: "1.0.0",
      latestAppVersion: "1.0.0",
      apkDownloadUrl: "https://expo.dev/artifacts/eas/dwbpGtmizdZboW34heC_03auJ9xCckbM3Jl3QSMyf_Y.apk",
      donationsEnabled: true,
      aiReviewEnabled: true,
      announcementBanner: "",
      flutterwavePublicKey: "",
      flutterwaveSecretKey: "",
      platformFeePercent: 10,
    }
  );
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");
  const [confirmText, setConfirmText] = useState("");
  const [resetting, setResetting] = useState(false);
  const [resetMsg, setResetMsg] = useState("");

  const handleResetDb = async () => {
    setResetMsg("");
    setResetting(true);
    try {
      const res = await adminFetch<{ cleared: boolean; totalDeleted: number }>(
        "/api/admin/reset-database",
        {
          method: "POST",
          body: JSON.stringify({ confirm: confirmText.trim() }),
        }
      );
      setResetMsg(`MongoDB cleared (${res.totalDeleted} documents deleted).`);
      setConfirmText("");
      onSaved();
    } catch (err) {
      setResetMsg(err instanceof Error ? err.message : "Failed to reset database");
    } finally {
      setResetting(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg("");
    try {
      await adminFetch("/api/admin/config", {
        method: "PUT",
        body: JSON.stringify(cfg),
      });
      setMsg("Platform app configuration saved.");
      onSaved();
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Failed to save config");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
    <form onSubmit={handleSave} className="max-w-3xl space-y-5 rounded-3xl border border-[#E2DEC9] bg-white p-6 shadow-sm">
      <div className="flex items-center gap-2 text-lg font-extrabold text-[#0B1410]">
        <Settings className="h-5 w-5 text-[#059669]" />
        <span>General App Management</span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-bold text-[#52665D]">Minimum App Version</label>
          <input
            value={cfg.minAppVersion}
            onChange={(e) => setCfg({ ...cfg, minAppVersion: e.target.value })}
            className="w-full rounded-xl border border-[#E2DEC9] bg-[#FBF9F1] px-3.5 py-2.5 text-sm text-[#0B1410]"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-bold text-[#52665D]">Latest App Version</label>
          <input
            value={cfg.latestAppVersion}
            onChange={(e) => setCfg({ ...cfg, latestAppVersion: e.target.value })}
            className="w-full rounded-xl border border-[#E2DEC9] bg-[#FBF9F1] px-3.5 py-2.5 text-sm text-[#0B1410]"
          />
        </div>
      </div>

      <div>
        <label className="mb-1 block text-xs font-bold text-[#52665D]">Android APK Download URL</label>
        <input
          value={cfg.apkDownloadUrl}
          onChange={(e) => setCfg({ ...cfg, apkDownloadUrl: e.target.value })}
          className="w-full rounded-xl border border-[#E2DEC9] bg-[#FBF9F1] px-3.5 py-2.5 text-sm text-[#0B1410]"
        />
      </div>

      <div>
        <label className="mb-1 block text-xs font-bold text-[#52665D]">Global Announcement Banner</label>
        <input
          value={cfg.announcementBanner}
          onChange={(e) => setCfg({ ...cfg, announcementBanner: e.target.value })}
          placeholder="Optional banner shown inside app & landing..."
          className="w-full rounded-xl border border-[#E2DEC9] bg-[#FBF9F1] px-3.5 py-2.5 text-sm text-[#0B1410]"
        />
      </div>

      <div className="rounded-2xl border border-[#E2DEC9] bg-[#FBF9F1] p-4 space-y-3">
        <div className="text-xs font-extrabold uppercase tracking-wide text-[#059669]">
          Flutterwave Payments & Commission (10% Company Fee)
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-bold text-[#52665D]">Flutterwave Public Key</label>
            <input
              value={cfg.flutterwavePublicKey || ""}
              onChange={(e) => setCfg({ ...cfg, flutterwavePublicKey: e.target.value })}
              placeholder="FLWPUBK-..."
              className="w-full rounded-xl border border-[#E2DEC9] bg-white px-3 py-2 text-sm text-[#0B1410]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-[#52665D]">Flutterwave Secret Key</label>
            <input
              type="password"
              value={cfg.flutterwaveSecretKey || ""}
              onChange={(e) => setCfg({ ...cfg, flutterwaveSecretKey: e.target.value })}
              placeholder="FLWSECK-..."
              className="w-full rounded-xl border border-[#E2DEC9] bg-white px-3 py-2 text-sm text-[#0B1410]"
            />
          </div>
        </div>
        <div>
          <label className="mb-1 block text-xs font-bold text-[#52665D]">Company Fee (%)</label>
          <input
            type="number"
            min={0}
            max={50}
            value={cfg.platformFeePercent ?? 10}
            onChange={(e) => setCfg({ ...cfg, platformFeePercent: Number(e.target.value) })}
            className="w-32 rounded-xl border border-[#E2DEC9] bg-white px-3 py-2 text-sm font-bold text-[#0B1410]"
          />
        </div>
      </div>

      <div className="space-y-3 pt-2">
        {[
          { key: "maintenanceMode", label: "Maintenance Mode (temporarily pause public writes)" },
          { key: "donationsEnabled", label: "Enable Reader Donations & Writer Wallet" },
          { key: "aiReviewEnabled", label: "Enable AI Review & Prettier Restructuring" },
        ].map((item) => (
          <label key={item.key} className="flex items-center justify-between rounded-2xl border border-[#F0ECE0] bg-[#FBF9F1] px-4 py-3 text-sm font-bold text-[#0B1410]">
            <span>{item.label}</span>
            <input
              type="checkbox"
              checked={Boolean(cfg[item.key as keyof AppConfigItem])}
              onChange={(e) => setCfg({ ...cfg, [item.key]: e.target.checked })}
              className="h-5 w-5 accent-[#059669]"
            />
          </label>
        ))}
      </div>

      {msg && (
        <div className="rounded-xl border border-[#059669]/30 bg-[#059669]/10 px-3 py-2 text-xs font-bold text-[#047857]">
          {msg}
        </div>
      )}

      <button
        type="submit"
        disabled={saving}
        className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#10B981] to-[#059669] px-5 py-3 text-sm font-bold text-white shadow-sm"
      >
        <Save className="h-4 w-4" />
        <span>{saving ? "Saving..." : "Save App Settings"}</span>
      </button>
    </form>

    <div className="max-w-3xl space-y-4 rounded-3xl border border-red-200 bg-red-50/60 p-6 shadow-sm">
      <div className="flex items-center gap-2 text-base font-extrabold text-red-700">
        <AlertTriangle className="h-5 w-5" />
        <span>Danger Zone — Clear All MongoDB Data</span>
      </div>
      <p className="text-xs leading-relaxed text-red-700/90">
        Permanently deletes all users, books, chapters, scenes, covers, comments, seals, donations, withdrawals, notifications, subscribers, and support tickets from MongoDB. Type <strong>CLEAR_ALL_DATA</strong> to confirm.
      </p>
      <div className="flex flex-wrap items-center gap-3">
        <input
          value={confirmText}
          onChange={(e) => setConfirmText(e.target.value)}
          placeholder="Type CLEAR_ALL_DATA"
          className="w-56 rounded-xl border border-red-200 bg-white px-3.5 py-2.5 text-sm font-bold text-[#0B1410]"
        />
        <button
          type="button"
          onClick={handleResetDb}
          disabled={resetting || confirmText.trim() !== "CLEAR_ALL_DATA"}
          className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-red-700 disabled:opacity-40"
        >
          <Trash2 className="h-4 w-4" />
          <span>{resetting ? "Clearing..." : "Clear All MongoDB Data"}</span>
        </button>
      </div>
      {resetMsg && (
        <div className="rounded-xl border border-red-200 bg-white px-3 py-2 text-xs font-bold text-red-700">
          {resetMsg}
        </div>
      )}
    </div>
    </div>
  );
}
