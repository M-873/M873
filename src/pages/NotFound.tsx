import { Link, useLocation } from "react-router-dom";
import { useEffect } from "react";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background cyber-grid p-6">
      <div className="text-center hud-card p-10 rounded-lg max-w-md w-full space-y-4">
        <p className="text-xs font-mono tracking-widest uppercase text-primary">ERR_ROUTE_NOT_FOUND</p>
        <h1 className="text-5xl font-display font-bold text-foreground">404</h1>
        <p className="text-sm text-muted-foreground">Requested node does not exist in M873 routing table.</p>
        <Link to="/" className="inline-block font-mono text-xs uppercase tracking-widest text-primary underline hover:text-primary/80">
          Return // Home
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
