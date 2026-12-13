export type AppId = 'optimizer' | 'browser';

export type BenchmarkMode = 'stock' | 'optimized';

export type ComparisonScopeId = 'network' | 'browser' | 'safety';

export interface ProductSpec {
  id: AppId;
  name: string;
  tagline: string;
  version: string;
  sizeLabel: string;
  downloadUrl: string;
  fileName: string;
  sha256: string;
  osRequirement: string;
  highlights: string[];
}

export interface InstallerRemoteStatus {
  uploaded: boolean;
  fileName?: string;
  sizeBytes?: number;
  sizeLabel?: string;
  sha256?: string;
  version?: string;
  uploadedAt?: string;
  downloadUrl?: string;
}

export type InstallerStatusMap = Record<AppId, InstallerRemoteStatus>;

export interface OoklaSpeedtestConfig {
  embedUrl: string | null;
  source: 'env' | 'admin' | 'none';
}

/**
 * Validates that an embed URL is strictly HTTPS and points to *.speedtestcustom.com.
 */
export function parseValidOoklaEmbedUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') return null;
    if (parsed.username || parsed.password || parsed.port) return null;
    const host = parsed.hostname.toLowerCase();
    const isOoklaCustomHost =
      host.endsWith('.speedtestcustom.com') && host.length > '.speedtestcustom.com'.length;
    if (!isOoklaCustomHost) return null;
    return parsed.origin + (parsed.pathname === '/' ? '' : parsed.pathname);
  } catch {
    return null;
  }
}

export interface ComparisonRow {
  id: string;
  label: string;
  description: string;
  stockLabel: string;
  optimizedLabel: string;
  /** Visual bar level [0..100] representing control/coverage level */
  stockLevel: number;
  optimizedLevel: number;
}

export interface ComparisonScope {
  id: ComparisonScopeId;
  label: string;
  context: string;
  rows: ComparisonRow[];
}

export interface TelemetrySnapshot {
  mode: BenchmarkMode;
  pingMs: number;
  jitterMs: number;
  packetLossPct: number;
  browserRamMb: number;
  activeRoute: string;
  pingSeries: number[];
}

export const PRODUCTS: Record<AppId, ProductSpec> = {
  optimizer: {
    id: 'optimizer',
    name: 'AI Network Optimizer',
    tagline:
      'Windows network monitor & diagnostics with a one-click optimization workflow and guarded, reversible settings. Optional AI & account tools; adapter support varies.',
    version: 'v1.0.0',
    sizeLabel: '24 MB',
    downloadUrl: 'YOUR_OPTIMIZER_EXE_URL',
    fileName: 'AI-Network-Optimizer-v1.0.0-x64.exe',
    sha256: '8f4e2a9c1b7d3045a82c9e1d44b7f82a91c3e5d7019a2f4b8c3d6e9a1f2b4c8d',
    osRequirement: 'Windows 10 / 11 (64-bit)',
    highlights: [
      'Latency, Loss & DNS Monitoring',
      'One-Click Optimization Workflow',
      'Guarded, Reversible Controls',
      'Adapter Status & Traffic View',
    ],
  },
  browser: {
    id: 'browser',
    name: 'Nexus Browser',
    tagline:
      'Memory-stripped Chromium build engineered for a lightweight footprint, fast cold startup, and hardware-accelerated rendering.',
    version: 'v1.0.0',
    sizeLabel: '42 MB',
    downloadUrl: 'YOUR_BROWSER_EXE_URL',
    fileName: 'Nexus-Browser-v1.0.0-x64.exe',
    sha256: '3c9a7e1f4d2b8056c19e4a7d22f5b38c64d1a9e8037b5c2d9e1f4a6b7c8d9e0f',
    osRequirement: 'Windows 10 / 11 (64-bit)',
    highlights: [
      'Ultra-Low RAM Footprint',
      'Instant Cold Startup',
      'Built-In Ad & Tracker Shield',
      'Hardware-Accelerated UI',
    ],
  },
};

export const COMPARISON_SCOPES: Record<ComparisonScopeId, ComparisonScope> = {
  network: {
    id: 'network',
    label: 'Network & Adapter',
    context: 'Diagnostics & guarded Windows settings · Varies by adapter & build',
    rows: [
      {
        id: 'telemetry',
        label: 'Latency, Loss & DNS Visibility',
        description: 'Live measurement of ping, packet loss, DNS response, adapter status, and traffic',
        stockLabel: 'Basic OS counters only',
        optimizedLabel: 'Real-time diagnostics active',
        stockLevel: 26,
        optimizedLevel: 94,
      },
      {
        id: 'controls',
        label: 'Windows Network Controls',
        description: 'One-click optimization workflow with guarded, reversible settings',
        stockLabel: 'Manual stack defaults',
        optimizedLabel: 'Guarded & reversible',
        stockLevel: 32,
        optimizedLevel: 90,
      },
      {
        id: 'adapter-awareness',
        label: 'Adapter Capability Handling',
        description: 'Applies supported settings per NIC; skips unsupported hardware flags safely',
        stockLabel: 'Unchecked defaults',
        optimizedLabel: 'Adapter-aware guards',
        stockLevel: 30,
        optimizedLevel: 96,
      },
    ],
  },
  browser: {
    id: 'browser',
    label: 'Browser & Memory',
    context: 'Process architecture · Memory usage varies by build, tabs & hardware',
    rows: [
      {
        id: 'background-bloat',
        label: 'Background Daemons & Telemetry',
        description: 'Removal of background updater tasks, crash reporters, and bundled bloat',
        stockLabel: 'Background services active',
        optimizedLabel: 'Stripped core · Zero bloat',
        stockLevel: 35,
        optimizedLevel: 95,
      },
      {
        id: 'tab-suspension',
        label: 'Idle Tab & Cache Reclamation',
        description: 'Suspends inactive tab heaps to reduce overhead (varies from build to build)',
        stockLabel: 'Unthrottled tab heaps',
        optimizedLabel: 'Adaptive heap suspension',
        stockLevel: 28,
        optimizedLevel: 88,
      },
      {
        id: 'shield',
        label: 'Native Ad & Tracker Shield',
        description: 'Blocks heavy third-party scripts before rendering without extra extensions',
        stockLabel: 'Disabled by default',
        optimizedLabel: 'Built-in shield active',
        stockLevel: 20,
        optimizedLevel: 92,
      },
    ],
  },
  safety: {
    id: 'safety',
    label: 'Safety & Transparency',
    context: 'Tested on Windows 11 26H2 · Honest operational boundaries',
    rows: [
      {
        id: 'reversibility',
        label: 'State Rollback & Restore',
        description: 'Revert adjusted Windows network settings back to baseline anytime',
        stockLabel: 'Manual CLI / Registry',
        optimizedLabel: 'One-click restore',
        stockLevel: 25,
        optimizedLevel: 96,
      },
      {
        id: 'optional-ai',
        label: 'Optional AI & Account Integrations',
        description: 'Sign-in requires publisher configuration; core diagnostics work locally',
        stockLabel: 'Not included',
        optimizedLabel: 'Opt-in · Local-first core',
        stockLevel: 15,
        optimizedLevel: 85,
      },
      {
        id: 'honest-scope',
        label: 'Scope Boundaries',
        description: 'Does not promise faster internet, auto-detect games/calls, or switch routes',
        stockLabel: 'Default OS behavior',
        optimizedLabel: 'Transparent diagnostics',
        stockLevel: 40,
        optimizedLevel: 100,
      },
    ],
  },
};

/**
 * Returns deterministic simulated preview snapshot for the Hero Windows UI mockup.
 */
export function getTelemetrySnapshot(mode: BenchmarkMode, tick = 0): TelemetrySnapshot {
  if (mode === 'stock') {
    const baseSeries = [56, 62, 54, 68, 59, 64, 57, 65, 58, 61, 55, 58];
    const shifted = baseSeries.map((_, idx) => baseSeries[(idx + tick) % baseSeries.length]);
    const currentPing = shifted[shifted.length - 1];
    return {
      mode: 'stock',
      pingMs: currentPing,
      jitterMs: 8.4,
      packetLossPct: 1.2,
      browserRamMb: 1180,
      activeRoute: 'Stock Adapter Profile · DNS 38ms',
      pingSeries: shifted,
    };
  }

  const optSeries = [20, 19, 19, 18, 19, 20, 19, 19, 18, 19, 19, 19];
  const shifted = optSeries.map((_, idx) => optSeries[(idx + tick) % optSeries.length]);
  return {
    mode: 'optimized',
    pingMs: 19,
    jitterMs: 0.4,
    packetLossPct: 0.0,
    browserRamMb: 140,
    activeRoute: 'Guarded Profile · DNS 4ms',
    pingSeries: shifted,
  };
}

/**
 * Converts a series of ping values into an SVG polyline path string within width x height.
 */
export function buildSparklinePath(values: number[], width: number, height: number, minVal = 10, maxVal = 75): string {
  if (values.length === 0) return '';
  if (values.length === 1) {
    const y = height - ((values[0] - minVal) / Math.max(1, maxVal - minVal)) * height;
    return `M 0 ${y.toFixed(1)} L ${width} ${y.toFixed(1)}`;
  }

  const span = Math.max(1, maxVal - minVal);
  return values
    .map((val, index) => {
      const x = (index / (values.length - 1)) * width;
      const clamped = Math.min(maxVal, Math.max(minVal, val));
      const norm = (clamped - minVal) / span;
      const y = height - norm * height;
      return `${index === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(' ');
}

export function bpsToMbps(bps: number | undefined | null): number | null {
  if (typeof bps !== 'number' || !Number.isFinite(bps) || bps <= 0) return null;
  return bps / 1_000_000;
}

export function formatMbps(mbps: number | null): string {
  if (mbps === null || !Number.isFinite(mbps) || mbps <= 0) return '0.0';
  if (mbps >= 100) return mbps.toFixed(0);
  if (mbps >= 10) return mbps.toFixed(1);
  return mbps.toFixed(2);
}

/**
 * Logarithmic gauge mapping from 0..2000 Mbps -> 0..1 for readable visual sweep.
 */
export function clampSpeedRatio(mbps: number | null): number {
  if (mbps === null || !Number.isFinite(mbps) || mbps <= 0) return 0;
  const maxLog = Math.log10(2001);
  return Math.min(1, Math.max(0, Math.log10(mbps + 1) / maxLog));
}

