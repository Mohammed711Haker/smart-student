"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Plus, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { createSemester, setCurrentSemester } from "@/features/settings/actions";
import { formatDateAr } from "@/lib/utils/format";
import type { Semester } from "@/types";
import type { SemesterTerm } from "@/types/database.types";

interface SemesterManagerProps {
  universityId: string;
  semesters: Semester[];
}

const TERM_LABELS: Record<string, string> = {
  first: "الفصل الأول", second: "الفصل الثاني", summer: "الفصل الصيفي",
};

export function SemesterManager({ universityId, semesters }: SemesterManagerProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [form, setForm] = useState({ name: "", term: "first", academic_year: "", start_date: "", end_date: "", is_current: false });

  function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const result = await createSemester({ university_id: universityId, ...form, term: form.term as SemesterTerm, is_current: form.is_current });
      if (result.success) { toast.success("تم إنشاء الفصل الدراسي"); setOpen(false); router.refresh(); }
      else toast.error(result.error);
    });
  }

  function handleSetCurrent(semesterId: string) {
    startTransition(async () => {
      const result = await setCurrentSemester(semesterId, universityId);
      if (result.success) { toast.success("تم تعيين الفصل الحالي"); router.refresh(); }
      else toast.error(result.error);
    });
  }

  return (
    <div className="space-y-3">
      <div className="flex justify-end">
        <Button size="sm" onClick={() => setOpen(true)}><Plus className="w-4 h-4" /> إضافة فصل</Button>
      </div>

      <div className="space-y-2">
        {semesters.length === 0 && (
          <Card className="p-4 text-center text-sm text-gray-400">لا توجد فصول دراسية بعد</Card>
        )}
        {semesters.map((s) => (
          <Card key={s.id} className={`p-4 flex items-center justify-between gap-3 ${s.is_current ? "border-green-400 bg-green-50/40" : ""}`}>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-gray-800">{s.name}</span>
                {s.is_current && <span className="text-[10px] bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-bold">الحالي</span>}
              </div>
              <div className="text-xs text-gray-400 mt-0.5">
                {TERM_LABELS[s.term]} • {formatDateAr(s.start_date)} — {formatDateAr(s.end_date)}
              </div>
            </div>
            {!s.is_current && (
              <Button size="sm" variant="outline" onClick={() => handleSetCurrent(s.id)} isLoading={isPending}>
                <CheckCircle className="w-4 h-4" /> تعيين كحالي
              </Button>
            )}
          </Card>
        ))}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>إضافة فصل دراسي</DialogTitle></DialogHeader>
          <form onSubmit={handleCreate} className="space-y-3">
            <div className="space-y-1.5">
              <Label>اسم الفصل</Label>
              <Input value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} placeholder="الفصل الأول 2025/2026" required />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>الفصل</Label>
                <Select defaultValue="first" onValueChange={(v) => setForm((p) => ({ ...p, term: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="first">الأول</SelectItem>
                    <SelectItem value="second">الثاني</SelectItem>
                    <SelectItem value="summer">الصيفي</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>العام الأكاديمي</Label>
                <Input dir="ltr" placeholder="2025-2026" value={form.academic_year} onChange={(e) => setForm((p) => ({ ...p, academic_year: e.target.value }))} required />
              </div>
              <div className="space-y-1.5">
                <Label>تاريخ البدء</Label>
                <Input type="date" dir="ltr" value={form.start_date} onChange={(e) => setForm((p) => ({ ...p, start_date: e.target.value }))} required />
              </div>
              <div className="space-y-1.5">
                <Label>تاريخ الانتهاء</Label>
                <Input type="date" dir="ltr" value={form.end_date} onChange={(e) => setForm((p) => ({ ...p, end_date: e.target.value }))} required />
              </div>
            </div>
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input type="checkbox" checked={form.is_current} onChange={(e) => setForm((p) => ({ ...p, is_current: e.target.checked }))} className="rounded w-4 h-4" />
              تعيين كفصل حالي
            </label>
            <Button type="submit" isLoading={isPending} className="w-full">إنشاء الفصل</Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
