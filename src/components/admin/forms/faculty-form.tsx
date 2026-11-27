"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createFacultySchema, type CreateFacultyInput } from "@/lib/validations/academic.schema";
import type { Faculty } from "@/types";
import type { ActionResult } from "@/types";

interface FacultyFormProps {
  universityId: string;
  faculty?: Faculty;
  onSubmit: (data: Record<string, unknown>) => Promise<ActionResult<unknown>>;
  isPending: boolean;
}

export function FacultyForm({ universityId, faculty, onSubmit, isPending }: FacultyFormProps) {
  const { register, handleSubmit, formState: { errors } } = useForm<CreateFacultyInput>({
    resolver: zodResolver(createFacultySchema),
    defaultValues: {
      university_id: universityId,
      name: faculty?.name ?? "",
      name_en: faculty?.name_en ?? "",
      code: faculty?.code ?? "",
      dean_name: faculty?.dean_name ?? "",
    },
  });

  return (
    <form onSubmit={handleSubmit((d) => onSubmit(d as Record<string, unknown>))} className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div className="col-span-2 space-y-1.5">
          <Label>اسم الكلية</Label>
          <Input {...register("name")} />
          {errors.name && <p className="text-xs text-red-600">{errors.name.message}</p>}
        </div>
        <div className="space-y-1.5">
          <Label>الاسم بالإنجليزية</Label>
          <Input dir="ltr" {...register("name_en")} />
        </div>
        <div className="space-y-1.5">
          <Label>الرمز</Label>
          <Input dir="ltr" {...register("code")} placeholder="CS" />
          {errors.code && <p className="text-xs text-red-600">{errors.code.message}</p>}
        </div>
        <div className="col-span-2 space-y-1.5">
          <Label>اسم العميد (اختياري)</Label>
          <Input {...register("dean_name")} />
        </div>
      </div>
      <Button type="submit" isLoading={isPending} className="w-full">
        {faculty ? "حفظ التغييرات" : "إنشاء الكلية"}
      </Button>
    </form>
  );
}
