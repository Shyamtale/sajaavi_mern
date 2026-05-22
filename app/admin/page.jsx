'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Package, Users, DollarSign, Activity, Settings, Plus, LayoutDashboard, ShoppingBag, CheckCircle, AlertCircle, Edit, Trash2, UploadCloud, X, Crop, Search } from 'lucide-react';
import Button from '../../src/components/ui/Button';
import { useProducts } from '../../src/context/ProductContext';
import { useAuth } from '../../src/context/AuthContext';
import Cropper from 'react-easy-crop';
import getCroppedImg from '../../src/utils/cropImage';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('Products'); // Switched default to Products to see immediately
  const [isAddingProduct, setIsAddingProduct] = useState(false);
  const [editId, setEditId] = useState(null);

  const { products, refetch, loading } = useProducts();
  const { user } = useAuth();
  const router = useRouter();

  // Enforce whitelist check immediately on mount and auth state update
  useEffect(() => {
    const adminEmails = ['talekarshyam06@gmail.com', 'saajaviii.orders@gmail.com'];
    const hasAccess = user && user.email && adminEmails.includes(user.email.toLowerCase());
    
    const token = localStorage.getItem('saajaviii_jwt');
    if (!token && !user) {
      router.push('/login');
    } else if (user && !hasAccess) {
      router.push('/');
    }
  }, [user, router]);

  const sidebarNav = ['Overview', 'Products', 'Orders', 'Customers', 'Settings'];

  const [formData, setFormData] = useState({
    name: '', price: '', description: '', category: 'Necklaces', image: '/images/image1.png', sizes: '', rank: 999, stockCount: 5, isNewProduct: false
  });
  const [submitStatus, setSubmitStatus] = useState({ status: 'idle', message: '' });

  // Cropper State
  const [imageSrc, setImageSrc] = useState(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);
  const [isCropping, setIsCropping] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);

  const [customers, setCustomers] = useState([]);
  const [customersLoading, setCustomersLoading] = useState(false);

  const [searchTerm, setSearchTerm] = useState('');

  const fetchOrders = async () => {
    try {
      setOrdersLoading(true);
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/orders`, {
        headers: { Authorization: `Bearer ${user?.token || localStorage.getItem('saajaviii_jwt')}` }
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
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/auth/users`); // I will need to create this endpoint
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
      await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/orders/${id}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user?.token || localStorage.getItem('saajaviii_jwt')}`
        },
        body: JSON.stringify({ status })
      });
      fetchOrders();
    } catch (e) { }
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
    if (!window.confirm("Are you confident you want to permanently delete this product from MongoDB?")) return;
    try {
      await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/products/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${user?.token || localStorage.getItem('saajaviii_jwt')}` }
      });
      await refetch();
    } catch (err) {
      console.error(err);
    }
  };

  const onCropComplete = useCallback((croppedArea, croppedAreaPixels) => {
    setCroppedAreaPixels(croppedAreaPixels);
  }, []);

  const onFileChange = async (e) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      let imageDataUrl = await readFile(file);
      setImageSrc(imageDataUrl);
      setIsCropping(true);
    }
  };

  const readFile = (file) => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.addEventListener('load', () => resolve(reader.result), false);
      reader.readAsDataURL(file);
    });
  };

  const processAndUploadCrop = async () => {
    try {
      setUploadingImage(true);
      const croppedImageBlob = await getCroppedImg(imageSrc, croppedAreaPixels);

      const file = new File([croppedImageBlob], 'cropped-product.jpg', { type: 'image/jpeg' });
      const imgData = new FormData();
      imgData.append('image', file);

      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/upload`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${user?.token || localStorage.getItem('saajaviii_jwt')}` },
        body: imgData,
      });

      if (!res.ok) throw new Error('Failed to upload image');
      const data = await res.json();

      setFormData(prev => ({ ...prev, image: data.imageUrl }));
      setIsCropping(false);
      setImageSrc(null);
    } catch (e) {
      console.error(e);
      alert('Upload failed: ' + e.message);
    } finally {
      setUploadingImage(false);
    }
  };

  const handleCreateOrUpdateProduct = async (e) => {
    e.preventDefault();
    setSubmitStatus({ status: 'loading', message: editId ? 'Updating MongoDB...' : 'Publishing to MongoDB...' });

    try {
      const payload = {
        ...formData,
        price: Number(formData.price),
        rank: Number(formData.rank),
        stockCount: Number(formData.stockCount),
        sizes: formData.sizes.split(',').map(s => s.trim()).filter(Boolean),
        isNewProduct: formData.isNewProduct
      };

      const url = editId ? `${process.env.NEXT_PUBLIC_API_URL}/api/products/${editId}` : `${process.env.NEXT_PUBLIC_API_URL}/api/products`;
      const method = editId ? 'PUT' : 'POST';

      console.log(`DEBUG: Sending ${method} request to URL: ${url}`);
      console.log('DEBUG: Payload:', payload);

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user?.token || localStorage.getItem('saajaviii_jwt')}`
        },
        body: JSON.stringify(payload)
      });

      if (!res.ok) throw new Error(`Failed to ${editId ? 'update' : 'create'} product in Database`);

      setSubmitStatus({ status: 'success', message: `Product successfully ${editId ? 'updated' : 'added'}!` });
      setFormData({ name: '', price: '', description: '', category: 'Necklaces', image: '/images/image1.png', sizes: '', rank: 999, stockCount: 5, isNewProduct: false });
      setEditId(null);
      await refetch();

      setTimeout(() => {
        setIsAddingProduct(false);
        setSubmitStatus({ status: 'idle', message: '' });
      }, 1500);
    } catch (err) {
      console.error('DEBUG: Save Failed!', err);
      setSubmitStatus({ status: 'error', message: err.message });
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col md:flex-row pt-[72px]">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-white border-r border-border min-h-[calc(100vh-72px)] shrink-0">
        <div className="p-6 border-b border-border">
          <h2 className="font-headline font-extrabold text-sm tracking-widest uppercase">Admin Panel</h2>
          <div className="flex items-center gap-2 mt-2">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
            <span className="text-[10px] text-gray-500 font-headline uppercase tracking-widest">MongoDB Linked</span>
          </div>
        </div>
        <nav className="p-4 space-y-1">
          {sidebarNav.map((item) => (
            <button
              key={item}
              onClick={() => { setActiveTab(item); setIsAddingProduct(false); setEditId(null); setFormData({ name: '', price: '', description: '', category: 'Necklaces', image: '/images/image1.png', sizes: '', rank: 999, stockCount: 5, isNewProduct: false }); }}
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

      {/* Main Content */}
      <main className="flex-1 p-8 md:p-12 overflow-x-hidden">
        <div className="flex justify-between items-center mb-10 border-b border-gray-200 pb-6">
          <h1 className="font-headline font-bold text-3xl tracking-widest uppercase">
            {isAddingProduct ? (editId ? 'Edit Product' : 'Drop New Product') : activeTab}
          </h1>
          {activeTab === 'Products' && !isAddingProduct && (
            <Button size="sm" className="gap-2" onClick={() => setIsAddingProduct(true)}>
              <Plus size={16} /> New Jewelry
            </Button>
          )}
          {isAddingProduct && (
            <Button size="sm" variant="outline" onClick={() => { setIsAddingProduct(false); setEditId(null); setFormData({ name: '', price: '', description: '', category: 'Necklaces', image: '/images/image1.png', sizes: '', rank: 0, stockCount: 5, isNewProduct: false }); }}>Cancel Editor</Button>
          )}
        </div>

        {/* OVERVIEW TAB */}
        {activeTab === 'Overview' && !isAddingProduct && (
          <div className="space-y-8 animate-fade-in">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                { label: 'Total Sales', value: `₹${orders.reduce((a, b) => a + b.totalAmount, 0).toLocaleString('en-IN')}`, icon: DollarSign, trend: 'Calculated Live' },
                { label: 'Live Products', value: loading ? '...' : products.length, icon: Package, trend: 'MongoDB' },
                { label: 'Orders', value: ordersLoading ? '...' : orders.length, icon: Activity, trend: 'MongoDB' },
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
              <Button size="sm" variant="outline" onClick={() => setActiveTab('Orders')} className="w-full md:w-auto">View Full Order Registry</Button>
            </div>
          </div>
        )}

        {/* PRODUCTS TAB (LIST & ADD/EDIT) */}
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
                      <label className="block font-headline text-[10px] font-bold uppercase tracking-widest text-gray-500 mb-2">Materials (Comma Scp)</label>
                      <input required type="text" value={formData.sizes} onChange={e => setFormData({ ...formData, sizes: e.target.value })} className="w-full border border-gray-200 p-3 text-sm focus:border-primary outline-none" placeholder="Gold Plated, Silver" />
                    </div>
                    <div>
                      <label className="block font-headline text-[10px] font-bold uppercase tracking-widest text-gray-500 mb-2">Rank (Sort Order 1,2,3...)</label>
                      <input required type="number" value={formData.rank} onChange={e => setFormData({ ...formData, rank: e.target.value })} className="w-full border border-gray-200 p-3 text-sm focus:border-primary outline-none" placeholder="0" />
                    </div>
                    <div>
                      <label className="block font-headline text-[10px] font-bold uppercase tracking-widest text-gray-500 mb-2">Stock Amount</label>
                      <input required type="number" value={formData.stockCount} onChange={e => setFormData({ ...formData, stockCount: e.target.value })} className="w-full border border-gray-200 p-3 text-sm focus:border-primary outline-none" placeholder="5" />
                    </div>
                    <div>
                      <label className="block font-headline text-[10px] font-bold uppercase tracking-widest text-gray-500 mb-2">Product Image</label>
                      <div className="flex items-center gap-4">
                        <div className="w-16 h-16 border rounded bg-gray-50 flex-shrink-0 overflow-hidden">
                          <img src={formData.image} alt="Preview" className="w-full h-full object-cover" />
                        </div>
                        <label className="flex-1 border-2 border-dashed border-gray-300 hover:border-primary cursor-pointer p-4 text-center rounded-sm transition-colors text-xs font-bold text-gray-500 flex flex-col items-center justify-center gap-2">
                          <UploadCloud size={16} />
                          Upload & Crop New Image
                          <input type="file" className="hidden" accept="image/*" onChange={onFileChange} />
                        </label>
                      </div>
                    </div>
                    <div>
                      <label className="block font-headline text-[10px] font-bold uppercase tracking-widest text-gray-500 mb-2">Is New Product?</label>
                      <div className="flex items-center gap-3 p-3 border border-gray-200 w-full bg-gray-50 rounded-sm">
                        <input type="checkbox" checked={formData.isNewProduct} onChange={e => setFormData({ ...formData, isNewProduct: e.target.checked })} className="w-4 h-4 accent-primary" />
                        <span className="text-xs font-bold uppercase tracking-widest text-gray-600">Mark as New Collection</span>
                      </div>
                    </div>
                    <div className="md:col-span-2">
                      <label className="block font-headline text-[10px] font-bold uppercase tracking-widest text-gray-500 mb-2">Description</label>
                      <textarea required value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} rows="4" className="w-full border border-gray-200 p-3 text-sm focus:border-primary outline-none" placeholder="Describe the elegant piece..." />
                    </div>
                  </div>
                  <Button type="submit" className="w-full py-4 mt-6" disabled={submitStatus.status === 'loading'}>
                    {submitStatus.status === 'loading' ? 'Pushing to DB...' : editId ? 'Save Edits' : 'Publish to Live Store'}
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
                        <th className="py-4 px-6 font-headline text-[10px] uppercase tracking-widest text-gray-400">Rank</th>
                        <th className="py-4 px-6 font-headline text-[10px] uppercase tracking-widest text-gray-400">Product</th>
                        <th className="py-4 px-6 font-headline text-[10px] uppercase tracking-widest text-gray-400">Category</th>
                        <th className="py-4 px-6 font-headline text-[10px] uppercase tracking-widest text-gray-400">Price</th>
                        <th className="py-4 px-6 font-headline text-[10px] uppercase tracking-widest text-gray-400">Stock</th>
                        <th className="py-4 px-6 font-headline text-[10px] uppercase tracking-widest text-gray-400 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {loading ? (
                        <tr><td colSpan="6" className="py-12 text-center text-sm text-gray-400 uppercase tracking-widest font-headline italic">Refreshing Catalog...</td></tr>
                      ) : (
                        products
                          .filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()) || p.category.toLowerCase().includes(searchTerm.toLowerCase()))
                          .map(product => (
                            <tr key={product._id || product.id} className="border-b border-border/40 hover:bg-gray-50/50 transition-colors">
                              <td className="py-4 px-6 text-xs text-gray-500 font-bold">{product.rank || 0}</td>
                              <td className="py-4 px-6 flex items-center gap-4">
                                <img src={product.image} className="w-8 h-10 object-cover rounded-sm border border-gray-200" alt={product.name} />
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

        {/* ORDERS TAB */}
        {activeTab === 'Orders' && (
          <div className="animate-fade-in space-y-4">
            <div className="flex justify-between items-center mb-4">
              <div className="relative w-full max-w-xs">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
                <input
                  type="text"
                  placeholder="Search ID or Customer..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full bg-white border border-border pl-9 pr-4 py-2 text-xs outline-none focus:border-primary transition-colors"
                />
              </div>
            </div>
            <div className="bg-white border border-border shadow-sm overflow-x-auto">
              <table className="w-full min-w-[1000px] text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50 border-b border-border/60">
                    <th className="py-4 px-6 font-headline text-[10px] uppercase tracking-widest text-gray-400">Order ID</th>
                    <th className="py-4 px-6 font-headline text-[10px] uppercase tracking-widest text-gray-400">Customer</th>
                    <th className="py-4 px-6 font-headline text-[10px] uppercase tracking-widest text-gray-400">Order Contents</th>
                    <th className="py-4 px-6 font-headline text-[10px] uppercase tracking-widest text-gray-400">Total</th>
                    <th className="py-4 px-6 font-headline text-[10px] uppercase tracking-widest text-gray-400">Status</th>
                    <th className="py-4 px-6 font-headline text-[10px] uppercase tracking-widest text-gray-400 text-right">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {ordersLoading ? (
                    <tr><td colSpan="6" className="py-12 text-center text-sm text-gray-400 uppercase tracking-widest font-headline italic">Synchronizing Orders...</td></tr>
                  ) : orders.length === 0 ? (
                    <tr><td colSpan="6" className="py-12 text-center text-sm text-gray-400 uppercase tracking-widest font-headline italic">No sales activity documented yet.</td></tr>
                  ) : (
                    orders
                      .filter(o => o._id.includes(searchTerm) || o.customerName.toLowerCase().includes(searchTerm.toLowerCase()) || o.customerEmail.toLowerCase().includes(searchTerm.toLowerCase()))
                      .map(order => (
                        <tr key={order._id} className="border-b border-border/40 hover:bg-gray-50/50 transition-colors">
                          <td className="py-4 px-6 text-xs font-bold text-gray-400">{order._id.substring(0, 8)}...</td>
                          <td className="py-4 px-6 min-w-[250px]">
                            <div className="text-sm font-bold font-headline">{order.customerName}</div>
                            <div className="text-xs text-gray-500 mb-2">{String(order.customerEmail).toLowerCase()}</div>
                            <div className="text-xs text-gray-700 leading-relaxed whitespace-pre-wrap px-2 py-2 bg-gray-50 rounded-sm border border-gray-100">{order.shippingAddress}</div>
                          </td>
                          <td className="py-4 px-6 min-w-[250px]">
                            <div className="flex flex-col gap-3">
                              {order.products.map((item, idx) => (
                                <div key={idx} className="flex items-center gap-3">
                                  <div className="w-10 h-10 rounded-sm border border-gray-100 bg-gray-50 flex-shrink-0 overflow-hidden">
                                    {item.productId?.image && <img src={item.productId.image.startsWith('http') ? item.productId.image : (item.productId.image.startsWith('/images') ? item.productId.image : `${process.env.NEXT_PUBLIC_API_URL}${item.productId.image}`)} alt="product" className="w-full h-full object-cover" />}
                                  </div>
                                  <div className="flex flex-col">
                                    <span className="text-[10px] font-bold font-headline uppercase truncate max-w-[150px]">{item.productId?.name || 'Deleted Product'}</span>
                                    <span className="text-[10px] text-gray-500 font-bold">Qty: {item.quantity}</span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </td>
                          <td className="py-4 px-6 text-sm font-medium">{new Date(order.createdAt).toLocaleDateString()}</td>
                          <td className="py-4 px-6 text-sm font-bold text-primary">₹{order.totalAmount.toLocaleString('en-IN')}</td>
                          <td className="py-4 px-6">
                            <span className={`px-2 py-1 text-[9px] font-bold uppercase tracking-widest rounded-sm ${order.status === 'Processing' ? 'bg-yellow-100 text-yellow-700' :
                                order.status === 'Shipped' ? 'bg-blue-100 text-blue-700' :
                                  'bg-green-100 text-green-700'
                              }`}>
                              {order.status}
                            </span>
                          </td>
                          <td className="py-4 px-6">
                            <select
                               value={order.status}
                               onChange={(e) => handleUpdateOrderStatus(order._id, e.target.value)}
                               className="text-xs border border-gray-200 p-1 outline-none font-bold text-gray-600"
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

        {/* CUSTOMERS TAB */}
        {activeTab === 'Customers' && (
          <div className="animate-fade-in">
            <div className="bg-white border border-border shadow-sm overflow-x-auto">
              <table className="w-full min-w-[800px] text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50 border-b border-border/60">
                    <th className="py-4 px-6 font-headline text-[10px] uppercase tracking-widest text-gray-400">Name</th>
                    <th className="py-4 px-6 font-headline text-[10px] uppercase tracking-widest text-gray-400">Email</th>
                    <th className="py-4 px-6 font-headline text-[10px] uppercase tracking-widest text-gray-400">Phone</th>
                    <th className="py-4 px-6 font-headline text-[10px] uppercase tracking-widest text-gray-400">Saved Address</th>
                    <th className="py-4 px-6 font-headline text-[10px] uppercase tracking-widest text-gray-400">Joined</th>
                  </tr>
                </thead>
                <tbody>
                  {customersLoading ? (
                    <tr><td colSpan="5" className="py-12 text-center text-sm text-gray-400 uppercase tracking-widest font-headline">Scanning Customer Network...</td></tr>
                  ) : customers.length === 0 ? (
                    <tr><td colSpan="5" className="py-12 text-center text-sm text-gray-400 uppercase tracking-widest font-headline">No customers registered yet.</td></tr>
                  ) : (
                    customers.map(customer => (
                      <tr key={customer._id} className="border-b border-border/40 hover:bg-gray-50/50 transition-colors">
                        <td className="py-4 px-6 text-sm font-bold font-headline">{customer.name}</td>
                        <td className="py-4 px-6 text-xs text-gray-500">{customer.email.toLowerCase()}</td>
                        <td className="py-4 px-6 text-xs text-gray-500">{customer.phone || 'N/A'}</td>
                        <td className="py-4 px-6">
                          <div className="text-xs text-gray-700 max-w-[300px] bg-gray-50 p-2 border border-gray-100 rounded-sm whitespace-pre-wrap">
                            {customer.address || 'No Address Provided'}
                          </div>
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

        {/* Placeholder for other tabs (Settings) */}
        {activeTab !== 'Overview' && activeTab !== 'Products' && activeTab !== 'Orders' && activeTab !== 'Customers' && (
          <div className="flex flex-col items-center justify-center h-64 border-2 border-dashed border-border rounded-sm text-gray-400">
            <Settings size={48} className="mb-4 opacity-50" />
            <p className="font-headline tracking-widest uppercase text-sm">Module connecting to active DB pipeline</p>
          </div>
        )}
      </main>

      {/* CROPPING MODAL */}
      {isCropping && imageSrc && (
        <div className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-md w-full max-w-2xl overflow-hidden flex flex-col h-[80vh]">
            <div className="flex justify-between items-center p-4 border-b border-gray-100">
              <h3 className="font-headline font-bold uppercase tracking-widest text-sm flex items-center gap-2">
                <Crop size={16} /> Adjust & Crop Product Image
              </h3>
              <button onClick={() => { setIsCropping(false); setImageSrc(null); }} className="text-gray-400 hover:text-error transition-colors">
                <X size={20} />
              </button>
            </div>

            <div className="relative flex-1 bg-gray-100 w-full">
              <Cropper
                image={imageSrc}
                crop={crop}
                zoom={zoom}
                aspect={3 / 4} // Standard vertical fashion aspect ratio
                onCropChange={setCrop}
                onCropComplete={onCropComplete}
                onZoomChange={setZoom}
              />
            </div>

            <div className="p-6 border-t border-gray-100 bg-white">
              <div className="flex flex-col gap-2 mb-6">
                <label className="text-xs font-headline font-bold uppercase tracking-widest text-gray-500">Zoom Controller</label>
                <input
                  type="range"
                  value={zoom}
                  min={1}
                  max={3}
                  step={0.1}
                  aria-labelledby="Zoom"
                  onChange={(e) => setZoom(e.target.value)}
                  className="w-full accent-primary h-1 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                />
              </div>
              <div className="flex justify-end gap-4">
                <Button variant="outline" onClick={() => { setIsCropping(false); setImageSrc(null); }} disabled={uploadingImage}>
                  Cancel
                </Button>
                <Button onClick={processAndUploadCrop} disabled={uploadingImage} className="min-w-[140px]">
                  {uploadingImage ? 'Uploading...' : 'Confirm Crop & Apply'}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default AdminDashboard;
