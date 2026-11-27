"use client";

import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { Activity, ActionResult } from "@/types";

const schema = z.object({
  university_id: z.string().uuid(),
  title: z.string().min(3, "العنوان مطلوب"),
  description: z.string().optional(),
  category: z.enum(["event", "workshop", "competition", "seminar"]),
  location: z.string().optional(),
  start_date: z.string(),
  end_date: z.string().optional(),
  start_time: z.string().optional(),
  is_published: z.boolean().default(true),
});

type FormData = z.infer<typeof schema>;

interface Props {
  universityId: string;
  activity?: Activity;
  onSubmit: (data: Record<string, unknown>) => Promise<ActionResult<unknown>>;
  isPending: boolean;
}

const CATEGORIES = [
  { value: "event", label: "فعالية" }, { value: "workshop", label: "ورشة عمل" },
  { value: "competition", label: "مسابقة" }, { value: "seminar", label: "ندوة" },
];

export function ActivityForm({ universityId, activity, onSubmit, isPending }: Props) {
  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      university_id: universityId,
      title: activity?.title ?? "",
      description: activity?.description ?? "",
      category: activity?.category ?? "event",
      location: activity?.location ?? "",
      start_date: activity?.start_date ?? "",
      end_date: activity?.end_date ?? "",
      start_time: activity?.start_time ?? "",
      is_published: activity?.is_published ?? true,
    },
  });

  return (
    <form onSubmit={handleSubmit((d) => onSubmit(d as Record<string, unknown>))} className="space-y-3">
      <div className="space-y-1.5">
        <Label>العنوان</Label>
        <Input {...register("title")} />
        {errors.title && <p className="text-xs text-red-600">{errors.title.message}</p>}
      </div>
      <div className="space-y-1.5">
        <Label>الوصف (اختياري)</Label>
        <textarea
          {...register("description")}
          rows={3}
          className="w-full rounded-2xl border border-gray-200 p-3 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-green-500"
        />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label>النوع</Label>
          <Select value={watch("category")} onValueChange={(v) => setValue("category", v as FormData["category"])}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {CATEGORIES.map((c) => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label>المكان</Label>
          <Input {...register("location")} placeholder="قاعة المؤتمرات..." />
        </div>
        <div className="space-y-1.5">
          <Label>تاريخ البدء</Label>
          <Input type="date" dir="ltr" {...register("start_date")} />
          {errors.start_date && <p className="text-xs text-red-600">{errors.start_date.message}</p>}
        </div>
        <div className="space-y-1.5">
          <Label>تاريخ الانتهاء</Label>
          <Input type="date" dir="ltr" {...register("end_date")} />
        </div>
        <div className="space-y-1.5">
          <Label>وقت البدء</Label>
          <Input type="time" dir="ltr" {...register("start_time")} />
        </div>
        <div className="flex items-end pb-1">
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input type="checkbox" {...register("is_published")} className="rounded w-4 h-4" />
            نشر للطلاب
          </label>
        </div>
      </div>
      <Button type="submit" isLoading={isPending} className="w-full">
        {activity ? "حفظ التغييرات" : "إنشاء النشاط"}
      </Button>
    </form>
  );
}
