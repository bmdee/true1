import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";

const MAX_PAYLOAD = 12_000_000;

export type HostedLoad = { found: false } | { found: true; payload: string };
export type HostedSave = { ok: true } | { ok: false; error: string };

export const loadHostedBooks = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }): Promise<HostedLoad> => {
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const rows = await sql<{ payload: string }>`
      select payload from hosted_books where user_id = ${context.userId}
    `;
    const raw = rows[0]?.payload;
    if (typeof raw !== "string" || !raw.startsWith("{")) return { found: false };
    return { found: true, payload: raw };
  });

export const saveHostedBooks = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((data: { payload: string }) => {
    if (!data || typeof data.payload !== "string") throw new Error("The books could not be read.");
    if (data.payload.length > MAX_PAYLOAD) throw new Error("The books are too large to store. Download a backup and remove old receipt images.");
    if (!data.payload.startsWith("{")) throw new Error("The books could not be read.");
    return { payload: data.payload };
  })
  .handler(async ({ context, data }): Promise<HostedSave> => {
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    await sql`
      insert into hosted_books (user_id, payload, updated_at)
      values (${context.userId}, ${data.payload}, now())
      on conflict (user_id) do update
      set payload = excluded.payload, updated_at = now()
    `;
    return { ok: true };
  });
