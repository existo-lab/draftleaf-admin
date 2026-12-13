"use client";

import { useState } from "react";
import { HelpCircle, MessageSquare, Plus, Star, Trash2 } from "lucide-react";
import { adminFetch } from "@/lib/adminApi";

export interface FaqAdminItem {
  _id: string;
  question: string;
  answer: string;
  category: string;
  orderIndex: number;
  published: boolean;
}

export interface FeedbackAdminItem {
  _id: string;
  name: string;
  email: string;
  rating: number;
  category: string;
  message: string;
  status: "new" | "reviewed" | "planned" | "shipped";
  adminNote?: string;
  createdAt: string;
}

export function FaqManagerPanel({
  faqs,
  onReload,
}: {
  faqs: FaqAdminItem[];
  onReload: () => void;
}) {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [category, setCategory] = useState("General");
  const [saving, setSaving] = useState(false);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim() || !answer.trim()) return;
    setSaving(true);
    try {
      await adminFetch("/api/admin/faqs", {
        method: "POST",
        body: JSON.stringify({
          question: question.trim(),
          answer: answer.trim(),
          category: category.trim() || "General",
          orderIndex: faqs.length + 1,
          published: true,
        }),
      });
      setQuestion("");
      setAnswer("");
      onReload();
    } finally {
      setSaving(false);
    }
  };

  const togglePublished = async (faq: FaqAdminItem) => {
    await adminFetch(`/api/admin/faqs/${faq._id}`, {
      method: "PATCH",
      body: JSON.stringify({ published: !faq.published }),
    });
    onReload();
  };

  const handleDelete = async (id: string) => {
    await adminFetch(`/api/admin/faqs/${id}`, { method: "DELETE" });
    onReload();
  };

  return (
    <div className="grid gap-6 lg:grid-cols-5">
      <form
        onSubmit={handleCreate}
        className="space-y-4 rounded-3xl border border-[#E2DEC9] bg-white p-6 shadow-sm lg:col-span-2"
      >
        <div className="flex items-center gap-2 text-lg font-extrabold text-[#0B1410]">
          <HelpCircle className="h-5 w-5 text-[#059669]" />
          <span>Add FAQ Item</span>
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold text-[#3D4F45]">Category</label>
          <input
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="Writing & Sync, Reading & Audio..."
            className="w-full rounded-xl border border-[#E2DEC9] bg-[#FBF9F1] px-3 py-2 text-sm text-[#0B1410]"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold text-[#3D4F45]">Question</label>
          <input
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="How do I..."
            required
            className="w-full rounded-xl border border-[#E2DEC9] bg-[#FBF9F1] px-3 py-2 text-sm text-[#0B1410]"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold text-[#3D4F45]">Answer</label>
          <textarea
            rows={4}
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            placeholder="Clear, concise answer..."
            required
            className="w-full rounded-xl border border-[#E2DEC9] bg-[#FBF9F1] px-3 py-2 text-sm text-[#0B1410]"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#059669] px-4 py-2.5 text-sm font-bold text-white"
        >
          <Plus className="h-4 w-4" />
          <span>{saving ? "Saving..." : "Publish FAQ"}</span>
        </button>
      </form>

      <div className="space-y-3 rounded-3xl border border-[#E2DEC9] bg-white p-6 shadow-sm lg:col-span-3">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-extrabold text-[#0B1410]">Published FAQs</h3>
          <span className="rounded-full bg-[#059669]/10 px-2.5 py-0.5 text-xs font-bold text-[#059669]">
            {faqs.length}
          </span>
        </div>

        <div className="max-h-[540px] space-y-3 overflow-y-auto pr-1">
          {faqs.map((faq) => (
            <div
              key={faq._id}
              className="rounded-2xl border border-[#F0ECE0] bg-[#FBF9F1] p-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-bold uppercase text-[#059669]">
                    {faq.category}
                  </span>
                  <h4 className="mt-1.5 text-sm font-extrabold text-[#0B1410]">
                    {faq.question}
                  </h4>
                  <p className="mt-1 text-xs leading-relaxed text-[#52665D]">
                    {faq.answer}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <button
                    onClick={() => togglePublished(faq)}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-bold ${
                      faq.published
                        ? "bg-[#059669]/15 text-[#059669]"
                        : "bg-gray-200 text-gray-600"
                    }`}
                  >
                    {faq.published ? "Live" : "Hidden"}
                  </button>
                  <button
                    onClick={() => handleDelete(faq._id)}
                    className="rounded-lg p-1.5 text-[#52665D] hover:bg-white hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function FeedbackInboxPanel({
  feedbackList,
  onReload,
}: {
  feedbackList: FeedbackAdminItem[];
  onReload: () => void;
}) {
  const [filter, setFilter] = useState<"all" | "new" | "reviewed" | "planned" | "shipped">("all");
  const [selected, setSelected] = useState<FeedbackAdminItem | null>(feedbackList[0] || null);
  const [status, setStatus] = useState<FeedbackAdminItem["status"]>("reviewed");
  const [adminNote, setAdminNote] = useState("");
  const [saving, setSaving] = useState(false);

  const filtered = feedbackList.filter((item) =>
    filter === "all" ? true : item.status === filter
  );

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setSaving(true);
    try {
      await adminFetch(`/api/admin/feedback/${selected._id}`, {
        method: "PATCH",
        body: JSON.stringify({ status, adminNote }),
      });
      onReload();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-5">
      <div className="space-y-4 rounded-3xl border border-[#E2DEC9] bg-white p-6 shadow-sm lg:col-span-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-lg font-extrabold text-[#0B1410]">
            <MessageSquare className="h-5 w-5 text-[#059669]" />
            <span>User Feedback</span>
          </div>
          <span className="rounded-full bg-[#059669]/10 px-2.5 py-0.5 text-xs font-bold text-[#059669]">
            {filtered.length}
          </span>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(["all", "new", "reviewed", "planned", "shipped"] as const).map((st) => (
            <button
              key={st}
              onClick={() => setFilter(st)}
              className={`rounded-lg px-2.5 py-1.5 text-xs font-bold capitalize ${
                filter === st ? "bg-[#059669] text-white" : "bg-[#FBF9F1] text-[#52665D]"
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <div className="max-h-[480px] space-y-2.5 overflow-y-auto pr-1">
          {filtered.length === 0 ? (
            <p className="text-sm text-[#52665D]">No feedback items in this filter.</p>
          ) : (
            filtered.map((item) => (
              <button
                key={item._id}
                onClick={() => {
                  setSelected(item);
                  setStatus(item.status);
                  setAdminNote(item.adminNote || "");
                }}
                className={`w-full rounded-2xl border p-4 text-left transition ${
                  selected?._id === item._id
                    ? "border-[#059669] bg-[#059669]/5"
                    : "border-[#F0ECE0] bg-[#FBF9F1]"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold text-[#0B1410]">{item.name}</span>
                  <span className="flex items-center gap-1 text-xs font-bold text-amber-600">
                    <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
                    {item.rating}/5
                  </span>
                </div>
                <p className="mt-1 line-clamp-2 text-xs text-[#52665D]">{item.message}</p>
                <div className="mt-2 flex items-center justify-between text-[10px] font-bold uppercase text-[#059669]">
                  <span>{item.category.replace("_", " ")}</span>
                  <span>{item.status}</span>
                </div>
              </button>
            ))
          )}
        </div>
      </div>

      <div className="rounded-3xl border border-[#E2DEC9] bg-white p-6 shadow-sm lg:col-span-3">
        {!selected ? (
          <div className="flex h-full min-h-[280px] items-center justify-center text-sm text-[#52665D]">
            Select a feedback submission to review.
          </div>
        ) : (
          <form onSubmit={handleSave} className="space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#F0ECE0] pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-[#059669]/10 px-2.5 py-0.5 text-[11px] font-bold uppercase text-[#059669]">
                    {selected.category.replace("_", " ")}
                  </span>
                  <span className="text-xs font-bold text-amber-600">
                    {selected.rating} / 5 Stars
                  </span>
                </div>
                <h3 className="mt-2 text-lg font-extrabold text-[#0B1410]">
                  {selected.name} {selected.email ? `(${selected.email})` : ""}
                </h3>
                <p className="text-xs text-[#52665D]">
                  {new Date(selected.createdAt).toLocaleString()}
                </p>
              </div>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as FeedbackAdminItem["status"])}
                className="rounded-xl border border-[#E2DEC9] bg-[#FBF9F1] px-3 py-2 text-xs font-bold text-[#0B1410]"
              >
                <option value="new">New</option>
                <option value="reviewed">Reviewed</option>
                <option value="planned">Planned</option>
                <option value="shipped">Shipped</option>
              </select>
            </div>

            <div className="rounded-2xl border border-[#F0ECE0] bg-[#FBF9F1] p-4 text-sm leading-relaxed text-[#11221B]">
              {selected.message}
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-[#3D4F45]">
                Admin Note (visible to user in Feedback history)
              </label>
              <textarea
                rows={3}
                value={adminNote}
                onChange={(e) => setAdminNote(e.target.value)}
                placeholder="Thank you! Planned for the next update..."
                className="w-full rounded-xl border border-[#E2DEC9] bg-[#FBF9F1] p-3 text-sm text-[#0B1410]"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-[#059669] px-5 py-2.5 text-sm font-bold text-white"
            >
              {saving ? "Saving..." : "Save Feedback Status"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
