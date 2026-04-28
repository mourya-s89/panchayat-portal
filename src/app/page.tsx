import Link from "next/link";
import { Plus, Droplets, Zap, Trash2, HardHat, ChevronRight, Megaphone, CalendarDays, Pin } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { formatDate } from "@/lib/utils";
import connectDB from "@/lib/db";
import Complaint from "@/models/Complaint";
import Announcement from "@/models/Announcement";
import { MOCK_COMPLAINTS } from "@/lib/mock-data";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import LoginPage from "./login/page";

const categories = [
  { name: "Road", icon: HardHat, color: "text-amber-600", bg: "bg-amber-50" },
  { name: "Water", icon: Droplets, color: "text-blue-600", bg: "bg-blue-50" },
  { name: "Electricity", icon: Zap, color: "text-yellow-600", bg: "bg-yellow-50" },
  { name: "Sanitation", icon: Trash2, color: "text-emerald-600", bg: "bg-emerald-50" },
];

const TYPE_STYLES: Record<string, { bg: string; text: string; icon: string; border: string }> = {
  General:  { bg: "bg-slate-50",   text: "text-slate-700",   icon: "📢", border: "border-slate-200" },
  Meeting:  { bg: "bg-blue-50",    text: "text-blue-700",    icon: "🤝", border: "border-blue-200" },
  Event:    { bg: "bg-purple-50",  text: "text-purple-700",  icon: "🎉", border: "border-purple-200" },
  Notice:   { bg: "bg-amber-50",   text: "text-amber-700",   icon: "📋", border: "border-amber-200" },
  Alert:    { bg: "bg-red-50",     text: "text-red-700",     icon: "⚠️", border: "border-red-300" },
};

async function getRecentComplaints() {
  try {
    await connectDB();
    const complaints = await Complaint.find({}).sort({ createdAt: -1 }).limit(5).lean();
    if (complaints.length > 0) {
      return complaints.map((c: any) => ({
        id: c._id.toString(),
        displayId: c.id || c._id.toString().slice(-8).toUpperCase(),
        category: c.category,
        description: c.description,
        status: c.status,
        location: c.location,
        createdAt: c.createdAt?.toString() || new Date().toString(),
      }));
    }
  } catch (e) {
    // fallback to mock
  }
  // Fallback: mock data
  return MOCK_COMPLAINTS.slice(0, 3).map((c) => ({
    id: c.id,
    displayId: c.id,
    category: c.category,
    description: c.description,
    status: c.status,
    location: c.location,
    createdAt: c.createdAt,
  }));
}

async function getAnnouncements() {
  try {
    await connectDB();
    const docs = await Announcement.find({})
      .sort({ pinned: -1, createdAt: -1 })
      .limit(10)
      .lean();
    return docs.map((a: any) => ({
      id: a._id.toString(),
      title: a.title,
      body: a.body,
      type: a.type,
      eventDate: a.eventDate || null,
      createdBy: a.createdBy,
      createdAt: a.createdAt?.toString() || new Date().toString(),
      pinned: a.pinned,
    }));
  } catch {
    return [];
  }
}

export default async function Home() {
  const session = await getServerSession(authOptions);

  if (!session) {
    return <LoginPage />;
  }

  const [recentComplaints, announcements] = await Promise.all([
    getRecentComplaints(),
    getAnnouncements(),
  ]);

  return (
    <div className="space-y-8">
      {/* Greeting */}
      <section className="space-y-2">
        <h1 className="text-2xl font-bold tracking-tight text-text-main">
          Namaste, <span className="text-primary">Citizen</span>
        </h1>
        <p className="text-text-muted">
          Welcome to your Gram Panchayat's official portal. Report issues and help us build a better village together.
        </p>
      </section>

      {/* Primary CTA */}
      <section>
        <Link href="/raise-issue" passHref>
          <Button className="w-full py-6 text-lg shadow-md" variant="primary">
            <Plus className="mr-2" size={24} />
            Raise New Issue
          </Button>
        </Link>
      </section>

      {/* ── Announcements ───────────────────────────────────────────────────── */}
      {announcements.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center gap-2">
            <Megaphone size={18} className="text-primary" />
            <h2 className="text-lg font-semibold text-text-main">Panchayat Updates</h2>
          </div>
          <div className="space-y-2">
            {announcements.map((ann) => {
              const style = TYPE_STYLES[ann.type] || TYPE_STYLES.General;
              return (
                <div
                  key={ann.id}
                  className={`rounded-lg border p-3 ${style.bg} ${style.border} ${
                    ann.pinned ? "ring-1 ring-primary/30" : ""
                  }`}
                >
                  <div className="flex items-start gap-2">
                    <span className="text-lg leading-none mt-0.5 shrink-0">{style.icon}</span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap mb-0.5">
                        <span className={`text-[10px] font-bold uppercase tracking-wide ${style.text}`}>
                          {ann.type}
                        </span>
                        {ann.pinned && (
                          <span className="flex items-center gap-0.5 text-[10px] font-bold text-primary">
                            <Pin size={8} /> Pinned
                          </span>
                        )}
                        {ann.eventDate && (
                          <span className="flex items-center gap-0.5 text-[10px] text-text-muted">
                            <CalendarDays size={10} /> {ann.eventDate}
                          </span>
                        )}
                      </div>
                      <p className={`text-sm font-bold ${style.text}`}>{ann.title}</p>
                      <p className="text-xs text-text-muted mt-0.5 leading-relaxed">{ann.body}</p>
                      <p className="text-[10px] text-text-muted mt-1">
                        — {ann.createdBy} · {formatDate(ann.createdAt)}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Categories */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-text-main">Report by Category</h2>
        <div className="grid grid-cols-2 gap-4">
          {categories.map((cat) => (
            <Link key={cat.name} href={`/raise-issue?category=${cat.name}`}>
              <Card className="hover:scale-[1.02] active:scale-[0.98] transition-transform">
                <CardContent className="flex flex-col items-center gap-3 py-6">
                  <div className={`p-3 rounded-full ${cat.bg} ${cat.color}`}>
                    <cat.icon size={28} />
                  </div>
                  <span className="font-medium">{cat.name}</span>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      {/* Recent Reports */}
      <section className="space-y-4 pb-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-text-main">Recent Reports</h2>
          <Link href="/my-complaints" className="text-primary text-sm font-medium flex items-center">
            View All <ChevronRight size={16} />
          </Link>
        </div>

        {recentComplaints.length === 0 ? (
          <p className="text-text-muted text-sm text-center py-8">No reports yet. Be the first to raise an issue.</p>
        ) : (
          <div className="space-y-3">
            {recentComplaints.map((complaint) => (
              <Link key={complaint.id} href={`/complaint/${complaint.id}`}>
                <Card className="hover:bg-surface/80">
                  <CardContent className="p-4 flex items-center justify-between gap-3">
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-xs text-text-muted bg-background px-1.5 py-0.5 rounded">
                          {complaint.displayId}
                        </span>
                        <Badge status={complaint.status as any} />
                      </div>
                      <p className="text-sm font-medium line-clamp-1">{complaint.description}</p>
                      <p className="text-xs text-text-muted truncate">
                        {complaint.location} · {formatDate(complaint.createdAt)}
                      </p>
                    </div>
                    <ChevronRight size={20} className="text-border-light shrink-0" />
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
