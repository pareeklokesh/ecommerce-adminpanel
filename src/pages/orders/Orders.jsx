import { useEffect, useState } from 'react';
import API from '../../api/axios';
import toast from 'react-hot-toast';
import Card from '../../components/ui/Card';
import styles from './Orders.module.css';

const STATUS_COLORS = { pending: '#f59e0b', confirmed: '#3b82f6', shipped: '#8b5cf6', delivered: '#10b981', cancelled: '#ef4444' };

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchOrders = () => {
    API.get('/admin/orders/all').then(r => setOrders(r.data.data || [])).finally(() => setLoading(false));
  };

  useEffect(() => { fetchOrders(); }, []);

  const updateStatus = async (orderId, status) => {
    try {
      await API.post('/admin/orders/update-status', { orderId, status });
      toast.success('Order status updated');
      fetchOrders();
    } catch { toast.error('Failed to update'); }
  };

  return (
    <div>
      <h2 className={styles.pageTitle}>Orders</h2>
      <p className={styles.pageSub}>{orders.length} total orders</p>
      <Card>
        {loading ? <p className={styles.loading}>Loading...</p> : (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead><tr><th>Order ID</th><th>User</th><th>Amount</th><th>Address</th><th>Status</th><th>Date</th><th>Update</th></tr></thead>
              <tbody>
                {orders.map(o => (
                  <tr key={o._id}>
                    <td><span className={styles.orderId}>#{o._id.slice(-6).toUpperCase()}</span></td>
                    <td>{o.userId?.name || o.userId || '—'}</td>
                    <td className={styles.amount}>₹{o.totalAmount?.toLocaleString()}</td>
                    <td className={styles.address}>{o.address}</td>
                    <td>
                      <span className={styles.badge} style={{ background: STATUS_COLORS[o.status] + '20', color: STATUS_COLORS[o.status] }}>
                        {o.status}
                      </span>
                    </td>
                    <td className={styles.date}>{new Date(o.createdAt).toLocaleDateString()}</td>
                    <td>
                      <select className={styles.select} value={o.status} onChange={e => updateStatus(o._id, e.target.value)}>
                        {['pending','confirmed','shipped','delivered','cancelled'].map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {orders.length === 0 && <p className={styles.empty}>No orders found</p>}
          </div>
        )}
      </Card>
    </div>
  );
}
