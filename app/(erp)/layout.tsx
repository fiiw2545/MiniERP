import { Suspense } from "react";
import { Nav } from "@/components/nav";
import { KeyExpiryBanner } from "@/components/key-expiry-banner";
import { SubmitButton } from "@/components/action-form";
import { logoutAction } from "../login/actions";

export default function ErpLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen">
      <aside className="flex w-56 shrink-0 flex-col gap-6 bg-slate-900 p-4">
        <div className="px-3 text-lg font-semibold text-white">Mini ERP</div>
        <Suspense>
          <Nav />
        </Suspense>
        <form action={logoutAction} className="mt-auto">
          <SubmitButton variant="ghost">ออกจากระบบ</SubmitButton>
        </form>
      </aside>
      <main className="min-w-0 flex-1 p-6">
        <Suspense>
          <KeyExpiryBanner />
        </Suspense>
        {children}
      </main>
    </div>
  );
}
