"use client";

import { useState, useRef, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Camera, MapPin, CheckCircle2, Loader2, X, Navigation } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input, Textarea } from "@/components/ui/Input";
import { Card, CardContent } from "@/components/ui/Card";
import { Category } from "@/lib/types";
import { useSession } from "next-auth/react";

function RaiseIssueForm() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { data: session } = useSession();
  const initialCategory = (searchParams.get("category") as Category) || "";

  const [category, setCategory] = useState<Category | "">(initialCategory);
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [locationError, setLocationError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState("");

  const fileInputRef = useRef<HTMLInputElement>(null);

  const categories: Category[] = ["Road", "Water", "Electricity", "Sanitation", "Other"];

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Show preview immediately
    const reader = new FileReader();
    reader.onloadend = () => setImagePreview(reader.result as string);
    reader.readAsDataURL(file);

    // Upload to server
    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const data = await res.json();
      if (data.success) {
        setImageUrl(data.url);
      } else {
        setImagePreview(null);
        setError("Photo upload failed. Please try again.");
      }
    } catch {
      setImagePreview(null);
      setError("Photo upload failed. Check your connection.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleGetLocation = () => {
    setLocationError("");
    if (!navigator.geolocation) {
      setLocationError("GPS not supported on this device.");
      return;
    }
    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`
          );
          const data = await res.json();
          const addr = data.address;
          const readable = [
            addr.village || addr.town || addr.city,
            addr.county || addr.state_district,
            addr.state
          ].filter(Boolean).join(", ");
          setLocation(readable || `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`);
        } catch {
          setLocation(`${latitude.toFixed(5)}, ${longitude.toFixed(5)}`);
        }
        setIsLocating(false);
      },
      (err) => {
        setIsLocating(false);
        if (err.code === 1) setLocationError("Permission denied. Please allow location access.");
        else setLocationError("Could not get location. Enter manually.");
      },
      { timeout: 10000 }
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/complaints", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: (session?.user as any)?.id || "unknown-user",
          userName: session?.user?.name || "Citizen",
          category,
          description,
          location,
          imageUrl: imageUrl || undefined,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setIsSuccess(true);
        setTimeout(() => router.push("/my-complaints"), 2000);
      } else {
        setError(data.error || "Submission failed. Try again.");
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="flex flex-col items-center justify-center py-12 space-y-4 text-center">
        <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center">
          <CheckCircle2 size={48} />
        </div>
        <h2 className="text-2xl font-bold text-text-main">Report Submitted!</h2>
        <p className="text-text-muted px-8">Your complaint has been registered and sent to the Gram Panchayat authorities.</p>
        <p className="text-sm font-medium text-primary">Redirecting to your issues...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-bold text-text-main">Raise an Issue</h1>
        <p className="text-text-muted text-sm">Provide details about the civic problem you noticed.</p>
      </header>

      <form onSubmit={handleSubmit} className="space-y-5 pb-20">

        {/* Category */}
        <div className="space-y-2">
          <span className="text-sm font-semibold text-text-main">Category <span className="text-red-500">*</span></span>
          <div className="grid grid-cols-3 gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`py-2 px-3 text-xs font-medium rounded-md border transition-all ${
                  category === cat
                    ? "bg-primary text-white border-primary"
                    : "bg-surface border-border-light text-text-muted hover:border-primary/50"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Description */}
        <div className="space-y-2">
          <label className="text-sm font-semibold text-text-main" htmlFor="desc">
            Description <span className="text-red-500">*</span>
          </label>
          <Textarea
            id="desc"
            placeholder="E.g. Large pothole near the school gate. Has been here for 2 weeks."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
            className="min-h-[120px]"
          />
        </div>

        {/* Photo Upload */}
        <div className="space-y-2">
          <span className="text-sm font-semibold text-text-main">Photo (Optional)</span>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={handleFileChange}
          />
          {imagePreview ? (
            <div className="relative rounded-lg overflow-hidden border border-border-light">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={imagePreview} alt="Preview" className="w-full h-48 object-cover" />
              {isUploading && (
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                  <Loader2 className="animate-spin text-white" size={32} />
                </div>
              )}
              <button
                type="button"
                onClick={() => { setImagePreview(null); setImageUrl(null); }}
                className="absolute top-2 right-2 bg-black/60 text-white rounded-full p-1"
              >
                <X size={16} />
              </button>
            </div>
          ) : (
            <Card
              className="border-dashed border-2 hover:bg-primary/5 transition-colors cursor-pointer group"
              onClick={() => fileInputRef.current?.click()}
            >
              <CardContent className="flex flex-col items-center justify-center py-8 gap-2">
                <Camera className="text-text-muted group-hover:text-primary transition-colors" size={32} />
                <span className="text-sm font-medium text-text-muted group-hover:text-primary">
                  Tap to take photo or upload
                </span>
                <span className="text-xs text-text-muted">JPG, PNG, WebP accepted</span>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Location */}
        <div className="space-y-2">
          <span className="text-sm font-semibold text-text-main">Location <span className="text-red-500">*</span></span>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" size={18} />
              <Input
                placeholder="Village ward or landmark"
                className="pl-10"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                required
              />
            </div>
            <button
              type="button"
              onClick={handleGetLocation}
              disabled={isLocating}
              className="flex items-center gap-1 px-3 py-2 border border-primary text-primary text-xs font-bold rounded-md hover:bg-primary/5 transition-colors disabled:opacity-60 shrink-0"
            >
              {isLocating ? <Loader2 size={16} className="animate-spin" /> : <Navigation size={16} />}
              {isLocating ? "Locating..." : "GPS"}
            </button>
          </div>
          {locationError && <p className="text-xs text-red-500 mt-1">{locationError}</p>}
        </div>

        {error && (
          <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-md p-3">{error}</p>
        )}

        <Button
          type="submit"
          variant="primary"
          className="w-full py-4 text-md font-bold"
          isLoading={isSubmitting}
          disabled={!category || !description || !location || isUploading}
        >
          {isSubmitting ? "Submitting..." : "Submit Report"}
        </Button>
      </form>
    </div>
  );
}

export default function RaiseIssuePage() {
  return (
    <Suspense fallback={<div className="py-12 text-center text-text-muted">Loading form...</div>}>
      <RaiseIssueForm />
    </Suspense>
  );
}
