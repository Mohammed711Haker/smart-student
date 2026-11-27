import { z } from "zod";

/**
 * Validation schemas shared between client-side forms (react-hook-form
 * + @hookform/resolvers/zod) and server actions. Defining each schema
 * once here guarantees the client and server never validate
 * differently.
 */

export const studentStatusEnum = z.enum([
  "active",
  "suspended",
  "graduated",
  "withdrawn",
  "on_leave",
]);

export const genderEnum = z.enum(["male", "female"]);

export const createStudentSchema = z.object({
  university_id: z.string().uuid(),
  faculty_id: z.string().uuid(),
  department_id: z.string().uuid(),
  academic_level_id: z.string().uuid(),
  student_number: z
    .string()
    .min(4, "رقم القيد يجب أن يتكون من 4 أرقام على الأقل")
    .max(20),
  full_name: z.string().min(3, "الاسم الكامل مطلوب"),
  full_name_en: z.string().optional(),
  email: z.string().email("البريد الإلكتروني غير صحيح"),
  phone: z
    .string()
    .regex(/^7\d{8}$/, "رقم الهاتف يجب أن يكون يمنياً صحيحاً (مثال: 7XXXXXXXX)")
    .optional()
    .or(z.literal("")),
  national_id: z.string().optional(),
  birth_date: z.string().optional(),
  gender: genderEnum.optional(),
  address: z.string().optional(),
  enrollment_year: z
    .number()
    .int()
    .min(2000)
    .max(new Date().getFullYear() + 1),
  status: studentStatusEnum.default("active"),
});

export type CreateStudentInput = z.infer<typeof createStudentSchema>;

export const updateStudentSchema = createStudentSchema.partial().extend({
  id: z.string().uuid(),
});

export type UpdateStudentInput = z.infer<typeof updateStudentSchema>;

/** Limited self-service schema — what a student is allowed to change about their own profile. */
export const updateOwnProfileSchema = z.object({
  phone: z
    .string()
    .regex(/^7\d{8}$/, "رقم الهاتف يجب أن يكون يمنياً صحيحاً")
    .optional()
    .or(z.literal("")),
  address: z.string().max(300).optional(),
  profile_image_url: z.string().url().optional(),
});

export type UpdateOwnProfileInput = z.infer<typeof updateOwnProfileSchema>;

export const studentSearchFiltersSchema = z.object({
  query: z.string().optional(),
  faculty_id: z.string().uuid().optional(),
  department_id: z.string().uuid().optional(),
  academic_level_id: z.string().uuid().optional(),
  status: studentStatusEnum.optional(),
  page: z.number().int().min(1).default(1),
  pageSize: z.number().int().min(1).max(100).default(20),
});

export type StudentSearchFilters = z.infer<typeof studentSearchFiltersSchema>;
