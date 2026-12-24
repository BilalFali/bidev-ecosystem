import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Privacy Policy",
  description: "What bidev.dev stores when you read, comment, subscribe or get in touch, which analytics and advertising services are involved, and how to opt out.",
  path: "/privacy-policy",
});

const EMAIL = "bilalfali60@gmail.com";

function Ext({ href, children }: { href: string; children: React.ReactNode }) {
  return <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>;
}

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-20">
      <h1 className="text-4xl font-bold text-ink mb-2">Privacy Policy</h1>
      <p className="text-ink-faint text-sm mb-10">Last updated: December 24, 2026</p>
      <div className="prose prose-invert max-w-none">
        <p>
          bidev.dev is a personal site run by Bilal Fali. You can read everything on it without an account. This page
          explains what is stored when you use the site, who else receives data, and how to have your data deleted.
        </p>

        <h2>Information you give me</h2>
        <ul>
          <li>
            <strong>Comments.</strong> Your name and comment are stored and shown publicly on the article. The email
            address is optional and is never shown on the site.
          </li>
          <li>
            <strong>Contact form.</strong> Your name, email address, subject and message are stored so I can read them
            and reply.
          </li>
          <li>
            <strong>Newsletter.</strong> Your email address is stored to send you new articles. To unsubscribe, email me
            and I will remove it.
          </li>
        </ul>
        <p>I do not sell this information. I keep it until you ask me to delete it or I no longer need it.</p>

        <h2>Information collected automatically</h2>
        <ul>
          <li>
            <strong>Hosting.</strong> The site, its database and its images are hosted by Cloudflare. Like any host, it
            processes your IP address, browser details and the pages you request in order to deliver and protect the
            site. See the <Ext href="https://www.cloudflare.com/privacypolicy/">Cloudflare privacy policy</Ext>.
          </li>
          <li>
            <strong>View counts.</strong> The site counts how many times an article or product page is viewed. The count
            is not linked to you. A marker in your browser&apos;s session storage stops one visit from being counted
            twice, and it disappears when you close the tab.
          </li>
          <li>
            <strong>Google Analytics.</strong> Shows me which pages are read, roughly where visitors come from, which
            devices they use and how fast pages load.
          </li>
          <li>
            <strong>Microsoft Clarity.</strong> Records how pages are used, including clicks, scrolling and mouse
            movement, as heatmaps and session replays. I use it to find confusing or broken parts of the site.
          </li>
        </ul>

        <h2>Cookies</h2>
        <p>
          If you are in the European Economic Area, the UK or Switzerland, or your country cannot be determined, the
          analytics services above run only after you accept them. Elsewhere they start shortly after a page opens. You
          can change your choice at any time with the &quot;Cookie settings&quot; link at the bottom of every page. Your
          choice is saved in your browser. The services set these cookies:
        </p>
        <ul>
          <li>
            <strong>Google Analytics:</strong> <code>_ga</code> and <code>_ga_*</code>, kept for up to two years, to
            tell visitors apart.
          </li>
          <li>
            <strong>Microsoft Clarity:</strong> <code>_clck</code>, which remembers a visitor ID, and <code>_clsk</code>,
            which connects page views into one session. Microsoft may also set its own cookies.
          </li>
        </ul>
        <p>
          You can also block or delete cookies in your browser settings, and the site will keep working, or install
          the <Ext href="https://tools.google.com/dlpage/gaoptout">Google Analytics opt-out add-on</Ext>. For details,
          see how <Ext href="https://policies.google.com/technologies/partner-sites">Google uses data from sites that use
          its services</Ext> and the <Ext href="https://privacy.microsoft.com/privacystatement">Microsoft privacy
          statement</Ext>.
        </p>

        <h2>Advertising</h2>
        <p>The site does not show third-party ads at the moment. I plan to use Google AdSense. Once ads are shown:</p>
        <ul>
          <li>
            Third-party vendors, including Google, will use cookies to serve ads based on your earlier visits to this
            site or other sites.
          </li>
          <li>Google&apos;s advertising cookies let Google and its partners serve ads based on those visits.</li>
          <li>
            You can turn off personalized ads in <Ext href="https://adssettings.google.com">Google Ads Settings</Ext>, or
            opt out of other vendors at <Ext href="https://www.aboutads.info/choices/">aboutads.info</Ext>.
          </li>
          <li>Visitors in regions that require it will be asked for consent before advertising cookies are used.</li>
        </ul>

        <h2>Developer tools</h2>
        <p>
          The <Link href="/tools">tools</Link> run in your browser. What you paste into them is not sent to or stored on
          my server. Because Clarity records how pages are used, avoid pasting passwords, live tokens or other secrets
          into any online tool, including these.
        </p>

        <h2>Purchases and external links</h2>
        <p>
          Products are sold through Payhip. Your payment details go to Payhip and its payment providers, never to this
          site. Articles also link to other websites, which have their own privacy policies.
        </p>

        <h2>Your choices</h2>
        <p>
          Email me to get a copy of the information you gave me, correct it or have it deleted. Depending on where you
          live, you may also have the right to object to certain uses or to complain to your data protection authority.
        </p>

        <h2>Children</h2>
        <p>
          The site is written for developers and is not directed at children under 13. I do not knowingly collect their
          information.
        </p>

        <h2>Changes</h2>
        <p>When this policy changes, I update this page and the date at the top.</p>

        <h2>Contact</h2>
        <p>
          For any privacy question or request, email <a href={`mailto:${EMAIL}`}>{EMAIL}</a> or use
          the <Link href="/contact">contact form</Link>.
        </p>
      </div>
    </div>
  );
}
