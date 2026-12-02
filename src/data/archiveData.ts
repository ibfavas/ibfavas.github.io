import type {
  CertificationEntry,
  CveEntry,
  DossierSlug,
  MemoryCardData,
  PanelTarget,
  ProjectEntry,
  SkillGroup,
  StationDefinition,
  TimelineEntry,
  ZoneDefinition,
} from '../types/nightWatch';

export const siteMeta = {
  domain: 'https://favas.is-a.dev',
  repository: 'https://github.com/ibfavas/ibfavas.github.io',
  homeTitle: 'Mohammad Favas S | SOC, Security Research & VAPT',
  projectsTitle: 'Security Projects | Mohammad Favas S',
  writeupsTitle: 'Technical Writeups | Mohammad Favas S',
  description:
    'Mohammad Favas S, application security and SOC analyst. Freelance VAPT tester, author of CVE-2026-12261 and CVE-2026-81723 in NLTK, Wazuh SIEM and CIS-hardened Linux labs.',
  resumePath: '/Mohammad-Favas-S-Resume.pdf',
} as const;

export const profile = {
  name: 'Mohammad Favas S',
  wordmark: 'Favas.',
  role: 'Security Researcher',
  kicker: 'Security research, SOC & VAPT',
  specialties: 'SOC | Security Research | VAPT',
  location: 'Kollam, Kerala, India',
  summary:
    'I research trust boundaries in Python libraries and build tools for application review, detection engineering, and Linux hardening.',
  heroIntro:
    "I reported two vulnerabilities in Python's NLTK library and helped fix both upstream. I also test web applications and APIs, write tools for JavaScript review, and build Wazuh detection and Linux hardening labs.",
  tagline: 'I combine offensive security research, detection engineering, and Linux hardening.',
  quote: '"Anyone can report a vulnerability. I wanted to know if I could fix one."',
  contactIntro:
    "I'm based in Kollam, Kerala, India. For freelance assessments or a security role, you can reach me by email.",
  contact: {
    email: 'favassalam88@gmail.com',
    github: 'https://github.com/ibfavas',
    linkedin: 'https://linkedin.com/in/ibfavas',
    x: 'https://x.com/ibfavas',
    instagram: 'https://instagram.com/ibfavas',
    tryhackme: 'https://tryhackme.com/p/ibfavas',
  },
} as const;

export const DOSSIER_SLUGS: DossierSlug[] = [
  'cve-2026-12261',
  'cve-2026-81723',
  'threat-intel-pipeline',
  'linux-hardening',
  'peelr',
  'siteguard',
  'netpulse',
];

export const cves: CveEntry[] = [
  {
    id: 'cve-1',
    slug: 'cve-2026-12261',
    cveId: 'CVE-2026-12261',
    title: 'Cross-Package Resource and Model Poisoning in NLTK Downloader',
    weakness: 'CWE-284 · Improper Access Control',
    affected: 'NLTK downloader through 3.9.4',
    status: 'NLTK 3.10.0 includes PR #3625, authored by ibfavas and merged on 26 June 2026.',
    summary:
      'Installing a malicious or tampered data package could overwrite resources belonging to another package in the same NLTK data directory. Later calls could load the altered models or corpora, even after an interpreter restart.',
    contribution: 'Authored merged NLTK PR #3625',
    prLink: 'https://github.com/nltk/nltk/pull/3625',
    advisoryLink: 'https://nvd.nist.gov/vuln/detail/CVE-2026-12261',
    rating: 'NVD CVSS 3.1 · 6.5 Medium',
    timeline: [
      { date: '26 Jun 2026', event: 'Upstream fix merged (PR nltk/nltk#3625)' },
      { date: '7 Aug 2026', event: 'CVE-2026-12261 record published, public disclosure' },
    ],
    phases: [
      {
        step: 'Phase 01',
        title: 'Map ownership',
        discipline: 'Surface enumeration',
        summary:
          'Start with the downloader contract. A data package has an ID and a shared installation directory. Which paths belong to that package?',
        deliverables: ['Package ID', 'Shared directory', 'Expected owner'],
      },
      {
        step: 'Phase 02',
        title: 'Trace the checks',
        discipline: 'Root-cause discovery',
        summary:
          'Trace the order of the checks. The old downloader could make files available before it verified the archive, and did not enforce ownership of each member.',
        deliverables: ['Integrity check', 'Installation order', 'Member ownership'],
      },
      {
        step: 'Phase 03',
        title: 'Establish impact',
        discipline: 'Integrity impact',
        summary:
          "Record the integrity impact. An ordinary NLTK API could read another package's changed data after installation, including after an interpreter restart.",
        deliverables: ['Changed resource', 'Affected API', 'Persistence on disk'],
      },
      {
        step: 'Phase 04',
        title: 'Inspect the fix',
        discipline: 'Upstream repair',
        summary:
          'Review PR #3625. The downloader verifies the staged archive and checks member ownership while preserving the directory layout. NLTK 3.10.0 includes the change.',
        deliverables: ['Merged patch', 'Regression checks', 'Released version'],
      },
    ],
  },
  {
    id: 'cve-2',
    slug: 'cve-2026-81723',
    cveId: 'CVE-2026-81723',
    title: 'Quadratic CPU Exhaustion in NLTK XML Corpus Reader',
    weakness: 'CWE-400 · Uncontrolled Resource Consumption',
    affected: 'NLTK XMLCorpusView before 3.10.3',
    status:
      'Fixed in NLTK 3.10.3. The advisory credits ibfavas as reporter and commit 7808692 lists ibfavas as a co-author.',
    summary:
      'An application that reads an untrusted XML corpus through an affected reader spends quadratic CPU time rescanning an unfinished fragment. The impact is denial of service.',
    contribution: 'Co-authored NLTK fix 7808692',
    prLink: 'https://github.com/nltk/nltk/commit/7808692',
    advisoryLink: 'https://nvd.nist.gov/vuln/detail/CVE-2026-81723',
    rating: 'VulnCheck CVSS 3.1 · 3.7 Low',
    timeline: [
      { date: '2026', event: 'Found while re-testing commit c9c332284; reported privately to NLTK maintainers' },
      { date: '27 Aug 2026', event: 'CVE-2026-81723 published (NVD)' },
      { date: '24 Sep 2026', event: 'NVD record last modified' },
      { date: '2026', event: 'NLTK 3.10.3 released with the fix (commit 7808692)' },
    ],
  },
];

export const projects: ProjectEntry[] = [
  {
    slug: 'threat-intel-pipeline',
    title: 'Threat Intelligence Pipeline & Wazuh Detection Engineering',
    category: 'Detection Engineering',
    subtitle: 'Blue Team CTI Automation',
    description:
      'I built a Python and SQLite lab pipeline that collects URLhaus, Feodo Tracker, and AlienVault OTX feeds. A recorded run processed 55,445 feed records, with a scoring snapshot covering 45,024 unique indicators before exporting Wazuh CDB lists verified with wazuh-logtest.',
    writeupSlug: 'threat-intel-pipeline',
    link: 'https://github.com/ibfavas/threat-intel-pipeline',
    image: '/assets/ui/thumb-threat-intel.webp',
    displayOrder: 1,
    featured: true,
    zoneLabel: 'Watchtower',
    zoneTone: 'practical',
  },
  {
    slug: 'linux-hardening',
    title: 'Linux Infrastructure Hardening & SIEM Orchestration',
    category: 'Infrastructure Hardening',
    subtitle: 'Arch Linux hardening lab',
    description:
      'On an Arch Linux lab endpoint, my remediation work lifted the Wazuh configuration assessment score from 26% to 83%. Recorded snapshots document changes across authentication, mount flags, and kernel settings, with a Dockerized Wazuh manager collecting audit and file-integrity telemetry.',
    writeupSlug: 'linux-hardening',
    link: 'https://github.com/ibfavas/arch-linux-wazuh-detection-lab',
    image: '/assets/ui/thumb-linux-hardening.webp',
    displayOrder: 2,
    featured: true,
    zoneLabel: 'Office',
    zoneTone: 'accent',
  },
  {
    slug: 'peelr',
    title: 'Peelr',
    category: 'Security Tooling',
    subtitle: 'JavaScript Recon & Triage Scanner',
    description:
      'Peelr is a stdlib-only Go tool that inspects local and remote JavaScript files. In v3, its detectors scan real string literals instead of raw regex lines to flag candidate secrets, endpoints, and risky DOM sinks through both a CLI and a local web console with scan diffs.',
    writeupSlug: 'peelr',
    link: 'https://github.com/ibfavas/peelr',
    image: '/assets/ui/thumb-peelr.webp',
    displayOrder: 3,
    featured: true,
    zoneLabel: 'Workshop',
    zoneTone: 'accent',
  },
  {
    slug: 'siteguard',
    title: 'SiteGuard',
    category: 'Web Security',
    subtitle: 'Website Security Monitoring',
    description:
      'SiteGuard runs 17 scheduled security checks and 30-minute uptime probes with Flask, SQLite, and APScheduler. It stores historical diffs across scans and raises an alert after two consecutive failed probes.',
    writeupSlug: 'siteguard',
    link: 'https://github.com/ibfavas/siteguard',
    image: '/assets/ui/thumb-siteguard.webp',
    displayOrder: 4,
    featured: false,
    zoneLabel: 'Workshop',
    zoneTone: 'accent',
  },
  {
    slug: 'netpulse',
    title: 'NetPulse',
    category: 'Network Diagnostics',
    subtitle: 'Real-Time Network Telemetry HUD',
    description:
      'NetPulse is a Linux network diagnostics dashboard written in Go with Bubble Tea. Concurrent goroutines track gateway latency, DNS resolution timing, packet loss, and interface throughput inside one terminal window.',
    writeupSlug: 'netpulse',
    link: 'https://github.com/ibfavas/netpulse',
    image: '/assets/ui/thumb-netpulse.webp',
    displayOrder: 5,
    featured: false,
    zoneLabel: 'Workshop',
    zoneTone: 'accent',
  },
  {
    slug: 'palm-leaf-curse',
    title: 'The Palm-Leaf Curse',
    category: 'Security Labs & CTF',
    subtitle: 'Local Security & Forensics CTF',
    description:
      'A seven-chapter, single-player CTF packaged with Docker Compose across four local Flask containers. Set in a fictional Kerala archive, the case combines web recon, LSB steganography, SQL injection, IDOR, Vigenere cipher decryption, stored XSS against a headless Chromium admin bot, and deleted-file recovery from an ext2 disk image.',
    link: 'https://github.com/ibfavas/The-Palm-Leaf-Curse',
    image: '/assets/ui/thumb-palm-leaf-curse.webp',
    displayOrder: 6,
    featured: false,
    zoneLabel: 'Old Tree',
    zoneTone: 'practical',
  },
];

export const certifications: CertificationEntry[] = [
  {
    id: 'cert-csa',
    title: 'Certified SOC Analyst (CSA)',
    issuer: 'EC-Council',
    date: 'Apr 2026',
    evidence: 'Credential ECC3194250687',
    image: '/assets/ui/cert-csa-1.png',
    thumb: '/assets/ui/cert-csa-1-thumb.webp',
  },
  {
    id: 'cert-docker',
    title: 'Docker Foundations Professional Certificate',
    issuer: 'LinkedIn Learning and Docker',
    date: 'May 2026',
    evidence: 'Learning path completed',
    image: '/assets/ui/cert-docker-1.png',
    thumb: '/assets/ui/cert-docker-1-thumb.webp',
  },
  {
    id: 'cert-isc2',
    title: 'CC Course Conclusion & Final Assessment',
    issuer: 'ISC2',
    date: 'Feb 2026',
    evidence: 'Completed the ISC2 Certified in Cybersecurity final assessment',
    image: '/assets/ui/cert-isc2-1.png',
    thumb: '/assets/ui/cert-isc2-1-thumb.webp',
    isCourseAssessmentOnly: true,
  },
  {
    id: 'cert-redteam',
    title: 'Certified IT Infrastructure & Cyber SOC Analyst',
    issuer: 'RedTeam Hacker Academy',
    date: '2025 - 2026',
    evidence: 'Academy certification program completed',
    image: '/assets/ui/cert-redteam-1.png',
    thumb: '/assets/ui/cert-redteam-1-thumb.webp',
  },
];

export const timeline: TimelineEntry[] = [
  {
    period: '2026 - Present',
    title: 'VAPT Consultant (Freelance)',
    role: 'Offensive Security',
    description:
      'Project-based web and API assessments for a Dubai-based consultancy. I scope the assessment, document observed impact with reproduction steps, and retest fixes alongside the engineering team.',
    category: 'experience',
  },
  {
    period: 'Apr 2024 - Sep 2025',
    title: 'Freelance Software Developer',
    role: 'Software & Security Engineering',
    description:
      'Built and deployed web applications with attention to input validation, session handling, API boundaries, and basic monitoring. Reviewed and tested code prior to release to cut exposure without slowing delivery.',
    category: 'experience',
  },
  {
    period: '2025 - 2026',
    title: 'IT Infrastructure & Cyber SOC Analyst',
    role: 'RedTeam Hacker Academy',
    description:
      'Hands-on training covering SIEM operations, alert triage, incident handling, and Linux defense.',
    category: 'education',
  },
  {
    period: '2021 - 2025',
    title: 'B.Tech in Computer Science & Engineering',
    role: 'Vidya Academy of Science & Technology',
    description:
      'Undergraduate degree focused on systems engineering, computer networks, and software security. Graduated with a 7.56/10 CGPA.',
    category: 'education',
  },
];

export const skills: SkillGroup[] = [
  {
    title: 'Application Security & VAPT',
    items: [
      'Web Application VAPT',
      'OWASP Top 10',
      'API Penetration Testing',
      'Secure Code Review',
      'Burp Suite',
      'Postman',
      'Metasploit',
      'Exploit Replication',
    ],
  },
  {
    title: 'Detection Engineering (SOC & SIEM)',
    items: [
      'Wazuh',
      'Alert Triage',
      'Log Correlation',
      'MITRE ATT&CK',
      'auditd',
      'FIM',
      'SCA',
      'SIEM Tuning',
      'IOC Analysis',
    ],
  },
  {
    title: 'Linux & Infrastructure',
    items: [
      'Arch Linux',
      'Debian',
      'Ubuntu',
      'Kernel Hardening',
      'systemd',
      'PAM',
      'CIS Benchmarks',
      'SSH Hardening',
      'UFW',
      'Apache',
      'Nginx',
    ],
  },
  {
    title: 'Threat Intelligence & CTI',
    items: [
      'IOC Enrichment',
      'Wazuh CDB Lists',
      'AbuseIPDB',
      'VirusTotal',
      'MITRE ATT&CK Mapping',
      'Threat Correlation',
    ],
  },
  {
    title: 'Scripting & Tooling',
    items: [
      'Go (Golang)',
      'Python',
      'Bash',
      'SQLite',
      'Docker',
      'Git',
      'Regex',
      'Concurrent Automation',
    ],
  },
];

export const memoryCards: Record<'home' | 'old-tree' | 'window', MemoryCardData> = {
  home: {
    id: 'home',
    placeLabel: 'Home · Kollam, Kerala, India',
    title: 'Roots & focus',
    lines: [
      "I'm based in Kollam, Kerala, India. I research trust boundaries in Python libraries and build tools for application review, detection engineering, and Linux hardening.",
      profile.quote,
    ],
    actionLabel: 'Open About & skills',
    target: { kind: 'about' },
  },
  'old-tree': {
    id: 'old-tree',
    placeLabel: 'Old Tree · Kerala Archive Edge',
    title: 'The Palm-Leaf Curse',
    lines: [
      'A seven-chapter, single-player CTF packaged with Docker Compose across four local Flask containers.',
      'Set in a fictional Kerala archive, the case begins with web recon and follows the trail down to an ext2 disk image.',
    ],
    actionLabel: 'Inspect CTF project',
    target: { kind: 'project', slug: 'palm-leaf-curse' },
  },
  window: {
    id: 'window',
    placeLabel: 'Case Room Window · Watchtower View',
    title: 'Looking west in the rain',
    lines: [
      'I combine offensive security research, detection engineering, and Linux hardening.',
      "For freelance assessments or a security role, I'm based in Kollam, Kerala, India.",
    ],
    actionLabel: 'Open About',
    target: { kind: 'about' },
  },
};

export const exteriorZones: ZoneDefinition[] = [
  {
    id: 'home',
    label: 'Home',
    shortRole: 'About & roots',
    compass: 'West',
    summary: 'Warm windows in Kollam, Kerala. Opens the About memory card.',
    actionType: 'memory',
    memoryId: 'home',
    defaultTarget: { kind: 'about' },
  },
  {
    id: 'office',
    label: 'Office',
    shortRole: 'The Case Room',
    compass: 'Centre',
    summary: 'SOC floor cutaway with the wall map, three-monitor desk, dossier shelf, certificate, pegboard, window, and door.',
    actionType: 'interior',
    dossierSlugs: ['cve-2026-12261', 'cve-2026-81723', 'linux-hardening'],
  },
  {
    id: 'watchtower',
    label: 'Watchtower',
    shortRole: 'Threat-Intel Pipeline',
    compass: 'North-East',
    summary: 'Rotating light beam and alert fireflies. Opens the threat-intel pipeline panel.',
    actionType: 'panel',
    defaultTarget: { kind: 'writeup', slug: 'threat-intel-pipeline' },
    dossierSlugs: ['threat-intel-pipeline'],
  },
  {
    id: 'workshop',
    label: 'Workshop',
    shortRole: 'Peelr · NetPulse · SiteGuard',
    compass: 'South-East',
    summary: 'Workbenches for Peelr, NetPulse, and SiteGuard.',
    actionType: 'panel',
    defaultTarget: { kind: 'project', slug: 'peelr' },
    dossierSlugs: ['peelr', 'netpulse', 'siteguard'],
  },
  {
    id: 'houseboat',
    label: 'Houseboat',
    shortRole: 'Writeups Library',
    compass: 'South · Canal',
    summary: 'Reading lamp on the canal holding the five engineering writeups.',
    actionType: 'panel',
    defaultTarget: { kind: 'work-directory', tab: 'writeups' },
    dossierSlugs: ['threat-intel-pipeline', 'linux-hardening', 'peelr', 'siteguard', 'netpulse'],
  },
  {
    id: 'old-tree',
    label: 'Old Tree',
    shortRole: 'The Palm-Leaf Curse',
    compass: 'Edge',
    summary: 'Palm-Leaf Curse teaser card.',
    actionType: 'memory',
    memoryId: 'old-tree',
    defaultTarget: { kind: 'project', slug: 'palm-leaf-curse' },
  },
];

export const caseRoomStations: StationDefinition[] = [
  {
    id: 'wall-map',
    label: 'Wall Map',
    shortRole: 'Pinned CVE Case Files',
    target: { kind: 'cve', slug: 'cve-2026-12261' },
  },
  {
    id: 'desk-monitors',
    label: 'Three Monitors',
    shortRole: 'Wazuh SCA 26% → 83% & Threat Feed',
    target: { kind: 'writeup', slug: 'linux-hardening' },
  },
  {
    id: 'dossier-shelf',
    label: 'Dossier Shelf',
    shortRole: '7 Collectible Dossiers',
    opensDossierModal: true,
  },
  {
    id: 'framed-cert',
    label: 'Framed Certificate',
    shortRole: 'Credentials & Timeline',
    target: { kind: 'credentials' },
  },
  {
    id: 'tool-pegboard',
    label: 'Tool Pegboard',
    shortRole: 'Peelr · NetPulse · SiteGuard',
    target: { kind: 'project', slug: 'peelr' },
  },
  {
    id: 'window',
    label: 'Rain Window',
    shortRole: 'Home Memory Card',
    memoryId: 'window',
  },
  {
    id: 'door',
    label: 'Exit Door',
    shortRole: 'Contact & Résumé',
    target: { kind: 'contact' },
  },
];

export function resolveHashToTarget(hash: string): PanelTarget | null {
  const clean = hash.replace(/^#/, '').trim().toLowerCase();
  if (!clean) return null;
  if (clean === 'about') return { kind: 'about' };
  if (clean === 'credentials') return { kind: 'credentials' };
  if (clean === 'contact') return { kind: 'contact' };
  if (clean === 'projects') return { kind: 'work-directory', tab: 'projects' };
  if (clean === 'writeups') return { kind: 'work-directory', tab: 'writeups' };
  if (clean === 'cves') return { kind: 'work-directory', tab: 'cves' };
  if (clean === 'case-cve-2026-12261' || clean === 'case-cve-2026-81723') {
    return {
      kind: 'cve',
      slug: clean.replace('case-', '') as 'cve-2026-12261' | 'cve-2026-81723',
    };
  }
  if (clean === 'cve-2026-12261' || clean === 'cve-2026-81723') {
    return { kind: 'writeup', slug: clean };
  }
  if (
    clean === 'threat-intel-pipeline' ||
    clean === 'linux-hardening' ||
    clean === 'peelr' ||
    clean === 'siteguard' ||
    clean === 'netpulse'
  ) {
    return { kind: 'writeup', slug: clean };
  }
  if (clean === 'palm-leaf-curse' || clean.startsWith('project-')) {
    const slug = clean === 'palm-leaf-curse' ? 'palm-leaf-curse' : clean.replace(/^project-/, '');
    if (projects.some((p) => p.slug === slug)) {
      return { kind: 'project', slug: slug as ProjectEntry['slug'] };
    }
  }
  return null;
}

export function targetToHash(target: PanelTarget | null): string {
  if (!target) return '';
  switch (target.kind) {
    case 'about':
      return '#about';
    case 'credentials':
      return '#credentials';
    case 'contact':
      return '#contact';
    case 'work-directory':
      return `#${target.tab ?? 'cves'}`;
    case 'cve':
      return `#case-${target.slug}`;
    case 'project':
      return `#project-${target.slug}`;
    case 'writeup':
      return `#${target.slug}`;
  }
  return '';
}
