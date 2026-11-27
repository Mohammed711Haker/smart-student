"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { createDepartmentSchema, type CreateDepartmentInput } from "@/lib/validations/academic.schema";
import type { Faculty, Department } from "@/types";
import type { ActionResult } from "@/types";

interface DepartmentFormProps {
  faculties: Faculty[];
  department?: Department;
  onSubmit: (data: Record<string, unknown>) => Promise<ActionResult<unknown>>;
  isPending: boolean;
}

export function DepartmentForm({ faculties, department, onSubmit, isPending }: DepartmentFormProps) {
  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm<CreateDepartmentInput>({
    resolver: zodResolver(createDepartmentSchema),
    defaultValues: {
      faculty_id: department?.faculty_id ?? "",
      name: department?.name ?? "",
      name_en: department?.name_en ?? "",
      code: department?.code ?? "",
      head_name: department?.head_name ?? "",
    },
  });

  return (
    <form onSubmit={handleSubmit((d) => onSubmit(d as Record<string, unknown>))} className="space-y-4">
      <div className="space-y-1.5">
        <Label>الكلية</Label>
        <Select value={watch("faculty_id")} onValueChange={(v) => setValue("faculty_id", v)}>
          <SelectTrigger><SelectValue placeholder="اختر الكلية" /></SelectTrigger>
          <SelectContent>
            {faculties.map((f) => <SelectItem key={f.id} value={f.id}>{f.name}</SelectItem>)}
          </SelectContent>
        </Select>
        {errors.faculty_id && <p className="text-xs text-red-600">{errors.faculty_id.message}</p>}
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="col-span-2 space-y-1.5">
          <Label>اسم القسم</Label>
          <Input {...register("name")} />
          {errors.name && <p className="text-xs text-red-600">{errors.name.message}</p>}
        </div>
        <div className="space-y-1.5">
          <Label>الاسم بالإنجليزية</Label>
          <Input dir="ltr" {...register("name_en")} />
        </div>
        <div className="space-y-1.5">
          <Label>الرمز</Label>
          <Input dir="ltr" {...register("code")} placeholder="IT" />
          {errors.code && <p className="text-xs text-red-600">{errors.code.message}</p>}
        </div>
        <div className="col-span-2 space-y-1.5">
          <Label>رئيس القسم (اختياري)</Label>
          <Input {...register("head_name")} />
        </div>
      </div>
      <Button type="submit" isLoading={isPending} className="w-full">
        {department ? "حفظ التغييرات" : "إنشاء القسم"}
      </Button>
    </form>
  );
}
