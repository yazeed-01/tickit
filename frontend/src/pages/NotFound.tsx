import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="container-app py-32 text-center max-w-xl">
      <p className="eyebrow">Page not found</p>
      <h1 className="font-serif text-display-xl text-ink-900 mt-4 italic">404.</h1>
      <p className="mt-4 text-lg text-ink-600">
        We couldn't find what you were looking for.
      </p>
      <Link to="/" className="btn-primary mt-8 inline-flex">
        Take me home <ArrowRight className="w-4 h-4" />
      </Link>
    </div>
  );
}
