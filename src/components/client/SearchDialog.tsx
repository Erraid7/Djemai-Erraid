"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import * as Dialog from "@radix-ui/react-dialog";
import { Command } from "cmdk";
import { CornerDownLeft, FolderGit2, Layers, Moon, Search, Send } from "lucide-react";
import { t } from "@/lib/i18n";
import { projectPath } from "@/lib/projects";
import { projects } from "@/lib/seed/projects";
import { PAGES, parseRequest } from "@/lib/routes";
import { matchesTech, skillCategories } from "@/lib/seed/skills";
import { toggleTheme } from "@/lib/theme";
import { useClient } from "./ClientProvider";
import { PAGE_ICONS } from "./pageIcons";

/** Technologies with at least one project to show for them, most used first. */
const TECH = skillCategories
  .flatMap((c) => c.items)
  .map((skill) => ({
    name: skill.name,
    count: projects.filter((p) => p.stack.some((s) => matchesTech(skill, s))).length,
  }))
  .filter((s) => s.count > 0)
  .sort((a, b) => b.count - a.count);

/** Every word has to appear; matches at the start of the title come first. */
function matchWords(value: string, search: string) {
  const text = value.toLowerCase();
  const words = search.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.every((w) => text.includes(w))) return 0;
  return text.startsWith(words[0] ?? "") ? 1 : 0.5;
}

export default function SearchDialog() {
  const { search, setSearch, go } = useClient();
  const router = useRouter();
  const [query, setQuery] = useState(search ?? "");
  const typedRequest = useMemo(() => parseRequest(query), [query]);

  const close = () => setSearch(null);
  function run(action: () => void) {
    close();
    action();
  }
  const open = (path: string) => run(() => router.push(path));

  return (
    <Dialog.Root open onOpenChange={close}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[3px] data-[state=open]:animate-in data-[state=open]:fade-in" />
        <Dialog.Content
          aria-describedby={undefined}
          className="rise fixed inset-x-3 top-3 z-50 mx-auto max-w-[42rem] overflow-hidden rounded-xl border border-border-strong bg-surface shadow-lift outline-none sm:top-24"
        >
          <Dialog.Title className="sr-only">{t.palette.title}</Dialog.Title>
          <Command loop filter={matchWords} label={t.palette.title} className="flex max-h-[min(34rem,72dvh)] flex-col">
            <div className="flex items-center gap-3 border-border px-4 border-b">
              <Search className="size-4.5 shrink-0 text-primary" />
              <Command.Input
                value={query}
                onValueChange={setQuery}
                placeholder={t.palette.placeholder}
                className="h-14 w-full bg-transparent text-base outline-none placeholder:text-muted-foreground"
              />
              <kbd className="rounded-md border border-border px-1.5 py-0.5 text-[11px] text-muted-foreground max-sm:hidden">
                Esc
              </kbd>
            </div>

            <Command.List className="min-h-0 flex-1 overflow-y-auto p-2 [&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:pt-3 [&_[cmdk-group-heading]]:pb-1 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-muted-foreground">
              <Command.Empty className="px-4 py-10 text-center text-sm text-muted-foreground">
                {t.palette.empty}
              </Command.Empty>

              {typedRequest ? (
                <Item icon={Send} value={query} onSelect={() => run(() => go(typedRequest))} title={t.palette.sendRaw}>
                  <span className="mono">{`${typedRequest.method} ${typedRequest.url}`}</span>
                </Item>
              ) : null}

              <Command.Group heading={t.palette.pages}>
                {PAGES.map(({ key, path, request }) => (
                  <Item
                    key={key}
                    icon={PAGE_ICONS[key]}
                    value={`${t.nav[key]} ${t.hints[key]} ${request.url}`}
                    onSelect={() => open(path)}
                    title={t.nav[key]}
                  >
                    {t.hints[key]}
                  </Item>
                ))}
              </Command.Group>

              <Command.Group heading={t.palette.projects}>
                {projects.map((p) => (
                  <Item
                    key={p.slug}
                    icon={FolderGit2}
                    value={`${p.name} ${p.tagline} ${p.stack.join(" ")}`}
                    onSelect={() => open(projectPath(p))}
                    title={p.name}
                  >
                    {p.tagline}
                  </Item>
                ))}
              </Command.Group>

              <Command.Group heading={t.palette.actions}>
                <Item icon={Moon} value="theme dark light" onSelect={() => run(toggleTheme)} title={document.documentElement.classList.contains("dark") ? t.theme.toLight : t.theme.toDark} />
              </Command.Group>

              <Command.Group heading={t.palette.tech}>
                {TECH.map(({ name, count }) => (
                  <Item
                    key={name}
                    icon={Layers}
                    value={`${name} technology`}
                    onSelect={() => open(`/projects?stack=${encodeURIComponent(name)}`)}
                    title={name}
                  >
                    {t.projects.count(count)}
                  </Item>
                ))}
              </Command.Group>
            </Command.List>
          </Command>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function Item({
  icon: Icon,
  title,
  children,
  value,
  onSelect,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  children?: React.ReactNode;
  value: string;
  onSelect: () => void;
}) {
  return (
    <Command.Item
      value={value}
      onSelect={onSelect}
      className="group flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-sm data-[selected=true]:bg-surface-2"
    >
      <Icon className="size-4 shrink-0 text-muted-foreground group-data-[selected=true]:text-primary" />
      <span className="shrink-0 font-medium">{title}</span>
      <span className="min-w-0 flex-1 truncate text-muted-foreground">{children}</span>
      <CornerDownLeft className="size-3.5 shrink-0 text-muted-foreground opacity-0 group-data-[selected=true]:opacity-100" />
    </Command.Item>
  );
}
