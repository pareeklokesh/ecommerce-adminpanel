import { useEffect, useState } from 'react';
import { ShoppingCart, Package, TrendingUp, Clock, Truck, CheckCircle } from 'lucide-react';
import API from '../../api/axios';
import Card from '../../components/ui/Card';
import styles from './Dashboard.module.css';

const StatCard = ({ icon: Icon, label, value, color }) => (
  <Card>
    <div className={styles.statCard}>
      <div className={styles.statIcon} style={{ background: color + '18', color }}>
        <Icon size={20} />
      </div>
      <div>
        <p className={styles.statLabel}>{label}</p>
        <p className={styles.statValue}>{value ?? '—'}</p>
      </div>
    </div>
  </Card>
);

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('/admin/dashboard/stats')
      .then(r => setStats(r.data.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className={styles.loading}>Loading dashboard...</div>;

  return (
    <div>
      <h2 className={styles.pageTitle}>Dashboard</h2>
      <p className={styles.pageSub}>Welcome back! Here's what's happening.</p>
      <div className={styles.statsGrid}>
        <StatCard icon={TrendingUp} label="Total Revenue" value={`₹${stats?.totalRevenue?.toLocaleString()}`} color="#465fff" />
        <StatCard icon={ShoppingCart} label="Total Orders" value={stats?.totalOrders} color="#10b981" />
        <StatCard icon={Package} label="Total Products" value={stats?.totalProducts} color="#f59e0b" />
        <StatCard icon={Clock} label="Pending Orders" value={stats?.pendingOrders} color="#ef4444" />
        <StatCard icon={Truck} label="Shipped Orders" value={stats?.shippedOrders} color="#8b5cf6" />
        <StatCard icon={CheckCircle} label="Delivered Orders" value={stats?.deliveredOrders} color="#06b6d4" />
      </div>
    </div>
  );
}
