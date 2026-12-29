// BookMyTurf/client/src/pages/admin/AdminDashboardPage.jsx
import AdminList from '../../components/admin/AdminList.jsx';

const FILTERS = [['', 'All'], ['PENDING', 'Pending'], ['VERIFIED', 'Verified'], ['SUSPENDED', 'Suspended']];

const getActions = (org) => [
  org.status !== 'VERIFIED' && { label: 'Verify', body: { status: 'VERIFIED' } },
  org.status !== 'SUSPENDED' && { label: 'Suspend', body: { status: 'SUSPENDED' } },
].filter(Boolean);

export default function AdminDashboardPage() {
  return (
    <AdminList title="Turf organizations" path="/admin/organizations" filters={FILTERS}
      getActions={getActions}
      renderItem={(org) => (
        <>
          <p className="font-semibold">{org.name} · {org.status}</p>
          <p className="text-sm text-ink-secondary">
            {org.ownerId?.name} · {org.ownerId?.email} · {org.ownerId?.phone}
          </p>
        </>
      )} />
  );
}