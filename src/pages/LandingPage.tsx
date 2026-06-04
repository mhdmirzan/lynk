import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import Header from '@/components/Header';
import {
  UserPlus,
  Share2,
  Globe,
  ArrowRight,
  Briefcase,
  Stethoscope,
  Scale,
  GraduationCap,
  Code2,
  Building2,
  Network,
  Sparkles,
  ShieldCheck,
  TrendingUp,
  ChevronRight,
} from 'lucide-react';

const PROFESSIONALS = [
  { icon: Code2,        label: 'IT & Tech',    color: '#6366f1' },
  { icon: Scale,        label: 'Legal',        color: '#8b5cf6' },
  { icon: Stethoscope,  label: 'Healthcare',   color: '#06b6d4' },
  { icon: GraduationCap,label: 'Education',    color: '#10b981' },
  { icon: Building2,    label: 'Business',     color: '#f59e0b' },
  { icon: Briefcase,    label: 'Finance',      color: '#ec4899' },
  { icon: Globe,        label: 'Consulting',   color: '#3b82f6' },
  { icon: Sparkles,     label: 'Creative',     color: '#a78bfa' },
];

const STARTUP_FEATURES = [
  {
    icon: Network,
    title: 'One Professional Network',
    description:
      'A single unified platform where Sri Lankan professionals across every field—IT, law, medicine, education, and business—build and share their digital identity.',
  },
  {
    icon: ShieldCheck,
    title: 'Verified Digital Cards',
    description:
      'Each profile is a living digital business card. Share your experience, showcase projects, and let your work speak for itself—no paper needed.',
  },
  {
    icon: TrendingUp,
    title: 'Grow Your Reach',
    description:
      'Get discovered by clients, employers, and collaborators. Your Lynk profile is always on, always accessible, and always working for you.',
  },
];

const STEPS = [
  {
    icon: UserPlus,
    title: 'Create Your Card',
    description:
      'Sign up and build your full professional profile—bio, experience, projects, and skills.',
  },
  {
    icon: Share2,
    title: 'Share Your Link',
    description:
      'Get a single shareable link for your digital card. Share it anywhere, anytime.',
  },
  {
    icon: Globe,
    title: 'Get Discovered',
    description:
      'Appear in our professional network and let the right people find you.',
  },
];

export default function LandingPage() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg-base)' }}>
      <Header />

      {/* ===== HERO ===== */}
      <section
        className="relative min-h-screen flex items-center justify-center overflow-hidden"
        style={{ paddingTop: '80px' }}
      >
        {/* Background grid */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage: `
              linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px),
              linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)
            `,
            backgroundSize: '60px 60px',
          }}
        />
        {/* Radial glow */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: 'radial-gradient(ellipse 80% 60% at 50% 40%, rgba(255, 255, 255, 0.95) 0%, transparent 80%)',
          }}
        />

        <div className="relative z-10 text-center px-4 max-w-5xl mx-auto">
          {/* Eyebrow */}
          <div className="flex items-center justify-center mb-6 animate-fade-in">
            <span
              className="profession-badge"
              style={{ fontSize: '11px' }}
            >
              <Sparkles size={11} />
              Sri Lanka's Professional Network
            </span>
          </div>

          <h1
            className="text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-black mb-6 animate-fade-in-up"
            style={{
              color: 'var(--text-primary)',
              letterSpacing: '-0.04em',
              lineHeight: '1.0',
            }}
          >
            Your Digital
            <br />
            <span className="shimmer-text">Professional Card</span>
          </h1>

          <p
            className="text-base sm:text-md lg:text-xl mb-10 max-w-xl mx-auto animate-fade-in-up delay-100"
            style={{ color: 'var(--text-secondary)', lineHeight: 1.8 }}
          >
            Create a rich professional profile. Share your experience, projects
            and skills. Connect with professionals across 
            SriLanka.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 justify-center max-w-xs sm:max-w-none mx-auto w-full animate-fade-in-up delay-200">
            <button
              id="hero-cta-join"
              onClick={() => navigate(isAuthenticated ? '/profile' : '/signup')}
              className="btn-primary text-base px-8 py-4 flex items-center justify-center gap-2"
            >
              {isAuthenticated ? 'View My Profile' : 'Create Your Card'}
              <ArrowRight size={18} />
            </button>
            <button
              id="hero-cta-explore"
              onClick={() => {
                const el = document.getElementById('how-it-works');
                el?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="btn-secondary text-base px-8 py-4 flex items-center justify-center gap-2"
            >
              Learn More
              <ChevronRight size={18} />
            </button>
          </div>

          {/* Profession badges container - Edge-to-edge swiping on mobile */}
          <div className="w-full max-w-full overflow-hidden mt-16">
            <div className="flex flex-nowrap md:flex-wrap overflow-x-auto md:overflow-x-visible justify-start md:justify-center gap-2.5 px-4 md:px-0 pb-3 md:pb-0 animate-fade-in delay-300 no-scrollbar">
              {PROFESSIONALS.map(({ icon: Icon, label }) => (
                <div
                  key={label}
                  className="skill-tag flex items-center gap-2 px-4 py-2.5 text-sm font-medium cursor-default flex-shrink-0"
                >
                  <Icon size={14} style={{ color: 'var(--text-secondary)' }} />
                  <span>{label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ===== STARTUP IDEA SECTION ===== */}
      <section
        id="startup-idea"
        className="py-16 sm:py-28 px-4"
        style={{ background: 'var(--bg-surface)', borderTop: '1px solid var(--border-subtle)' }}
      >
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="text-center mb-20">
            <span
              className="profession-badge mb-4 inline-flex"
              style={{ fontSize: '11px' }}
            >
              The Vision
            </span>
            <h2
              className="text-2xl sm:text-4xl lg:text-5xl font-black mb-5"
              style={{ color: 'var(--text-primary)', letterSpacing: '-0.03em' }}
            >
              The Digital Home{' '}
              <span className="gradient-text">of Every Professional.</span>
            </h2>
            <p
              className="max-w-2xl mx-auto text-base sm:text-lg"
              style={{ color: 'var(--text-secondary)', lineHeight: 1.8 }}
            >
              Lynk is building Sri Lanka's first unified professional
              identity network—where a doctor, lawyer, engineer, and entrepreneur
              can all present themselves with equal depth and dignity.
            </p>
          </div>

          {/* Feature Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {STARTUP_FEATURES.map(({ icon: Icon, title, description }, i) => (
              <div
                key={i}
                className="card group cursor-default"
                style={{ animationDelay: `${i * 0.1}s` }}
              >
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center mb-5"
                  style={{
                    background: 'var(--bg-elevated)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  <Icon size={22} style={{ color: 'var(--accent-silver)' }} />
                </div>
                <h3
                  className="text-lg font-semibold mb-3"
                  style={{ color: 'var(--text-primary)', letterSpacing: '-0.02em' }}
                >
                  {title}
                </h3>
                <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  {description}
                </p>
              </div>
            ))}
          </div>

          {/* Hero Banner Image */}
          <div
            className="mt-16 max-w-4xl mx-auto rounded-2xl p-2"
            style={{
              background: 'var(--bg-card)'
            }}
          >
            <div className="overflow-hidden rounded-xl">
              <img
                src="/images/hero.jpg"
                alt="Lynk Vision Banner"
                className="w-full h-auto object-contain block"
              />
            </div>
          </div>

          {/* Large quote block */}
          <div
            className="mt-12 sm:mt-16 rounded-2xl p-6 sm:p-10 text-center"
            style={{
              background: 'linear-gradient(180deg, var(--border-subtle) 0%, transparent 100%)',
            }}
          >
            <p
              className="text-lg sm:text-2xl md:text-3xl font-bold mb-4"
              style={{ color: 'var(--text-primary)', letterSpacing: '-0.02em', lineHeight: 1.4 }}
            >
              "In a digital-first world, your online profile is your handshake."
            </p>
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
              — Lynk Founding Principle
            </p>
          </div>
        </div>
      </section>

      {/* ===== HOW IT WORKS ===== */}
      <section
        id="how-it-works"
        className="py-16 sm:py-28 px-4"
        style={{ background: 'var(--bg-base)' }}
      >
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <h2
              className="text-2xl sm:text-4xl font-black mb-4"
              style={{ color: 'var(--text-primary)', letterSpacing: '-0.03em' }}
            >
              How It <span className="gradient-text">Works</span>
            </h2>
            <p style={{ color: 'var(--text-secondary)' }}>Three steps to your digital professional identity</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {STEPS.map(({ icon: Icon, title, description }, i) => (
              <div key={i} className="card text-center group">
                <div
                  className="w-14 h-14 mx-auto mb-5 rounded-2xl flex items-center justify-center group-hover:scale-105 transition-transform"
                  style={{
                    background: 'var(--bg-elevated)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  <Icon size={26} style={{ color: 'var(--accent-silver)' }} />
                </div>
                <span
                  className="text-xs font-bold uppercase tracking-widest mb-2 block"
                  style={{ color: 'var(--text-muted)', letterSpacing: '0.1em' }}
                >
                  Step {i + 1}
                </span>
                <h3
                  className="text-base font-semibold mb-2"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {title}
                </h3>
                <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  {description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== CTA ===== */}
      <section
        className="py-16 sm:py-24 px-4"
        style={{ background: 'var(--bg-base)' }}
      >
        <div
          className="max-w-4xl mx-auto text-center p-8 sm:p-16 rounded-3xl"
          style={{
            background: 'linear-gradient(135deg, #111b30 0%, #0a0f1d 100%)',
            border: '1px solid rgba(99, 102, 241, 0.15)',
            boxShadow: '0 20px 40px rgba(10, 15, 29, 0.3)',
          }}
        >
          <h2
            className="text-2xl sm:text-4xl font-black mb-5"
            style={{ color: '#ffffff', letterSpacing: '-0.03em' }}
          >
            Ready to Build Your
            <br className="hidden sm:inline" />
            {' '}Digital Presence?
          </h2>
          <p className="mb-10 max-w-md mx-auto text-sm sm:text-base" style={{ color: '#cbd5e1', lineHeight: 1.8 }}>
            Join hundreds of Sri Lankan professionals showcasing their skills,
            experience and projects on Lynk.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center max-w-xs sm:max-w-none mx-auto w-full">
            <button
              id="cta-get-started"
              onClick={() => navigate(isAuthenticated ? '/profile' : '/signup')}
              className="btn-primary text-base px-10 py-4 flex items-center justify-center gap-2"
              style={{ background: '#ffffff', color: '#0f1e36' }}
            >
              {isAuthenticated ? 'View My Profile' : 'Create Your Free Card'}
              <ArrowRight size={18} />
            </button>
            {!isAuthenticated && (
              <button
                id="cta-signin"
                onClick={() => navigate('/login')}
                className="btn-secondary text-base px-10 py-4"
                style={{ borderColor: 'rgba(255,255,255,0.3)', color: '#ffffff' }}
              >
                Sign In
              </button>
            )}
          </div>
        </div>
      </section>

      {/* ===== FOOTER ===== */}
      <footer
        className="py-8 px-4"
        style={{ borderTop: '1px solid var(--border-subtle)' }}
      >
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div
              className="w-6 h-6 rounded-md flex items-center justify-center"
              style={{
                background: 'linear-gradient(135deg, #1e2d4a 0%, #0a0f1d 100%)',
                border: '1px solid rgba(99, 102, 241, 0.2)',
              }}
            >
              <Network size={12} className="text-white" style={{ color: '#ffffff' }} />
            </div>
            <span className="text-sm font-semibold tracking-tight" style={{ color: 'var(--text-secondary)', letterSpacing: '-0.02em' }}>
              Lynk
            </span>
          </div>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
            © {new Date().getFullYear()} Lynk. All rights reserved.
          </p>
          <div className="flex items-center gap-4 text-xs" style={{ color: 'var(--text-muted)' }}>
            <span>Privacy</span>
            <span>Terms</span>
            <span>Contact</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
