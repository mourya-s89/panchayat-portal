"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  BarChart3,
  Search,
  ArrowUpRight,
  Clock,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Download,
  Trash2,
  Megaphone,
  Pin,
  PinOff,
  CalendarDays,
  Plus,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { MOCK_COMPLAINTS } from "@/lib/mock-data";
import { formatDate } from "@/lib/utils";
import { Complaint, ComplaintStatus } from "@/lib/types";

const ANNOUNCEMENT_TYPES = ["General", "Meeting", "Event", "Notice", "Alert"] as const;
type AnnouncementType = (typeof ANNOUNCEMENT_TYPES)[number];

const TYPE_STYLES: Record<AnnouncementType, { bg: string; text: string; icon: string }> = {
  General:  { bg: "bg-slate-100",   text: "text-slate-700",   icon: "📢" },
  Meeting:  { bg: "bg-blue-100",    text: "text-blue-700",    icon: "🤝" },
  Event:    { bg: "bg-purple-100",  text: "text-purple-700",  icon: "🎉" },
  Notice:   { bg: "bg-amber-100",   text: "text-amber-700",   icon: "📋" },
  Alert:    { bg: "bg-red-100",     text: "text-red-700",     icon: "⚠️" },
};

export default function AdminDashboard() {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [filter, setFilter] = useState<ComplaintStatus | "All">("All");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<string | null>(null);

  const [newAdminEmail, setNewAdminEmail] = useState("");
  const [addingAdmin, setAddingAdmin] = useState(false);
  const [adminAddMsg, setAdminAddMsg] = useState("");

  // ── Announcements state ────────────────────────────────────────────────────
  const [announcements, setAnnouncements] = useState<any[]>([]);
  const [annLoading, setAnnLoading] = useState(true);
  const [showAnnForm, setShowAnnForm] = useState(false);
  const [annForm, setAnnForm] = useState({
    title: "",
    body: "",
    type: "General" as AnnouncementType,
    eventDate: "",
    pinned: false,
  });
  const [annSubmitting, setAnnSubmitting] = useState(false);
  const [annMsg, setAnnMsg] = useState("");

  const fetchComplaints = () => {
    setLoading(true);
    fetch("/api/complaints")
      .then((r) => r.json())
      .then((data) => {
        if (data.success && data.data.length > 0) {
          setComplaints(data.data);
        } else {
          setComplaints(MOCK_COMPLAINTS);
        }
      })
      .catch(() => setComplaints(MOCK_COMPLAINTS))
      .finally(() => setLoading(false));
  };

  const fetchAnnouncements = () => {
    setAnnLoading(true);
    fetch("/api/announcements")
      .then((r) => r.json())
      .then((data) => { if (data.success) setAnnouncements(data.data); })
      .catch(() => {})
      .finally(() => setAnnLoading(false));
  };

  useEffect(() => {
    fetchComplaints();
    fetchAnnouncements();
  }, []);

  const handleStatusChange = async (complaintId: string, newStatus: ComplaintStatus) => {
    setUpdating(complaintId);
    try {
      await fetch(`/api/complaints/${complaintId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      setComplaints((prev) =>
        prev.map((c) =>
          (c._id || c.id) === complaintId ? { ...c, status: newStatus } : c
        )
      );
    } finally {
      setUpdating(null);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this complaint?")) return;
    setUpdating(id);
    try {
      const res = await fetch(`/api/complaints/${id}`, { method: "DELETE" });
      if (res.ok) {
        setComplaints((prev) => prev.filter((c) => (c._id || c.id) !== id));
      }
    } finally {
      setUpdating(null);
    }
  };

  const downloadCSV = () => {
    const headers = ["ID", "Category", "Description", "User", "Status", "Date", "Location"];
    const rows = filtered.map((c) => [
      c.id || String(c._id).slice(-8).toUpperCase(),
      c.category,
      c.description?.replace(/,/g, " "),
      c.userName,
      c.status,
      formatDate(c.createdAt),
      c.location?.replace(/,/g, " "),
    ]);

    const csvContent = [headers, ...rows].map((e) => e.join(",")).join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `panchayat_issues_${new Date().toISOString().split("T")[0]}.csv`);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleAddAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAdminEmail) return;
    setAddingAdmin(true);
    setAdminAddMsg("");
    try {
      const res = await fetch("/api/admin/add-admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: newAdminEmail }),
      });
      const data = await res.json();
      if (data.success) {
        setAdminAddMsg("Admin added successfully!");
        setNewAdminEmail("");
      } else {
        setAdminAddMsg(data.error || "Failed to add admin.");
      }
    } catch {
      setAdminAddMsg("Error connecting to server.");
    } finally {
      setAddingAdmin(false);
    }
  };

  // ── Announcement helpers ──────────────────────────────────────────────────
  const handleAnnFormChange = (field: string, value: any) =>
    setAnnForm((prev) => ({ ...prev, [field]: value }));

  const handlePostAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!annForm.title.trim() || !annForm.body.trim()) return;
    setAnnSubmitting(true);
    setAnnMsg("");
    try {
      const res = await fetch("/api/announcements", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(annForm),
      });
      const data = await res.json();
      if (data.success) {
        setAnnMsg("Announcement posted!");
        setAnnForm({ title: "", body: "", type: "General", eventDate: "", pinned: false });
        setShowAnnForm(false);
        fetchAnnouncements();
      } else {
        setAnnMsg(data.error || "Failed to post.");
      }
    } catch {
      setAnnMsg("Error connecting to server.");
    } finally {
      setAnnSubmitting(false);
    }
  };

  const handleDeleteAnn = async (id: string) => {
    if (!confirm("Delete this announcement?")) return;
    await fetch(`/api/announcements/${id}`, { method: "DELETE" });
    setAnnouncements((prev) => prev.filter((a) => a._id !== id));
  };

  const handleTogglePin = async (ann: any) => {
    const updated = { pinned: !ann.pinned };
    await fetch(`/api/announcements/${ann._id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updated),
    });
    setAnnouncements((prev) =>
      prev
        .map((a) => (a._id === ann._id ? { ...a, pinned: !a.pinned } : a))
        .sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0))
    );
  };

  const counts = {
    pending: complaints.filter((c) => c.status === "Pending").length,
    active: complaints.filter((c) => c.status === "In Progress").length,
    done: complaints.filter((c) => c.status === "Completed").length,
  };

  const filtered = complaints.filter((c) => {
    const matchesFilter = filter === "All" || c.status === filter;
    const matchesSearch =
      !search ||
      (c.id || String(c._id)).toLowerCase().includes(search.toLowerCase()) ||
      c.description?.toLowerCase().includes(search.toLowerCase()) ||
      c.userName?.toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  return (
    <div className="space-y-6 pb-20">
      <header className="flex items-center justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold text-text-main flex items-center gap-2">
            <BarChart3 className="text-primary" />
            Admin Dashboard
          </h1>
          <p className="text-text-muted text-sm italic">Gram Panchayat Management Console</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={downloadCSV}
            title="Download CSV"
            className="p-2 border border-border-light rounded-md text-text-muted hover:text-primary transition-colors"
          >
            <Download size={18} />
          </button>
          <button
            onClick={fetchComplaints}
            title="Refresh"
            className="p-2 border border-border-light rounded-md text-text-muted hover:text-primary transition-colors"
          >
            <RefreshCw size={18} className={loading ? "animate-spin" : ""} />
          </button>
        </div>
      </header>

      {/* Add Admin Form */}
      <Card className="border border-border-light shadow-sm">
        <CardContent className="p-4 space-y-3">
          <div className="space-y-1">
            <h2 className="text-sm font-bold text-text-main flex items-center gap-2">
              <RefreshCw size={16} className="text-primary" />
              Add New Admin
            </h2>
            <p className="text-xs text-text-muted">Grant admin access to a Google Account</p>
          </div>
          <form onSubmit={handleAddAdmin} className="flex gap-2">
            <input
              type="email"
              required
              placeholder="e.g. newadmin@gmail.com"
              className="flex-1 px-3 py-2 border border-border-light rounded-md text-sm outline-none focus:ring-2 focus:ring-primary/20 bg-surface"
              value={newAdminEmail}
              onChange={(e) => setNewAdminEmail(e.target.value)}
              suppressHydrationWarning
            />
            <Button type="submit" variant="primary" isLoading={addingAdmin} className="text-xs px-4">
              Add Access
            </Button>
          </form>
          {adminAddMsg && (
            <p className={`text-xs ${adminAddMsg.includes("success") ? "text-emerald-600" : "text-red-600"}`}>
              {adminAddMsg}
            </p>
          )}
        </CardContent>
      </Card>

      {/* ── Announcements Panel ────────────────────────────────────────────── */}
      <Card className="border border-border-light shadow-sm overflow-hidden">
        <div className="px-4 pt-4 pb-3 flex items-center justify-between">
          <div className="space-y-0.5">
            <h2 className="text-sm font-bold text-text-main flex items-center gap-2">
              <Megaphone size={16} className="text-primary" />
              Announcements &amp; Updates
            </h2>
            <p className="text-xs text-text-muted">Post meetings, events &amp; notices for all citizens</p>
          </div>
          <button
            onClick={() => setShowAnnForm((v) => !v)}
            className="flex items-center gap-1 text-xs font-semibold text-primary border border-primary/30 rounded-md px-3 py-1.5 hover:bg-primary/5 transition-colors"
          >
            <Plus size={14} />
            {showAnnForm ? "Cancel" : "New"}
          </button>
        </div>

        {/* Create Form */}
        {showAnnForm && (
          <form
            onSubmit={handlePostAnnouncement}
            className="px-4 pb-4 space-y-3 border-t border-border-light pt-3 bg-background/50"
          >
            <div className="space-y-2">
              <input
                required
                placeholder="Announcement title *"
                className="w-full px-3 py-2 border border-border-light rounded-md text-sm outline-none focus:ring-2 focus:ring-primary/20 bg-surface"
                value={annForm.title}
                onChange={(e) => handleAnnFormChange("title", e.target.value)}
              />
              <textarea
                required
                rows={3}
                placeholder="Write the full announcement here... *"
                className="w-full px-3 py-2 border border-border-light rounded-md text-sm outline-none focus:ring-2 focus:ring-primary/20 bg-surface resize-none"
                value={annForm.body}
                onChange={(e) => handleAnnFormChange("body", e.target.value)}
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase tracking-widest text-text-muted">Type</label>
                <select
                  className="w-full px-3 py-2 border border-border-light rounded-md text-sm outline-none focus:ring-2 focus:ring-primary/20 bg-surface"
                  value={annForm.type}
                  onChange={(e) => handleAnnFormChange("type", e.target.value)}
                >
                  {ANNOUNCEMENT_TYPES.map((t) => (
                    <option key={t} value={t}>{TYPE_STYLES[t].icon} {t}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase tracking-widest text-text-muted flex items-center gap-1">
                  <CalendarDays size={10} /> Event Date (optional)
                </label>
                <input
                  type="date"
                  className="w-full px-3 py-2 border border-border-light rounded-md text-sm outline-none focus:ring-2 focus:ring-primary/20 bg-surface"
                  value={annForm.eventDate}
                  onChange={(e) => handleAnnFormChange("eventDate", e.target.value)}
                />
              </div>
            </div>

            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 text-xs text-text-muted cursor-pointer select-none">
                <input
                  type="checkbox"
                  className="accent-primary"
                  checked={annForm.pinned}
                  onChange={(e) => handleAnnFormChange("pinned", e.target.checked)}
                />
                Pin to top (important)
              </label>
              <Button type="submit" variant="primary" isLoading={annSubmitting} className="text-xs px-4">
                Post Announcement
              </Button>
            </div>
            {annMsg && (
              <p className={`text-xs ${annMsg.includes("posted") ? "text-emerald-600" : "text-red-600"}`}>
                {annMsg}
              </p>
            )}
          </form>
        )}

        {/* List */}
        <div className="divide-y divide-border-light">
          {annLoading ? (
            <div className="p-4 space-y-2">
              {[1, 2].map((i) => (
                <div key={i} className="h-14 rounded bg-border-light/50 animate-pulse" />
              ))}
            </div>
          ) : announcements.length === 0 ? (
            <p className="text-center py-6 text-text-muted text-sm italic">
              No announcements yet. Create one above.
            </p>
          ) : (
            announcements.map((ann) => {
              const style = TYPE_STYLES[ann.type as AnnouncementType] || TYPE_STYLES.General;
              return (
                <div key={ann._id} className={`p-3 flex gap-3 items-start ${ann.pinned ? "bg-primary/5" : ""}`}>
                  <span className="text-xl leading-none mt-0.5">{style.icon}</span>
                  <div className="flex-1 min-w-0 space-y-0.5">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${style.bg} ${style.text}`}>
                        {ann.type}
                      </span>
                      {ann.pinned && (
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-primary text-white">📌 Pinned</span>
                      )}
                      {ann.eventDate && (
                        <span className="text-[10px] text-text-muted flex items-center gap-0.5">
                          <CalendarDays size={10} /> {ann.eventDate}
                        </span>
                      )}
                    </div>
                    <p className="text-sm font-semibold text-text-main truncate">{ann.title}</p>
                    <p className="text-xs text-text-muted line-clamp-1">{ann.body}</p>
                    <p className="text-[10px] text-text-muted">
                      By {ann.createdBy} · {formatDate(ann.createdAt)}
                    </p>
                  </div>
                  <div className="flex gap-1 shrink-0">
                    <button
                      onClick={() => handleTogglePin(ann)}
                      title={ann.pinned ? "Unpin" : "Pin"}
                      className="p-1 rounded hover:bg-border-light transition-colors text-text-muted"
                    >
                      {ann.pinned ? <PinOff size={14} /> : <Pin size={14} />}
                    </button>
                    <button
                      onClick={() => handleDeleteAnn(ann._id)}
                      title="Delete"
                      className="p-1 rounded hover:bg-red-50 text-red-500 transition-colors"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </Card>

      {/* Stats */}
      <section className="grid grid-cols-3 gap-3">
        {[
          { label: "Pending", count: counts.pending, icon: AlertCircle, color: "text-amber-600" },
          { label: "Active", count: counts.active, icon: Clock, color: "text-blue-600" },
          { label: "Closed", count: counts.done, icon: CheckCircle2, color: "text-emerald-600" },
        ].map((s) => (
          <Card key={s.label} className="border-none shadow-sm">
            <CardContent className="p-3 flex flex-col items-center gap-1">
              <s.icon size={20} className={s.color} />
              <span className="text-xl font-black text-text-main">{s.count}</span>
              <span className="text-[10px] uppercase font-bold text-text-muted">{s.label}</span>
            </CardContent>
          </Card>
        ))}
      </section>

      {/* Controls */}
      <section className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" size={16} />
          <input
            type="text"
            placeholder="Search by ID, name or description..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-surface border border-border-light rounded-md text-sm focus:ring-2 focus:ring-primary/20 outline-none"
          />
        </div>
        <select
          className="px-3 py-2 border border-border-light rounded-md text-sm text-text-main bg-surface outline-none focus:ring-2 focus:ring-primary/20"
          onChange={(e) => setFilter(e.target.value as any)}
          value={filter}
        >
          <option value="All">All</option>
          <option value="Pending">Pending</option>
          <option value="In Progress">In Progress</option>
          <option value="Forwarded">Forwarded</option>
          <option value="Completed">Completed</option>
        </select>
      </section>

      {/* List */}
      <section className="space-y-3">
        <p className="text-xs font-bold uppercase tracking-widest text-text-muted px-1">
          {filtered.length} Issues
        </p>

        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-24 rounded-lg bg-border-light/50 animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <p className="text-center py-12 text-text-muted italic">No complaints found.</p>
        ) : (
          filtered.map((complaint) => {
            const id = complaint._id || complaint.id;
            const isUpdating = updating === id;
            return (
              <Card key={String(id)} className="overflow-hidden">
                <CardContent className="p-0">
                  <div className="p-4 flex items-start justify-between gap-4">
                    <div className="space-y-1 flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-mono font-bold text-primary">
                          {complaint.id || String(id).slice(-8).toUpperCase()}
                        </span>
                        <Badge status={complaint.status} />
                      </div>
                      <p className="text-sm font-semibold text-text-main">
                        {complaint.category} — {complaint.userName}
                      </p>
                      <p className="text-xs text-text-muted line-clamp-1 italic">
                        "{complaint.description}"
                      </p>
                    </div>
                    <span className="text-[10px] font-medium text-text-muted shrink-0">
                      {formatDate(complaint.createdAt)}
                    </span>
                  </div>

                  <div className="px-4 py-2 bg-background flex flex-wrap gap-2 justify-between items-center border-t border-border-light">
                    <select
                      className="text-xs border border-border-light rounded px-2 py-1 bg-surface outline-none focus:ring-1 focus:ring-primary"
                      value={complaint.status}
                      disabled={isUpdating}
                      onChange={(e) =>
                        handleStatusChange(String(id), e.target.value as ComplaintStatus)
                      }
                    >
                      <option value="Pending">Pending</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Forwarded">Forwarded</option>
                      <option value="Completed">Completed</option>
                    </select>

                    <div className="flex gap-2">
                      <button
                        onClick={() => handleDelete(String(id))}
                        disabled={isUpdating}
                        className="p-1 text-red-500 hover:bg-red-50 rounded transition-colors disabled:opacity-50"
                        title="Delete Issue"
                      >
                        <Trash2 size={16} />
                      </button>
                      <Link href={`/complaint/${id}`}>
                        <Button variant="ghost" className="h-auto py-1 px-2 text-[10px] font-bold text-primary gap-1">
                          VIEW <ArrowUpRight size={12} />
                        </Button>
                      </Link>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </section>
    </div>
  );
}
