"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { createCourseSchema, type CreateCourseInput } from "@/lib/validations/academic.schema";
import type { Faculty, Department, AcademicLevel, Course, ActionResult } from "@/types";

interface CourseFormProps {
  universityId: string;
  faculties: Faculty[];
  allDepartments: Department[];
  levels: AcademicLevel[];
  course?: Course;
  onSubmit: (data: Record<string, unknown>) => Promise<ActionResult<unknown>>;
  isPending: boolean;
}

export function CourseForm({ universityId, faculties, allDepartments, levels, course, onSubmit, isPending }: CourseFormProps) {
  const [selectedFacultyId, setSelectedFacultyId] = useState(
    course ? (allDepartments.find((d) => d.id === course.department_id)?.faculty_id ?? "") : ""
  );

  const filteredDepts = allDepartments.filter((d) => d.faculty_id === selectedFacultyId);

  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm<CreateCourseInput>({
    resolver: zodResolver(createCourseSchema),
    defaultValues: {
      university_id: universityId,
      department_id: course?.department_id ?? "",
      academic_level_id: course?.academic_level_id ?? undefined,
      code: course?.code ?? "",
      name: course?.name ?? "",
      name_en: course?.name_en ?? "",
      description: course?.description ?? "",
      credit_hours: course?.credit_hours ?? 3,
    },
  });

  return (
    <form onSubmit={handleSubmit((d) => onSubmit(d as Record<string, unknown>))} className="space-y-3">
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label>الكلية</Label>
          <Select value={selectedFacultyId} onValueChange={(v) => { setSelectedFacultyId(v); setValue("department_id", ""); }}>
            <SelectTrigger><SelectValue placeholder="اختر الكلية" /></SelectTrigger>
            <SelectContent>
              {faculties.map((f) => <SelectItem key={f.id} value={f.id}>{f.name}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label>القسم</Label>
          <Select value={watch("department_id")} onValueChange={(v) => setValue("department_id", v)} disabled={!selectedFacultyId}>
            <SelectTrigger><SelectValue placeholder="اختر القسم" /></SelectTrigger>
            <SelectContent>
              {filteredDepts.map((d) => <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>)}
            </SelectContent>
          </Select>
          {errors.department_id && <p className="text-xs text-red-600">{errors.department_id.message}</p>}
        </div>
        <div className="space-y-1.5">
          <Label>رمز المقرر</Label>
          <Input dir="ltr" {...register("code")} placeholder="IT-401" />
          {errors.code && <p className="text-xs text-red-600">{errors.code.message}</p>}
        </div>
        <div className="space-y-1.5">
          <Label>عدد الساعات</Label>
          <Input type="number" min={1} max={6} {...register("credit_hours", { valueAsNumber: true })} />
          {errors.credit_hours && <p className="text-xs text-red-600">{errors.credit_hours.message}</p>}
        </div>
        <div className="col-span-2 space-y-1.5">
          <Label>اسم المقرر</Label>
          <Input {...register("name")} />
          {errors.name && <p className="text-xs text-red-600">{errors.name.message}</p>}
        </div>
        <div className="col-span-2 space-y-1.5">
          <Label>الاسم بالإنجليزية</Label>
          <Input dir="ltr" {...register("name_en")} />
        </div>
        <div className="col-span-2 space-y-1.5">
          <Label>المستوى الأكاديمي</Label>
          <Select value={watch("academic_level_id") ?? ""} onValueChange={(v) => setValue("academic_level_id", v)}>
            <SelectTrigger><SelectValue placeholder="اختر المستوى (اختياري)" /></SelectTrigger>
            <SelectContent>
              {levels.map((l) => <SelectItem key={l.id} value={l.id}>{l.name}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
      </div>
      <Button type="submit" isLoading={isPending} className="w-full">
        {course ? "حفظ التغييرات" : "إنشاء المقرر"}
      </Button>
    </form>
  );
}
