import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  Cloud,
  CloudOff,
  Download,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  LogOut,
  Plus,
  RotateCcw,
  Save,
  Trash2,
  Upload
} from 'lucide-react';
import { isSupabaseConfigured, supabase } from '../supabaseClient';
import './AdminDashboard.css';

const TABS = [
  { id: 'general', label: 'General & Hero' },
  { id: 'about', label: 'About' },
  { id: 'roles', label: 'What I Do' },
  { id: 'works', label: 'Works' },
  { id: 'experience', label: 'Experience' },
  { id: 'tools', label: 'Tools' },
  { id: 'contact', label: 'Contact' }
];

const splitLines = (str) =>
  str
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean);

const splitComma = (str) =>
  str
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

const Field = ({ label, value, onChange, multiline = false, rows = 3, hint }) => (
  <label className="cms-field">
    <span className="cms-label">{label}</span>
    {multiline ? (
      <textarea
        className="cms-input cms-textarea"
        rows={rows}
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value)}
      />
    ) : (
      <input
        type="text"
        className="cms-input"
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value)}
      />
    )}
    {hint && <span className="cms-hint">{hint}</span>}
  </label>
);

const ToggleSwitch = ({ label, description, checked, disabled = false, onChange }) => (
  <div className="cms-toggle-row">
    <div>
      <div className="cms-toggle-label">{label}</div>
      {description && <div className="cms-toggle-desc">{description}</div>}
    </div>
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      className={`cms-switch ${checked ? 'is-on' : ''}`}
      onClick={() => onChange(!checked)}
    >
      <span className="cms-switch-thumb" />
      <span className="cms-switch-text">{checked ? 'ON' : 'OFF'}</span>
    </button>
  </div>
);

const formatTimestamp = (iso) => {
  if (!iso) return null;
  try {
    return new Date(iso).toLocaleString([], {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  } catch {
    return null;
  }
};

const AdminDashboard = ({ content, lastUpdatedAt, syncSource, onSave, onReset, onExit }) => {
  const [session, setSession] = useState(null);
  const [authLoading, setAuthLoading] = useState(isSupabaseConfigured);
  const [localDraftMode, setLocalDraftMode] = useState(false);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState('');

  const [activeTab, setActiveTab] = useState('general');
  const [editedDraft, setEditedDraft] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState(null);
  const importRef = useRef(null);

  const isDirty = editedDraft !== null;
  const draft = editedDraft ?? content;

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return undefined;

    let mounted = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      setSession(data.session);
      setAuthLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!mounted) return;
      setSession(nextSession);
      if (nextSession) {
        setEditedDraft(null);
      }
    });

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  const showStatus = (type, text) => {
    setStatusMessage({ type, text });
    if (type === 'ok') {
      setTimeout(() => {
        setStatusMessage((curr) => (curr?.text === text ? null : curr));
      }, 2800);
    }
  };

  const handleSignIn = async (e) => {
    e.preventDefault();
    if (!supabase) return;
    setAuthBusy(true);
    setAuthError('');

    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password
    });

    setAuthBusy(false);
    if (error) {
      setAuthError(error.message || 'Sign-in failed. Check your email and password.');
    } else {
      setPassword('');
    }
  };

  const handleSignOut = async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    setLocalDraftMode(false);
    setSession(null);
    setEmail('');
    setPassword('');
  };

  const updateDraft = (updater) => {
    setEditedDraft((prev) => {
      const next = structuredClone(prev ?? content);
      updater(next);
      return next;
    });
    setStatusMessage(null);
  };

  const persist = async (nextContent) => {
    setIsSaving(true);
    const result = await onSave(nextContent);
    setIsSaving(false);

    if (result?.ok) {
      setEditedDraft(null);
      showStatus(
        'ok',
        result.source === 'supabase' ? 'Published to Supabase' : 'Saved locally in browser'
      );
    } else {
      showStatus('err', result?.error || 'Could not save changes.');
    }
  };

  const handleToggleSetting = async (key, value) => {
    const next = structuredClone(draft);
    next.settings[key] = value;
    setEditedDraft(next);
    await persist(next);
  };

  const handleSave = async () => {
    await persist(draft);
  };

  const handleReset = async () => {
    if (!window.confirm('Reset all portfolio text and toggles back to defaults?')) return;
    setIsSaving(true);
    const result = await onReset();
    setIsSaving(false);
    setEditedDraft(null);
    if (result?.ok) {
      showStatus(
        'ok',
        result.source === 'supabase' ? 'Reset & published to Supabase' : 'Reset locally'
      );
    } else {
      showStatus('err', result?.error || 'Reset locally, but Supabase update failed.');
    }
  };

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(draft, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'portfolio-content.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!parsed || typeof parsed !== 'object') throw new Error('Invalid JSON');
        setEditedDraft(parsed);
        await persist(parsed);
      } catch {
        showStatus('err', 'Invalid JSON file. Please pick an exported portfolio-content.json.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  if (authLoading) {
    return (
      <div className="cms-gate-screen">
        <Loader2 size={26} className="cms-spin" />
      </div>
    );
  }

  // Case 1: Supabase env vars not configured yet
  if (!isSupabaseConfigured && !localDraftMode) {
    return (
      <div className="cms-gate-screen">
        <div className="cms-gate-card cms-setup-card">
          <div className="cms-gate-icon">
            <CloudOff size={22} />
          </div>
          <h1 className="cms-gate-title">Connect Supabase</h1>
          <p className="cms-gate-subtitle">
            Add your Supabase project credentials to enable secure login and live publishing for all visitors.
          </p>

          <ol className="cms-setup-steps">
            <li>Run <code>supabase/schema.sql</code> in your Supabase SQL Editor.</li>
            <li>Turn off public signups in <strong>Auth → Sign In / Providers</strong> and add your admin user in <strong>Auth → Users</strong>.</li>
            <li>Set <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> in <code>.env.local</code> (and Vercel/Netlify), then restart.</li>
          </ol>

          <button
            type="button"
            className="cms-btn cms-btn-primary cms-btn-full"
            onClick={() => setLocalDraftMode(true)}
          >
            Open Local Draft Mode
          </button>

          <button type="button" className="cms-back-link" onClick={onExit}>
            <ArrowLeft size={16} /> Back to Portfolio
          </button>
        </div>
      </div>
    );
  }

  // Case 2: Supabase configured, user not signed in
  if (isSupabaseConfigured && !session) {
    return (
      <div className="cms-gate-screen">
        <div className="cms-gate-card">
          <div className="cms-gate-icon">
            <Lock size={22} />
          </div>
          <h1 className="cms-gate-title">Admin Sign In</h1>
          <p className="cms-gate-subtitle">
            Sign in with your Supabase admin account to edit and publish the portfolio live.
          </p>

          <form onSubmit={handleSignIn} className="cms-gate-form">
            <input
              type="email"
              className="cms-input"
              placeholder="Admin email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (authError) setAuthError('');
              }}
              required
              autoFocus
              autoComplete="email"
            />
            <div className="cms-password-wrap">
              <input
                type={showPassword ? 'text' : 'password'}
                className="cms-input"
                placeholder="Password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (authError) setAuthError('');
                }}
                required
                autoComplete="current-password"
              />
              <button
                type="button"
                className="cms-eye-btn"
                onClick={() => setShowPassword((s) => !s)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {authError && <p className="cms-error">{authError}</p>}
            <button type="submit" className="cms-btn cms-btn-primary cms-btn-full" disabled={authBusy}>
              {authBusy ? <Loader2 size={16} className="cms-spin" /> : 'Sign In'}
            </button>
          </form>

          <button type="button" className="cms-back-link" onClick={onExit}>
            <ArrowLeft size={16} /> Back to Portfolio
          </button>
        </div>
      </div>
    );
  }

  const formattedUpdated = formatTimestamp(lastUpdatedAt);

  return (
    <div className="cms-shell">
      <header className="cms-topbar">
        <div className="cms-topbar-left">
          <button type="button" className="cms-btn cms-btn-ghost" onClick={onExit}>
            <ArrowLeft size={16} /> View Site
          </button>
          <h1 className="cms-brand">Portfolio CMS</h1>
          <span className={`cms-source-badge ${isSupabaseConfigured ? 'is-cloud' : 'is-local'}`}>
            {isSupabaseConfigured ? <Cloud size={13} /> : <CloudOff size={13} />}
            {isSupabaseConfigured ? (syncSource === 'supabase' ? 'Supabase Live' : 'Supabase Ready') : 'Local Draft'}
          </span>
          {isDirty && <span className="cms-dirty-badge">Unsaved</span>}
          {statusMessage?.type === 'ok' && (
            <span className="cms-saved-badge">
              <Check size={14} /> {statusMessage.text}
            </span>
          )}
        </div>

        <div className="cms-topbar-actions">
          <button type="button" className="cms-btn cms-btn-primary" onClick={handleSave} disabled={isSaving}>
            {isSaving ? <Loader2 size={15} className="cms-spin" /> : <Save size={15} />}
            {isSupabaseConfigured ? 'Save & Publish' : 'Save Locally'}
          </button>
          <button type="button" className="cms-btn cms-btn-secondary" onClick={handleExport} title="Export JSON">
            <Download size={15} /> Export
          </button>
          <button
            type="button"
            className="cms-btn cms-btn-secondary"
            onClick={() => importRef.current?.click()}
            title="Import JSON"
          >
            <Upload size={15} /> Import
          </button>
          <input ref={importRef} type="file" accept="application/json" hidden onChange={handleImport} />
          <button type="button" className="cms-btn cms-btn-ghost" onClick={handleReset} disabled={isSaving} title="Reset to default">
            <RotateCcw size={15} />
          </button>
          <button type="button" className="cms-btn cms-btn-ghost" onClick={handleSignOut} title={isSupabaseConfigured ? 'Sign out' : 'Exit draft mode'}>
            <LogOut size={15} />
          </button>
        </div>
      </header>

      {statusMessage?.type === 'err' && (
        <div className="cms-alert-bar" role="alert">
          <AlertCircle size={16} />
          <span>{statusMessage.text}</span>
        </div>
      )}

      <div className="cms-quick-toggles">
        <ToggleSwitch
          label="What I Do section"
          description="Show or hide the roles section on the live site."
          checked={Boolean(draft.settings.showWhatIDo)}
          disabled={isSaving}
          onChange={(val) => handleToggleSetting('showWhatIDo', val)}
        />
        <ToggleSwitch
          label="Tools section"
          description="Show or hide the Tools section (and nav link) on the live site."
          checked={Boolean(draft.settings.showTools)}
          disabled={isSaving}
          onChange={(val) => handleToggleSetting('showTools', val)}
        />
      </div>

      <div className="cms-body">
        <nav className="cms-sidebar" aria-label="CMS sections">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={`cms-tab ${activeTab === tab.id ? 'is-active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </nav>

        <main className="cms-editor">
          {activeTab === 'general' && (
            <div className="cms-panel">
              <h2 className="cms-panel-title">General, Navigation &amp; Hero</h2>
              <div className="cms-grid-2">
                <Field label="Browser Tab Title" value={draft.meta.pageTitle} onChange={(v) => updateDraft((d) => { d.meta.pageTitle = v; })} />
                <Field label="Hero Cursor Hover Text" value={draft.hero.cursorText} onChange={(v) => updateDraft((d) => { d.hero.cursorText = v; })} hint="Separate lines with |" />
                <Field label="Hero First Name" value={draft.hero.firstName} onChange={(v) => updateDraft((d) => { d.hero.firstName = v; })} />
                <Field label="Hero Last Name" value={draft.hero.lastName} onChange={(v) => updateDraft((d) => { d.hero.lastName = v; })} />
              </div>

              <h3 className="cms-subhead">Navigation Links</h3>
              <div className="cms-grid-3">
                <Field label="Home" value={draft.nav.home} onChange={(v) => updateDraft((d) => { d.nav.home = v; })} />
                <Field label="About" value={draft.nav.about} onChange={(v) => updateDraft((d) => { d.nav.about = v; })} />
                <Field label="Works" value={draft.nav.works} onChange={(v) => updateDraft((d) => { d.nav.works = v; })} />
                <Field label="Experience" value={draft.nav.experience ?? 'Experience'} onChange={(v) => updateDraft((d) => { d.nav.experience = v; })} />
                <Field label="Tools" value={draft.nav.tools} onChange={(v) => updateDraft((d) => { d.nav.tools = v; })} />
                <Field label="Contact" value={draft.nav.contact} onChange={(v) => updateDraft((d) => { d.nav.contact = v; })} />
                <Field label="Resume Button (Desktop)" value={draft.nav.resumeLabel} onChange={(v) => updateDraft((d) => { d.nav.resumeLabel = v; })} />
                <Field label="Resume Link (Mobile Menu)" value={draft.nav.resumeMenuLabel} onChange={(v) => updateDraft((d) => { d.nav.resumeMenuLabel = v; })} />
              </div>
              <Field label="Resume URL" value={draft.nav.resumeUrl} onChange={(v) => updateDraft((d) => { d.nav.resumeUrl = v; })} />
            </div>
          )}

          {activeTab === 'about' && (
            <div className="cms-panel">
              <h2 className="cms-panel-title">About Section</h2>
              <Field label="Section Title" value={draft.about.title} onChange={(v) => updateDraft((d) => { d.about.title = v; })} />

              <h3 className="cms-subhead">Row 1</h3>
              <Field label="Paragraph 1" value={draft.about.row1Paragraph1} multiline rows={2} onChange={(v) => updateDraft((d) => { d.about.row1Paragraph1 = v; })} />
              <Field label="Paragraph 2" value={draft.about.row1Paragraph2} multiline rows={2} onChange={(v) => updateDraft((d) => { d.about.row1Paragraph2 = v; })} />
              <Field label="Green Highlight Line" value={draft.about.row1Highlight} multiline rows={2} onChange={(v) => updateDraft((d) => { d.about.row1Highlight = v; })} />
              <Field label="Photo Caption (multi-line)" value={draft.about.row1Caption} multiline rows={3} onChange={(v) => updateDraft((d) => { d.about.row1Caption = v; })} />

              <h3 className="cms-subhead">Row 2</h3>
              <Field label="Paragraph 1" value={draft.about.row2Paragraph1} multiline rows={2} onChange={(v) => updateDraft((d) => { d.about.row2Paragraph1 = v; })} />
              <Field label="Paragraph 2" value={draft.about.row2Paragraph2} multiline rows={2} onChange={(v) => updateDraft((d) => { d.about.row2Paragraph2 = v; })} />
              <Field label="Green Highlight Line" value={draft.about.row2Highlight} multiline rows={2} onChange={(v) => updateDraft((d) => { d.about.row2Highlight = v; })} />
              <Field label="Closing Line" value={draft.about.row2Paragraph3} multiline rows={2} onChange={(v) => updateDraft((d) => { d.about.row2Paragraph3 = v; })} />
              <Field label="Photo Caption (multi-line)" value={draft.about.row2Caption} multiline rows={3} onChange={(v) => updateDraft((d) => { d.about.row2Caption = v; })} />
            </div>
          )}

          {activeTab === 'roles' && (
            <div className="cms-panel">
              <div className="cms-panel-header">
                <h2 className="cms-panel-title">What I Do Section</h2>
                <button
                  type="button"
                  className="cms-btn cms-btn-secondary"
                  onClick={() =>
                    updateDraft((d) => {
                      const nextId = String(d.rolesSection.items.length + 1).padStart(2, '0');
                      d.rolesSection.items.push({
                        id: nextId,
                        title: 'New Role',
                        description: 'Describe what you handle in this role.',
                        highlights: ['Skill 1', 'Skill 2']
                      });
                    })
                  }
                >
                  <Plus size={15} /> Add Role
                </button>
              </div>

              <div className="cms-grid-2">
                <Field label="Section Title" value={draft.rolesSection.title} onChange={(v) => updateDraft((d) => { d.rolesSection.title = v; })} />
                <Field label="Badge Label (leave blank to hide)" value={draft.rolesSection.placeholderBadge} onChange={(v) => updateDraft((d) => { d.rolesSection.placeholderBadge = v; })} />
              </div>
              <Field label="Intro Text" value={draft.rolesSection.intro} multiline rows={2} onChange={(v) => updateDraft((d) => { d.rolesSection.intro = v; })} />

              {draft.rolesSection.items.map((item, idx) => (
                <div key={`${item.id}-${idx}`} className="cms-card">
                  <div className="cms-card-header">
                    <strong>Role {item.id}</strong>
                    <button
                      type="button"
                      className="cms-icon-danger"
                      onClick={() => updateDraft((d) => { d.rolesSection.items.splice(idx, 1); })}
                      aria-label="Delete role"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                  <div className="cms-grid-2">
                    <Field label="Number / ID" value={item.id} onChange={(v) => updateDraft((d) => { d.rolesSection.items[idx].id = v; })} />
                    <Field label="Role Title" value={item.title} onChange={(v) => updateDraft((d) => { d.rolesSection.items[idx].title = v; })} />
                  </div>
                  <Field label="Description" value={item.description} multiline rows={3} onChange={(v) => updateDraft((d) => { d.rolesSection.items[idx].description = v; })} />
                  <Field
                    label="Highlights (comma-separated)"
                    value={(item.highlights || []).join(', ')}
                    onChange={(v) => updateDraft((d) => { d.rolesSection.items[idx].highlights = splitComma(v); })}
                  />
                </div>
              ))}
            </div>
          )}

          {activeTab === 'works' && (
            <div className="cms-panel">
              <div className="cms-panel-header">
                <h2 className="cms-panel-title">Works &amp; Projects</h2>
                <button
                  type="button"
                  className="cms-btn cms-btn-secondary"
                  onClick={() =>
                    updateDraft((d) => {
                      const nextId = String(d.worksSection.items.length + 1).padStart(2, '0');
                      d.worksSection.items.push({
                        id: nextId,
                        title: 'New Project',
                        image: '/Images/Projects/pmis.webp',
                        imageBase: '/Images/Projects/pmis',
                        tags: ['Tag 1', 'Tag 2'],
                        description: 'Project summary here.',
                        features: ['Feature 1'],
                        technologies: 'Python · React',
                        link: '',
                        github: ''
                      });
                    })
                  }
                >
                  <Plus size={15} /> Add Project
                </button>
              </div>

              <div className="cms-grid-3">
                <Field label="Section Title" value={draft.worksSection.title} onChange={(v) => updateDraft((d) => { d.worksSection.title = v; })} />
                <Field label="Live Demo Button" value={draft.worksSection.liveDemoLabel} onChange={(v) => updateDraft((d) => { d.worksSection.liveDemoLabel = v; })} />
                <Field label="GitHub Button" value={draft.worksSection.githubLabel} onChange={(v) => updateDraft((d) => { d.worksSection.githubLabel = v; })} />
                <Field label="Features Heading" value={draft.worksSection.keyFeaturesLabel} onChange={(v) => updateDraft((d) => { d.worksSection.keyFeaturesLabel = v; })} />
                <Field label="Technologies Heading" value={draft.worksSection.technologiesLabel} onChange={(v) => updateDraft((d) => { d.worksSection.technologiesLabel = v; })} />
              </div>

              {draft.worksSection.items.map((item, idx) => (
                <div key={`${item.id}-${idx}`} className="cms-card">
                  <div className="cms-card-header">
                    <strong>{item.id} · {item.title || 'Untitled Project'}</strong>
                    <button
                      type="button"
                      className="cms-icon-danger"
                      onClick={() => updateDraft((d) => { d.worksSection.items.splice(idx, 1); })}
                      aria-label="Delete project"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                  <div className="cms-grid-2">
                    <Field label="ID" value={item.id} onChange={(v) => updateDraft((d) => { d.worksSection.items[idx].id = v; })} />
                    <Field label="Project Title" value={item.title} onChange={(v) => updateDraft((d) => { d.worksSection.items[idx].title = v; })} />
                    <Field label="Live Demo URL (optional)" value={item.link} onChange={(v) => updateDraft((d) => { d.worksSection.items[idx].link = v; })} />
                    <Field label="GitHub URL (optional)" value={item.github} onChange={(v) => updateDraft((d) => { d.worksSection.items[idx].github = v; })} />
                    <Field label="Image Base Path" value={item.imageBase} onChange={(v) => updateDraft((d) => { d.worksSection.items[idx].imageBase = v; d.worksSection.items[idx].image = `${v}.webp`; })} hint="e.g. /Images/Projects/pmis" />
                    <Field label="Tags (comma-separated)" value={(item.tags || []).join(', ')} onChange={(v) => updateDraft((d) => { d.worksSection.items[idx].tags = splitComma(v); })} />
                  </div>
                  <Field label="Description" value={item.description} multiline rows={4} onChange={(v) => updateDraft((d) => { d.worksSection.items[idx].description = v; })} />
                  <Field label="Key Features (one per line)" value={(item.features || []).join('\n')} multiline rows={4} onChange={(v) => updateDraft((d) => { d.worksSection.items[idx].features = splitLines(v); })} />
                  <Field label="Technologies" value={item.technologies} onChange={(v) => updateDraft((d) => { d.worksSection.items[idx].technologies = v; })} />
                </div>
              ))}
            </div>
          )}

          {activeTab === 'experience' && (
            <div className="cms-panel">
              <div className="cms-panel-header">
                <h2 className="cms-panel-title">Experience Section</h2>
                <button
                  type="button"
                  className="cms-btn cms-btn-secondary"
                  onClick={() =>
                    updateDraft((d) => {
                      d.experienceSection.items.push({
                        company: 'New Company',
                        logo: '/Images/GTech.webp',
                        roles: [
                          {
                            title: 'Role Title',
                            date: 'Month YYYY – Present',
                            description: 'Describe your role.',
                            tags: ['Tag 1']
                          }
                        ]
                      });
                    })
                  }
                >
                  <Plus size={15} /> Add Company
                </button>
              </div>

              <Field label="Section Title" value={draft.experienceSection.title} onChange={(v) => updateDraft((d) => { d.experienceSection.title = v; })} />

              {draft.experienceSection.items.map((exp, eIdx) => (
                <div key={`${exp.company}-${eIdx}`} className="cms-card">
                  <div className="cms-card-header">
                    <strong>{exp.company || 'Company'}</strong>
                    <button
                      type="button"
                      className="cms-icon-danger"
                      onClick={() => updateDraft((d) => { d.experienceSection.items.splice(eIdx, 1); })}
                      aria-label="Delete company"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                  <div className="cms-grid-2">
                    <Field label="Company Name" value={exp.company} onChange={(v) => updateDraft((d) => { d.experienceSection.items[eIdx].company = v; })} />
                    <Field label="Logo Path" value={exp.logo} onChange={(v) => updateDraft((d) => { d.experienceSection.items[eIdx].logo = v; })} />
                  </div>

                  {exp.roles.map((role, rIdx) => (
                    <div key={`${role.title}-${rIdx}`} className="cms-subcard">
                      <div className="cms-card-header">
                        <span>Role {rIdx + 1}</span>
                        <button
                          type="button"
                          className="cms-icon-danger"
                          onClick={() => updateDraft((d) => { d.experienceSection.items[eIdx].roles.splice(rIdx, 1); })}
                          aria-label="Delete role"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                      <div className="cms-grid-2">
                        <Field label="Role Title" value={role.title} onChange={(v) => updateDraft((d) => { d.experienceSection.items[eIdx].roles[rIdx].title = v; })} />
                        <Field label="Timeline" value={role.date} onChange={(v) => updateDraft((d) => { d.experienceSection.items[eIdx].roles[rIdx].date = v; })} />
                      </div>
                      <Field label="Description" value={role.description} multiline rows={3} onChange={(v) => updateDraft((d) => { d.experienceSection.items[eIdx].roles[rIdx].description = v; })} />
                      <Field label="Tags (comma-separated)" value={(role.tags || []).join(', ')} onChange={(v) => updateDraft((d) => { d.experienceSection.items[eIdx].roles[rIdx].tags = splitComma(v); })} />
                    </div>
                  ))}

                  <button
                    type="button"
                    className="cms-btn cms-btn-secondary"
                    onClick={() =>
                      updateDraft((d) => {
                        d.experienceSection.items[eIdx].roles.push({
                          title: 'New Role',
                          date: 'Month YYYY – Month YYYY',
                          description: '',
                          tags: []
                        });
                      })
                    }
                  >
                    <Plus size={14} /> Add Role to {exp.company || 'Company'}
                  </button>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'tools' && (
            <div className="cms-panel">
              <div className="cms-panel-header">
                <h2 className="cms-panel-title">Tools Section</h2>
                <button
                  type="button"
                  className="cms-btn cms-btn-secondary"
                  onClick={() =>
                    updateDraft((d) => {
                      d.toolsSection.items.push({ name: 'New Tool', category: 'Category' });
                    })
                  }
                >
                  <Plus size={15} /> Add Tool
                </button>
              </div>

              <Field label="Section Title" value={draft.toolsSection.title} onChange={(v) => updateDraft((d) => { d.toolsSection.title = v; })} />
              <Field label="Intro Text" value={draft.toolsSection.intro} multiline rows={2} onChange={(v) => updateDraft((d) => { d.toolsSection.intro = v; })} />

              <div className="cms-tools-list">
                {draft.toolsSection.items.map((tool, idx) => (
                  <div key={`${tool.name}-${idx}`} className="cms-tool-row">
                    <input
                      type="text"
                      className="cms-input"
                      placeholder="Tool name"
                      value={tool.name}
                      onChange={(e) => updateDraft((d) => { d.toolsSection.items[idx].name = e.target.value; })}
                    />
                    <input
                      type="text"
                      className="cms-input"
                      placeholder="Category"
                      value={tool.category}
                      onChange={(e) => updateDraft((d) => { d.toolsSection.items[idx].category = e.target.value; })}
                    />
                    <button
                      type="button"
                      className="cms-icon-danger"
                      onClick={() => updateDraft((d) => { d.toolsSection.items.splice(idx, 1); })}
                      aria-label="Delete tool"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'contact' && (
            <div className="cms-panel">
              <h2 className="cms-panel-title">Contact &amp; Footer</h2>
              <div className="cms-grid-2">
                <Field label="LinkedIn Label" value={draft.contact.linkedinLabel} onChange={(v) => updateDraft((d) => { d.contact.linkedinLabel = v; })} />
                <Field label="LinkedIn URL" value={draft.contact.linkedinUrl} onChange={(v) => updateDraft((d) => { d.contact.linkedinUrl = v; })} />
                <Field label="GitHub Label" value={draft.contact.githubLabel} onChange={(v) => updateDraft((d) => { d.contact.githubLabel = v; })} />
                <Field label="GitHub URL" value={draft.contact.githubUrl} onChange={(v) => updateDraft((d) => { d.contact.githubUrl = v; })} />
                <Field label="Instagram Label" value={draft.contact.instagramLabel} onChange={(v) => updateDraft((d) => { d.contact.instagramLabel = v; })} />
                <Field label="Instagram URL" value={draft.contact.instagramUrl} onChange={(v) => updateDraft((d) => { d.contact.instagramUrl = v; })} />
                <Field label="Email Heading" value={draft.contact.emailLabel} onChange={(v) => updateDraft((d) => { d.contact.emailLabel = v; })} />
                <Field label="Email Address" value={draft.contact.email} onChange={(v) => updateDraft((d) => { d.contact.email = v; })} />
                <Field label="Availability Text" value={draft.contact.availabilityText} onChange={(v) => updateDraft((d) => { d.contact.availabilityText = v; })} />
                <Field label="Footer Name" value={draft.contact.name} onChange={(v) => updateDraft((d) => { d.contact.name = v; })} />
                <Field label="Copyright" value={draft.contact.copyright} onChange={(v) => updateDraft((d) => { d.contact.copyright = v; })} />
                <Field label="Big Banner Left Text" value={draft.contact.reachLeft} onChange={(v) => updateDraft((d) => { d.contact.reachLeft = v; })} />
                <Field label="Big Banner Right Text" value={draft.contact.reachRight} onChange={(v) => updateDraft((d) => { d.contact.reachRight = v; })} />
              </div>
              <Field label="Footer Quote (multi-line)" value={draft.contact.quote} multiline rows={2} onChange={(v) => updateDraft((d) => { d.contact.quote = v; })} />
            </div>
          )}

          <p className="cms-storage-note">
            {isSupabaseConfigured ? (
              <>
                Signed in as <strong>{session?.user?.email}</strong>
                {formattedUpdated ? ` · Last published ${formattedUpdated}` : ''}. Changes published here update live for all visitors via Supabase.
              </>
            ) : (
              <>
                Running in <strong>Local Draft Mode</strong> (changes save only in this browser). Connect Supabase env vars to enable real authentication and live publishing for all visitors.
              </>
            )}
          </p>
        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;
