"use client";

import { useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Faculty, Department, AcademicLevel } from "@/types";

interface StudentsFilterBarProps {
  faculties: Faculty[];
  departments: Department[];
  academicLevels: AcademicLevel[];
}

const STATUS_OPTIONS = [
  { value: "active", label: "نشط" },
  { value: "suspended", label: "موقوف" },
  { value: "graduated", label: "متخرج" },
  { value: "withdrawn", label: "منسحب" },
  { value: "on_leave", label: "إجازة" },
] as const;

const ALL_VALUE = "__all__";

export function StudentsFilterBar({ faculties, departments, academicLevels }: StudentsFilterBarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const [query, setQuery] = useState(searchParams.get("query") ?? "");

  function updateParam(key: string, value: string | null) {
    const params = new URLSearchParams(searchParams.toString());
    if (value && value !== ALL_VALUE) params.set(key, value);
    else params.delete(key);
    params.set("page", "1");
    startTransition(() => router.push(`${pathname}?${params.toString()}`));
  }

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    updateParam("query", query || null);
  }

  return (
    <div className="flex flex-col md:flex-row gap-2.5">
      <form onSubmit={handleSearchSubmit} className="relative flex-1">
        <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" aria-hidden="true" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="ابحث بالاسم أو رقم القيد أو البريد الإلكتروني..."
          className="pr-9"
        />
      </form>

      <Select
        value={searchParams.get("faculty_id") ?? ALL_VALUE}
        onValueChange={(v) => updateParam("faculty_id", v)}
      >
        <SelectTrigger className="md:w-44">
          <SelectValue placeholder="كل الكليات" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL_VALUE}>كل الكليات</SelectItem>
          {faculties.map((f) => (
            <SelectItem key={f.id} value={f.id}>
              {f.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select
        value={searchParams.get("department_id") ?? ALL_VALUE}
        onValueChange={(v) => updateParam("department_id", v)}
      >
        <SelectTrigger className="md:w-44">
          <SelectValue placeholder="كل الأقسام" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL_VALUE}>كل الأقسام</SelectItem>
          {departments.map((d) => (
            <SelectItem key={d.id} value={d.id}>
              {d.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select
        value={searchParams.get("academic_level_id") ?? ALL_VALUE}
        onValueChange={(v) => updateParam("academic_level_id", v)}
      >
        <SelectTrigger className="md:w-36">
          <SelectValue placeholder="كل المستويات" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL_VALUE}>كل المستويات</SelectItem>
          {academicLevels.map((l) => (
            <SelectItem key={l.id} value={l.id}>
              {l.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select
        value={searchParams.get("status") ?? ALL_VALUE}
        onValueChange={(v) => updateParam("status", v)}
      >
        <SelectTrigger className="md:w-36">
          <SelectValue placeholder="كل الحالات" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL_VALUE}>كل الحالات</SelectItem>
          {STATUS_OPTIONS.map((s) => (
            <SelectItem key={s.value} value={s.value}>
              {s.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
