import type { Metadata } from "next";
import { SITE_BASE_URL, SITE_NAME } from "@/lib/constants";
import Link from "next/link"

export const metadata: Metadata = {
  title: "Privacy Policy — PetVitals",
  description: "PetVitals privacy policy. Learn how we collect, use, and protect your data.",
  alternates: { canonical: `${SITE_BASE_URL}/privacy` },
  openGraph: {
    title: "Privacy Policy | PetVitals",
    description: "Learn how PetVitals collects, uses, and protects your data.",
    url: `${SITE_BASE_URL}/privacy`,
    siteName: SITE_NAME,
    type: "website",
  },
  robots: { index: false, follow: true },
};

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b">
        <div className="max-w-3xl mx-auto px-4 h-14 flex items-center gap-2">
          <Link href="/" className="text-sm text-muted-foreground hover:text-foreground">&larr; Back to Home</Link>
          <div className="font-bold tracking-tight ml-2">PetVitals</div>
        </div>
      </header>
      <main className="flex-1 max-w-3xl mx-auto px-4 py-12 w-full">
        <h1 className="text-3xl font-bold mb-8">Privacy Policy</h1>
        <p className="text-sm text-muted-foreground mb-8">Last updated: December 9, 2026</p>

        <div className="prose prose-sm max-w-none space-y-6 text-foreground/80">
          <section>
            <h2 className="text-lg font-semibold text-foreground mb-2">1. Information We Collect</h2>
            <p>When you create an account on PetVitals, we collect the email address and name you provide. When you add pets, we store the pet profile information you enter (name, species, breed, weight, birth date, activity level, and body condition score). We also store weight logs, feeding logs, and toxicity search queries associated with your account.</p>
            <p className="mt-2">Newsletter signup collects your email address, selected topic, signup source, and page path. When the newsletter service is enabled, Brevo processes these details to send a confirmation email and manage confirmed subscriptions. An email signup request is separate from cookie consent. We do not send your email address to Google Analytics.</p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-foreground mb-2">2. How We Use Your Information</h2>
            <p>We use your information to provide and improve PetVitals: account access, pet records, calculations, and newsletters you choose to receive. We do not sell or rent your personal data. Our email service processes newsletter data on our behalf, not for unrelated third-party marketing.</p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-foreground mb-2">3. Data Storage and Security</h2>
            <p>Your data is stored securely and access is protected by industry-standard encryption. We implement reasonable security measures to protect against unauthorized access, alteration, or destruction of your personal information.</p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-foreground mb-2">4. Cookies &amp; Advertising</h2>
            <p>We use essential cookies to maintain your login session and remember your language preference. These cookies are necessary for the website to function.</p>
            <p className="mt-2">Google Analytics loads after you choose Accept All. Custom analytics events include page paths and interaction details, not newsletter email addresses. You can change your choice using Cookie settings at the bottom of the page.</p>
            <p className="mt-2">With analytics consent, we also recognize referrals from selected AI services using the referring domain or a recognized campaign source. A short-lived browser-session record links that source and the landing page path to later downloads, tool use, and commercial clicks for up to 30 minutes. This custom record does not retain full referring URLs, page query strings, or AI prompts. Withdrawing consent clears this record and stops these custom events. Missing referral information means some AI visits cannot be identified.</p>
            <p className="mt-4">AdSense advertising is currently paused. The site retains a verification tag and seller file; neither displays ads. Google Analytics receives analytics consent only, not consent for advertising storage or personalization.</p>
            <p className="mt-2">If you choose Accept All, we also load Impact.com for optional partner-link attribution. Some clearly marked partner links may themselves contain a tracking identifier and lead to a provider with its own privacy policy. Changing to Essential Only reloads the site without optional scripts. It does not delete cookies previously stored by a third party.</p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-foreground mb-2">5. Your Rights</h2>
            <p>You can access, update, or delete your pet data at any time through your dashboard. To delete your entire account and all associated data, please contact us at the email address below. We will process your request within 30 days.</p>
            <p className="mt-2">Newsletters require email confirmation first. Use the unsubscribe link in any newsletter to stop marketing emails, or contact us about newsletter data deletion. Do not send medical emergencies through the newsletter or editorial email.</p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-foreground mb-2">6. Children's Privacy</h2>
            <p>PetVitals is not intended for children under 13. We do not knowingly collect information from children under 13.</p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-foreground mb-2">7. Changes to This Policy</h2>
            <p>We may update this privacy policy from time to time. We will notify users of significant changes by posting a notice on our website.</p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-foreground mb-2">8. Contact Us</h2>
            <p>If you have questions about this privacy policy, please contact us at:</p>
            <p className="mt-2"><strong>Email:</strong> henrygxy@gmail.com</p>
          </section>
        </div>
      </main>
      <footer className="border-t py-6 text-center text-xs text-muted-foreground">
        <div className="max-w-3xl mx-auto px-4">&copy; 2026 PetVitals. All rights reserved.</div>
      </footer>
    </div>
  );
}
