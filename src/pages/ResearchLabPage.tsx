import { useState } from 'react';
import { Activity, Aperture, BookOpen, ChevronDown, Compass, FileDiff, Fingerprint, Layers, MessagesSquare, Orbit, ScrollText } from 'lucide-react';
import { ArchiveCover } from '../components/ArchiveCover';
import { researchLabCover } from '../data/archiveArtwork';
import { Link, useLocation } from 'react-router-dom';
import { CyberneticCoreSection } from '../components/CyberneticCoreSection';
import { StackingSprintSection } from '../components/StackingSprintSection';
import { DavidGoliathSection } from '../components/DavidGoliathSection';
import { VulnerabilityRealitySection } from '../components/VulnerabilityRealitySection';
import { InteractiveWarRoomSection } from '../components/InteractiveWarRoomSection';
import { DisciplinesSection } from '../components/DisciplinesSection';
import { CveSection } from '../components/CveSection';
import { OperatingRulesSection } from '../components/OperatingRulesSection';
import { CredentialsSection } from '../components/CredentialsSection';
import { FullBleedCrimsonFaqSection } from '../components/FullBleedCrimsonFaqSection';

const chapters = [
  { hash: 'interactive-core', label: 'Threat Core', Icon: Orbit, Content: CyberneticCoreSection },
  { hash: 'war-room', label: 'War Room', Icon: Aperture, Content: InteractiveWarRoomSection },
  { hash: 'cve-research', label: 'CVE comparisons', Icon: FileDiff, Content: CveSection },
  { hash: 'before-audit', label: 'Reality Audit', Icon: Fingerprint, Content: VulnerabilityRealitySection },
  { hash: 'sprint', label: 'Methodology', Icon: Activity, Content: StackingSprintSection },
  { hash: 'david-goliath', label: 'Editorial', Icon: BookOpen, Content: DavidGoliathSection },
  { hash: 'disciplines', label: 'Core disciplines', Icon: Layers, Content: DisciplinesSection },
  { hash: 'rules', label: 'Operating rules', Icon: Compass, Content: OperatingRulesSection },
  { hash: 'credentials', label: 'Credentials', Icon: ScrollText, Content: CredentialsSection },
  { hash: 'contact', label: 'FAQ', Icon: MessagesSquare, Content: FullBleedCrimsonFaqSection },
];

export function ResearchLabPage() {
  const [pickerOpen, setPickerOpen] = useState(false);
  const { hash } = useLocation();
  const active = chapters.find(chapter => `#${chapter.hash}` === hash) ?? chapters[0];
  const { Content, Icon: ActiveIcon } = active;

  return (
    <main className="portfolio-lab">
      <ArchiveCover title="Research Lab" {...researchLabCover} />
      <div className="portfolio-wrap portfolio-lab-header">
        <button type="button" className="lab-picker" aria-expanded={pickerOpen} aria-controls="lab-chapters"
          onClick={() => setPickerOpen(open => !open)}>
          <ActiveIcon size={18} aria-hidden="true" /><span>Lab chapter · {active.label}</span><ChevronDown size={16} aria-hidden="true" />
        </button>
        <nav id="lab-chapters" aria-label="Research Lab chapters" data-open={pickerOpen}>
          {chapters.map(chapter => (
            <Link onClick={() => setPickerOpen(false)}
              key={chapter.hash}
              to={`/lab#${chapter.hash}`}
              aria-current={active === chapter ? 'location' : undefined}
            >
              <chapter.Icon aria-hidden="true" size={19} /><span>{chapter.label}</span>
            </Link>
          ))}
        </nav>
      </div>
      <Content key={active.hash} />
    </main>
  );
}
