import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { trpc } from '@/providers/trpc';
import Header from '@/components/Header';
import {
  ArrowLeft,
  Save,
  X,
  Loader2,
  AlertCircle,
  Plus,
  Trash2,
  Briefcase,
  FolderGit2,
  Link2,
  User,
} from 'lucide-react';

const PROFESSIONS = [
  'IT & Technology',
  'Software Engineering',
  'Law & Legal',
  'Medicine & Healthcare',
  'Education & Academia',
  'Business & Entrepreneurship',
  'Finance & Banking',
  'Marketing & Advertising',
  'Architecture & Engineering',
  'Creative & Design',
  'Consulting',
  'Government & Public Service',
  'Hospitality & Tourism',
  'Agriculture',
  'Other',
];

type ExperienceEntry = { company: string; role: string; period: string; description: string };
type ProjectEntry    = { name: string; description: string; link: string; techStack: string };

const compressImage = (file: File, maxWidth: number, maxHeight: number): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target?.result as string;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > maxWidth) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          }
        } else {
          if (height > maxHeight) {
            width = Math.round((width * maxHeight) / height);
            height = maxHeight;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(event.target?.result as string);
          return;
        }

        ctx.drawImage(img, 0, 0, width, height);
        const compressedBase64 = canvas.toDataURL('image/jpeg', 0.7);
        resolve(compressedBase64);
      };
      img.onerror = (err) => reject(err);
    };
    reader.onerror = (err) => reject(err);
  });
};


function SectionCard({ title, icon, children }: { title: string; icon?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div
      className="rounded-2xl p-6 mb-5"
      style={{
        background: 'var(--bg-card)',
        border: '1px solid var(--border-subtle)',
      }}
    >
      <h2
        className="text-xs font-bold uppercase tracking-widest mb-5 flex items-center gap-2"
        style={{ color: 'var(--text-muted)', letterSpacing: '0.08em' }}
      >
        {icon}
        {title}
      </h2>
      {children}
    </div>
  );
}

export default function ProfileEditPage() {
  const navigate = useNavigate();
  const { isAuthenticated, isLoading: authLoading } = useAuth();

  const { data: profile, isLoading: profileLoading } =
    trpc.profile.myProfile.useQuery(undefined, {
      enabled: isAuthenticated,
      retry: false,
    });

  const utils = trpc.useUtils();

  const updateMutation = trpc.profile.update.useMutation({
    onSuccess: () => {
      utils.profile.myProfile.invalidate();
      utils.profile.list.invalidate();
      navigate('/profile');
    },
  });

  // Basic info
  const [profession, setProfession] = useState('');
  const [title,      setTitle]      = useState('');
  const [bio,        setBio]        = useState('');
  const [location,   setLocation]   = useState('');
  const [phone,      setPhone]      = useState('');
  const [avatarUrl,  setAvatarUrl]  = useState('');
  const [coverUrl,   setCoverUrl]   = useState('');

  // Image upload & compression states
  const [avatarError, setAvatarError] = useState('');
  const [coverError, setCoverError] = useState('');
  const [isProcessingAvatar, setIsProcessingAvatar] = useState(false);
  const [isProcessingCover, setIsProcessingCover] = useState(false);

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    if (!file.type.startsWith('image/')) {
      setAvatarError('Please select an image file');
      return;
    }

    setIsProcessingAvatar(true);
    setAvatarError('');
    try {
      const compressed = await compressImage(file, 400, 400);
      setAvatarUrl(compressed);
    } catch (err) {
      setAvatarError('Failed to process image');
    } finally {
      setIsProcessingAvatar(false);
    }
  };

  const handleCoverChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    if (!file.type.startsWith('image/')) {
      setCoverError('Please select an image file');
      return;
    }

    setIsProcessingCover(true);
    setCoverError('');
    try {
      const compressed = await compressImage(file, 1200, 600);
      setCoverUrl(compressed);
    } catch (err) {
      setCoverError('Failed to process image');
    } finally {
      setIsProcessingCover(false);
    }
  };

  // Skills
  const [skillInput, setSkillInput] = useState('');
  const [skills,     setSkills]     = useState<string[]>([]);

  // Social links
  const [linkedin,  setLinkedin]  = useState('');
  const [twitter,   setTwitter]   = useState('');
  const [github,    setGithub]    = useState('');
  const [website,   setWebsite]   = useState('');
  const [instagram, setInstagram] = useState('');
  const [facebook,  setFacebook]  = useState('');

  // Experience
  const [experience, setExperience] = useState<ExperienceEntry[]>([]);

  // Projects
  const [projects, setProjects] = useState<ProjectEntry[]>([]);

  // Contact
  const [contactEmail,   setContactEmail]   = useState('');
  const [contactAddress, setContactAddress] = useState('');
  const [contactWebsite, setContactWebsite] = useState('');

  const [error, setError] = useState('');

  useEffect(() => {
    if (!authLoading && !isAuthenticated) navigate('/login');
  }, [authLoading, isAuthenticated, navigate]);

  useEffect(() => {
    if (profile) {
      const p = profile as any;
      setProfession(p.profession || '');
      setTitle(p.title || '');
      setBio(p.bio || '');
      setLocation(p.location || '');
      setPhone(p.phone || '');
      setAvatarUrl(p.avatarUrl || '');
      setCoverUrl(p.coverUrl || '');
      setSkills(p.skills || []);

      const sl = p.socialLinks || {};
      setLinkedin(sl.linkedin || '');
      setTwitter(sl.twitter || '');
      setGithub(sl.github || '');
      setWebsite(sl.website || '');
      setInstagram(sl.instagram || '');
      setFacebook(sl.facebook || '');

      setExperience(
        (p.experience || []).map((e: any) => ({
          company:     e.company     || '',
          role:        e.role        || '',
          period:      e.period      || '',
          description: e.description || '',
        }))
      );

      setProjects(
        (p.projects || []).map((pr: any) => ({
          name:        pr.name        || '',
          description: pr.description || '',
          link:        pr.link        || '',
          techStack:   (pr.techStack || []).join(', '),
        }))
      );

      const cd = p.contactDetails || {};
      setContactEmail(cd.email || '');
      setContactAddress(cd.address || '');
      setContactWebsite(cd.website || '');
    }
  }, [profile]);

  // Skill helpers
  const addSkill = () => {
    const s = skillInput.trim();
    if (s && !skills.includes(s)) {
      setSkills([...skills, s]);
      setSkillInput('');
    }
  };

  // Experience helpers
  const addExp = () =>
    setExperience([...experience, { company: '', role: '', period: '', description: '' }]);

  const updateExp = (i: number, field: keyof ExperienceEntry, value: string) =>
    setExperience(experience.map((e, idx) => (idx === i ? { ...e, [field]: value } : e)));

  const removeExp = (i: number) =>
    setExperience(experience.filter((_, idx) => idx !== i));

  // Project helpers
  const addProject = () =>
    setProjects([...projects, { name: '', description: '', link: '', techStack: '' }]);

  const updateProject = (i: number, field: keyof ProjectEntry, value: string) =>
    setProjects(projects.map((p, idx) => (idx === i ? { ...p, [field]: value } : p)));

  const removeProject = (i: number) =>
    setProjects(projects.filter((_, idx) => idx !== i));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    updateMutation.mutate({
      avatarUrl:  avatarUrl  || undefined,
      coverUrl:   coverUrl   || undefined,
      profession: profession || undefined,
      title:      title      || undefined,
      bio:        bio        || undefined,
      location:   location   || undefined,
      phone:      phone      || undefined,
      skills:     skills.length > 0 ? skills : undefined,
      socialLinks: {
        linkedin:  linkedin  || undefined,
        twitter:   twitter   || undefined,
        github:    github    || undefined,
        website:   website   || undefined,
        instagram: instagram || undefined,
        facebook:  facebook  || undefined,
      },
      experience: experience.map((e) => ({
        company:     e.company,
        role:        e.role,
        period:      e.period,
        description: e.description || undefined,
      })),
      projects: projects.map((p) => ({
        name:        p.name,
        description: p.description || undefined,
        link:        p.link        || undefined,
        techStack:   p.techStack ? p.techStack.split(',').map((t) => t.trim()).filter(Boolean) : undefined,
      })),
      contactDetails: {
        email:   contactEmail   || undefined,
        address: contactAddress || undefined,
        website: contactWebsite || undefined,
      },
    });
  };

  if (authLoading || profileLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--bg-base)' }}>
        <Loader2 className="w-8 h-8 animate-spin" style={{ color: 'var(--text-muted)' }} />
      </div>
    );
  }

  const labelClass = "block text-xs font-semibold uppercase tracking-wider mb-1.5";
  const labelStyle = { color: 'var(--text-muted)' };

  return (
    <div className="min-h-screen pb-16 transition-colors duration-200" style={{ background: 'var(--bg-base)' }}>
      <Header />

      <div className="max-w-2xl mx-auto px-4 pt-20">
        {/* Back */}
        <button
          onClick={() => navigate('/profile')}
          className="flex items-center gap-2 mb-6 transition-colors"
          style={{ color: 'var(--text-muted)' }}
          onMouseEnter={(e) => (e.currentTarget as HTMLElement).style.color = 'var(--text-primary)'}
          onMouseLeave={(e) => (e.currentTarget as HTMLElement).style.color = 'var(--text-muted)'}
        >
          <ArrowLeft size={16} />
          <span className="text-sm font-medium">Back to Profile</span>
        </button>

        <div className="mb-8">
          <h1
            className="text-2xl sm:text-3xl font-black mb-1"
            style={{ color: 'var(--text-primary)', letterSpacing: '-0.03em' }}
          >
            Edit Profile
          </h1>
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
            Fill in your professional details to stand out in the network.
          </p>
        </div>

        {/* Errors */}
        {(error || updateMutation.isError) && (
          <div
            className="mb-5 p-4 rounded-xl flex items-center gap-2 text-sm"
            style={{ background: 'rgba(220,38,38,0.08)', border: '1px solid rgba(220,38,38,0.2)', color: '#f87171' }}
          >
            <AlertCircle size={15} />
            {error || updateMutation.error?.message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* ===== BASIC INFO ===== */}
          <SectionCard title="Basic Information" icon={<User size={12} />}>
            {/* Profession */}
            <div className="mb-4">
              <label className={labelClass} style={labelStyle}>Profession</label>
              <select
                value={profession}
                onChange={(e) => setProfession(e.target.value)}
                className="input-field"
              >
                <option value="">Select your profession</option>
                {PROFESSIONS.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>

            {/* Title */}
            <div className="mb-4">
              <label className={labelClass} style={labelStyle}>Professional Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Senior Attorney | Corporate Law"
                className="input-field"
              />
            </div>

            {/* Profile Picture (Upload to MongoDB as Base64) */}
            <div className="mb-5">
              <label className={labelClass} style={labelStyle}>Profile Picture</label>
              <div className="flex items-center gap-4 mt-2">
                <div
                  className="w-16 h-16 rounded-xl overflow-hidden flex-shrink-0 border"
                  style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-elevated)' }}
                >
                  {avatarUrl ? (
                    <img src={avatarUrl} alt="Avatar Preview" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center font-bold text-lg" style={{ color: 'var(--text-muted)' }}>
                      {profile?.name?.charAt(0) || 'U'}
                    </div>
                  )}
                </div>
                <div className="flex-1 space-y-1">
                  <div className="flex gap-2 items-center">
                    <label className="btn-secondary text-xs px-3.5 py-2 cursor-pointer flex items-center gap-1.5" style={{ borderRadius: 'var(--radius-lg)' }}>
                      {isProcessingAvatar ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          Processing...
                        </>
                      ) : (
                        'Upload Photo'
                      )}
                      <input
                        type="file"
                        accept="image/*"
                        disabled={isProcessingAvatar}
                        onChange={handleAvatarChange}
                        className="hidden"
                      />
                    </label>
                    {avatarUrl && (
                      <button
                        type="button"
                        onClick={() => setAvatarUrl('')}
                        className="text-xs text-red-500 hover:text-red-400 font-medium px-2"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                  <p className="text-[10px]" style={{ color: 'var(--text-muted)' }}>
                    JPG, PNG or WEBP. Compressed automatically to fit database limits.
                  </p>
                  {avatarError && (
                    <p className="text-xs text-red-400 mt-1">{avatarError}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Cover Image (Upload to MongoDB as Base64) */}
            <div className="mb-5">
              <label className={labelClass} style={labelStyle}>Cover Banner Image</label>
              <div className="mt-2 space-y-3">
                {coverUrl ? (
                  <div
                    className="w-full h-32 rounded-xl overflow-hidden border relative group"
                    style={{ borderColor: 'var(--border-subtle)' }}
                  >
                    <img src={coverUrl} alt="Cover Preview" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => setCoverUrl('')}
                      className="absolute top-2 right-2 bg-black/65 hover:bg-black/85 text-white rounded-lg p-1.5 transition-colors border border-white/10"
                      title="Remove Cover Image"
                    >
                      <Trash2 size={14} className="text-red-400" />
                    </button>
                  </div>
                ) : (
                  <div
                    className="w-full h-32 rounded-xl border-2 border-dashed flex flex-col items-center justify-center p-4 transition-all duration-200"
                    style={{
                      borderColor: 'var(--border-default)',
                      background: 'rgba(255, 255, 255, 0.01)'
                    }}
                  >
                    <label className="btn-secondary text-xs px-4 py-2 cursor-pointer flex items-center gap-1.5" style={{ borderRadius: 'var(--radius-lg)' }}>
                      {isProcessingCover ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          Processing...
                        </>
                      ) : (
                        'Upload Banner'
                      )}
                      <input
                        type="file"
                        accept="image/*"
                        disabled={isProcessingCover}
                        onChange={handleCoverChange}
                        className="hidden"
                      />
                    </label>
                    <p className="text-[10px] mt-2 text-center" style={{ color: 'var(--text-muted)' }}>
                      Recommend landscape banner. Compressed automatically for database storage.
                    </p>
                  </div>
                )}
                {coverError && (
                  <p className="text-xs text-red-400 mt-1">{coverError}</p>
                )}
              </div>
            </div>


            {/* Bio */}
            <div className="mb-4">
              <label className={labelClass} style={labelStyle}>Bio</label>
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Tell the network about yourself, your expertise, and what you're passionate about..."
                rows={4}
                className="input-field resize-none"
              />
            </div>

            {/* Location */}
            <div className="mb-4">
              <label className={labelClass} style={labelStyle}>Location</label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Colombo, Sri Lanka"
                className="input-field"
              />
            </div>

            {/* Phone */}
            <div>
              <label className={labelClass} style={labelStyle}>Phone Number</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="e.g. +94 701 234 567"
                className="input-field"
              />
            </div>
          </SectionCard>

          {/* ===== SKILLS ===== */}
          <SectionCard title="Skills & Expertise">
            <div className="flex gap-2 mb-3">
              <input
                type="text"
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') { e.preventDefault(); addSkill(); }
                }}
                placeholder="Add a skill, press Enter"
                className="input-field flex-1"
              />
              <button
                type="button"
                onClick={addSkill}
                className="px-4 py-3 rounded-xl text-sm font-medium transition-all"
                style={{
                  background: 'var(--border-subtle)',
                  border: '1px solid var(--border-default)',
                  color: 'var(--text-secondary)',
                }}
              >
                <Plus size={16} />
              </button>
            </div>
            {skills.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {skills.map((skill, i) => (
                  <span
                    key={i}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium"
                    style={{
                      background: 'var(--border-subtle)',
                      border: '1px solid var(--border-subtle)',
                      color: 'var(--text-secondary)',
                    }}
                  >
                    {skill}
                    <button
                      type="button"
                      onClick={() => setSkills(skills.filter((_, idx) => idx !== i))}
                      className="transition-colors ml-0.5 hover:text-red-400"
                    >
                      <X size={12} />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </SectionCard>

          {/* ===== SOCIAL LINKS ===== */}
          <SectionCard title="Social Media Links" icon={<Link2 size={12} />}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { label: 'LinkedIn',  value: linkedin,  setter: setLinkedin,  placeholder: 'https://linkedin.com/in/you' },
                { label: 'GitHub',    value: github,    setter: setGithub,    placeholder: 'https://github.com/you' },
                { label: 'Twitter/X', value: twitter,   setter: setTwitter,   placeholder: 'https://twitter.com/you' },
                { label: 'Instagram', value: instagram, setter: setInstagram, placeholder: 'https://instagram.com/you' },
                { label: 'Facebook',  value: facebook,  setter: setFacebook,  placeholder: 'https://facebook.com/you' },
                { label: 'Website',   value: website,   setter: setWebsite,   placeholder: 'https://yourwebsite.com' },
              ].map(({ label, value, setter, placeholder }) => (
                <div key={label}>
                  <label className={labelClass} style={labelStyle}>{label}</label>
                  <input
                    type="url"
                    value={value}
                    onChange={(e) => setter(e.target.value)}
                    placeholder={placeholder}
                    className="input-field"
                  />
                </div>
              ))}
            </div>
          </SectionCard>

          {/* ===== EXPERIENCE ===== */}
          <SectionCard title="Experience" icon={<Briefcase size={12} />}>
            <div className="space-y-5">
              {experience.map((exp, i) => (
                <div
                  key={i}
                  className="p-4 rounded-xl relative"
                  style={{
                    background: 'var(--bg-elevated)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  <button
                    type="button"
                    onClick={() => removeExp(i)}
                    className="absolute top-3 right-3 transition-colors"
                    style={{ color: 'var(--text-muted)' }}
                    onMouseEnter={(e) => (e.currentTarget as HTMLElement).style.color = '#f87171'}
                    onMouseLeave={(e) => (e.currentTarget as HTMLElement).style.color = 'var(--text-muted)'}
                  >
                    <Trash2 size={14} />
                  </button>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
                    <div>
                      <label className={labelClass} style={labelStyle}>Company / Organization</label>
                      <input
                        type="text"
                        value={exp.company}
                        onChange={(e) => updateExp(i, 'company', e.target.value)}
                        placeholder="e.g. Hayleys PLC"
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label className={labelClass} style={labelStyle}>Role / Position</label>
                      <input
                        type="text"
                        value={exp.role}
                        onChange={(e) => updateExp(i, 'role', e.target.value)}
                        placeholder="e.g. Senior Software Engineer"
                        className="input-field"
                      />
                    </div>
                  </div>
                  <div className="mb-3">
                    <label className={labelClass} style={labelStyle}>Period</label>
                    <input
                      type="text"
                      value={exp.period}
                      onChange={(e) => updateExp(i, 'period', e.target.value)}
                      placeholder="e.g. Jan 2021 – Present"
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className={labelClass} style={labelStyle}>Description</label>
                    <textarea
                      value={exp.description}
                      onChange={(e) => updateExp(i, 'description', e.target.value)}
                      placeholder="Brief description of your responsibilities and achievements..."
                      rows={2}
                      className="input-field resize-none"
                    />
                  </div>
                </div>
              ))}

              <button
                type="button"
                onClick={addExp}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-medium transition-all"
                style={{
                  border: '1px dashed var(--border-default)',
                  color: 'var(--text-muted)',
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLElement).style.borderColor = 'var(--border-strong)';
                  (e.currentTarget as HTMLElement).style.color = 'var(--text-primary)';
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLElement).style.borderColor = 'var(--border-default)';
                  (e.currentTarget as HTMLElement).style.color = 'var(--text-muted)';
                }}
              >
                <Plus size={15} />
                Add Experience
              </button>
            </div>
          </SectionCard>

          {/* ===== PROJECTS ===== */}
          <SectionCard title="Projects" icon={<FolderGit2 size={12} />}>
            <div className="space-y-5">
              {projects.map((proj, i) => (
                <div
                  key={i}
                  className="p-4 rounded-xl relative"
                  style={{
                    background: 'var(--bg-elevated)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  <button
                    type="button"
                    onClick={() => removeProject(i)}
                    className="absolute top-3 right-3 transition-colors"
                    style={{ color: 'var(--text-muted)' }}
                    onMouseEnter={(e) => (e.currentTarget as HTMLElement).style.color = '#f87171'}
                    onMouseLeave={(e) => (e.currentTarget as HTMLElement).style.color = 'var(--text-muted)'}
                  >
                    <Trash2 size={14} />
                  </button>

                  <div className="mb-3">
                    <label className={labelClass} style={labelStyle}>Project Name</label>
                    <input
                      type="text"
                      value={proj.name}
                      onChange={(e) => updateProject(i, 'name', e.target.value)}
                      placeholder="e.g. Hospital Management System"
                      className="input-field"
                    />
                  </div>
                  <div className="mb-3">
                    <label className={labelClass} style={labelStyle}>Description</label>
                    <textarea
                      value={proj.description}
                      onChange={(e) => updateProject(i, 'description', e.target.value)}
                      placeholder="Brief description of the project..."
                      rows={2}
                      className="input-field resize-none"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className={labelClass} style={labelStyle}>Link / URL</label>
                      <input
                        type="url"
                        value={proj.link}
                        onChange={(e) => updateProject(i, 'link', e.target.value)}
                        placeholder="https://..."
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label className={labelClass} style={labelStyle}>Tech Stack (comma-separated)</label>
                      <input
                        type="text"
                        value={proj.techStack}
                        onChange={(e) => updateProject(i, 'techStack', e.target.value)}
                        placeholder="React, Node.js, AWS"
                        className="input-field"
                      />
                    </div>
                  </div>
                </div>
              ))}

              <button
                type="button"
                onClick={addProject}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-medium transition-all"
                style={{
                  border: '1px dashed var(--border-default)',
                  color: 'var(--text-muted)',
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLElement).style.borderColor = 'var(--border-strong)';
                  (e.currentTarget as HTMLElement).style.color = 'var(--text-primary)';
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLElement).style.borderColor = 'var(--border-default)';
                  (e.currentTarget as HTMLElement).style.color = 'var(--text-muted)';
                }}
              >
                <Plus size={15} />
                Add Project
              </button>
            </div>
          </SectionCard>

          {/* ===== CONTACT DETAILS ===== */}
          <SectionCard title="Contact Details">
            <div className="space-y-3">
              <div>
                <label className={labelClass} style={labelStyle}>Public Email</label>
                <input
                  type="email"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  placeholder="contact@yourdomain.com"
                  className="input-field"
                />
              </div>
              <div>
                <label className={labelClass} style={labelStyle}>Address / Office</label>
                <input
                  type="text"
                  value={contactAddress}
                  onChange={(e) => setContactAddress(e.target.value)}
                  placeholder="e.g. 42 Galle Road, Colombo 03"
                  className="input-field"
                />
              </div>
              <div>
                <label className={labelClass} style={labelStyle}>Website</label>
                <input
                  type="url"
                  value={contactWebsite}
                  onChange={(e) => setContactWebsite(e.target.value)}
                  placeholder="https://yourwebsite.com"
                  className="input-field"
                />
              </div>
            </div>
          </SectionCard>

          {/* ===== SUBMIT ===== */}
          <div className="pt-2 flex gap-3">
            <button
              type="submit"
              disabled={updateMutation.isPending}
              className="btn-primary flex-1 py-3.5 flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {updateMutation.isPending ? (
                <><Loader2 size={16} className="animate-spin" /> Saving...</>
              ) : (
                <><Save size={16} /> Save Profile</>
              )}
            </button>
            <button
              type="button"
              onClick={() => navigate('/profile')}
              className="btn-secondary py-3.5 px-6 flex items-center justify-center gap-2"
            >
              <X size={16} />
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
