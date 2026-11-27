"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { createInstructorSchema, type CreateInstructorInput } from "@/lib/validations/academic.schema";
import type { Faculty, Department, Instructor, ActionResult } from "@/types";

const TITLES = ["أستاذ دكتور", "أستاذ مشارك", "أستاذ مساعد", "مدرس", "معيد"];

interface InstructorFormProps {
  universityId: string;
  faculties: Faculty[];
  allDepartments: Department[];
  instructor?: Instructor;
  onSubmit: (data: Record<string, unknown>) => Promise<ActionResult<unknown>>;
  isPending: boolean;
}

export function InstructorForm({ universityId, faculties, allDepartments, instructor, onSubmit, isPending }: InstructorFormProps) {
  const [selectedFacultyId, setSelectedFacultyId] = useState(instructor?.faculty_id ?? "");
  const filteredDepts = allDepartments.filter((d) => d.faculty_id === selectedFacultyId);

  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm<CreateInstructorInput>({
    resolver: zodResolver(createInstructorSchema),
    defaultValues: {
      university_id: universityId,
      faculty_id: instructor?.faculty_id ?? undefined,
      department_id: instructor?.department_id ?? undefined,
      employee_number: instructor?.employee_number ?? "",
      full_name: instructor?.full_name ?? "",
      full_name_en: instructor?.full_name_en ?? "",
      email: instructor?.email ?? "",
      phone: instructor?.phone ?? "",
      title: instructor?.title ?? "",
    },
  });

  return (
    <form onSubmit={handleSubmit((d) => onSubmit(d as Record<string, unknown>))} className="space-y-3">
      <div className="grid grid-cols-2 gap-3">
        <div className="col-span-2 space-y-1.5">
          <Label>الاسم الكامل</Label>
          <Input {...register("full_name")} />
          {errors.full_name && <p className="text-xs text-red-600">{errors.full_name.message}</p>}
        </div>
        <div className="col-span-2 space-y-1.5">
          <Label>البريد الإلكتروني</Label>
          <Input dir="ltr" type="email" {...register("email")} />
          {errors.email && <p className="text-xs text-red-600">{errors.email.message}</p>}
        </div>
        <div className="space-y-1.5">
          <Label>اللقب العلمي</Label>
          <Select value={watch("title") ?? ""} onValueChange={(v) => setValue("title", v)}>
            <SelectTrigger><SelectValue placeholder="اختر اللقب" /></SelectTrigger>
            <SelectContent>
              {TITLES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label>رقم الموظف</Label>
          <Input dir="ltr" {...register("employee_number")} placeholder="EMP-001" />
        </div>
        <div className="space-y-1.5">
          <Label>الكلية</Label>
          <Select value={selectedFacultyId} onValueChange={(v) => { setSelectedFacultyId(v); setValue("faculty_id", v); setValue("department_id", ""); }}>
            <SelectTrigger><SelectValue placeholder="اختر الكلية" /></SelectTrigger>
            <SelectContent>
              {faculties.map((f) => <SelectItem key={f.id} value={f.id}>{f.name}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label>القسم</Label>
          <Select value={watch("department_id") ?? ""} onValueChange={(v) => setValue("department_id", v)} disabled={!selectedFacultyId}>
            <SelectTrigger><SelectValue placeholder="اختر القسم" /></SelectTrigger>
            <SelectContent>
              {filteredDepts.map((d) => <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label>رقم الهاتف</Label>
          <Input dir="ltr" {...register("phone")} />
        </div>
      </div>
      <Button type="submit" isLoading={isPending} className="w-full">
        {instructor ? "حفظ التغييرات" : "إضافة المدرس"}
      </Button>
    </form>
  );
}
