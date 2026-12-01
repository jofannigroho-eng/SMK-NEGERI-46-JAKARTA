import React, { useState, useEffect } from 'react';
import { 
  Check, 
  ArrowRight, 
  ArrowLeft, 
  Upload, 
  FileText, 
  CheckCircle2, 
  Trash2,
  Eye,
  Info,
  Clock
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ServiceCatalogItem, Attachment } from '../../types';
import { DocumentViewerModal } from '../common/DocumentViewerModal';
import { RealtimePickupEstimator } from '../common/RealtimePickupEstimator';

interface ServiceRequestWizardProps {
  initialServiceId?: string;
}

export const ServiceRequestWizard: React.FC<ServiceRequestWizardProps> = ({ initialServiceId }) => {
  const { 
    serviceCatalog, 
    serviceRequests,
    currentUser, 
    currentRole, 
    createServiceRequest, 
    setActiveNavTab, 
    setSelectedRequestId 
  } = useApp();

  // 1. STRICTLY FILTER SERVICES MATCHING USER ROLE
  const eligibleServices = serviceCatalog.filter(service => {
    if (currentRole === 'SISWA') {
      return service.targetAudience.includes('SISWA') || service.category === 'SISWA_AKTIF';
    }
    if (currentRole === 'ALUMNI') {
      return service.targetAudience.includes('ALUMNI') || service.category === 'ALUMNI';
    }
    if (currentRole === 'GURU') {
      return service.targetAudience.includes('GURU') || service.category === 'GURU_STAF';
    }
    return true; // Admin/TU can test all
  });

  const [currentStep, setCurrentStep] = useState<number>(1);
  const [selectedServiceId, setSelectedServiceId] = useState<string>(() => {
    if (initialServiceId && eligibleServices.some(s => s.id === initialServiceId)) {
      return initialServiceId;
    }
    return eligibleServices[0]?.id || '';
  });

  useEffect(() => {
    if (initialServiceId && eligibleServices.some(s => s.id === initialServiceId)) {
      setSelectedServiceId(initialServiceId);
    } else if (!eligibleServices.some(s => s.id === selectedServiceId) && eligibleServices.length > 0) {
      setSelectedServiceId(eligibleServices[0].id);
    }
  }, [initialServiceId, currentRole]);

  const [formValues, setFormValues] = useState<Record<string, string>>({});
  const [uploadedFiles, setUploadedFiles] = useState<{
    name: string;
    sizeBytes: number;
    mimeType: string;
    requirementName?: string;
  }[]>([]);
  
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [createdTicketNumber, setCreatedTicketNumber] = useState<string | null>(null);
  const [createdRequestId, setCreatedRequestId] = useState<string | null>(null);

  // Document preview state
  const [previewAttachment, setPreviewAttachment] = useState<Attachment | null>(null);

  const selectedService = eligibleServices.find(s => s.id === selectedServiceId) || eligibleServices[0];

  const handleFieldChange = (name: string, value: string) => {
    setFormValues(prev => ({ ...prev, [name]: value }));
  };

  const handleFileUpload = (reqName: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const newFile = {
      name: file.name,
      sizeBytes: file.size,
      mimeType: file.type || 'application/pdf',
      requirementName: reqName,
    };

    setUploadedFiles(prev => [
      ...prev.filter(f => f.requirementName !== reqName),
      newFile,
    ]);
  };

  const removeFile = (reqName: string) => {
    setUploadedFiles(prev => prev.filter(f => f.requirementName !== reqName));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedService) return;
    setIsSubmitting(true);

    try {
      const newRequest = createServiceRequest({
        serviceId: selectedService.id,
        formValues,
        attachments: uploadedFiles,
      });

      setCreatedTicketNumber(newRequest.ticketNumber);
      setCreatedRequestId(newRequest.id);
      setCurrentStep(4);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const isFormValid = () => {
    if (!selectedService) return false;
    for (const field of selectedService.formFields) {
      if (field.required && !formValues[field.name]?.trim()) {
        return false;
      }
    }
    return true;
  };

  const areMandatoryDocsUploaded = () => {
    if (!selectedService) return false;
    const mandatoryReqs = selectedService.requirements.filter(r => r.mandatory);
    for (const req of mandatoryReqs) {
      const exists = uploadedFiles.some(f => f.requirementName === req.name);
      if (!exists) return false;
    }
    return true;
  };

  if (!selectedService) {
    return (
      <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center space-y-3 max-w-lg mx-auto">
        <div className="text-slate-600 font-bold text-sm">Tidak Ada Layanan Tersedia untuk Peran Ini</div>
        <p className="text-xs text-slate-500">
          Peran Anda saat ini ({currentRole}) belum memiliki katalog surat yang dapat diajukan secara mandiri.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      
      {/* Step Indicator - Simplified */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-xs">
        <div className="flex items-center justify-between max-w-lg mx-auto">
          {[
            { step: 1, label: 'Pilih Surat' },
            { step: 2, label: 'Isi Formulir' },
            { step: 3, label: 'Upload Berkas' },
            { step: 4, label: 'Tiket Selesai' },
          ].map((s, idx) => (
            <React.Fragment key={s.step}>
              <div className="flex flex-col items-center">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs transition-colors ${
                    currentStep === s.step
                      ? 'bg-blue-600 text-white ring-4 ring-blue-100'
                      : currentStep > s.step
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-100 text-slate-400'
                  }`}
                >
                  {currentStep > s.step ? <Check className="w-4 h-4" /> : s.step}
                </div>
                <span className={`text-[11px] font-medium mt-1 ${
                  currentStep === s.step ? 'text-blue-700 font-bold' : 'text-slate-500'
                }`}>
                  {s.label}
                </span>
              </div>
              {idx < 3 && (
                <div className={`flex-1 h-0.5 mx-2 -mt-4 transition-colors ${
                  currentStep > idx + 1 ? 'bg-emerald-600' : 'bg-slate-200'
                }`} />
              )}
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* STEP 1: PILIH LAYANAN (Hanya layanan sesuai role) */}
      {currentStep === 1 && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-5">
          <div>
            <h2 className="text-base font-bold text-slate-900">Langkah 1: Pilih Jenis Surat yang Dibutuhkan</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Menampilkan layanan khusus untuk peran: <strong className="text-blue-700">{currentRole}</strong> ({currentUser.name})
            </p>
          </div>

          {/* List of services for this role */}
          <div className="space-y-2.5">
            {eligibleServices.map(service => (
              <div
                key={service.id}
                onClick={() => setSelectedServiceId(service.id)}
                className={`p-4 rounded-xl border cursor-pointer transition-all flex items-start justify-between gap-3 ${
                  selectedServiceId === service.id
                    ? 'border-blue-600 bg-blue-50/50 ring-1 ring-blue-600'
                    : 'border-slate-200 hover:border-slate-300 bg-white'
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-xs text-slate-900">{service.name}</span>
                    <span className="text-[10px] text-blue-700 bg-blue-100/70 font-mono px-2 py-0.5 rounded">
                      SLA {service.slaDays} Hari
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">{service.description}</p>
                  <div className="text-[11px] text-slate-500 pt-1">
                    Syarat: {service.requirements.map(r => r.name).join(', ')}
                  </div>
                </div>

                <div className="mt-1">
                  <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                    selectedServiceId === service.id ? 'border-blue-600 bg-blue-600' : 'border-slate-300'
                  }`}>
                    {selectedServiceId === service.id && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="pt-4 border-t border-slate-100 flex justify-end">
            <button
              onClick={() => setCurrentStep(2)}
              className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center gap-1.5 transition-colors shadow-xs"
            >
              <span>Lanjut Mengisi Data</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 2: DYNAMIC FORM */}
      {currentStep === 2 && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-5">
          <div className="pb-3 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">Langkah 2: Isi Data Permohonan</h2>
              <p className="text-xs text-blue-700 font-semibold mt-0.5">{selectedService.name}</p>
            </div>
            <span className="text-xs text-slate-500 font-mono bg-slate-100 px-2.5 py-1 rounded-lg">
              SLA {selectedService.slaDays} Hari
            </span>
          </div>

          <form className="space-y-4">
            {selectedService.formFields.map(field => (
              <div key={field.id} className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700">
                  {field.label} {field.required && <span className="text-red-500">*</span>}
                </label>

                {field.type === 'text' && (
                  <input
                    type="text"
                    placeholder={field.placeholder}
                    value={formValues[field.name] || ''}
                    onChange={(e) => handleFieldChange(field.name, e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 bg-slate-50 focus:bg-white transition-all"
                    required={field.required}
                  />
                )}

                {field.type === 'textarea' && (
                  <textarea
                    rows={3}
                    placeholder={field.placeholder}
                    value={formValues[field.name] || ''}
                    onChange={(e) => handleFieldChange(field.name, e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 bg-slate-50 focus:bg-white transition-all"
                    required={field.required}
                  />
                )}

                {field.type === 'select' && (
                  <select
                    value={formValues[field.name] || ''}
                    onChange={(e) => handleFieldChange(field.name, e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 bg-slate-50 focus:bg-white transition-all"
                    required={field.required}
                  >
                    <option value="">-- Pilih {field.label} --</option>
                    {field.options?.map(opt => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                )}

                {field.type === 'date' && (
                  <input
                    type="date"
                    value={formValues[field.name] || ''}
                    onChange={(e) => handleFieldChange(field.name, e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 bg-slate-50 focus:bg-white transition-all"
                    required={field.required}
                  />
                )}
              </div>
            ))}
          </form>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
            <button
              onClick={() => setCurrentStep(1)}
              className="px-4 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold text-xs flex items-center gap-1.5 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Kembali</span>
            </button>

            <button
              onClick={() => setCurrentStep(3)}
              disabled={!isFormValid()}
              className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold text-xs flex items-center gap-1.5 transition-colors shadow-xs"
            >
              <span>Lanjut ke Berkas Persyaratan</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 3: UPLOAD & PREVIEW PERSYARATAN */}
      {currentStep === 3 && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-5">
          <div className="pb-3 border-b border-slate-100">
            <h2 className="text-base font-bold text-slate-900">Langkah 3: Unggah Dokumen Persyaratan</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Pastikan dokumen dapat terbaca dengan jelas. Anda dapat melihat pratinjau dokumen yang diunggah.
            </p>
          </div>

          <div className="space-y-4">
            {selectedService.requirements.map(req => {
              const uploaded = uploadedFiles.find(f => f.requirementName === req.name);

              return (
                <div key={req.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-xs font-bold text-slate-800">
                        {req.name} {req.mandatory && <span className="text-red-500 font-bold">* (Wajib)</span>}
                      </div>
                      <p className="text-[11px] text-slate-500">{req.description}</p>
                    </div>

                    {uploaded ? (
                      <span className="text-emerald-700 bg-emerald-50 text-[10px] font-bold px-2 py-0.5 rounded border border-emerald-200 flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Terunggah
                      </span>
                    ) : (
                      <span className="text-slate-400 text-[10px]">Belum diunggah</span>
                    )}
                  </div>

                  {uploaded ? (
                    <div className="bg-white p-3 rounded-xl border border-slate-200 flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <FileText className="w-4 h-4 text-blue-600 shrink-0" />
                        <div className="min-w-0">
                          <span className="font-semibold text-slate-800 truncate block">{uploaded.name}</span>
                          <span className="text-slate-400 text-[10px]">({Math.round(uploaded.sizeBytes / 1024)} KB)</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {/* Requirement 4: Button to see and preview document */}
                        <button
                          type="button"
                          onClick={() => setPreviewAttachment({
                            id: 'preview-temp',
                            name: uploaded.name,
                            sizeBytes: uploaded.sizeBytes,
                            mimeType: uploaded.mimeType,
                            url: '#',
                            uploadTime: new Date().toISOString().substring(0, 19),
                            hash: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4',
                            requirementName: req.name,
                            verified: true,
                          })}
                          className="px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 font-semibold text-xs flex items-center gap-1 transition-colors"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Lihat Dokumen</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => removeFile(req.name)}
                          className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg"
                          title="Hapus berkas"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="relative border-2 border-dashed border-slate-300 hover:border-blue-400 rounded-xl p-4 text-center cursor-pointer bg-white transition-colors">
                      <input
                        type="file"
                        accept=".pdf,.jpg,.jpeg,.png"
                        onChange={(e) => handleFileUpload(req.name, e)}
                        className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                      />
                      <Upload className="w-5 h-5 text-slate-400 mx-auto mb-1" />
                      <div className="text-xs font-semibold text-blue-600">Klik untuk memilih berkas dari komputer/HP</div>
                      <div className="text-[10px] text-slate-400 mt-0.5">Format: PDF, JPG, PNG (Maks 5MB)</div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>


          <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
            <button
              onClick={() => setCurrentStep(2)}
              className="px-4 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold text-xs flex items-center gap-1.5 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Kembali</span>
            </button>

            <button
              onClick={handleSubmit}
              disabled={isSubmitting || !areMandatoryDocsUploaded()}
              className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold text-xs flex items-center gap-1.5 transition-colors shadow-sm"
            >
              {isSubmitting ? 'Mengirim...' : 'Kirim Permohonan Sekarang'}
              <Check className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 4: SELESAI */}
      {currentStep === 4 && (
        <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm text-center space-y-5">
          <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-9 h-9" />
          </div>

          <div className="space-y-1">
            <h2 className="text-lg font-bold text-slate-900">Permohonan Anda Berhasil Diajukan!</h2>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Permohonan telah masuk ke antrean Tata Usaha untuk diperiksa kelengkapannya.
            </p>
          </div>

          {/* Ticket Badge */}
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 max-w-sm mx-auto">
            <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Nomor Tiket Anda</div>
            <div className="font-mono text-xl font-extrabold text-blue-700 mt-1">
              {createdTicketNumber}
            </div>
            <p className="text-[10px] text-slate-400 mt-1">Gunakan nomor ini untuk memantau status surat Anda</p>
          </div>

          {/* Real-time Pickup Estimator */}
          {createdRequestId && (
            <div className="max-w-xl mx-auto text-left pt-1">
              {(() => {
                const req = serviceRequests.find(r => r.id === createdRequestId);
                if (!req) return null;
                return <RealtimePickupEstimator request={req} variant="detailed" />;
              })()}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              onClick={() => {
                if (createdRequestId) setSelectedRequestId(createdRequestId);
                setActiveNavTab('service-desk');
              }}
              className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs transition-colors shadow-xs flex items-center gap-1.5"
            >
              <span>Lihat Status Tiket Saya</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={() => {
                setCurrentStep(1);
                setFormValues({});
                setUploadedFiles([]);
              }}
              className="px-4 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold text-xs transition-colors"
            >
              Ajukan Surat Lain
            </button>
          </div>
        </div>
      )}

      {/* Document Viewer Modal */}
      {previewAttachment && (
        <DocumentViewerModal
          attachment={previewAttachment}
          applicantName={currentUser.name}
          onClose={() => setPreviewAttachment(null)}
        />
      )}

    </div>
  );
};
