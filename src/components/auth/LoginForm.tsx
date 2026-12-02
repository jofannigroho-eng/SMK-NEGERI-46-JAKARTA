import React, { useState } from 'react';
import { 
  User, 
  Lock, 
  Eye, 
  EyeOff, 
  CheckCircle2, 
  AlertCircle, 
  ArrowRight,
  UserPlus,
  LogIn,
  GraduationCap,
  Copy,
  Check,
  ExternalLink
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { SchoolLogo } from '../common/SchoolLogo';
import firebaseConfig from '../../../firebase-applet-config.json';

interface LoginFormProps {
  onSuccess?: () => void;
  defaultMode?: 'login' | 'register';
  inModal?: boolean;
}

export const LoginForm: React.FC<LoginFormProps> = ({ 
  onSuccess, 
  defaultMode = 'login',
  inModal = false
}) => {
  const { loginWithCredentials, loginWithGoogle, registerStudent, schoolSettings } = useApp();

  const [mode, setMode] = useState<'login' | 'register'>(defaultMode);

  // Login form state
  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  // Register form state
  const [regFullName, setRegFullName] = useState('');
  const [regUsernameOrNisn, setRegUsernameOrNisn] = useState('');
  const [regClassName, setRegClassName] = useState('X PPLG');
  const [regCustomClass, setRegCustomClass] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');
  const [showRegPassword, setShowRegPassword] = useState(false);

  // Status state
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [unauthorizedDomain, setUnauthorizedDomain] = useState<string | null>(null);
  const [copiedDomain, setCopiedDomain] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const resetStatus = () => {
    setErrorMessage(null);
    setUnauthorizedDomain(null);
    setCopiedDomain(false);
    setSuccessMessage(null);
  };

  const handleCopyDomain = async () => {
    if (!unauthorizedDomain) return;
    try {
      await navigator.clipboard.writeText(unauthorizedDomain);
      setCopiedDomain(true);
      setTimeout(() => setCopiedDomain(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleGoogleLogin = async () => {
    resetStatus();
    setIsLoading(true);
    const res = await loginWithGoogle();
    if (res.success && res.user) {
      setSuccessMessage(`Berhasil masuk via Google! Selamat datang, ${res.user.name}.`);
      setIsLoading(false);
      if (onSuccess) {
        setTimeout(() => onSuccess(), 350);
      }
    } else {
      setIsLoading(false);
      setUnauthorizedDomain(res.unauthorizedDomain || null);
      setErrorMessage(res.error || 'Gagal masuk menggunakan akun Google.');
    }
  };

  // Handle Login
  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    resetStatus();

    const cleanUser = loginIdentifier.trim();
    const cleanPass = loginPassword.trim();

    if (!cleanUser || !cleanPass) {
      setErrorMessage('Silakan isi username / NISN dan kata sandi Anda.');
      return;
    }

    setIsLoading(true);

    setTimeout(() => {
      const res = loginWithCredentials(cleanUser, cleanPass);
      if (res.success && res.user) {
        setSuccessMessage(`Berhasil masuk! Selamat datang, ${res.user.name}.`);
        setIsLoading(false);
        if (onSuccess) {
          setTimeout(() => onSuccess(), 350);
        }
      } else {
        setIsLoading(false);
        setErrorMessage(
          res.error || 'Username atau kata sandi tidak cocok. Silakan coba lagi.'
        );
      }
    }, 300);
  };

  // Handle Register (Daftar Akun)
  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    resetStatus();

    const cleanName = regFullName.trim();
    const cleanUser = regUsernameOrNisn.trim();
    const cleanPass = regPassword.trim();
    const cleanConfirm = regConfirmPassword.trim();
    const chosenClass = regClassName === 'LAINNYA' ? regCustomClass.trim() || 'Umum' : regClassName;

    if (!cleanName || !cleanUser || !cleanPass) {
      setErrorMessage('Mohon lengkapi semua kolom wajib.');
      return;
    }

    if (cleanPass.length < 4) {
      setErrorMessage('Kata sandi minimal 4 karakter.');
      return;
    }

    if (cleanPass !== cleanConfirm) {
      setErrorMessage('Konfirmasi kata sandi tidak sesuai.');
      return;
    }

    setIsLoading(true);

    setTimeout(() => {
      const res = registerStudent({
        name: cleanName,
        username: cleanUser,
        password: cleanPass,
        className: chosenClass,
      });

      if (res.success && res.user) {
        setSuccessMessage(`Pendaftaran berhasil! Selamat datang, ${res.user.name}.`);
        setIsLoading(false);
        if (onSuccess) {
          setTimeout(() => onSuccess(), 400);
        }
      } else {
        setIsLoading(false);
        setErrorMessage(res.error || 'Pendaftaran gagal. Silakan coba kembali.');
      }
    }, 350);
  };

  return (
    <div className={`w-full ${inModal ? '' : 'max-w-md mx-auto bg-white rounded-2xl shadow-xl border border-slate-200/80 p-6 sm:p-8'}`}>
      
      {/* Brand Header: Logo, Title & Subtitle like standard web auth */}
      <div className="text-center space-y-2 mb-6">
        <div className="flex justify-center mb-1">
          <SchoolLogo size={46} />
        </div>
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            {mode === 'login' ? 'Masuk ke Akun' : 'Daftar Akun Baru'}
          </h2>
          <p className="text-xs text-slate-500 mt-1 max-w-xs mx-auto">
            {mode === 'login' 
              ? `Layanan Administrasi Digital ${schoolSettings.name}`
              : `Buat akun untuk mengajukan persuratan online ${schoolSettings.name}`
            }
          </p>
        </div>

        {/* Minimalist Tab Switcher */}
        <div className="inline-flex p-1 bg-slate-100 rounded-xl border border-slate-200/80 mt-3 w-full max-w-xs">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              resetStatus();
            }}
            className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              mode === 'login'
                ? 'bg-white text-blue-700 shadow-xs font-bold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>Masuk</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setMode('register');
              resetStatus();
            }}
            className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              mode === 'register'
                ? 'bg-white text-blue-700 shadow-xs font-bold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Daftar Akun</span>
          </button>
        </div>
      </div>

      {/* Alert Error */}
      {errorMessage && (
        <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs space-y-2 animate-in fade-in duration-150">
          <div className="flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <div className="leading-snug font-medium">{errorMessage}</div>
          </div>
          {unauthorizedDomain && (
            <div className="pl-6 space-y-2 pt-1">
              <div className="flex items-center justify-between gap-2 bg-white border border-rose-200 rounded-lg px-2.5 py-1.5">
                <code className="font-mono text-[11px] font-bold text-slate-900 truncate">
                  {unauthorizedDomain}
                </code>
                <button
                  type="button"
                  onClick={handleCopyDomain}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-700 hover:text-blue-900 shrink-0 cursor-pointer"
                >
                  {copiedDomain ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedDomain ? 'Tersalin' : 'Salin'}</span>
                </button>
              </div>
              <a
                href={`https://console.firebase.google.com/project/${firebaseConfig.projectId}/authentication/settings`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-[11px] font-bold text-rose-900 underline hover:text-rose-700"
              >
                <span>Buka Firebase Authorized Domains</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          )}
        </div>
      )}

      {/* Alert Success */}
      {successMessage && (
        <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-start gap-2.5 animate-in fade-in duration-150">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          <div className="leading-snug font-medium">{successMessage}</div>
        </div>
      )}

      {/* 1. LOGIN FORM */}
      {mode === 'login' && (
        <form onSubmit={handleLoginSubmit} className="space-y-4 text-xs">
          
          <div className="space-y-1.5">
            <label className="block font-semibold text-slate-700">
              Username atau NISN
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                required
                autoFocus
                placeholder="Masukkan username atau NISN Anda"
                value={loginIdentifier}
                onChange={(e) => {
                  setLoginIdentifier(e.target.value);
                  if (errorMessage) setErrorMessage(null);
                }}
                className="w-full pl-10 pr-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-slate-900 placeholder:text-slate-400 text-sm focus:outline-none focus:border-blue-600 focus:ring-3 focus:ring-blue-100 transition-all font-medium"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="block font-semibold text-slate-700">
                Kata Sandi
              </label>
              <button
                type="button"
                onClick={() => setShowLoginPassword(!showLoginPassword)}
                className="text-[11px] text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1 cursor-pointer"
              >
                {showLoginPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                <span>{showLoginPassword ? 'Sembunyikan' : 'Perlihatkan'}</span>
              </button>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type={showLoginPassword ? 'text' : 'password'}
                required
                placeholder="Masukkan kata sandi"
                value={loginPassword}
                onChange={(e) => {
                  setLoginPassword(e.target.value);
                  if (errorMessage) setErrorMessage(null);
                }}
                className="w-full pl-10 pr-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-slate-900 placeholder:text-slate-400 text-sm focus:outline-none focus:border-blue-600 focus:ring-3 focus:ring-blue-100 transition-all font-medium"
              />
            </div>
          </div>

          <div className="flex items-center justify-between pt-1 text-xs">
            <label className="flex items-center gap-2 cursor-pointer text-slate-600 select-none">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 w-3.5 h-3.5"
              />
              <span className="text-[11px]">Ingat saya</span>
            </label>

            <button
              type="button"
              onClick={() => {
                setMode('register');
                resetStatus();
              }}
              className="text-[11px] text-blue-600 hover:text-blue-800 font-semibold cursor-pointer"
            >
              Belum punya akun?
            </button>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-bold text-sm shadow-sm hover:shadow transition-all flex items-center justify-center gap-2 cursor-pointer mt-2"
          >
            {isLoading ? (
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                <span>Masuk Sekarang</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>

          <div className="relative py-1 flex items-center gap-3">
            <div className="h-px flex-1 bg-slate-200" />
            <span className="text-[11px] font-medium text-slate-400">atau</span>
            <div className="h-px flex-1 bg-slate-200" />
          </div>

          <button
            type="button"
            disabled={isLoading}
            onClick={handleGoogleLogin}
            className="w-full py-2.5 px-4 rounded-xl bg-white hover:bg-slate-50 disabled:opacity-60 text-slate-800 border border-slate-300 font-semibold text-xs shadow-xs transition-all flex items-center justify-center gap-2.5 cursor-pointer"
          >
            <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
              />
              <path
                fill="#FBBC05"
                d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
              />
            </svg>
            <span>Masuk dengan Google</span>
          </button>

          <div className="text-center pt-2">
            <p className="text-xs text-slate-500">
              Belum memiliki akun?{' '}
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  resetStatus();
                }}
                className="text-blue-600 hover:text-blue-700 font-bold cursor-pointer"
              >
                Daftar akun di sini
              </button>
            </p>
          </div>

        </form>
      )}

      {/* 2. REGISTER FORM (DAFTAR AKUN BARU) */}
      {mode === 'register' && (
        <form onSubmit={handleRegisterSubmit} className="space-y-3.5 text-xs">
          
          {/* Nama Lengkap */}
          <div className="space-y-1">
            <label className="block font-semibold text-slate-700">
              Nama Lengkap <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                required
                placeholder="Masukkan nama lengkap Anda"
                value={regFullName}
                onChange={(e) => {
                  setRegFullName(e.target.value);
                  if (errorMessage) setErrorMessage(null);
                }}
                className="w-full pl-10 pr-3.5 py-2 bg-white border border-slate-300 rounded-xl text-slate-900 placeholder:text-slate-400 text-sm focus:outline-none focus:border-blue-600 focus:ring-3 focus:ring-blue-100 transition-all font-medium"
              />
            </div>
          </div>

          {/* Username / NISN */}
          <div className="space-y-1">
            <label className="block font-semibold text-slate-700">
              NISN atau Nama Pengguna (Username) <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <GraduationCap className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                required
                placeholder="Contoh: 0081234567 atau username"
                value={regUsernameOrNisn}
                onChange={(e) => {
                  setRegUsernameOrNisn(e.target.value);
                  if (errorMessage) setErrorMessage(null);
                }}
                className="w-full pl-10 pr-3.5 py-2 bg-white border border-slate-300 rounded-xl text-slate-900 placeholder:text-slate-400 text-sm focus:outline-none focus:border-blue-600 focus:ring-3 focus:ring-blue-100 transition-all font-medium"
              />
            </div>
          </div>

          {/* Kelas / Jurusan */}
          <div className="space-y-1">
            <label className="block font-semibold text-slate-700">
              Kelas / Jurusan
            </label>
            <select
              value={regClassName}
              onChange={(e) => setRegClassName(e.target.value)}
              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-slate-900 text-xs focus:outline-none focus:border-blue-600 focus:ring-3 focus:ring-blue-100 transition-all font-medium"
            >
              <optgroup label="PPLG (Pengembangan Perangkat Lunak & Gim)">
                <option value="X PPLG">X PPLG</option>
                <option value="XI PPLG">XI PPLG</option>
                <option value="XII PPLG 1">XII PPLG 1</option>
                <option value="XII PPLG 2">XII PPLG 2</option>
              </optgroup>

              <optgroup label="BR (Bisnis Retail)">
                <option value="X BR 1">X BR 1</option>
                <option value="X BR 2">X BR 2</option>
                <option value="XI BR">XI BR</option>
                <option value="XII BR 1">XII BR 1</option>
                <option value="XII BR 2">XII BR 2</option>
              </optgroup>

              <optgroup label="DKV (Desain Komunikasi Visual)">
                <option value="X DKV">X DKV</option>
                <option value="XI DKV">XI DKV</option>
                <option value="XII DKV">XII DKV</option>
              </optgroup>

              <optgroup label="MP (Manajemen Perkantoran)">
                <option value="X MP 1">X MP 1</option>
                <option value="X MP 2">X MP 2</option>
                <option value="XI MP 1">XI MP 1</option>
                <option value="XI MP 2">XI MP 2</option>
                <option value="XII MP">XII MP</option>
              </optgroup>

              <optgroup label="AKL (Akuntansi & Keuangan Lembaga)">
                <option value="X AKL 1">X AKL 1</option>
                <option value="X AKL 2">X AKL 2</option>
                <option value="XI AKL 1">XI AKL 1</option>
                <option value="XI AKL 2">XI AKL 2</option>
                <option value="XII AKL 1">XII AKL 1</option>
                <option value="XII AKL 2">XII AKL 2</option>
              </optgroup>

              <optgroup label="Lainnya">
                <option value="Alumni">Alumni</option>
                <option value="LAINNYA">Lainnya...</option>
              </optgroup>
            </select>

            {regClassName === 'LAINNYA' && (
              <input
                type="text"
                placeholder="Ketik nama kelas/jurusan..."
                value={regCustomClass}
                onChange={(e) => setRegCustomClass(e.target.value)}
                className="w-full px-3 py-1.5 mt-1.5 bg-white border border-slate-300 rounded-xl text-xs"
              />
            )}
          </div>

          {/* Kata Sandi */}
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <label className="block font-semibold text-slate-700">
                Buat Kata Sandi <span className="text-red-500">*</span>
              </label>
              <button
                type="button"
                onClick={() => setShowRegPassword(!showRegPassword)}
                className="text-[11px] text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1 cursor-pointer"
              >
                {showRegPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                <span>{showRegPassword ? 'Sembunyikan' : 'Perlihatkan'}</span>
              </button>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type={showRegPassword ? 'text' : 'password'}
                required
                placeholder="Minimal 4 karakter"
                value={regPassword}
                onChange={(e) => {
                  setRegPassword(e.target.value);
                  if (errorMessage) setErrorMessage(null);
                }}
                className="w-full pl-10 pr-3.5 py-2 bg-white border border-slate-300 rounded-xl text-slate-900 placeholder:text-slate-400 text-sm focus:outline-none focus:border-blue-600 focus:ring-3 focus:ring-blue-100 transition-all font-medium"
              />
            </div>
          </div>

          {/* Konfirmasi Kata Sandi */}
          <div className="space-y-1">
            <label className="block font-semibold text-slate-700">
              Konfirmasi Kata Sandi <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type={showRegPassword ? 'text' : 'password'}
                required
                placeholder="Ketik ulang kata sandi"
                value={regConfirmPassword}
                onChange={(e) => {
                  setRegConfirmPassword(e.target.value);
                  if (errorMessage) setErrorMessage(null);
                }}
                className="w-full pl-10 pr-3.5 py-2 bg-white border border-slate-300 rounded-xl text-slate-900 placeholder:text-slate-400 text-sm focus:outline-none focus:border-blue-600 focus:ring-3 focus:ring-blue-100 transition-all font-medium"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-bold text-sm shadow-sm hover:shadow transition-all flex items-center justify-center gap-2 cursor-pointer mt-3"
          >
            {isLoading ? (
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                <UserPlus className="w-4 h-4" />
                <span>Buat Akun Sekarang</span>
              </>
            )}
          </button>

          <div className="relative py-1 flex items-center gap-3">
            <div className="h-px flex-1 bg-slate-200" />
            <span className="text-[11px] font-medium text-slate-400">atau</span>
            <div className="h-px flex-1 bg-slate-200" />
          </div>

          <button
            type="button"
            disabled={isLoading}
            onClick={handleGoogleLogin}
            className="w-full py-2.5 px-4 rounded-xl bg-white hover:bg-slate-50 disabled:opacity-60 text-slate-800 border border-slate-300 font-semibold text-xs shadow-xs transition-all flex items-center justify-center gap-2.5 cursor-pointer"
          >
            <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
              />
              <path
                fill="#FBBC05"
                d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
              />
            </svg>
            <span>Daftar / Masuk dengan Google</span>
          </button>

          <div className="text-center pt-2">
            <p className="text-xs text-slate-500">
              Sudah memiliki akun?{' '}
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  resetStatus();
                }}
                className="text-blue-600 hover:text-blue-700 font-bold cursor-pointer"
              >
                Masuk di sini
              </button>
            </p>
          </div>

        </form>
      )}

      {/* Footer Info */}
      <div className="mt-6 pt-3 text-center text-[11px] text-slate-400 border-t border-slate-100">
        <span>© 2026 {schoolSettings.name} · Layanan Administrasi Resmi</span>
      </div>

    </div>
  );
};
