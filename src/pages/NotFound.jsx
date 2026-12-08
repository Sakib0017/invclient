import { Link } from 'react-router-dom';
import { ArrowLeft, Compass, LayoutDashboard } from 'lucide-react';
import { Button, Card } from '../components/ui';

export default function NotFound() {
  return (
    <div className="page-shell flex min-h-[60vh] items-center justify-center">
      <Card className="w-full max-w-lg overflow-hidden text-center">
        <div className="bg-gradient-to-br from-brand-600 via-brand-700 to-brand-950 px-6 py-10 text-white">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15 ring-1 ring-white/20">
            <Compass className="h-7 w-7" />
          </span>
          <p className="mt-5 text-5xl font-black tracking-tight">404</p>
          <p className="mt-1 text-sm font-medium text-brand-100">
            This page is not part of the ICT workspace.
          </p>
        </div>
        <div className="px-6 py-7">
          <h1 className="text-lg font-bold text-slate-900">Page not found</h1>
          <p className="mx-auto mt-1 max-w-sm text-sm leading-6 text-slate-500">
            The page you are looking for may have been moved, deleted, or the link is incorrect.
            Use the buttons below to get back on track.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
            <Link to="/">
              <Button>
                <LayoutDashboard className="h-4 w-4" />
                Go to dashboard
              </Button>
            </Link>
            <Button variant="secondary" onClick={() => window.history.back()}>
              <ArrowLeft className="h-4 w-4" />
              Go back
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
