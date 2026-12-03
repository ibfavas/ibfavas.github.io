export type DossierSlug =
  | 'cve-2026-12261'
  | 'cve-2026-81723'
  | 'threat-intel-pipeline'
  | 'linux-hardening'
  | 'peelr'
  | 'siteguard'
  | 'netpulse';

export type ProjectSlug =
  | 'threat-intel-pipeline'
  | 'linux-hardening'
  | 'peelr'
  | 'siteguard'
  | 'netpulse'
  | 'palm-leaf-curse';

export type ZoneId =
  | 'home'
  | 'office'
  | 'watchtower'
  | 'workshop'
  | 'houseboat'
  | 'old-tree';

export type CaseRoomStationId =
  | 'wall-map'
  | 'desk-monitors'
  | 'dossier-shelf'
  | 'framed-cert'
  | 'tool-pegboard'
  | 'window'
  | 'door';

export type PanelTarget =
  | { kind: 'about' }
  | { kind: 'credentials' }
  | { kind: 'contact' }
  | { kind: 'work-directory'; tab?: 'cves' | 'projects' | 'writeups' }
  | { kind: 'cve'; slug: 'cve-2026-12261' | 'cve-2026-81723' }
  | { kind: 'project'; slug: ProjectSlug }
  | { kind: 'writeup'; slug: DossierSlug };

export interface CveTimelineEvent {
  date: string;
  event: string;
}

export interface CvePhaseItem {
  step: string;
  title: string;
  discipline: string;
  summary: string;
  deliverables: string[];
}

export interface CveEntry {
  id: 'cve-1' | 'cve-2';
  slug: 'cve-2026-12261' | 'cve-2026-81723';
  cveId: string;
  title: string;
  weakness: string;
  affected: string;
  status: string;
  summary: string;
  contribution: string;
  prLink: string;
  advisoryLink: string;
  rating: string;
  timeline: CveTimelineEvent[];
  phases?: CvePhaseItem[];
}

export interface ProjectEntry {
  slug: ProjectSlug;
  title: string;
  category: string;
  subtitle: string;
  description: string;
  writeupSlug?: DossierSlug;
  link: string;
  displayOrder: number;
  featured: boolean;
  zoneLabel: string;
  zoneTone: 'practical' | 'accent';
}

export interface CertificationEntry {
  id: string;
  title: string;
  issuer: string;
  date: string;
  evidence: string;
  image: string;
  thumb: string;
  isCourseAssessmentOnly?: boolean;
}

export interface TimelineEntry {
  period: string;
  title: string;
  role: string;
  description: string;
  category: 'experience' | 'education';
}

export interface SkillGroup {
  title: string;
  items: string[];
}

export interface WriteupEntry {
  slug: DossierSlug;
  title: string;
  date: string;
  readingTime: string;
  tags: string[];
  summary: string;
  kind: 'CVE Disclosure' | 'Engineering Note';
  body: string;
}

export interface MemoryCardData {
  id: 'home' | 'old-tree' | 'window';
  placeLabel: string;
  title: string;
  lines: string[];
  actionLabel: string;
  target: PanelTarget;
}

export interface ZoneDefinition {
  id: ZoneId;
  label: string;
  shortRole: string;
  compass: string;
  summary: string;
  actionType: 'memory' | 'interior' | 'panel';
  memoryId?: 'home' | 'old-tree';
  defaultTarget?: PanelTarget;
  dossierSlugs?: DossierSlug[];
}

export interface StationDefinition {
  id: CaseRoomStationId;
  label: string;
  shortRole: string;
  target?: PanelTarget;
  memoryId?: 'window';
  opensDossierModal?: boolean;
}

export type MiniGameId = 'quiz' | 'osint' | 'phish';
