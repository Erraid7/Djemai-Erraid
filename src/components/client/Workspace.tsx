"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import * as Dialog from "@radix-ui/react-dialog";
import { ArrowLeft, Menu, PanelRight, Search, X } from "lucide-react";
import { Footer } from "@/components/site/Footer";
import { ThemeToggle } from "@/components/site/ThemeToggle";
import { t } from "@/lib/i18n";
import { setPanelOpen, usePanelOpen } from "@/lib/panel";
import { profile } from "@/lib/seed/profile";
import { cn } from "@/lib/utils";
import { useClient } from "./ClientProvider";
import { DiscoveryToast } from "./DiscoveryToast";
import { formatBytes, Inspector } from "./Inspector";
import { Json } from "./Json";
import { LiveTiles } from "./LiveTiles";
import { StatusLabel } from "./Method";
import { RequestList } from "./RequestList";
import { RequestPane } from "./RequestPane";

const PANEL_ID = "technical-details";
const SearchDialog = dynamic(() => import("./SearchDialog"), { ssr: false });

/** The API client: requests on the left, the answer in the middle, and the technical details on the right for those who ask. */
export function Workspace({ children }: { children: React.ReactNode }) {
  const { detached, view, search, setSearch } = useClient();
  const raw = detached || view === "json";

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearch("");
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [setSearch]);

  return (
    <>
      <TopBar />
      <div className="workspace lg:grid lg:grid-cols-[15.5rem_minmax(0,1fr)]">
        <div className="pane pane-side sticky top-14 h-[calc(100dvh-3.5rem)] overflow-y-auto border-e border-border bg-surface max-lg:hidden print:hidden">
          <RequestList />
        </div>
        <div className="flex min-h-[calc(100dvh-3.5rem)] min-w-0 flex-col">
          <RequestPane />
          <ResponseBar />
          {/* Pages respond to the width of this pane, not of the window. */}
          <div className="@container relative isolate flex-1">
            <LiveTiles />
            {raw ? <RawResponse /> : null}
            {/* Hidden rather than removed, so a half-written form survives. */}
            <div hidden={raw}>{children}</div>
          </div>
          <div className="@container">
            <Footer />
          </div>
        </div>
        <aside
          id={PANEL_ID}
          aria-label={t.inspector.label}
          className="panel pane pane-info sticky top-14 h-[calc(100dvh-3.5rem)] overflow-hidden bg-surface max-xl:hidden print:hidden"
        >
          {/* A fixed width, so its text doesn't reflow while the panel slides. */}
          <div className="h-full w-78 border-s border-border">
            <Inspector
              onClose={() => {
                setPanelOpen(false);
                document.querySelector<HTMLElement>(`[aria-controls="${PANEL_ID}"]`)?.focus();
              }}
            />
          </div>
        </aside>
      </div>
      {search !== null ? <SearchDialog /> : null}
      <DiscoveryToast />
    </>
  );
}

function TopBar() {
  const { setSearch } = useClient();
  const [menu, setMenu] = useState(false);
  return (
    <header className="pane pane-top sticky top-0 z-30 flex h-12 items-center gap-2 md:h-14 border-b border-border bg-surface px-3 sm:gap-3 sm:px-4 print:hidden">
      <a
        href="#content"
        className="btn-primary sr-only rounded-md px-4 py-2 font-medium focus:not-sr-only focus:absolute focus:start-4 focus:top-2 focus:z-10"
      >
        {t.nav.skip}
      </a>
      <Dialog.Root open={menu} onOpenChange={setMenu}>
        <Dialog.Trigger
          aria-label={t.nav.menu}
          className="press grid size-10 shrink-0 place-items-center rounded-md hover:bg-surface-2 lg:hidden"
        >
          <Menu className="size-5" />
        </Dialog.Trigger>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-black/45 data-[state=open]:animate-in data-[state=open]:fade-in" />
          <Dialog.Content
            aria-describedby={undefined}
            className="fixed inset-y-0 start-0 z-50 w-[min(19rem,85vw)] overflow-y-auto bg-surface shadow-lift outline-none data-[state=open]:animate-in data-[state=open]:slide-in-from-left"
          >
            <Dialog.Title className="sr-only">{t.side.label}</Dialog.Title>
            <Dialog.Close
              aria-label={t.nav.close}
              className="press absolute end-2 top-2 z-10 grid size-10 place-items-center rounded-md hover:bg-surface-2"
            >
              <X className="size-5" />
            </Dialog.Close>
            <RequestList onPick={() => setMenu(false)} />
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      <Link href="/" className="flex min-w-0 items-center gap-2.5 rounded-md lg:w-54">
        {/* eslint-disable-next-line @next/next/no-img-element -- already the right size */}
        <img src={profile.avatarSmallUrl} alt="" width={36} height={36} className="size-9 shrink-0 rounded-md" />
        <span className="truncate font-display text-lg font-semibold tracking-tight">Erraid Djemai</span>
      </Link>

      <button
        type="button"
        onClick={() => setSearch("")}
        className="press flex h-10 items-center gap-2.5 rounded-md text-sm text-muted-foreground hover:text-foreground max-md:ms-auto max-md:w-10 max-md:justify-center max-md:hover:bg-surface-2 md:w-full md:max-w-sm md:border md:border-border md:bg-background md:px-3 md:hover:border-border-strong"
      >
        <Search className="size-4.5 shrink-0" />
        <span className="max-md:sr-only">{t.palette.title}</span>
        <kbd aria-hidden className="ms-auto rounded border border-border px-1.5 py-0.5 text-[11px] max-md:hidden">Ctrl K</kbd>
      </button>
      <div className="flex shrink-0 items-center gap-2 md:ms-auto">
        <ThemeToggle />
        <Link href="/contact" className="press btn-primary rounded-md px-4 py-2 text-sm font-semibold max-sm:hidden">
          {t.nav.cta}
        </Link>
      </div>
    </header>
  );
}

function ResponseBar() {
  const { result, loading, view, setView, detached, returnToPage, sendId } = useClient();
  return (
    <section
      aria-label={t.response.label}
      className="flex min-h-10 flex-wrap items-center gap-x-4 gap-y-1 border-b border-border px-3 py-1 sm:px-5 md:min-h-12 md:py-1.5 print:hidden"
    >
      {detached ? (
        <button type="button" onClick={returnToPage} className="press inline-flex h-8 items-center gap-1.5 rounded-md px-1 text-sm font-semibold text-primary">
          <ArrowLeft className="size-4 rtl:rotate-180" />
          {t.response.back}
        </button>
      ) : (
        <div role="group" aria-label={t.response.view} className="flex rounded-md border border-border bg-surface p-0.5 text-[13px] font-medium">
          {(["page", "json"] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              aria-pressed={view === mode}
              onClick={() => setView(mode)}
              className={cn(
                "rounded px-3 py-1 transition-colors",
                view === mode ? "bg-surface-3 font-semibold" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {t.response[mode]}
            </button>
          ))}
        </div>
      )}
      <div role="status" className="flex items-center gap-3 text-xs text-muted-foreground">
        {result ? (
          <>
            <StatusLabel key={sendId} result={result} className="max-sm:[&>span:last-child]:hidden" />
            <span className="mono tabular-nums max-sm:hidden">{formatBytes(result.size)}</span>
          </>
        ) : loading ? (
          t.request.sending
        ) : (
          t.request.ready
        )}
      </div>
      <PanelToggle />
      <InspectorSheet />
    </section>
  );
}

const TOGGLE = "press ms-auto inline-flex items-center gap-2 rounded-md px-2.5 py-1.5 text-[13px] font-semibold text-primary hover:bg-surface-2";

/** Shows or hides the right-hand panel on wide screens. */
function PanelToggle() {
  const open = usePanelOpen();
  return (
    <button
      type="button"
      aria-expanded={open}
      aria-controls={PANEL_ID}
      onClick={() => setPanelOpen(!open)}
      className={cn(TOGGLE, "max-xl:hidden aria-expanded:bg-surface-3")}
    >
      <PanelRight aria-hidden className="size-4 rtl:-scale-x-100" />
      {t.response.explain}
    </button>
  );
}

/** The same panel for narrower screens, as a sheet from the bottom. */
function InspectorSheet() {
  const [open, setOpen] = useState(false);
  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger className={cn(TOGGLE, "xl:hidden")}>
        {t.response.explain}
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/45 data-[state=open]:animate-in data-[state=open]:fade-in" />
        <Dialog.Content
          aria-describedby={undefined}
          className="slide-up fixed inset-x-0 bottom-0 z-50 mx-auto flex h-[min(32rem,75dvh)] max-w-xl flex-col rounded-t-xl border border-border-strong bg-surface shadow-lift outline-none"
        >
          <div className="flex items-center justify-between ps-4 pe-2 pt-2">
            <Dialog.Title className="text-lg font-semibold">{t.inspector.label}</Dialog.Title>
            <Dialog.Close aria-label={t.nav.close} className="press grid size-10 place-items-center rounded-md hover:bg-surface-2">
              <X className="size-5" />
            </Dialog.Close>
          </div>
          <div className="min-h-0 flex-1">
            <Inspector onPick={() => setOpen(false)} />
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

/** The answer as the server sent it, with a readable summary where one helps. */
function RawResponse() {
  const { request, result, loading, detached } = useClient();
  return (
    <main id={detached ? "content" : undefined} className="wrap py-8">
      {detached ? (
        <header className="mb-6">
          <h1 className="mono text-2xl font-semibold tracking-tight break-all" dir="ltr">
            {request.method} {request.url}
          </h1>
          <p className="mt-2 text-muted-foreground">{t.response.raw}</p>
        </header>
      ) : null}
      {result ? (
        <div className="rise rounded-lg border border-border bg-surface p-4 @xl:p-5">
          <Json value={result.body} />
        </div>
      ) : (
        <p className="text-muted-foreground">{loading ? t.request.sending : t.response.waiting}</p>
      )}
    </main>
  );
}
