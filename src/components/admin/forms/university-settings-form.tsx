"use client";

import { useTransition } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { updateUniversity } from "@/features/settings/actions";
import type { University } from "@/types";

export function UniversitySettingsForm({ university }: { university: University }) {
  const [isPending, startTransition] = useTransition();
  const { register, handleSubmit } = useForm({
    defaultValues: {
      id: university.id,
      name: university.name,
      name_en: university.name_en ?? "",
      email: university.email ?? "",
      phone: university.phone ?? "",
      address: university.address ?? "",
      website: university.website ?? "",
    },
  });

  function onSubmit(values: Record<string, string>) {
    startTransition(async () => {
      const result = await updateUniversity(values as Parameters<typeof updateUniversity>[0]);
      if (result.success) toast.success("تم حفظ بيانات الجامعة بنجاح");
      else toast.error(result.error);
    });
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="col-span-2 space-y-1.5">
          <Label>اسم الجامعة</Label>
          <Input {...register("name")} />
        </div>
        <div className="col-span-2 space-y-1.5">
          <Label>الاسم بالإنجليزية</Label>
          <Input dir="ltr" {...register("name_en")} />
        </div>
        <div className="space-y-1.5">
          <Label>البريد الإلكتروني</Label>
          <Input dir="ltr" type="email" {...register("email")} />
        </div>
        <div className="space-y-1.5">
          <Label>الهاتف</Label>
          <Input dir="ltr" {...register("phone")} />
        </div>
        <div className="col-span-2 space-y-1.5">
          <Label>العنوان</Label>
          <Input {...register("address")} />
        </div>
        <div className="col-span-2 space-y-1.5">
          <Label>الموقع الإلكتروني</Label>
          <Input dir="ltr" {...register("website")} placeholder="https://..." />
        </div>
      </div>
      <Button type="submit" isLoading={isPending}>حفظ التغييرات</Button>
    </form>
  );
}
