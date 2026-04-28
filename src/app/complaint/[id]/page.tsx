"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import { ChevronLeft, MapPin, Calendar, Clock, Phone, Building2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { MOCK_COMPLAINTS } from "@/lib/mock-data";
import { formatDate } from "@/lib/utils";

function cn(...classes: (string | boolean | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}

export default function ComplaintDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const resolvedParams = use(params);
  const [complaint, setComplaint] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    const id = resolvedParams.id;

    // First check mock data (static IDs like CMP-001)
    const mockMatch = MOCK_COMPLAINTS.find((c) => c.id === id);
    if (mockMatch) {
      setComplaint(mockMatch);
      setLoading(false);
      return;
    }

    // Otherwise fetch from API (MongoDB _id)
    fetch(`/api/complaints/${id}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.success) {
          setComplaint(data.data);
        } else {
          setNotFound(true);
        }
      })
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [resolvedParams.id]);

  if (loading) {
    return (
      <div className="space-y-4 py-4">
        <div className="h-10 w-32 rounded-lg bg-border-light/50 animate-pulse" />
        <div className="h-64 rounded-lg bg-border-light/50 animate-pulse" />
      </div>
    );
  }

  if (notFound || !complaint) {
    return (
      <div className="py-24 text-center space-y-4">
        <p className="text-xl font-bold text-text-main">Complaint not found</p>
        <Link href="/my-complaints">
          <Button variant="primary">Back to My Issues</Button>
        </Link>
      </div>
    );
  }

  const timeline: any[] = complaint.timeline || [];

  return (
    <div className="space-y-6 pb-20">
      <header className="flex items-center gap-4">
        <Link href="/my-complaints">
          <Button variant="outline" className="p-2 h-auto rounded-full">
            <ChevronLeft size={20} />
          </Button>
        </Link>
        <h1 className="text-xl font-bold text-text-main">Complaint Details</h1>
      </header>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div className="space-y-1">
            <p className="text-xs font-bold text-text-muted">
              {complaint.id || String(complaint._id).slice(-8).toUpperCase()}
            </p>
            <h2 className="text-lg font-bold text-text-main">{complaint.category} Problem</h2>
          </div>
          <Badge status={complaint.status} className="h-fit" />
        </CardHeader>
        <CardContent className="p-0">
          {complaint.imageUrl && (
            <div className="w-full aspect-video overflow-hidden border-b border-border-light">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={complaint.imageUrl}
                alt="Issue proof"
                className="w-full h-full object-cover"
              />
            </div>
          )}
          <div className="p-4 space-y-4">
            <p className="text-sm leading-relaxed text-text-main">{complaint.description}</p>

            <div className="grid grid-cols-1 gap-3 pt-2">
              <div className="flex items-center gap-3 text-sm text-text-muted">
                <MapPin size={18} className="text-primary/70 shrink-0" />
                <span>{complaint.location}</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-text-muted">
                <Calendar size={18} className="text-primary/70 shrink-0" />
                <span>Submitted on {formatDate(complaint.createdAt)}</span>
              </div>
              {complaint.expectedCompletionDate && (
                <div className="flex items-center gap-3 text-sm text-primary font-semibold bg-primary/5 p-2 rounded border border-primary/10">
                  <Clock size={18} className="shrink-0" />
                  <span>Expected Resolution: {formatDate(complaint.expectedCompletionDate)}</span>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {complaint.forwardedTo && (
        <Card className="bg-status-forwarded/5 border-status-forwarded/20">
          <CardContent className="p-4 space-y-3">
            <div className="flex items-center gap-2 text-status-forwarded font-bold text-sm">
              <Building2 size={18} />
              <span>Escalated to External Dept.</span>
            </div>
            <p className="text-xs text-text-muted leading-relaxed">
              Forwarded to <span className="font-bold">{complaint.forwardedTo}</span>.
            </p>
            {complaint.forwardedContact && (
              <div className="flex items-center gap-2 text-sm font-medium">
                <Phone size={14} className="text-status-forwarded" />
                <span>{complaint.forwardedContact}</span>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Timeline */}
      {timeline.length > 0 && (
        <div className="space-y-4 pt-2">
          <h3 className="text-md font-bold text-text-main px-1">Tracking History</h3>
          <div className="relative pl-6 space-y-6 before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-[2px] before:bg-border-light">
            {[...timeline].reverse().map((event: any, index: number) => (
              <div key={event._id || event.id || index} className="relative">
                <div
                  className={cn(
                    "absolute -left-[21px] top-1 w-4 h-4 rounded-full border-2 border-surface z-10",
                    index === 0 ? "bg-primary" : "bg-border-light"
                  )}
                />
                <div className="space-y-1">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-bold text-text-main">{event.status}</span>
                    <span className="text-[10px] text-text-muted font-medium">
                      {formatDate(event.date)}
                    </span>
                  </div>
                  <p className="text-xs text-text-muted leading-relaxed">{event.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
