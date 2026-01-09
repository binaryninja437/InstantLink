import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Zap, MessageCircle, TrendingUp, Clock, Check,
  ArrowRight, Instagram, Sparkles, Shield, Loader2, CheckCircle
} from 'lucide-react';

export default function Landing() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleWaitlist = async (e) => {
    e.preventDefault();
    if (!email) return;

    setLoading(true);
    try {
      // Using Formspree - replace YOUR_FORM_ID with actual ID
      const response = await fetch('https://formspree.io/f/meeejqok', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, source: 'landing_page' })
      });

      if (response.ok) {
        setSubmitted(true);
        setEmail('');
      }
    } catch (error) {
      console.error('Waitlist error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-dark-950">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 glass safe-top">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl instagram-gradient flex items-center justify-center">
              <Zap className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold text-white">InstantLink</span>
          </div>

          <div className="flex items-center gap-3">
            <Link to="/login" className="btn-ghost">
              Login
            </Link>
            <Link to="/register" className="btn-primary">
              Get Started
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary-500/10 border border-primary-500/20 mb-6">
            <Sparkles className="w-4 h-4 text-primary-400" />
            <span className="text-sm text-primary-400">The fastest way to monetize your Reels</span>
          </div>

          <h1 className="text-4xl md:text-6xl font-bold text-white mb-6 leading-tight">
            Turn Instagram Comments into{' '}
            <span className="text-gradient-instagram">Instant DMs</span>
          </h1>

          <p className="text-xl text-dark-400 mb-8 max-w-2xl mx-auto">
            Stop losing sales to "Link in bio". When fans comment your keyword,
            we DM them the link automatically. Setup takes 30 seconds.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/register" className="btn-instagram btn-lg w-full sm:w-auto">
              <Instagram className="w-5 h-5" />
              Start Free Trial
              <ArrowRight className="w-5 h-5" />
            </Link>
            <Link to="/login" className="btn-secondary btn-lg w-full sm:w-auto">
              I have an account
            </Link>
          </div>

          <p className="mt-4 text-sm text-dark-500">
            Free for up to 1,000 DMs/month • No credit card required
          </p>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 px-4 bg-dark-900/50">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-white text-center mb-12">
            How It Works
          </h2>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                step: '1',
                title: 'Post Your Reel',
                description: 'Create your content as usual. Tell followers to "Comment LINK for the product"',
                icon: Instagram
              },
              {
                step: '2',
                title: 'Fans Comment',
                description: 'When someone comments your keyword (even "I want the link!"), we detect it instantly',
                icon: MessageCircle
              },
              {
                step: '3',
                title: 'Auto-DM Sent',
                description: 'We send them a DM with your link within seconds. More clicks, more sales.',
                icon: Zap
              }
            ].map((item, i) => (
              <div key={i} className="card text-center">
                <div className="w-12 h-12 rounded-full instagram-gradient flex items-center justify-center mx-auto mb-4">
                  <item.icon className="w-6 h-6 text-white" />
                </div>
                <div className="text-sm text-primary-400 font-medium mb-2">Step {item.step}</div>
                <h3 className="text-xl font-semibold text-white mb-2">{item.title}</h3>
                <p className="text-dark-400">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-white text-center mb-4">
            Why Creators Love Us
          </h2>
          <p className="text-dark-400 text-center mb-12 max-w-2xl mx-auto">
            Built for creators, not enterprises. No flow builders, no complexity.
          </p>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                icon: Clock,
                title: '30-Second Setup',
                description: 'Get a notification when you post, paste your link, add a keyword. Done.'
              },
              {
                icon: Sparkles,
                title: 'Smart Keywords',
                description: 'Our AI understands "I need that dress!" even if your keyword is just "DRESS"'
              },
              {
                icon: TrendingUp,
                title: '3x More Clicks',
                description: 'DMs have 80% open rates vs 5% for "Link in bio". Math is math.'
              },
              {
                icon: Shield,
                title: '100% Meta Safe',
                description: 'We use official Instagram APIs. No bots, no risk of account bans.'
              },
              {
                icon: MessageCircle,
                title: 'Lead Capture',
                description: 'Collect emails in DMs. Build your list while you sleep.'
              },
              {
                icon: Zap,
                title: 'Viral-Ready',
                description: 'Handle 200+ comments per hour with smart queuing. We scale with you.'
              }
            ].map((feature, i) => (
              <div key={i} className="card-hover">
                <feature.icon className="w-8 h-8 text-primary-400 mb-4" />
                <h3 className="text-lg font-semibold text-white mb-2">{feature.title}</h3>
                <p className="text-dark-400 text-sm">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="py-20 px-4 bg-dark-900/50">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-white text-center mb-4">
            Simple Pricing
          </h2>
          <p className="text-dark-400 text-center mb-12">
            Start free. Upgrade when you grow.
          </p>

          <div className="grid md:grid-cols-2 gap-8">
            {/* Free Plan */}
            <div className="card">
              <h3 className="text-xl font-semibold text-white mb-2">Free</h3>
              <div className="text-4xl font-bold text-white mb-1">₹0</div>
              <p className="text-dark-500 mb-6">forever</p>

              <ul className="space-y-3 mb-6">
                {[
                  '1,000 DMs per month',
                  '1,000 Contacts',
                  '5 Automations',
                  'Smart keyword matching',
                  'InstantLink branding in DMs'
                ].map((item, i) => (
                  <li key={i} className="flex items-center gap-2 text-dark-300">
                    <Check className="w-4 h-4 text-green-400" />
                    {item}
                  </li>
                ))}
              </ul>

              <Link to="/register" className="btn-secondary w-full">
                Get Started Free
              </Link>
            </div>

            {/* Pro Plan */}
            <div className="card border-primary-500/50 relative overflow-hidden">
              <div className="absolute top-0 right-0 bg-primary-500 text-white text-xs font-medium px-3 py-1 rounded-bl-lg">
                POPULAR
              </div>

              <h3 className="text-xl font-semibold text-white mb-2">Pro</h3>
              <div className="flex items-baseline gap-2 mb-1">
                <span className="text-4xl font-bold text-white">₹499</span>
                <span className="text-dark-400 line-through">₹799</span>
              </div>
              <p className="text-dark-500 mb-6">per month</p>

              <ul className="space-y-3 mb-6">
                {[
                  'Unlimited DMs',
                  'Unlimited Contacts',
                  'Unlimited Automations',
                  'No branding',
                  'Priority support',
                  'Analytics dashboard',
                  'Email lead capture'
                ].map((item, i) => (
                  <li key={i} className="flex items-center gap-2 text-dark-300">
                    <Check className="w-4 h-4 text-primary-400" />
                    {item}
                  </li>
                ))}
              </ul>

              <Link to="/register" className="btn-primary w-full">
                Start 7-Day Trial
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* CTA / Waitlist */}
      <section className="py-20 px-4">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
            Stop Losing Sales to "Link in Bio"
          </h2>
          <p className="text-xl text-dark-400 mb-8">
            Join 1,000+ creators on the waitlist for early access
          </p>

          {submitted ? (
            <div className="flex items-center justify-center gap-3 p-6 rounded-2xl bg-green-500/10 border border-green-500/30">
              <CheckCircle className="w-8 h-8 text-green-400" />
              <div className="text-left">
                <p className="text-lg font-semibold text-white">You're on the list! 🎉</p>
                <p className="text-green-400">We'll email you when we launch.</p>
              </div>
            </div>
          ) : (
            <form onSubmit={handleWaitlist} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                className="input flex-1"
                required
              />
              <button
                type="submit"
                disabled={loading}
                className="btn-instagram whitespace-nowrap"
              >
                {loading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <>
                    Join Waitlist
                    <ArrowRight className="w-5 h-5" />
                  </>
                )}
              </button>
            </form>
          )}

          <p className="mt-4 text-sm text-dark-500">
            Free early access • No spam, ever
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-dark-800 py-8 px-4">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg instagram-gradient flex items-center justify-center">
              <Zap className="w-5 h-5 text-white" />
            </div>
            <span className="text-lg font-bold text-white">InstantLink</span>
          </div>

          <div className="flex items-center gap-6 text-sm text-dark-400">
            <Link to="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link>
            <Link to="/terms" className="hover:text-white transition-colors">Terms of Service</Link>
          </div>

          <p className="text-dark-500 text-sm">
            © 2025 InstantLink. Built with ❤️ for creators.
          </p>
        </div>
      </footer>
    </div>
  );
}
