"use client"; // error boundary ต้องเป็น Client Component

import { ErrorView } from "@/components/error-view";

export default function ErpError({ error, retry }: { error: unknown; retry: () => void }) {
  return <ErrorView error={error} retry={retry} />;
}
