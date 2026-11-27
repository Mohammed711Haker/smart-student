"use client";

import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { Announcement, ActionResult } from "@/types";

const schema = z.object({
  university_id: z.string().uuid(),
  title: z.string().min(3, "العنوان مطلوب"),
  body: z.string().min(3, "النص مطلوب"),
  status: z.enum(["draft", "published", "archived"]).default("published"),
  is_pinned: z.boolean().default(false),
});

type FormData = z.infer<typeof schema>;

interface Props {
  universityId: string;
  announcement?: Announcement;
  onSubmit: (data: Record<string, unknown>) => Promise<ActionResult<unknown>>;
  isPending: boolean;
}

export function AnnouncementForm({ universityId, announcement, onSubmit, isPending }: Props) {
  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      university_id: universityId,
      title: announcement?.title ?? "",
      body: announcement?.body ?? "",
      status: announcement?.status ?? "published",
      is_pinned: announcement?.is_pinned ?? false,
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
        <Label>النص</Label>
        <textarea
          {...register("body")}
          rows={4}
          className="w-full rounded-2xl border border-gray-200 p-3 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-green-500"
        />
        {errors.body && <p className="text-xs text-red-600">{errors.body.message}</p>}
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label>الحالة</Label>
          <Select value={watch("status")} onValueChange={(v) => setValue("status", v as FormData["status"])}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="published">منشور</SelectItem>
              <SelectItem value="draft">مسودة</SelectItem>
              <SelectItem value="archived">مؤرشف</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="flex items-end pb-1">
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input type="checkbox" {...register("is_pinned")} className="rounded w-4 h-4" />
            تثبيت الإعلان
          </label>
        </div>
      </div>
      <Button type="submit" isLoading={isPending} className="w-full">
        {announcement ? "حفظ التغييرات" : "نشر الإعلان"}
      </Button>
    </form>
  );
}
