import type { LocalizationResource } from "@clerk/types";

/**
 * Minimal Arabic localization for Clerk's prebuilt <SignIn />/<SignUp />
 * components. Clerk does not ship an official "ar" locale out of the
 * box, so the key strings used by this app's sign-in/sign-up screens
 * are overridden here. Extend as more Clerk UI surfaces are used.
 */
export const arSA: LocalizationResource = {
  locale: "ar-SA",
  signIn: {
    start: {
      title: "تسجيل الدخول إلى Smart Student",
      subtitle: "أدخل بياناتك للمتابعة",
      actionText: "ليس لديك حساب؟",
      actionLink: "إنشاء حساب",
    },
  },
  signUp: {
    start: {
      title: "إنشاء حساب",
      subtitle: "أدخل بياناتك لإنشاء حساب جديد",
      actionText: "لديك حساب بالفعل؟",
      actionLink: "تسجيل الدخول",
    },
  },
  formFieldLabel__emailAddress: "البريد الإلكتروني",
  formFieldLabel__password: "كلمة المرور",
  formButtonPrimary: "متابعة",
} as LocalizationResource;
