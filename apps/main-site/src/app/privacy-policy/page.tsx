import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
export const metadata: Metadata = pageMetadata({ title: "Privacy Policy", description: "Privacy policy for bidev.dev.", path: "/privacy-policy" });
export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-20">
      <h1 className="text-4xl font-bold text-ink mb-2">Privacy Policy</h1>
      <p className="text-ink-faint text-sm mb-10">Last updated: November 29, 2026</p>
      <div className="prose prose-invert max-w-none">
        <h2>Data Collection</h2>
        <p>We may receive standard hosting and security logs, including IP address, browser information, requested pages, and timestamps, for operating and protecting the site. Analytics and monitoring providers may process usage data as described below.</p>
        <h2>Developer Tools</h2>
        <p>Interactive tools on bidev.dev process their inputs in the browser whenever possible. Inputs are not submitted to our application servers by those tools; however, third-party scripts and normal page analytics may still receive standard browser request data.</p>
        <h2>Cookies</h2>
        <p>Google Analytics, Microsoft Clarity, and advertising-related services may use cookies or similar identifiers depending on your region and consent choices. If you subscribe to the newsletter, we store your email address to send the newsletters you requested. You can unsubscribe at any time. If you use the contact form, we store your name, email address and message so we can reply.</p>
        <h2>Advertising</h2>
        <p>We use Google AdSense to display advertisements. Google may use cookies to serve ads based on your visit. See Google's <a href="https://policies.google.com/technologies/ads" target="_blank" rel="noopener noreferrer">privacy policy</a> for details.</p>
        <h2>Contact</h2>
        <p>For privacy questions: <a href="mailto:bilalfali60@gmail.com">bilalfali60@gmail.com</a></p>
      </div>
    </div>
  );
}
