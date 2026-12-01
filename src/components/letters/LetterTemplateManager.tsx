import React, { useState } from 'react';
import { 
  FileCode2, 
  Edit3, 
  Check, 
  Save, 
  Eye, 
  Hash, 
  ShieldCheck, 
  Layers,
  Sparkles
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { LetterTemplate } from '../../types';

export const LetterTemplateManager: React.FC = () => {
  const { letterTemplates, updateLetterTemplate, schoolSettings } = useApp();
  const [selectedTemplate, setSelectedTemplate] = useState<LetterTemplate>(letterTemplates[0]);
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [editedBody, setEditedBody] = useState<string>(selectedTemplate.bodyTemplate);
  const [editedPattern, setEditedPattern] = useState<string>(selectedTemplate.numberPattern);
  const [editedTitle, setEditedTitle] = useState<string>(selectedTemplate.name);

  const handleSelect = (tpl: LetterTemplate) => {
    setSelectedTemplate(tpl);
    setEditedBody(tpl.bodyTemplate);
    setEditedPattern(tpl.numberPattern);
    setEditedTitle(tpl.name);
    setIsEditing(false);
  };

  const handleSave = () => {
    const updated: LetterTemplate = {
      ...selectedTemplate,
      name: editedTitle,
      bodyTemplate: editedBody,
      numberPattern: editedPattern,
      version: selectedTemplate.version + 1,
    };
    updateLetterTemplate(updated);
    setSelectedTemplate(updated);
    setIsEditing(false);
    alert(`Template ${updated.name} (v${updated.version}) berhasil disimpan!`);
  };

  const placeholders = [
    { tag: '{nama}', desc: 'Nama lengkap pemohon' },
    { tag: '{identifier}', desc: 'NISN siswa / NIP pegawai' },
    { tag: '{kelas}', desc: 'Kelas atau tahun kelulusan' },
    { tag: '{tahun_ajaran}', desc: 'Tahun pelajaran berjalan (2026/2027)' },
    { tag: '{keperluan}', desc: 'Tujuan/alasan permohonan' },
    { tag: '{nomor_ijazah}', desc: 'Nomor ijazah asli alumni' },
    { tag: '{code}', desc: 'Kode klasifikasi surat dinas' },
    { tag: '{seq}', desc: 'Nomor urut surat 3 digit' },
    { tag: '{month_roman}', desc: 'Bulan angka romawi (I - XII)' },
    { tag: '{year}', desc: 'Tahun kalender (2026)' },
  ];

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">Manajemen Template E-Surat & Penomoran</h1>
          <p className="text-xs text-slate-500 mt-1">
            Konfigurasi format naskah dinas resmi, variabel placeholder, dan pola penomoran berstandar administrasi sekolah Indonesia.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left column: List of templates */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-4 space-y-3">
          <div className="text-xs font-bold text-slate-700">Daftar Template Resmi ({letterTemplates.length})</div>
          <div className="space-y-2">
            {letterTemplates.map(tpl => (
              <div
                key={tpl.id}
                onClick={() => handleSelect(tpl)}
                className={`p-3 rounded-lg border cursor-pointer transition-all ${
                  selectedTemplate.id === tpl.id
                    ? 'border-blue-600 bg-blue-50/50 shadow-xs ring-1 ring-blue-600'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-900">{tpl.name}</span>
                  <span className="text-[10px] text-blue-700 font-mono bg-blue-100/60 px-1.5 py-0.5 rounded">
                    v{tpl.version}
                  </span>
                </div>
                <div className="text-[11px] text-slate-500 mt-1 flex items-center gap-2">
                  <span>Klasifikasi: {tpl.classificationCode}</span>
                  <span aria-hidden="true">·</span>
                  <span>{tpl.category}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Placeholders Guide Box */}
          <div className="mt-4 pt-4 border-t border-slate-100">
            <div className="text-[11px] font-bold text-slate-700 mb-2">Variabel Placeholder yang Tersedia:</div>
            <div className="grid grid-cols-2 gap-1.5">
              {placeholders.map(p => (
                <div key={p.tag} className="p-1.5 bg-slate-50 rounded border border-slate-100 text-[10px]">
                  <span className="font-mono font-bold text-blue-700 block">{p.tag}</span>
                  <span className="text-slate-500 leading-tight">{p.desc}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right column: Editor & Preview */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 shadow-xs p-5 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <div className="font-mono text-xs text-blue-600 font-bold">{selectedTemplate.code}</div>
              <h2 className="text-sm font-bold text-slate-900">{selectedTemplate.name}</h2>
            </div>

            <div className="flex items-center gap-2">
              {isEditing ? (
                <>
                  <button
                    onClick={() => setIsEditing(false)}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 text-slate-600 text-xs font-semibold"
                  >
                    Batal
                  </button>
                  <button
                    onClick={handleSave}
                    className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs flex items-center gap-1 shadow-xs"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>Simpan Perubahan</span>
                  </button>
                </>
              ) : (
                <button
                  onClick={() => setIsEditing(true)}
                  className="px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs flex items-center gap-1.5 shadow-xs"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Ubah Template</span>
                </button>
              )}
            </div>
          </div>

          {/* Form details */}
          <div className="space-y-3 text-xs">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Judul Surat Resmi:</label>
              {isEditing ? (
                <input
                  type="text"
                  value={editedTitle}
                  onChange={e => setEditedTitle(e.target.value)}
                  className="w-full p-2 border border-slate-200 rounded-lg text-xs"
                />
              ) : (
                <div className="p-2 bg-slate-50 rounded-lg font-medium text-slate-800">{selectedTemplate.name}</div>
              )}
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Format Penomoran Surat Otomatis:</label>
              {isEditing ? (
                <input
                  type="text"
                  value={editedPattern}
                  onChange={e => setEditedPattern(e.target.value)}
                  className="w-full p-2 font-mono border border-slate-200 rounded-lg text-xs"
                />
              ) : (
                <div className="p-2 bg-slate-50 rounded-lg font-mono text-slate-800">{selectedTemplate.numberPattern}</div>
              )}
              <p className="text-[10px] text-slate-400 mt-0.5">Contoh hasil: 421.3/084/SMKN46-JKT/X/2026</p>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Naskah Tubuh Surat:</label>
              {isEditing ? (
                <textarea
                  rows={10}
                  value={editedBody}
                  onChange={e => setEditedBody(e.target.value)}
                  className="w-full p-3 font-mono text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              ) : (
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg whitespace-pre-line leading-relaxed text-slate-800">
                  {selectedTemplate.bodyTemplate}
                </div>
              )}
            </div>

            <div className="p-3 bg-blue-50/60 rounded-lg border border-blue-100 flex items-center justify-between text-xs">
              <div>
                <span className="font-bold text-slate-800">Pejabat Pengesah Resmi:</span>
                <div className="text-slate-600">{schoolSettings.principalName} · NIP. {schoolSettings.principalNip}</div>
              </div>
              <span className="text-[11px] font-bold text-slate-800 bg-white px-2 py-1 rounded border border-slate-300">
                Tanda Tangan Manual & Cap Basah Sekolah
              </span>
            </div>

          </div>
        </div>

      </div>

    </div>
  );
};
