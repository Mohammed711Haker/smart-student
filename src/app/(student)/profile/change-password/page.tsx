"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import { toast } from "sonner";
import { PageHeader } from "@/components/student/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

/**
 * Password changes go directly through Clerk's client SDK
 * (user.updatePassword) rather than any server action of ours —
 * Clerk owns the credential store entirely; our database only ever
 * holds the linked clerk_user_id, never a password or hash.
 */
export default function ChangePasswordPage() {
  const router = useRouter();
  const { user } = useUser();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    setError(null);
    setIsSubmitting(true);

    try {
      await user.updatePassword({ currentPassword, newPassword, signOutOfOtherSessions: true });
      toast.success("تم تغيير كلمة المرور بنجاح");
      router.push("/profile");
    } catch (err) {
      const message =
        err && typeof err === "object" && "errors" in err
          ? // Clerk errors come back as { errors: [{ message }] }
            ((err as { errors?: Array<{ message?: string }> }).errors?.[0]?.message ??
              "تعذر تغيير كلمة المرور")
          : "تعذر تغيير كلمة المرور";
      setError(message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="flex flex-col min-h-screen">
      <PageHeader title="تغيير كلمة المرور" backHref="/profile" />
      <form onSubmit={handleSubmit} className="mx-3.5 mt-4 space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="currentPassword">كلمة المرور الحالية</Label>
          <Input
            id="currentPassword"
            type="password"
            required
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="newPassword">كلمة المرور الجديدة</Label>
          <Input
            id="newPassword"
            type="password"
            required
            minLength={8}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
          />
        </div>
        {error && <p className="text-xs text-red-600">{error}</p>}
        <Button type="submit" isLoading={isSubmitting} className="w-full">
          تحديث كلمة المرور
        </Button>
      </form>
    </div>
  );
}
