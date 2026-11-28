import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer className="portfolio-footer">
      <div className="portfolio-wrap">
        <p>© 2026 Mohammad Favas S</p>
        <Link to="/lab#contact">FAQ</Link>
        <a href="/#hero">Back to top ↑</a>
      </div>
    </footer>
  );
}
