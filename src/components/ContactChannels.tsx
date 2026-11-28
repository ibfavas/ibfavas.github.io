import { useState } from 'react';
import { ArrowUpRight, Github, Linkedin, Mail, Radar } from 'lucide-react';
import { initialProfile } from '../data/portfolioData';
import { usePlaybackVisibility } from '../lib/usePlaybackVisibility';

const { contact } = initialProfile;
const profiles = [
  { label: 'LinkedIn', url: contact.linkedin, Icon: Linkedin },
  { label: 'GitHub', url: contact.github, Icon: Github },
  { label: 'TryHackMe', url: contact.tryhackme, Icon: Radar },
];

export function ContactChannels() {
  const { ref, visible } = usePlaybackVisibility<HTMLDivElement>();
  const [hovered, setHovered] = useState<number | null>(null);
  const [focused, setFocused] = useState<number | null>(null);
  const channel = hovered ?? focused ?? 0;
  const ChannelIcon = channel === 0 ? Mail : profiles[channel - 1].Icon;

  function interaction(index: number) {
    return {
      onPointerEnter: () => setHovered(index), onPointerLeave: () => setHovered(null),
      onFocus: () => setFocused(index), onBlur: () => setFocused(null),
    };
  }

  return <div className="contact-channels">
    <div className="contact-instrument" ref={ref} data-visible={visible} aria-hidden="true">
      <div className="contact-reticle" />
      <div className="contact-dial" style={{ rotate: `${channel * 35}deg` }}>
        <span className="dial-ring dial-outer" />
        <span className="dial-ring dial-inner" />
        <span className="dial-ring dial-meridian" />
      </div>
      <div className="contact-seal"><ChannelIcon /></div>
    </div>
    <a className="portfolio-email" href={'mailto:' + contact.email} {...interaction(0)}>
      {contact.email}<ArrowUpRight size={19} aria-hidden="true" />
    </a>
    <div className="portfolio-profiles">{profiles.map(({ label, url, Icon }, i) =>
      <a key={label} href={url} target="_blank" rel="noopener noreferrer" {...interaction(i + 1)}>
        <Icon size={16} aria-hidden="true" />{label}<ArrowUpRight size={13} aria-hidden="true" />
      </a>)}</div>
  </div>;
}
