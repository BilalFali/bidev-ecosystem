import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { pageMetadata } from "@/lib/seo";
import { Button } from "@/components/ui/Button";
import { PORTFOLIO_URL, SOCIAL_LINKS } from "@/lib/site-links";

export const metadata: Metadata = pageMetadata({
  title: "About Bilal Fali and BiDev",
  description: "BiDev is written by Bilal Fali, a Flutter developer from M'sila, Algeria, who has built ride-hailing, e-commerce and learning apps since 2021.",
  path: "/about",
});

const play = (id: string) => `https://play.google.com/store/apps/details?id=${id}`;

interface App {
  name: string;
  text: string;
  links: { label: string; href: string }[];
}

const OWN_APPS: App[] = [
  {
    name: "BacCo",
    text: "Lessons, past papers and study tools for the baccalaureate in Algeria. Built with Bloc and Firebase, with the API and database on Cloudflare.",
    links: [
      { label: "Google Play", href: play("com.bacify.app") },
      { label: "Website", href: "https://baccommunity.com" },
    ],
  },
  {
    name: "BemCo",
    text: "Past papers, summaries and a revision plan for the BEM exam at the end of middle school.",
    links: [{ label: "Google Play", href: play("bemco.app") }],
  },
  {
    name: "BiKids",
    text: "First words for young children in Arabic, French and English, with pictures and sounds. Built with Riverpod and go_router.",
    links: [{ label: "Google Play", href: play("dev.bidev.bikids") }],
  },
  {
    name: "CarKeep",
    text: "Service history, costs, documents and reminders for one car or several. Built with Riverpod, and Drift for storage on the phone.",
    links: [{ label: "Google Play", href: play("dev.bidev.carkeep") }],
  },
];

const OTHER_APPS: App[] = [
  {
    name: "MyChauffeur",
    text: "Private-driver booking on Réunion island, with a fixed price shown before the ride.",
    links: [{ label: "Google Play", href: play("com.mychauffeur.app") }],
  },
  {
    name: "Ta7ssil",
    text: "A learning app for students, with lessons, exercises, quizzes and study material to download for offline use. Built with Firebase and GetX.",
    links: [{ label: "Google Play", href: play("com.ta7ssil.dzlearning") }],
  },
  {
    name: "Turtle",
    text: "Booking for a bike-cab service in Paris, with live tracking of the driver from pickup to destination.",
    links: [{ label: "Google Play", href: play("fr.goturtle") }],
  },
  {
    name: "RiseCart",
    text: "Three apps for online sellers in Algeria and Africa: one to create a store, one to confirm orders and one to manage products and statistics.",
    links: [
      { label: "RiseCart", href: play("com.risecart.appli") },
      { label: "RiseConfirm", href: play("com.riseconfirm.appli") },
      { label: "RiseManager", href: play("com.risemanager.app") },
    ],
  },
  {
    name: "WeGofleet",
    text: "A ride-hailing service with one app for riders and one for drivers. The driver app keeps sharing its location in the background. Uses Socket.IO, Google Maps and Stripe.",
    links: [
      { label: "Rider app", href: play("com.wegofleet") },
      { label: "Driver app", href: play("driver.wegofleet") },
    ],
  },
  {
    name: "Privateloc",
    text: "Car and house rental for an agency, with booking requests, a map of listings and Stripe payments.",
    links: [{ label: "Google Play", href: play("com.privateloc.app") }],
  },
];

function AppList({ apps }: { apps: App[] }) {
  return (
    <ul className="mt-6 divide-y divide-border border-y border-border">
      {apps.map((app) => (
        <li key={app.name} className="py-5">
          <h3 className="font-semibold text-ink mb-1">{app.name}</h3>
          <p className="text-sm text-ink-muted leading-relaxed mb-2">{app.text}</p>
          <div className="flex flex-wrap gap-x-5 gap-y-1">
            {app.links.map((link) => (
              <a key={link.href} href={link.href} target="_blank" rel="noopener noreferrer" className="text-sm text-accent-light hover:underline">
                {link.label}
              </a>
            ))}
          </div>
        </li>
      ))}
    </ul>
  );
}

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-20">
      <div className="flex items-center gap-5 mb-10">
        <Image src="/profile.png" alt="Bilal Fali" width={88} height={88} priority className="rounded-full border border-border object-cover shrink-0" />
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold text-ink leading-tight">I&apos;m Bilal Fali, and I write BiDev</h1>
          <p className="text-ink-muted mt-2">Flutter developer in M&apos;sila, Algeria</p>
        </div>
      </div>

      <div className="prose prose-invert max-w-none">
        <p>
          I have worked as a Flutter developer since October 2021, and at DevGate since February 2022. Most of my work is
          on ride-hailing, e-commerce and learning apps: live location, payments, notifications and the release process on
          Google Play and the App Store.
        </p>
        <p>
          Before that I studied computer science at the University of M&apos;sila, where I completed a bachelor&apos;s
          degree in 2019 and a master&apos;s degree in 2021.
        </p>

        <h2>My own apps</h2>
        <p>I build and publish these myself, under the name BiDev Apps on Google Play.</p>
      </div>

      <AppList apps={OWN_APPS} />

      <div className="prose prose-invert max-w-none mt-10">
        <h2>Apps I have worked on for others</h2>
        <p>These are published by the companies that own them.</p>
      </div>

      <AppList apps={OTHER_APPS} />

      <div className="prose prose-invert max-w-none mt-10">
        <h2>What BiDev is for</h2>
        <p>BiDev is my personal site for Flutter and Dart developers. You will find:</p>
        <ul>
          <li><Link href="/blog">Articles</Link> on architecture, state management, Firebase and new Flutter releases.</li>
          <li><Link href="/troubleshooting">Fixes</Link> for specific errors, such as Gradle build failures, CocoaPods errors and layout overflows.</li>
          <li><Link href="/tools">Free tools</Link> that run in your browser, such as a JSON to Dart converter.</li>
          <li><Link href="/flutter-interview-questions">Interview questions</Link> with explanations and code.</li>
        </ul>

        <h2>Found a mistake?</h2>
        <p>
          Flutter changes quickly, and an answer that was right last year can be wrong today. If something here is wrong
          or out of date, <Link href="/contact">tell me</Link> or leave a comment on the article.
        </p>

        <h2>Elsewhere</h2>
        <p>
          You can find me on{" "}
          {SOCIAL_LINKS.map((link, i) => (
            <span key={link.href}>
              {i > 0 && (i === SOCIAL_LINKS.length - 1 ? " and " : ", ")}
              <a href={link.href} target="_blank" rel="noopener noreferrer">{link.label}</a>
            </span>
          ))}
          . For freelance work or a partnership, use the <Link href="/contact">contact page</Link>.
        </p>
      </div>

      <div className="mt-10 flex flex-wrap gap-4">
        <Button href="/blog" size="md">Read the articles</Button>
        <Button href={PORTFOLIO_URL} variant="secondary" size="md">See my portfolio</Button>
      </div>
    </div>
  );
}
