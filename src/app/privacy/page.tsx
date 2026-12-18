import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";

export const metadata: Metadata = {
  title: "Privacy",
  description: "What DataPath stores about you: nothing.",
};

export default function PrivacyPage() {
  return (
    <>
      <PageHeader title="Privacy">
        DataPath has no accounts and keeps nothing about what you learn or answer.
      </PageHeader>
      <h2>What the site stores</h2>
      <ul>
        <li>
          <strong>Nothing on a server.</strong> There is no sign-in, no database and no form that sends your
          answers anywhere.
        </li>
        <li>
          <strong>Three settings in your browser.</strong> Your theme, whether background animations are on,
          and whether single-key shortcuts are on. They stay on your device and you can clear them in your
          browser settings.
        </li>
        <li>
          <strong>Quizzes and case studies are not saved.</strong> They last until you leave the page.
        </li>
      </ul>
      <h2>Visitor statistics</h2>
      <p>
        The site is hosted on Vercel. When Vercel Analytics is turned on, it counts page views without cookies
        and without following you across sites.
      </p>
      <h2>Flagging a question</h2>
      <p>
        The flag button opens a prefilled GitHub issue. Nothing is sent unless you choose to submit it on
        GitHub, which has its own privacy policy.
      </p>
    </>
  );
}
