import React, { useState } from 'react';
import { 
  Mail, 
  Send, 
  FileText, 
  Plus, 
  ArrowRight, 
  CheckCircle2, 
  Clock, 
  User, 
  Building2, 
  Calendar,
  AlertCircle,
  QrCode,
  ShieldCheck,
  BookOpenCheck,
  MessageCircle,
  Printer,
  Phone,
  Search
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { IncomingLetter, OutgoingLetter, Disposition, ExpeditionLog } from '../../types';
import { OutgoingLetterQrModal } from './OutgoingLetterQrModal';
import { WhatsAppNotificationModal } from '../common/WhatsAppNotificationModal';
import { HandoverReceiptModal } from '../common/HandoverReceiptModal';

export const PersuratanView: React.FC = () => {
  const { 
    incomingLetters, 
    outgoingLetters, 
    dispositions, 
    expeditions,
    addIncomingLetter, 
    addOutgoingLetter,
    addDisposition, 
    updateDispositionStatus,
    addExpedition,
    currentRole,
    schoolSettings,
    openVerificationWithToken
  } = useApp();

  const [activeSubTab, setActiveSubTab] = useState<'masuk' | 'disposisi' | 'keluar' | 'ekspedisi'>('masuk');
  const [showAddIncomingModal, setShowAddIncomingModal] = useState(false);
  const [showAddDispositionModal, setShowAddDispositionModal] = useState(false);
  const [showAddOutgoingModal, setShowAddOutgoingModal] = useState(false);
  const [showAddExpeditionModal, setShowAddExpeditionModal] = useState(false);
  const [selectedIncomingForDisp, setSelectedIncomingForDisp] = useState<IncomingLetter | null>(null);
  const [selectedOutgoingForQr, setSelectedOutgoingForQr] = useState<OutgoingLetter | null>(null);
  const [selectedExpeditionForWa, setSelectedExpeditionForWa] = useState<ExpeditionLog | null>(null);
  const [selectedExpeditionForReceipt, setSelectedExpeditionForReceipt] = useState<ExpeditionLog | null>(null);
  const [expeditionSearch, setExpeditionSearch] = useState('');

  // New Expedition Form State
  const [expReceiptNumber, setExpReceiptNumber] = useState('');
  const [expLetterNumber, setExpLetterNumber] = useState('');
  const [expDocTitle, setExpDocTitle] = useState('');
  const [expRecipientName, setExpRecipientName] = useState('');
  const [expRecipientType, setExpRecipientType] = useState<ExpeditionLog['recipientType']>('SISWA');
  const [expReceivedBy, setExpReceivedBy] = useState('');
  const [expOfficerName, setExpOfficerName] = useState('Siti Rahmawati, S.AP (Petugas TU)');
  const [expPhone, setExpPhone] = useState('0812-9876-5432');
  const [expNotes, setExpNotes] = useState('Naskah fisik telah diserahkan di loket TU');

  // New Incoming Form State
  const [originAgency, setOriginAgency] = useState('');
  const [refNumber, setRefNumber] = useState('');
  const [subject, setSubject] = useState('');
  const [letterDate, setLetterDate] = useState(new Date().toISOString().substring(0, 10));
  const [category, setCategory] = useState('Kedinasan');

  // New Outgoing Form State
  const [outLetterNumber, setOutLetterNumber] = useState('');
  const [outRecipient, setOutRecipient] = useState('');
  const [outSubject, setOutSubject] = useState('');
  const [outSendDate, setOutSendDate] = useState(new Date().toISOString().substring(0, 10));
  const [outCategory, setOutCategory] = useState('Kedinasan');
  const [outSignedBy, setOutSignedBy] = useState('Drs. H. Bambang Sudarsono, M.Pd');

  // New Disposition Form State
  const [instructions, setInstructions] = useState('');
  const [targetOfficer, setTargetOfficer] = useState('Siti Rahmawati, S.AP (Petugas TU)');
  const [targetRole, setTargetRole] = useState<'PETUGAS_TU' | 'GURU'>('PETUGAS_TU');
  const [deadline, setDeadline] = useState(new Date(Date.now() + 3 * 86400000).toISOString().substring(0, 10));

  const handleCreateIncoming = (e: React.FormEvent) => {
    e.preventDefault();
    if (!originAgency || !refNumber || !subject) return;

    addIncomingLetter({
      referenceNumber: refNumber,
      originAgency,
      subject,
      receivedDate: new Date().toISOString().substring(0, 10),
      letterDate,
      category,
      fileAttachmentName: `Surat_${refNumber.replace(/[/\\?%*:|"<>]/g, '_')}.pdf`,
      status: 'BELUM_DISPOSISI',
    });

    setShowAddIncomingModal(false);
    setOriginAgency('');
    setRefNumber('');
    setSubject('');
  };

  const handleCreateDisposition = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedIncomingForDisp || !instructions) return;

    addDisposition({
      incomingLetterId: selectedIncomingForDisp.id,
      incomingLetterSubject: selectedIncomingForDisp.subject,
      incomingLetterOrigin: selectedIncomingForDisp.originAgency,
      principalInstructions: instructions,
      targetRole,
      targetOfficerName: targetOfficer,
      deadlineDate: deadline,
    });

    setShowAddDispositionModal(false);
    setSelectedIncomingForDisp(null);
    setInstructions('');
    setActiveSubTab('disposisi');
  };

  const handleCreateOutgoing = (e: React.FormEvent) => {
    e.preventDefault();
    if (!outRecipient || !outSubject) return;

    const newOut = addOutgoingLetter({
      letterNumber: outLetterNumber,
      recipient: outRecipient,
      subject: outSubject,
      sendDate: outSendDate,
      category: outCategory,
      signedBy: outSignedBy
    });

    setShowAddOutgoingModal(false);
    setOutRecipient('');
    setOutSubject('');
    setSelectedOutgoingForQr(newOut);
  };

  const handleCreateExpedition = (e: React.FormEvent) => {
    e.preventDefault();
    if (!expLetterNumber || !expRecipientName || !expDocTitle) return;

    const newExp = addExpedition({
      letterNumber: expLetterNumber,
      documentTitle: expDocTitle,
      recipientName: expRecipientName,
      recipientType: expRecipientType,
      handoverDate: new Date().toISOString().replace('T', ' ').substring(0, 16),
      receivedBy: expReceivedBy || expRecipientName,
      officerName: expOfficerName,
      notes: expNotes,
      phone: expPhone,
      status: 'DISERAHKAN',
      verificationToken: `VRF-EXP-${Math.random().toString(36).substring(2, 6).toUpperCase()}-2026`,
    });

    setShowAddExpeditionModal(false);
    setExpLetterNumber('');
    setExpDocTitle('');
    setExpRecipientName('');
    setExpReceivedBy('');
    setSelectedExpeditionForReceipt(newExp);
  };

  return (
    <div className="space-y-6">
      
      {/* Top Header & Sub-tab switcher */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">Manajemen Persuratan & Disposisi</h1>
          <p className="text-xs text-slate-500 mt-1">
            Tata kelola surat masuk instansi, lembar disposisi pimpinan, buku agenda surat keluar, dan buku ekspedisi penyerahan naskah {schoolSettings.name}.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {activeSubTab === 'masuk' && (
            <button
              onClick={() => setShowAddIncomingModal(true)}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs transition-colors shadow-xs"
            >
              <Plus className="w-4 h-4" />
              <span>Catat Surat Masuk</span>
            </button>
          )}

          {activeSubTab === 'keluar' && (
            <button
              onClick={() => {
                const dateObj = new Date();
                const monthsRoman = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
                const seq = (outgoingLetters.length + 43).toString().padStart(3, '0');
                setOutLetterNumber(`005/${seq}/SMKN46-JKT/${monthsRoman[dateObj.getMonth()]}/${dateObj.getFullYear()}`);
                setShowAddOutgoingModal(true);
              }}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs transition-colors shadow-xs cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Catat Surat Keluar Baru</span>
            </button>
          )}

          {activeSubTab === 'ekspedisi' && (
            <button
              onClick={() => {
                const dateObj = new Date();
                const seq = (expeditions.length + 20).toString().padStart(3, '0');
                setExpReceiptNumber(`EXP-${dateObj.getFullYear()}/${(dateObj.getMonth() + 1).toString().padStart(2, '0')}/${seq}`);
                setShowAddExpeditionModal(true);
              }}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs transition-colors shadow-xs cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Catat Penyerahan Naskah</span>
            </button>
          )}
        </div>
      </div>

      {/* Sub Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 overflow-x-auto">
        <button
          onClick={() => setActiveSubTab('masuk')}
          className={`pb-3 text-xs font-bold transition-colors border-b-2 flex items-center gap-1.5 whitespace-nowrap ${
            activeSubTab === 'masuk'
              ? 'border-blue-600 text-blue-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Mail className="w-4 h-4" />
          <span>Surat Masuk ({incomingLetters.length})</span>
        </button>

        <button
          onClick={() => setActiveSubTab('disposisi')}
          className={`pb-3 text-xs font-bold transition-colors border-b-2 flex items-center gap-1.5 whitespace-nowrap ${
            activeSubTab === 'disposisi'
              ? 'border-blue-600 text-blue-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>Lembar Disposisi ({dispositions.length})</span>
        </button>

        <button
          onClick={() => setActiveSubTab('keluar')}
          className={`pb-3 text-xs font-bold transition-colors border-b-2 flex items-center gap-1.5 whitespace-nowrap ${
            activeSubTab === 'keluar'
              ? 'border-blue-600 text-blue-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Send className="w-4 h-4" />
          <span>Surat Keluar ({outgoingLetters.length})</span>
        </button>

        <button
          onClick={() => setActiveSubTab('ekspedisi')}
          className={`pb-3 text-xs font-bold transition-colors border-b-2 flex items-center gap-1.5 whitespace-nowrap ${
            activeSubTab === 'ekspedisi'
              ? 'border-emerald-600 text-emerald-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <BookOpenCheck className="w-4 h-4 text-emerald-600" />
          <span>Buku Ekspedisi & Tanda Terima ({expeditions.length})</span>
        </button>
      </div>

      {/* 1. SURAT MASUK TABLE */}
      {activeSubTab === 'masuk' && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase text-[10px] tracking-wider">
              <tr>
                <th className="py-3 px-4">No. Agenda</th>
                <th className="py-3 px-4">Asal Instansi & No. Surat</th>
                <th className="py-3 px-4">Perihal Surat</th>
                <th className="py-3 px-4">Tgl Terima</th>
                <th className="py-3 px-4">Status Disposisi</th>
                <th className="py-3 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {incomingLetters.map(letter => (
                <tr key={letter.id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-3.5 px-4 font-mono font-bold text-blue-600 whitespace-nowrap">
                    {letter.agendaNumber}
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="font-semibold text-slate-900">{letter.originAgency}</div>
                    <div className="text-[11px] text-slate-500 font-mono">{letter.referenceNumber}</div>
                  </td>
                  <td className="py-3.5 px-4 max-w-sm">
                    <div className="line-clamp-2">{letter.subject}</div>
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap text-slate-500">
                    {letter.receivedDate}
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded ${
                      letter.status === 'SUDAH_DISPOSISI' ? 'bg-purple-100 text-purple-800' : 'bg-amber-100 text-amber-800'
                    }`}>
                      {letter.status.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right whitespace-nowrap">
                    {(currentRole === 'KEPALA_SEKOLAH' || currentRole === 'ADMIN') && letter.status === 'BELUM_DISPOSISI' && (
                      <button
                        onClick={() => {
                          setSelectedIncomingForDisp(letter);
                          setShowAddDispositionModal(true);
                        }}
                        className="px-2.5 py-1 rounded bg-purple-600 hover:bg-purple-700 text-white font-semibold text-xs"
                      >
                        Beri Disposisi
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* 2. LEMBAR DISPOSISI */}
      {activeSubTab === 'disposisi' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {dispositions.map(disp => (
            <div key={disp.id} className="bg-white p-5 rounded-xl border border-purple-200/90 shadow-xs space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="text-purple-700 bg-purple-50 font-bold px-2 py-0.5 rounded border border-purple-200">
                  Lembar Disposisi Kepala Sekolah
                </span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                  disp.status === 'SELESAI' ? 'bg-emerald-100 text-emerald-800' :
                  disp.status === 'DIPROSES' ? 'bg-blue-100 text-blue-800' : 'bg-amber-100 text-amber-800'
                }`}>
                  {disp.status}
                </span>
              </div>

              <div>
                <div className="text-[11px] text-slate-500">Surat dari: {disp.incomingLetterOrigin}</div>
                <h3 className="text-xs font-bold text-slate-900 mt-0.5">{disp.incomingLetterSubject}</h3>
              </div>

              <div className="p-3 bg-purple-50/50 rounded-lg border border-purple-100 text-xs">
                <div className="font-bold text-purple-900 mb-1">Instruksi Pimpinan:</div>
                <p className="text-purple-950 italic">"{disp.principalInstructions}"</p>
              </div>

              <div className="text-[11px] text-slate-600 space-y-1">
                <div>Ditugaskan ke: <strong className="text-slate-800">{disp.targetOfficerName}</strong></div>
                <div>Batas Waktu Tindak Lanjut: <strong className="text-rose-700">{disp.deadlineDate}</strong></div>
                {disp.responseNotes && (
                  <div className="text-slate-500 italic">Catatan: {disp.responseNotes}</div>
                )}
              </div>

              {disp.status !== 'SELESAI' && (
                <div className="pt-2 border-t border-slate-100 flex justify-end gap-2">
                  <button
                    onClick={() => updateDispositionStatus(disp.id, 'SELESAI', 'Telah ditindaklanjuti dan diselesaikan oleh staf.')}
                    className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs rounded-lg"
                  >
                    Tandai Selesai
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* 3. SURAT KELUAR TABLE */}
      {activeSubTab === 'keluar' && (
        <div className="space-y-4">
          {/* Informational Banner about QR Code Utility */}
          <div className="bg-blue-50/80 border border-blue-200/90 rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs shadow-2xs">
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-xl bg-blue-600 text-white shadow-xs shrink-0 mt-0.5">
                <QrCode className="w-4 h-4" />
              </div>
              <div className="space-y-0.5">
                <div className="font-bold text-blue-950 flex items-center gap-2">
                  <span>Utilitas QR Code & Arsip Digital Surat Keluar Resmi</span>
                  <span className="text-[10px] bg-blue-200/80 text-blue-900 font-bold px-2 py-0.5 rounded">
                    {schoolSettings.name}
                  </span>
                </div>
                <p className="text-[11px] text-blue-800 leading-relaxed">
                  Setiap naskah surat keluar yang tercatat memiliki generator QR Code interaktif yang menanamkan tautan verifikasi langsung ke Arsip Digital sekolah. Klik tombol <strong>QR & Arsip</strong> untuk melihat QR, mengunduh PNG, menyalin link verifikasi, atau mencetak naskah PDF ber-QR.
                </p>
              </div>
            </div>
            <div className="shrink-0 flex items-center gap-2">
              <span className="text-[11px] font-mono font-bold text-blue-700 bg-white px-3 py-1.5 rounded-xl border border-blue-200 shadow-2xs">
                Format: 005/XXX/SMKN46-JKT/...
              </span>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase text-[10px] tracking-wider">
                <tr>
                  <th className="py-3 px-4">No. Agenda</th>
                  <th className="py-3 px-4">Nomor Surat Resmi</th>
                  <th className="py-3 px-4">Penerima & Perihal</th>
                  <th className="py-3 px-4">Tgl Kirim</th>
                  <th className="py-3 px-4">Penandatangan</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-center">QR Code & Arsip</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {outgoingLetters.map(letter => (
                  <tr key={letter.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-blue-600 whitespace-nowrap">
                      {letter.agendaNumber}
                    </td>
                    <td className="py-3.5 px-4 font-mono font-semibold text-slate-900 whitespace-nowrap">
                      {letter.letterNumber}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-900">{letter.recipient}</div>
                      <div className="text-[11px] text-slate-500">{letter.subject}</div>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap text-slate-500">
                      {letter.sendDate}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap text-slate-700">
                      {letter.signedBy}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                        {letter.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-center whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => setSelectedOutgoingForQr(letter)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-600 hover:text-white text-blue-700 border border-blue-200 font-bold text-[11px] shadow-2xs transition-all cursor-pointer group"
                        title="Generate dan Pratinjau QR Code Verifikasi Arsip"
                      >
                        <QrCode className="w-3.5 h-3.5 text-blue-600 group-hover:text-white transition-colors" />
                        <span>QR & Arsip</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 4. BUKU EKSPEDISI & TANDA TERIMA TABLE */}
      {activeSubTab === 'ekspedisi' && (
        <div className="space-y-4">
          {/* Informative Banner */}
          <div className="bg-emerald-50/80 border border-emerald-200/90 rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs shadow-2xs">
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-xl bg-emerald-600 text-white shadow-xs shrink-0 mt-0.5">
                <BookOpenCheck className="w-4 h-4" />
              </div>
              <div className="space-y-0.5">
                <div className="font-bold text-emerald-950 flex items-center gap-2">
                  <span>Buku Ekspedisi & Tanda Terima Dokumen Fisik / Digital</span>
                  <span className="text-[10px] bg-emerald-200/80 text-emerald-900 font-bold px-2 py-0.5 rounded">
                    Resmi TU {schoolSettings.name}
                  </span>
                </div>
                <p className="text-[11px] text-emerald-800 leading-relaxed">
                  Buku kendali serah terima naskah dinas resmi, ijazah, surat keterangan, dan surat keluar. Dilengkapi tombol <strong>Notifikasi WhatsApp 1-Klik</strong> untuk mengabari pemohon serta <strong>Cetak Resi Tanda Terima</strong> untuk arsip loket.
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-2 self-start md:self-auto w-full md:w-auto">
              <div className="relative flex-1 md:w-56">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Cari no. resi, penerima, surat..."
                  value={expeditionSearch}
                  onChange={e => setExpeditionSearch(e.target.value)}
                  className="w-full pl-8 pr-3 py-1.5 bg-white border border-emerald-200 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>
            </div>
          </div>

          {/* Expeditions Table */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase text-[10px] tracking-wider">
                <tr>
                  <th className="py-3 px-4">No. Resi Ekspedisi</th>
                  <th className="py-3 px-4">Dokumen & No. Surat</th>
                  <th className="py-3 px-4">Penerima & Kategori</th>
                  <th className="py-3 px-4">Waktu Penyerahan</th>
                  <th className="py-3 px-4">Yang Menerima Fisik</th>
                  <th className="py-3 px-4">Petugas TU</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-center">Aksi Pelayanan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {expeditions
                  .filter(exp => 
                    exp.receiptNumber.toLowerCase().includes(expeditionSearch.toLowerCase()) ||
                    exp.letterNumber.toLowerCase().includes(expeditionSearch.toLowerCase()) ||
                    exp.recipientName.toLowerCase().includes(expeditionSearch.toLowerCase()) ||
                    exp.documentTitle.toLowerCase().includes(expeditionSearch.toLowerCase())
                  )
                  .map(exp => (
                    <tr key={exp.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3.5 px-4 font-mono font-bold text-emerald-700 whitespace-nowrap">
                        {exp.receiptNumber}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-slate-900">{exp.documentTitle}</div>
                        <div className="text-[11px] font-mono text-slate-500">{exp.letterNumber}</div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-medium text-slate-800">{exp.recipientName}</div>
                        <span className="text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded font-mono">
                          {exp.recipientType}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap text-slate-500 font-mono text-[11px]">
                        {exp.handoverDate}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-slate-800">{exp.receivedBy}</div>
                        {exp.phone && <div className="text-[10px] text-slate-400 font-mono">{exp.phone}</div>}
                      </td>
                      <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap">
                        {exp.officerName}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 border border-emerald-200">
                          {exp.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-center whitespace-nowrap">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setSelectedExpeditionForWa(exp)}
                            className="p-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-600 hover:text-white text-emerald-700 border border-emerald-200 font-semibold text-[11px] transition-colors"
                            title="Kirim Pesan Konfirmasi via WhatsApp"
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setSelectedExpeditionForReceipt(exp)}
                            className="p-1.5 rounded-lg bg-blue-50 hover:bg-blue-600 hover:text-white text-blue-700 border border-blue-200 font-semibold text-[11px] transition-colors"
                            title="Cetak Resi Tanda Terima Naskah"
                          >
                            <Printer className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MODAL TAMBAH SURAT MASUK */}
      {showAddIncomingModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 border border-slate-200 shadow-xl">
            <h3 className="text-sm font-bold text-slate-900">Pencatatan Surat Masuk Baru</h3>
            <form onSubmit={handleCreateIncoming} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Asal Lembaga / Instansi Pengirim:</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Dinas Pendidikan DKI Jakarta"
                  value={originAgency}
                  onChange={e => setOriginAgency(e.target.value)}
                  className="w-full p-2 border border-slate-200 rounded-lg text-xs"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Nomor Surat Asal:</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: 120/Disdik/X/2026"
                  value={refNumber}
                  onChange={e => setRefNumber(e.target.value)}
                  className="w-full p-2 border border-slate-200 rounded-lg text-xs"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Perihal / Pokok Surat:</label>
                <textarea
                  required
                  rows={2}
                  placeholder="Isi ringkas perihal..."
                  value={subject}
                  onChange={e => setSubject(e.target.value)}
                  className="w-full p-2 border border-slate-200 rounded-lg text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Tanggal Surat:</label>
                  <input
                    type="date"
                    value={letterDate}
                    onChange={e => setLetterDate(e.target.value)}
                    className="w-full p-2 border border-slate-200 rounded-lg text-xs"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Kategori:</label>
                  <select
                    value={category}
                    onChange={e => setCategory(e.target.value)}
                    className="w-full p-2 border border-slate-200 rounded-lg text-xs bg-white"
                  >
                    <option value="Kedinasan">Kedinasan</option>
                    <option value="Undangan">Undangan Lomba/Event</option>
                    <option value="Kerjasama">Kerjasama Industri</option>
                  </select>
                </div>
              </div>

              <div className="pt-3 flex justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddIncomingModal(false)}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 text-slate-600 font-semibold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg bg-blue-600 text-white font-semibold"
                >
                  Simpan Surat Masuk
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL BUAT DISPOSISI KEPSEK */}
      {showAddDispositionModal && selectedIncomingForDisp && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 border border-slate-200 shadow-xl">
            <h3 className="text-sm font-bold text-slate-900">Buat Lembar Disposisi Kepala Sekolah</h3>
            <div className="p-3 bg-slate-50 rounded-lg text-xs text-slate-600">
              <div className="font-semibold text-slate-800">{selectedIncomingForDisp.originAgency}</div>
              <div>Perihal: "{selectedIncomingForDisp.subject}"</div>
            </div>

            <form onSubmit={handleCreateDisposition} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Instruksi Pimpinan:</label>
                <textarea
                  rows={3}
                  required
                  placeholder="Contoh: Harap segera tindak lanjuti pendataan lab komputer dan buat laporan sebelum Jumat..."
                  value={instructions}
                  onChange={e => setInstructions(e.target.value)}
                  className="w-full p-2 border border-slate-200 rounded-lg text-xs"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Petugas / Role Tujuan:</label>
                <select
                  value={targetOfficer}
                  onChange={e => {
                    setTargetOfficer(e.target.value);
                    setTargetRole(e.target.value.includes('TU') ? 'PETUGAS_TU' : 'GURU');
                  }}
                  className="w-full p-2 border border-slate-200 rounded-lg text-xs bg-white"
                >
                  <option value="Siti Rahmawati, S.AP (Petugas TU)">Siti Rahmawati, S.AP (Petugas TU)</option>
                  <option value="Budi Prasetyo, S.Pd (Wali Kelas / Guru)">Budi Prasetyo, S.Pd (Wali Kelas / Guru)</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Tenggat Waktu Tindak Lanjut:</label>
                <input
                  type="date"
                  value={deadline}
                  onChange={e => setDeadline(e.target.value)}
                  className="w-full p-2 border border-slate-200 rounded-lg text-xs"
                />
              </div>

              <div className="pt-3 flex justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddDispositionModal(false)}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 text-slate-600 font-semibold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg bg-purple-600 text-white font-semibold"
                >
                  Kirim Disposisi Resmi
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL BUAT SURAT KELUAR BARU */}
      {showAddOutgoingModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 border border-slate-200 shadow-xl my-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Pencatatan Surat Keluar Resmi Baru</h3>
                <p className="text-[11px] text-slate-500">Buku Agenda & Penerbitan Dokumen - {schoolSettings.name}</p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddOutgoingModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg"
              >
                <AlertCircle className="w-4 h-4 hidden" />
                <span className="text-lg font-bold leading-none">&times;</span>
              </button>
            </div>

            <form onSubmit={handleCreateOutgoing} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Nomor Surat Keluar Resmi ({schoolSettings.name}):
                </label>
                <input
                  type="text"
                  required
                  value={outLetterNumber}
                  onChange={e => setOutLetterNumber(e.target.value)}
                  className="w-full p-2.5 font-mono font-bold bg-slate-50 border border-slate-300 rounded-xl text-xs text-blue-900"
                  placeholder="Contoh: 005/086/SMKN46-JKT/X/2026"
                />
                <span className="text-[10px] text-slate-400 mt-1 block">
                  Format otomatis berbasis kode klasifikasi SMKN 46 JAKARTA
                </span>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Penerima / Instansi Tujuan:</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Balai Pengembangan Talenta Indonesia (BPTI) / Orang Tua Siswa"
                  value={outRecipient}
                  onChange={e => setOutRecipient(e.target.value)}
                  className="w-full p-2.5 border border-slate-200 rounded-xl text-xs"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Perihal / Pokok Surat:</label>
                <textarea
                  required
                  rows={2}
                  placeholder="Contoh: Surat Rekomendasi Partisipasi Lomba Kompetensi Siswa (LKS) Tingkat Nasional"
                  value={outSubject}
                  onChange={e => setOutSubject(e.target.value)}
                  className="w-full p-2.5 border border-slate-200 rounded-xl text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Tanggal Surat:</label>
                  <input
                    type="date"
                    value={outSendDate}
                    onChange={e => setOutSendDate(e.target.value)}
                    className="w-full p-2 border border-slate-200 rounded-xl text-xs"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Kategori:</label>
                  <select
                    value={outCategory}
                    onChange={e => setOutCategory(e.target.value)}
                    className="w-full p-2 border border-slate-200 rounded-xl text-xs bg-white"
                  >
                    <option value="Kedinasan">Kedinasan</option>
                    <option value="Undangan">Undangan Resmi</option>
                    <option value="Kerjasama Industri">Kerjasama PKL / Industri</option>
                    <option value="Kesiswaan">Kesiswaan</option>
                    <option value="Pemberitahuan">Pemberitahuan</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Penandatangan Resmi:</label>
                <input
                  type="text"
                  value={outSignedBy}
                  onChange={e => setOutSignedBy(e.target.value)}
                  className="w-full p-2 border border-slate-200 rounded-xl text-xs font-medium"
                />
              </div>

              <div className="p-3 bg-blue-50/70 rounded-xl border border-blue-200 text-[11px] text-blue-900 flex items-start gap-2">
                <QrCode className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                <span>
                  Sistem akan secara otomatis menerbitkan Token Verifikasi & QR Code unik bertaut langsung ke Arsip Digital sekolah saat disimpan.
                </span>
              </div>

              <div className="pt-3 flex justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddOutgoingModal(false)}
                  className="px-3.5 py-2 rounded-xl border border-slate-200 text-slate-600 font-semibold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold flex items-center gap-1.5 shadow-xs transition-colors"
                >
                  <QrCode className="w-3.5 h-3.5" />
                  <span>Simpan & Buat QR Code</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL UTILITAS QR CODE SURAT KELUAR */}
      {selectedOutgoingForQr && (
        <OutgoingLetterQrModal
          letter={selectedOutgoingForQr}
          schoolSettings={schoolSettings}
          onClose={() => setSelectedOutgoingForQr(null)}
          onOpenVerification={(token) => {
            setSelectedOutgoingForQr(null);
            openVerificationWithToken(token);
          }}
        />
      )}

      {/* MODAL CATAT EKSPEDISI / PENYERAHAN BARU */}
      {showAddExpeditionModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 border border-slate-200 shadow-xl my-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Catat Penyerahan Naskah Baru</h3>
                <p className="text-[11px] text-slate-500">Buku Ekspedisi & Tanda Terima - {schoolSettings.name}</p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddExpeditionModal(false)}
                className="text-slate-400 hover:text-slate-600 text-lg font-bold leading-none p-1"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleCreateExpedition} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Nomor Resi Ekspedisi:
                </label>
                <input
                  type="text"
                  readOnly
                  value={expReceiptNumber}
                  className="w-full p-2.5 font-mono font-bold bg-slate-100 border border-slate-300 rounded-xl text-xs text-emerald-800"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Nomor Surat Resmi:</label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: 421.3/084/SMKN46-JKT/X/2026"
                    value={expLetterNumber}
                    onChange={e => setExpLetterNumber(e.target.value)}
                    className="w-full p-2.5 font-mono border border-slate-200 rounded-xl text-xs"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Kategori Pemohon:</label>
                  <select
                    value={expRecipientType}
                    onChange={e => setExpRecipientType(e.target.value as any)}
                    className="w-full p-2.5 border border-slate-200 rounded-xl text-xs bg-white"
                  >
                    <option value="SISWA">Siswa Aktif</option>
                    <option value="ALUMNI">Alumni</option>
                    <option value="ORANG_TUA">Orang Tua / Wali</option>
                    <option value="GURU">Guru / Tendik</option>
                    <option value="INSTANSI_LUAR">Instansi / Pihak Luar</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Perihal / Judul Naskah Dokumen:</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Surat Keterangan Siswa Aktif Bersekolah"
                  value={expDocTitle}
                  onChange={e => setExpDocTitle(e.target.value)}
                  className="w-full p-2.5 border border-slate-200 rounded-xl text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Nama Pemohon Asal:</label>
                  <input
                    type="text"
                    required
                    placeholder="Nama siswa/pemohon"
                    value={expRecipientName}
                    onChange={e => setExpRecipientName(e.target.value)}
                    className="w-full p-2.5 border border-slate-200 rounded-xl text-xs"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Yang Menerima Fisik:</label>
                  <input
                    type="text"
                    placeholder="Siswa Ybs / Orang Tua / Kurir"
                    value={expReceivedBy}
                    onChange={e => setExpReceivedBy(e.target.value)}
                    className="w-full p-2.5 border border-slate-200 rounded-xl text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">No. WhatsApp Pemohon:</label>
                  <input
                    type="text"
                    placeholder="0812-xxxx-xxxx"
                    value={expPhone}
                    onChange={e => setExpPhone(e.target.value)}
                    className="w-full p-2.5 border border-slate-200 rounded-xl text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Petugas Pelayanan TU:</label>
                  <input
                    type="text"
                    value={expOfficerName}
                    onChange={e => setExpOfficerName(e.target.value)}
                    className="w-full p-2.5 border border-slate-200 rounded-xl text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Catatan Serah Terima:</label>
                <input
                  type="text"
                  placeholder="Contoh: Diambil di loket TU dengan menunjukkan KTS"
                  value={expNotes}
                  onChange={e => setExpNotes(e.target.value)}
                  className="w-full p-2.5 border border-slate-200 rounded-xl text-xs"
                />
              </div>

              <div className="pt-3 flex justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddExpeditionModal(false)}
                  className="px-3.5 py-2 rounded-xl border border-slate-200 text-slate-600 font-semibold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold flex items-center gap-1.5 shadow-xs transition-colors"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Simpan & Buka Tanda Terima</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL NOTIFIKASI WHATSAPP */}
      {selectedExpeditionForWa && (
        <WhatsAppNotificationModal
          recipientName={selectedExpeditionForWa.recipientName}
          letterNumber={selectedExpeditionForWa.letterNumber}
          documentTitle={selectedExpeditionForWa.documentTitle}
          verificationToken={selectedExpeditionForWa.verificationToken}
          initialPhone={selectedExpeditionForWa.phone}
          onClose={() => setSelectedExpeditionForWa(null)}
        />
      )}

      {/* MODAL CETAK RESI TANDA TERIMA */}
      {selectedExpeditionForReceipt && (
        <HandoverReceiptModal
          receiptNumber={selectedExpeditionForReceipt.receiptNumber}
          letterNumber={selectedExpeditionForReceipt.letterNumber}
          documentTitle={selectedExpeditionForReceipt.documentTitle}
          recipientName={selectedExpeditionForReceipt.recipientName}
          handoverDate={selectedExpeditionForReceipt.handoverDate}
          receivedBy={selectedExpeditionForReceipt.receivedBy}
          officerName={selectedExpeditionForReceipt.officerName}
          verificationToken={selectedExpeditionForReceipt.verificationToken}
          notes={selectedExpeditionForReceipt.notes}
          onClose={() => setSelectedExpeditionForReceipt(null)}
        />
      )}

    </div>
  );
};
