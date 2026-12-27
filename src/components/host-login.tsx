import { useState } from "react";
import { GROK_PROVIDERS, authClient, signIn } from "@/lib/auth/client";

export function HostLogin() {
  const [mode, setMode] = useState<"create" | "enter">("create");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    if (password.length < 8) {
      setError("Use at least 8 characters.");
      return;
    }
    setPending(true);
    const result =
      mode === "create"
        ? await authClient.signUp.email({ email: email.trim(), password, name: name.trim() || "Owner", callbackURL: "/" })
        : await authClient.signIn.email({ email: email.trim(), password, callbackURL: "/" });
    setPending(false);
    if (result.error) {
      setError(result.error.message || (mode === "create" ? "Could not create that account." : "Email or password does not match."));
    }
  }

  return (
    <main className="grid min-h-screen lg:grid-cols-2">
      <section className="flex flex-col justify-between border-r border-line bg-surface px-8 py-10 lg:px-14">
        <div>
          <p className="whitespace-nowrap text-[13px] leading-none tracking-[0.08em] text-muted" style={{ fontFamily: '"Bebas Neue", sans-serif' }}>firstlightbooks</p>
          <h1 className="font-display mt-6 max-w-md text-5xl leading-none text-forest">Your books, kept for you.</h1>
          <p className="mt-4 max-w-md text-muted">
            This account holds the ledger. Open it on another device with the same sign-in and the books are there. Staff and clients still use the sign-in on the next screen.
          </p>
        </div>
        <p className="text-sm text-muted">Download a backup from Settings whenever you want a copy of your own.</p>
      </section>
      <section className="flex items-center px-6 py-12">
        <form className="mx-auto w-full max-w-md space-y-4" onSubmit={(event) => void submit(event)}>
          <h2 className="font-display text-3xl">{mode === "create" ? "Create the account" : "Sign in"}</h2>
          {mode === "create" && (
            <label className="block text-sm">
              Your name
              <input className="field mt-1" value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" />
            </label>
          )}
          <label className="block text-sm">
            Email
            <input className="field mt-1" type="email" required value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" />
          </label>
          <label className="block text-sm">
            Password
            <input className="field mt-1" type="password" required value={password} onChange={(event) => setPassword(event.target.value)} autoComplete={mode === "create" ? "new-password" : "current-password"} />
          </label>
          {error && <p className="text-sm text-forest">{error}</p>}
          <button className="btn-primary w-full" type="submit" disabled={pending}>
            {pending ? "Please wait…" : mode === "create" ? "Create account" : "Sign in"}
          </button>
          <button
            className="btn-ghost w-full"
            type="button"
            onClick={() => {
              setMode(mode === "create" ? "enter" : "create");
              setError(null);
            }}
          >
            {mode === "create" ? "I already have an account" : "Create an account"}
          </button>
          <div className="space-y-2 pt-2">
            {GROK_PROVIDERS.map((provider) => (
              <button
                key={provider.providerId}
                className="btn-ghost w-full"
                type="button"
                onClick={() => signIn(provider.providerId, { callbackURL: "/" })}
              >
                Continue with {provider.label}
              </button>
            ))}
          </div>
        </form>
      </section>
    </main>
  );
}
