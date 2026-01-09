import { Link } from 'react-router-dom';
import { Zap, ArrowLeft } from 'lucide-react';

export default function Privacy() {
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

        <h1 className="text-3xl font-bold text-white mb-2">Privacy Policy</h1>
        <p className="text-dark-400 mb-8">Last updated: January 2025</p>

        <div className="prose prose-invert max-w-none space-y-8">
          <section>
            <h2 className="text-xl font-semibold text-white mb-4">1. Introduction</h2>
            <p className="text-dark-300 leading-relaxed">
              InstantLink ("we", "our", or "us") is committed to protecting your privacy. 
              This Privacy Policy explains how we collect, use, and safeguard your information 
              when you use our Instagram DM automation service.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-white mb-4">2. Information We Collect</h2>
            <p className="text-dark-300 leading-relaxed mb-4">We collect the following types of information:</p>
            <ul className="list-disc list-inside text-dark-300 space-y-2 ml-4">
              <li><strong className="text-white">Account Information:</strong> Email address, name, and password when you create an account</li>
              <li><strong className="text-white">Instagram Data:</strong> Username, profile picture, follower count, and posts (with your permission)</li>
              <li><strong className="text-white">Comment Data:</strong> Comments on your Instagram posts to detect trigger keywords</li>
              <li><strong className="text-white">Contact Information:</strong> Instagram usernames and interaction data of users who engage with your automations</li>
              <li><strong className="text-white">Usage Data:</strong> How you use our service, automation settings, and performance metrics</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-white mb-4">3. How We Use Your Information</h2>
            <ul className="list-disc list-inside text-dark-300 space-y-2 ml-4">
              <li>To provide and maintain our Instagram DM automation service</li>
              <li>To detect keywords in comments and trigger automated DMs</li>
              <li>To send direct messages on your behalf to users who comment trigger words</li>
              <li>To track and display automation performance analytics</li>
              <li>To communicate with you about your account and service updates</li>
              <li>To improve our service based on usage patterns</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-white mb-4">4. Instagram API Usage</h2>
            <p className="text-dark-300 leading-relaxed mb-4">
              We access Instagram through Meta's official APIs. Specifically, we use:
            </p>
            <ul className="list-disc list-inside text-dark-300 space-y-2 ml-4">
              <li><strong className="text-white">instagram_basic:</strong> To access your Instagram profile information</li>
              <li><strong className="text-white">instagram_manage_messages:</strong> To send and receive direct messages</li>
              <li><strong className="text-white">instagram_manage_comments:</strong> To read comments on your posts</li>
              <li><strong className="text-white">pages_messaging:</strong> Required by Meta for Instagram messaging functionality</li>
            </ul>
            <p className="text-dark-300 leading-relaxed mt-4">
              We only access the data necessary to provide our automation service. 
              We do not access your personal messages, private data, or data from accounts 
              you have not explicitly connected.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-white mb-4">5. Data Storage and Security</h2>
            <ul className="list-disc list-inside text-dark-300 space-y-2 ml-4">
              <li>All data is stored on secure, encrypted servers</li>
              <li>We use industry-standard security measures to protect your information</li>
              <li>Access to data is restricted to authorized personnel only</li>
              <li>We regularly review and update our security practices</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-white mb-4">6. Data Sharing</h2>
            <p className="text-dark-300 leading-relaxed">
              We do not sell, trade, or otherwise transfer your personal information to third parties. 
              We may share data only in the following circumstances:
            </p>
            <ul className="list-disc list-inside text-dark-300 space-y-2 ml-4 mt-4">
              <li>With service providers who assist in operating our service (hosting, analytics)</li>
              <li>To comply with legal obligations or respond to lawful requests</li>
              <li>To protect our rights, privacy, safety, or property</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-white mb-4">7. Your Rights</h2>
            <p className="text-dark-300 leading-relaxed mb-4">You have the right to:</p>
            <ul className="list-disc list-inside text-dark-300 space-y-2 ml-4">
              <li><strong className="text-white">Access:</strong> Request a copy of the data we hold about you</li>
              <li><strong className="text-white">Rectification:</strong> Request correction of inaccurate data</li>
              <li><strong className="text-white">Deletion:</strong> Request deletion of your data</li>
              <li><strong className="text-white">Portability:</strong> Request your data in a machine-readable format</li>
              <li><strong className="text-white">Withdraw Consent:</strong> Disconnect your Instagram account at any time</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-white mb-4">8. Data Retention</h2>
            <p className="text-dark-300 leading-relaxed">
              We retain your data for as long as your account is active or as needed to provide our services. 
              If you delete your account, we will delete your personal data within 30 days, 
              except for data we are required to retain for legal or business purposes.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-white mb-4">9. Data Deletion Request</h2>
            <p className="text-dark-300 leading-relaxed">
              To request deletion of your data:
            </p>
            <ul className="list-disc list-inside text-dark-300 space-y-2 ml-4 mt-4">
              <li>Go to Settings in your InstantLink account and click "Delete Account"</li>
              <li>Or email us at <a href="mailto:privacy@instantlink.app" className="text-primary-400 hover:underline">privacy@instantlink.app</a></li>
            </ul>
            <p className="text-dark-300 leading-relaxed mt-4">
              We will process your request within 30 days and confirm deletion via email.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-white mb-4">10. Cookies</h2>
            <p className="text-dark-300 leading-relaxed">
              We use essential cookies to maintain your session and preferences. 
              We do not use tracking cookies or third-party advertising cookies.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-white mb-4">11. Children's Privacy</h2>
            <p className="text-dark-300 leading-relaxed">
              Our service is not intended for users under 18 years of age. 
              We do not knowingly collect personal information from children.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-white mb-4">12. Changes to This Policy</h2>
            <p className="text-dark-300 leading-relaxed">
              We may update this Privacy Policy from time to time. 
              We will notify you of any changes by posting the new policy on this page 
              and updating the "Last updated" date.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-white mb-4">13. Contact Us</h2>
            <p className="text-dark-300 leading-relaxed">
              If you have questions about this Privacy Policy or our data practices, contact us at:
            </p>
            <ul className="text-dark-300 mt-4 ml-4">
              <li>Email: <a href="mailto:privacy@instantlink.app" className="text-primary-400 hover:underline">privacy@instantlink.app</a></li>
            </ul>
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
