import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <main className="container" style={{ paddingBlock: 'var(--space-7)' }}>
      <h1>Page not found</h1>
      <Link to="/">Back to setup</Link>
    </main>
  );
}
