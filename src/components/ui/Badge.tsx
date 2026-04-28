import { ComplaintStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

interface BadgeProps {
  status: ComplaintStatus;
  className?: string;
}

const statusStyles: Record<ComplaintStatus, string> = {
  Pending: "bg-status-pending/10 text-status-pending border-status-pending/20",
  "In Progress": "bg-status-progress/10 text-status-progress border-status-progress/20",
  Completed: "bg-status-completed/10 text-status-completed border-status-completed/20",
  Forwarded: "bg-status-forwarded/10 text-status-forwarded border-status-forwarded/20",
};

export function Badge({ status, className }: BadgeProps) {
  return (
    <span className={cn(
      "px-2.5 py-0.5 rounded-full text-xs font-semibold border",
      statusStyles[status],
      className
    )}>
      {status}
    </span>
  );
}
