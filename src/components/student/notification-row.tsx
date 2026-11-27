"use client";

import { useState, useTransition } from "react";
import { markNotificationReadAction } from "@/features/notifications/actions";
import { cn } from "@/lib/utils/cn";
import type { Notification } from "@/types";

interface NotificationRowProps {
  notification: Notification;
  isRead: boolean;
}

function timeAgoAr(isoDate: string): string {
  const diffMs = Date.now() - new Date(isoDate).getTime();
  const minutes = Math.floor(diffMs / 60_000);
  if (minutes < 1) return "الآن";
  if (minutes < 60) return `منذ ${minutes} ${minutes === 1 ? "دقيقة" : "دقائق"}`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `منذ ${hours} ${hours === 1 ? "ساعة" : "ساعات"}`;
  const days = Math.floor(hours / 24);
  if (days === 1) return "أمس";
  return `منذ ${days} أيام`;
}

export function NotificationRow({ notification, isRead }: NotificationRowProps) {
  const [read, setRead] = useState(isRead);
  const [isPending, startTransition] = useTransition();

  function handleClick() {
    if (read) return;
    setRead(true);
    startTransition(() => {
      markNotificationReadAction(notification.id);
    });
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={isPending}
      className={cn(
        "w-full text-right mx-3.5 mb-2.5 bg-white rounded-2xl p-3.5 border border-gray-200",
        "border-r-[3px]",
        read ? "border-r-green-500" : "border-r-gold"
      )}
      style={{ width: "calc(100% - 1.75rem)" }}
    >
      <div className="text-[13px] font-bold text-gray-800 mb-1">{notification.title}</div>
      <div className="text-xs text-gray-600 leading-relaxed">{notification.body}</div>
      <div className="text-[10px] text-gray-400 mt-1.5">{timeAgoAr(notification.sent_at)}</div>
    </button>
  );
}
