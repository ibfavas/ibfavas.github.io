export interface DialogueOption {
  id: string;
  label: string;
  nextNodeId?: string;
  action?: 'open-closing' | 'close';
}

export interface DialogueNode {
  id: string;
  speaker: string;
  topicLabel: string;
  line: string;
  archiveRefs?: string[];
  options: DialogueOption[];
}

export function getInayaEntryNodeId(collectedCount: number, totalDossiers: number): string {
  if (collectedCount >= totalDossiers) return 'intro-dawn';
  if (collectedCount > 0) return 'intro-midway';
  return 'intro-zero';
}

export function getInayaNode(
  nodeId: string,
  collectedCount: number,
  totalDossiers: number
): DialogueNode {
  const remaining = Math.max(0, totalDossiers - collectedCount);

  const nodes: Record<string, DialogueNode> = {
    'intro-zero': {
      id: 'intro-zero',
      speaker: 'Inaya',
      topicLabel: 'BY THE OLD TREE',
      line:
        'You found the lantern path. Seven dossiers are filed across this watch. Open all seven and the monsoon breaks to dawn.',
      archiveRefs: ['archiveData: 2 CVEs + 5 engineering writeups = 7 dossiers'],
      options: [
        { id: 'q-place', label: 'What is this place?', nextNodeId: 'place' },
        { id: 'q-start', label: 'Where should I start?', nextNodeId: 'start' },
        { id: 'q-cves', label: 'Tell me about the CVEs.', nextNodeId: 'cves' },
        { id: 'q-cats', label: 'Whose cats are those?', nextNodeId: 'cats' },
      ],
    },
    'intro-midway': {
      id: 'intro-midway',
      speaker: 'Inaya',
      topicLabel: 'BY THE OLD TREE',
      line: `You have ${collectedCount} of ${totalDossiers} dossiers logged so far. ${remaining} ${
        remaining === 1 ? 'remains' : 'remain'
      } out in the rain or inside the Case Room.`,
      archiveRefs: [`archiveData: ${totalDossiers} total dossiers (2 CVEs, 5 writeups)`],
      options: [
        { id: 'q-start', label: 'Where should I look next?', nextNodeId: 'start' },
        { id: 'q-cves', label: 'Tell me about the CVEs.', nextNodeId: 'cves' },
        { id: 'q-cats', label: 'Whose cats are those?', nextNodeId: 'cats' },
        { id: 'q-place', label: 'What is this place?', nextNodeId: 'place' },
      ],
    },
    'intro-dawn': {
      id: 'intro-dawn',
      speaker: 'Inaya',
      topicLabel: 'DAWN OVER THE CANAL',
      line:
        'All seven dossiers are logged. The monsoon rain is easing over the canal, and first light is coming up behind the watchtower.',
      archiveRefs: ['archiveData: 7/7 dossiers collected (2 CVEs + 5 writeups)'],
      options: [
        { id: 'q-closing', label: 'Open Watch Complete card', action: 'open-closing' },
        { id: 'q-cves', label: 'Review the CVEs', nextNodeId: 'cves' },
        { id: 'q-done', label: 'Back to the canal', action: 'close' },
      ],
    },
    place: {
      id: 'place',
      speaker: 'Inaya',
      topicLabel: 'THE NIGHT WATCH',
      line:
        'A quiet corner of Kerala during a monsoon night. West holds the house, the Case Room sits at the centre with its stations, the Watchtower sweeps north-east, and five engineering writeups wait on the houseboat and archive shelf. Collect all seven dossiers and dawn rises.',
      archiveRefs: ['archiveData: 5 engineering writeups + 2 CVEs across the zones'],
      options: [
        { id: 'q-start', label: 'Where should I start?', nextNodeId: 'start' },
        { id: 'q-cves', label: 'Tell me about the CVEs.', nextNodeId: 'cves' },
        { id: 'q-cats', label: 'Whose cats are those?', nextNodeId: 'cats' },
      ],
    },
    start: {
      id: 'start',
      speaker: 'Inaya',
      topicLabel: 'ZONE GUIDE',
      line:
        'Step inside the Case Room desk at the centre for the two disclosed CVEs, walk east to the Workshop for Peelr, NetPulse, and SiteGuard, or head south to the Houseboat and Case Room Archive Shelf for the seven writeups. The Watchtower north-east holds the threat-intel pipeline.',
      archiveRefs: [
        'archiveData: CVEs (CVE-2026-12261, CVE-2026-81723)',
        'archiveData: Projects (Peelr, NetPulse, SiteGuard, Threat Intel, Linux Hardening, Palm-Leaf Curse)',
        'archiveData: 7 writeups (2 CVEs + 5 project writeups)',
      ],
      options: [
        { id: 'q-cves', label: 'Tell me about the CVEs.', nextNodeId: 'cves' },
        { id: 'q-cats', label: 'Whose cats are those?', nextNodeId: 'cats' },
        { id: 'q-place', label: 'What is this place?', nextNodeId: 'place' },
      ],
    },
    cves: {
      id: 'cves',
      speaker: 'Inaya',
      topicLabel: 'DISCLOSED VULNERABILITIES',
      line:
        "Inside the Case Room desk sit two Python NLTK records: CVE-2026-12261, downloader package poisoning scored 6.5 Medium and fixed in 3.10.0, and CVE-2026-81723, an XMLCorpusView CPU issue scored 3.7 Low and fixed in 3.10.3.",
      archiveRefs: [
        'archiveData: CVE-2026-12261 (NVD CVSS 3.1 - 6.5 Medium, Fixed in NLTK 3.10.0)',
        'archiveData: CVE-2026-81723 (VulnCheck CVSS 3.1 - 3.7 Low, Fixed in NLTK 3.10.3)',
      ],
      options: [
        { id: 'q-start', label: 'Where are the other projects?', nextNodeId: 'start' },
        { id: 'q-cats', label: 'Whose cats are those?', nextNodeId: 'cats' },
        { id: 'q-done', label: 'Head to the Case Room', action: 'close' },
      ],
    },
    cats: {
      id: 'cats',
      speaker: 'Inaya',
      topicLabel: 'UNDER THE EAVE',
      line:
        'That is Appu curled asleep on the mat, ash coat and dark spots, and Kingini sitting upright in white and brown beside him watching the canal. The roof eave keeps that dry patch rain-free all night.',
      archiveRefs: ['World fiction: Kingini and Appu shelter under the west house eave'],
      options: [
        { id: 'q-start', label: 'Where should I start?', nextNodeId: 'start' },
        { id: 'q-cves', label: 'Tell me about the CVEs.', nextNodeId: 'cves' },
        { id: 'q-place', label: 'What is this place?', nextNodeId: 'place' },
      ],
    },
  };

  return nodes[nodeId] ?? nodes['intro-zero'];
}
