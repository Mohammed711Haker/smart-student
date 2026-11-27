"use client";

import { useState, useRef, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Camera, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useSupabaseClient } from "@/lib/supabase/client";
import { updateOwnProfile } from "@/features/students/actions";

interface ProfileImageUploadProps {
  studentId: string;
  currentImageUrl?: string | null;
  studentName: string;
}

/**
 * Uploads the selected image to the 'profile-images' Supabase Storage
 * bucket under {studentId}/avatar.{ext}, then updates the student
 * record with the public URL via the updateOwnProfile server action.
 *
 * The bucket's RLS policy (009_storage_buckets.sql) already enforces
 * that a student can only upload inside their own folder.
 */
export function ProfileImageUpload({ studentId, currentImageUrl, studentName }: ProfileImageUploadProps) {
  const router = useRouter();
  const supabase = useSupabaseClient();
  const fileRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(currentImageUrl ?? null);
  const [isUploading, setIsUploading] = useState(false);
  const [isPending, startTransition] = useTransition();

  const initial = studentName.trim().charAt(0);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      toast.error("صيغة الملف غير مدعومة. استخدم JPG أو PNG أو WebP");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("حجم الصورة يجب أن يكون أقل من 5 ميغابايت");
      return;
    }

    // Show preview immediately
    const objectUrl = URL.createObjectURL(file);
    setPreview(objectUrl);
    setIsUploading(true);

    try {
      const ext = file.name.split(".").pop() ?? "jpg";
      const path = `${studentId}/avatar.${ext}`;

      // Upload to Supabase Storage
      const { error: uploadError } = await supabase.storage
        .from("profile-images")
        .upload(path, file, { upsert: true, cacheControl: "3600" });

      if (uploadError) throw new Error(uploadError.message);

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from("profile-images")
        .getPublicUrl(path);

      // Update student record via server action
      startTransition(async () => {
        const result = await updateOwnProfile({ profile_image_url: publicUrl });
        if (result.success) {
          toast.success("تم تحديث الصورة الشخصية بنجاح");
          router.refresh();
        } else {
          toast.error(result.error);
          setPreview(currentImageUrl ?? null);
        }
      });
    } catch (err) {
      toast.error("فشل رفع الصورة: " + (err instanceof Error ? err.message : "خطأ غير معروف"));
      setPreview(currentImageUrl ?? null);
    } finally {
      setIsUploading(false);
      URL.revokeObjectURL(objectUrl);
    }
  }

  const loading = isUploading || isPending;

  return (
    <div className="relative inline-block">
      <div
        className="w-20 h-20 rounded-full border-[3px] border-white/40 bg-gold flex items-center justify-center text-2xl font-bold text-green-900 overflow-hidden cursor-pointer"
        onClick={() => !loading && fileRef.current?.click()}
        role="button"
        tabIndex={0}
        aria-label="تغيير الصورة الشخصية"
        onKeyDown={(e) => e.key === "Enter" && fileRef.current?.click()}
      >
        {preview ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={preview} alt={studentName} className="w-full h-full object-cover" />
        ) : (
          initial
        )}

        {loading && (
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center rounded-full">
            <Loader2 className="w-6 h-6 text-white animate-spin" />
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={() => !loading && fileRef.current?.click()}
        disabled={loading}
        className="absolute bottom-0 left-0 w-7 h-7 bg-green-600 rounded-full border-2 border-white flex items-center justify-center shadow-md"
        aria-label="رفع صورة جديدة"
      >
        <Camera className="w-3.5 h-3.5 text-white" aria-hidden="true" />
      </button>

      <input
        ref={fileRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={handleFileChange}
        disabled={loading}
      />
    </div>
  );
}
