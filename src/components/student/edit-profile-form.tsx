"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { updateOwnProfile } from "@/features/students/actions";

interface EditProfileFormProps {
  initialPhone: string;
  initialAddress: string;
}

/**
 * Only exposes the fields a student is actually allowed to change —
 * matches updateOwnProfileSchema exactly (phone, address; photo is
 * handled separately via the upload widget). Anything beyond this
 * (name, GPA, department...) is staff/admin-only by design.
 */
export function EditProfileForm({ initialPhone, initialAddress }: EditProfileFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [phone, setPhone] = useState(initialPhone);
  const [address, setAddress] = useState(initialAddress);
  const [errors, setErrors] = useState<Record<string, string[]>>({});

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrors({});

    startTransition(async () => {
      const result = await updateOwnProfile({ phone, address });
      if (!result.success) {
        setErrors(result.fieldErrors ?? {});
        toast.error(result.error);
        return;
      }
      toast.success("تم تحديث الملف الشخصي بنجاح");
      router.push("/profile");
      router.refresh();
    });
  }

  return (
    <form onSubmit={handleSubmit} className="mx-3.5 mt-4 space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="phone">رقم الهاتف</Label>
        <Input
          id="phone"
          dir="ltr"
          placeholder="7XXXXXXXX"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />
        {errors.phone && <p className="text-xs text-red-600">{errors.phone[0]}</p>}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="address">العنوان</Label>
        <Input id="address" value={address} onChange={(e) => setAddress(e.target.value)} />
        {errors.address && <p className="text-xs text-red-600">{errors.address[0]}</p>}
      </div>

      <Button type="submit" isLoading={isPending} className="w-full">
        حفظ التغييرات
      </Button>
    </form>
  );
}
