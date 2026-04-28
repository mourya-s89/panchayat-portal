import Link from "next/link";
import { MoveLeft } from "lucide-react";
import { Button } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center space-y-6">
      <div className="space-y-2">
        <h1 className="text-6xl font-black text-primary/20">404</h1>
        <h2 className="text-2xl font-bold text-text-main">Page Not Found</h2>
        <p className="text-text-muted max-w-xs mx-auto">
          The government office you are looking for seems to be closed or moved.
        </p>
      </div>
      <Link href="/">
        <Button variant="primary">
          <MoveLeft className="mr-2" size={18} />
          Back to Village Home
        </Button>
      </Link>
    </div>
  );
}
