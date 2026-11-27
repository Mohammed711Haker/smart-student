"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { createPaymentAction } from "@/features/payments/actions";

export function AddPaymentButton({ universityId }: { universityId: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [form, setForm] = useState({ student_id: "", description: "", amount: "", due_date: "", currency: "YER" });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const result = await createPaymentAction({
        university_id: universityId,
        student_id: form.student_id,
        description: form.description,
        amount: Number(form.amount),
        currency: form.currency,
        due_date: form.due_date || undefined,
        status: "pending",
      });
      if (result.success) {
        toast.success("تمت إضافة الدفعة بنجاح");
        setOpen(false);
        router.refresh();
      } else {
        toast.error(result.error);
      }
    });
  }

  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <Plus className="w-4 h-4" aria-hidden="true" /> إضافة دفعة
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>إضافة دفعة جديدة</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="space-y-1.5">
              <Label>UUID الطالب</Label>
              <Input dir="ltr" placeholder="xxxxxxxx-xxxx-..." value={form.student_id} onChange={(e) => setForm((p) => ({ ...p, student_id: e.target.value }))} required />
            </div>
            <div className="space-y-1.5">
              <Label>البيان</Label>
              <Input value={form.description} onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))} placeholder="رسوم الفصل الأول..." required />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>المبلغ</Label>
                <Input type="number" min={0} value={form.amount} onChange={(e) => setForm((p) => ({ ...p, amount: e.target.value }))} required />
              </div>
              <div className="space-y-1.5">
                <Label>العملة</Label>
                <Select defaultValue="YER" onValueChange={(v) => setForm((p) => ({ ...p, currency: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="YER">ريال يمني</SelectItem>
                    <SelectItem value="USD">دولار أمريكي</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>تاريخ الاستحقاق (اختياري)</Label>
              <Input type="date" dir="ltr" value={form.due_date} onChange={(e) => setForm((p) => ({ ...p, due_date: e.target.value }))} />
            </div>
            <Button type="submit" isLoading={isPending} className="w-full">حفظ الدفعة</Button>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
