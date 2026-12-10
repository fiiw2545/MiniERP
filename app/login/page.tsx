import { Suspense } from "react";
import { ErrorBanner } from "@/components/ui";
import type { SearchParams } from "@/lib/format";
import { LoginForm } from "./login-form";

export default function LoginPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-4">
      <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="mb-1 text-2xl font-semibold">Mini ERP</h1>
        <p className="mb-6 text-sm text-slate-500">
          เข้าสู่ระบบด้วย API key ของ mini-erp (ขึ้นต้นด้วย erp_)
        </p>
        <Suspense>
          <ExpiredNotice searchParams={searchParams} />
        </Suspense>
        <LoginForm />
      </div>
    </main>
  );
}

async function ExpiredNotice({ searchParams }: { searchParams: Promise<SearchParams> }) {
  if (!(await searchParams).expired) return null;
  return <ErrorBanner message="API key หมดอายุหรือถูกเพิกถอน กรุณาเข้าสู่ระบบใหม่" />;
}
