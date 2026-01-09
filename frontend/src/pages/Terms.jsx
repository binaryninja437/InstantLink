import { Link } from 'react-router-dom';
import { Zap, ArrowLeft } from 'lucide-react';

export default function Terms() {
  return (
    <div className="min-h-screen bg-dark-950">
      {/* Header */}
      <header className="border-b border-dark-800">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center gap-4">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg instagram-gradient flex items-center justify-center">
              <Zap className="w-5 h-5 text-white" />
            </div>
            <span className="text-lg font-bold text-white">InstantLink</span>
          </Link>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-4xl mx-auto px-4 py-12">
        <Link to="/" className="inline-flex items-center gap-2 text-dark-400 hover:text-white mb-8">
          <ArrowLeft className="w-4 h-4" />
          Back to home
        </Link>

        <h1 className="text-3xl font-bold text-white mb-2">Terms of Service</h1>
        <p className="text-dark-400 mb-8">Last updated: January 2025</p>

        <div className="prose prose-invert max-w-none space-y-8">
          <section>
            <h2 className="text-xl font-semibold text-white mb-4">1. Acceptance of Terms</h2>
            <p className="text-dark-300 leading-relaxed">
              By accessing or using InstantLink ("Service"), you agree to be bound by these Terms of Service. 
              If you do not agree to these terms, do not use the Service.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-white mb-4">2. Description of Service</h2>
            <p className="text-dark-300 leading-relaxed">
              InstantLink is an Instagram DM automation platform that allows users to automatically 
              send direct messages to followers who comment specific keywords on their Instagram posts.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-white mb-4">3. Account Requirements</h2>
            <ul className="list-disc list-inside text-dark-300 space-y-2 ml-4">
              <li>You must be at least 18 years old to use this Service</li>
              <li>You must have a valid Instagram Business or Creator account</li>
              <li>You must have a Facebook Page connected to your Instagram account</li>
              <li>You are responsible for maintaining the security of your account</li>
              <li>You are responsible for all activities that occur under your account</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-white mb-4">4. Acceptable Use</h2>
            <p className="text-dark-300 leading-relaxed mb-4">You agree NOT to use the Service to:</p>
            <ul className="list-disc list-inside text-dark-300 space-y-2 ml-4">
              <li>Send spam, unsolicited messages, or promotional content without consent</li>
              <li>Harass, abuse, or harm other users</li>
              <li>Violate Instagram's Terms of Use or Community Guidelines</li>
              <li>Send misleading, fraudulent, or deceptive messages</li>
              <li>Distribute malware, viruses, or harmful code</li>
              <li>Collect personal information without consent</li>
              <li>Impersonate others or misrepresent your identity</li>
              <li>Violate any applicable laws or regulations</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-white mb-4">5. Instagram Compliance</h2>
            <p className="text-dark-300 leading-relaxed">
              You acknowledge that InstantLink operates within Instagram's API guidelines. 
              You are responsible for ensuring your use of the Service complies with Instagram's 
              Terms of Use and Platform Policy. We are not responsible for any actions Instagram 
              takes against your account.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-white mb-4">6. Rate Limits</h2>
            <p className="text-dark-300 leading-relaxed">
              Instagram enforces rate limits on messaging (approximately 200 DMs per hour per account). 
              Our Service respects these limits. You understand that message delivery may be delayed 
              during high-volume periods to comply with platform restrictions.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-white mb-4">7. Pricing and Payment</h2>
            <ul className="list-disc list-inside text-dark-300 space-y-2 ml-4">
              <li>Free tier includes 1,000 DMs per month with InstantLink branding</li>
              <li>Paid plans are billed monthly or annually</li>
              <li>All fees are non-refundable unless required by law</li>
              <li>We may change pricing with 30 days notice</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-white mb-4">8. Termination</h2>
            <p className="text-dark-300 leading-relaxed">
              We may suspend or terminate your account at any time for violations of these terms 
              or for any other reason at our discretion. You may cancel your account at any time 
              through your account settings.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-white mb-4">9. Disclaimer of Warranties</h2>
            <p className="text-dark-300 leading-relaxed">
              THE SERVICE IS PROVIDED "AS IS" WITHOUT WARRANTIES OF ANY KIND. 
              WE DO NOT GUARANTEE THAT THE SERVICE WILL BE UNINTERRUPTED, ERROR-FREE, 
              OR THAT MESSAGES WILL ALWAYS BE DELIVERED.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-white mb-4">10. Limitation of Liability</h2>
            <p className="text-dark-300 leading-relaxed">
              TO THE MAXIMUM EXTENT PERMITTED BY LAW, INSTANTLINK SHALL NOT BE LIABLE FOR ANY 
              INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES, INCLUDING 
              LOST PROFITS, LOST DATA, OR LOSS OF GOODWILL.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-white mb-4">11. Changes to Terms</h2>
            <p className="text-dark-300 leading-relaxed">
              We may modify these terms at any time. Continued use of the Service after changes 
              constitutes acceptance of the new terms.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-white mb-4">12. Contact</h2>
            <p className="text-dark-300 leading-relaxed">
              For questions about these Terms, contact us at:{' '}
              <a href="mailto:legal@instantlink.app" className="text-primary-400 hover:underline">
                legal@instantlink.app
              </a>
            </p>
          </section>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-dark-800 py-8 px-4 mt-12">
        <div className="max-w-4xl mx-auto text-center text-dark-500 text-sm">
          © 2025 InstantLink. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
