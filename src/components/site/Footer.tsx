import { Github, Linkedin, Mail } from "lucide-react";
import { t } from "@/lib/i18n";
import { profile } from "@/lib/seed/profile";

const LINKS = [
  { href: `mailto:${profile.email}`, label: t.about.email, icon: Mail },
  { href: profile.github, label: "GitHub", icon: Github },
  { href: profile.linkedin, label: "LinkedIn", icon: Linkedin },
];

export function Footer() {
  return (
    <footer className="border-t border-border">
      <div className="wrap flex flex-wrap items-center justify-between gap-x-8 gap-y-4 py-8 text-sm">
        <p className="text-muted-foreground">
          <span className="font-medium text-foreground">{profile.name}</span>, {profile.location}.{" "}
          {t.footer.note}{" "}
          <a
            href="https://github.com/Erraid7/Djemai-Erraid"
            target="_blank"
            rel="noreferrer noopener"
            className="font-medium text-foreground underline decoration-border-strong underline-offset-4 hover:decoration-primary"
          >
            {t.footer.source}
          </a>
        </p>
        <ul className="flex gap-1">
          {LINKS.map(({ href, label, icon: Icon }) => (
            <li key={label}>
              <a
                href={href}
                {...(href.startsWith("http") ? { target: "_blank", rel: "noreferrer noopener" } : {})}
                aria-label={label}
                title={label}
                className="press grid size-10 place-items-center rounded-md text-muted-foreground hover:bg-surface-2 hover:text-foreground"
              >
                <Icon className="size-5" />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
