"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card } from "@/components/ui/card";
import { sendNotificationAction } from "@/features/notifications/actions";
import { sendNotificationSchema, type SendNotificationInput } from "@/lib/validations/notification.schema";
import type { Faculty, Department, AcademicLevel } from "@/types";

interface SendNotificationPanelProps {
  universityId: string;
  faculties: Faculty[];
  departments: Department[];
  academicLevels: AcademicLevel[];
}

const AUDIENCE_OPTIONS = [
  { value: "all", label: "جميع الطلاب" },
  { value: "faculty", label: "كلية محددة" },
  { value: "department", label: "قسم محدد" },
  { value: "level", label: "مستوى أكاديمي محدد" },
  { value: "student", label: "طالب محدد (UUID)" },
] as const;

export function SendNotificationPanel({ universityId, faculties, departments, academicLevels }: SendNotificationPanelProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [audience, setAudience] = useState<SendNotificationInput["audience"]>("all");

  const { register, handleSubmit, setValue, reset, formState: { errors } } = useForm<SendNotificationInput>({
    resolver: zodResolver(sendNotificationSchema),
    defaultValues: { audience: "all" },
  });

  function onSubmit(values: SendNotificationInput) {
    startTransition(async () => {
      const result = await sendNotificationAction(values, universityId);
      if (result.success) {
        toast.success("تم إرسال الإشعار بنجاح");
        reset({ audience: "all" });
        setAudience("all");
        router.refresh();
      } else {
        toast.error(result.error);
      }
    });
  }

  return (
    <Card className="p-4">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="space-y-1.5">
          <Label>الجمهور المستهدف</Label>
          <Select
            value={audience}
            onValueChange={(v) => {
              const val = v as SendNotificationInput["audience"];
              setAudience(val);
              setValue("audience", val);
              setValue("faculty_id", undefined);
              setValue("department_id", undefined);
              setValue("academic_level_id", undefined);
              setValue("student_id", undefined);
            }}
          >
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {AUDIENCE_OPTIONS.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>

        {audience === "faculty" && (
          <div className="space-y-1.5">
            <Label>الكلية</Label>
            <Select onValueChange={(v) => setValue("faculty_id", v)}>
              <SelectTrigger><SelectValue placeholder="اختر الكلية" /></SelectTrigger>
              <SelectContent>{faculties.map((f) => <SelectItem key={f.id} value={f.id}>{f.name}</SelectItem>)}</SelectContent>
            </Select>
          </div>
        )}

        {audience === "department" && (
          <div className="space-y-1.5">
            <Label>القسم</Label>
            <Select onValueChange={(v) => setValue("department_id", v)}>
              <SelectTrigger><SelectValue placeholder="اختر القسم" /></SelectTrigger>
              <SelectContent>{departments.map((d) => <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>)}</SelectContent>
            </Select>
          </div>
        )}

        {audience === "level" && (
          <div className="space-y-1.5">
            <Label>المستوى الأكاديمي</Label>
            <Select onValueChange={(v) => setValue("academic_level_id", v)}>
              <SelectTrigger><SelectValue placeholder="اختر المستوى" /></SelectTrigger>
              <SelectContent>{academicLevels.map((l) => <SelectItem key={l.id} value={l.id}>{l.name}</SelectItem>)}</SelectContent>
            </Select>
          </div>
        )}

        {audience === "student" && (
          <div className="space-y-1.5">
            <Label>UUID الطالب</Label>
            <Input dir="ltr" placeholder="xxxxxxxx-xxxx-..." {...register("student_id")} />
          </div>
        )}

        <div className="space-y-1.5">
          <Label>العنوان</Label>
          <Input {...register("title")} placeholder="عنوان الإشعار..." />
          {errors.title && <p className="text-xs text-red-600">{errors.title.message}</p>}
        </div>

        <div className="space-y-1.5">
          <Label>نص الإشعار</Label>
          <textarea
            {...register("body")}
            rows={4}
            placeholder="اكتب نص الإشعار هنا..."
            className="w-full rounded-2xl border border-gray-200 p-3 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-green-500"
          />
          {errors.body && <p className="text-xs text-red-600">{errors.body.message}</p>}
        </div>

        <Button type="submit" isLoading={isPending} className="w-full">
          <Send className="w-4 h-4" aria-hidden="true" />
          إرسال الإشعار
        </Button>
      </form>
    </Card>
  );
}
