#!/usr/bin/env node
/**
 * Convierte src/data/catalogo.csv en el arreglo `piezas` de src/data/catalogo.json,
 * conservando los textos de marca, hero y secciones existentes.
 *
 * Uso: npm run sync:catalogo
 */
import fs from 'node:fs';
import path from 'node:path';

const rootDir = process.cwd();
const csvPath = path.join(rootDir, 'src', 'data', 'catalogo.csv');
const jsonPath = path.join(rootDir, 'src', 'data', 'catalogo.json');

const VALID_CATEGORIES = new Set([
  'esmeraldas',
  'oro-laminado-18k',
  'oro-macizo-18k',
  'rifas',
]);

function parseCsvRows(content) {
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;

  const normalized = content.replace(/^\uFEFF/, '');
  for (let i = 0; i < normalized.length; i += 1) {
    const ch = normalized[i];
    const next = normalized[i + 1];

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
      if (row.some((cell) => cell !== '')) rows.push(row);
      row = [];
      field = '';
      i += 1;
    } else if (ch === '\n' || ch === '\r') {
      row.push(field.trim());
      if (row.some((cell) => cell !== '')) rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field.trim());
    if (row.some((cell) => cell !== '')) rows.push(row);
  }

  return rows;
}

function toBoolean(value) {
  const clean = String(value ?? '').trim().toLowerCase();
  return clean === 'true' || clean === '1' || clean === 'si' || clean === 'sí';
}

function toNumber(value, fallback = 0) {
  const clean = String(value ?? '')
    .replace(/[^\d.,-]/g, '')
    .replace(',', '.');
  const num = Number(clean);
  return Number.isFinite(num) ? num : fallback;
}

if (!fs.existsSync(csvPath)) {
  console.error(`No se encontró ${csvPath}`);
  process.exit(1);
}

const csvText = fs.readFileSync(csvPath, 'utf8');
const rows = parseCsvRows(csvText);

if (rows.length < 2) {
  console.error('El archivo catalogo.csv debe tener encabezados y al menos una fila.');
  process.exit(1);
}

const headers = rows[0];
const piezas = rows.slice(1).map((cols, index) => {
  const record = {};
  headers.forEach((header, idx) => {
    record[header] = cols[idx] ?? '';
  });

  const categoria = VALID_CATEGORIES.has(record.categoria)
    ? record.categoria
    : 'esmeraldas';

  const imagenes = String(record.imagenes || '')
    .split('|')
    .map((img) => img.trim())
    .filter(Boolean);

  return {
    id: record.id || `PG-${String(index + 1).padStart(3, '0')}`,
    nombre: record.nombre || 'Pieza sin nombre',
    categoria,
    precioCop: Math.round(toNumber(record.precioCop, 0)),
    disponible: toBoolean(record.disponible),
    enRifa: toBoolean(record.enRifa),
    quilates: record.quilates || 'N/A',
    origen: record.origen || 'Boyacá, Colombia',
    tratamiento: record.tratamiento || 'F1 (Aceite de palma)',
    material: record.material || 'Oro 18k',
    pesoGramos: toNumber(record.pesoGramos, 0),
    imagenes: imagenes.length > 0 ? imagenes : ['/images/anillo-chivor.jpg'],
    descripcionCorta: record.descripcionCorta || '',
    whatsappMensaje: record.whatsappMensaje || '',
  };
});

let currentData = {};
if (fs.existsSync(jsonPath)) {
  currentData = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
}

const updated = {
  ...currentData,
  piezas,
};

fs.writeFileSync(jsonPath, `${JSON.stringify(updated, null, 2)}\n`, 'utf8');
console.log(`✔ Se sincronizaron ${piezas.length} piezas desde catalogo.csv hacia src/data/catalogo.json`);
