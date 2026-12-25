import { Page, PageHeader } from "@/components/site/PageTransition";
import { SkillsExplorer } from "@/components/site/SkillsExplorer";
import { t } from "@/lib/i18n";
import { pageMetadata } from "@/lib/metadata";
import { skillsForPage } from "@/lib/skillEvidence";

export const metadata = pageMetadata(
  "/skills",
  t.nav.skills,
  "The technologies DJEMAI Mohamed Erraid works with, from Next.js and TypeScript to PostgreSQL and Python, each linked to the projects that use it.",
);

export default function SkillsPage() {
  return (
    <Page>
      <PageHeader title={t.skills.title} text={t.skills.text} />
      <SkillsExplorer groups={skillsForPage()} />
    </Page>
  );
}
