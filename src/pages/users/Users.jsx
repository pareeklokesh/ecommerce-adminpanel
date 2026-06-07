import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import API from '../../api/axios';
import Card from '../../components/ui/Card';
import styles from './Users.module.css';

export default function Users() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    // Note: backend doesn't have a list-users endpoint; showing profile as placeholder
    // In real usage, you'd add GET /api/users endpoint to backend
    API.get('/users/profile')
      .then(r => { if(r.data.data) setUsers([r.data.data]); })
      .catch(() => setUsers([]))
      .finally(() => setLoading(false));
  }, []);

  const filtered = users.filter(u => 
    u.name?.toLowerCase().includes(search.toLowerCase()) || 
    u.email?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <h2 className={styles.pageTitle}>Users</h2>
      <p className={styles.pageSub}>Registered users on the platform</p>
      <Card>
        <div className={styles.searchBar}>
          <Search size={16} className={styles.searchIcon} />
          <input placeholder="Search users..." value={search} onChange={e => setSearch(e.target.value)} className={styles.searchInput} />
        </div>
        {loading ? <p className={styles.loading}>Loading...</p> : (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead><tr><th>Avatar</th><th>Name</th><th>Email</th><th>Role</th></tr></thead>
              <tbody>
                {filtered.map(u => (
                  <tr key={u.id || u._id}>
                    <td><div className={styles.avatar}>{u.name?.[0]?.toUpperCase()}</div></td>
                    <td><span className={styles.userName}>{u.name}</span></td>
                    <td><span className={styles.email}>{u.email}</span></td>
                    <td><span className={styles.role}>{u.role || 'user'}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filtered.length === 0 && <p className={styles.empty}>No users found</p>}
          </div>
        )}
      </Card>
    </div>
  );
}
