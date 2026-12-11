"use client";

import { Activity, BookOpen, CheckCircle2, Clock, Cpu, Database, DollarSign, HeartHandshake, Mail, RefreshCw, Server, Users, AlertTriangle } from "lucide-react";

export interface HealthData {
  status: string;
  uptimeSeconds: number;
  timestamp: string;
  database: { connected: boolean; latencyMs: number };
  memory: { rssMb: number; heapUsedMb: number; heapTotalMb: number };
  services: {
    resendConfigured: boolean;
    cloudinaryConfigured: boolean;
    aiConfigured: boolean;
    flutterwaveConfigured?: boolean;
    socketIoActive: boolean;
    expoPushActive: boolean;
  };
  metrics: {
    usersCount: number;
    authorsCount: number;
    readersCount: number;
    booksCount: number;
    publishedBooksCount: number;
    chaptersCount: number;
    commentsCount: number;
    donationsCount: number;
    donationsTotalUsd: number;
    companyRevenueUsd?: number;
    pendingWithdrawals: number;
    subscribersCount: number;
    openTicketsCount: number;
    notificationsCount: number;
  };
}

export function OverviewHealthPanel({
  health,
  loading,
  onRefresh,
}: {
  health: HealthData | null;
  loading: boolean;
  onRefresh: () => void;
}) {
  if (!health) {
    return (
      <div className="rounded-3xl border border-[#E2DEC9] bg-white p-10 text-center text-[#52665D]">
        {loading ? "Loading platform health telemetry..." : "Connect to backend to view platform health."}
      </div>
    );
  }

  const formatUptime = (sec: number) => {
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    return `${h}h ${m}m`;
  };

  const kpis = [
    { label: "Total Users", value: health.metrics.usersCount, sub: `${health.metrics.authorsCount} authors • ${health.metrics.readersCount} readers`, icon: Users },
    { label: "Books & Published", value: health.metrics.booksCount, sub: `${health.metrics.publishedBooksCount} live on feed`, icon: BookOpen },
    { label: "Total Donations", value: `$${health.metrics.donationsTotalUsd.toFixed(2)}`, sub: `${health.metrics.donationsCount} gifts • Company 10%: $${(health.metrics.companyRevenueUsd || 0).toFixed(2)}`, icon: DollarSign },
    { label: "Subscribed Users", value: health.metrics.subscribersCount, sub: "Active email subscribers", icon: Mail },
    { label: "Open Support Care", value: health.metrics.openTicketsCount, sub: "Open / in-progress tickets", icon: HeartHandshake },
    { label: "Chapters & Reviews", value: health.metrics.chaptersCount, sub: `${health.metrics.commentsCount} reader reviews`, icon: Activity },
  ];

  const services = [
    { name: "MongoDB Atlas / DB", ok: health.database.connected, detail: `${health.database.latencyMs} ms ping` },
    { name: "Resend Email API", ok: health.services.resendConfigured, detail: health.services.resendConfigured ? "Configured" : "Missing RESEND_API_KEY" },
    { name: "Cloudinary CDN", ok: health.services.cloudinaryConfigured, detail: health.services.cloudinaryConfigured ? "Configured" : "Not configured" },
    { name: "AI Review Engine", ok: health.services.aiConfigured, detail: health.services.aiConfigured ? "Active" : "Missing AI key" },
    { name: "Flutterwave Payments", ok: !!health.services.flutterwaveConfigured, detail: health.services.flutterwaveConfigured ? "Configured" : "Set keys in App Management" },
    { name: "Socket.IO Realtime", ok: health.services.socketIoActive, detail: "Connected" },
    { name: "Expo Push Gateway", ok: health.services.expoPushActive, detail: "Ready" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[#E2DEC9] bg-white p-6 shadow-sm">
        <div className="flex items-center gap-4">
          <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${health.status === "healthy" ? "bg-[#059669]/10 text-[#059669]" : "bg-amber-100 text-amber-700"}`}>
            <Server className="h-6 w-6" />
          </div>
          <div>
            <div className="flex items-center gap-2.5">
              <h2 className="text-xl font-extrabold text-[#0B1410]">Platform Health</h2>
              <span className={`rounded-full px-3 py-0.5 text-xs font-bold uppercase ${health.status === "healthy" ? "bg-[#059669]/10 text-[#059669]" : "bg-amber-100 text-amber-800"}`}>
                {health.status}
              </span>
            </div>
            <p className="text-sm text-[#52665D]">
              Uptime {formatUptime(health.uptimeSeconds)} • DB Latency {health.database.latencyMs}ms • RAM {health.memory.rssMb}MB RSS ({health.memory.heapUsedMb}/{health.memory.heapTotalMb}MB heap)
            </p>
          </div>
        </div>
        <button
          onClick={onRefresh}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-xl border border-[#E2DEC9] bg-[#FBF9F1] px-4 py-2.5 text-sm font-bold text-[#0B1410] transition hover:border-[#059669]"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          <span>Refresh Telemetry</span>
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div key={kpi.label} className="rounded-3xl border border-[#E2DEC9] bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-[#52665D]">{kpi.label}</span>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#059669]/10 text-[#059669]">
                  <Icon className="h-5 w-5" />
                </div>
              </div>
              <div className="mt-3 text-3xl font-extrabold tracking-tight text-[#0B1410]">{kpi.value}</div>
              <div className="mt-1 text-xs font-medium text-[#52665D]">{kpi.sub}</div>
            </div>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-3xl border border-[#E2DEC9] bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center gap-2 text-base font-extrabold text-[#0B1410]">
            <Database className="h-5 w-5 text-[#059669]" />
            <span>Infrastructure & Integrations</span>
          </div>
          <div className="space-y-3">
            {services.map((svc) => (
              <div key={svc.name} className="flex items-center justify-between rounded-2xl border border-[#F0ECE0] bg-[#FBF9F1] px-4 py-3">
                <div className="flex items-center gap-3">
                  {svc.ok ? (
                    <CheckCircle2 className="h-5 w-5 text-[#059669]" />
                  ) : (
                    <AlertTriangle className="h-5 w-5 text-amber-600" />
                  )}
                  <span className="text-sm font-bold text-[#0B1410]">{svc.name}</span>
                </div>
                <span className={`text-xs font-semibold ${svc.ok ? "text-[#059669]" : "text-amber-700"}`}>
                  {svc.detail}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-3xl border border-[#E2DEC9] bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center gap-2 text-base font-extrabold text-[#0B1410]">
            <Cpu className="h-5 w-5 text-[#059669]" />
            <span>Runtime Diagnostics</span>
          </div>
          <div className="space-y-4">
            <div className="rounded-2xl border border-[#F0ECE0] bg-[#FBF9F1] p-4">
              <div className="flex justify-between text-xs font-bold text-[#52665D]">
                <span>Heap Utilization</span>
                <span>{health.memory.heapUsedMb} MB / {health.memory.heapTotalMb} MB</span>
              </div>
              <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-[#E2DEC9]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#10B981] to-[#059669]"
                  style={{ width: `${Math.min(100, Math.round((health.memory.heapUsedMb / Math.max(1, health.memory.heapTotalMb)) * 100))}%` }}
                />
              </div>
            </div>
            <div className="flex items-center justify-between rounded-2xl border border-[#F0ECE0] bg-[#FBF9F1] px-4 py-3 text-sm">
              <span className="flex items-center gap-2 font-semibold text-[#52665D]">
                <Clock className="h-4 w-4 text-[#059669]" /> Last Check
              </span>
              <span className="font-bold text-[#0B1410]">{new Date(health.timestamp).toLocaleString()}</span>
            </div>
            <div className="flex items-center justify-between rounded-2xl border border-[#F0ECE0] bg-[#FBF9F1] px-4 py-3 text-sm">
              <span className="font-semibold text-[#52665D]">Notifications Sent</span>
              <span className="font-bold text-[#059669]">{health.metrics.notificationsCount}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
