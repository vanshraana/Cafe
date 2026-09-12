'use client';

import React, { useState } from 'react';
import { Category, MenuItem, Profile } from '@/types/database';
import AdminSidebar from '@/components/admin/AdminSidebar';
import VegBadge from '@/components/customer/VegBadge';
import {
  UtensilsCrossed,
  Plus,
  Edit2,
  Sparkles,
  Check,
  X,
  Loader2,
  Search,
  SlidersHorizontal,
  Upload,
  Image as ImageIcon,
  Utensils,
  Maximize2,
  Eye,
  Crop,
  Sliders,
  Trash2,
  AlertTriangle,
} from 'lucide-react';

interface MenuManagementClientProps {
  initialMenuItems: MenuItem[];
  categories: Category[];
  profile: Profile;
}

export default function MenuManagementClient({
  initialMenuItems,
  categories,
  profile,
}: MenuManagementClientProps) {
  const [items, setItems] = useState<MenuItem[]>(initialMenuItems);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string | null>(null);

  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);

  // Form state
  const [categoryId, setCategoryId] = useState(categories[0]?.id || '');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState<number | string>(149);
  const [imageUrl, setImageUrl] = useState('');
  const [isVeg, setIsVeg] = useState(true);
  const [isBestseller, setIsBestseller] = useState(false);
  const [isAvailable, setIsAvailable] = useState(true);
  const [displayOrder, setDisplayOrder] = useState(0);
  const [prepTimeMinutes, setPrepTimeMinutes] = useState<number | string>(15);

  // Image Framing & Guidelines State
  const [imageZoom, setImageZoom] = useState<number>(100);
  const [imagePosition, setImagePosition] = useState<string>('center');
  const [showCropGuide, setShowCropGuide] = useState<boolean>(true);

  const [loading, setLoading] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Delete modal state
  const [deletingItem, setDeletingItem] = useState<MenuItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const currencySymbol = profile.cafe?.currency_symbol || '₹';

  const handleConfirmDelete = async () => {
    if (!deletingItem) return;
    setIsDeleting(true);

    try {
      const res = await fetch('/api/admin/menu-items/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: deletingItem.id }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to delete item');
      }

      setItems((prev) => prev.filter((i) => i.id !== deletingItem.id));
      if (editingItem?.id === deletingItem.id) {
        setIsModalOpen(false);
        setEditingItem(null);
      }
      setDeletingItem(null);
    } catch (err: unknown) {
      console.error(err);
      alert(err instanceof Error ? err.message : 'Failed to delete item');
    } finally {
      setIsDeleting(false);
    }
  };

  const openCreateModal = () => {
    setEditingItem(null);
    setCategoryId(categories[0]?.id || '');
    setName('');
    setDescription('');
    setPrice(149);
    setImageUrl('');
    setImageZoom(100);
    setImagePosition('center');
    setIsVeg(true);
    setIsBestseller(false);
    setIsAvailable(true);
    setDisplayOrder(items.length + 1);
    setPrepTimeMinutes(15);
    setErrorMsg('');
    setIsModalOpen(true);
  };

  const openEditModal = (item: MenuItem) => {
    setEditingItem(item);
    setCategoryId(item.category_id);
    setName(item.name);
    setDescription(item.description || '');
    setPrice(item.price);
    setImageUrl(item.image_url || '');
    setImageZoom(100);
    setImagePosition('center');
    setIsVeg(item.is_veg);
    setIsBestseller(item.is_bestseller);
    setIsAvailable(item.is_available);
    setDisplayOrder(item.display_order);
    setPrepTimeMinutes(item.prep_time_minutes || 15);
    setErrorMsg('');
    setIsModalOpen(true);
  };

  const handleImageFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingImage(true);
    setErrorMsg('');

    try {
      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch('/api/admin/menu-items/upload-image', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (res.ok && data.success && data.imageUrl) {
        setImageUrl(data.imageUrl);
      } else {
        throw new Error(data.error || 'Failed to upload image');
      }
    } catch (err: unknown) {
      console.error(err);
      if (err instanceof Error) {
        setErrorMsg(err.message);
      } else {
        setErrorMsg('Image upload failed');
      }
    } finally {
      setUploadingImage(false);
    }
  };

  const handleToggleAvailability = async (item: MenuItem) => {
    const nextVal = !item.is_available;
    setItems((prev) =>
      prev.map((i) => (i.id === item.id ? { ...i, is_available: nextVal } : i))
    );

    try {
      const res = await fetch('/api/admin/menu-items/toggle-availability', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: item.id, is_available: nextVal }),
      });

      if (!res.ok) {
        // Rollback
        setItems((prev) =>
          prev.map((i) => (i.id === item.id ? { ...i, is_available: item.is_available } : i))
        );
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !categoryId) {
      setErrorMsg('Item name and category are required.');
      return;
    }

    setLoading(true);
    setErrorMsg('');

    try {
      const res = await fetch('/api/admin/menu-items/upsert', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: editingItem?.id,
          category_id: categoryId,
          name: name.trim(),
          description: description.trim() || undefined,
          price: Number(price),
          image_url: imageUrl.trim() || undefined,
          is_veg: isVeg,
          is_bestseller: isBestseller,
          is_available: isAvailable,
          display_order: Number(displayOrder),
          prep_time_minutes: Number(prepTimeMinutes),
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to save menu item');
      }

      if (editingItem) {
        setItems((prev) =>
          prev.map((i) =>
            i.id === data.item.id
              ? { ...data.item, category: categories.find((c) => c.id === data.item.category_id) }
              : i
          )
        );
      } else {
        setItems((prev) => [
          ...prev,
          { ...data.item, category: categories.find((c) => c.id === data.item.category_id) },
        ]);
      }

      setIsModalOpen(false);
    } catch (err: unknown) {
      console.error(err);
      if (err instanceof Error) {
        setErrorMsg(err.message);
      } else {
        setErrorMsg('An error occurred.');
      }
    } finally {
      setLoading(false);
    }
  };

  // Filter items
  const filteredItems = items.filter((item) => {
    if (selectedCategoryFilter && item.category_id !== selectedCategoryFilter) {
      return false;
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        item.name.toLowerCase().includes(q) ||
        (item.description && item.description.toLowerCase().includes(q))
      );
    }
    return true;
  });

  return (
    <div className="min-h-screen bg-[#FDFBF7] text-[#2C221E] flex flex-col lg:flex-row">
      <AdminSidebar
        cafeName={profile.cafe?.name}
        userRole={profile.role}
        userName={profile.full_name || undefined}
      />

      <main className="flex-1 p-4 sm:p-6 lg:p-8 space-y-6 pt-20 lg:pt-8 overflow-y-auto w-full min-w-0">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-[#2C221E] flex items-center gap-2">
              <UtensilsCrossed className="w-5 h-5 sm:w-6 sm:h-6 text-[#4A2E19]" />
              <span>Menu Items Management</span>
            </h1>
            <p className="text-xs text-[#6E5D53] mt-1">
              Add, edit, adjust image framing & toggle live availability of café menu items
            </p>
          </div>

          <button
            onClick={openCreateModal}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#4A2E19] text-[#FDFBF7] font-extrabold text-xs shadow-xs hover:bg-[#382212] transition-all cursor-pointer self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>Add Menu Item</span>
          </button>
        </div>

        {/* Filter Controls Bar */}
        <div className="bg-white p-4 rounded-2xl border border-[#E6DEC6] flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-[#9E8C82] absolute left-3 top-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search menu items..."
              className="w-full pl-9 pr-4 py-2 bg-[#FAF8F5] border border-[#E6DEC6] rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-[#4A2E19]"
            />
          </div>

          <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto no-scrollbar pb-1 sm:pb-0">
            <button
              onClick={() => setSelectedCategoryFilter(null)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer ${
                selectedCategoryFilter === null
                  ? 'bg-[#4A2E19] text-white'
                  : 'bg-[#FAF8F5] border border-[#E6DEC6] text-[#6E5D53]'
              }`}
            >
              All Categories
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategoryFilter(cat.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer ${
                  selectedCategoryFilter === cat.id
                    ? 'bg-[#4A2E19] text-white'
                    : 'bg-[#FAF8F5] border border-[#E6DEC6] text-[#6E5D53]'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        {/* Menu Items Table */}
        <div className="bg-white rounded-2xl border border-[#E6DEC6] shadow-2xs overflow-hidden">
          <div className="overflow-x-auto min-w-full">
            <table className="w-full text-left text-xs min-w-[700px]">
            <thead className="bg-[#FAF8F5] border-b border-[#E6DEC6] text-[#6E5D53] font-extrabold uppercase tracking-wider">
              <tr>
                <th className="p-4 w-16">Image</th>
                <th className="p-4">Item Details</th>
                <th className="p-4">Category</th>
                <th className="p-4">Price</th>
                <th className="p-4">Diet & Badges</th>
                <th className="p-4">Availability</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6DEC6]/50">
              {filteredItems.map((item) => (
                <tr key={item.id} className="hover:bg-[#FAF8F5]/60 transition-colors">
                  {/* Image Thumbnail */}
                  <td className="p-4">
                    {item.image_url ? (
                      <div className="w-12 h-12 rounded-xl overflow-hidden bg-[#FAF8F5] border border-[#E6DEC6] flex-shrink-0">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={item.image_url}
                          alt={item.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    ) : (
                      <div className="w-12 h-12 rounded-xl bg-[#FAF8F5] border border-[#E6DEC6] flex items-center justify-center text-[#9E8C82] flex-shrink-0">
                        <Utensils className="w-5 h-5 opacity-40" />
                      </div>
                    )}
                  </td>

                  <td className="p-4">
                    <div className="flex items-start gap-2.5">
                      <VegBadge isVeg={item.is_veg} className="mt-0.5" />
                      <div>
                        <h4 className="font-bold text-[#2C221E] text-sm">{item.name}</h4>
                        {item.description && (
                          <p className="text-[#6E5D53] text-[11px] mt-0.5 line-clamp-1 max-w-xs">
                            {item.description}
                          </p>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="p-4 font-semibold text-[#4A2E19]">
                    {categories.find((c) => c.id === item.category_id)?.name || 'Unassigned'}
                  </td>
                  <td className="p-4 font-black text-[#2C221E] text-sm">
                    {currencySymbol}{Number(item.price).toFixed(2)}
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-1.5">
                      {item.is_bestseller && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-extrabold bg-amber-100 text-amber-900 border border-amber-300">
                          <Sparkles className="w-3 h-3 text-amber-600" /> Bestseller
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="p-4">
                    <button
                      onClick={() => handleToggleAvailability(item)}
                      className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                        item.is_available ? 'bg-emerald-600' : 'bg-gray-300'
                      }`}
                    >
                      <span
                        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                          item.is_available ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </td>
                  <td className="p-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={() => openEditModal(item)}
                        className="p-2 rounded-lg bg-[#FAF8F5] border border-[#E6DEC6] text-[#4A2E19] hover:bg-[#E6DEC6]/50 transition-all cursor-pointer"
                        title="Edit Item"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => setDeletingItem(item)}
                        className="p-2 rounded-lg bg-red-50 border border-red-200 text-red-600 hover:bg-red-100 transition-all cursor-pointer"
                        title="Delete Item Permanently"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        </div>
      </main>

      {/* Add / Edit Menu Item Modal with Interactive Framing Guidelines & Crop Tool */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-2xl rounded-3xl border border-[#E6DEC6] shadow-2xl p-6 space-y-4 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#E6DEC6]/60 pb-3">
              <h3 className="text-lg font-extrabold text-[#2C221E]">
                {editingItem ? 'Edit Menu Item' : 'Add New Menu Item'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="w-8 h-8 rounded-full bg-[#FAF8F5] border border-[#E6DEC6] flex items-center justify-center text-[#6E5D53]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {errorMsg && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-[#4A2E19] mb-1">
                    Category *
                  </label>
                  <select
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className="w-full p-3 bg-[#FAF8F5] border border-[#E6DEC6] rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#4A2E19]"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-[#4A2E19] mb-1">
                    Item Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Hazelnut Frappe"
                    className="w-full p-3 bg-[#FAF8F5] border border-[#E6DEC6] rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#4A2E19]"
                  />
                </div>
              </div>

              {/* Item Image Upload & Interactive Framing Guidelines */}
              <div className="p-4 bg-[#FAF8F5] border border-[#E6DEC6] rounded-2xl space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <label className="block font-extrabold text-[#2C221E] text-sm">
                      Food Photo & Menu Card Framing Preview
                    </label>
                    <p className="text-[11px] text-[#6E5D53]">
                      Adjust image zoom & alignment to ensure key food items stay inside visible bounds
                    </p>
                  </div>

                  {imageUrl && (
                    <button
                      type="button"
                      onClick={() => setShowCropGuide(!showCropGuide)}
                      className="px-2.5 py-1 bg-white border border-[#E6DEC6] rounded-lg text-[10px] font-extrabold text-[#4A2E19] flex items-center gap-1 hover:bg-[#FAF8F5]"
                    >
                      <Crop className="w-3 h-3" />
                      <span>{showCropGuide ? 'Hide Guidelines' : 'Show Guidelines'}</span>
                    </button>
                  )}
                </div>

                {imageUrl ? (
                  <div className="space-y-3">
                    {/* Live Crop Guidelines Framing Canvas */}
                    <div className="relative w-full h-52 rounded-2xl overflow-hidden border-2 border-[#4A2E19] bg-black group shadow-inner">
                      {/* Scaled & Positioned Image */}
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={imageUrl}
                        alt="Framing Guideline Preview"
                        className="w-full h-full transition-all duration-200"
                        style={{
                          objectFit: 'cover',
                          objectPosition: imagePosition,
                          transform: `scale(${imageZoom / 100})`,
                        }}
                      />

                      {/* Visible Card Bounds Guidelines Overlay */}
                      {showCropGuide && (
                        <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                          {/* Semi transparent mask outside visible ratio */}
                          <div className="w-[85%] h-[75%] border-2 border-dashed border-amber-400 bg-amber-500/10 rounded-xl flex items-end justify-between p-2 shadow-2xl">
                            <span className="bg-amber-500 text-white font-black text-[9px] uppercase tracking-widest px-2 py-0.5 rounded shadow-xs">
                              Visible Card Area (16:9 Aspect Ratio)
                            </span>
                            <Maximize2 className="w-4 h-4 text-amber-400 opacity-80" />
                          </div>
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={() => setImageUrl('')}
                        className="absolute top-3 right-3 p-2 rounded-full bg-red-600/90 text-white shadow-md hover:bg-red-700 transition-all cursor-pointer z-10"
                        title="Remove Image"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Interactive Size & Position Framing Controls */}
                    <div className="p-3 bg-white border border-[#E6DEC6] rounded-xl space-y-3">
                      <div className="flex items-center justify-between gap-4">
                        <span className="font-extrabold text-[#2C221E] text-[11px] flex items-center gap-1">
                          <Sliders className="w-3.5 h-3.5 text-[#4A2E19]" /> Image Zoom ({imageZoom}%)
                        </span>
                        <input
                          type="range"
                          min="100"
                          max="220"
                          value={imageZoom}
                          onChange={(e) => setImageZoom(Number(e.target.value))}
                          className="w-40 accent-[#4A2E19] cursor-pointer"
                        />
                      </div>

                      <div className="flex items-center justify-between border-t border-[#E6DEC6]/60 pt-2">
                        <span className="font-extrabold text-[#2C221E] text-[11px]">Focal Alignment</span>
                        <div className="flex items-center gap-1.5">
                          {(['center', 'top', 'bottom', 'left', 'right'] as const).map((pos) => (
                            <button
                              key={pos}
                              type="button"
                              onClick={() => setImagePosition(pos)}
                              className={`px-2.5 py-1 rounded-md text-[10px] font-black uppercase transition-all ${
                                imagePosition === pos
                                  ? 'bg-[#4A2E19] text-white shadow-xs'
                                  : 'bg-[#FAF8F5] text-[#6E5D53] border border-[#E6DEC6]'
                              }`}
                            >
                              {pos}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="border-2 border-dashed border-[#E6DEC6] rounded-2xl p-6 text-center bg-white space-y-3">
                    <ImageIcon className="w-10 h-10 text-[#9E8C82] mx-auto opacity-50" />
                    <div>
                      <p className="text-xs font-bold text-[#2C221E]">Upload Food Photo</p>
                      <p className="text-[11px] text-[#6E5D53] mt-0.5">
                        Recommended: High resolution JPG/PNG food photos (16:9 ratio)
                      </p>
                    </div>
                    <label className="inline-flex items-center gap-2 px-4 py-2 bg-[#4A2E19] text-white rounded-xl font-extrabold text-xs cursor-pointer hover:bg-[#382212] transition-all shadow-xs">
                      {uploadingImage ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Upload className="w-4 h-4" />
                      )}
                      <span>{uploadingImage ? 'Uploading...' : 'Choose Image File'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageFileChange}
                        disabled={uploadingImage}
                        className="hidden"
                      />
                    </label>
                  </div>
                )}

                <div className="pt-2 border-t border-[#E6DEC6]/60">
                  <label className="block text-[10px] font-bold text-[#6E5D53] mb-1">
                    Or paste external image URL:
                  </label>
                  <input
                    type="url"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    placeholder="https://images.unsplash.com/..."
                    className="w-full p-2.5 bg-white border border-[#E6DEC6] rounded-xl text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-[#4A2E19] mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="e.g. Creamy blended espresso with roasted hazelnut syrup"
                  className="w-full p-3 bg-[#FAF8F5] border border-[#E6DEC6] rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-[#4A2E19]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-[#4A2E19] mb-1">
                    Price ({currencySymbol}) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="w-full p-3 bg-[#FAF8F5] border border-[#E6DEC6] rounded-xl text-xs font-semibold"
                  />
                </div>

                <div>
                  <label className="block font-bold text-[#4A2E19] mb-1">
                    Est. Prep Time (mins)
                  </label>
                  <input
                    type="number"
                    value={prepTimeMinutes}
                    onChange={(e) => setPrepTimeMinutes(e.target.value)}
                    className="w-full p-3 bg-[#FAF8F5] border border-[#E6DEC6] rounded-xl text-xs font-semibold"
                  />
                </div>
              </div>

              {/* Toggles */}
              <div className="p-4 bg-[#FAF8F5] border border-[#E6DEC6] rounded-2xl space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#2C221E]">Diet Type</span>
                  <div className="flex items-center gap-4">
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="radio"
                        name="isVeg"
                        checked={isVeg === true}
                        onChange={() => setIsVeg(true)}
                        className="text-[#4A2E19]"
                      />
                      <span className="font-bold text-[#2C221E]">Veg</span>
                    </label>
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="radio"
                        name="isVeg"
                        checked={isVeg === false}
                        onChange={() => setIsVeg(false)}
                        className="text-[#4A2E19]"
                      />
                      <span className="font-bold text-[#2C221E]">Non-Veg</span>
                    </label>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-[#E6DEC6]">
                  <span className="font-bold text-[#2C221E]">Mark as Bestseller</span>
                  <input
                    type="checkbox"
                    checked={isBestseller}
                    onChange={(e) => setIsBestseller(e.target.checked)}
                    className="w-4 h-4 text-[#4A2E19] rounded-md"
                  />
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-[#E6DEC6]">
                  <span className="font-bold text-[#2C221E]">Available for Ordering</span>
                  <input
                    type="checkbox"
                    checked={isAvailable}
                    onChange={(e) => setIsAvailable(e.target.checked)}
                    className="w-4 h-4 text-[#4A2E19] rounded-md"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-[#E6DEC6] flex items-center justify-between">
                {editingItem ? (
                  <button
                    type="button"
                    onClick={() => setDeletingItem(editingItem)}
                    className="px-3.5 py-2.5 rounded-xl bg-red-50 border border-red-200 text-red-600 hover:bg-red-100 font-extrabold text-xs flex items-center gap-1.5 cursor-pointer transition-all"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete Item</span>
                  </button>
                ) : <div />}

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2.5 rounded-xl border border-[#E6DEC6] font-bold text-xs hover:bg-[#FAF8F5] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={loading || uploadingImage}
                    className="px-5 py-2.5 rounded-xl bg-[#4A2E19] text-white font-extrabold text-xs shadow-xs hover:bg-[#382212] flex items-center gap-2 cursor-pointer"
                  >
                    {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    <span>Save Menu Item</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Item Confirmation Modal */}
      {deletingItem && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-3xl border border-[#E6DEC6] shadow-2xl p-6 space-y-4 text-center">
            <div className="w-12 h-12 rounded-full bg-red-100 border border-red-200 flex items-center justify-center text-red-600 mx-auto">
              <AlertTriangle className="w-6 h-6" />
            </div>

            <div>
              <h3 className="text-lg font-black text-[#2C221E]">
                Delete Menu Item Permanently?
              </h3>
              <p className="text-xs text-[#6E5D53] mt-1.5 leading-relaxed">
                Are you sure you want to permanently delete <strong className="text-[#2C221E]">{deletingItem.name}</strong> ({currencySymbol}{Number(deletingItem.price).toFixed(2)}) from the menu? This action cannot be undone.
              </p>
            </div>

            <div className="pt-2 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setDeletingItem(null)}
                disabled={isDeleting}
                className="w-1/2 py-2.5 px-4 rounded-xl border border-[#E6DEC6] font-extrabold text-xs text-[#6E5D53] hover:bg-[#FAF8F5] transition-all cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={isDeleting}
                className="w-1/2 py-2.5 px-4 rounded-xl bg-red-600 hover:bg-red-700 text-white font-extrabold text-xs shadow-md transition-all flex items-center justify-center gap-1.5 cursor-pointer"
              >
                {isDeleting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <>
                    <Trash2 className="w-4 h-4" />
                    <span>Delete Permanently</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
