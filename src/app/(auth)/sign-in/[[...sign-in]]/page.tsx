import { SignIn } from "@clerk/nextjs";

export default function SignInPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-green-950 p-4">
      <SignIn
        appearance={{
          variables: { colorPrimary: "#1a4731" },
          elements: { card: "shadow-soft rounded-app" },
        }}
      />
    </div>
  );
}
