import type { DossierSlug, PanelTarget } from '../types/nightWatch';
import { exteriorZones, memoryCards, profile, projects } from './archiveData';
import type { InteriorPin, WorldPin } from '../world/worldLayout';

export type SpotActionLabel = 'OPEN FILE' | 'TALK' | 'RIDE' | 'PLAY';

export type SpotActionTarget =
  | { kind: 'panel'; target: PanelTarget; dossierSlug?: DossierSlug }
  | { kind: 'enter-interior' }
  | { kind: 'exit-interior' }
  | { kind: 'inaya'; entryNodeId?: string };

export interface SpotPopupData {
  id: string;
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
      fileTab: '02 · CASE ROOM',
      title: zone?.shortRole ?? 'The Case Room',
      lines: [
        'SOC floor cutaway with the wall map, three-monitor desk, dossier shelf, certificate, pegboard, window, and door.',
        'Step inside to inspect both NLTK CVEs, credentials, and the full seven-dossier archive.',
      ],
      actionLabel: 'OPEN FILE',
      worldPos: pin.position,
      isInterior: false,
      action: { kind: 'enter-interior' },
    };
  }

  if (id === 'watchtower') {
    const proj = projectBySlug.get('threat-intel-pipeline');
    return {
      id,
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

  const fallbackTarget =
    pin.action.type === 'panel'
      ? pin.action.target
      : ({ kind: 'work-directory', tab: 'projects' } as const);

  return {
    id,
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
    fileTab: 'CASE ROOM · DOOR',
    title: pin.label,
    lines: [
      'Return through the Case Room threshold out into the monsoon watch.',
      'Or use Contacts inside About to reach ibfavas in Kollam, Kerala.',
    ],
    actionLabel: 'OPEN FILE',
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
  const statusLine =
    collectedCount >= totalDossiers
      ? 'All seven dossiers are logged under the first morning light.'
      : `${collectedCount} of ${totalDossiers} dossiers logged so far across the night watch.`;
  return {
    id: 'inaya',
    fileTab: 'NPC · OLD TREE',
    title: 'Inaya',
    lines: [
      'Keeper of the Night Watch ledger beside the old tree lantern.',
      statusLine,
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
      fileTab: 'VERANDA · CAT',
      title: 'Appu',
      lines: [
        'Ash grey coat with dark spots curled asleep on the dry veranda mat under the eave.',
        'Open the field note to hear Inaya’s log on the two veranda cats.',
      ],
      actionLabel: 'OPEN FILE',
      worldPos,
      isInterior: false,
      action: { kind: 'inaya', entryNodeId: 'cats' },
    };
  }

  return {
    id: 'cat-kingini',
    fileTab: 'VERANDA · CAT',
    title: 'Kingini',
    lines: [
      'White and warm brown calico sitting upright beside Appu, watching the monsoon canal.',
      'Open the field note to hear Inaya’s log on the two veranda cats.',
    ],
    actionLabel: 'OPEN FILE',
    worldPos,
    isInterior: false,
    action: { kind: 'inaya', entryNodeId: 'cats' },
  };
}
