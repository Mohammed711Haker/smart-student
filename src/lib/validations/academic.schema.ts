import { z } from "zod";

export const createFacultySchema = z.object({
  university_id: z.string().uuid(),
  name: z.string().min(2, "اسم الكلية مطلوب"),
  name_en: z.string().optional(),
  code: z.string().min(1, "رمز الكلية مطلوب").max(20),
  dean_name: z.string().optional(),
});
export type CreateFacultyInput = z.infer<typeof createFacultySchema>;
export const updateFacultySchema = createFacultySchema.partial().extend({ id: z.string().uuid() });
export type UpdateFacultyInput = z.infer<typeof updateFacultySchema>;

export const createDepartmentSchema = z.object({
  faculty_id: z.string().uuid(),
  name: z.string().min(2, "اسم القسم مطلوب"),
  name_en: z.string().optional(),
  code: z.string().min(1, "رمز القسم مطلوب").max(20),
  head_name: z.string().optional(),
});
export type CreateDepartmentInput = z.infer<typeof createDepartmentSchema>;
export const updateDepartmentSchema = createDepartmentSchema.partial().extend({ id: z.string().uuid() });
export type UpdateDepartmentInput = z.infer<typeof updateDepartmentSchema>;

export const createCourseSchema = z.object({
  university_id: z.string().uuid(),
  department_id: z.string().uuid(),
  academic_level_id: z.string().uuid().optional(),
  code: z.string().min(1, "رمز المقرر مطلوب").max(20),
  name: z.string().min(2, "اسم المقرر مطلوب"),
  name_en: z.string().optional(),
  description: z.string().optional(),
  credit_hours: z.number().int().min(1, "عدد الساعات يجب أن يكون 1 على الأقل").max(10),
});
export type CreateCourseInput = z.infer<typeof createCourseSchema>;
export const updateCourseSchema = createCourseSchema.partial().extend({ id: z.string().uuid() });
export type UpdateCourseInput = z.infer<typeof updateCourseSchema>;

export const createInstructorSchema = z.object({
  university_id: z.string().uuid(),
  faculty_id: z.string().uuid().optional(),
  department_id: z.string().uuid().optional(),
  employee_number: z.string().optional(),
  full_name: z.string().min(2, "الاسم الكامل مطلوب"),
  full_name_en: z.string().optional(),
  email: z.string().email("البريد الإلكتروني غير صحيح"),
  phone: z.string().optional(),
  title: z.string().optional(),
});
export type CreateInstructorInput = z.infer<typeof createInstructorSchema>;
export const updateInstructorSchema = createInstructorSchema.partial().extend({ id: z.string().uuid() });
export type UpdateInstructorInput = z.infer<typeof updateInstructorSchema>;
