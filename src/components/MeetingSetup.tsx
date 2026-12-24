import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export type Invitee = { id: number; name: string; email?: string | null };

export function LeadPicker({ value, select }: {
  value: Invitee | null;
  select: (lead: Invitee | null) => void;
}) {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [items, setItems] = useState<Invitee[]>([]);
  const [more, setMore] = useState(false);
  const [status, setStatus] = useState("Loading leads…");
  useEffect(() => {
    if (value) return;
    const controller = new AbortController();
    setStatus("Loading leads…");
    const timer = setTimeout(async () => {
      try {
        const data = await apiFetch<{items: Invitee[]; meta: {has_next: boolean}}>(
          `/api/v1/leads?size=50&page=${page}&search=${encodeURIComponent(search.trim())}`,
          { signal: controller.signal }
        );
        if (controller.signal.aborted) return;
        setItems(data.items);
        setMore(data.meta.has_next);
        setStatus(data.items.length ? "" : "No matching leads");
      } catch {
        if (!controller.signal.aborted) setStatus("Could not load leads. Check lead access.");
      }
    }, 250);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [value, search, page]);

  return <div className="space-y-2 text-sm">
    <label htmlFor="meeting-lead" className="font-medium">Lead *</label>
    {value ? <div className="flex items-center justify-between gap-2 rounded-lg border p-2">
      <span className="break-all">{value.name} · {value.email || "No email — invitation will be skipped"}</span>
      <button type="button" className="text-blue-600" onClick={() => select(null)}>Change</button>
    </div> : <>
      <Input id="meeting-lead" placeholder="Search leads by name or email" value={search}
        onChange={e => { setSearch(e.target.value); setPage(1); }} />
      <div className="max-h-32 overflow-y-auto rounded-lg border p-1">
        {status || items.map(lead => <button key={lead.id} type="button"
          className="block w-full rounded px-2 py-1 text-left hover:bg-muted"
          onClick={() => select(lead)}>{lead.name} · {lead.email || "No email"} · #{lead.id}</button>)}
      </div>
      <div className="flex justify-between text-blue-600">
        {page > 1 && <button type="button" onClick={() => setPage(page - 1)}>Previous</button>}
        {!status && more && <button type="button" onClick={() => setPage(page + 1)}>More leads</button>}
      </div>
    </>}
  </div>;
}

type LinkResult = {link: string; saved: boolean} | {url: string; state: string};

function signIn(popup: Window, url: string, state: string) {
  const origin = new URL(new URL(url).searchParams.get("redirect_uri")!).origin;
  return new Promise<string>((resolve, reject) => {
    const end = Date.now() + 600000;
    function finish(code?: string) {
      window.removeEventListener("message", receive);
      clearInterval(timer);
      if (!popup.closed) popup.close();
      if (code) resolve(code);
      else reject(new Error("Sign-in cancelled or expired. Retry or paste a link."));
    }
    function receive(event: MessageEvent) {
      if (event.source === popup && event.origin === origin && event.data?.state === state)
        finish(event.data.code);
    }
    const timer = setInterval(() => { if (popup.closed || Date.now() > end) finish(); }, 1000);
    window.addEventListener("message", receive);
    popup.location.href = url;
  });
}

export function OnlineLink({ form, change, busy, setBusy }: {
  form: {title: string; scheduled_at: string; duration_minutes: number; meeting_link: string};
  change: (link: string) => void;
  busy: boolean;
  setBusy: (value: boolean) => void;
}) {
  const [remember, setRemember] = useState(false);
  async function generate(provider: string) {
    const popup = window.open("about:blank", "_blank", "popup,width=560,height=720");
    setBusy(true);
    const request = (code = "", state = "") => apiFetch<LinkResult>(
      `/api/v1/meetings/oauth/${provider}/link`, {
        method: "POST",
        body: JSON.stringify({title: form.title, scheduled_at: new Date(form.scheduled_at).toISOString(),
          duration_minutes: form.duration_minutes, remember, code, state}),
      });
    try {
      let result = await request();
      if ("url" in result) {
        if (!popup) throw new Error("Allow pop-ups to sign in.");
        const code = await signIn(popup, result.url, result.state);
        result = await request(code, result.state);
      }
      if (!("link" in result)) throw new Error("Please sign in again.");
      change(result.link);
      if (remember && !result.saved) toast.warning("Link created. Sign-in could not be saved.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Link generation failed");
    } finally {
      popup?.close();
      setBusy(false);
    }
  }
  return <div className="space-y-4 text-sm">
    <label htmlFor="meeting-url">Meeting link *</label>
    <Input id="meeting-url" type="url" disabled={busy} value={form.meeting_link}
      placeholder="Paste an HTTPS meeting link" onChange={e => change(e.target.value)} />
    <p className="font-medium">Or generate a link with your account</p>
    <label className="flex items-center gap-2">
      <input type="checkbox" disabled={busy} checked={remember} onChange={e => setRemember(e.target.checked)} />
      Save or reuse my connection for this provider
    </label>
    <p className="text-xs text-muted-foreground">Sign in with the provider. DigiCRM never receives your password. Generating a link creates a meeting space immediately, even if you cancel this form.</p>
    <div className="flex flex-wrap gap-2">
      {Object.entries({google: "Google Meet", zoom: "Zoom", teams: "Microsoft Teams"}).map(([id, label]) =>
        <Button type="button" key={id} disabled={busy} variant="outline" onClick={() => generate(id)}>{label}</Button>)}
    </div>
    {busy && <p role="status">Waiting for provider…</p>}
  </div>;
}
