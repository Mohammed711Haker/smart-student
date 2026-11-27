"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import type { ExamType } from "@/types/database.types";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { createExam } from "@/features/exams/actions";

const EXAM_TYPES = [
  { value: "final", label: "نهائي" },
  { value: "midterm", label: "نصفي" },
  { value: "quiz", label: "اختبار قصير" },
  { value: "practical", label: "عملي" },
];

interface Course { id: string; name: string; code: string; }

interface ExamActionsBarProps {
  universityId: string;
  semesterId: string;
  courses?: Course[];
}

export function ExamActionsBar({ universityId, semesterId, courses = [] }: ExamActionsBarProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [form, setForm] = useState({
    course_id: "",
    exam_type: "final",
    exam_date: "",
    start_time: "",
    end_time: "",
    max_score: 100,
  });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.course_id) { toast.error("اختر المقرر أولاً"); return; }
    startTransition(async () => {
      const result = await createExam({
        university_id: universityId,
        semester_id: semesterId,
        ...form,
        exam_type: form.exam_type as ExamType,
        max_score: Number(form.max_score),
      });
      if (result.success) {
        toast.success("تمت إضافة الاختبار");
        setOpen(false);
        setForm({ course_id: "", exam_type: "final", exam_date: "", start_time: "", end_time: "", max_score: 100 });
        router.refresh();
      } else {
        toast.error(result.error);
      }
    });
  }

  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <Plus className="w-4 h-4" aria-hidden="true" /> إضافة اختبار
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>إضافة اختبار جديد</DialogTitle></DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="space-y-1.5">
              <Label>المقرر</Label>
              {courses.length > 0 ? (
                <Select value={form.course_id} onValueChange={(v) => setForm((p) => ({ ...p, course_id: v }))}>
                  <SelectTrigger><SelectValue placeholder="اختر المقرر" /></SelectTrigger>
                  <SelectContent>
                    {courses.map((c) => (
                      <SelectItem key={c.id} value={c.id}>{c.code} — {c.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              ) : (
                <Input
                  dir="ltr"
                  placeholder="UUID المقرر (أضف مقررات أولاً)"
                  value={form.course_id}
                  onChange={(e) => setForm((p) => ({ ...p, course_id: e.target.value }))}
                />
              )}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>نوع الاختبار</Label>
                <Select defaultValue="final" onValueChange={(v) => setForm((p) => ({ ...p, exam_type: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {EXAM_TYPES.map((t) => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>الدرجة القصوى</Label>
                <Input
                  type="number"
                  value={form.max_score}
                  onChange={(e) => setForm((p) => ({ ...p, max_score: Number(e.target.value) }))}
                />
              </div>
              <div className="space-y-1.5">
                <Label>تاريخ الاختبار</Label>
                <Input type="date" dir="ltr" value={form.exam_date} onChange={(e) => setForm((p) => ({ ...p, exam_date: e.target.value }))} required />
              </div>
              <div className="space-y-1.5">
                <Label>وقت البدء</Label>
                <Input type="time" dir="ltr" value={form.start_time} onChange={(e) => setForm((p) => ({ ...p, start_time: e.target.value }))} required />
              </div>
              <div className="col-span-2 space-y-1.5">
                <Label>وقت الانتهاء</Label>
                <Input type="time" dir="ltr" value={form.end_time} onChange={(e) => setForm((p) => ({ ...p, end_time: e.target.value }))} required />
              </div>
            </div>
            <Button type="submit" isLoading={isPending} className="w-full">إضافة الاختبار</Button>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
