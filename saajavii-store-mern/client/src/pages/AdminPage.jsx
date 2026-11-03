import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Package, Users, IndianRupee, Activity, Settings, Plus, LayoutDashboard, ShoppingBag, CheckCircle, AlertCircle, Edit, Trash2, UploadCloud, Search, Crop, Image as ImageIcon, Loader2 } from 'lucide-react';
import Button from '../components/ui/Button';
import ImageCropModal from '../components/admin/ImageCropModal';
import { useProducts } from '../context/ProductContext';
import { useAuth } from '../context/AuthContext';

const AdminPage = () => {
  const [activeTab, setActiveTab] = useState('Products');
  const [isAddingProduct, setIsAddingProduct] = useState(false);
  const [editId, setEditId] = useState(null);

  const { products, refetch, loading } = useProducts();
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (authLoading) return;
    const adminEmails = ['talekarshyam06@gmail.com', 'saajaviii.orders@gmail.com'];
    const hasAccess = user && user.email && adminEmails.includes(user.email.toLowerCase());
    
    if (!user) {
      navigate('/login');
    } else if (user && !hasAccess) {
      navigate('/');
    }
  }, [user, authLoading, navigate]);

  const sidebarNav = ['Overview', 'Products', 'Orders', 'Customers', 'Settings'];

  const [formData, setFormData] = useState({
    name: '', price: '', description: '', category: 'Necklaces', image: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?q=80&w=800&auto=format&fit=crop', sizes: '', rank: 999, stockCount: 5, isNewProduct: false
  });
  const [submitStatus, setSubmitStatus] = useState({ status: 'idle', message: '' });

  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);

  const [customers, setCustomers] = useState([]);
  const [customersLoading, setCustomersLoading] = useState(false);

  const [searchTerm, setSearchTerm] = useState('');

  // Image Cropping & Upload States
  const [cropModalOpen, setCropModalOpen] = useState(false);
  const [cropImageSrc, setCropImageSrc] = useState(null);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [showManualUrl, setShowManualUrl] = useState(false);
  const fileInputRef = useRef(null);

  const handleFileSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Please select a valid image file (PNG, JPG, WEBP).');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setCropImageSrc(reader.result);
      setCropModalOpen(true);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleCroppedImage = async (croppedBlob) => {
    try {
      setIsUploadingImage(true);
      const uploadFormData = new FormData();
      uploadFormData.append('file', croppedBlob, `product-${Date.now()}.jpg`);

      const res = await fetch('/api/upload', {
        method: 'POST',
        body: uploadFormData,
        credentials: 'include',
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || 'Failed to upload cropped image');
      }

      const data = await res.json();
      setFormData((prev) => ({ ...prev, image: data.url }));
    } catch (err) {
      console.error('Image upload failed:', err);
      alert(`Image upload error: ${err.message}`);
    } finally {
      setIsUploadingImage(false);
    }
  };

  const fetchOrders = async () => {
    try {
      setOrdersLoading(true);
      const response = await fetch('/api/orders', {
        credentials: 'include'
      });
      if (response.ok) {
        const data = await response.json();
        setOrders(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setOrdersLoading(false);
    }
  };

  const fetchCustomers = async () => {
    try {
      setCustomersLoading(true);
      const res = await fetch('/api/auth/users', {
        credentials: 'include'
      });
      if (res.ok) {
        const data = await res.json();
        setCustomers(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setCustomersLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'Orders' || activeTab === 'Overview') {
      fetchOrders();
    }
    if (activeTab === 'Customers') {
      fetchCustomers();
    }
  }, [activeTab]);

  const handleUpdateOrderStatus = async (id, status) => {
    try {
      await fetch(`/api/orders/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ status }),
        credentials: 'include'
      });
      fetchOrders();
    } catch (e) {
      console.error(e);
    }
  };

  const handleEditClick = (product) => {
    setFormData({
      name: product.name,
      price: product.price,
      description: product.description,
      category: product.category,
      image: product.image,
      sizes: (product.sizes || []).join(', '),
      rank: product.rank || 0,
      stockCount: product.stockCount ?? 5,
      isNewProduct: product.isNewProduct || false
    });
    setEditId(product._id || product.id);
    setIsAddingProduct(true);
  };

  const handleDeleteClick = async (id) => {
    if (!window.confirm("Are you sure you want to delete this product?")) return;
    try {
      await fetch(`/api/products/${id}`, {
        method: 'DELETE',
        credentials: 'include'
      });
      await refetch();
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateOrUpdateProduct = async (e) => {
    e.preventDefault();
    setSubmitStatus({ status: 'loading', message: editId ? 'Updating product...' : 'Creating product...' });

    try {
      const payload = {
        ...formData,
        price: Number(formData.price),
        rank: Number(formData.rank),
        stockCount: Number(formData.stockCount),
        sizes: typeof formData.sizes === 'string' ? formData.sizes.split(',').map(s => s.trim()).filter(Boolean) : formData.sizes,
        isNewProduct: formData.isNewProduct
      };

      const url = editId ? `/api/products/${editId}` : '/api/products';
      const method = editId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload),
        credentials: 'include'
      });

      if (!res.ok) throw new Error(`Failed to ${editId ? 'update' : 'create'} product`);

      setSubmitStatus({ status: 'success', message: `Product successfully ${editId ? 'updated' : 'added'}!` });
      setFormData({ name: '', price: '', description: '', category: 'Necklaces', image: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?q=80&w=800&auto=format&fit=crop', sizes: '', rank: 999, stockCount: 5, isNewProduct: false });
      setEditId(null);
      await refetch();

      setTimeout(() => {
        setIsAddingProduct(false);
        setSubmitStatus({ status: 'idle', message: '' });
      }, 1500);
    } catch (err) {
      console.error(err);
      setSubmitStatus({ status: 'error', message: err.message });
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col md:flex-row pt-[72px]">
      <aside className="w-full md:w-64 bg-white border-r border-border min-h-[calc(100vh-72px)] shrink-0">
        <div className="p-6 border-b border-border">
          <h2 className="font-headline font-extrabold text-sm tracking-widest uppercase">Admin Panel</h2>
          <div className="flex items-center gap-2 mt-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="text-[10px] text-emerald-600 font-headline uppercase tracking-widest font-bold">Store Live</span>
          </div>
        </div>
        <nav className="p-4 space-y-1">
          {sidebarNav.map((item) => (
            <button
              key={item}
              onClick={() => { setActiveTab(item); setIsAddingProduct(false); setEditId(null); }}
              className={`w-full flex items-center px-4 py-3 text-sm font-medium rounded-sm transition-colors ${activeTab === item && !isAddingProduct
                  ? 'bg-primary text-white'
                  : 'text-gray-600 hover:bg-gray-100 hover:text-primary'
                }`}
            >
              {item === 'Overview' && <LayoutDashboard className="mr-3" size={18} />}
              {item === 'Products' && <Package className="mr-3" size={18} />}
              {item === 'Orders' && <ShoppingBag className="mr-3" size={18} />}
              {item === 'Customers' && <Users className="mr-3" size={18} />}
              {item === 'Settings' && <Settings className="mr-3" size={18} />}
              {item}
            </button>
          ))}
        </nav>
      </aside>

      <main className="flex-1 p-8 md:p-12 overflow-x-hidden">
        <div className="flex justify-between items-center mb-10 border-b border-gray-200 pb-6">
          <h1 className="font-headline font-bold text-3xl tracking-widest uppercase">
            {isAddingProduct ? (editId ? 'Edit Product' : 'Add New Product') : activeTab}
          </h1>
          {activeTab === 'Products' && !isAddingProduct && (
            <Button size="sm" className="gap-2" onClick={() => setIsAddingProduct(true)}>
              <Plus size={16} /> New Jewelry
            </Button>
          )}
          {isAddingProduct && (
            <Button size="sm" variant="outline" onClick={() => { setIsAddingProduct(false); setEditId(null); }}>Cancel</Button>
          )}
        </div>

        {activeTab === 'Overview' && !isAddingProduct && (
          <div className="space-y-8 animate-fade-in">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                { label: 'Total Sales', value: `₹${orders.reduce((a, b) => a + (b.totalAmount || 0), 0).toLocaleString('en-IN')}`, icon: IndianRupee, trend: 'Calculated Live' },
                { label: 'Live Products', value: loading ? '...' : products.length, icon: Package, trend: 'In Catalog' },
                { label: 'Orders', value: ordersLoading ? '...' : orders.length, icon: Activity, trend: 'Total Received' },
                { label: 'Stock Alerts', value: products.filter(p => p.stockCount <= 3).length + ' items', icon: Package, trend: 'Low Inventory', alert: products.filter(p => p.stockCount <= 3).length > 0 },
              ].map((stat, idx) => (
                <div key={idx} className={`bg-white p-6 rounded-sm border gap-4 flex flex-col justify-between ${stat.alert ? 'border-error/50' : 'border-border'} shadow-sm`}>
                  <div className="flex justify-between items-start mb-2">
                    <span className="font-headline text-[10px] font-bold uppercase tracking-widest text-gray-500">{stat.label}</span>
                    <div className={`p-2 rounded-sm ${stat.alert ? 'bg-error/10 text-error' : 'bg-gray-100 text-primary'}`}>
                      <stat.icon size={16} />
                    </div>
                  </div>
                  <h3 className="text-2xl font-bold font-headline">{stat.value}</h3>
                  <p className={`text-[10px] font-bold uppercase tracking-wider ${stat.alert ? 'text-error' : 'text-gray-400'}`}>
                    {stat.trend}
                  </p>
                </div>
              ))}
            </div>
            <div className="w-full mt-8">
              <Button size="sm" variant="outline" onClick={() => setActiveTab('Orders')} className="w-full md:w-auto">View All Orders</Button>
            </div>
          </div>
        )}

        {activeTab === 'Products' && (
          <div className="animate-fade-in">
            {isAddingProduct ? (
              <div className="bg-white p-8 border border-border shadow-sm max-w-3xl">
                <form onSubmit={handleCreateOrUpdateProduct} className="space-y-6">
                  {submitStatus.status === 'success' && (
                    <div className="p-4 bg-green-50 text-green-700 font-headline uppercase tracking-widest text-xs flex items-center gap-3">
                      <CheckCircle size={16} /> {submitStatus.message}
                    </div>
                  )}
                  {submitStatus.status === 'error' && (
                    <div className="p-4 bg-red-50 text-red-700 font-headline uppercase tracking-widest text-xs flex items-center gap-3">
                      <AlertCircle size={16} /> {submitStatus.message}
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block font-headline text-[10px] font-bold uppercase tracking-widest text-gray-500 mb-2">Jewelry Name</label>
                      <input required type="text" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} className="w-full border border-gray-200 p-3 text-sm focus:border-primary outline-none" placeholder="e.g. Diamond Studs" />
                    </div>
                    <div>
                      <label className="block font-headline text-[10px] font-bold uppercase tracking-widest text-gray-500 mb-2">Price (INR)</label>
                      <input required type="number" value={formData.price} onChange={e => setFormData({ ...formData, price: e.target.value })} className="w-full border border-gray-200 p-3 text-sm focus:border-primary outline-none" placeholder="1499" />
                    </div>
                    <div>
                      <label className="block font-headline text-[10px] font-bold uppercase tracking-widest text-gray-500 mb-2">Category</label>
                      <select required value={formData.category} onChange={e => setFormData({ ...formData, category: e.target.value })} className="w-full border border-gray-200 p-3 text-sm focus:border-primary outline-none bg-transparent">
                        <option value="Necklaces">Necklaces</option>
                        <option value="Earcuffs">Earcuffs</option>
                        <option value="Earrings">Earrings</option>
                        <option value="Sets">Sets</option>
                      </select>
                    </div>
                    <div>
                      <label className="block font-headline text-[10px] font-bold uppercase tracking-widest text-gray-500 mb-2">Sizes / Materials (Comma Separated)</label>
                      <input required type="text" value={formData.sizes} onChange={e => setFormData({ ...formData, sizes: e.target.value })} className="w-full border border-gray-200 p-3 text-sm focus:border-primary outline-none" placeholder="Gold Plated, Silver" />
                    </div>
                    <div className="md:col-span-2 bg-gray-50 dark:bg-white/5 border border-border/60 p-4 rounded-sm">
                      <div className="flex items-center justify-between mb-3">
                        <label className="block font-headline text-[10px] font-bold uppercase tracking-widest text-gray-500 dark:text-gray-400">
                          Product Photo
                        </label>
                        <button
                          type="button"
                          onClick={() => setShowManualUrl(!showManualUrl)}
                          className="text-[10px] font-headline uppercase font-bold text-gray-400 hover:text-primary transition-colors underline"
                        >
                          {showManualUrl ? "Switch to File Upload" : "Or paste image URL"}
                        </button>
                      </div>

                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleFileSelect}
                      />

                      {showManualUrl ? (
                        <div>
                          <input
                            required
                            type="text"
                            value={formData.image}
                            onChange={e => setFormData({ ...formData, image: e.target.value })}
                            className="w-full bg-white dark:bg-black/20 border border-gray-200 dark:border-white/10 p-3 text-sm focus:border-primary outline-none"
                            placeholder="https://..."
                          />
                          <p className="text-[10px] text-gray-400 mt-1">Paste a direct image link from Unsplash, Cloudinary, etc.</p>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          <div className="flex flex-col sm:flex-row items-center gap-4">
                            {/* Preview Thumbnail */}
                            <div className="relative w-24 h-28 sm:w-28 sm:h-32 border-2 border-dashed border-gray-300 dark:border-white/20 rounded-md overflow-hidden bg-white dark:bg-black/40 flex items-center justify-center shrink-0 shadow-inner group">
                              {formData.image ? (
                                <>
                                  <img
                                    src={formData.image}
                                    alt="Product Preview"
                                    className="w-full h-full object-cover"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setCropImageSrc(formData.image);
                                      setCropModalOpen(true);
                                    }}
                                    className="absolute inset-0 bg-black/60 text-white opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-1 text-[9px] font-headline uppercase font-bold tracking-wider"
                                    title="Re-crop image"
                                  >
                                    <Crop size={14} />
                                    Re-Crop
                                  </button>
                                </>
                              ) : (
                                <ImageIcon className="text-gray-300" size={32} />
                              )}
                              {isUploadingImage && (
                                <div className="absolute inset-0 bg-black/70 flex flex-col items-center justify-center text-white text-[9px] font-headline uppercase font-bold tracking-wider gap-1">
                                  <Loader2 size={16} className="animate-spin" />
                                  <span>Uploading...</span>
                                </div>
                              )}
                            </div>

                            {/* Upload Trigger Area */}
                            <div className="flex-1 w-full flex flex-col justify-center">
                              <div
                                onClick={() => fileInputRef.current?.click()}
                                onDragOver={(e) => { e.preventDefault(); e.stopPropagation(); }}
                                onDrop={(e) => {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  const file = e.dataTransfer.files?.[0];
                                  if (file && file.type.startsWith('image/')) {
                                    const reader = new FileReader();
                                    reader.onload = () => {
                                      setCropImageSrc(reader.result);
                                      setCropModalOpen(true);
                                    };
                                    reader.readAsDataURL(file);
                                  }
                                }}
                                className="border-2 border-dashed border-border hover:border-primary/60 dark:hover:border-white/40 p-4 rounded-sm text-center cursor-pointer transition-all bg-white dark:bg-black/20 hover:bg-gray-50 dark:hover:bg-white/5"
                              >
                                <UploadCloud size={20} className="mx-auto text-primary dark:text-white/80 mb-1" />
                                <span className="block font-headline text-xs font-bold uppercase tracking-wider text-primary dark:text-white">
                                  {formData.image ? "Choose / Drop a Different Photo" : "Upload & Crop Product Photo"}
                                </span>
                                <span className="block text-[11px] text-gray-400 mt-0.5">
                                  PNG, JPG, or WEBP (interactive cropper opens automatically)
                                </span>
                              </div>

                              {formData.image && (
                                <div className="flex items-center gap-2 mt-2">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setCropImageSrc(formData.image);
                                      setCropModalOpen(true);
                                    }}
                                    className="inline-flex items-center gap-1.5 text-[11px] font-headline uppercase font-bold text-primary dark:text-white hover:underline"
                                  >
                                    <Crop size={12} />
                                    Adjust Crop
                                  </button>
                                  <span className="text-gray-300 text-xs">•</span>
                                  <button
                                    type="button"
                                    onClick={() => setFormData({ ...formData, image: '' })}
                                    className="text-[11px] font-headline uppercase font-bold text-red-500 hover:underline"
                                  >
                                    Remove
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                    <div>
                      <label className="block font-headline text-[10px] font-bold uppercase tracking-widest text-gray-500 mb-2">Stock Amount</label>
                      <input required type="number" value={formData.stockCount} onChange={e => setFormData({ ...formData, stockCount: e.target.value })} className="w-full border border-gray-200 p-3 text-sm focus:border-primary outline-none" placeholder="5" />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block font-headline text-[10px] font-bold uppercase tracking-widest text-gray-500 mb-2">Description</label>
                      <textarea required value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} rows="4" className="w-full border border-gray-200 p-3 text-sm focus:border-primary outline-none" placeholder="Describe the elegant piece..." />
                    </div>
                  </div>
                  <Button type="submit" className="w-full py-4 mt-6" disabled={submitStatus.status === 'loading'}>
                    {submitStatus.status === 'loading' ? 'Saving...' : editId ? 'Save Changes' : 'Add Product to Store'}
                  </Button>
                </form>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex justify-between items-center mb-4">
                  <div className="relative w-full max-w-xs">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
                    <input
                      type="text"
                      placeholder="Search products..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full bg-white border border-border pl-9 pr-4 py-2 text-xs outline-none focus:border-primary transition-colors"
                    />
                  </div>
                </div>
                <div className="bg-white border border-border shadow-sm overflow-hidden">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-gray-50 border-b border-border/60">
                        <th className="py-4 px-6 font-headline text-[10px] uppercase tracking-widest text-gray-400">Product</th>
                        <th className="py-4 px-6 font-headline text-[10px] uppercase tracking-widest text-gray-400">Category</th>
                        <th className="py-4 px-6 font-headline text-[10px] uppercase tracking-widest text-gray-400">Price</th>
                        <th className="py-4 px-6 font-headline text-[10px] uppercase tracking-widest text-gray-400">Stock</th>
                        <th className="py-4 px-6 font-headline text-[10px] uppercase tracking-widest text-gray-400 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {loading ? (
                        <tr><td colSpan="5" className="py-12 text-center text-sm text-gray-400 uppercase tracking-widest font-headline italic">Refreshing Catalog...</td></tr>
                      ) : (
                        products
                          .filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()) || p.category.toLowerCase().includes(searchTerm.toLowerCase()))
                          .map(product => (
                            <tr key={product._id || product.id} className="border-b border-border/40 hover:bg-gray-50/50 transition-colors">
                              <td className="py-4 px-6 flex items-center gap-4">
                                <div className="w-8 h-10 border border-gray-200 rounded-sm overflow-hidden shrink-0">
                                  <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
                                </div>
                                <span className="text-xs font-bold font-headline uppercase tracking-wide">{product.name}</span>
                              </td>
                              <td className="py-4 px-6 text-xs text-gray-500">{product.category}</td>
                              <td className="py-4 px-6 text-xs font-medium">₹{product.price.toLocaleString('en-IN')}</td>
                              <td className="py-4 px-6 text-xs text-gray-500">{product.stockCount}</td>
                              <td className="py-4 px-6 text-right">
                                <div className="flex items-center justify-end gap-4">
                                  <button onClick={() => handleEditClick(product)} className="text-gray-400 hover:text-blue-600 transition-colors" title="Edit Item">
                                    <Edit size={16} />
                                  </button>
                                  <button onClick={() => handleDeleteClick(product._id || product.id)} className="text-gray-400 hover:text-red-600 transition-colors" title="Delete Permanently">
                                    <Trash2 size={16} />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'Orders' && (
          <div className="animate-fade-in space-y-4">
            <div className="bg-white border border-border shadow-sm overflow-x-auto">
              <table className="w-full min-w-[1000px] text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50 border-b border-border/60">
                    <th className="py-4 px-6 font-headline text-[10px] uppercase tracking-widest text-gray-400">Order ID</th>
                    <th className="py-4 px-6 font-headline text-[10px] uppercase tracking-widest text-gray-400">Customer & Contact</th>
                    <th className="py-4 px-6 font-headline text-[10px] uppercase tracking-widest text-gray-400">Delivery Address</th>
                    <th className="py-4 px-6 font-headline text-[10px] uppercase tracking-widest text-gray-400">Total</th>
                    <th className="py-4 px-6 font-headline text-[10px] uppercase tracking-widest text-gray-400">Status</th>
                    <th className="py-4 px-6 font-headline text-[10px] uppercase tracking-widest text-gray-400 text-right">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {ordersLoading ? (
                    <tr><td colSpan="6" className="py-12 text-center text-sm text-gray-400 uppercase tracking-widest font-headline italic">Loading Orders...</td></tr>
                  ) : orders.length === 0 ? (
                    <tr><td colSpan="6" className="py-12 text-center text-sm text-gray-400 uppercase tracking-widest font-headline italic">No orders yet.</td></tr>
                  ) : (
                    orders.map(order => (
                      <tr key={order._id} className="border-b border-border/40 hover:bg-gray-50/50 transition-colors">
                        <td className="py-4 px-6 text-xs font-bold text-gray-400">#{order._id.substring(order._id.length - 6).toUpperCase()}</td>
                        <td className="py-4 px-6">
                          <div className="text-sm font-bold font-headline">{order.customerName}</div>
                          <div className="text-xs text-gray-500">{order.customerEmail}</div>
                          {order.customerPhone ? (
                            <div className="flex items-center gap-2 mt-1">
                              <a 
                                href={`tel:+91${order.customerPhone.replace(/\D/g, '')}`} 
                                className="inline-flex items-center gap-1 text-[11px] font-mono font-semibold text-blue-600 hover:text-blue-800 bg-blue-50 px-2 py-0.5 rounded"
                                title="Click to Call"
                              >
                                📞 +91 {order.customerPhone.replace(/\D/g, '')}
                              </a>
                              <a
                                href={`https://wa.me/91${order.customerPhone.replace(/\D/g, '')}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-[11px] font-mono font-semibold text-green-700 hover:text-green-800 bg-green-50 px-2 py-0.5 rounded"
                                title="Chat on WhatsApp"
                              >
                                💬 WhatsApp
                              </a>
                            </div>
                          ) : (
                            <span className="text-[10px] text-gray-400 italic">No phone provided</span>
                          )}
                        </td>
                        <td className="py-4 px-6 text-xs text-gray-600 max-w-xs break-words">
                          {order.shippingAddress || <span className="text-gray-400 italic">No address recorded</span>}
                        </td>
                        <td className="py-4 px-6 text-sm font-bold text-primary">₹{order.totalAmount.toLocaleString('en-IN')}</td>
                        <td className="py-4 px-6">
                          <span className={`px-2 py-1 text-[9px] font-bold uppercase tracking-widest rounded-sm ${order.status === 'Processing' ? 'bg-yellow-100 text-yellow-700' :
                              order.status === 'Shipped' ? 'bg-blue-100 text-blue-700' :
                                'bg-green-100 text-green-700'
                            }`}>
                            {order.status}
                          </span>
                        </td>
                        <td className="py-4 px-6 text-right">
                          <select
                             value={order.status}
                             onChange={(e) => handleUpdateOrderStatus(order._id, e.target.value)}
                             className="text-xs border border-gray-200 p-1 outline-none font-bold text-gray-600 cursor-pointer"
                          >
                            <option value="Processing">Processing</option>
                            <option value="Shipped">Shipped</option>
                            <option value="Delivered">Delivered</option>
                          </select>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'Customers' && (
          <div className="animate-fade-in">
            <div className="bg-white border border-border shadow-sm overflow-x-auto">
              <table className="w-full min-w-[800px] text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50 border-b border-border/60">
                    <th className="py-4 px-6 font-headline text-[10px] uppercase tracking-widest text-gray-400">Name</th>
                    <th className="py-4 px-6 font-headline text-[10px] uppercase tracking-widest text-gray-400">Email</th>
                    <th className="py-4 px-6 font-headline text-[10px] uppercase tracking-widest text-gray-400">Phone</th>
                    <th className="py-4 px-6 font-headline text-[10px] uppercase tracking-widest text-gray-400">Joined</th>
                  </tr>
                </thead>
                <tbody>
                  {customersLoading ? (
                    <tr><td colSpan="4" className="py-12 text-center text-sm text-gray-400 uppercase tracking-widest font-headline">Loading Customers...</td></tr>
                  ) : customers.length === 0 ? (
                    <tr><td colSpan="4" className="py-12 text-center text-sm text-gray-400 uppercase tracking-widest font-headline">No customers registered yet.</td></tr>
                  ) : (
                    customers.map(customer => (
                      <tr key={customer._id} className="border-b border-border/40 hover:bg-gray-50/50 transition-colors">
                        <td className="py-4 px-6 text-sm font-bold font-headline">{customer.name}</td>
                        <td className="py-4 px-6 text-xs text-gray-500">{customer.email}</td>
                        <td className="py-4 px-6 text-xs text-gray-700 font-mono">
                          {customer.phone ? (
                            <a href={`tel:+91${customer.phone.replace(/\D/g, '')}`} className="text-blue-600 hover:underline font-semibold">
                              +91 {customer.phone.replace(/\D/g, '')}
                            </a>
                          ) : (
                            <span className="text-gray-400 italic">N/A</span>
                          )}
                        </td>
                        <td className="py-4 px-6 text-xs text-gray-400">{new Date(customer.createdAt).toLocaleDateString()}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'Settings' && (
          <div className="flex flex-col items-center justify-center h-64 border-2 border-dashed border-border rounded-sm text-gray-400">
            <Settings size={48} className="mb-4 opacity-50" />
            <p className="font-headline tracking-widest uppercase text-sm">Store Settings & Preferences</p>
          </div>
        )}
      </main>

      {/* Image Cropper Modal */}
      <ImageCropModal
        imageSrc={cropImageSrc}
        isOpen={cropModalOpen}
        onClose={() => setCropModalOpen(false)}
        onCropped={handleCroppedImage}
      />
    </div>
  );
};

export default AdminPage;
