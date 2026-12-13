import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  KeyRound,
  Lock,
  LogOut,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AppId,
  InstallerStatusMap,
  OoklaSpeedtestConfig,
  PRODUCTS,
  parseValidOoklaEmbedUrl,
} from '../utils/telemetry';
import { BrowserAppIcon, OptimizerAppIcon } from './ProductIcons';

interface AdminPortalModalProps {
  isOpen: boolean;
  onClose: () => void;
  installers: InstallerStatusMap;
  onInstallersChanged: () => Promise<void>;
  ooklaConfig: OoklaSpeedtestConfig;
  onOoklaConfigChanged: () => Promise<void>;
}

type AuthMode = 'env' | 'claimed' | 'unclaimed';

export function AdminPortalModal({
  isOpen,
  onClose,
  installers,
  onInstallersChanged,
  ooklaConfig,
  onOoklaConfigChanged,
}: AdminPortalModalProps) {
  const [authMode, setAuthMode] = useState<AuthMode>('unclaimed');
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [passcodeInput, setPasscodeInput] = useState('');
  const [confirmInput, setConfirmInput] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);

  const [versions, setVersions] = useState<Record<AppId, string>>({
    optimizer: 'v1.0.0',
    browser: 'v1.0.0',
  });
  const [uploadProgress, setUploadProgress] = useState<Record<AppId, number | null>>({
    optimizer: null,
    browser: null,
  });
  const [uploadNotice, setUploadNotice] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [ooklaInput, setOoklaInput] = useState(ooklaConfig.embedUrl || '');
  const [ooklaBusy, setOoklaBusy] = useState(false);

  useEffect(() => {
    setOoklaInput(ooklaConfig.embedUrl || '');
  }, [ooklaConfig.embedUrl, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;
    const checkStatus = async () => {
      try {
        const res = await fetch('/api/admin/status', {
          headers: adminToken ? { Authorization: `Bearer ${adminToken}` } : undefined,
          cache: 'no-store',
        });
        if (!res.ok || cancelled) return;
        const data = (await res.json()) as {
          mode: AuthMode;
          authenticated: boolean;
        };
        if (cancelled) return;
        setAuthMode(data.mode);
        if (!data.authenticated && adminToken) {
          setAdminToken(null);
        }
      } catch {
        // ignore transient fetch failure
      }
    };
    checkStatus();
    return () => {
      cancelled = true;
    };
  }, [isOpen, adminToken]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  const handleClaimOrLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    const trimmed = passcodeInput.trim();

    if (authMode === 'unclaimed') {
      if (trimmed.length < 8) {
        setAuthError('Admin passcode must be at least 8 characters.');
        return;
      }
      if (trimmed !== confirmInput.trim()) {
        setAuthError('Passcodes do not match.');
        return;
      }
    } else if (!trimmed) {
      setAuthError('Enter your admin passcode.');
      return;
    }

    setAuthBusy(true);
    try {
      const endpoint = authMode === 'unclaimed' ? '/api/admin/claim' : '/api/admin/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: trimmed }),
      });
      const data = (await res.json()) as { token?: string; mode?: AuthMode; error?: string };
      if (!res.ok || !data.token) {
        setAuthError(data.error || 'Authentication failed.');
        return;
      }
      setAdminToken(data.token);
      if (data.mode) setAuthMode(data.mode);
      setPasscodeInput('');
      setConfirmInput('');
    } catch {
      setAuthError('Network error while authenticating.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleFileUpload = (appId: AppId, file: File | null) => {
    if (!file || !adminToken) return;
    setUploadError(null);
    setUploadNotice(null);

    const ext = file.name.slice(file.name.lastIndexOf('.')).toLowerCase();
    if (!['.exe', '.msi', '.zip'].includes(ext)) {
      setUploadError('Only .exe, .msi, or .zip Windows installer files are allowed.');
      return;
    }

    const xhr = new XMLHttpRequest();
    xhr.open('POST', `/api/admin/installers/${appId}`, true);
    xhr.setRequestHeader('Authorization', `Bearer ${adminToken}`);
    xhr.setRequestHeader('Content-Type', 'application/octet-stream');
    xhr.setRequestHeader('X-Installer-Filename', file.name);
    xhr.setRequestHeader('X-Installer-Version', versions[appId] || 'v1.0.0');

    xhr.upload.onprogress = (ev) => {
      if (ev.lengthComputable && ev.total > 0) {
        setUploadProgress((prev) => ({
          ...prev,
          [appId]: Math.round((ev.loaded / ev.total) * 100),
        }));
      }
    };

    xhr.onload = async () => {
      setUploadProgress((prev) => ({ ...prev, [appId]: null }));
      try {
        const body = JSON.parse(xhr.responseText || '{}') as { error?: string; fileName?: string };
        if (xhr.status >= 200 && xhr.status < 300) {
          setUploadNotice(`Published ${body.fileName || file.name} for public download.`);
          await onInstallersChanged();
        } else {
          if (xhr.status === 401) setAdminToken(null);
          setUploadError(body.error || `Upload failed (${xhr.status}).`);
        }
      } catch {
        setUploadError('Unexpected server response during upload.');
      }
    };

    xhr.onerror = () => {
      setUploadProgress((prev) => ({ ...prev, [appId]: null }));
      setUploadError('Upload failed due to a network interruption.');
    };

    setUploadProgress((prev) => ({ ...prev, [appId]: 0 }));
    xhr.send(file);
  };

  const handleDeleteInstaller = async (appId: AppId) => {
    if (!adminToken) return;
    setUploadError(null);
    setUploadNotice(null);

    try {
      const res = await fetch(`/api/admin/installers/${appId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      if (res.status === 401) {
        setAdminToken(null);
        setUploadError('Session expired. Please sign in again.');
        return;
      }
      if (!res.ok) {
        setUploadError('Failed to remove installer.');
        return;
      }
      setUploadNotice(`Removed ${PRODUCTS[appId].name} installer.`);
      await onInstallersChanged();
    } catch {
      setUploadError('Failed to reach server.');
    }
  };

  const handleSaveOoklaUrl = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken) return;
    setUploadError(null);
    setUploadNotice(null);

    const trimmed = ooklaInput.trim();
    if (trimmed && !parseValidOoklaEmbedUrl(trimmed)) {
      setUploadError(
        'Enter a valid HTTPS Speedtest Custom URL (e.g. https://yourname.speedtestcustom.com).'
      );
      return;
    }

    setOoklaBusy(true);
    try {
      const res = await fetch('/api/admin/speedtest-config', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ embedUrl: trimmed }),
      });
      if (res.status === 401) {
        setAdminToken(null);
        setUploadError('Session expired. Please sign in again.');
        return;
      }
      const data = (await res.json()) as { error?: string; embedUrl?: string | null };
      if (!res.ok) {
        setUploadError(data.error || 'Failed to update Speedtest by Ookla embed URL.');
        return;
      }
      setUploadNotice(
        data.embedUrl
          ? 'Speedtest by Ookla embed URL updated.'
          : 'Cleared custom Ookla embed; section now launches Speedtest.net.'
      );
      await onOoklaConfigChanged();
    } catch {
      setUploadError('Failed to save Ookla Speedtest configuration.');
    } finally {
      setOoklaBusy(false);
    }
  };

  const apps: AppId[] = ['optimizer', 'browser'];

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="admin-modal-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-[#1e1e26] bg-[#0c0c10] p-6 sm:p-7 shadow-[0_32px_80px_-16px_rgba(0,0,0,0.95)]"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-[#00e5ff]">
                  Publisher Only · Protected Route
                </p>
                <h2
                  id="admin-modal-title"
                  className="mt-1 font-display text-xl sm:text-2xl font-bold tracking-tight text-white"
                >
                  Admin Installer Manager
                </h2>
              </div>

              <div className="flex items-center gap-2">
                {adminToken && (
                  <button
                    type="button"
                    onClick={() => setAdminToken(null)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#1e1e26] bg-[#050507] px-3 py-2 text-xs font-medium text-[#9ca3af] hover:text-white transition-colors cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Sign Out</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close admin portal"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#1e1e26] bg-[#050507] text-[#9ca3af] hover:text-white hover:border-[#00e5ff]/50 transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {!adminToken ? (
              <form onSubmit={handleClaimOrLogin} className="mt-6 space-y-4">
                <div className="rounded-xl border border-[#1e1e26] bg-[#050507] p-4 text-xs leading-relaxed text-[#9ca3af]">
                  {authMode === 'unclaimed' ? (
                    <p>
                      <strong className="text-white">First-run admin setup:</strong> Create
                      your publisher passcode to lock upload access to you only. Once set,
                      anyone can download uploaded installers, while uploads require your
                      passcode. You can also set{' '}
                      <code className="font-mono-tabular text-[#00e5ff]">ADMIN_PASSCODE</code>{' '}
                      in Secrets to override this anytime.
                    </p>
                  ) : (
                    <p>
                      Sign in with your admin passcode to upload or replace the Windows
                      installers served to visitors.
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="admin-passcode-input"
                    className="block text-xs font-medium text-[#d1d5db] mb-1.5"
                  >
                    {authMode === 'unclaimed' ? 'Create Admin Passcode (min 8 chars)' : 'Admin Passcode'}
                  </label>
                  <div className="relative">
                    <KeyRound
                      className="w-4 h-4 text-[#6b7280] absolute left-3.5 top-1/2 -translate-y-1/2"
                      aria-hidden="true"
                    />
                    <input
                      id="admin-passcode-input"
                      type="password"
                      autoComplete={authMode === 'unclaimed' ? 'new-password' : 'current-password'}
                      value={passcodeInput}
                      onChange={(e) => setPasscodeInput(e.target.value)}
                      placeholder="Enter passcode"
                      className="w-full rounded-xl border border-[#1e1e26] bg-[#050507] pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-[#4b5563] focus:border-[#00e5ff] focus:outline-none"
                    />
                  </div>
                </div>

                {authMode === 'unclaimed' && (
                  <div>
                    <label
                      htmlFor="admin-passcode-confirm"
                      className="block text-xs font-medium text-[#d1d5db] mb-1.5"
                    >
                      Confirm Passcode
                    </label>
                    <div className="relative">
                      <Lock
                        className="w-4 h-4 text-[#6b7280] absolute left-3.5 top-1/2 -translate-y-1/2"
                        aria-hidden="true"
                      />
                      <input
                        id="admin-passcode-confirm"
                        type="password"
                        autoComplete="new-password"
                        value={confirmInput}
                        onChange={(e) => setConfirmInput(e.target.value)}
                        placeholder="Repeat passcode"
                        className="w-full rounded-xl border border-[#1e1e26] bg-[#050507] pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-[#4b5563] focus:border-[#00e5ff] focus:outline-none"
                      />
                    </div>
                  </div>
                )}

                {authError && (
                  <p role="alert" className="text-xs font-medium text-rose-400">
                    {authError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={authBusy}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#00e5ff] px-5 py-3 text-sm font-bold text-[#050507] hover:bg-[#33ebff] disabled:opacity-60 transition-colors cursor-pointer"
                >
                  <span>
                    {authBusy
                      ? 'Verifying…'
                      : authMode === 'unclaimed'
                        ? 'Claim Admin Access'
                        : 'Unlock Installer Manager'}
                  </span>
                </button>
              </form>
            ) : (
              <div className="mt-6 space-y-5">
                {uploadNotice && (
                  <div
                    role="status"
                    className="flex items-center gap-2 rounded-xl border border-[#00e5ff]/40 bg-[#00e5ff]/10 px-4 py-3 text-xs text-[#00e5ff]"
                  >
                    <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{uploadNotice}</span>
                  </div>
                )}

                {uploadError && (
                  <div
                    role="alert"
                    className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs text-rose-300"
                  >
                    {uploadError}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {apps.map((appId) => {
                    const spec = PRODUCTS[appId];
                    const status = installers[appId];
                    const pct = uploadProgress[appId];

                    return (
                      <div
                        key={appId}
                        className="rounded-xl border border-[#1e1e26] bg-[#050507] p-5 flex flex-col justify-between gap-4"
                      >
                        <div>
                          <div className="flex items-center gap-3">
                            {appId === 'optimizer' ? (
                              <OptimizerAppIcon className="w-9 h-9 shrink-0" />
                            ) : (
                              <BrowserAppIcon className="w-9 h-9 shrink-0" />
                            )}
                            <div className="min-w-0">
                              <h3 className="font-display text-sm font-bold text-white truncate">
                                {spec.name}
                              </h3>
                              <p className="font-mono-tabular text-[11px] text-[#9ca3af] truncate">
                                {status?.uploaded
                                  ? `${status.version} • ${status.sizeLabel}`
                                  : 'No installer uploaded'}
                              </p>
                            </div>
                          </div>

                          {status?.uploaded && (
                            <div className="mt-3 rounded-lg border border-[#1e1e26] bg-[#0c0c10] p-2.5 text-[11px] text-[#9ca3af] space-y-1">
                              <div className="text-white font-medium truncate">
                                {status.fileName}
                              </div>
                              <div className="font-mono-tabular truncate">
                                SHA-256: {status.sha256}
                              </div>
                            </div>
                          )}

                          <div className="mt-3">
                            <label
                              htmlFor={`version-${appId}`}
                              className="block text-[11px] font-medium text-[#9ca3af] mb-1"
                            >
                              Release Version Tag
                            </label>
                            <input
                              id={`version-${appId}`}
                              type="text"
                              value={versions[appId]}
                              onChange={(e) =>
                                setVersions((prev) => ({ ...prev, [appId]: e.target.value }))
                              }
                              className="w-full rounded-lg border border-[#1e1e26] bg-[#0c0c10] px-3 py-1.5 font-mono-tabular text-xs text-white focus:border-[#00e5ff] focus:outline-none"
                            />
                          </div>
                        </div>

                        <div className="space-y-2">
                          {pct !== null && (
                            <div className="space-y-1">
                              <div className="flex justify-between font-mono-tabular text-[11px] text-[#00e5ff]">
                                <span>Uploading…</span>
                                <span>{pct}%</span>
                              </div>
                              <div className="h-1.5 w-full rounded-full bg-[#1e1e26] overflow-hidden">
                                <div
                                  className="h-full bg-[#00e5ff] transition-all"
                                  style={{ width: `${pct}%` }}
                                />
                              </div>
                            </div>
                          )}

                          <label className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#00e5ff] px-4 py-2.5 text-xs font-bold text-[#050507] hover:bg-[#33ebff] transition-colors cursor-pointer">
                            <Upload className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            <span>
                              {status?.uploaded ? 'Replace Installer (.exe)' : 'Upload Installer (.exe)'}
                            </span>
                            <input
                              type="file"
                              accept=".exe,.msi,.zip"
                              className="sr-only"
                              disabled={pct !== null}
                              onChange={(e) => {
                                const file = e.target.files?.[0] || null;
                                handleFileUpload(appId, file);
                                e.currentTarget.value = '';
                              }}
                            />
                          </label>

                          {status?.uploaded && (
                            <button
                              type="button"
                              onClick={() => handleDeleteInstaller(appId)}
                              className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#1e1e26] px-3 py-1.5 text-[11px] text-[#9ca3af] hover:text-rose-300 hover:border-rose-500/40 transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3 h-3" aria-hidden="true" />
                              <span>Remove File</span>
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <form
                  onSubmit={handleSaveOoklaUrl}
                  className="rounded-xl border border-[#1e1e26] bg-[#050507] p-5 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="font-display text-sm font-bold text-white">
                        Speedtest by Ookla Custom Embed (Optional)
                      </h3>
                      <p className="mt-0.5 text-[11px] text-[#9ca3af]">
                        Paste your authorized <code className="text-[#00e5ff]">https://*.speedtestcustom.com</code> URL to embed Ookla directly inside the page. Leave blank to link directly to speedtest.net.
                      </p>
                    </div>
                    {ooklaConfig.source === 'env' && (
                      <span className="font-mono-tabular text-[11px] text-[#00e5ff]">
                        Controlled by OOKLA_EMBED_URL secret
                      </span>
                    )}
                  </div>

                  <div className="flex flex-col sm:flex-row gap-2.5">
                    <input
                      type="url"
                      aria-label="Ookla Speedtest Custom Embed URL"
                      placeholder="https://yourbrand.speedtestcustom.com"
                      value={ooklaInput}
                      disabled={ooklaConfig.source === 'env' || ooklaBusy}
                      onChange={(e) => setOoklaInput(e.target.value)}
                      className="flex-1 rounded-xl border border-[#1e1e26] bg-[#0c0c10] px-3.5 py-2 font-mono-tabular text-xs text-white placeholder:text-[#4b5563] focus:border-[#00e5ff] focus:outline-none disabled:opacity-50"
                    />
                    <button
                      type="submit"
                      disabled={ooklaConfig.source === 'env' || ooklaBusy}
                      className="rounded-xl border border-[#1e1e26] bg-[#0c0c10] px-4 py-2 text-xs font-semibold text-white hover:border-[#00e5ff]/60 hover:text-[#00e5ff] disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      {ooklaBusy ? 'Saving…' : 'Save Ookla URL'}
                    </button>
                  </div>
                </form>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
