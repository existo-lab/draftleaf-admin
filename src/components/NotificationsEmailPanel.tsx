"use client";

import { useState } from "react";
import { Bell, Mail, Send, Users } from "lucide-react";
import { adminFetch } from "@/lib/adminApi";

export interface AdminUserItem {
  _id: string;
  name: string;
  email: string;
  role: "author" | "reader";
}

export interface NotificationLogItem {
  _id: string;
  title: string;
  body: string;
  type: string;
  createdAt: string;
  userId?: { name?: string; email?: string };
}

export function NotificationsPanel({
  users,
  notifications,
  onReload,
}: {
  users: AdminUserItem[];
  notifications: NotificationLogItem[];
  onReload: () => void;
}) {
  const [target, setTarget] = useState<"all" | "user">("all");
  const [userId, setUserId] = useState("");
  const [type, setType] = useState<"app_update" | "system">("app_update");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [statusMsg, setStatusMsg] = useState("");
  const [sending, setSending] = useState(false);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg("");
    setSending(true);
    try {
      const res = await adminFetch<{
        sentCount: number;
        pushAttemptedCount?: number;
        pushAcceptedCount?: number;
        pushDeliveredCount?: number;
        pushTokenMissingCount?: number;
        pushErrors?: string[];
      }>("/api/admin/notifications", {
        method: "POST",
        body: JSON.stringify({ target, userId, type, title, body }),
      });
      const pushAttemptedCount = res.pushAttemptedCount || 0;
      const pushAcceptedCount =
        res.pushAcceptedCount ?? res.pushDeliveredCount ?? 0;
      const pushTokenMissingCount =
        res.pushTokenMissingCount ??
        Math.max(0, res.sentCount - pushAttemptedCount);
      const pushSummary =
        typeof res.pushAttemptedCount === "number"
          ? ` Expo Push: ${pushAcceptedCount}/${pushAttemptedCount} accepted by Expo.${pushTokenMissingCount ? ` ${pushTokenMissingCount} user(s) have no registered push token; they must open the app on a physical device and allow notifications.` : ""}${res.pushErrors?.length ? ` (${res.pushErrors[0]})` : ""}`
          : "";
      setStatusMsg(
        `Saved in-app notification for ${res.sentCount} user(s).${pushSummary}`
      );
      setTitle("");
      setBody("");
      onReload();
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : "Failed to send notification");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-5">
      <form onSubmit={handleSend} className="space-y-4 rounded-3xl border border-[#E2DEC9] bg-white p-6 shadow-sm lg:col-span-2">
        <div className="flex items-center gap-2 text-lg font-extrabold text-[#0B1410]">
          <Bell className="h-5 w-5 text-[#059669]" />
          <span>Post App Notification</span>
        </div>
        <p className="text-xs text-[#52665D]">
          Notifications are saved to the in-app inbox and sent to registered Expo Push tokens. Push delivery requires a physical device with notifications enabled.
        </p>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setTarget("all")}
            className={`rounded-xl px-3 py-2.5 text-xs font-bold transition ${target === "all" ? "bg-[#059669] text-white" : "border border-[#E2DEC9] bg-[#FBF9F1] text-[#0B1410]"}`}
          >
            Broadcast All Users
          </button>
          <button
            type="button"
            onClick={() => setTarget("user")}
            className={`rounded-xl px-3 py-2.5 text-xs font-bold transition ${target === "user" ? "bg-[#059669] text-white" : "border border-[#E2DEC9] bg-[#FBF9F1] text-[#0B1410]"}`}
          >
            Specific User
          </button>
        </div>

        {target === "user" && (
          <div>
            <label className="mb-1 block text-xs font-bold text-[#52665D]">Select User</label>
            <select
              value={userId}
              onChange={(e) => setUserId(e.target.value)}
              required
              className="w-full rounded-xl border border-[#E2DEC9] bg-[#FBF9F1] px-3 py-2.5 text-sm text-[#0B1410]"
            >
              <option value="">Choose a user...</option>
              {users.map((u) => (
                <option key={u._id} value={u._id}>
                  {u.name} ({u.email})
                </option>
              ))}
            </select>
          </div>
        )}

        <div>
          <label className="mb-1 block text-xs font-bold text-[#52665D]">Notification Type</label>
          <select
            value={type}
            onChange={(e) => setType(e.target.value as "app_update" | "system")}
            className="w-full rounded-xl border border-[#E2DEC9] bg-[#FBF9F1] px-3 py-2.5 text-sm text-[#0B1410]"
          >
            <option value="app_update">App Update Alert</option>
            <option value="system">System Announcement</option>
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold text-[#52665D]">Title</label>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            placeholder="e.g. Draftleaf v1.2 Update Available"
            className="w-full rounded-xl border border-[#E2DEC9] bg-[#FBF9F1] px-3.5 py-2.5 text-sm text-[#0B1410]"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold text-[#52665D]">Message Body</label>
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            required
            rows={4}
            placeholder="Describe the update or announcement..."
            className="w-full rounded-xl border border-[#E2DEC9] bg-[#FBF9F1] px-3.5 py-2.5 text-sm text-[#0B1410]"
          />
        </div>

        {statusMsg && (
          <div className="rounded-xl border border-[#059669]/30 bg-[#059669]/10 px-3 py-2 text-xs font-bold text-[#047857]">
            {statusMsg}
          </div>
        )}

        <button
          type="submit"
          disabled={sending}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#10B981] to-[#059669] px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:opacity-95 disabled:opacity-60"
        >
          <Send className="h-4 w-4" />
          <span>{sending ? "Sending..." : "Send Notification"}</span>
        </button>
      </form>

      <div className="rounded-3xl border border-[#E2DEC9] bg-white p-6 shadow-sm lg:col-span-3">
        <h3 className="mb-4 text-base font-extrabold text-[#0B1410]">Recent Notifications Log</h3>
        <div className="max-h-[540px] space-y-3 overflow-y-auto pr-1">
          {notifications.length === 0 ? (
            <p className="text-sm text-[#52665D]">No notifications recorded yet.</p>
          ) : (
            notifications.map((n) => (
              <div key={n._id} className="rounded-2xl border border-[#F0ECE0] bg-[#FBF9F1] p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-extrabold text-[#0B1410]">{n.title}</span>
                  <span className="rounded-full bg-[#059669]/10 px-2.5 py-0.5 text-[11px] font-bold uppercase text-[#059669]">
                    {n.type}
                  </span>
                </div>
                <p className="mt-1 text-xs text-[#3D4F45]">{n.body}</p>
                <div className="mt-2 flex items-center justify-between text-[11px] text-[#52665D]">
                  <span>To: {n.userId?.email || "User"}</span>
                  <span>{new Date(n.createdAt).toLocaleString()}</span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export function EmailStudioPanel({ users }: { users: AdminUserItem[] }) {
  const [mode, setMode] = useState<"broadcast" | "individual">("broadcast");
  const [audience, setAudience] = useState<"all_users" | "authors" | "readers" | "subscribers">("all_users");
  const [recipientEmail, setRecipientEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [statusMsg, setStatusMsg] = useState("");
  const [sending, setSending] = useState(false);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg("");
    setSending(true);
    try {
      const res = await adminFetch<{ sent?: number; queued?: number; resendDelivered: boolean | number }>(
        "/api/admin/emails/send",
        {
          method: "POST",
          body: JSON.stringify({ mode, audience, recipientEmail, subject, body }),
        }
      );
      setStatusMsg(
        mode === "individual"
          ? `Email sent to ${recipientEmail} (Resend: ${res.resendDelivered ? "delivered" : "check RESEND_API_KEY"}).`
          : `Queued ${res.queued || 0} broadcast email(s) (Resend delivered: ${res.resendDelivered}).`
      );
      setSubject("");
      setBody("");
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : "Failed to send email");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-5">
      <form onSubmit={handleSend} className="space-y-4 rounded-3xl border border-[#E2DEC9] bg-white p-6 shadow-sm lg:col-span-3">
        <div className="flex items-center gap-2 text-lg font-extrabold text-[#0B1410]">
          <Mail className="h-5 w-5 text-[#059669]" />
          <span>Resend Email Studio</span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setMode("broadcast")}
            className={`inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-xs font-bold transition ${mode === "broadcast" ? "bg-[#059669] text-white" : "border border-[#E2DEC9] bg-[#FBF9F1] text-[#0B1410]"}`}
          >
            <Users className="h-4 w-4" />
            <span>Broadcast Email</span>
          </button>
          <button
            type="button"
            onClick={() => setMode("individual")}
            className={`inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-xs font-bold transition ${mode === "individual" ? "bg-[#059669] text-white" : "border border-[#E2DEC9] bg-[#FBF9F1] text-[#0B1410]"}`}
          >
            <Mail className="h-4 w-4" />
            <span>Individual Email</span>
          </button>
        </div>

        {mode === "broadcast" ? (
          <div>
            <label className="mb-1 block text-xs font-bold text-[#52665D]">Target Audience</label>
            <select
              value={audience}
              onChange={(e) => setAudience(e.target.value as "all_users" | "authors" | "readers" | "subscribers")}
              className="w-full rounded-xl border border-[#E2DEC9] bg-[#FBF9F1] px-3.5 py-2.5 text-sm text-[#0B1410]"
            >
              <option value="all_users">All Registered Users ({users.length})</option>
              <option value="authors">Authors Only</option>
              <option value="readers">Readers Only</option>
              <option value="subscribers">Landing Page Subscribers</option>
            </select>
          </div>
        ) : (
          <div>
            <label className="mb-1 block text-xs font-bold text-[#52665D]">Recipient Email</label>
            <input
              type="email"
              value={recipientEmail}
              onChange={(e) => setRecipientEmail(e.target.value)}
              list="draftleaf-user-emails"
              required
              placeholder="author@example.com"
              className="w-full rounded-xl border border-[#E2DEC9] bg-[#FBF9F1] px-3.5 py-2.5 text-sm text-[#0B1410]"
            />
            <datalist id="draftleaf-user-emails">
              {users.map((u) => (
                <option key={u._id} value={u.email}>{u.name}</option>
              ))}
            </datalist>
          </div>
        )}

        <div>
          <label className="mb-1 block text-xs font-bold text-[#52665D]">Subject</label>
          <input
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            required
            placeholder="Exciting Draftleaf Release Notes..."
            className="w-full rounded-xl border border-[#E2DEC9] bg-[#FBF9F1] px-3.5 py-2.5 text-sm text-[#0B1410]"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold text-[#52665D]">Email Message</label>
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            required
            rows={7}
            placeholder="Write your message here. Line breaks are automatically formatted into clean paragraphs."
            className="w-full rounded-xl border border-[#E2DEC9] bg-[#FBF9F1] px-3.5 py-2.5 text-sm text-[#0B1410]"
          />
        </div>

        {statusMsg && (
          <div className="rounded-xl border border-[#059669]/30 bg-[#059669]/10 px-3 py-2 text-xs font-bold text-[#047857]">
            {statusMsg}
          </div>
        )}

        <button
          type="submit"
          disabled={sending}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#10B981] to-[#059669] px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:opacity-95 disabled:opacity-60"
        >
          <Send className="h-4 w-4" />
          <span>{sending ? "Dispatching via Resend..." : mode === "broadcast" ? "Send Broadcast Email" : "Send Individual Email"}</span>
        </button>
      </form>

      <div className="rounded-3xl border border-[#E2DEC9] bg-white p-6 shadow-sm lg:col-span-2">
        <h3 className="mb-4 text-base font-extrabold text-[#0B1410]">Live Email Preview</h3>
        <div className="rounded-2xl border border-[#E2DEC9] bg-[#FBF9F1] p-6">
          <div className="text-lg font-extrabold text-[#059669]">Draftleaf</div>
          <div className="mt-3 text-sm font-bold text-[#0B1410]">{subject || "Subject preview..."}</div>
          <div className="mt-3 whitespace-pre-wrap text-xs leading-relaxed text-[#3D4F45]">
            {body || "Your formatted message preview will appear here."}
          </div>
          <hr className="my-4 border-[#E2DEC9]" />
          <div className="text-[11px] text-[#52665D]">Sent by Draftleaf Support & Operations • draftleafg.vercel.app</div>
        </div>
      </div>
    </div>
  );
}
