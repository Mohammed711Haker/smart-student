"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { createStudent, updateStudent } from "@/features/students/actions";
import {
  createStudentSchema,
  type CreateStudentInput,
} from "@/lib/validations/student.schema";
import type { Faculty, Department, AcademicLevel, Student } from "@/types";

interface StudentFormProps {
  universityId: string;
  faculties: Faculty[];
  departmentsByFaculty: Record<string, Department[]>;
  academicLevels: AcademicLevel[];
  student?: Student;
}

const STATUS_OPTIONS = [
  { value: "active", label: "نشط" },
  { value: "suspended", label: "موقوف" },
  { value: "graduated", label: "متخرج" },
  { value: "withdrawn", label: "منسحب" },
  { value: "on_leave", label: "إجازة" },
] as const;

export function StudentForm({
  universityId,
  faculties,
  departmentsByFaculty,
  academicLevels,
  student,
}: StudentFormProps) {
  const router = useRouter();
  const isEditing = !!student;
  const [isPending, startTransition] = useTransition();
  const [selectedFacultyId, setSelectedFacultyId] = useState(student?.faculty_id ?? "");

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<CreateStudentInput>({
    resolver: zodResolver(createStudentSchema),
    defaultValues: {
      university_id: universityId,
      faculty_id: student?.faculty_id ?? "",
      department_id: student?.department_id ?? "",
      academic_level_id: student?.academic_level_id ?? "",
      student_number: student?.student_number ?? "",
      full_name: student?.full_name ?? "",
      full_name_en: student?.full_name_en ?? "",
      email: student?.email ?? "",
      phone: student?.phone ?? "",
      national_id: student?.national_id ?? "",
      enrollment_year: student?.enrollment_year ?? new Date().getFullYear(),
      status: student?.status ?? "active",
    },
  });

  const availableDepartments = departmentsByFaculty[selectedFacultyId] ?? [];

  function onSubmit(values: CreateStudentInput) {
    startTransition(async () => {
      const result = isEditing
        ? await updateStudent({ id: student!.id, ...values })
        : await createStudent(values);

      if (!result.success) {
        toast.error(result.error);
        return;
      }

      toast.success(isEditing ? "تم تحديث بيانات الطالب" : "تم إنشاء الطالب بنجاح");
      router.push("/admin/students");
      router.refresh();
    });
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5 max-w-2xl">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Field label="الاسم الكامل" error={errors.full_name?.message}>
          <Input {...register("full_name")} />
        </Field>
        <Field label="الاسم بالإنجليزية (اختياري)" error={errors.full_name_en?.message}>
          <Input dir="ltr" {...register("full_name_en")} />
        </Field>
        <Field label="رقم القيد" error={errors.student_number?.message}>
          <Input dir="ltr" {...register("student_number")} />
        </Field>
        <Field label="البريد الإلكتروني" error={errors.email?.message}>
          <Input dir="ltr" type="email" {...register("email")} />
        </Field>
        <Field label="رقم الهاتف (اختياري)" error={errors.phone?.message}>
          <Input dir="ltr" placeholder="7XXXXXXXX" {...register("phone")} />
        </Field>
        <Field label="سنة الالتحاق" error={errors.enrollment_year?.message}>
          <Input
            type="number"
            {...register("enrollment_year", { valueAsNumber: true })}
          />
        </Field>

        <Field label="الكلية" error={errors.faculty_id?.message}>
          <Select
            value={watch("faculty_id")}
            onValueChange={(v) => {
              setValue("faculty_id", v);
              setValue("department_id", "");
              setSelectedFacultyId(v);
            }}
          >
            <SelectTrigger>
              <SelectValue placeholder="اختر الكلية" />
            </SelectTrigger>
            <SelectContent>
              {faculties.map((f) => (
                <SelectItem key={f.id} value={f.id}>
                  {f.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>

        <Field label="القسم" error={errors.department_id?.message}>
          <Select
            value={watch("department_id")}
            onValueChange={(v) => setValue("department_id", v)}
            disabled={!selectedFacultyId}
          >
            <SelectTrigger>
              <SelectValue placeholder="اختر القسم" />
            </SelectTrigger>
            <SelectContent>
              {availableDepartments.map((d) => (
                <SelectItem key={d.id} value={d.id}>
                  {d.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>

        <Field label="المستوى الأكاديمي" error={errors.academic_level_id?.message}>
          <Select
            value={watch("academic_level_id")}
            onValueChange={(v) => setValue("academic_level_id", v)}
          >
            <SelectTrigger>
              <SelectValue placeholder="اختر المستوى" />
            </SelectTrigger>
            <SelectContent>
              {academicLevels.map((l) => (
                <SelectItem key={l.id} value={l.id}>
                  {l.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>

        <Field label="الحالة" error={errors.status?.message}>
          <Select value={watch("status")} onValueChange={(v) => setValue("status", v as CreateStudentInput["status"])}>
            <SelectTrigger>
              <SelectValue placeholder="اختر الحالة" />
            </SelectTrigger>
            <SelectContent>
              {STATUS_OPTIONS.map((s) => (
                <SelectItem key={s.value} value={s.value}>
                  {s.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
      </div>

      <div className="flex items-center gap-2.5 pt-2">
        <Button type="submit" isLoading={isPending}>
          {isEditing ? "حفظ التغييرات" : "إنشاء الطالب"}
        </Button>
        <Button type="button" variant="outline" onClick={() => router.push("/admin/students")}>
          إلغاء
        </Button>
      </div>
    </form>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      {children}
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}
