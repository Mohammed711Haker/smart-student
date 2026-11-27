"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { deleteSchedule } from "@/features/schedule/actions";

export function ScheduleActions({ scheduleId }: { scheduleId: string }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function handleDelete() {
    if (!confirm("هل تريد حذف هذه الجلسة؟")) return;
    startTransition(async () => {
      const result = await deleteSchedule(scheduleId);
      if (result.success) { toast.success("تم حذف الجلسة"); router.refresh(); }
      else toast.error(result.error);
    });
  }

  return (
    <Button variant="ghost" size="icon" onClick={handleDelete} isLoading={isPending} aria-label="حذف الجلسة">
      <Trash2 className="w-4 h-4 text-red-600" aria-hidden="true" />
    </Button>
  );
}
