import { useEffect, useState } from "react";
import { create } from "zustand";
import { loadHostedBooks, saveHostedBooks } from "@/lib/hosted-books";
import { clearClientPortals, savePortalBooks } from "@/lib/portal";
import { booksSnapshot, hostedApplyInProgress, replaceBooks, useBooks } from "@/lib/store";
import { booksNeedEmptying, emptyEnteredBooks, type BooksState } from "@/lib/ledger";

type HostPhase = "loading" | "saving" | "saved" | "local" | "error";

export const useHost = create<{ phase: HostPhase; note: string; set: (next: { phase: HostPhase; note: string }) => void }>((set) => ({
  phase: "loading",
  note: "Opening the hosted copy…",
  set: (next) => set(next),
}));

export function HostedSync() {
  const setHost = useHost((s) => s.set);
  useEffect(() => {
    let stop = false;
    let timer = 0;
    let last = "";
    let unsub = () => {};

    void (async () => {
      setHost({ phase: "loading", note: "Opening the hosted copy…" });
      try {
        const remote = await loadHostedBooks();
        if (stop) return;
        const parsed = remote.found ? (JSON.parse(remote.payload) as Partial<BooksState>) : null;
        const stale = !parsed || booksNeedEmptying(parsed);
        if (stale) {
          replaceBooks(emptyEnteredBooks(parsed ?? useBooks.getState()));
          try {
            await clearClientPortals();
          } catch {
            // The ledger is still emptied below if the portal cleanup cannot run.
          }
        } else if (parsed) {
          replaceBooks(parsed);
        }
        const snap = JSON.stringify(booksSnapshot(useBooks.getState()));
        last = snap;
        if (!remote.found || stale) {
          const saved = await saveHostedBooks({ data: { payload: snap } });
          if (!saved.ok) throw new Error(saved.error);
        }
        if (stop) return;
        setHost({ phase: "saved", note: "Saved to your account" });
      } catch {
        if (!stop) setHost({ phase: "local", note: "This browser has the books. The hosted copy did not open." });
      }

      unsub = useBooks.subscribe((state) => {
        if (stop || hostedApplyInProgress()) return;
        window.clearTimeout(timer);
        timer = window.setTimeout(() => {
          const body = JSON.stringify(booksSnapshot(state));
          if (body === last) return;
          last = body;
          setHost({ phase: "saving", note: "Saving…" });
          void saveHostedBooks({ data: { payload: body } })
            .then((saved) => {
              if (stop) return;
              if (!saved.ok) {
                last = "";
                setHost({ phase: "error", note: saved.error });
                return;
              }
              setHost({ phase: "saved", note: "Saved to your account" });
            })
            .catch(() => {
              if (stop) return;
              last = "";
              setHost({ phase: "error", note: "Could not save. Download a backup from Settings." });
            });
        }, 800);
      });
    })();

    return () => {
      stop = true;
      window.clearTimeout(timer);
      unsub();
    };
  }, [setHost]);
  return null;
}

let keptOwnerSession: { sessionUserId: string | null; sessionClientId: null } = {
  sessionUserId: null,
  sessionClientId: null,
};

export function keepOwnerSession(sessionUserId: string | null) {
  keptOwnerSession = { sessionUserId, sessionClientId: null };
}

export function PortalSync() {
  const setHost = useHost((s) => s.set);
  useEffect(() => {
    let stop = false;
    let timer = 0;
    let last = "";
    const unsub = useBooks.subscribe((state) => {
      if (stop || hostedApplyInProgress()) return;
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        const snap = booksSnapshot(state);
        snap.sessionUserId = keptOwnerSession.sessionUserId;
        snap.sessionClientId = null;
        const body = JSON.stringify(snap);
        if (body === last) return;
        last = body;
        setHost({ phase: "saving", note: "Saving…" });
        void savePortalBooks({ data: { payload: body } })
          .then((saved) => {
            if (stop) return;
            if (!saved.ok) {
              last = "";
              setHost({ phase: "error", note: saved.error });
              return;
            }
            setHost({ phase: "saved", note: "Sent to the business" });
          })
          .catch(() => {
            if (!stop) {
              last = "";
              setHost({ phase: "error", note: "Could not save this request." });
            }
          });
      }, 800);
    });
    setHost({ phase: "saved", note: "Signed in as the client" });
    return () => {
      stop = true;
      window.clearTimeout(timer);
      unsub();
    };
  }, [setHost]);
  return null;
}

export function HostedBackup({ onMessage }: { onMessage: (message: string) => void }) {
  const note = useHost((s) => s.note);
  const [localMsg, setLocalMsg] = useState<string | null>(null);
  const [backup, setBackup] = useState<string | null>(null);

  async function prepare() {
    const body = JSON.stringify(booksSnapshot(useBooks.getState()), null, 2);
    const embedded = window.parent !== window;
    setBackup(embedded ? body : null);
    if (!embedded) {
      const day = new Date().toISOString().slice(0, 10);
      const url = URL.createObjectURL(new Blob([body], { type: "application/json" }));
      const link = document.createElement("a");
      link.href = url;
      link.download = `firstlightbooks-backup-${day}.json`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1500);
      const text = "Backup file saved.";
      setLocalMsg(text);
      onMessage(text);
      return;
    }
    try {
      await navigator.clipboard.writeText(body);
      const text = "Copied. Paste it into Notes or a text editor and save it as firstlightbooks-backup.json.";
      setLocalMsg(text);
      onMessage(text);
    } catch {
      const text = "This screen cannot save a file. Select the backup below, copy it, and save it as firstlightbooks-backup.json.";
      setLocalMsg(text);
      onMessage(text);
    }
  }

  return (
    <div className="card space-y-3">
      <h3 className="font-display text-xl">Hosted copy</h3>
      <p className="text-sm text-muted">
        The books are stored with the account that opened them, so the same sign-in brings them back. {note}.
      </p>
      <div className="flex flex-wrap gap-2">
        <button className="btn-primary" type="button" onClick={() => void prepare()}>
          Download a backup
        </button>
        <label className="btn-ghost inline-flex cursor-pointer items-center">
          Restore a backup
          <input
            className="sr-only"
            type="file"
            accept="application/json,.json,.txt,text/plain"
            onChange={(event) => {
              const file = event.target.files?.[0];
              event.target.value = "";
              if (!file) return;
              void file.text().then((raw) => {
                const result = restoreBackup(raw);
                setLocalMsg(result);
                onMessage(result);
              });
            }}
          />
        </label>
      </div>
      {localMsg && <p className="text-sm">{localMsg}</p>}
      {backup && (
        <textarea className="field min-h-40 font-mono text-xs" readOnly value={backup} onFocus={(event) => event.currentTarget.select()} />
      )}
    </div>
  );
}

function restoreBackup(raw: string) {
  try {
    const parsed = JSON.parse(raw) as Partial<BooksState>;
    if (!parsed || typeof parsed !== "object" || !parsed.company || !Array.isArray(parsed.users)) {
      return "That file is not a firstlightbooks backup.";
    }
    replaceBooks(parsed);
    return "Backup restored. It will be saved to your account.";
  } catch {
    return "That file could not be read.";
  }
}
