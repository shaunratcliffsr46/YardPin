import { Suspense } from "react";
import SignupForm from "./SignupForm";

export const metadata = { title: "Sign up" };

export default function Page() {
  return (
    <Suspense fallback={<main className="p-6 text-sub">Loading…</main>}>
      <SignupForm />
    </Suspense>
  );
}
