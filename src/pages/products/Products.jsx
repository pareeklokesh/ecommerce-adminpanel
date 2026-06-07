import { useEffect, useState } from 'react';
import { Plus, Search, Pencil, Trash2, Upload, X } from 'lucide-react';
import API from '../../api/axios';
import toast from 'react-hot-toast';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import styles from './Products.module.css';

const initialForm = { title: '', slug: '', description: '', price: '', discountPrice: '', stock: '', category: '', images: [] };

export default function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editProduct, setEditProduct] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [search, setSearch] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const fetchProducts = () => {
    API.get('/products').then(r => setProducts(r.data.data || [])).finally(() => setLoading(false));
  };

  useEffect(() => { fetchProducts(); }, []);

  const openAddModal = () => {
    setEditProduct(null);
    setForm(initialForm);
    setShowModal(true);
  };

  const openEditModal = (product) => {
    setEditProduct(product);
    setForm({
      title: product.title || '',
      slug: product.slug || '',
      description: product.description || '',
      price: product.price || '',
      discountPrice: product.discountPrice || '',
      stock: product.stock || '',
      category: product.category || '',
      images: product.images || [],
    });
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditProduct(null);
    setForm(initialForm);
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    const fd = new FormData();
    fd.append('image', file);
    try {
      const r = await API.post('/products/upload-image', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      if (r.data.status) {
        setForm(f => ({ ...f, images: [...f.images, r.data.data] }));
        toast.success('Image uploaded!');
      }
    } catch { toast.error('Upload failed'); }
    setUploading(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        price: Number(form.price),
        discountPrice: Number(form.discountPrice),
        stock: Number(form.stock),
      };
      if (editProduct) {
        await API.put(`/products/update/${editProduct._id}`, payload);
        toast.success('Product updated!');
      } else {
        await API.post('/products/create', payload);
        toast.success('Product created!');
      }
      closeModal();
      fetchProducts();
    } catch (err) { toast.error(err.response?.data?.message || 'Error'); }
    setSaving(false);
  };

  const handleDelete = async (id) => {
    try {
      await API.delete(`/products/delete/${id}`);
      toast.success('Product deleted!');
      setDeleteConfirm(null);
      fetchProducts();
    } catch (err) { toast.error(err.response?.data?.message || 'Delete failed'); }
  };

  const filtered = products.filter(p => p.title.toLowerCase().includes(search.toLowerCase()));

  return (
    <div>
      <div className={styles.header}>
        <div>
          <h2 className={styles.pageTitle}>Products</h2>
          <p className={styles.pageSub}>{products.length} total products</p>
        </div>
        <Button onClick={openAddModal}><Plus size={16} /> Add Product</Button>
      </div>

      <Card>
        <div className={styles.searchBar}>
          <Search size={16} className={styles.searchIcon} />
          <input placeholder="Search products..." value={search} onChange={e => setSearch(e.target.value)} className={styles.searchInput} />
        </div>
        {loading ? <p className={styles.loading}>Loading...</p> : (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Image</th><th>Title</th><th>Category</th><th>Price</th><th>Stock</th><th>Status</th><th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(p => (
                  <tr key={p._id}>
                    <td><img src={p.images[0]} alt={p.title} className={styles.thumb} /></td>
                    <td>
                      <p className={styles.productName}>{p.title}</p>
                      <p className={styles.productSlug}>{p.slug}</p>
                    </td>
                    <td><span className={styles.badge}>{p.category}</span></td>
                    <td>
                      <p className={styles.price}>₹{p.price}</p>
                      {p.discountPrice > 0 && <p className={styles.discount}>₹{p.discountPrice}</p>}
                    </td>
                    <td>{p.stock}</td>
                    <td>
                      <span className={`${styles.status} ${p.isActive ? styles.active : styles.inactive}`}>
                        {p.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td>
                      <div className={styles.actions}>
                        <button className={styles.editBtn} onClick={() => openEditModal(p)}><Pencil size={14} /></button>
                        <button className={styles.deleteBtn} onClick={() => setDeleteConfirm(p._id)}><Trash2 size={14} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filtered.length === 0 && <p className={styles.empty}>No products found</p>}
          </div>
        )}
      </Card>

      {/* Add / Edit Modal */}
      {showModal && (
        <div className={styles.overlay}>
          <div className={styles.modal}>
            <div className={styles.modalHeader}>
              <h3>{editProduct ? 'Edit Product' : 'Add New Product'}</h3>
              <button onClick={closeModal} className={styles.closeBtn}><X size={18} /></button>
            </div>
            <form onSubmit={handleSubmit} className={styles.form}>
              <div className={styles.row}>
                <div className={styles.field}><label>Title *</label><input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} required /></div>
                <div className={styles.field}><label>Slug *</label><input value={form.slug} onChange={e => setForm({ ...form, slug: e.target.value })} required /></div>
              </div>
              <div className={styles.field}><label>Description *</label><textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} rows={3} required /></div>
              <div className={styles.row}>
                <div className={styles.field}><label>Price *</label><input type="number" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} required /></div>
                <div className={styles.field}><label>Discount Price</label><input type="number" value={form.discountPrice} onChange={e => setForm({ ...form, discountPrice: e.target.value })} /></div>
                <div className={styles.field}><label>Stock</label><input type="number" value={form.stock} onChange={e => setForm({ ...form, stock: e.target.value })} /></div>
              </div>
              <div className={styles.field}><label>Category *</label><input value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} required /></div>
              <div className={styles.field}>
                <label>Images *</label>
                <label className={styles.uploadBtn}>
                  <Upload size={15} /> {uploading ? 'Uploading...' : 'Upload Image'}
                  <input type="file" accept="image/*" onChange={handleImageUpload} hidden />
                </label>
                {form.images.length > 0 && (
                  <div className={styles.imgPreview}>
                    {form.images.map((img, i) => (
                      <div key={i} className={styles.imgWrap}>
                        <img src={img} alt="" />
                        <button type="button" onClick={() => setForm(f => ({ ...f, images: f.images.filter((_, j) => j !== i) }))}>
                          <X size={12} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div className={styles.formFooter}>
                <Button variant="outline" type="button" onClick={closeModal}>Cancel</Button>
                <Button type="submit" loading={saving}>{editProduct ? 'Update Product' : 'Create Product'}</Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirm Modal */}
      {deleteConfirm && (
        <div className={styles.overlay}>
          <div className={styles.confirmModal}>
            <div className={styles.confirmIcon}><Trash2 size={28} /></div>
            <h3>Delete Product?</h3>
            <p>This action cannot be undone. Product will be permanently deleted.</p>
            <div className={styles.confirmBtns}>
              <Button variant="outline" onClick={() => setDeleteConfirm(null)}>Cancel</Button>
              <Button variant="danger" onClick={() => handleDelete(deleteConfirm)}>Delete</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}