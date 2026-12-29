// BookMyTurf/client/src/components/admin/AdminList.jsx
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { api, getErrorMessage } from '../../api/axiosClient.js';

export default function AdminList({ title, path, filters, renderItem, getActions }) {
  const [filter, setFilter] = useState('');
  const [page, setPage] = useState(1);
  const [version, setVersion] = useState(0);
  const [result, setResult] = useState({});
  const [busyId, setBusyId] = useState('');
  const [actionError, setActionError] = useState('');
  const key = `${filter}-${page}-${version}`;
  const loading = result.key !== key;

  useEffect(() => {
    let ignore = false;
    api.get(path, { params: { page, filter: filter || undefined } })
      .then(({ data }) => !ignore && setResult({ key, ...data.data }))
      .catch((error) => !ignore && setResult({ key, items: [], error: getErrorMessage(error) }));
    return () => { ignore = true; };
  }, [path, page, filter, key]);

  const runAction = async (id, action) => {
    if (!window.confirm(`${action.label}?`)) return;
    setBusyId(id);
    setActionError('');
    try {
      await api.patch(`${path}/${id}`, action.body);
      if (result.items.length === 1 && page > 1) setPage(page - 1);
      setVersion((v) => v + 1);
    } catch (error) {
      setActionError(getErrorMessage(error));
    } finally {
      setBusyId('');
    }
  };

  const error = actionError || result.error;

  return (
    <main className="mx-auto max-w-3xl space-y-4 p-4">
      <Link to="/" className="text-brand">← Home</Link>
      <h1 className="text-2xl font-bold text-brand">{title}</h1>
      <select aria-label="Filter" value={filter}
        onChange={(e) => { setFilter(e.target.value); setPage(1); }}
        className="w-full rounded-lg border border-subtle bg-card px-3 py-2 sm:w-60">
        {filters.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
      </select>
      {error && <p role="alert" className="rounded-lg bg-error-soft p-3 text-error">{error}</p>}
      {loading && <p>Loading...</p>}
      {!loading && !result.error && result.items.length === 0 && <p>Nothing to show.</p>}
      {!loading && result.items.map((item) => (
        <article key={item._id}
          className="flex flex-col gap-3 rounded-xl border border-subtle bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0 break-words">{renderItem(item)}</div>
          <div className="flex gap-2">
            {getActions(item).map((action) => (
              <button key={action.label} disabled={busyId === item._id}
                onClick={() => runAction(item._id, action)}
                className="rounded-lg border border-subtle px-4 py-2 font-medium disabled:opacity-60">
                {action.label}
              </button>
            ))}
          </div>
        </article>
      ))}
      <div className="flex items-center justify-between">
        <button disabled={page <= 1} onClick={() => setPage(page - 1)} className="p-2 disabled:opacity-40">Previous</button>
        <span>Page {page} of {result.totalPages ?? 1}</span>
        <button disabled={page >= (result.totalPages ?? 1)} onClick={() => setPage(page + 1)} className="p-2 disabled:opacity-40">Next</button>
      </div>
    </main>
  );
}