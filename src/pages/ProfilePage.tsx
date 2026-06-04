import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { trpc } from '@/providers/trpc';
import Header from '@/components/Header';
import Avatar from '@/components/Avatar';
import {
  MapPin,
  Phone,
  Pencil,
  Share2,
  LogOut,
  Loader2,
  ArrowLeft,
  Mail,
  Globe,
  ExternalLink,
  Briefcase,
  FolderGit2,
  CheckCircle2,
  Users,
  Copy,
  Building2,
} from 'lucide-react';

function LinkedinIcon({ size = 16, className = "" }: { size?: number; className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect width="4" height="12" x="2" y="9" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  );
}

function TwitterIcon({ size = 16, className = "" }: { size?: number; className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z" />
    </svg>
  );
}

function GithubIcon({ size = 16, className = "" }: { size?: number; className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
      <path d="M9 18c-4.51 2-5-2-7-2" />
    </svg>
  );
}

function InstagramIcon({ size = 16, className = "" }: { size?: number; className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

function FacebookIcon({ size = 16, className = "" }: { size?: number; className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  );
}

function SocialIcon({ type }: { type: string }) {
  const icons: Record<string, React.ReactNode> = {
    linkedin:  <LinkedinIcon  size={16} />,
    twitter:   <TwitterIcon   size={16} />,
    github:    <GithubIcon    size={16} />,
    instagram: <InstagramIcon size={16} />,
    facebook:  <FacebookIcon  size={16} />,
    website:   <Globe         size={16} />,
  };
  return <>{icons[type] ?? <Globe size={16} />}</>;
}



export default function ProfilePage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user, isAuthenticated, isLoading: authLoading, logout } = useAuth();
  const [copied, setCopied] = useState(false);

  const profileId = searchParams.get('id');
  const targetId = profileId || user?.id;

  const { data: profile, isLoading: profileLoading } = trpc.profile.getById.useQuery(
    { id: targetId! },
    { enabled: !!targetId, retry: false }
  );

  const isOwnProfile = isAuthenticated && user?.id === targetId;

  useEffect(() => {
    if (!authLoading && !isAuthenticated && !profileId) {
      navigate('/login');
    }
  }, [authLoading, isAuthenticated, profileId, navigate]);

  if (authLoading || profileLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--bg-base)' }}>
        <Loader2 className="w-8 h-8 animate-spin" style={{ color: 'var(--text-muted)' }} />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4" style={{ background: 'var(--bg-base)' }}>
        <p style={{ color: 'var(--text-muted)' }}>Profile not found</p>
        <button onClick={() => navigate('/')} className="btn-primary">Go Home</button>
      </div>
    );
  }

  const handleShare = async () => {
    const url = `${window.location.origin}/profile?id=${profile.id}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      const input = document.createElement('input');
      input.value = url;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const socialLinks = (profile as any).socialLinks || {};
  const experience  = (profile as any).experience  || [];
  const projects    = (profile as any).projects    || [];
  const contactDetails = (profile as any).contactDetails || {};
  const profession  = (profile as any).profession;
  const coverUrl    = (profile as any).coverUrl;

  const activeSocials = Object.entries(socialLinks).filter(([, v]) => !!v);

  return (
    <div className="min-h-screen pb-24 transition-colors duration-200" style={{ background: 'var(--bg-base)' }}>
      <Header />

      <div className="max-w-3xl mx-auto px-4 pt-20">
        {/* Back button */}
        {!isOwnProfile && (
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2 mb-6 transition-colors"
            style={{ color: 'var(--text-muted)' }}
            onMouseEnter={(e) => (e.currentTarget as HTMLElement).style.color = 'var(--text-primary)'}
            onMouseLeave={(e) => (e.currentTarget as HTMLElement).style.color = 'var(--text-muted)'}
          >
            <ArrowLeft size={16} />
            <span className="text-sm font-medium">Back</span>
          </button>
        )}

        {/* ===== HERO CARD ===== */}
        <div
          className="rounded-2xl overflow-hidden mb-5 transition-colors duration-200"
          style={{
            background: 'var(--bg-card)',
            border: '1px solid var(--border-subtle)',
            boxShadow: 'var(--glow-card)',
          }}
        >
          {/* Cover */}
          <div
            className="h-44 relative bg-cover bg-center transition-all duration-300"
            style={{
              backgroundImage: coverUrl 
                ? `url(${coverUrl})`
                : `
                  radial-gradient(circle at 30% 50%, rgba(255,255,255,0.03) 0%, transparent 60%),
                  linear-gradient(135deg, var(--accent-silver) 0%, var(--bg-elevated) 100%)
                `,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }}
          >
            {/* Grid texture overlay (subtle in dark mode, hidden in light) */}
            <div
              className="absolute inset-0 opacity-10"
              style={{
                backgroundImage: `
                  linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px),
                  linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)
                `,
                backgroundSize: '30px 30px',
              }}
            />
            {isOwnProfile && (
              <button
                onClick={() => navigate('/profile/edit')}
                className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white shadow-lg flex items-center justify-center transition-transform hover:scale-105 border border-gray-100 group"
                style={{ zIndex: 20 }}
                title="Edit Cover Banner"
              >
                <Pencil size={15} className="text-[#1a73e8] group-hover:text-[#1557b0] transition-colors" />
              </button>
            )}
          </div>

          {/* Avatar + basic info */}
          <div className="px-6 pb-6">
            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 -mt-16 mb-5">
              {/* Avatar (Circular white-bordered frame overlapping cover edge) */}
              <div
                className="w-32 h-32 rounded-full flex-shrink-0 relative z-10 overflow-hidden"
                style={{
                  border: '5px solid var(--bg-surface)',
                  boxShadow: 'var(--glow-hover)',
                }}
              >
                <Avatar name={profile.name || 'U'} avatarUrl={profile.avatarUrl} size={128} className="rounded-full w-full h-full" />
              </div>

              {/* Action buttons */}
              <div className="flex gap-2.5 items-center relative z-10 mb-2">
                {isOwnProfile ? (
                  <>
                    <button
                      onClick={handleShare}
                      className="btn-primary flex items-center gap-1.5 text-sm px-6 py-2.5"
                    >
                      {copied ? <CheckCircle2 size={14} /> : <Copy size={14} />}
                      {copied ? 'Copied!' : 'Share'}
                    </button>
                    <button
                      onClick={() => navigate('/profile/edit')}
                      className="w-10 h-10 rounded-full flex items-center justify-center transition-all duration-200 border bg-transparent"
                      style={{
                        borderColor: 'var(--border-strong)',
                        color: 'var(--text-secondary)',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = 'var(--border-subtle)';
                        e.currentTarget.style.color = 'var(--text-primary)';
                        e.currentTarget.style.transform = 'scale(1.05)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = 'transparent';
                        e.currentTarget.style.color = 'var(--text-secondary)';
                        e.currentTarget.style.transform = 'scale(1)';
                      }}
                      title="Edit Profile"
                    >
                      <Pencil size={16} />
                    </button>
                  </>
                ) : (
                  <button
                    onClick={handleShare}
                    className="btn-secondary flex items-center gap-1.5 text-sm px-4 py-2"
                  >
                    <Share2 size={14} />
                    Share Profile
                  </button>
                )}
              </div>
            </div>

            {/* Name + profession */}
            <div className="mb-4">
              {profession && (
                <span className="profession-badge mb-3 inline-flex">{profession}</span>
              )}
              <h1
                className="text-2xl sm:text-3xl font-black mb-1"
                style={{ color: 'var(--text-primary)', letterSpacing: '-0.03em' }}
              >
                {profile.name}
              </h1>
              {profile.title && (
                <p className="text-base font-medium" style={{ color: 'var(--text-secondary)' }}>
                  {profile.title}
                </p>
              )}
            </div>

            {/* Location & contact inline */}
            <div className="flex flex-wrap gap-4 text-sm" style={{ color: 'var(--text-muted)' }}>
              {profile.location && (
                <div className="flex items-center gap-1.5">
                  <MapPin size={13} />
                  {profile.location}
                </div>
              )}
              {profile.phone && (
                <a href={`tel:${profile.phone}`} className="flex items-center gap-1.5 hover:text-gray-300 transition-colors" style={{ color: 'var(--text-muted)' }}>
                  <Phone size={13} />
                  {profile.phone}
                </a>
              )}
              {profile.email && (
                <a href={`mailto:${profile.email}`} className="flex items-center gap-1.5 hover:text-gray-300 transition-colors" style={{ color: 'var(--text-muted)' }}>
                  <Mail size={13} />
                  {profile.email}
                </a>
              )}
            </div>

            {/* Social links */}
            {activeSocials.length > 0 && (
              <div className="flex gap-2 mt-4 flex-wrap">
                {activeSocials.map(([type, url]) => (
                  <a
                    key={type}
                    href={url as string}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="social-btn"
                    title={type}
                  >
                    <SocialIcon type={type} />
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>



        {/* ===== BIO ===== */}
        {profile.bio && (
          <div
            className="rounded-2xl p-6 mb-5"
            style={{
              background: 'var(--bg-card)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            <h2 className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: 'var(--text-muted)', letterSpacing: '0.1em' }}>
              About
            </h2>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)', lineHeight: '1.8' }}>
              {profile.bio}
            </p>
          </div>
        )}

        {/* ===== SKILLS ===== */}
        {profile.skills && profile.skills.length > 0 && (
          <div
            className="rounded-2xl p-6 mb-5"
            style={{
              background: 'var(--bg-card)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            <h2 className="text-xs font-bold uppercase tracking-widest mb-4" style={{ color: 'var(--text-muted)', letterSpacing: '0.1em' }}>
              Skills & Expertise
            </h2>
            <div className="flex flex-wrap gap-2">
              {profile.skills.map((skill, i) => (
                <span key={i} className="skill-tag">
                  {skill}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* ===== EXPERIENCE ===== */}
        {experience.length > 0 && (
          <div
            className="rounded-2xl p-6 mb-5"
            style={{
              background: 'var(--bg-card)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            <h2 className="text-xs font-bold uppercase tracking-widest mb-5 flex items-center gap-2" style={{ color: 'var(--text-muted)', letterSpacing: '0.1em' }}>
              <Briefcase size={13} style={{ color: 'var(--text-secondary)' }} />
              Experience
            </h2>
            <div className="space-y-0">
              {experience.map((exp: any, i: number) => (
                <div key={i} className="flex gap-4">
                  {/* Timeline */}
                  <div className="flex flex-col items-center">
                    <div className="timeline-dot" />
                    {i < experience.length - 1 && <div className="timeline-line flex-1" />}
                  </div>
                  {/* Content */}
                  <div className="pb-6 flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 flex-wrap mb-1">
                      <div>
                        <p className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>
                          {exp.role}
                        </p>
                        <p className="text-sm flex items-center gap-1.5" style={{ color: 'var(--text-muted)' }}>
                          <Building2 size={12} />
                          {exp.company}
                        </p>
                      </div>
                      <span
                        className="text-xs px-2.5 py-1 rounded-full flex-shrink-0"
                        style={{
                          background: 'var(--border-subtle)',
                          border: '1px solid var(--border-subtle)',
                          color: 'var(--text-muted)',
                        }}
                      >
                        {exp.period}
                      </span>
                    </div>
                    {exp.description && (
                      <p className="text-xs leading-relaxed mt-2" style={{ color: 'var(--text-muted)', lineHeight: '1.7' }}>
                        {exp.description}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ===== PROJECTS ===== */}
        {projects.length > 0 && (
          <div
            className="rounded-2xl p-6 mb-5"
            style={{
              background: 'var(--bg-card)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            <h2 className="text-xs font-bold uppercase tracking-widest mb-5 flex items-center gap-2" style={{ color: 'var(--text-muted)', letterSpacing: '0.1em' }}>
              <FolderGit2 size={13} style={{ color: 'var(--text-secondary)' }} />
              Projects
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {projects.map((proj: any, i: number) => (
                <div
                  key={i}
                  className="p-4 rounded-xl transition-all duration-200 group"
                  style={{
                    background: 'var(--bg-elevated)',
                    border: '1px solid var(--border-subtle)',
                  }}
                  onMouseEnter={(e) => {
                    (e.currentTarget as HTMLElement).style.borderColor = 'var(--border-strong)';
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget as HTMLElement).style.borderColor = 'var(--border-subtle)';
                  }}
                >
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <h3 className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>
                      {proj.name}
                    </h3>
                    {proj.link && (
                      <a
                        href={proj.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-shrink-0 transition-colors"
                        style={{ color: 'var(--text-muted)' }}
                        onMouseEnter={(e) => (e.currentTarget as HTMLElement).style.color = 'var(--text-primary)'}
                        onMouseLeave={(e) => (e.currentTarget as HTMLElement).style.color = 'var(--text-muted)'}
                      >
                        <ExternalLink size={13} />
                      </a>
                    )}
                  </div>
                  {proj.description && (
                    <p className="text-xs leading-relaxed mb-3" style={{ color: 'var(--text-muted)' }}>
                      {proj.description}
                    </p>
                  )}
                  {proj.techStack && proj.techStack.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {proj.techStack.map((tech: string, j: number) => (
                        <span
                          key={j}
                          className="text-xs px-2 py-0.5 rounded-full"
                          style={{
                            background: 'var(--border-subtle)',
                            border: '1px solid var(--border-subtle)',
                            color: 'var(--text-muted)',
                          }}
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ===== CONTACT DETAILS ===== */}
        {(contactDetails.email || contactDetails.address || contactDetails.website || contactDetails.calendar) && (
          <div
            className="rounded-2xl p-6 mb-5"
            style={{
              background: 'var(--bg-card)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            <h2 className="text-xs font-bold uppercase tracking-widest mb-4" style={{ color: 'var(--text-muted)', letterSpacing: '0.1em' }}>
              Contact
            </h2>
            <div className="space-y-3">
              {contactDetails.email && (
                <a
                  href={`mailto:${contactDetails.email}`}
                  className="flex items-center gap-3 text-sm group transition-colors"
                  style={{ color: 'var(--text-secondary)' }}
                  onMouseEnter={(e) => (e.currentTarget as HTMLElement).style.color = 'var(--text-primary)'}
                  onMouseLeave={(e) => (e.currentTarget as HTMLElement).style.color = 'var(--text-secondary)'}
                >
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)' }}>
                    <Mail size={14} />
                  </div>
                  {contactDetails.email}
                </a>
              )}
              {contactDetails.address && (
                <div className="flex items-center gap-3 text-sm" style={{ color: 'var(--text-secondary)' }}>
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)' }}>
                    <MapPin size={14} />
                  </div>
                  {contactDetails.address}
                </div>
              )}
              {contactDetails.website && (
                <a
                  href={contactDetails.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 text-sm transition-colors"
                  style={{ color: 'var(--text-secondary)' }}
                  onMouseEnter={(e) => (e.currentTarget as HTMLElement).style.color = 'var(--text-primary)'}
                  onMouseLeave={(e) => (e.currentTarget as HTMLElement).style.color = 'var(--text-secondary)'}
                >
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)' }}>
                    <Globe size={14} />
                  </div>
                  {contactDetails.website}
                </a>
              )}
            </div>
          </div>
        )}

        {/* ===== EMPTY STATE ===== */}
        {isOwnProfile && !profile.bio && !profile.title && experience.length === 0 && (
          <div
            className="rounded-2xl p-8 text-center mb-5"
            style={{
              background: 'var(--bg-card)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            <Users size={32} className="mx-auto mb-3" style={{ color: 'var(--text-muted)' }} />
            <p className="font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>
              Your profile is empty
            </p>
            <p className="text-sm mb-4" style={{ color: 'var(--text-muted)' }}>
              Add your details, experience and projects to stand out in the network.
            </p>
            <button
              onClick={() => navigate('/profile/edit')}
              className="btn-primary text-sm px-6 py-2.5 inline-flex items-center gap-2"
            >
              <Pencil size={14} />
              Complete Profile
            </button>
          </div>
        )}

        {/* ===== OWN PROFILE ACTIONS ===== */}
        {isOwnProfile && (
          <div className="mt-6 pt-4" style={{ borderTop: '1px solid var(--border-subtle)' }}>
            <button
              onClick={logout}
              className="flex items-center gap-2 text-sm transition-colors mx-auto"
              style={{ color: 'var(--text-muted)' }}
              onMouseEnter={(e) => (e.currentTarget as HTMLElement).style.color = 'var(--text-primary)'}
              onMouseLeave={(e) => (e.currentTarget as HTMLElement).style.color = 'var(--text-muted)'}
            >
              <LogOut size={14} />
              Log Out
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
