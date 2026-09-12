'use client';

import React, { useState } from 'react';
import { CafeTable, Profile } from '@/types/database';
import AdminSidebar from '@/components/admin/AdminSidebar';
import TableQRCodeCard from '@/components/admin/TableQRCodeCard';
import { QrCode, Plus, Edit2, Eye, Printer, Loader2, X, CheckCircle2, XCircle } from 'lucide-react';
import Link from 'next/link';

interface TablesClientProps {
  initialTables: CafeTable[];
  profile: Profile;
}

export default function TablesClient({ initialTables, profile }: TablesClientProps) {
  const [tables, setTables] = useState<CafeTable[]>(initialTables);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [previewTable, setPreviewTable] = useState<CafeTable | null>(null);
  const [editingTable, setEditingTable] = useState<CafeTable | null>(null);

  // Form state
  const [tableNumber, setTableNumber] = useState('');
  const [tableName, setTableName] = useState('');
  const [isActive, setIsActive] = useState(true);

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const cafe = profile.cafe;

  const openCreateModal = () => {
    setEditingTable(null);
    setTableNumber(`Table ${tables.length + 1}`);
    setTableName('');
    setIsActive(true);
    setErrorMsg('');
    setIsModalOpen(true);
  };

  const openEditModal = (t: CafeTable) => {
    setEditingTable(t);
    setTableNumber(t.table_number);
    setTableName(t.name || '');
    setIsActive(t.is_active);
    setErrorMsg('');
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tableNumber.trim()) {
      setErrorMsg('Table number is required.');
      return;
    }

    setLoading(true);
    setErrorMsg('');

    try {
      const res = await fetch('/api/admin/tables/upsert', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: editingTable?.id,
          table_number: tableNumber.trim(),
          name: tableName.trim() || undefined,
          is_active: isActive,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to save table');
      }

      if (editingTable) {
        setTables((prev) =>
          prev.map((t) => (t.id === data.table.id ? data.table : t))
        );
      } else {
        setTables((prev) => [...prev, data.table]);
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
              <QrCode className="w-5 h-5 sm:w-6 sm:h-6 text-[#4A2E19]" />
              <span>Tables & QR Code Generator</span>
            </h1>
            <p className="text-xs text-[#6E5D53] mt-1">
              Manage café tables and generate printable QR code tokens
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
            <Link
              href="/admin/tables/print"
              target="_blank"
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#FAF8F5] border border-[#E6DEC6] text-[#4A2E19] font-extrabold text-xs shadow-xs hover:bg-[#E6DEC6]/40 transition-all"
            >
              <Printer className="w-4 h-4" />
              <span>Print All Cards</span>
            </Link>

            <button
              onClick={openCreateModal}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#4A2E19] text-[#FDFBF7] font-extrabold text-xs shadow-xs hover:bg-[#382212] transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Table</span>
            </button>
          </div>
        </div>

        {/* Table Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {tables.map((t) => (
            <div
              key={t.id}
              className="bg-white rounded-2xl border border-[#E6DEC6] p-5 shadow-2xs space-y-4 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-black text-[#4A2E19] uppercase tracking-wider">
                    {t.name || 'Table'}
                  </span>
                  {t.is_active ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                      <CheckCircle2 className="w-3 h-3" /> Active
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-gray-100 text-gray-600 border border-gray-200">
                      <XCircle className="w-3 h-3" /> Inactive
                    </span>
                  )}
                </div>

                <h3 className="text-2xl font-black text-[#2C221E]">
                  Table {t.table_number}
                </h3>
                <p className="text-[11px] font-mono text-[#9E8C82] truncate mt-1">
                  Token: {t.qr_token}
                </p>
              </div>

              <div className="pt-3 border-t border-[#E6DEC6]/60 flex items-center gap-2">
                <button
                  onClick={() => setPreviewTable(t)}
                  className="flex-1 py-2 px-3 bg-[#FAF8F5] border border-[#E6DEC6] text-[#4A2E19] hover:bg-[#E6DEC6]/40 text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Preview QR</span>
                </button>

                <button
                  onClick={() => openEditModal(t)}
                  className="p-2 bg-[#FAF8F5] border border-[#E6DEC6] text-[#6E5D53] hover:text-[#2C221E] rounded-xl cursor-pointer"
                  title="Edit Table"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </main>

      {/* QR Code Preview Modal */}
      {previewTable && cafe && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-3xl border border-[#E6DEC6] shadow-2xl p-6 relative">
            <button
              onClick={() => setPreviewTable(null)}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-[#FAF8F5] border border-[#E6DEC6] flex items-center justify-center text-[#6E5D53] z-10"
            >
              <X className="w-4 h-4" />
            </button>
            <TableQRCodeCard table={previewTable} cafe={cafe} />
          </div>
        </div>
      )}

      {/* Add / Edit Table Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-3xl border border-[#E6DEC6] shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#E6DEC6]/60 pb-3">
              <h3 className="text-lg font-extrabold text-[#2C221E]">
                {editingTable ? 'Edit Table' : 'Add New Table'}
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
              <div>
                <label className="block font-bold text-[#4A2E19] mb-1">
                  Table Number *
                </label>
                <input
                  type="text"
                  required
                  value={tableNumber}
                  onChange={(e) => setTableNumber(e.target.value)}
                  placeholder="e.g. 01, 02, Patio 1"
                  className="w-full p-3 bg-[#FAF8F5] border border-[#E6DEC6] rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#4A2E19]"
                />
              </div>

              <div>
                <label className="block font-bold text-[#4A2E19] mb-1">
                  Table Name / Section (Optional)
                </label>
                <input
                  type="text"
                  value={tableName}
                  onChange={(e) => setTableName(e.target.value)}
                  placeholder="e.g. Main Hall, Outdoor Garden"
                  className="w-full p-3 bg-[#FAF8F5] border border-[#E6DEC6] rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-[#4A2E19]"
                />
              </div>

              <div className="flex items-center pt-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isActive}
                    onChange={(e) => setIsActive(e.target.checked)}
                    className="w-4 h-4 text-[#4A2E19] rounded-md"
                  />
                  <span className="font-bold text-[#2C221E]">Active Status</span>
                </label>
              </div>

              <div className="pt-3 border-t border-[#E6DEC6] flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-[#E6DEC6] font-bold text-xs hover:bg-[#FAF8F5]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-5 py-2.5 rounded-xl bg-[#4A2E19] text-white font-extrabold text-xs shadow-xs hover:bg-[#382212] flex items-center gap-2"
                >
                  {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Save Table</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
