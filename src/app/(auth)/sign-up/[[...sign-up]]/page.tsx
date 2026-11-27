import { SignUp } from "@clerk/nextjs";

export default function SignUpPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-green-950 p-4">
      <SignUp
        appearance={{
          variables: { colorPrimary: "#1a4731" },
          elements: { card: "shadow-soft rounded-app" },
        }}
      />
    </div>
  );
}
