// BookMyTurf/client/src/pages/HomePage.jsx
import { Link } from 'react-router';
import { useAuth } from '../hooks/useAuth.js';

export default function HomePage() {
  const { user, logout } = useAuth();

  return (
    <main className="mx-auto max-w-3xl p-4">
      <section className="rounded-xl border border-subtle bg-card p-6">
        <h1 className="text-2xl font-bold text-brand">Welcome, {user.name}</h1>
        <p className="mt-1 text-ink-secondary">Signed in as {user.role.replace('_', ' ').toLowerCase()}</p>
        {user.role === 'SUPER_ADMIN' && (
          <nav className="mt-4 flex gap-4 font-medium text-brand">
            <Link to="/admin/organizations">Organizations</Link>
            <Link to="/admin/users">Users</Link>
          </nav>
        )}
        {user.role === 'TURF_OWNER' && (
          <Link to="/owner/turfs" className="mt-4 block font-medium text-brand">My turfs</Link>
        )}
        <Link to="/turfs" className="mt-4 block text-center font-medium text-brand">Browse turfs</Link>
        <button onClick={() => logout().catch(() => window.alert('Logout failed. Try again.'))}
          className="mt-4 rounded-lg border border-subtle px-4 py-2 font-medium">
          Log out
        </button>
      </section>
    </main>
  );
}