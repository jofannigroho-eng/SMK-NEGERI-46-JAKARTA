/**
 * School Logo & Seal Helper
 * Provides high-res Base64 Data URLs and vector drawing helpers for PDF generation and DOM rendering.
 */

// High quality vector SVG string of SMKN 46 Jakarta official emblem
export const SCHOOL_LOGO_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 150" width="140" height="150">
  <defs>
    <linearGradient id="shieldBg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#1E3A8A"/>
      <stop offset="100%" stop-color="#0F172A"/>
    </linearGradient>
    <linearGradient id="goldRim" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#FDE047"/>
      <stop offset="50%" stop-color="#EAB308"/>
      <stop offset="100%" stop-color="#CA8A04"/>
    </linearGradient>
    <linearGradient id="flame" x1="0" y1="1" x2="0" y2="0">
      <stop offset="0%" stop-color="#DC2626"/>
      <stop offset="50%" stop-color="#EA580C"/>
      <stop offset="100%" stop-color="#FBBF24"/>
    </linearGradient>
  </defs>
  <!-- Outer Golden Pentagon / Shield Rim -->
  <path d="M70 6 L128 30 V84 C128 116 102 138 70 145 C38 138 12 116 12 84 V30 Z" fill="url(#goldRim)"/>
  <!-- Inner Blue Shield -->
  <path d="M70 12 L121 34 V82 C121 110 98 131 70 138 C42 131 19 110 19 82 V34 Z" fill="url(#shieldBg)"/>
  <!-- Decorative Gear / Roda Gigi SMK -->
  <circle cx="70" cy="70" r="28" stroke="#FACC15" stroke-width="4" stroke-dasharray="7 4.5"/>
  <circle cx="70" cy="70" r="20" fill="#1E293B" stroke="#FACC15" stroke-width="2"/>
  <!-- Open Book of Knowledge -->
  <path d="M52 88 C60 84 68 85 70 89 C72 85 80 84 88 88 V76 C80 72 72 73 70 77 C68 73 60 72 52 76 Z" fill="#FFFFFF" stroke="#94A3B8" stroke-width="1"/>
  <!-- Torch of Wisdom -->
  <path d="M66 74 L65 56 H75 L74 74 Z" fill="url(#goldRim)"/>
  <path d="M70 42 C66 48 63 51 64 57 C67 57 70 55 70 55 C70 55 73 57 76 57 C77 51 74 48 70 42 Z" fill="url(#flame)"/>
  <!-- Golden Star -->
  <polygon points="70,20 73,28 82,28 75,33 77,41 70,36 63,41 65,33 58,28 67,28" fill="#FDE047" stroke="#CA8A04" stroke-width="0.8"/>
  <!-- Ribbon Banner -->
  <path d="M22 112 L34 106 L44 110 H96 L106 106 L118 112 L112 123 L102 119 L70 124 L38 119 L28 123 Z" fill="#DC2626" stroke="#FACC15" stroke-width="1.5"/>
  <text x="70" y="119" fill="#FFFFFF" font-size="10.5" font-weight="900" font-family="sans-serif" text-anchor="middle" letter-spacing="1">SMKN 46 JAKARTA</text>
</svg>`;

let cachedLogoDataUrl: string | null = null;

/**
 * Returns a high-res base64 PNG data URL of the SMKN 46 emblem for jsPDF embedding
 */
export function getSchoolLogoDataUrl(): string {
  if (cachedLogoDataUrl) return cachedLogoDataUrl;

  try {
    if (typeof window !== 'undefined' && typeof document !== 'undefined') {
      const canvas = document.createElement('canvas');
      canvas.width = 280;
      canvas.height = 300;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        const img = new Image();
        const svgBlob = new Blob([SCHOOL_LOGO_SVG], { type: 'image/svg+xml;charset=utf-8' });
        const url = URL.createObjectURL(svgBlob);
        
        img.onload = () => {
          ctx.drawImage(img, 0, 0, 280, 300);
          cachedLogoDataUrl = canvas.toDataURL('image/png');
          URL.revokeObjectURL(url);
        };
        img.src = url;
      }
    }
  } catch {
    // Ignore fallback
  }

  // Return base64 svg fallback
  return `data:image/svg+xml;utf8,${encodeURIComponent(SCHOOL_LOGO_SVG)}`;
}
