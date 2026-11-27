import { NextResponse } from "next/server";
import { requireStaffActor } from "@/lib/auth/require-staff-actor";
import { getGradesForCourse } from "@/lib/services/grade.service";

/**
 * GET /api/admin/grades?course_id=xxx&semester_id=xxx
 *
 * Called by the GradesManager client component to fetch existing
 * grades for display in the "عرض الدرجات" tab without triggering a
 * full page reload. Protected by requireStaffActor — only
 * student_affairs and admin may access this.
 */
export async function GET(req: Request) {
  try {
    await requireStaffActor();
  } catch (_e) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const courseId = searchParams.get("course_id");
  const semesterId = searchParams.get("semester_id");

  if (!courseId || !semesterId) {
    return NextResponse.json({ error: "course_id and semester_id are required" }, { status: 400 });
  }

  const grades = await getGradesForCourse(courseId, semesterId);
  return NextResponse.json(grades);
}
