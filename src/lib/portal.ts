import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";

const MAX_PAYLOAD = 12_000_000;

type AuthContext = {
  password: { hash: (password: string) => Promise<string> };
  internalAdapter: {
    findUserByEmail: (email: string) => Promise<{ user: { id: string } } | null>;
    createUser: (user: { email: string; name: string; emailVerified: boolean }) => Promise<{ id: string } | null>;
    linkAccount: (account: { userId: string; providerId: string; accountId: string; password: string }) => Promise<unknown>;
    updatePassword: (userId: string, password: string) => Promise<void>;
    updateUser: (userId: string, data: { email?: string; name?: string }) => Promise<unknown>;
    findAccounts: (userId: string) => Promise<{ providerId: string }[]>;
    deleteUser?: (userId: string) => Promise<void>;
    deleteUserSessions?: (userId: string) => Promise<void>;
  };
};

async function authContext(): Promise<AuthContext> {
  const { auth } = await import("@/lib/auth/server");
  return auth.$context as Promise<AuthContext>;
}

async function setCredentialPassword(ctx: AuthContext, userId: string, password: string) {
  const hash = await ctx.password.hash(password);
  const accounts = await ctx.internalAdapter.findAccounts(userId);
  if (accounts.some((account) => account.providerId === "credential")) {
    await ctx.internalAdapter.updatePassword(userId, hash);
    return;
  }
  await ctx.internalAdapter.linkAccount({
    userId,
    providerId: "credential",
    accountId: userId,
    password: hash,
  });
}

export const publishClientPortal = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((data: { email: string; password: string; retainerId: string; name: string }) => {
    const email = data?.email?.trim().toLowerCase() ?? "";
    const password = data?.password ?? "";
    const retainerId = data?.retainerId?.trim() ?? "";
    const name = data?.name?.trim() || "Client";
    if (!email.includes("@")) throw new Error("Enter the client's email.");
    if (password.length < 8) throw new Error("The client password needs at least 8 characters.");
    if (!retainerId) throw new Error("Save the retainer first.");
    return { email, password, retainerId, name };
  })
  .handler(async ({ context, data }): Promise<{ ok: true } | { ok: false; error: string }> => {
    try {
      const { getSql } = await import("@/lib/db");
      const sql = await getSql();
      const ctx = await authContext();
      const linked = await sql<{ client_user_id: string; email: string }>`
        select client_user_id, email from client_portals
        where owner_user_id = ${context.userId} and retainer_id = ${data.retainerId}
      `;
      const taken = await sql<{ client_user_id: string; owner_user_id: string }>`
        select client_user_id, owner_user_id from client_portals where email = ${data.email}
      `;
      if (taken[0] && taken[0].owner_user_id !== context.userId) {
        return { ok: false, error: "That email is already used by another business." };
      }
      if (taken[0] && linked[0] && taken[0].client_user_id !== linked[0].client_user_id) {
        return { ok: false, error: "That email is already used on another retainer." };
      }

      let clientUserId = linked[0]?.client_user_id ?? taken[0]?.client_user_id;
      if (!clientUserId) {
        const existing = await ctx.internalAdapter.findUserByEmail(data.email);
        if (existing?.user) {
          if (existing.user.id === context.userId) {
            return { ok: false, error: "That email is the business account. Use the client's own email." };
          }
          return { ok: false, error: "That email already has an account. Use a different email for the client." };
        }
        const created = await ctx.internalAdapter.createUser({
          email: data.email,
          name: data.name,
          emailVerified: true,
        });
        if (!created?.id) return { ok: false, error: "Could not create the client sign-in." };
        clientUserId = created.id;
      } else if (clientUserId === context.userId) {
        return { ok: false, error: "That email is the business account. Use the client's own email." };
      }

      await setCredentialPassword(ctx, clientUserId, data.password);
      await ctx.internalAdapter.updateUser(clientUserId, { email: data.email, name: data.name });
      await sql`
        insert into client_portals (client_user_id, email, owner_user_id, retainer_id, updated_at)
        values (${clientUserId}, ${data.email}, ${context.userId}, ${data.retainerId}, now())
        on conflict (client_user_id) do update
        set email = excluded.email,
            owner_user_id = excluded.owner_user_id,
            retainer_id = excluded.retainer_id,
            updated_at = now()
      `;
      return { ok: true };
    } catch (error) {
      return { ok: false, error: error instanceof Error ? error.message : "Could not enable that sign-in." };
    }
  });

export const revokeClientPortal = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((data: { retainerId: string }) => {
    const retainerId = data?.retainerId?.trim() ?? "";
    if (!retainerId) throw new Error("That retainer was not found.");
    return { retainerId };
  })
  .handler(async ({ context, data }): Promise<{ ok: true }> => {
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const rows = await sql<{ client_user_id: string }>`
      select client_user_id from client_portals
      where owner_user_id = ${context.userId} and retainer_id = ${data.retainerId}
    `;
    await sql`
      delete from client_portals
      where owner_user_id = ${context.userId} and retainer_id = ${data.retainerId}
    `;
    const clientUserId = rows[0]?.client_user_id;
    if (!clientUserId || clientUserId === context.userId) return { ok: true };
    const still = await sql<{ client_user_id: string }>`
      select client_user_id from client_portals where client_user_id = ${clientUserId}
    `;
    if (still.length) return { ok: true };
    try {
      const ctx = await authContext();
      await ctx.internalAdapter.deleteUserSessions?.(clientUserId);
      await ctx.internalAdapter.deleteUser?.(clientUserId);
    } catch {
      // The retainer is already gone from the books.
    }
    return { ok: true };
  });

export const clearClientPortals = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }): Promise<{ ok: true }> => {
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const rows = await sql<{ client_user_id: string }>`
      select client_user_id from client_portals where owner_user_id = ${context.userId}
    `;
    await sql`delete from client_portals where owner_user_id = ${context.userId}`;
    const ctx = await authContext();
    for (const row of rows) {
      if (!row.client_user_id || row.client_user_id === context.userId) continue;
      const still = await sql<{ client_user_id: string }>`
        select client_user_id from client_portals where client_user_id = ${row.client_user_id}
      `;
      if (still.length) continue;
      try {
        await ctx.internalAdapter.deleteUserSessions?.(row.client_user_id);
        await ctx.internalAdapter.deleteUser?.(row.client_user_id);
      } catch {
        // The portal link is already gone.
      }
    }
    return { ok: true };
  });

export const loadPortalSession = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }): Promise<{ portal: false } | { portal: true; retainerId: string; payload: string }> => {
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const link = await sql<{ owner_user_id: string; retainer_id: string }>`
      select owner_user_id, retainer_id from client_portals where client_user_id = ${context.userId}
    `;
    if (!link[0] || link[0].owner_user_id === context.userId) return { portal: false };
    const books = await sql<{ payload: string }>`
      select payload from hosted_books where user_id = ${link[0].owner_user_id}
    `;
    return { portal: true, retainerId: link[0].retainer_id, payload: books[0]?.payload ?? "" };
  });

export const savePortalBooks = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((data: { payload: string }) => {
    if (!data || typeof data.payload !== "string" || !data.payload.startsWith("{")) throw new Error("The books could not be read.");
    if (data.payload.length > MAX_PAYLOAD) throw new Error("The books are too large to store.");
    return { payload: data.payload };
  })
  .handler(async ({ context, data }): Promise<{ ok: true } | { ok: false; error: string }> => {
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const link = await sql<{ owner_user_id: string }>`
      select owner_user_id from client_portals where client_user_id = ${context.userId}
    `;
    const ownerId = link[0]?.owner_user_id;
    if (!ownerId || ownerId === context.userId) return { ok: false, error: "This sign-in is not a client portal." };
    await sql`
      insert into hosted_books (user_id, payload, updated_at)
      values (${ownerId}, ${data.payload}, now())
      on conflict (user_id) do update
      set payload = excluded.payload, updated_at = now()
    `;
    return { ok: true };
  });
