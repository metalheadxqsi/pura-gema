import type { CategoriaJoya, CatalogoData, JoyaItem } from '../types/catalog';
import { CATEGORIAS_META } from '../types/catalog';

export function getNormalizedBase(): string {
  const base = import.meta.env.BASE_URL || '/';
  return base.endsWith('/') ? base : `${base}/`;
}

export function assetUrl(path: string): string {
  if (!path) return path;
  if (/^(https?:|data:|blob:)/.test(path)) return path;
  const base = getNormalizedBase();
  const cleanPath = path.startsWith('/') ? path.slice(1) : path;
  return `${base}${cleanPath}`;
}

export function getAppRoute(): '/admin' | '/' {
  const base = getNormalizedBase();
  const pathname = window.location.pathname;
  const relative = pathname.startsWith(base)
    ? `/${pathname.slice(base.length)}`
    : pathname;
  return relative.startsWith('/admin') ? '/admin' : '/';
}

export function buildAppPath(route: '/admin' | '/'): string {
  const base = getNormalizedBase();
  return route === '/admin' ? `${base}admin` : base;
}

export function formatCop(amount: number): string {
  const safeAmount = Number.isFinite(amount) ? amount : 0;
  const formatted = new Intl.NumberFormat('es-CO', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(safeAmount);
  return `$ ${formatted} COP`;
}

export function buildWhatsAppUrl(phone: string, message: string): string {
  const cleanPhone = String(phone || '').replace(/\D/g, '') || '573004829104';
  const encoded = encodeURIComponent(message.trim());
  return `https://wa.me/${cleanPhone}?text=${encoded}`;
}

export function buildPieceWhatsAppMessage(piece: JoyaItem): string {
  const custom = piece.whatsappMensaje?.trim();
  const includesNameAndId =
    custom &&
    custom.toLowerCase().includes(piece.nombre.toLowerCase()) &&
    custom.toLowerCase().includes(piece.id.toLowerCase());

  if (includesNameAndId) {
    return custom;
  }

  const baseStatus = !piece.disponible
    ? `Vi esta pieza vendida en Pura Gema y quisiera consultar una opción similar`
    : piece.enRifa
      ? `Quisiera consultar boletas y disponibilidad para esta pieza en rifa`
      : `Me interesa recibir asesoría sobre esta pieza de Pura Gema`;

  const prefix = `${baseStatus}: ${piece.nombre} (Ref. ${piece.id} · ${formatCop(piece.precioCop)}).`;
  return custom ? `${prefix} ${custom}` : prefix;
}

export function getCategoryLabel(category: CategoriaJoya): string {
  return CATEGORIAS_META[category]?.label ?? category;
}

export function getPieceStatusInfo(piece: JoyaItem): {
  label: string;
  tone: 'available' | 'raffle' | 'sold';
} {
  if (!piece.disponible) {
    return { label: 'Vendida', tone: 'sold' };
  }
  if (piece.enRifa || piece.categoria === 'rifas') {
    return { label: 'En rifa · Lotería de Boyacá', tone: 'raffle' };
  }
  return { label: 'Disponible', tone: 'available' };
}

export function normalizeCatalogo(raw: unknown, fallback: CatalogoData): CatalogoData {
  if (Array.isArray(raw)) {
    return {
      ...fallback,
      piezas: raw.map((item, idx) => normalizePiece(item, idx)),
    };
  }

  if (raw && typeof raw === 'object') {
    const obj = raw as Partial<CatalogoData>;
    return {
      marca: { ...fallback.marca, ...(obj.marca ?? {}) },
      hero: { ...fallback.hero, ...(obj.hero ?? {}) },
      secciones: {
        rifa: { ...fallback.secciones.rifa, ...(obj.secciones?.rifa ?? {}) },
        personalizadas: {
          ...fallback.secciones.personalizadas,
          ...(obj.secciones?.personalizadas ?? {}),
        },
        confianza: {
          ...fallback.secciones.confianza,
          ...(obj.secciones?.confianza ?? {}),
        },
      },
      piezas: Array.isArray(obj.piezas)
        ? obj.piezas.map((item, idx) => normalizePiece(item, idx))
        : fallback.piezas,
    };
  }

  return fallback;
}

export function normalizePiece(raw: unknown, idx = 0): JoyaItem {
  const item = (raw && typeof raw === 'object' ? raw : {}) as Partial<JoyaItem>;
  const validCategories: CategoriaJoya[] = [
    'esmeraldas',
    'oro-laminado-18k',
    'oro-macizo-18k',
    'rifas',
  ];
  const categoria = validCategories.includes(item.categoria as CategoriaJoya)
    ? (item.categoria as CategoriaJoya)
    : 'esmeraldas';

  const imagenes = Array.isArray(item.imagenes)
    ? item.imagenes.map((s) => String(s).trim()).filter(Boolean)
    : typeof item.imagenes === 'string'
      ? String(item.imagenes)
          .split('|')
          .map((s) => s.trim())
          .filter(Boolean)
      : [];

  return {
    id: String(item.id || `PG-${String(idx + 1).padStart(3, '0')}`),
    nombre: String(item.nombre || 'Pieza sin título'),
    categoria,
    precioCop: Number.isFinite(Number(item.precioCop)) ? Number(item.precioCop) : 0,
    disponible: typeof item.disponible === 'boolean' ? item.disponible : true,
    enRifa: typeof item.enRifa === 'boolean' ? item.enRifa : categoria === 'rifas',
    quilates: String(item.quilates || 'N/A'),
    origen: String(item.origen || 'Boyacá, Colombia'),
    tratamiento: String(item.tratamiento || 'F1 (Aceite de palma)'),
    material: String(item.material || 'Oro 18k'),
    pesoGramos: Number.isFinite(Number(item.pesoGramos)) ? Number(item.pesoGramos) : 0,
    imagenes: imagenes.length > 0 ? imagenes : ['/images/anillo-chivor.jpg'],
    descripcionCorta: String(item.descripcionCorta || ''),
    whatsappMensaje: String(item.whatsappMensaje || ''),
  };
}

export function parseCsvToPieces(csvContent: string): JoyaItem[] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;

  const clean = csvContent.replace(/^\uFEFF/, '');
  for (let i = 0; i < clean.length; i += 1) {
    const ch = clean[i];
    const next = clean[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        field += '"';
        i += 1;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field.trim());
      field = '';
    } else if (ch === '\r' && next === '\n') {
      row.push(field.trim());
      if (row.some((c) => c !== '')) rows.push(row);
      row = [];
      field = '';
      i += 1;
    } else if (ch === '\n' || ch === '\r') {
      row.push(field.trim());
      if (row.some((c) => c !== '')) rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field.trim());
    if (row.some((c) => c !== '')) rows.push(row);
  }

  if (rows.length < 2) {
    throw new Error('El CSV debe contener encabezados y al menos una pieza.');
  }

  const headers = rows[0];
  return rows.slice(1).map((cols, index) => {
    const obj: Record<string, unknown> = {};
    headers.forEach((h, i) => {
      obj[h] = cols[i] ?? '';
    });
    const toBool = (v: unknown) => {
      const s = String(v ?? '').trim().toLowerCase();
      return s === 'true' || s === '1' || s === 'si' || s === 'sí';
    };
    return normalizePiece(
      {
        ...obj,
        precioCop: Number(String(obj.precioCop ?? '0').replace(/[^\d.-]/g, '')) || 0,
        pesoGramos:
          Number(String(obj.pesoGramos ?? '0').replace(',', '.').replace(/[^\d.-]/g, '')) || 0,
        disponible: toBool(obj.disponible),
        enRifa: toBool(obj.enRifa),
      },
      index,
    );
  });
}

export function piecesToCsv(piezas: JoyaItem[]): string {
  const headers = [
    'id',
    'nombre',
    'categoria',
    'precioCop',
    'disponible',
    'enRifa',
    'quilates',
    'origen',
    'tratamiento',
    'material',
    'pesoGramos',
    'imagenes',
    'descripcionCorta',
    'whatsappMensaje',
  ];

  const escape = (val: string | number | boolean) => {
    const s = String(val ?? '');
    if (s.includes(',') || s.includes('"') || s.includes('\n')) {
      return `"${s.replace(/"/g, '""')}"`;
    }
    return s;
  };

  const lines = [
    headers.join(','),
    ...piezas.map((p) =>
      [
        p.id,
        p.nombre,
        p.categoria,
        p.precioCop,
        p.disponible,
        p.enRifa,
        p.quilates,
        p.origen,
        p.tratamiento,
        p.material,
        p.pesoGramos,
        p.imagenes.join('|'),
        p.descripcionCorta,
        p.whatsappMensaje,
      ]
        .map(escape)
        .join(','),
    ),
  ];

  return `${lines.join('\n')}\n`;
}
