"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronRight, Pencil, Trash2, Save, X } from "lucide-react";
import { Card, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { MOCK_COMPLAINTS } from "@/lib/mock-data";
import { formatDate } from "@/lib/utils";
import { Complaint, Category } from "@/lib/types";
import { useSession } from "next-auth/react";

export default function MyComplaintsPage() {
  const { data: session } = useSession();
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!session?.user) {
      if (session === null) setLoading(false);
      return;
    }

    const userId = (session.user as any).id;
    fetch(`/api/complaints?userId=${userId}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.success) {
          setComplaints(data.data);
        }
      })
      .catch((err) => console.error("Error fetching complaints:", err))
      .finally(() => setLoading(false));
  }, [session]);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<{ category: Category; description: string; location: string }>({
    category: "Other",
    description: "",
    location: "",
  });

  const handleEdit = (complaint: any) => {
    setEditingId(complaint._id || complaint.id);
    setEditForm({
      category: complaint.category as Category,
      description: complaint.description,
      location: complaint.location,
    });
  };

  const handleUpdate = async (id: string) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/complaints/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editForm),
      });
      if (res.ok) {
        setComplaints((prev) =>
          prev.map((c) => ((c._id || c.id) === id ? { ...c, ...editForm } : c))
        );
        setEditingId(null);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this issue?")) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/complaints/${id}`, { method: "DELETE" });
      if (res.ok) {
        setComplaints((prev) => prev.filter((c) => (c._id || c.id) !== id));
      }
    } finally {
      setLoading(false);
    }
  };

  const myComplaints = complaints;

  if (loading) {
    return (
      <div className="space-y-3 py-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-24 rounded-lg bg-border-light/50 animate-pulse" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-bold text-text-main">My Issues</h1>
        <p className="text-text-muted text-sm">Tracking status of your reports</p>
      </header>

      {myComplaints.length === 0 ? (
        <div className="py-20 text-center space-y-4">
          <p className="text-text-muted">You haven't reported any issues yet.</p>
          <Link href="/raise-issue">
            <span className="text-primary font-bold">Report your first issue</span>
          </Link>
        </div>
      ) : (
        <div className="space-y-4 pb-20">
          {myComplaints.map((complaint) => {
            const id = complaint._id || (complaint as any).id;
            const isEditing = editingId === id;

            return (
              <Card key={id} className="overflow-hidden border-border-light shadow-sm">
                <CardContent className="p-0">
                  {isEditing ? (
                    <div className="p-4 space-y-4 bg-primary/5">
                      <div className="space-y-2">
                        <label className="text-[10px] font-bold uppercase text-text-muted">Category</label>
                        <select
                          className="w-full text-sm border border-border-light rounded px-2 py-1 bg-surface"
                          value={editForm.category}
                          onChange={(e) => setEditForm({ ...editForm, category: e.target.value as Category })}
                        >
                          <option value="Road">Road</option>
                          <option value="Water">Water</option>
                          <option value="Electricity">Electricity</option>
                          <option value="Sanitation">Sanitation</option>
                          <option value="Other">Other</option>
                        </select>
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-bold uppercase text-text-muted">Description</label>
                        <textarea
                          className="w-full text-sm border border-border-light rounded px-2 py-1 bg-surface min-h-[80px]"
                          value={editForm.description}
                          onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-bold uppercase text-text-muted">Location</label>
                        <input
                          className="w-full text-sm border border-border-light rounded px-2 py-1 bg-surface"
                          value={editForm.location}
                          onChange={(e) => setEditForm({ ...editForm, location: e.target.value })}
                        />
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleUpdate(String(id))}
                          className="flex-1 bg-primary text-white py-2 rounded text-xs font-bold flex items-center justify-center gap-1"
                        >
                          <Save size={14} /> SAVE CHANGES
                        </button>
                        <button
                          onClick={() => setEditingId(null)}
                          className="px-4 border border-border-light py-2 rounded text-xs font-bold flex items-center justify-center gap-1"
                        >
                          <X size={14} /> CANCEL
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="p-4 flex items-start justify-between group">
                        <div className="space-y-2 flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-text-muted px-1.5 py-0.5 bg-background rounded">
                              {(complaint as any).id || String(id).slice(-6).toUpperCase()}
                            </span>
                            <Badge status={complaint.status} />
                          </div>
                          <h3 className="font-semibold text-text-main group-hover:text-primary transition-colors truncate">
                            {complaint.category} Issue
                          </h3>
                          <p className="text-sm text-text-muted line-clamp-2 leading-relaxed italic">
                            "{complaint.description}"
                          </p>
                        </div>
                        <div className="flex flex-col gap-2 shrink-0">
                          <button
                            onClick={() => handleEdit(complaint)}
                            className="p-1.5 text-text-muted hover:text-primary hover:bg-primary/5 rounded-md transition-colors"
                            title="Edit Issue"
                          >
                            <Pencil size={16} />
                          </button>
                          <button
                            onClick={() => handleDelete(String(id))}
                            className="p-1.5 text-text-muted hover:text-red-500 hover:bg-red-50 rounded-md transition-colors"
                            title="Delete Issue"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                      <Link href={`/complaint/${id}`}>
                        <div className="px-4 py-3 bg-background/50 border-t border-border-light flex justify-between items-center text-[10px] uppercase font-bold tracking-wider text-text-muted hover:text-primary transition-colors group">
                          <span>{complaint.location}</span>
                          <div className="flex items-center gap-2">
                            <span>{formatDate(complaint.createdAt)}</span>
                            <ChevronRight size={14} />
                          </div>
                        </div>
                      </Link>
                    </>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
