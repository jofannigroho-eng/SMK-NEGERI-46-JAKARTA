import React, { useState } from 'react';
import { 
  Database, 
  Save, 
  RotateCcw, 
  Building2, 
  UserCheck, 
  Clock, 
  ShieldAlert,
  Hash,
  School,
  Users,
  Search
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { UserRole } from '../../types';

export const MasterDataView: React.FC = () => {
  const {
    schoolSettings,
    updateSchoolSettings,
    resetToInitialData,
    registeredUsers,
    firestoreUsers,
    isFirebaseAuth,
    updateUserAccess,
  } = useApp();

  const [formData, setFormData] = useState({ ...schoolSettings });
  const [isSaved, setIsSaved] = useState(false);
  const [userSearch, setUserSearch] = useState('');

  const filteredUsers = registeredUsers.filter((u) => {
    const q = userSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      u.name.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      u.role.toLowerCase().includes(q) ||
      (u.nisn && u.nisn.includes(q))
    );
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSchoolSettings(formData);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">Master Data & Pengaturan Sekolah</h1>
          <p className="text-xs text-slate-500 mt-1">
            Konfigurasi identitas satuan pendidikan, pejabat penandatangan naskah dinas, dan parameter operasional.
          </p>
        </div>

        <button
          onClick={() => {
            if (confirm('Apakah Anda yakin ingin mereset seluruh database simulasi ke kondisi awal bawaan pabrik?')) {
              resetToInitialData();
            }
          }}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-rose-200 text-rose-700 hover:bg-rose-50 text-xs font-semibold transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Data Demo</span>
        </button>
      </div>

      {isSaved && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs font-semibold flex items-center gap-2">
          <span>Pengaturan sekolah berhasil diperbarui dan disimpan!</span>
        </div>
      )}

      {/* Settings Form */}
      <form onSubmit={handleSave} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-6 text-xs">
        
        {/* Section 1: Identitas Satuan Pendidikan */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100 font-bold text-slate-800 text-sm">
            <School className="w-4 h-4 text-blue-600" />
            <span>Identitas Satuan Pendidikan (Kop Surat Resmi)</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Nama Satuan Pendidikan:</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className="w-full p-2 border border-slate-200 rounded-lg text-xs"
                required
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Nomor Pokok Sekolah Nasional (NPSN):</label>
              <input
                type="text"
                name="npsn"
                value={formData.npsn}
                onChange={handleChange}
                className="w-full p-2 font-mono border border-slate-200 rounded-lg text-xs"
                required
              />
            </div>

            <div className="md:col-span-2">
              <label className="block font-semibold text-slate-700 mb-1">Alamat Lengkap Sekolah:</label>
              <input
                type="text"
                name="address"
                value={formData.address}
                onChange={handleChange}
                className="w-full p-2 border border-slate-200 rounded-lg text-xs"
                required
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Provinsi / Kota / Kode Pos:</label>
              <input
                type="text"
                name="provinceCity"
                value={formData.provinceCity}
                onChange={handleChange}
                className="w-full p-2 border border-slate-200 rounded-lg text-xs"
                required
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Nomor Telepon / Fax:</label>
              <input
                type="text"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                className="w-full p-2 border border-slate-200 rounded-lg text-xs"
                required
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Email Resmi Sekolah:</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="w-full p-2 border border-slate-200 rounded-lg text-xs"
                required
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Website Resmi:</label>
              <input
                type="text"
                name="website"
                value={formData.website}
                onChange={handleChange}
                className="w-full p-2 border border-slate-200 rounded-lg text-xs"
                required
              />
            </div>
          </div>
        </div>

        {/* Section 2: Pejabat Penandatangan & Periode */}
        <div className="space-y-4 pt-4 border-t border-slate-100">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100 font-bold text-slate-800 text-sm">
            <UserCheck className="w-4 h-4 text-emerald-600" />
            <span>Pejabat Penandatangan Resmi & Periode Akademik</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Nama Kepala Sekolah & Gelar:</label>
              <input
                type="text"
                name="principalName"
                value={formData.principalName}
                onChange={handleChange}
                className="w-full p-2 border border-slate-200 rounded-lg text-xs font-semibold"
                required
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">NIP Kepala Sekolah:</label>
              <input
                type="text"
                name="principalNip"
                value={formData.principalNip}
                onChange={handleChange}
                className="w-full p-2 font-mono border border-slate-200 rounded-lg text-xs"
                required
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Tahun Pelajaran Berjalan:</label>
              <input
                type="text"
                name="academicYear"
                value={formData.academicYear}
                onChange={handleChange}
                className="w-full p-2 border border-slate-200 rounded-lg text-xs"
                required
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Semester:</label>
              <select
                name="semester"
                value={formData.semester}
                onChange={handleChange}
                className="w-full p-2 border border-slate-200 rounded-lg text-xs bg-white"
              >
                <option value="Ganjil">Ganjil</option>
                <option value="Genap">Genap</option>
              </select>
            </div>
          </div>
        </div>

        {/* Save button */}
        <div className="pt-4 border-t border-slate-100 flex justify-end">
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center gap-1.5 transition-colors shadow-xs"
          >
            <Save className="w-4 h-4" />
            <span>Simpan Perubahan Master Data</span>
          </button>
        </div>

      </form>

      {/* Registered Users in Database */}
      <section className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-blue-50 text-blue-600">
              <Users className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Daftar Akun Pengguna ({registeredUsers.length})
              </h2>
              <p className="text-[11px] text-slate-500">
                {isFirebaseAuth && firestoreUsers.length > 0
                  ? 'Tersinkron langsung dengan Cloud Firestore (koleksi users).'
                  : 'Menampilkan akun lokal. Masuk sebagai Admin dengan Google untuk melihat pendaftar Cloud Firestore.'}
              </p>
            </div>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder="Cari nama, email, atau peran..."
              value={userSearch}
              onChange={(e) => setUserSearch(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                <th className="py-2.5 pr-3">Nama Pengguna</th>
                <th className="py-2.5 px-3">Email / Identitas</th>
                <th className="py-2.5 px-3">Kelas / Keterangan</th>
                <th className="py-2.5 px-3">Peran</th>
                <th className="py-2.5 pl-3 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredUsers.map((u) => (
                <tr key={u.id} className="hover:bg-slate-50/70">
                  <td className="py-2.5 pr-3 font-semibold text-slate-900 whitespace-nowrap">
                    {u.name}
                  </td>
                  <td className="py-2.5 px-3 font-mono text-[11px] text-slate-600">
                    <div>{u.email}</div>
                    {u.nisn && <div className="text-[10px] text-slate-400">NISN: {u.nisn}</div>}
                  </td>
                  <td className="py-2.5 px-3 text-slate-600">
                    {u.classOrGradYear || '-'}
                  </td>
                  <td className="py-2.5 px-3">
                    <select
                      value={u.role}
                      onChange={(e) =>
                        updateUserAccess(u.id, e.target.value as UserRole, u.activeStatus)
                      }
                      className="px-2 py-1 text-[11px] font-semibold border border-slate-200 rounded-lg bg-white text-slate-800"
                    >
                      <option value="SISWA">SISWA</option>
                      <option value="ALUMNI">ALUMNI</option>
                      <option value="GURU">GURU</option>
                      <option value="PETUGAS_TU">PETUGAS_TU</option>
                      <option value="KEPALA_SEKOLAH">KEPALA_SEKOLAH</option>
                      <option value="ADMIN">ADMIN</option>
                    </select>
                  </td>
                  <td className="py-2.5 pl-3 text-right">
                    <button
                      type="button"
                      onClick={() => updateUserAccess(u.id, u.role, !u.activeStatus)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer ${
                        u.activeStatus
                          ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                          : 'bg-rose-50 text-rose-700 hover:bg-rose-100'
                      }`}
                    >
                      {u.activeStatus ? 'Aktif' : 'Nonaktif'}
                    </button>
                  </td>
                </tr>
              ))}
              {filteredUsers.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-6 text-center text-slate-400">
                    Tidak ada akun yang cocok dengan pencarian.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

    </div>
  );
};
