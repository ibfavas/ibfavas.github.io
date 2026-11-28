import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Folder, FileCode2 } from 'lucide-react';
import { initialCves } from '../data/portfolioData';

const files = [
  { id: 'CVE-2026-12261', tab: 'Downloader', title: 'Package boundaries', labels: ['Staged archive', 'Package ownership', 'Install resources'] },
  { id: 'CVE-2026-81723', tab: 'XML reader', title: 'A forward-only read', labels: ['XML fragment', 'Saved position', 'Next fragment'] },
];

export function ResearchFolio() {
  const [selected, setSelected] = useState(files[0]);
  const study = initialCves.find(cve => cve.cveId === selected.id)!;
  const xml = selected === files[1];
  return (
    <div className="research-folio" role="group" aria-label="NLTK research case files">
      <div className="folio-drawer">
        <div className="folio-switch" role="group" aria-label="Choose an NLTK case file">
          {files.map(file => <button key={file.id} type="button" aria-pressed={file === selected}
            aria-controls="folio-sheet" onClick={() => setSelected(file)}>{file.tab}</button>)}
        </div>
        <Link id="folio-sheet" className="folio-sheet" to={'/writeups/' + selected.id.toLowerCase()} aria-label={'Read ' + selected.id + ', ' + selected.title}>
          <div key={selected.id} className="folio-exhibit" data-study={xml ? 'xml' : 'ownership'}>
            <div className="folio-heading"><span>{selected.id}</span><h2>{selected.title}</h2></div>
            <div className="folio-specimen" aria-hidden="true">
              <div className="folio-layers">
                {selected.labels.map((label, i) => (
                  <div key={label} className={'specimen-layer layer-' + i}>
                    <div className="specimen-routing">{xml ? <FileCode2 /> : <Folder />}<i /><i /><i /></div>
                    <strong className="specimen-label">{xml ? ['Fragment', 'Cursor', 'Read forward'][i] : ['Archive', 'Ownership', 'Verified package'][i]}</strong>
                    <div className="specimen-lines"><i /><i /><i /></div>
                  </div>
                ))}
              </div>
            </div>
            <ol className="folio-legend">{selected.labels.map(label => <li key={label}>{label}</li>)}</ol>
          </div>
          <div className="folio-open"><span>{study.contribution}</span><strong>Read case <ArrowUpRight size={15} aria-hidden="true" /></strong></div>
        </Link>
      </div>
      <Link className="folio-core" to="/lab#interactive-core">Explore the Threat Core <ArrowRight aria-hidden="true" size={14} /></Link>
    </div>
  );
}
