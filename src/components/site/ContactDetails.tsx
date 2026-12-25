import { Github, Linkedin, Mail, Phone } from "lucide-react";
import { t } from "@/lib/i18n";
import { profile } from "@/lib/seed/profile";
import { cn } from "@/lib/utils";

const DETAILS = [
  { label: t.about.email, value: profile.email, href: `mailto:${profile.email}`, icon: Mail },
  { label: t.about.phone, value: profile.phone, href: `tel:${profile.phone.replaceAll(" ", "")}`, icon: Phone },
  { label: "LinkedIn", value: "djemai-mohamed-erraid", href: profile.linkedin, icon: Linkedin },
  { label: "GitHub", value: "Erraid7", href: profile.github, icon: Github },
];

export function ContactDetails({ className }: { className?: string }) {
  return (
    <ul className={cn("grid gap-3", className)}>
      {DETAILS.map(({ label, value, href, icon: Icon }) => (
        <li key={label}>
          <a
            href={href}
            {...(href.startsWith("http") ? { target: "_blank", rel: "noreferrer noopener" } : {})}
            className="press group flex items-center gap-4 rounded-lg border border-border bg-surface p-4 hover:border-primary"
          >
            <Icon className="size-5 shrink-0 text-primary" />
            <span className="min-w-0">
              <span className="block text-sm text-muted-foreground">{label}</span>
              <span className="block truncate font-medium" dir="ltr">{value}</span>
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}
