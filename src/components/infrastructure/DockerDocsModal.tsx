import React, { useState } from 'react';
import { 
  X, 
  Terminal, 
  Copy, 
  Check, 
  Server, 
  Database, 
  ShieldCheck, 
  Layers, 
  FileCode2,
  ExternalLink
} from 'lucide-react';

interface DockerDocsModalProps {
  onClose: () => void;
}

export const DockerDocsModal: React.FC<DockerDocsModalProps> = ({ onClose }) => {
  const [copiedSection, setCopiedSection] = useState<string | null>(null);

  const copyToClipboard = (text: string, sectionId: string) => {
    navigator.clipboard.writeText(text);
    setCopiedSection(sectionId);
    setTimeout(() => setCopiedSection(null), 2500);
  };

  const dockerComposeCode = `version: '3.8'

services:
  # Database PostgreSQL
  postgres:
    image: postgres:16-alpine
    container_name: schoolserve-postgres
    restart: always
    environment:
      POSTGRES_DB: schoolserve_db
      POSTGRES_USER: schoolserve_user
      POSTGRES_PASSWORD: SecretSchoolServePassword2026!
      TZ: Asia/Jakarta
    volumes:
      - postgres_data:/var/lib/postgresql/data
      - ./migrations:/docker-entrypoint-initdb.d
    ports:
      - "5432:5432"
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U schoolserve_user -d schoolserve_db"]
      interval: 10s
      timeout: 5s
      retries: 5

  # In-Memory Cache & Queue Redis
  redis:
    image: redis:7-alpine
    container_name: schoolserve-redis
    restart: always
    ports:
      - "6379:6379"

  # Backend Golang (Gin Framework + GORM)
  backend:
    build:
      context: .
      dockerfile: ./server/Dockerfile
    container_name: schoolserve-backend
    restart: always
    environment:
      PORT: 8080
      DB_HOST: postgres
      DB_PORT: 5432
      DB_USER: schoolserve_user
      DB_PASSWORD: SecretSchoolServePassword2026!
      DB_NAME: schoolserve_db
      REDIS_ADDR: redis:6379
      JWT_SECRET: SchoolServeSuperSecret2026Key!
      BASE_URL: http://localhost:3000
    depends_on:
      postgres:
        condition: service_healthy
    ports:
      - "8080:8080"

  # Reverse Proxy Nginx & Frontend Single Page App
  frontend:
    build:
      context: .
      dockerfile: Dockerfile
    container_name: schoolserve-frontend
    restart: always
    ports:
      - "3000:80"
    depends_on:
      - backend

volumes:
  postgres_data:
    driver: local`;

  const installStepsWindows = `# 1. Buka PowerShell (Run as Administrator) di Windows 10/11
wsl --install

# 2. Clone repositori & masuk ke direktori
git clone https://github.com/schoolserve/schoolserve.git
cd schoolserve

# 3. Salin environment
cp .env.example .env

# 4. Jalankan stack kontainer Docker Compose
docker compose up --build -d

# 5. Cek status kontainer & logs
docker compose ps
docker compose logs -f backend

# 6. Akses aplikasi:
# Web Portal: http://localhost:3000
# OpenAPI Swagger: http://localhost:8080/swagger/index.html`;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] flex flex-col overflow-hidden border border-slate-200 shadow-2xl">
        
        {/* Header */}
        <div className="p-5 border-b border-slate-200 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-blue-600 text-white shadow-xs">
              <Terminal className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold">Panduan Instalasi Docker Desktop Windows & Backend Golang</h2>
              <p className="text-[11px] text-slate-400">Arsitektur Full-Stack PostgreSQL, Gin, React TypeScript, dan WSL2</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-6 text-xs text-slate-700">
          
          {/* Architecture overview */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div className="p-3 rounded-xl bg-blue-50 border border-blue-200">
              <span className="font-bold text-blue-900 block">Frontend React</span>
              <span className="text-[11px] text-blue-700">Vite + TS + Tailwind</span>
              <span className="text-[10px] text-blue-500 block mt-1">Port 3000</span>
            </div>
            <div className="p-3 rounded-xl bg-cyan-50 border border-cyan-200">
              <span className="font-bold text-cyan-900 block">Backend Golang</span>
              <span className="text-[11px] text-cyan-700">Gin + GORM + REST /api/v1</span>
              <span className="text-[10px] text-cyan-500 block mt-1">Port 8080</span>
            </div>
            <div className="p-3 rounded-xl bg-indigo-50 border border-indigo-200">
              <span className="font-bold text-indigo-900 block">PostgreSQL 16</span>
              <span className="text-[11px] text-indigo-700">Persisten Volume + Migrasi</span>
              <span className="text-[10px] text-indigo-500 block mt-1">Port 5432</span>
            </div>
            <div className="p-3 rounded-xl bg-purple-50 border border-purple-200">
              <span className="font-bold text-purple-900 block">Redis 7</span>
              <span className="text-[11px] text-purple-700">Queue & Pub/Sub WS</span>
              <span className="text-[10px] text-purple-500 block mt-1">Port 6379</span>
            </div>
          </div>

          {/* Windows WSL2 Steps */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-xs flex items-center gap-1.5">
                <Terminal className="w-4 h-4 text-blue-600" />
                <span>Langkah Eksekusi di Windows (WSL2 / Docker Desktop)</span>
              </h3>
              <button
                onClick={() => copyToClipboard(installStepsWindows, 'steps')}
                className="text-[11px] text-blue-600 hover:text-blue-800 font-semibold flex items-center gap-1"
              >
                {copiedSection === 'steps' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedSection === 'steps' ? 'Tersalin!' : 'Salin Perintah'}</span>
              </button>
            </div>
            <pre className="p-3.5 bg-slate-900 text-slate-200 rounded-xl font-mono text-[11px] overflow-x-auto leading-relaxed">
              {installStepsWindows}
            </pre>
          </div>

          {/* docker-compose.yml snippet */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-xs flex items-center gap-1.5">
                <FileCode2 className="w-4 h-4 text-emerald-600" />
                <span>Konfigurasi docker-compose.yml</span>
              </h3>
              <button
                onClick={() => copyToClipboard(dockerComposeCode, 'compose')}
                className="text-[11px] text-blue-600 hover:text-blue-800 font-semibold flex items-center gap-1"
              >
                {copiedSection === 'compose' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedSection === 'compose' ? 'Tersalin!' : 'Salin YAML'}</span>
              </button>
            </div>
            <pre className="p-3.5 bg-slate-900 text-slate-200 rounded-xl font-mono text-[10px] overflow-x-auto max-h-56 leading-relaxed">
              {dockerComposeCode}
            </pre>
          </div>

          {/* Preloaded Demo Seed Accounts Table */}
          <div className="space-y-2">
            <h3 className="font-bold text-slate-900 text-xs">Akun Bawaan Seed Development:</h3>
            <div className="border border-slate-200 rounded-xl overflow-hidden">
              <table className="w-full text-left text-[11px]">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold">
                  <tr>
                    <th className="p-2">Role</th>
                    <th className="p-2">Nama Akun</th>
                    <th className="p-2">Email Login</th>
                    <th className="p-2">Password Default</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  <tr>
                    <td className="p-2 font-semibold text-purple-700">ADMIN</td>
                    <td className="p-2">Dian Anggraini, S.Kom</td>
                    <td className="p-2 font-mono">admin@smkn46jakarta.sch.id</td>
                    <td className="p-2 font-mono">Admin@2026</td>
                  </tr>
                  <tr>
                    <td className="p-2 font-semibold text-amber-700">KEPALA_SEKOLAH</td>
                    <td className="p-2">Drs. H. Bambang Sudarsono, M.Pd</td>
                    <td className="p-2 font-mono">kepsek@smkn46jakarta.sch.id</td>
                    <td className="p-2 font-mono">Kepsek@2026</td>
                  </tr>
                  <tr>
                    <td className="p-2 font-semibold text-blue-700">PETUGAS_TU</td>
                    <td className="p-2">Siti Rahmawati, S.AP</td>
                    <td className="p-2 font-mono">tatausaha@smkn46jakarta.sch.id</td>
                    <td className="p-2 font-mono">PetugasTU@2026</td>
                  </tr>
                  <tr>
                    <td className="p-2 font-semibold text-emerald-700">GURU</td>
                    <td className="p-2">Budi Prasetyo, S.Pd</td>
                    <td className="p-2 font-mono">budi.prasetyo@smkn46jakarta.sch.id</td>
                    <td className="p-2 font-mono">Guru@2026</td>
                  </tr>
                  <tr>
                    <td className="p-2 font-semibold text-indigo-700">SISWA</td>
                    <td className="p-2">Ahmad Fadhil Pratama (XII RPL 1)</td>
                    <td className="p-2 font-mono">ahmad.fadhil@siswa.smkn46jakarta.sch.id</td>
                    <td className="p-2 font-mono">Siswa@2026</td>
                  </tr>
                  <tr>
                    <td className="p-2 font-semibold text-teal-700">ALUMNI</td>
                    <td className="p-2">Rian Maulana, S.T. (Angkatan 2023)</td>
                    <td className="p-2 font-mono">rian.maulana.alumni@gmail.com</td>
                    <td className="p-2 font-mono">Alumni@2026</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
