import { z } from "zod";

export const notificationAudienceEnum = z.enum([
  "all",
  "faculty",
  "department",
  "level",
  "student",
]);

export const sendNotificationSchema = z
  .object({
    title: z.string().min(3, "العنوان مطلوب").max(150),
    body: z.string().min(3, "نص الإشعار مطلوب").max(2000),
    audience: notificationAudienceEnum,
    faculty_id: z.string().uuid().optional(),
    department_id: z.string().uuid().optional(),
    academic_level_id: z.string().uuid().optional(),
    student_id: z.string().uuid().optional(),
  })
  .refine(
    (data) => {
      switch (data.audience) {
        case "faculty":
          return !!data.faculty_id;
        case "department":
          return !!data.department_id;
        case "level":
          return !!data.academic_level_id;
        case "student":
          return !!data.student_id;
        default:
          return true;
      }
    },
    {
      message: "يجب تحديد النطاق المطلوب لهذا النوع من الإشعارات",
      path: ["audience"],
    }
  );

export type SendNotificationInput = z.infer<typeof sendNotificationSchema>;
