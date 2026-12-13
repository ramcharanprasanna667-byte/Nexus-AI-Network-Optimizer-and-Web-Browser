import React, { useEffect, useRef, useState } from 'react';
import SpeedTestEngine, { type Scores } from '@cloudflare/speedtest';
import {
  Activity,
  ArrowDown,
  ArrowUp,
  ExternalLink,
  Gauge,
  Globe,
  RotateCcw,
  Square,
  Waves,
} from 'lucide-react';
import {
  OoklaSpeedtestConfig,
  bpsToMbps,
  clampSpeedRatio,
  formatMbps,
} from '../utils/telemetry';

interface SpeedTestSectionProps {
  ooklaConfig: OoklaSpeedtestConfig;
  onOpenAdminPortal?: () => void;
}

type TestPhase = 'idle' | 'latency' | 'download' | 'upload' | 'complete' | 'error';

interface EdgeNodeMeta {
  city?: string;
  colo?: string;
  country?: string;
  asn?: string;
}

const PHASE_LABELS: Record<TestPhase, string> = {
  idle: 'Ready — measures Ping, then full Download, then full Upload',
  latency: 'Step 1/3 · Probing idle Ping & Jitter…',
  download: 'Step 2/3 · Running sustained Download test…',
  upload: 'Step 3/3 · Running sustained Upload test…',
  complete: 'Speed test complete — Ping, Download, Upload & Quality ready',
  error: 'Speed test interrupted — please try again',
};

export function SpeedTestSection({
  ooklaConfig,
  onOpenAdminPortal,
}: SpeedTestSectionProps) {
  const embedUrl = ooklaConfig.embedUrl;

  const [phase, setPhase] = useState<TestPhase>('idle');
  const [phaseSeconds, setPhaseSeconds] = useState(0);
  const [pingMs, setPingMs] = useState<number | null>(null);
  const [jitterMs, setJitterMs] = useState<number | null>(null);
  const [downloadMbps, setDownloadMbps] = useState<number | null>(null);
  const [uploadMbps, setUploadMbps] = useState<number | null>(null);
  const [downLoadedPingMs, setDownLoadedPingMs] = useState<number | null>(null);
  const [upLoadedPingMs, setUpLoadedPingMs] = useState<number | null>(null);
  const [scores, setScores] = useState<Scores | null>(null);
  const [edgeMeta, setEdgeMeta] = useState<EdgeNodeMeta | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const engineRef = useRef<SpeedTestEngine | null>(null);
  const phaseStartRef = useRef<number>(0);

  useEffect(() => {
    return () => {
      engineRef.current?.pause();
      engineRef.current = null;
    };
  }, []);

  const isRunning = phase === 'latency' || phase === 'download' || phase === 'upload';

  useEffect(() => {
    if (!isRunning) {
      setPhaseSeconds(0);
      return;
    }
    phaseStartRef.current = Date.now();
    setPhaseSeconds(0);
    const id = window.setInterval(() => {
      setPhaseSeconds((Date.now() - phaseStartRef.current) / 1000);
    }, 200);
    return () => window.clearInterval(id);
  }, [phase, isRunning]);

  const handleCancel = () => {
    engineRef.current?.pause();
    engineRef.current = null;
    setPhase('idle');
  };

  const runLiveTest = async () => {
    engineRef.current?.pause();
    engineRef.current = null;

    setErrorMessage(null);
    setPingMs(null);
    setJitterMs(null);
    setDownloadMbps(null);
    setUploadMbps(null);
    setDownLoadedPingMs(null);
    setUpLoadedPingMs(null);
    setScores(null);
    setPhase('latency');

    // Probe nearest Cloudflare global edge server metadata (non-blocking)
    fetch('https://speed.cloudflare.com/__down?bytes=1024', { cache: 'no-store' })
      .then((res) => {
        const city = res.headers.get('cf-meta-city') || undefined;
        const colo = res.headers.get('cf-meta-colo') || undefined;
        const country = res.headers.get('cf-meta-country') || undefined;
        const asn = res.headers.get('cf-meta-asn') || undefined;
        if (city || colo || asn) {
          setEdgeMeta({ city, colo, country, asn });
        }
      })
      .catch(() => {
        // ignore metadata lookup failure; core engine handles measurement errors
      });

    // Strictly sequential Ookla-style phases:
    // 1) Idle Ping & Jitter -> 2) Full sustained Download -> 3) Full sustained Upload
    const engine = new SpeedTestEngine({
      autoStart: false,
      logAimApiUrl: null,
      bandwidthFinishRequestDuration: 1500,
      abortRequestDuration: 4500,
      measurements: [
        { type: 'latency', numPackets: 15 },
        { type: 'download', bytes: 1e5, count: 3 },
        { type: 'download', bytes: 1e6, count: 5 },
        { type: 'download', bytes: 1e7, count: 5 },
        { type: 'download', bytes: 2.5e7, count: 4 },
        { type: 'download', bytes: 5e7, count: 3 },
        { type: 'upload', bytes: 1e5, count: 3 },
        { type: 'upload', bytes: 1e6, count: 5 },
        { type: 'upload', bytes: 1e7, count: 5 },
        { type: 'upload', bytes: 2.5e7, count: 4 },
        { type: 'upload', bytes: 5e7, count: 2 },
      ],
    });

    engineRef.current = engine;

    const syncResults = () => {
      if (engineRef.current !== engine) return;
      const lat = engine.results.getUnloadedLatency();
      const jit = engine.results.getUnloadedJitter();
      const dl = bpsToMbps(engine.results.getDownloadBandwidth());
      const ul = bpsToMbps(engine.results.getUploadBandwidth());
      const dlLat = engine.results.getDownLoadedLatency();
      const ulLat = engine.results.getUpLoadedLatency();

      if (typeof lat === 'number' && Number.isFinite(lat)) setPingMs(lat);
      if (typeof jit === 'number' && Number.isFinite(jit)) setJitterMs(jit);
      if (dl !== null) setDownloadMbps(dl);
      if (ul !== null) setUploadMbps(ul);
      if (typeof dlLat === 'number' && Number.isFinite(dlLat)) setDownLoadedPingMs(dlLat);
      if (typeof ulLat === 'number' && Number.isFinite(ulLat)) setUpLoadedPingMs(ulLat);
    };

    engine.onPhaseChange = ({ measurement }) => {
      if (engineRef.current !== engine) return;
      if (measurement.type === 'latency') setPhase('latency');
      if (measurement.type === 'download') setPhase('download');
      if (measurement.type === 'upload') setPhase('upload');
    };

    engine.onResultsChange = () => {
      syncResults();
    };

    engine.onError = (message) => {
      if (engineRef.current !== engine) return;
      setErrorMessage(message);
      setPhase('error');
      engine.pause();
    };

    engine.onFinish = (results) => {
      if (engineRef.current !== engine) return;
      syncResults();
      try {
        setScores(results.getScores());
      } catch {
        // scores optional
      }
      setPhase('complete');
    };

    engine.play();
  };

  // SVG 240-degree speedometer arc calculations
  const radius = 84;
  const circumference = 2 * Math.PI * radius;
  const arcFraction = 240 / 360;
  const maxArcLength = circumference * arcFraction;
  const activeMbps =
    phase === 'upload'
      ? uploadMbps
      : phase === 'download' || phase === 'complete'
        ? downloadMbps
        : null;
  const gaugeRatio = clampSpeedRatio(activeMbps);
  const activeArcLength = maxArcLength * gaugeRatio;

  const nodeLabel = edgeMeta?.colo
    ? `${edgeMeta.city ? `${edgeMeta.city} ` : ''}(${edgeMeta.colo}${edgeMeta.country ? `, ${edgeMeta.country}` : ''})${edgeMeta.asn ? ` · AS${edgeMeta.asn}` : ''}`
    : 'Automatic nearest global edge PoP';

  const stepIndex =
    phase === 'latency'
      ? 1
      : phase === 'download'
        ? 2
        : phase === 'upload'
          ? 3
          : phase === 'complete'
            ? 4
            : 0;

  return (
    <section
      id="speedtest"
      aria-labelledby="speedtest-heading"
      className="relative overflow-hidden py-20 sm:py-24 px-4 sm:px-6"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[420px] w-full max-w-[780px] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(0,229,255,0.09),transparent_70%)] blur-3xl"
      />

      <div className="relative mx-auto max-w-5xl">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
          <div className="max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#00e5ff]">
              {embedUrl ? 'Speedtest by Ookla' : 'Live Public Network Diagnostics'}
            </p>
            <h2
              id="speedtest-heading"
              className="mt-3 font-display text-3xl sm:text-4xl font-bold tracking-tight text-white [text-wrap:balance]"
            >
              Test Your Internet Speed
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#9ca3af]">
              {embedUrl
                ? 'Run Speedtest Custom by Ookla directly inside Nexus against global servers.'
                : 'Sequential ISP speed test: measures idle Ping & Jitter first, runs a full Download pass, then runs an equal Upload pass and loaded-latency report.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {!embedUrl && (
              isRunning ? (
                <button
                  type="button"
                  onClick={handleCancel}
                  className="inline-flex items-center gap-2 rounded-xl border border-[#1e1e26] bg-[#0c0c10] px-5 py-3 text-sm font-semibold text-white hover:border-[#00e5ff]/60 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Square className="w-4 h-4 text-[#00e5ff]" aria-hidden="true" />
                  <span>Stop Test</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={runLiveTest}
                  data-testid="speedtest-start-button"
                  className="inline-flex items-center gap-2.5 rounded-xl bg-[#00e5ff] px-6 py-3 text-sm font-bold text-[#050507] shadow-[0_0_24px_rgba(0,229,255,0.35)] hover:bg-[#33ebff] hover:shadow-[0_0_32px_rgba(0,229,255,0.55)] active:scale-[0.98] transition-all duration-150 cursor-pointer whitespace-nowrap"
                >
                  {phase === 'complete' ? (
                    <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
                  ) : (
                    <Gauge className="w-4 h-4 shrink-0" aria-hidden="true" />
                  )}
                  <span>{phase === 'complete' ? 'Run Again' : 'Start Speed Test'}</span>
                </button>
              )
            )}

            <a
              href="https://www.speedtest.net"
              target="_blank"
              rel="noopener noreferrer"
              data-testid="ookla-launch-link"
              className="inline-flex items-center gap-2 rounded-xl border border-[#1e1e26] bg-[#0c0c10] px-4 py-3 text-xs font-semibold text-[#d1d5db] hover:border-[#00e5ff]/60 hover:text-white transition-colors whitespace-nowrap"
            >
              <span>Speedtest by Ookla</span>
              <ExternalLink className="w-3.5 h-3.5 text-[#00e5ff] shrink-0" aria-hidden="true" />
            </a>
          </div>
        </div>

        <div
          data-testid="speedtest-panel"
          data-phase={phase}
          className="mt-8 glass-card rounded-2xl overflow-hidden"
        >
          {embedUrl ? (
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1e1e26] bg-[#07070a] px-5 py-3 text-xs text-[#9ca3af]">
                <div className="flex items-center gap-2">
                  <Gauge className="w-4 h-4 text-[#00e5ff]" aria-hidden="true" />
                  <span className="font-medium text-white">Speedtest Custom by Ookla</span>
                  <span className="font-mono-tabular text-[#6b7280] hidden sm:inline">
                    · {new URL(embedUrl).hostname}
                  </span>
                </div>
                <a
                  href="https://www.speedtest.net"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[#00e5ff] hover:underline"
                >
                  <span>Open on Speedtest.net</span>
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>
              </div>
              <iframe
                src={embedUrl}
                title="Speedtest by Ookla"
                allow="autoplay; fullscreen"
                referrerPolicy="no-referrer-when-downgrade"
                className="w-full h-[580px] border-0 bg-[#050507]"
              />
            </div>
          ) : (
            <div className="p-6 sm:p-8">
              {/* Sequential Phase Bar */}
              <div className="mb-7 grid grid-cols-3 gap-2 text-[11px] font-medium">
                {[
                  { idx: 1, label: '1. Ping & Jitter' },
                  { idx: 2, label: '2. Download' },
                  { idx: 3, label: '3. Upload & Quality' },
                ].map((step) => {
                  const active = stepIndex === step.idx;
                  const completed = stepIndex > step.idx;
                  return (
                    <div
                      key={step.idx}
                      className={`rounded-lg border px-3 py-2 flex items-center justify-between gap-2 transition-colors ${
                        active
                          ? 'border-[#00e5ff]/60 bg-[#00e5ff]/10 text-[#00e5ff]'
                          : completed
                            ? 'border-[#1e1e26] bg-[#050507] text-white'
                            : 'border-[#1e1e26] bg-[#050507] text-[#6b7280]'
                      }`}
                    >
                      <span className="truncate">{step.label}</span>
                      {active && (
                        <span className="font-mono-tabular shrink-0">
                          {phaseSeconds.toFixed(0)}s
                        </span>
                      )}
                      {completed && (
                        <span className="font-mono-tabular text-[#00e5ff] shrink-0">
                          Done
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                {/* Left Speedometer Arc */}
                <div className="lg:col-span-5 flex flex-col items-center justify-center">
                  <div className="relative w-56 h-52 flex items-center justify-center">
                    <svg viewBox="0 0 220 200" className="w-full h-full" aria-hidden="true">
                      <defs>
                        <linearGradient id="edgeSpeedGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                          <stop offset="0%" stopColor="#0099b8" />
                          <stop offset="100%" stopColor="#00e5ff" />
                        </linearGradient>
                      </defs>

                      <circle
                        cx="110"
                        cy="110"
                        r={radius}
                        fill="none"
                        stroke="#1e1e26"
                        strokeWidth="12"
                        strokeLinecap="round"
                        strokeDasharray={`${maxArcLength} ${circumference}`}
                        transform="rotate(150 110 110)"
                      />

                      <circle
                        cx="110"
                        cy="110"
                        r={radius}
                        fill="none"
                        stroke="url(#edgeSpeedGrad)"
                        strokeWidth="12"
                        strokeLinecap="round"
                        strokeDasharray={`${activeArcLength} ${circumference}`}
                        transform="rotate(150 110 110)"
                        style={{
                          transition: 'stroke-dasharray 180ms cubic-bezier(0.16, 1, 0.3, 1)',
                        }}
                      />
                    </svg>

                    <div className="absolute inset-0 flex flex-col items-center justify-center pt-3">
                      <span className="text-[11px] font-semibold uppercase tracking-[0.15em] text-[#00e5ff]">
                        {phase === 'upload'
                          ? 'Upload'
                          : phase === 'download'
                            ? 'Download'
                            : phase === 'latency'
                              ? 'Latency'
                              : phase === 'complete'
                                ? 'Download'
                                : 'Speed'}
                      </span>
                      <span
                        data-testid="speedtest-gauge-value"
                        className="mt-1 font-mono-tabular text-4xl font-bold tracking-tight text-white"
                      >
                        {phase === 'latency' && activeMbps === null
                          ? pingMs !== null
                            ? `${pingMs.toFixed(0)}`
                            : '…'
                          : formatMbps(activeMbps)}
                      </span>
                      <span className="mt-0.5 font-mono-tabular text-xs text-[#9ca3af]">
                        {phase === 'latency' ? 'ms RTT' : 'Mbps'}
                      </span>
                    </div>
                  </div>

                  <p
                    role="status"
                    aria-live="polite"
                    className={`mt-1 text-xs font-medium text-center ${
                      phase === 'error' ? 'text-rose-400' : 'text-[#9ca3af]'
                    }`}
                  >
                    {errorMessage ? `${PHASE_LABELS.error}: ${errorMessage}` : PHASE_LABELS[phase]}
                  </p>
                </div>

                {/* Right 4 Metric Tiles */}
                <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="rounded-xl border border-[#1e1e26] bg-[#050507] p-5">
                    <div className="flex items-center justify-between text-xs text-[#9ca3af]">
                      <span>Idle Ping (RTT)</span>
                      <Activity className="w-4 h-4 text-[#00e5ff]" aria-hidden="true" />
                    </div>
                    <div
                      data-testid="speedtest-ping"
                      className="mt-3 font-mono-tabular text-2xl sm:text-3xl font-bold text-white"
                    >
                      {pingMs !== null ? `${pingMs.toFixed(1)} ms` : '—'}
                    </div>
                    <p className="mt-1 text-xs text-[#6b7280]">
                      {downLoadedPingMs !== null || upLoadedPingMs !== null
                        ? `Loaded: ${downLoadedPingMs !== null ? `${downLoadedPingMs.toFixed(0)} ms ↓` : '—'} / ${upLoadedPingMs !== null ? `${upLoadedPingMs.toFixed(0)} ms ↑` : '—'}`
                        : 'Median unloaded edge RTT'}
                    </p>
                  </div>

                  <div className="rounded-xl border border-[#1e1e26] bg-[#050507] p-5">
                    <div className="flex items-center justify-between text-xs text-[#9ca3af]">
                      <span>Jitter</span>
                      <Waves className="w-4 h-4 text-[#00e5ff]" aria-hidden="true" />
                    </div>
                    <div
                      data-testid="speedtest-jitter"
                      className="mt-3 font-mono-tabular text-2xl sm:text-3xl font-bold text-white"
                    >
                      {jitterMs !== null ? `${jitterMs.toFixed(1)} ms` : '—'}
                    </div>
                    <p className="mt-1 text-xs text-[#6b7280]">
                      Edge latency variance
                    </p>
                  </div>

                  <div className="rounded-xl border border-[#1e1e26] bg-[#050507] p-5">
                    <div className="flex items-center justify-between text-xs text-[#9ca3af]">
                      <span>Download</span>
                      <ArrowDown className="w-4 h-4 text-[#00e5ff]" aria-hidden="true" />
                    </div>
                    <div
                      data-testid="speedtest-download"
                      className="mt-3 font-mono-tabular text-2xl sm:text-3xl font-bold text-[#00e5ff]"
                    >
                      {downloadMbps !== null ? `${formatMbps(downloadMbps)} Mbps` : '—'}
                    </div>
                    <p className="mt-1 text-xs text-[#6b7280]">
                      Sustained download pass (P90)
                    </p>
                  </div>

                  <div className="rounded-xl border border-[#1e1e26] bg-[#050507] p-5">
                    <div className="flex items-center justify-between text-xs text-[#9ca3af]">
                      <span>Upload</span>
                      <ArrowUp className="w-4 h-4 text-[#00e5ff]" aria-hidden="true" />
                    </div>
                    <div
                      data-testid="speedtest-upload"
                      className="mt-3 font-mono-tabular text-2xl sm:text-3xl font-bold text-white"
                    >
                      {uploadMbps !== null ? `${formatMbps(uploadMbps)} Mbps` : '—'}
                    </div>
                    <p className="mt-1 text-xs text-[#6b7280]">
                      Sustained upload pass (P90)
                    </p>
                  </div>
                </div>
              </div>

              {/* Footer Metadata & Scores */}
              <div className="mt-7 pt-5 border-t border-[#1e1e26] flex flex-wrap items-center justify-between gap-3 text-xs text-[#9ca3af]">
                <div className="flex items-center gap-2">
                  <Globe className="w-3.5 h-3.5 text-[#00e5ff] shrink-0" aria-hidden="true" />
                  <span className="font-mono-tabular">Edge Node: {nodeLabel}</span>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  {scores?.gaming && (
                    <span className="font-mono-tabular text-[#00e5ff]">
                      Gaming: {scores.gaming.classificationName.toUpperCase()} · Streaming:{' '}
                      {scores.streaming?.classificationName.toUpperCase()} · Video Calls:{' '}
                      {scores.rtc?.classificationName.toUpperCase()}
                    </span>
                  )}
                  {onOpenAdminPortal && (
                    <button
                      type="button"
                      onClick={onOpenAdminPortal}
                      className="text-[11px] text-[#6b7280] hover:text-[#00e5ff] transition-colors cursor-pointer"
                    >
                      Have Ookla Speedtest Custom? Configure embed
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
