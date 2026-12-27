import { i as TSS_SERVER_FUNCTION, r as createServerFn } from "./ssr.mjs";
import { t as authMiddleware } from "./middleware-Drgj7vUs.mjs";
// node_modules/.nitro/vite/services/ssr/assets/hosted-books-BhTHmcux.js
var createServerRpc = (serverFnMeta, splitImportFn) => {
	const url = "/_serverFn/" + serverFnMeta.id;
	return Object.assign(splitImportFn, {
		url,
		serverFnMeta,
		[TSS_SERVER_FUNCTION]: true
	});
};
var MAX_PAYLOAD = 12e6;
var loadHostedBooks_createServerFn_handler = createServerRpc({
	id: "f0f9eb5a4701176f9fd2a9fa1470be5b3d9ca26caef2928c103d36a466aa21d0",
	name: "loadHostedBooks",
	filename: "src/lib/hosted-books.ts"
}, (opts) => loadHostedBooks.__executeServer(opts));
var loadHostedBooks = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(loadHostedBooks_createServerFn_handler, async ({ context }) => {
	const { getSql } = await import("./db-DP-Ms8mq.mjs").then((n) => n.t).then((n) => n.t);
	const raw = (await (await getSql())`
      select payload from hosted_books where user_id = ${context.userId}
    `)[0]?.payload;
	if (typeof raw !== "string" || !raw.startsWith("{")) return { found: false };
	return {
		found: true,
		payload: raw
	};
});
var saveHostedBooks_createServerFn_handler = createServerRpc({
	id: "7119194921c83dfcf92a904a88c1272e117f8dc931d72128c36898a1e4523945",
	name: "saveHostedBooks",
	filename: "src/lib/hosted-books.ts"
}, (opts) => saveHostedBooks.__executeServer(opts));
var saveHostedBooks = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((data) => {
	if (!data || typeof data.payload !== "string") throw new Error("The books could not be read.");
	if (data.payload.length > MAX_PAYLOAD) throw new Error("The books are too large to store. Download a backup and remove old receipt images.");
	if (!data.payload.startsWith("{")) throw new Error("The books could not be read.");
	return { payload: data.payload };
}).handler(saveHostedBooks_createServerFn_handler, async ({ context, data }) => {
	const { getSql } = await import("./db-DP-Ms8mq.mjs").then((n) => n.t).then((n) => n.t);
	await (await getSql())`
      insert into hosted_books (user_id, payload, updated_at)
      values (${context.userId}, ${data.payload}, now())
      on conflict (user_id) do update
      set payload = excluded.payload, updated_at = now()
    `;
	return { ok: true };
});
export { loadHostedBooks_createServerFn_handler, saveHostedBooks_createServerFn_handler };
