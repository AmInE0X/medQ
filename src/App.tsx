import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  ClipboardCheck,
  Database,
  FilePlus2,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Menu,
  ShieldCheck,
  UserCog,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { AdminPortalView } from './components/AdminPortalView.tsx';
import { ContributionStudio } from './components/ContributionStudio.tsx';
import { DashboardView } from './components/DashboardView.tsx';
import { DoctorReviewCenter } from './components/DoctorReviewCenter.tsx';
import { LandingPage } from './components/LandingPage.tsx';
import { LanguageToggle } from './components/LanguageToggle.tsx';
import { MyContributionsView } from './components/MyContributionsView.tsx';
import { ProfileSettingsView } from './components/ProfileSettingsView.tsx';
import { ResearchExplorerView } from './components/ResearchExplorerView.tsx';
import { ThemeToggle } from './components/ThemeToggle.tsx';
import { auth, authFetch, logOut, signInWithGoogle } from './lib/firebase.ts';
import { useLanguage } from './lib/i18n.tsx';
import type {
  AppView,
  ContributionRecord,
  DashboardSummary,
  UserProfile,
} from './types/medquest.ts';

export default function App() {
  const { t } = useLanguage();
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);

  const [view, setView] = useState<AppView>('dashboard');
  const [editingRecord, setEditingRecord] = useState<ContributionRecord | null>(
    null,
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const viewTitles: Record<AppView, string> = {
    dashboard: t.nav.dashboard,
    studio: t.nav.studio,
    'my-contributions': t.nav.myContributions,
    'review-center': t.nav.reviewCenter,
    'research-explorer': t.nav.researchExplorer,
    admin: t.nav.admin,
    profile: t.nav.profile,
  };

  const loadWorkspaceProfile = useCallback(async () => {
    setProfileLoading(true);
    setProfileError(null);
    try {
      const res = await authFetch('/api/me');
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to load MedQuest profile.');
      }
      setProfile(data.user);
      setSummary(data.summary);
    } catch (err) {
      setProfileError(
        err instanceof Error ? err.message : 'Unable to connect to workspace.',
      );
    } finally {
      setProfileLoading(false);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      setAuthReady(true);
      if (user) {
        loadWorkspaceProfile();
      } else {
        setProfile(null);
        setSummary(null);
      }
    });
    return () => unsubscribe();
  }, [loadWorkspaceProfile]);

  const handleSignIn = async () => {
    setAuthError(null);
    setSigningIn(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Google sign-in was cancelled.';
      setAuthError(msg);
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    await logOut();
    setView('dashboard');
    setEditingRecord(null);
  };

  const navigate = (nextView: AppView) => {
    if (nextView !== 'studio') {
      setEditingRecord(null);
    }
    setView(nextView);
    setMobileMenuOpen(false);
  };

  if (!authReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-300 text-sm">
        {t.auth.initializing}
      </div>
    );
  }

  if (!firebaseUser) {
    return (
      <LandingPage
        onSignIn={handleSignIn}
        signingIn={signingIn}
        authError={authError}
      />
    );
  }

  const navItems: {
    id: AppView;
    label: string;
    Icon: typeof LayoutDashboard;
    hidden?: boolean;
  }[] = [
    { id: 'dashboard', label: t.nav.dashboard, Icon: LayoutDashboard },
    { id: 'studio', label: t.nav.studio, Icon: FilePlus2 },
    { id: 'my-contributions', label: t.nav.myContributions, Icon: FolderKanban },
    { id: 'research-explorer', label: t.nav.researchExplorer, Icon: Database },
    { id: 'review-center', label: t.nav.reviewCenter, Icon: ClipboardCheck },
    {
      id: 'admin',
      label: t.nav.admin,
      Icon: ShieldCheck,
      hidden: profile?.role !== 'admin',
    },
    { id: 'profile', label: t.nav.profile, Icon: UserCog },
  ];

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col border-e border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shrink-0">
        <div className="h-16 px-6 flex items-center border-b border-slate-200 dark:border-slate-800">
          <button
            type="button"
            onClick={() => navigate('dashboard')}
            className="text-xl font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap"
          >
            {t.brand}
          </button>
        </div>

        <nav
          aria-label="Workspace Navigation"
          className="flex-1 p-4 space-y-1 overflow-y-auto"
        >
          {navItems
            .filter((item) => !item.hidden)
            .map(({ id, label, Icon }) => {
              const active = view === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => navigate(id)}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-teal-50 dark:bg-teal-950/60 text-teal-800 dark:text-teal-300'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">{label}</span>
                </button>
              );
            })}
        </nav>

        <div className="p-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
          {profile && (
            <div className="text-xs">
              <p className="font-semibold text-slate-900 dark:text-white truncate">
                {profile.displayName || profile.email}
              </p>
              <p className="text-slate-500 dark:text-slate-400 truncate">
                {profile.role}
                {profile.doctorVerified
                  ? ` · ${t.dashboard.verifiedPhysician}`
                  : ''}
              </p>
            </div>
          )}

          <button
            type="button"
            onClick={handleSignOut}
            className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.auth.signOut}</span>
          </button>
        </div>
      </aside>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/50"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[85vw] bg-white dark:bg-slate-900 border-e border-slate-200 dark:border-slate-800 flex flex-col">
            <div className="h-14 px-5 flex items-center justify-between border-b border-slate-200 dark:border-slate-800">
              <span className="text-lg font-bold text-slate-900 dark:text-white">
                {t.brand}
              </span>
              <button
                type="button"
                aria-label="Close navigation menu"
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 text-slate-500 hover:text-slate-900 dark:hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <nav className="flex-1 p-4 space-y-1">
              {navItems
                .filter((item) => !item.hidden)
                .map(({ id, label, Icon }) => {
                  const active = view === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => navigate(id)}
                      className={`w-full flex items-center gap-3 px-3.5 py-2.5 text-sm font-medium rounded-lg transition-colors ${
                        active
                          ? 'bg-teal-50 dark:bg-teal-950/60 text-teal-800 dark:text-teal-300'
                          : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>{label}</span>
                    </button>
                  );
                })}
            </nav>

            <div className="p-4 border-t border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={handleSignOut}
                className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.auth.signOut}</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 px-4 sm:px-8 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 flex items-center justify-between gap-4 sticky top-0 z-20">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              aria-label="Open navigation menu"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200"
            >
              <Menu className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400 truncate">
              <span className="font-medium text-slate-700 dark:text-slate-300">
                {t.brand}
              </span>
              <span aria-hidden="true">/</span>
              <span className="font-semibold text-slate-900 dark:text-white truncate">
                {viewTitles[view]}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <LanguageToggle compact />
            <ThemeToggle compact />
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto">
          {profileError ? (
            <div
              role="alert"
              className="p-6 rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/40 space-y-3"
            >
              <p className="font-semibold text-rose-900 dark:text-rose-200">
                {t.common.profileSyncError}
              </p>
              <p className="text-sm text-rose-800 dark:text-rose-300">
                {profileError}
              </p>
              <button
                type="button"
                onClick={loadWorkspaceProfile}
                className="px-4 py-2 text-xs font-semibold text-white bg-rose-700 hover:bg-rose-800 rounded-lg"
              >
                {t.common.retry}
              </button>
            </div>
          ) : !profile ? (
            <div className="space-y-4">
              <div className="h-24 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 animate-pulse" />
              <div className="h-56 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 animate-pulse" />
            </div>
          ) : (
            <>
              {view === 'dashboard' && (
                <DashboardView
                  user={profile}
                  summary={summary}
                  loading={profileLoading}
                  onNavigate={navigate}
                />
              )}

              {view === 'studio' && (
                <ContributionStudio
                  user={profile}
                  editingRecord={editingRecord}
                  onConsentAccepted={loadWorkspaceProfile}
                  onCancelEdit={() => {
                    setEditingRecord(null);
                    navigate('my-contributions');
                  }}
                  onSaved={() => {
                    loadWorkspaceProfile();
                    if (editingRecord) {
                      setEditingRecord(null);
                      navigate('my-contributions');
                    }
                  }}
                />
              )}

              {view === 'my-contributions' && (
                <MyContributionsView
                  onNewContribution={() => navigate('studio')}
                  onEditContribution={(record) => {
                    setEditingRecord(record);
                    setView('studio');
                  }}
                  onChanged={loadWorkspaceProfile}
                />
              )}

              {view === 'review-center' && (
                <DoctorReviewCenter
                  user={profile}
                  onReviewCompleted={loadWorkspaceProfile}
                  onGoToProfile={() => navigate('profile')}
                />
              )}

              {view === 'research-explorer' && <ResearchExplorerView />}

              {view === 'admin' && profile.role === 'admin' && (
                <AdminPortalView
                  currentUser={profile}
                  onUserUpdated={loadWorkspaceProfile}
                />
              )}

              {view === 'profile' && (
                <ProfileSettingsView
                  user={profile}
                  onUpdated={loadWorkspaceProfile}
                />
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}
