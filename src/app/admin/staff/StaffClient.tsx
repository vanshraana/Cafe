'use client';

import React from 'react';
import { Profile } from '@/types/database';
import AdminSidebar from '@/components/admin/AdminSidebar';
import { Users, ShieldCheck, Mail, CheckCircle2, UserCheck } from 'lucide-react';

interface StaffClientProps {
  staffList: Profile[];
  profile: Profile;
}

export default function StaffClient({ staffList, profile }: StaffClientProps) {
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
              <Users className="w-5 h-5 sm:w-6 sm:h-6 text-[#4A2E19]" />
              <span>Staff Roles & User Access</span>
            </h1>
            <p className="text-xs text-[#6E5D53] mt-1">
              Active café staff members, kitchen chefs, managers, and system administrators
            </p>
          </div>
        </div>

        {/* Staff Table */}
        <div className="bg-white rounded-2xl border border-[#E6DEC6] shadow-2xs overflow-hidden">
          <div className="overflow-x-auto min-w-full">
            <table className="w-full text-left text-xs min-w-[650px]">
              <thead className="bg-[#FAF8F5] border-b border-[#E6DEC6] text-[#6E5D53] font-extrabold uppercase tracking-wider">
                <tr>
                  <th className="p-4">Staff Member</th>
                  <th className="p-4">Email Address</th>
                  <th className="p-4">Role</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Joined Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6DEC6]/50">
                {staffList.map((member) => (
                  <tr key={member.id} className="hover:bg-[#FAF8F5]/60 transition-colors">
                    <td className="p-4 font-extrabold text-[#2C221E] text-sm">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-[#4A2E19] text-white flex items-center justify-center font-bold text-xs">
                          {member.full_name ? member.full_name[0] : 'U'}
                        </div>
                        <span>{member.full_name || 'Staff User'}</span>
                      </div>
                    </td>
                    <td className="p-4 text-[#6E5D53] font-semibold">{member.email}</td>
                    <td className="p-4">
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-[#4A2E19] text-white">
                        <ShieldCheck className="w-3 h-3" /> {member.role}
                      </span>
                    </td>
                    <td className="p-4">
                      {member.is_active ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                          <CheckCircle2 className="w-3 h-3" /> Active
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-gray-100 text-gray-600 border border-gray-200">
                          Inactive
                        </span>
                      )}
                    </td>
                    <td className="p-4 text-[#6E5D53] font-semibold">
                      {new Date(member.created_at).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}
