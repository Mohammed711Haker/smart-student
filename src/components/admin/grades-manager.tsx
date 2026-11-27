"use client";

import { useState, useTransition, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import * as XLSX from "xlsx";
import { Upload, Save, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { upsertGradeAction, importGradesAction } from "@/features/grades/actions";

interface GradesManagerProps {
  universityId: string;
  semesterId: string;
  courses: { id: string; name: string; code: string }[];
}

interface ManualRow {
  student_id: string;
  coursework: string;
  final_exam: string;
  publish: boolean;
}

interface GradeRow {
  id: string;
  student: { full_name: string; student_number: string };
  coursework_score: number | null;
  final_exam_score: number | null;
  total_score: number | null;
  letter_grade: string | null;
  is_published: boolean;
}

export function GradesManager({ universityId, semesterId, courses }: GradesManagerProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"list" | "manual" | "import">("list");
  const [selectedCourse, setSelectedCourse] = useState("");
  const [isPending, startTransition] = useTransition();
  const fileRef = useRef<HTMLInputElement>(null);
  const [importRows, setImportRows] = useState<{ student_number: string; coursework_score?: number; final_exam_score?: number }[]>([]);
  const [importResult, setImportResult] = useState<{ succeeded: number; failed: { row: number; student_number: string; reason: string }[] } | null>(null);
  const [existingGrades, setExistingGrades] = useState<GradeRow[]>([]);
  const [loadingGrades, setLoadingGrades] = useState(false);

  const loadGradesForCourse = useCallback(async (courseId: string) => {
    if (!courseId) { setExistingGrades([]); return; }
    setLoadingGrades(true);
    try {
      const res = await fetch(`/api/admin/grades?course_id=${courseId}&semester_id=${semesterId}`);
      if (res.ok) {
        const data = await res.json();
        setExistingGrades(data);
      }
    } catch (_e) { /* silent */ }
    finally { setLoadingGrades(false); }
  }, [semesterId]);

  function handleCourseChange(courseId: string) {
    setSelectedCourse(courseId);
    setImportRows([]);
    setImportResult(null);
    if (activeTab === "list") loadGradesForCourse(courseId);
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const workbook = XLSX.read(ev.target?.result, { type: "binary" });
      const sheet = workbook.Sheets[workbook.SheetNames[0]!];
      const rows = XLSX.utils.sheet_to_json<{ student_number: string | number; coursework_score?: number; final_exam_score?: number }>(sheet);
      setImportRows(rows.map((r) => ({ ...r, student_number: String(r.student_number) })));
      toast.success(`تم قراءة ${rows.length} صف من الملف`);
    };
    reader.readAsBinaryString(file);
  }

  function handleImport() {
    if (!selectedCourse) { toast.error("اختر المقرر أولاً"); return; }
    if (importRows.length === 0) { toast.error("الملف فارغ أو لا توجد بيانات"); return; }
    startTransition(async () => {
      const result = await importGradesAction({ course_id: selectedCourse, semester_id: semesterId, rows: importRows }, universityId);
      if (result.success) {
        setImportResult(result.data);
        toast.success(`تم استيراد ${result.data.succeeded} من أصل ${result.data.totalRows}`);
        router.refresh();
      } else {
        toast.error(result.error);
      }
    });
  }

  const GRADE_BADGE: Record<string, string> = {
    "A+": "bg-emerald-100 text-emerald-800", "A": "bg-emerald-100 text-emerald-800",
    "A-": "bg-emerald-100 text-emerald-800", "B+": "bg-blue-100 text-blue-800",
    "B": "bg-blue-100 text-blue-800", "B-": "bg-blue-100 text-blue-800",
    "C+": "bg-amber-100 text-amber-800", "C": "bg-amber-100 text-amber-800",
    "F": "bg-red-100 text-red-800",
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <Button variant={activeTab === "list" ? "default" : "outline"} size="sm" onClick={() => { setActiveTab("list"); if (selectedCourse) loadGradesForCourse(selectedCourse); }}>
          عرض الدرجات
        </Button>
        <Button variant={activeTab === "manual" ? "default" : "outline"} size="sm" onClick={() => setActiveTab("manual")}>إدخال يدوي</Button>
        <Button variant={activeTab === "import" ? "default" : "outline"} size="sm" onClick={() => setActiveTab("import")}>
          <Upload className="w-4 h-4" /> استيراد Excel
        </Button>
      </div>

      <div className="flex gap-2 items-center">
        <Select value={selectedCourse} onValueChange={handleCourseChange}>
          <SelectTrigger className="max-w-sm"><SelectValue placeholder="اختر المقرر" /></SelectTrigger>
          <SelectContent>
            {courses.map((c) => <SelectItem key={c.id} value={c.id}>{c.code} — {c.name}</SelectItem>)}
          </SelectContent>
        </Select>
        {activeTab === "list" && selectedCourse && (
          <Button variant="outline" size="sm" onClick={() => loadGradesForCourse(selectedCourse)} isLoading={loadingGrades}>
            <RefreshCw className="w-4 h-4" />
          </Button>
        )}
      </div>

      {/* LIST TAB */}
      {activeTab === "list" && (
        <Card className="overflow-hidden p-0">
          {!selectedCourse ? (
            <div className="p-8 text-center text-sm text-gray-400">اختر مقرراً لعرض الدرجات</div>
          ) : loadingGrades ? (
            <div className="p-8 text-center text-sm text-gray-400">جاري التحميل...</div>
          ) : existingGrades.length === 0 ? (
            <div className="p-8 text-center text-sm text-gray-400">لا توجد درجات مسجلة لهذا المقرر بعد</div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>الطالب</TableHead>
                  <TableHead>رقم القيد</TableHead>
                  <TableHead>أعمال السنة</TableHead>
                  <TableHead>الامتحان النهائي</TableHead>
                  <TableHead>المجموع</TableHead>
                  <TableHead>التقدير</TableHead>
                  <TableHead>الحالة</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {existingGrades.map((g) => (
                  <TableRow key={g.id}>
                    <TableCell className="font-semibold">{g.student.full_name}</TableCell>
                    <TableCell className="font-mono text-xs">{g.student.student_number}</TableCell>
                    <TableCell>{g.coursework_score ?? "—"}</TableCell>
                    <TableCell>{g.final_exam_score ?? "—"}</TableCell>
                    <TableCell className="font-semibold">{g.total_score ?? "—"}</TableCell>
                    <TableCell>
                      {g.letter_grade ? (
                        <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${GRADE_BADGE[g.letter_grade] ?? "bg-gray-100 text-gray-700"}`}>
                          {g.letter_grade}
                        </span>
                      ) : "—"}
                    </TableCell>
                    <TableCell>
                      <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${g.is_published ? "bg-emerald-100 text-emerald-700" : "bg-gray-100 text-gray-500"}`}>
                        {g.is_published ? "منشور" : "مسودة"}
                      </span>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </Card>
      )}

      {/* MANUAL TAB */}
      {activeTab === "manual" && (
        <Card className="p-4 space-y-3">
          <p className="text-sm text-gray-500">أدخل UUID الطالب مع درجاته ثم اضغط حفظ.</p>
          <ManualEntryRow
            courseId={selectedCourse}
            isPending={isPending}
            onSave={(row) => {
              startTransition(async () => {
                const result = await upsertGradeAction({
                  student_id: row.student_id,
                  course_id: selectedCourse,
                  semester_id: semesterId,
                  coursework_score: Number(row.coursework) || null,
                  final_exam_score: Number(row.final_exam) || null,
                  is_published: row.publish,
                });
                if (result.success) { toast.success("تم حفظ الدرجة"); router.refresh(); }
                else toast.error(result.error);
              });
            }}
          />
        </Card>
      )}

      {/* IMPORT TAB */}
      {activeTab === "import" && (
        <Card className="p-4 space-y-4">
          <div
            className="border-2 border-dashed border-gray-200 rounded-xl p-6 text-center cursor-pointer hover:border-green-400 transition-colors"
            onClick={() => fileRef.current?.click()}
          >
            <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
            <p className="text-sm text-gray-600 font-medium">اضغط لرفع ملف Excel</p>
            <p className="text-xs text-gray-400 mt-1">أعمدة مطلوبة: student_number، coursework_score، final_exam_score</p>
            <input ref={fileRef} type="file" accept=".xlsx,.xls,.csv" className="hidden" onChange={handleFileChange} />
          </div>

          {importRows.length > 0 && (
            <>
              <div className="max-h-48 overflow-y-auto rounded-xl border border-gray-100">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>رقم القيد</TableHead>
                      <TableHead>أعمال السنة</TableHead>
                      <TableHead>الامتحان النهائي</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {importRows.slice(0, 10).map((r, i) => (
                      <TableRow key={i}>
                        <TableCell className="font-mono text-xs">{r.student_number}</TableCell>
                        <TableCell>{r.coursework_score ?? "—"}</TableCell>
                        <TableCell>{r.final_exam_score ?? "—"}</TableCell>
                      </TableRow>
                    ))}
                    {importRows.length > 10 && (
                      <TableRow>
                        <TableCell colSpan={3} className="text-center text-xs text-gray-400">
                          و {importRows.length - 10} صفوف أخرى...
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
              <Button onClick={handleImport} isLoading={isPending}>
                <Save className="w-4 h-4" /> استيراد {importRows.length} درجة
              </Button>
            </>
          )}

          {importResult && (
            <div className="rounded-xl bg-gray-50 p-3 space-y-2">
              <p className="text-sm font-semibold text-gray-700">
                نتيجة الاستيراد: {importResult.succeeded} نجح / {importResult.failed.length} فشل
              </p>
              {importResult.failed.length > 0 && (
                <div className="space-y-1 max-h-32 overflow-y-auto">
                  {importResult.failed.map((f) => (
                    <p key={f.row} className="text-xs text-red-600">
                      صف {f.row} ({f.student_number}): {f.reason}
                    </p>
                  ))}
                </div>
              )}
            </div>
          )}
        </Card>
      )}
    </div>
  );
}

function ManualEntryRow({
  courseId,
  isPending,
  onSave,
}: {
  courseId: string;
  isPending: boolean;
  onSave: (row: ManualRow) => void;
}) {
  const [row, setRow] = useState<ManualRow>({ student_id: "", coursework: "", final_exam: "", publish: false });

  return (
    <div className="flex gap-2 flex-wrap items-center">
      <Input className="flex-1 min-w-40" dir="ltr" placeholder="UUID الطالب" value={row.student_id} onChange={(e) => setRow((p) => ({ ...p, student_id: e.target.value }))} />
      <Input className="w-28" type="number" placeholder="أعمال السنة" value={row.coursework} onChange={(e) => setRow((p) => ({ ...p, coursework: e.target.value }))} />
      <Input className="w-32" type="number" placeholder="الامتحان النهائي" value={row.final_exam} onChange={(e) => setRow((p) => ({ ...p, final_exam: e.target.value }))} />
      <label className="flex items-center gap-1.5 text-sm text-gray-700 cursor-pointer whitespace-nowrap">
        <input type="checkbox" checked={row.publish} onChange={(e) => setRow((p) => ({ ...p, publish: e.target.checked }))} className="rounded w-4 h-4" />
        نشر للطلاب
      </label>
      <Button size="sm" onClick={() => onSave(row)} isLoading={isPending} disabled={!courseId || !row.student_id}>
        <Save className="w-4 h-4" /> حفظ
      </Button>
    </div>
  );
}
