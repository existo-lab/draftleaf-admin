"use client";

import { useState } from "react";
import { Download, HeartHandshake, Mail, Plus, Send, Trash2, Users } from "lucide-react";
import { adminFetch } from "@/lib/adminApi";

export interface SupportTicketItem {
  _id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  category: string;
  status: "open" | "in_progress" | "resolved";
  adminReply?: string;
  repliedAt?: string;
  createdAt: string;
}

export interface SubscriberItem {
  _id: string;
  email: string;
  source: string;
  status: string;
  createdAt: string;
}

export function SupportCarePanel({
  tickets,
  onReload,
}: {
  tickets: SupportTicketItem[];
  onReload: () => void;
}) {
  const [filter, setFilter] = useState<"all" | "open" | "in_progress" | "resolved">("all");
  const [selected, setSelected] = useState<SupportTicketItem | null>(tickets[0] || null);
  const [reply, setReply] = useState("");
  const [nextStatus, setNextStatus] = useState<"open" | "in_progress" | "resolved">("resolved");
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");

  const filtered = tickets.filter((t) => (filter === "all" ? true : t.status === filter));

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setSaving(true);
    setNotice("");
    try {
      await adminFetch(`/api/admin/support/${selected._id}`, {
        method: "PATCH",
        body: JSON.stringify({
          status: nextStatus,
          adminReply: reply,
          sendEmailReply: !!reply.trim(),
        }),
      });
      setNotice(reply.trim() ? "Reply emailed via Resend and ticket updated." : "Ticket status updated.");
      setReply("");
      onReload();
    } catch (err) {
      setNotice(err instanceof Error ? err.message : "Failed to update ticket");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-5">
      <div className="space-y-4 rounded-3xl border border-[#E2DEC9] bg-white p-6 shadow-sm lg:col-span-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-lg font-extrabold text-[#0B1410]">
            <HeartHandshake className="h-5 w-5 text-[#059669]" />
            <span>Support Care Inbox</span>
          </div>
          <span className="rounded-full bg-[#059669]/10 px-2.5 py-0.5 text-xs font-bold text-[#059669]">
            {filtered.length}
          </span>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(["all", "open", "in_progress", "resolved"] as const).map((st) => (
            <button
              key={st}
              onClick={() => setFilter(st)}
              className={`rounded-lg px-2.5 py-1.5 text-xs font-bold capitalize transition ${filter === st ? "bg-[#059669] text-white" : "bg-[#FBF9F1] text-[#52665D]"}`}
            >
              {st.replace("_", " ")}
            </button>
          ))}
        </div>

        <div className="max-h-[500px] space-y-2.5 overflow-y-auto pr-1">
          {filtered.length === 0 ? (
            <p className="text-sm text-[#52665D]">No support tickets in this view.</p>
          ) : (
            filtered.map((t) => (
              <button
                key={t._id}
                onClick={() => {
                  setSelected(t);
                  setNextStatus(t.status);
                  setNotice("");
                }}
                className={`w-full rounded-2xl border p-4 text-left transition ${selected?._id === t._id ? "border-[#059669] bg-[#059669]/5" : "border-[#F0ECE0] bg-[#FBF9F1] hover:border-[#059669]/40"}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-sm font-extrabold text-[#0B1410]">{t.subject}</span>
                  <span className="shrink-0 rounded-full bg-white px-2 py-0.5 text-[10px] font-bold uppercase text-[#059669]">
                    {t.status.replace("_", " ")}
                  </span>
                </div>
                <div className="mt-1 text-xs text-[#52665D]">{t.name} • {t.email}</div>
              </button>
            ))
          )}
        </div>
      </div>

      <div className="rounded-3xl border border-[#E2DEC9] bg-white p-6 shadow-sm lg:col-span-3">
        {!selected ? (
          <div className="flex h-full min-h-[300px] items-center justify-center text-sm text-[#52665D]">
            Select a support ticket from the left to view & reply.
          </div>
        ) : (
          <form onSubmit={handleUpdate} className="space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#F0ECE0] pb-4">
              <div>
                <span className="rounded-full bg-[#059669]/10 px-2.5 py-0.5 text-[11px] font-bold uppercase text-[#059669]">
                  {selected.category}
                </span>
                <h3 className="mt-2 text-xl font-extrabold text-[#0B1410]">{selected.subject}</h3>
                <p className="text-xs text-[#52665D]">
                  From {selected.name} ({selected.email}) • {new Date(selected.createdAt).toLocaleString()}
                </p>
              </div>
              <select
                value={nextStatus}
                onChange={(e) => setNextStatus(e.target.value as "open" | "in_progress" | "resolved")}
                className="rounded-xl border border-[#E2DEC9] bg-[#FBF9F1] px-3 py-2 text-xs font-bold text-[#0B1410]"
              >
                <option value="open">Open</option>
                <option value="in_progress">In Progress</option>
                <option value="resolved">Resolved</option>
              </select>
            </div>

            <div className="rounded-2xl border border-[#F0ECE0] bg-[#FBF9F1] p-4 text-sm leading-relaxed text-[#11221B]">
              {selected.message}
            </div>

            {selected.adminReply && (
              <div className="rounded-2xl border border-[#059669]/20 bg-[#ECFDF5] p-4">
                <div className="text-xs font-bold text-[#047857]">Previous Support Reply</div>
                <p className="mt-1 text-sm text-[#064E3B]">{selected.adminReply}</p>
              </div>
            )}

            <div>
              <label className="mb-1 block text-xs font-bold text-[#52665D]">
                Reply to User (sent via Resend email)
              </label>
              <textarea
                value={reply}
                onChange={(e) => setReply(e.target.value)}
                rows={4}
                placeholder="Write a helpful response..."
                className="w-full rounded-xl border border-[#E2DEC9] bg-[#FBF9F1] px-3.5 py-2.5 text-sm text-[#0B1410]"
              />
            </div>

            {notice && (
              <div className="rounded-xl border border-[#059669]/30 bg-[#059669]/10 px-3 py-2 text-xs font-bold text-[#047857]">
                {notice}
              </div>
            )}

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#10B981] to-[#059669] px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:opacity-95 disabled:opacity-60"
            >
              <Send className="h-4 w-4" />
              <span>{saving ? "Saving..." : "Save & Send Reply"}</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export function SubscribersPanel({
  subscribers,
  onReload,
}: {
  subscribers: SubscriberItem[];
  onReload: () => void;
}) {
  const [newEmail, setNewEmail] = useState("");
  const [search, setSearch] = useState("");

  const filtered = subscribers.filter((s) =>
    s.email.toLowerCase().includes(search.toLowerCase())
  );

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEmail.trim()) return;
    await adminFetch("/api/admin/subscribers", {
      method: "POST",
      body: JSON.stringify({ email: newEmail.trim(), source: "admin" }),
    });
    setNewEmail("");
    onReload();
  };

  const handleDelete = async (id: string) => {
    await adminFetch(`/api/admin/subscribers/${id}`, { method: "DELETE" });
    onReload();
  };

  const handleExportCsv = () => {
    const csv = ["email,source,status,createdAt"]
      .concat(filtered.map((s) => `${s.email},${s.source},${s.status},${s.createdAt}`))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "draftleaf-subscribers.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[#E2DEC9] bg-white p-6 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#059669]/10 text-[#059669]">
            <Users className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-extrabold text-[#0B1410]">Subscribed Users ({subscribers.length})</h2>
            <p className="text-xs text-[#52665D]">Synced directly from the Draftleaf landing page and admin imports.</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <form onSubmit={handleAdd} className="flex items-center gap-2">
            <input
              type="email"
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              placeholder="Add subscriber email..."
              className="rounded-xl border border-[#E2DEC9] bg-[#FBF9F1] px-3 py-2 text-sm text-[#0B1410]"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#059669] px-3.5 py-2 text-xs font-bold text-white"
            >
              <Plus className="h-4 w-4" /> Add
            </button>
          </form>
          <button
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2DEC9] bg-[#FBF9F1] px-3.5 py-2 text-xs font-bold text-[#0B1410]"
          >
            <Download className="h-4 w-4" /> Export CSV
          </button>
        </div>
      </div>

      <div className="rounded-3xl border border-[#E2DEC9] bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center gap-2">
          <Mail className="h-4 w-4 text-[#059669]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search subscribers..."
            className="w-full max-w-sm rounded-xl border border-[#E2DEC9] bg-[#FBF9F1] px-3 py-2 text-sm text-[#0B1410]"
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#F0ECE0] text-xs font-bold uppercase text-[#52665D]">
                <th className="py-3 pr-4">Email</th>
                <th className="py-3 pr-4">Source</th>
                <th className="py-3 pr-4">Status</th>
                <th className="py-3 pr-4">Subscribed On</th>
                <th className="py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0ECE0]">
              {filtered.map((s) => (
                <tr key={s._id}>
                  <td className="py-3 pr-4 font-bold text-[#0B1410]">{s.email}</td>
                  <td className="py-3 pr-4 text-xs capitalize text-[#52665D]">{s.source}</td>
                  <td className="py-3 pr-4">
                    <span className="rounded-full bg-[#059669]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#059669]">
                      {s.status}
                    </span>
                  </td>
                  <td className="py-3 pr-4 text-xs text-[#52665D]">{new Date(s.createdAt).toLocaleDateString()}</td>
                  <td className="py-3 text-right">
                    <button
                      onClick={() => handleDelete(s._id)}
                      className="rounded-lg p-1.5 text-red-600 transition hover:bg-red-50"
                      title="Remove subscriber"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
