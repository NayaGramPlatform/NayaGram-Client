import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  ExternalLink,
  GitBranch,
  Globe,
  Monitor,
  RefreshCw,
  Smartphone,
  TabletSmartphone,
  Terminal,
  X,
} from 'lucide-react';

interface DownloadModalProps {
  isOpen: boolean;
  isInstallable: boolean;
  isInstalled: boolean;
  isIOS: boolean;
  onInstallPWA: () => Promise<boolean>;
  onClose: () => void;
}

type PlatformTab = 'android' | 'desktop' | 'ios' | 'web' | 'actions';

interface WorkflowArtifact {
  id: number;
  name: string;
  size_in_bytes: number;
  expired: boolean;
}

interface WorkflowRun {
  id: number;
  name: string;
  status: string;
  conclusion: string | null;
  html_url: string;
  created_at: string;
  head_branch: string;
  artifacts?: WorkflowArtifact[];
}

const PAYAGRAM_REPO = 'rabbinfo/PayaGramAndroid';
const PAYAGRAM_REPO_URL = `https://github.com/${PAYAGRAM_REPO}`;
const PAYAGRAM_RELEASES_URL = `${PAYAGRAM_REPO_URL}/releases`;
const PAYAGRAM_LATEST_APK_URL = `${PAYAGRAM_REPO_URL}/releases/latest/download/PayaGram-Release.apk`;
const PAYAGRAM_LATEST_ARM64_APK_URL = `${PAYAGRAM_REPO_URL}/releases/latest/download/PayaGram-arm64-Release.apk`;
const PAYAGRAM_ACTIONS_URL = `${PAYAGRAM_REPO_URL}/actions`;

export const DownloadModal: React.FC<DownloadModalProps> = ({
  isOpen,
  isInstallable,
  isInstalled,
  isIOS,
  onInstallPWA,
  onClose,
}) => {
  const [tab, setTab] = useState<PlatformTab>(() => {
    if (isIOS) return 'ios';
    if (typeof navigator !== 'undefined' && /android/i.test(navigator.userAgent)) {
      return 'android';
    }
    return 'desktop';
  });
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [copiedCli, setCopiedCli] = useState(false);

  // Live GitHub Actions state for rabbinfo/PayaGramAndroid
  const [runs, setRuns] = useState<WorkflowRun[]>([]);
  const [runsLoading, setRunsLoading] = useState(false);
  const [runsError, setRunsError] = useState<string | null>(null);
  const [refreshTick, setRefreshTick] = useState(0);

  useEffect(() => {
    if (!isOpen || tab !== 'actions') return;

    let cancelled = false;
    const loadRuns = async () => {
      setRunsLoading(true);
      setRunsError(null);
      try {
        const res = await fetch(
          `https://api.github.com/repos/${PAYAGRAM_REPO}/actions/runs?per_page=4`
        );
        if (!res.ok) {
          throw new Error(`GitHub API returned status ${res.status}`);
        }
        const data = (await res.json()) as { workflow_runs?: WorkflowRun[] };
        const list = data.workflow_runs ?? [];

        const enriched = await Promise.all(
          list.map(async (run) => {
            try {
              const artRes = await fetch(
                `https://api.github.com/repos/${PAYAGRAM_REPO}/actions/runs/${run.id}/artifacts`
              );
              if (!artRes.ok) return run;
              const artData = (await artRes.json()) as { artifacts?: WorkflowArtifact[] };
              return { ...run, artifacts: artData.artifacts ?? [] };
            } catch {
              return run;
            }
          })
        );

        if (!cancelled) {
          setRuns(enriched);
        }
      } catch (err) {
        if (!cancelled) {
          setRunsError(
            err instanceof Error
              ? err.message
              : 'Could not load GitHub Actions runs right now.'
          );
        }
      } finally {
        if (!cancelled) setRunsLoading(false);
      }
    };

    loadRuns();
    return () => {
      cancelled = true;
    };
  }, [isOpen, tab, refreshTick]);

  if (!isOpen) return null;

  const appUrl = typeof window !== 'undefined' ? window.location.origin : '';
  const ghCliCmd = `gh run download -R ${PAYAGRAM_REPO}`;

  const handleCopyUrl = async () => {
    if (!appUrl) return;
    try {
      await navigator.clipboard.writeText(appUrl);
      setCopiedUrl(true);
      window.setTimeout(() => setCopiedUrl(false), 1600);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleCopyCli = async () => {
    try {
      await navigator.clipboard.writeText(ghCliCmd);
      setCopiedCli(true);
      window.setTimeout(() => setCopiedCli(false), 1600);
    } catch {
      // ignore clipboard errors
    }
  };

  const formatMb = (bytes: number) => `${(bytes / (1024 * 1024)).toFixed(1)} MB`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
      <div className="w-full max-w-2xl max-h-[90vh] flex flex-col rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden">
        {/* Header with PayaGram App Identity */}
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src="/pwa-192x192.png"
              alt="PayaGram Messenger Icon"
              className="w-11 h-11 rounded-xl shrink-0 border border-slate-200 dark:border-slate-700"
            />
            <div className="min-w-0">
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 truncate">
                Download PayaGram Messenger
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                Package: <span className="font-mono-tabular">org.payagram.platform</span> · MD
                RABBI MIA (@rabbinfo) · Credits: NayaGram Platform
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Download Window"
            className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Platform Switcher */}
        <div className="px-5 pt-4">
          <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800 overflow-x-auto custom-scrollbar">
            <button
              type="button"
              onClick={() => setTab('android')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                tab === 'android'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              Android
            </button>
            <button
              type="button"
              onClick={() => setTab('desktop')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                tab === 'desktop'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
              }`}
            >
              <Monitor className="w-3.5 h-3.5" />
              Desktop
            </button>
            <button
              type="button"
              onClick={() => setTab('ios')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                tab === 'ios'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
              }`}
            >
              <TabletSmartphone className="w-3.5 h-3.5" />
              iOS
            </button>
            <button
              type="button"
              onClick={() => setTab('web')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                tab === 'web'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
              }`}
            >
              <Globe className="w-3.5 h-3.5" />
              Web PWA
            </button>
            <button
              type="button"
              onClick={() => setTab('actions')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                tab === 'actions'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
              }`}
            >
              <GitBranch className="w-3.5 h-3.5" />
              GitHub Actions
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto custom-scrollbar p-5 space-y-4">
          {tab === 'android' && (
            <div className="space-y-4">
              <div className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 space-y-3">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    PayaGram Android (org.payagram.platform)
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    v4.26.94 PG · Android 7.0+ (SDK 24+) · Signed v1+v2+v3 APK · Repository: rabbinfo/PayaGramAndroid
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <a
                    href={PAYAGRAM_LATEST_ARM64_APK_URL}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-sky-600 text-white text-xs font-medium hover:bg-sky-700 whitespace-nowrap shrink-0"
                  >
                    <Download className="w-4 h-4" />
                    Direct APK (64-bit arm64 · Fast)
                  </a>

                  <a
                    href={PAYAGRAM_LATEST_APK_URL}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Universal APK (32+64 bit)
                  </a>

                  <a
                    href={PAYAGRAM_RELEASES_URL}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
                  >
                    All Releases (APK &amp; AAB)
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>

                  <button
                    type="button"
                    onClick={() => setTab('actions')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
                  >
                    <GitBranch className="w-3.5 h-3.5" />
                    Actions Builds
                  </button>
                </div>

                <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                  Tip: Tap the direct <span className="font-mono-tabular">.apk</span> file to install
                  after download completes (do not extract the <span className="font-mono-tabular">.apk</span>{' '}
                  file inside ZArchiver/File Manager). If using Actions Artifacts, extract the{' '}
                  <span className="font-mono-tabular">.zip</span> once first, then install the{' '}
                  <span className="font-mono-tabular">.apk</span>.
                </p>
              </div>

              <div className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 space-y-2.5">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Install PayaGram App on Android Browser
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  Open this app in Chrome or Edge on Android to install <strong>PayaGram</strong>{' '}
                  (<span className="font-mono-tabular">org.payagram.platform</span>) directly to
                  your home screen with offline caching and standalone window mode.
                </p>
                {isInstallable && !isInstalled && (
                  <button
                    type="button"
                    onClick={onInstallPWA}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-900 dark:bg-sky-600 text-white text-xs font-medium hover:opacity-90"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Install PayaGram Now
                  </button>
                )}
              </div>
            </div>
          )}

          {tab === 'desktop' && (
            <div className="space-y-4">
              <div className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 space-y-3">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Install PayaGram on Windows, macOS, Linux & ChromeOS
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Standalone desktop app (<span className="font-mono-tabular">payagram-web</span>)
                    with offline support, custom icon, and app name &ldquo;PayaGram Messenger&rdquo;.
                  </p>
                </div>

                {isInstalled ? (
                  <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                    PayaGram is already installed and running in standalone mode.
                  </p>
                ) : isInstallable ? (
                  <button
                    type="button"
                    onClick={onInstallPWA}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-sky-600 text-white text-xs font-medium hover:bg-sky-700"
                  >
                    <Download className="w-4 h-4" />
                    Install PayaGram Desktop App
                  </button>
                ) : (
                  <ol className="text-xs text-slate-600 dark:text-slate-300 space-y-1.5 list-decimal list-inside leading-relaxed">
                    <li>
                      Open the standalone PayaGram URL in Chrome, Edge, or Brave (outside embedded
                      preview frames).
                    </li>
                    <li>
                      Click the <strong>Install PayaGram</strong> icon in the browser address bar
                      or open the browser menu and choose <strong>Install PayaGram Messenger</strong>.
                    </li>
                    <li>
                      Launch <strong>PayaGram</strong> from your Windows Start Menu, macOS
                      Applications, or Linux app launcher.
                    </li>
                  </ol>
                )}
              </div>

              <div className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-slate-800 dark:text-slate-100">
                    Standalone App URL
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-mono-tabular truncate max-w-md">
                    {appUrl}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleCopyUrl}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
                >
                  {copiedUrl ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      Copy Link
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {tab === 'ios' && (
            <div className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 space-y-3">
              <div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Install PayaGram on iPhone & iPad (Safari)
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Adds PayaGram Messenger directly to your iOS Home Screen with full-screen launch.
                </p>
              </div>
              <ol className="text-xs text-slate-600 dark:text-slate-300 space-y-2 list-decimal list-inside leading-relaxed">
                <li>
                  Open this page in <strong>Safari</strong> on your iPhone or iPad.
                </li>
                <li>
                  Tap the <strong>Share</strong> icon in the Safari toolbar.
                </li>
                <li>
                  Scroll down and tap <strong>Add to Home Screen</strong>.
                </li>
                <li>
                  Confirm the app name <strong>PayaGram</strong> and tap <strong>Add</strong>.
                </li>
              </ol>
            </div>
          )}

          {tab === 'web' && (
            <div className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 space-y-3">
              <div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Cross-Platform Progressive Web App (PWA)
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Works offline with Service Worker caching, Voice Studio Pro DSP, and PayaGram
                  Guard 2FA across Android, iOS, Windows, macOS, and Linux.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                {isInstallable && !isInstalled && (
                  <button
                    type="button"
                    onClick={onInstallPWA}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-sky-600 text-white text-xs font-medium hover:bg-sky-700"
                  >
                    <Download className="w-4 h-4" />
                    Install PayaGram PWA
                  </button>
                )}
                <a
                  href={PAYAGRAM_REPO_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  PayaGram Repository
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <a
                  href={PAYAGRAM_RELEASES_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  PayaGram Releases
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          )}

          {tab === 'actions' && (
            <div className="space-y-4">
              {/* Step-by-step GitHub Actions Guide */}
              <div className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    How to Build &amp; Download PayaGram from GitHub Actions
                  </h3>
                  <a
                    href={PAYAGRAM_ACTIONS_URL}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-sky-600 dark:text-sky-400 hover:underline whitespace-nowrap shrink-0"
                  >
                    Open Actions Tab
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
                <ol className="text-xs text-slate-600 dark:text-slate-300 space-y-1.5 list-decimal list-inside leading-relaxed">
                  <li>
                    Open your <span className="font-mono-tabular">{PAYAGRAM_REPO}</span>{' '}
                    <strong>Actions</strong> tab on GitHub and enable workflows if prompted.
                  </li>
                  <li>
                    Select <strong>Build PayaGram Web &amp; PWA</strong> (for{' '}
                    <span className="font-mono-tabular">PayaGram-Web-PWA</span>) or{' '}
                    <strong>Build PayaGram AAB &amp; APK</strong> (for{' '}
                    <span className="font-mono-tabular">PayaGram-Release-APK</span>), then click{' '}
                    <strong>Run workflow</strong>.
                  </li>
                  <li>
                    Wait for the green check (<span className="text-emerald-600 font-semibold">✓</span>),
                    open that workflow run, and scroll down to <strong>Artifacts</strong>.
                  </li>
                  <li>
                    Click <span className="font-mono-tabular">PayaGram-Release-APK</span> or{' '}
                    <span className="font-mono-tabular">PayaGram-Web-PWA</span> while signed into
                    GitHub to download the <span className="font-mono-tabular">.zip</span> archive,
                    then extract and install.
                  </li>
                </ol>
              </div>

              {/* Live GitHub Actions Runs & Artifacts */}
              <div className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <GitBranch className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />
                    <span className="text-xs font-semibold text-slate-900 dark:text-slate-100 font-mono-tabular truncate">
                      {PAYAGRAM_REPO}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setRefreshTick((n) => n + 1)}
                    disabled={runsLoading}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-50 whitespace-nowrap shrink-0"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${runsLoading ? 'animate-spin' : ''}`} />
                    Refresh
                  </button>
                </div>

                {runsLoading ? (
                  <div className="py-6 text-center text-xs text-slate-500 dark:text-slate-400">
                    Fetching live GitHub Actions runs for {PAYAGRAM_REPO}…
                  </div>
                ) : runsError ? (
                  <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/60 flex items-start gap-2 text-xs text-rose-700 dark:text-rose-300">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{runsError}</span>
                  </div>
                ) : runs.length === 0 ? (
                  <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800/40 text-center space-y-2">
                    <p className="text-xs font-medium text-slate-700 dark:text-slate-200">
                      No workflow runs yet on {PAYAGRAM_REPO}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Enable GitHub Actions on the repository and click Run workflow to generate
                      downloadable PayaGram APK, AAB, and Web PWA artifacts.
                    </p>
                    <a
                      href={PAYAGRAM_ACTIONS_URL}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-600 text-white text-xs font-medium hover:bg-sky-700"
                    >
                      Trigger Workflow on GitHub
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                ) : (
                  <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden">
                    {runs.map((run) => {
                      const isSuccess = run.conclusion === 'success';
                      const isFail = run.conclusion === 'failure';
                      return (
                        <div
                          key={run.id}
                          className="p-3 bg-white dark:bg-slate-900 space-y-2"
                        >
                          <div className="flex items-center justify-between gap-3">
                            <div className="flex items-center gap-2 min-w-0">
                              {isSuccess ? (
                                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                              ) : isFail ? (
                                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                              ) : (
                                <Clock className="w-4 h-4 text-amber-600 shrink-0" />
                              )}
                              <div className="min-w-0">
                                <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                                  {run.name}
                                </p>
                                <p className="text-[11px] text-slate-500 dark:text-slate-400 font-mono-tabular">
                                  {run.head_branch} · {run.conclusion ?? run.status} ·{' '}
                                  {run.created_at.slice(0, 10)}
                                </p>
                              </div>
                            </div>

                            <a
                              href={run.html_url}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
                            >
                              Open Run
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          </div>

                          {run.artifacts && run.artifacts.length > 0 && (
                            <div className="pl-6 flex flex-wrap items-center gap-2">
                              {run.artifacts.map((art) => (
                                <a
                                  key={art.id}
                                  href={run.html_url}
                                  target="_blank"
                                  rel="noreferrer"
                                  title="GitHub requires signing in on the workflow run page to download artifact ZIPs"
                                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-100 dark:bg-slate-800 text-xs font-medium text-sky-700 dark:text-sky-300 hover:bg-sky-50 dark:hover:bg-sky-950/50"
                                >
                                  <Download className="w-3 h-3" />
                                  <span>{art.name}</span>
                                  <span className="text-[11px] text-slate-500 dark:text-slate-400 font-mono-tabular">
                                    ({formatMb(art.size_in_bytes)})
                                  </span>
                                </a>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* GitHub CLI Quick Download Command */}
                <div className="pt-2 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 dark:border-slate-800">
                  <div className="flex items-center gap-2 min-w-0">
                    <Terminal className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <code className="text-xs font-mono-tabular text-slate-700 dark:text-slate-200 truncate">
                      {ghCliCmd}
                    </code>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyCli}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
                  >
                    {copiedCli ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        Copy CLI
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Attribution Strip */}
          <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span>
              PayaGram (org.payagram.platform) · MD RABBI MIA (@rabbinfo) · Credits: NayaGram
              Platform
            </span>
            <span>GNU GPL v2.0+</span>
          </div>
        </div>
      </div>
    </div>
  );
};
