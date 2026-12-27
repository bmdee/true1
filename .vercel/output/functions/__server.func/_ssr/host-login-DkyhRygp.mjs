import { o as __toESM } from "../_runtime.mjs";
import { Gt as require_react, d as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { r as signIn, t as authClient } from "./client-LM-FwMph.mjs";
import { t as GROK_PROVIDERS } from "./server-v2Tm07Uv.mjs";
// node_modules/.nitro/vite/services/ssr/assets/host-login-DkyhRygp.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function HostLogin() {
	const [mode, setMode] = (0, import_react.useState)("create");
	const [name, setName] = (0, import_react.useState)("");
	const [email, setEmail] = (0, import_react.useState)("");
	const [password, setPassword] = (0, import_react.useState)("");
	const [error, setError] = (0, import_react.useState)(null);
	const [pending, setPending] = (0, import_react.useState)(false);
	async function submit(event) {
		event.preventDefault();
		setError(null);
		if (password.length < 8) {
			setError("Use at least 8 characters.");
			return;
		}
		setPending(true);
		const result = mode === "create" ? await authClient.signUp.email({
			email: email.trim(),
			password,
			name: name.trim() || "Owner",
			callbackURL: "/"
		}) : await authClient.signIn.email({
			email: email.trim(),
			password,
			callbackURL: "/"
		});
		setPending(false);
		if (result.error) setError(result.error.message || (mode === "create" ? "Could not create that account." : "Email or password does not match."));
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "grid min-h-screen lg:grid-cols-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "flex flex-col justify-between border-r border-line bg-surface px-8 py-10 lg:px-14",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "whitespace-nowrap text-[13px] leading-none tracking-[0.08em] text-muted",
					style: { fontFamily: "\"Bebas Neue\", sans-serif" },
					children: "firstlightbooks"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-display mt-6 max-w-md text-5xl leading-none text-forest",
					children: "Your books, kept for you."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-4 max-w-md text-muted",
					children: "This account holds the ledger. Open it on another device with the same sign-in and the books are there. Staff and clients still use the sign-in on the next screen."
				})
			] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: "Download a backup from Settings whenever you want a copy of your own."
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
			className: "flex items-center px-6 py-12",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "mx-auto w-full max-w-md space-y-4",
				onSubmit: (event) => void submit(event),
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-display text-3xl",
						children: mode === "create" ? "Create the account" : "Sign in"
					}),
					mode === "create" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "block text-sm",
						children: ["Your name", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "field mt-1",
							value: name,
							onChange: (event) => setName(event.target.value),
							autoComplete: "name"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "block text-sm",
						children: ["Email", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "field mt-1",
							type: "email",
							required: true,
							value: email,
							onChange: (event) => setEmail(event.target.value),
							autoComplete: "email"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "block text-sm",
						children: ["Password", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "field mt-1",
							type: "password",
							required: true,
							value: password,
							onChange: (event) => setPassword(event.target.value),
							autoComplete: mode === "create" ? "new-password" : "current-password"
						})]
					}),
					error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-forest",
						children: error
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "btn-primary w-full",
						type: "submit",
						disabled: pending,
						children: pending ? "Please wait…" : mode === "create" ? "Create account" : "Sign in"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "btn-ghost w-full",
						type: "button",
						onClick: () => {
							setMode(mode === "create" ? "enter" : "create");
							setError(null);
						},
						children: mode === "create" ? "I already have an account" : "Create an account"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "space-y-2 pt-2",
						children: GROK_PROVIDERS.map((provider) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							className: "btn-ghost w-full",
							type: "button",
							onClick: () => signIn(provider.providerId, { callbackURL: "/" }),
							children: ["Continue with ", provider.label]
						}, provider.providerId))
					})
				]
			})
		})]
	});
}
export { HostLogin as t };
