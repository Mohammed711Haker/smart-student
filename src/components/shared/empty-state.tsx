import type { LucideIcon } from "lucide-react";
import { Inbox } from "lucide-react";

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description?: string;
  action?: React.ReactNode;
}

/**
 * Standard empty state for any list/page with no data. Used by every
 * student and admin page per the "implement ... empty states for
 * every page" requirement, instead of each page rolling its own.
 */
export function EmptyState({ icon: Icon = Inbox, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-16 px-6">
      <div className="w-16 h-16 rounded-2xl bg-green-50 flex items-center justify-center mb-4">
        <Icon className="w-7 h-7 text-green-600" strokeWidth={1.75} aria-hidden="true" />
      </div>
      <h3 className="text-base font-bold text-gray-800">{title}</h3>
      {description && (
        <p className="text-sm text-gray-500 mt-1.5 max-w-xs leading-relaxed">{description}</p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
