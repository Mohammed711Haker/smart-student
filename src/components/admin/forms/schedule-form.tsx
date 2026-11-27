"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { createSchedule, type UpsertScheduleInput } from "@/features/schedule/actions";
import type { Semester, Faculty, Department, AcademicLevel, Instructor, Classroom } from "@/types";

const DAYS = [
  { value: "sunday", label: "الأحد" }, { value: "monday", label: "الاثنين" },
  { value: "tuesday", label: "الثلاثاء" }, { value: "wednesday", label: "الأربعاء" },
  { value: "thursday", label: "الخميس" },
];

const SESSION_TYPES = [
  { value: "lecture", label: "محاضرة" },
  { value: "lab", label: "معمل" },
  { value: "tutorial", label: "تمرين" },
];

interface ScheduleFormProps {
  universityId: string;
  semesters: Semester[];
  faculties: Faculty[];
  allDepartments: Department[];
  levels: AcademicLevel[];
  courses: { id: string; name: string; code: string; department_id: string }[];
  instructors: Instructor[];
  classrooms: Classroom[];
}

export function ScheduleForm({ universityId, semesters, faculties, allDepartments, levels, courses, instructors, classrooms }: ScheduleFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [form, setForm] = useState<Partial<UpsertScheduleInput>>({ university_id: universityId, session_type: "lecture" });
  const [selectedFacultyId, setSelectedFacultyId] = useState("");

  const filteredDepts = allDepartments.filter((d) => d.faculty_id === selectedFacultyId);
  const filteredCourses = form.department_id ? courses.filter((c) => c.department_id === form.department_id) : [];

  function set(key: keyof UpsertScheduleInput, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const result = await createSchedule(form as UpsertScheduleInput);
      if (result.success) { toast.success("تمت إضافة الجلسة بنجاح"); router.push("/admin/schedules"); router.refresh(); }
      else toast.error(result.error);
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div className="col-span-2 space-y-1.5">
          <Label>الفصل الدراسي</Label>
          <Select onValueChange={(v) => set("semester_id", v)}>
            <SelectTrigger><SelectValue placeholder="اختر الفصل" /></SelectTrigger>
            <SelectContent>{semesters.map((s) => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label>الكلية</Label>
          <Select onValueChange={(v) => { setSelectedFacultyId(v); setForm((p) => ({ ...p, department_id: undefined, course_id: undefined })); }}>
            <SelectTrigger><SelectValue placeholder="اختر الكلية" /></SelectTrigger>
            <SelectContent>{faculties.map((f) => <SelectItem key={f.id} value={f.id}>{f.name}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label>القسم</Label>
          <Select disabled={!selectedFacultyId} onValueChange={(v) => set("department_id", v)}>
            <SelectTrigger><SelectValue placeholder="اختر القسم" /></SelectTrigger>
            <SelectContent>{filteredDepts.map((d) => <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label>المستوى الأكاديمي</Label>
          <Select onValueChange={(v) => set("academic_level_id", v)}>
            <SelectTrigger><SelectValue placeholder="اختر المستوى" /></SelectTrigger>
            <SelectContent>{levels.map((l) => <SelectItem key={l.id} value={l.id}>{l.name}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label>المقرر</Label>
          <Select disabled={!form.department_id} onValueChange={(v) => set("course_id", v)}>
            <SelectTrigger><SelectValue placeholder="اختر المقرر" /></SelectTrigger>
            <SelectContent>{filteredCourses.map((c) => <SelectItem key={c.id} value={c.id}>{c.code} — {c.name}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label>المدرس</Label>
          <Select onValueChange={(v) => set("instructor_id", v)}>
            <SelectTrigger><SelectValue placeholder="اختر المدرس (اختياري)" /></SelectTrigger>
            <SelectContent>{instructors.map((i) => <SelectItem key={i.id} value={i.id}>{i.full_name}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label>القاعة</Label>
          <Select onValueChange={(v) => set("classroom_id", v)}>
            <SelectTrigger><SelectValue placeholder="اختر القاعة (اختياري)" /></SelectTrigger>
            <SelectContent>{classrooms.map((c) => <SelectItem key={c.id} value={c.id}>{c.building}-{c.room_number}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label>اليوم</Label>
          <Select onValueChange={(v) => set("day_of_week", v)}>
            <SelectTrigger><SelectValue placeholder="اختر اليوم" /></SelectTrigger>
            <SelectContent>{DAYS.map((d) => <SelectItem key={d.value} value={d.value}>{d.label}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label>نوع الجلسة</Label>
          <Select defaultValue="lecture" onValueChange={(v) => set("session_type", v)}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>{SESSION_TYPES.map((t) => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label>وقت البدء</Label>
          <Input type="time" dir="ltr" onChange={(e) => set("start_time", e.target.value)} />
        </div>
        <div className="space-y-1.5">
          <Label>وقت الانتهاء</Label>
          <Input type="time" dir="ltr" onChange={(e) => set("end_time", e.target.value)} />
        </div>
      </div>
      <div className="flex gap-2 pt-2">
        <Button type="submit" isLoading={isPending}>إضافة الجلسة</Button>
        <Button type="button" variant="outline" onClick={() => router.back()}>إلغاء</Button>
      </div>
    </form>
  );
}
