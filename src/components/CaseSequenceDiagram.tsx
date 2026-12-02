import React from 'react';
import { ArrowRight } from 'lucide-react';
import type { DossierSlug, ProjectSlug } from '../types/nightWatch';

interface SequenceConfig {
  heading: string;
  lanes: Array<{
    badge: string;
    tone: 'muted' | 'accent' | 'practical';
    steps: string[];
    note?: string;
  }>;
}

const SEQUENCES: Record<DossierSlug | ProjectSlug, SequenceConfig> = {
  'cve-2026-12261': {
    heading: 'Downloader sequence comparison',
    lanes: [
      {
        badge: 'BEFORE (THROUGH 3.9.4)',
        tone: 'muted',
        steps: ['Receive', 'Extract', 'Check'],
        note: 'Extract into shared data directory / Check installed archive integrity',
      },
      {
        badge: 'AFTER (NLTK 3.10.0 · PR #3625)',
        tone: 'accent',
        steps: ['Stage', 'Verify', 'Install'],
        note: "Verify staged archive before installation / Check each member's top-level directory against the package ID",
      },
    ],
  },
  'cve-2026-81723': {
    heading: 'Corpus reader pass comparison',
    lanes: [
      {
        badge: 'BEFORE (< 3.10.3)',
        tone: 'muted',
        steps: ['Read next block', 'Recheck accumulated fragment from its beginning'],
      },
      {
        badge: 'AFTER (NLTK 3.10.3 · COMMIT 7808692)',
        tone: 'accent',
        steps: ['Read next block', 'Carry forward tag state and the last opening delimiter'],
      },
    ],
  },
  'threat-intel-pipeline': {
    heading: 'Pipeline flow',
    lanes: [
      {
        badge: 'INGEST · 55,445 RECORDS',
        tone: 'practical',
        steps: ['URLhaus / Feodo / OTX', 'SQLite (45,024 IOCs)', 'Wazuh CDB lists'],
      },
    ],
  },
  'linux-hardening': {
    heading: 'Remediation sequence',
    lanes: [
      {
        badge: 'WAZUH SCA · ARCH LINUX',
        tone: 'accent',
        steps: ['26% baseline', 'Auth / Mounts / Sysctl', 'auditd + FIM', '83% hardened'],
      },
    ],
  },
  peelr: {
    heading: 'Static scan flow',
    lanes: [
      {
        badge: 'PEELR V3 · GO STDLIB',
        tone: 'accent',
        steps: ['JS source input', 'String-literal scan', 'Secrets / Endpoints / DOM sinks'],
      },
    ],
  },
  siteguard: {
    heading: 'Probe cadence',
    lanes: [
      {
        badge: 'FLASK · APSCHEDULER',
        tone: 'accent',
        steps: ['17 weekly checks', '30-minute probes', 'Alert after 2 consecutive failures'],
      },
    ],
  },
  netpulse: {
    heading: 'Concurrent collectors',
    lanes: [
      {
        badge: 'GO · BUBBLE TEA',
        tone: 'accent',
        steps: ['Gateway RTT', 'DNS timing', 'RX/TX delta', 'External MTR'],
      },
    ],
  },
  'palm-leaf-curse': {
    heading: 'Case topology',
    lanes: [
      {
        badge: 'DOCKER COMPOSE · 4 FLASK CONTAINERS',
        tone: 'practical',
        steps: ['Web recon', '7 chapters', 'ext2 disk image'],
      },
    ],
  },
};

export const CaseSequenceDiagram: React.FC<{ slug: DossierSlug | ProjectSlug }> = ({ slug }) => {
  const cfg = SEQUENCES[slug];
  if (!cfg) return null;

  return (
    <figure
      className="rounded-card bg-paper-2/65 border-l-2 border-l-practical p-4 space-y-3"
      aria-label={cfg.heading}
    >
      <figcaption className="nw-hud-label text-muted">{cfg.heading}</figcaption>
      <div className="space-y-3">
        {cfg.lanes.map((lane) => (
          <div key={lane.badge} className="space-y-1.5 border-t border-rule pt-2.5 first:border-t-0 first:pt-0">
            <span
              className={`nw-hud-label block ${
                lane.tone === 'accent'
                  ? 'text-accent'
                  : lane.tone === 'practical'
                  ? 'text-practical'
                  : 'text-muted'
              }`}
            >
              {lane.badge}
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              {lane.steps.map((step, i) => (
                <React.Fragment key={step}>
                  <span
                    className={`font-mono text-xs px-2 py-0.5 border-b ${
                      lane.tone === 'accent'
                        ? 'border-accent text-ink'
                        : lane.tone === 'practical'
                        ? 'border-practical text-ink'
                        : 'border-rule text-ink-2'
                    }`}
                  >
                    {step}
                  </span>
                  {i < lane.steps.length - 1 && (
                    <ArrowRight className="w-3.5 h-3.5 text-muted shrink-0" aria-hidden="true" />
                  )}
                </React.Fragment>
              ))}
            </div>
            {lane.note && (
              <p className="font-mono text-xs text-ink-2 leading-relaxed">{lane.note}</p>
            )}
          </div>
        ))}
      </div>
    </figure>
  );
};
