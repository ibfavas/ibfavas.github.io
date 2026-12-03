import type { DossierSlug, MiniGameId, PanelTarget } from '../types/nightWatch';
import { exteriorZones, memoryCards, profile, projects } from './archiveData';
import type { InteriorPin, WorldPin } from '../world/worldLayout';

export type SpotActionLabel =
  | 'OPEN FILE'
  | 'ENTER OFFICE'
  | 'EXIT OFFICE'
  | 'TALK'
  | 'ASK INAYA'
  | 'RIDE'
  | 'PLAY';

export type SpotPopupVariant =
  | 'file'
  | 'threshold'
  | 'dialogue'
  | 'companion'
  | 'vehicle'
  | 'game';

export type SpotActionTarget =
  | { kind: 'panel'; target: PanelTarget; dossierSlug?: DossierSlug }
  | { kind: 'enter-interior' }
  | { kind: 'exit-interior' }
  | { kind: 'inaya'; entryNodeId?: string }
  | { kind: 'mount-cycle' }
  | { kind: 'game'; gameId: MiniGameId };

export interface SpotPopupData {
  id: string;
  variant: SpotPopupVariant;
  fileTab: string;
  title: string;
  lines: string[];
  actionLabel: SpotActionLabel;
  worldPos: [number, number, number];
  isInterior: boolean;
  action: SpotActionTarget;
}

const zoneById = new Map(exteriorZones.map((z) => [z.id, z]));
const projectBySlug = new Map(projects.map((p) => [p.slug, p]));

export function buildWorldPinPopup(
  pin: WorldPin,
  collectedCount = 0,
  totalDossiers = 7
): SpotPopupData {
  const id = pin.id;

  if (id === 'home') {
    return {
      id,
      variant: 'file',
      fileTab: '01 · HOME',
      title: memoryCards.home.title,
      lines: [profile.summary, profile.quote],
      actionLabel: 'OPEN FILE',
      worldPos: pin.position,
      isInterior: false,
      action: { kind: 'panel', target: { kind: 'about' } },
    };
  }

  if (id === 'office') {
    const zone = zoneById.get('office');
    return {
      id,
      variant: 'threshold',
      fileTab: 'THRESHOLD · 02',
      title: zone?.shortRole ?? 'The Case Room',
      lines: [
        'SOC interior with the wall map, three-monitor desk, archive shelf, credentials wall, and window.',
        'Collectible dossiers and disclosed Python NLTK CVEs are filed inside.',
      ],
      actionLabel: 'ENTER OFFICE',
      worldPos: pin.position,
      isInterior: false,
      action: { kind: 'enter-interior' },
    };
  }

  if (id === 'watchtower') {
    const proj = projectBySlug.get('threat-intel-pipeline');
    return {
      id,
      variant: 'file',
      fileTab: '03 · WATCHTOWER',
      title: proj?.title ?? 'Threat Intelligence Pipeline',
      lines: [
        'Python and SQLite CTI pipeline aggregating URLhaus, Feodo Tracker, and AlienVault OTX.',
        '55,445 feed records normalized into 45,024 scored indicators for Wazuh CDB export.',
      ],
      actionLabel: 'OPEN FILE',
      worldPos: pin.position,
      isInterior: false,
      action: {
        kind: 'panel',
        target: { kind: 'writeup', slug: 'threat-intel-pipeline' },
        dossierSlug: 'threat-intel-pipeline',
      },
    };
  }

  if (id === 'workshop-peelr' || id === 'workshop-netpulse' || id === 'workshop-siteguard') {
    const slug = id.replace('workshop-', '') as 'peelr' | 'netpulse' | 'siteguard';
    const proj = projectBySlug.get(slug);
    if (proj) {
      return {
        id,
        variant: 'file',
        fileTab: '04 · WORKSHOP',
        title: proj.title,
        lines: [
          `${proj.category} — ${proj.subtitle}.`,
          proj.description.split('. ')[0] + '.',
        ],
        actionLabel: 'OPEN FILE',
        worldPos: pin.position,
        isInterior: false,
        action: {
          kind: 'panel',
          target: { kind: 'project', slug: proj.slug },
          dossierSlug: proj.writeupSlug,
        },
      };
    }
  }

  if (id === 'houseboat') {
    return {
      id,
      variant: 'file',
      fileTab: '05 · HOUSEBOAT',
      title: 'Writeups Library',
      lines: [
        'Reading lamp moored on the canal holding five engineering writeups and two CVE disclosures.',
        'Includes Linux Hardening (SCA 26% to 83%), Threat Intel Pipeline, Peelr, SiteGuard, and NetPulse.',
      ],
      actionLabel: 'OPEN FILE',
      worldPos: pin.position,
      isInterior: false,
      action: { kind: 'panel', target: { kind: 'work-directory', tab: 'writeups' } },
    };
  }

  if (id === 'old-tree') {
    const proj = projectBySlug.get('palm-leaf-curse');
    return {
      id,
      variant: 'file',
      fileTab: '06 · OLD TREE',
      title: proj?.title ?? 'The Palm-Leaf Curse',
      lines: memoryCards['old-tree'].lines,
      actionLabel: 'OPEN FILE',
      worldPos: pin.position,
      isInterior: false,
      action: { kind: 'panel', target: { kind: 'project', slug: 'palm-leaf-curse' } },
    };
  }

  if (id === 'inaya') {
    return buildInayaPopup(pin.position, collectedCount, totalDossiers);
  }

  if (id === 'game-quiz') {
    return {
      id,
      variant: 'game',
      fileTab: 'FAIRGROUND · 07',
      title: 'Cybersecurity Quiz',
      lines: [
        'Eight practical security questions covering phishing clues, MFA, hashing, public Wi-Fi, and backups.',
        'Instant feedback per round with your best score saved locally.',
      ],
      actionLabel: 'PLAY',
      worldPos: pin.position,
      isInterior: false,
      action: { kind: 'game', gameId: 'quiz' },
    };
  }

  if (id === 'game-osint') {
    return {
      id,
      variant: 'game',
      fileTab: 'JETTY BOARD · 08',
      title: 'OSINT Challenge',
      lines: [
        'Three Kerala field photographs pinned to the canal jetty board with progressive clues.',
        'Identify each coastal or backwater landmark using visual cues and hints.',
      ],
      actionLabel: 'PLAY',
      worldPos: pin.position,
      isInterior: false,
      action: { kind: 'game', gameId: 'osint' },
    };
  }

  if (id === 'game-phish') {
    return {
      id,
      variant: 'game',
      fileTab: 'FAIRGROUND · 09',
      title: 'Spot the Phish',
      lines: [
        'Inspect six dispatched inbox alerts — sender headers, links, attachments, and urgency framing.',
        'Classify legitimate messages vs phishing lures and inspect the forensic signal breakdown.',
      ],
      actionLabel: 'PLAY',
      worldPos: pin.position,
      isInterior: false,
      action: { kind: 'game', gameId: 'phish' },
    };
  }

  const fallbackTarget =
    pin.action.type === 'panel'
      ? pin.action.target
      : ({ kind: 'work-directory', tab: 'projects' } as const);

  return {
    id,
    variant: 'file',
    fileTab: 'FIELD FILE',
    title: pin.label,
    lines: [pin.sublabel || 'Inspect this archive entry from the Night Watch ledger.'],
    actionLabel: 'OPEN FILE',
    worldPos: pin.position,
    isInterior: false,
    action: { kind: 'panel', target: fallbackTarget },
  };
}

export function buildStationPopup(pin: InteriorPin): SpotPopupData {
  if (pin.id === 'station-desk') {
    return {
      id: pin.id,
      variant: 'file',
      fileTab: 'CASE ROOM · DESK',
      title: pin.label,
      lines: [
        'Three monitors tracking CVE-2026-12261 (NLTK Downloader) and CVE-2026-81723 (XMLCorpusView).',
        'Open the CVE index to inspect advisory records, CWE details, and upstream fixes.',
      ],
      actionLabel: 'OPEN FILE',
      worldPos: pin.position,
      isInterior: true,
      action: { kind: 'panel', target: { kind: 'work-directory', tab: 'cves' } },
    };
  }

  if (pin.id === 'station-board') {
    return {
      id: pin.id,
      variant: 'file',
      fileTab: 'CASE ROOM · BOARD',
      title: pin.label,
      lines: [
        'Six security projects pinned across blue team detection, Go tooling, and web monitoring.',
        'Open the Projects directory for scope, architecture, and repository links.',
      ],
      actionLabel: 'OPEN FILE',
      worldPos: pin.position,
      isInterior: true,
      action: { kind: 'panel', target: { kind: 'work-directory', tab: 'projects' } },
    };
  }

  if (pin.id === 'station-shelf') {
    return {
      id: pin.id,
      variant: 'file',
      fileTab: 'CASE ROOM · SHELF',
      title: pin.label,
      lines: [
        'Seven bound field dossiers: 2 disclosed Python CVEs and 5 engineering writeups.',
        'Open the Writeups directory to read each breakdown and mark files collected.',
      ],
      actionLabel: 'OPEN FILE',
      worldPos: pin.position,
      isInterior: true,
      action: { kind: 'panel', target: { kind: 'work-directory', tab: 'writeups' } },
    };
  }

  if (pin.id === 'station-certs') {
    return {
      id: pin.id,
      variant: 'file',
      fileTab: 'CASE ROOM · WALL',
      title: pin.label,
      lines: [
        'EC-Council Certified SOC Analyst (CSA), ISC2 CC course assessment, and Docker Foundations.',
        'Open Credentials & Timeline for verified credential IDs and experience history.',
      ],
      actionLabel: 'OPEN FILE',
      worldPos: pin.position,
      isInterior: true,
      action: { kind: 'panel', target: { kind: 'credentials' } },
    };
  }

  if (pin.id === 'station-window') {
    return {
      id: pin.id,
      variant: 'file',
      fileTab: 'CASE ROOM · WINDOW',
      title: memoryCards.window.title,
      lines: memoryCards.window.lines,
      actionLabel: 'OPEN FILE',
      worldPos: pin.position,
      isInterior: true,
      action: { kind: 'panel', target: { kind: 'about' } },
    };
  }

  return {
    id: pin.id,
    variant: 'threshold',
    fileTab: 'THRESHOLD · EXIT',
    title: 'Leave the Case Room',
    lines: [
      'Step back outside onto the rain-lit path between Home, the Workshop, and the canal.',
      'Your logged dossiers stay recorded as you walk the rest of the watch.',
    ],
    actionLabel: 'EXIT OFFICE',
    worldPos: pin.position,
    isInterior: true,
    action: { kind: 'exit-interior' },
  };
}

export function buildInayaPopup(
  worldPos: [number, number, number],
  collectedCount: number,
  totalDossiers: number
): SpotPopupData {
  const quote =
    collectedCount >= totalDossiers
      ? '“All seven dossiers are logged — the monsoon is clearing over the canal.”'
      : collectedCount > 0
      ? `“${collectedCount} of ${totalDossiers} dossiers logged so far. Ask if you want bearings.”`
      : '“Seven dossiers are filed across this watch. Need directions in the rain?”';

  return {
    id: 'inaya',
    variant: 'dialogue',
    fileTab: 'LANTERN BENCH · KEEPER',
    title: 'Inaya',
    lines: [
      quote,
      'She keeps the Night Watch index beside the old banyan tree.',
    ],
    actionLabel: 'TALK',
    worldPos,
    isInterior: false,
    action: { kind: 'inaya' },
  };
}

export function buildCatPopup(
  catId: 'appu' | 'kingini',
  worldPos: [number, number, number]
): SpotPopupData {
  if (catId === 'appu') {
    return {
      id: 'cat-appu',
      variant: 'companion',
      fileTab: 'VERANDA · COMPANION',
      title: 'Appu',
      lines: [
        'Ash grey coat with dark spots curled asleep on the dry veranda mat under the eave.',
        'Safe from the monsoon drip while keeping watch by the front steps.',
      ],
      actionLabel: 'ASK INAYA',
      worldPos,
      isInterior: false,
      action: { kind: 'inaya', entryNodeId: 'cats' },
    };
  }

  return {
    id: 'cat-kingini',
    variant: 'companion',
    fileTab: 'VERANDA · COMPANION',
    title: 'Kingini',
    lines: [
      'White and warm brown calico sitting upright beside Appu, watching the monsoon canal.',
      'Her ears track every footstep along the wet laterite path.',
    ],
    actionLabel: 'ASK INAYA',
    worldPos,
    isInterior: false,
    action: { kind: 'inaya', entryNodeId: 'cats' },
  };
}

export function buildCyclePopup(worldPos: [number, number, number]): SpotPopupData {
  return {
    id: 'cycle',
    variant: 'vehicle',
    fileTab: 'TRANSPORT · ROADSTER',
    title: 'Kerala Roadster Cycle',
    lines: [
      'Cast-iron frame parked beside the path with front brass headlamp and rear parcel rack.',
      'Ride across paths and the footbridge at 2.2x speed; muddy verges near paddy fields slow the wheels.',
    ],
    actionLabel: 'RIDE',
    worldPos,
    isInterior: false,
    action: { kind: 'mount-cycle' },
  };
}
