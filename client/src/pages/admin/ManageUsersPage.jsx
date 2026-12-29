// BookMyTurf/client/src/pages/admin/ManageUsersPage.jsx
import AdminList from '../../components/admin/AdminList.jsx';

const FILTERS = [['', 'All'], ['TURF_OWNER', 'Turf owners'], ['PLAYER', 'Players']];

const getActions = (user) => [
  { label: user.isActive ? 'Disable' : 'Enable', body: { isActive: !user.isActive } },
];

export default function ManageUsersPage() {
  return (
    <AdminList title="Users" path="/admin/users" filters={FILTERS} getActions={getActions}
      renderItem={(user) => (
        <>
          <p className="font-semibold">{user.name} · {user.isActive ? 'Active' : 'Disabled'}</p>
          <p className="text-sm text-ink-secondary">{user.role} · {user.email} · {user.phone}</p>
        </>
      )} />
  );
}