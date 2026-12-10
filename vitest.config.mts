import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

// Windows: ถ้าเปิด shell ด้วย "c:\..." (ตัวเล็ก) vitest จะโหลด setup file คนละ instance
// กับตัวรันเทสต์ ทำให้ hook ใน setup พัง จึงบังคับให้อักษรไดรฟ์เป็นตัวใหญ่
const root = path
  .dirname(fileURLToPath(import.meta.url))
  .replace(/^[a-z]:/, (d) => d.toUpperCase());

export default defineConfig({
  resolve: {
    alias: {
      "@": root,
      // "server-only" โยน error เมื่อ import นอก React Server; ในเทสต์ให้เป็นโมดูลว่าง
      "server-only": path.resolve(root, "tests/stubs/empty.ts"),
    },
  },
  root,
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts"],
    setupFiles: [path.join(root, "tests/setup.ts")],
  },
});
