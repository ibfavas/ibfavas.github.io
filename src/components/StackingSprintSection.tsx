const phases = [
  {
    id: 'scope',
    label: 'Scope · Define boundaries',
    title: 'Scope the question.',
    description: 'I trace an input from its caller to the first function that trusts it, checking file paths, parser boundaries, and privilege assumptions.',
    evidence: 'Entry points · Trust boundaries',
    artifact: 'Recon mapping',
  },
  {
    id: 'measure',
    label: 'Sprint · Validate impact',
    title: 'Measure the impact.',
    description: 'I isolate one input change against a clean lab baseline to see whether it triggers tampering, exposure, or runaway CPU consumption.',
    evidence: 'Affected version · Observed behavior',
    artifact: 'Research notes',
  },
  {
    id: 'verify',
    label: 'Reinforcement · Retest',
    title: 'Verify the mitigation.',
    description: 'I re-run the reproduction with the proposed patch or Wazuh rule applied, then confirm ordinary inputs still pass without regression.',
    evidence: 'Upstream patch · Wazuh logtest · CIS validation',
    artifact: 'Retest notes',
  },
];

export function StackingSprintSection() {
  return (
    <section id="sprint" aria-labelledby="method-heading">
      <div className="portfolio-wrap method-intro">
        <h2 id="method-heading">
          From suspicion to evidence.<br />
          <span>From evidence to a fix.</span>
        </h2>
      </div>
      {phases.map((phase, index) => (
        <article key={phase.id} className="method-phase" data-phase={phase.id}>
          <div className="portfolio-wrap">
            <p className="method-label"><span>{`0${index + 1}`}</span>{phase.label}</p>
            <h3>{phase.title}</h3>
            <p className="method-description">{phase.description}</p>
            <footer className="method-evidence">
              <span>{phase.evidence}</span>
              <span>Artifact · {phase.artifact}</span>
            </footer>
          </div>
        </article>
      ))}
    </section>
  );
}
