import { useState, type FormEvent, type ChangeEvent } from 'react';
import type { CatalogoData, CategoriaJoya, JoyaItem } from '../types/catalog';
import {
  assetUrl,
  buildAppPath,
  formatCop,
  getCategoryLabel,
  getPieceStatusInfo,
  normalizeCatalogo,
  parseCsvToPieces,
  piecesToCsv,
} from '../utils/formatters';
import {
  DEFAULT_CATALOGO,
  getAdminPassword,
  isAdminAuthenticated,
  setAdminAuthenticated,
} from '../utils/storage';

interface AdminPageProps {
  catalogo: CatalogoData;
  hasLocalDraft: boolean;
  onUpdateCatalogo: (next: CatalogoData) => void;
  onResetDraft: () => void;
  onNavigateStore: () => void;
}

const KNOWN_IMAGES = [
  '/images/anillo-chivor.jpg',
  '/images/esmeralda-suelta.jpg',
  '/images/dije-coscuez.jpg',
  '/images/sello-macizo.jpg',
  '/images/aretes-esmeralda.jpg',
  '/images/cristal-chivor.jpg',
  '/images/hero-esmeralda.jpg',
  '/images/taller-joyeria.jpg',
];

function createEmptyPiece(existingCount: number): JoyaItem {
  const nextNumber = String(existingCount + 1).padStart(3, '0');
  return {
    id: `PG-NEW-${nextNumber}`,
    nombre: 'Nueva pieza Boyacá',
    categoria: 'esmeraldas',
    precioCop: 1850000,
    disponible: true,
    enRifa: false,
    quilates: '1.00 ct',
    origen: 'Chivor, Boyacá',
    tratamiento: 'F1 (Aceite de palma)',
    material: 'Oro macizo 18k (Ley 750)',
    pesoGramos: 3.5,
    imagenes: ['/images/anillo-chivor.jpg'],
    descripcionCorta: 'Descripción técnica corta de la gema o joya.',
    whatsappMensaje: `Hola Pura Gema, estoy interesado en la pieza Nueva pieza Boyacá (Ref. PG-NEW-${nextNumber}).`,
  };
}

function downloadTextFile(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function AdminPage({
  catalogo,
  hasLocalDraft,
  onUpdateCatalogo,
  onResetDraft,
  onNavigateStore,
}: AdminPageProps) {
  const [authenticated, setAuthenticated] = useState<boolean>(() =>
    isAdminAuthenticated(),
  );
  const [passwordInput, setPasswordInput] = useState('');
  const [authError, setAuthError] = useState('');

  const [activeTab, setActiveTab] = useState<'piezas' | 'textos'>('piezas');
  const [selectedId, setSelectedId] = useState<string>(
    () => catalogo.piezas[0]?.id ?? '',
  );
  const [statusMessage, setStatusMessage] = useState<{
    type: 'info' | 'error';
    text: string;
  } | null>(null);

  const selectedPiece =
    catalogo.piezas.find((p) => p.id === selectedId) || catalogo.piezas[0] || null;

  const handleLogin = (e: FormEvent) => {
    e.preventDefault();
    if (passwordInput === getAdminPassword()) {
      setAdminAuthenticated(true);
      setAuthenticated(true);
      setAuthError('');
      setPasswordInput('');
    } else {
      setAuthError('Contraseña incorrecta. Verifica el valor configurado.');
    }
  };

  const handleLogout = () => {
    setAdminAuthenticated(false);
    setAuthenticated(false);
  };

  const updatePieceById = (targetId: string, updater: (piece: JoyaItem) => JoyaItem) => {
    const nextPieces = catalogo.piezas.map((p) =>
      p.id === targetId ? updater(p) : p,
    );
    onUpdateCatalogo({
      ...catalogo,
      piezas: nextPieces,
    });
  };

  const handleAddPiece = () => {
    const newPiece = createEmptyPiece(catalogo.piezas.length);
    const next: CatalogoData = {
      ...catalogo,
      piezas: [newPiece, ...catalogo.piezas],
    };
    onUpdateCatalogo(next);
    setSelectedId(newPiece.id);
    setActiveTab('piezas');
    setStatusMessage({
      type: 'info',
      text: `Se creó ${newPiece.id}. Edita sus campos y luego descarga catalogo.json.`,
    });
  };

  const handleDeletePiece = (id: string) => {
    const remaining = catalogo.piezas.filter((p) => p.id !== id);
    onUpdateCatalogo({
      ...catalogo,
      piezas: remaining,
    });
    if (selectedId === id) {
      setSelectedId(remaining[0]?.id ?? '');
    }
    setStatusMessage({
      type: 'info',
      text: `Pieza ${id} eliminada del borrador local.`,
    });
  };

  const handleExportJson = () => {
    const content = `${JSON.stringify(catalogo, null, 2)}\n`;
    downloadTextFile('catalogo.json', content, 'application/json;charset=utf-8');
    setStatusMessage({
      type: 'info',
      text: 'Archivo catalogo.json descargado. Reemplaza src/data/catalogo.json y vuelve a desplegar.',
    });
  };

  const handleExportCsv = () => {
    const csv = piecesToCsv(catalogo.piezas);
    downloadTextFile('catalogo.csv', csv, 'text/csv;charset=utf-8');
    setStatusMessage({
      type: 'info',
      text: 'Archivo catalogo.csv descargado.',
    });
  };

  const handleImportFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const text = await file.text();
      if (file.name.toLowerCase().endsWith('.csv')) {
        const importedPieces = parseCsvToPieces(text);
        onUpdateCatalogo({
          ...catalogo,
          piezas: importedPieces,
        });
        setSelectedId(importedPieces[0]?.id ?? '');
        setStatusMessage({
          type: 'info',
          text: `Se importaron ${importedPieces.length} piezas desde ${file.name}.`,
        });
      } else {
        const parsed = JSON.parse(text);
        const normalized = normalizeCatalogo(parsed, DEFAULT_CATALOGO);
        onUpdateCatalogo(normalized);
        setSelectedId(normalized.piezas[0]?.id ?? '');
        setStatusMessage({
          type: 'info',
          text: `Catálogo JSON importado correctamente (${normalized.piezas.length} piezas).`,
        });
      }
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text:
          err instanceof Error
            ? `Error al importar: ${err.message}`
            : 'No se pudo leer el archivo seleccionado.',
      });
    } finally {
      e.target.value = '';
    }
  };

  if (!authenticated) {
    return (
      <div className="admin-shell">
        <header className="admin-header">
          <div className="container admin-header__inner">
            <div className="brand-mark">
              <img src={assetUrl('/favicon.svg')} alt="" width={28} height={28} />
              <span className="brand-mark__text">
                <span className="brand-mark__name">{catalogo.marca.nombre}</span>
                <span className="brand-mark__sub">Editor local /admin</span>
              </span>
            </div>
            <a
              href={buildAppPath('/')}
              className="btn btn--outline btn--small"
              onClick={(e) => {
                e.preventDefault();
                onNavigateStore();
              }}
            >
              Volver al catálogo
            </a>
          </div>
        </header>

        <div className="admin-auth-wrap">
          <form className="admin-auth-card" onSubmit={handleLogin}>
            <span className="eyebrow">Acceso restringido</span>
            <h1
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: '2rem',
                margin: '12px 0 8px',
                fontWeight: 600,
              }}
            >
              Editor de catálogo
            </h1>
            <p style={{ margin: '0 0 22px', fontSize: '0.9rem', color: 'var(--ink-secondary)' }}>
              Ingresa la contraseña local para agregar piezas, marcar ventas o
              rifas y exportar el archivo <code>catalogo.json</code> actualizado.
            </p>

            <div className="field">
              <label htmlFor="admin-password-input" className="field__label">
                Contraseña de administración
              </label>
              <input
                id="admin-password-input"
                type="password"
                className="field__input"
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                placeholder="••••••••"
                autoFocus
                required
              />
              <span className="field__hint">
                Configurable mediante la variable <code>VITE_ADMIN_PASSWORD</code>{' '}
                (ver <code>README.md</code>).
              </span>
            </div>

            {authError && (
              <div className="notice-bar notice-bar--error" role="alert">
                {authError}
              </div>
            )}

            <button
              id="admin-login-btn"
              type="submit"
              className="btn btn--primary"
              style={{ width: '100%', marginTop: '20px' }}
            >
              Ingresar al editor
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-shell">
      <header className="admin-header">
        <div className="container admin-header__inner">
          <div className="brand-mark">
            <img src={assetUrl('/favicon.svg')} alt="" width={28} height={28} />
            <span className="brand-mark__text">
              <span className="brand-mark__name">{catalogo.marca.nombre}</span>
              <span className="brand-mark__sub">Editor local de catálogo</span>
            </span>
          </div>

          <div className="admin-actions">
            <a
              id="admin-preview-store"
              href={buildAppPath('/')}
              className="btn btn--outline btn--small"
              onClick={(e) => {
                e.preventDefault();
                onNavigateStore();
              }}
            >
              Previsualizar tienda
            </a>
            <button
              id="admin-logout-btn"
              type="button"
              className="btn btn--outline btn--small"
              onClick={handleLogout}
            >
              Cerrar sesión
            </button>
          </div>
        </div>
      </header>

      <main className="container">
        <div className="admin-toolbar">
          <div className="admin-tabs">
            <button
              id="admin-tab-piezas"
              type="button"
              className={`category-tab ${activeTab === 'piezas' ? 'category-tab--active' : ''}`}
              onClick={() => setActiveTab('piezas')}
            >
              Piezas ({catalogo.piezas.length})
            </button>
            <button
              id="admin-tab-textos"
              type="button"
              className={`category-tab ${activeTab === 'textos' ? 'category-tab--active' : ''}`}
              onClick={() => setActiveTab('textos')}
            >
              Marca, WhatsApp y textos
            </button>
          </div>

          <div className="admin-actions">
            <label className="btn btn--outline btn--small" style={{ cursor: 'pointer' }}>
              Importar JSON / CSV
              <input
                id="admin-import-file"
                type="file"
                accept=".json,.csv"
                onChange={handleImportFile}
                className="sr-only"
              />
            </label>
            <button
              id="admin-export-csv"
              type="button"
              className="btn btn--outline btn--small"
              onClick={handleExportCsv}
            >
              Exportar CSV
            </button>
            <button
              id="admin-export-json"
              type="button"
              className="btn btn--primary btn--small"
              onClick={handleExportJson}
            >
              Descargar catalogo.json
            </button>
          </div>
        </div>

        <div className="notice-bar notice-bar--info">
          <strong>Modo edición estática:</strong> Los cambios se guardan en este
          navegador para previsualizarlos al instante. Para publicarlos para todos
          tus clientes, haz clic en <strong>Descargar catalogo.json</strong> y
          reemplaza <code>src/data/catalogo.json</code> en tu repositorio.
          {hasLocalDraft && (
            <>
              {' '}
              <button
                id="admin-reset-draft"
                type="button"
                onClick={() => {
                  onResetDraft();
                  setStatusMessage({
                    type: 'info',
                    text: 'Se restauró el catálogo original desde src/data/catalogo.json.',
                  });
                }}
                style={{
                  background: 'transparent',
                  border: 'none',
                  padding: 0,
                  marginLeft: '8px',
                  fontWeight: 700,
                  textDecoration: 'underline',
                }}
              >
                Restaurar desde catalogo.json base
              </button>
            </>
          )}
        </div>

        {statusMessage && (
          <div
            className={`notice-bar ${
              statusMessage.type === 'error' ? 'notice-bar--error' : 'notice-bar--info'
            }`}
            role="status"
          >
            {statusMessage.text}
          </div>
        )}

        {activeTab === 'piezas' ? (
          <div className="admin-layout">
            <section aria-label="Listado de joyas">
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: '14px',
                }}
              >
                <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.65rem', margin: 0 }}>
                  Inventario actual
                </h2>
                <button
                  id="admin-add-piece"
                  type="button"
                  className="btn btn--primary btn--small"
                  onClick={handleAddPiece}
                >
                  + Agregar pieza
                </button>
              </div>

              <div className="admin-piece-list">
                {catalogo.piezas.map((piece) => {
                  const status = getPieceStatusInfo(piece);
                  const isSelected = selectedPiece?.id === piece.id;

                  return (
                    <div
                      key={piece.id}
                      className={`admin-piece-row ${
                        isSelected ? 'admin-piece-row--selected' : ''
                      }`}
                    >
                      <div className="admin-piece-row__main">
                        <img
                          src={assetUrl(piece.imagenes[0] || '/images/anillo-chivor.jpg')}
                          alt=""
                          className="admin-piece-row__thumb"
                        />
                        <div>
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
                            <strong style={{ fontSize: '0.95rem' }}>{piece.nombre}</strong>
                            <span className={`status-badge status-badge--${status.tone}`}>
                              {status.label}
                            </span>
                          </div>
                          <div style={{ fontSize: '0.82rem', color: 'var(--ink-muted)', marginTop: '2px' }}>
                            {piece.id} · {getCategoryLabel(piece.categoria)} ·{' '}
                            {formatCop(piece.precioCop)}
                          </div>
                        </div>
                      </div>

                      <div className="admin-piece-row__controls">
                        <button
                          type="button"
                          className="btn btn--outline btn--small"
                          onClick={() =>
                            updatePieceById(piece.id, (p) => ({
                              ...p,
                              disponible: !p.disponible,
                            }))
                          }
                        >
                          {piece.disponible ? 'Marcar vendida' : 'Marcar disponible'}
                        </button>
                        <button
                          type="button"
                          className="btn btn--outline btn--small"
                          onClick={() =>
                            updatePieceById(piece.id, (p) => ({
                              ...p,
                              enRifa: !p.enRifa,
                            }))
                          }
                        >
                          {piece.enRifa ? 'Quitar rifa' : 'Pasar a rifa'}
                        </button>
                        <button
                          type="button"
                          className="btn btn--primary btn--small"
                          onClick={() => setSelectedId(piece.id)}
                        >
                          Editar
                        </button>
                        <button
                          type="button"
                          className="btn btn--danger btn--small"
                          aria-label={`Eliminar ${piece.nombre}`}
                          onClick={() => handleDeletePiece(piece.id)}
                        >
                          Eliminar
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            <section className="admin-card" style={{ marginTop: 0 }} aria-label="Formulario de edición">
              {selectedPiece ? (
                <>
                  <h2
                    style={{
                      fontFamily: 'var(--font-display)',
                      fontSize: '1.65rem',
                      margin: '0 0 18px',
                    }}
                  >
                    Editar pieza · {selectedPiece.id}
                  </h2>

                  <div className="form-grid">
                    <div className="form-grid form-grid--2">
                      <div className="field">
                        <label htmlFor="edit-id" className="field__label">
                          ID único
                        </label>
                        <input
                          id="edit-id"
                          type="text"
                          className="field__input"
                          value={selectedPiece.id}
                          onChange={(e) => {
                            const nextId = e.target.value;
                            updatePieceById(selectedPiece.id, (p) => ({
                              ...p,
                              id: nextId,
                            }));
                            setSelectedId(nextId);
                          }}
                        />
                      </div>

                      <div className="field">
                        <label htmlFor="edit-categoria" className="field__label">
                          Categoría
                        </label>
                        <select
                          id="edit-categoria"
                          className="field__select"
                          value={selectedPiece.categoria}
                          onChange={(e) =>
                            updatePieceById(selectedPiece.id, (p) => ({
                              ...p,
                              categoria: e.target.value as CategoriaJoya,
                            }))
                          }
                        >
                          <option value="esmeraldas">Esmeraldas</option>
                          <option value="oro-macizo-18k">Oro macizo 18k</option>
                          <option value="oro-laminado-18k">Oro laminado 18k</option>
                          <option value="rifas">Rifas</option>
                        </select>
                      </div>
                    </div>

                    <div className="field">
                      <label htmlFor="edit-nombre" className="field__label">
                        Nombre de la joya
                      </label>
                      <input
                        id="edit-nombre"
                        type="text"
                        className="field__input"
                        value={selectedPiece.nombre}
                        onChange={(e) =>
                          updatePieceById(selectedPiece.id, (p) => ({
                            ...p,
                            nombre: e.target.value,
                          }))
                        }
                      />
                    </div>

                    <div className="form-grid form-grid--2">
                      <div className="field">
                        <label htmlFor="edit-precio" className="field__label">
                          Precio en COP (sin puntos)
                        </label>
                        <input
                          id="edit-precio"
                          type="number"
                          min={0}
                          step={1000}
                          className="field__input"
                          value={selectedPiece.precioCop}
                          onChange={(e) =>
                            updatePieceById(selectedPiece.id, (p) => ({
                              ...p,
                              precioCop: Number(e.target.value) || 0,
                            }))
                          }
                        />
                        <span className="field__hint">
                          Vista en tienda: <strong>{formatCop(selectedPiece.precioCop)}</strong>
                        </span>
                      </div>

                      <div className="field">
                        <label htmlFor="edit-peso" className="field__label">
                          Peso en gramos
                        </label>
                        <input
                          id="edit-peso"
                          type="number"
                          min={0}
                          step={0.01}
                          className="field__input"
                          value={selectedPiece.pesoGramos}
                          onChange={(e) =>
                            updatePieceById(selectedPiece.id, (p) => ({
                              ...p,
                              pesoGramos: Number(e.target.value) || 0,
                            }))
                          }
                        />
                      </div>
                    </div>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '20px', padding: '4px 0' }}>
                      <label className="checkbox-toggle">
                        <input
                          id="edit-disponible"
                          type="checkbox"
                          checked={selectedPiece.disponible}
                          onChange={(e) =>
                            updatePieceById(selectedPiece.id, (p) => ({
                              ...p,
                              disponible: e.target.checked,
                            }))
                          }
                        />
                        <span>Disponible para entrega o boletas</span>
                      </label>

                      <label className="checkbox-toggle">
                        <input
                          id="edit-en-rifa"
                          type="checkbox"
                          checked={selectedPiece.enRifa}
                          onChange={(e) =>
                            updatePieceById(selectedPiece.id, (p) => ({
                              ...p,
                              enRifa: e.target.checked,
                            }))
                          }
                        />
                        <span>En rifa (Lotería de Boyacá)</span>
                      </label>
                    </div>

                    <div className="form-grid form-grid--2">
                      <div className="field">
                        <label htmlFor="edit-quilates" className="field__label">
                          Quilates
                        </label>
                        <input
                          id="edit-quilates"
                          type="text"
                          className="field__input"
                          value={selectedPiece.quilates}
                          onChange={(e) =>
                            updatePieceById(selectedPiece.id, (p) => ({
                              ...p,
                              quilates: e.target.value,
                            }))
                          }
                        />
                      </div>

                      <div className="field">
                        <label htmlFor="edit-origen" className="field__label">
                          Origen
                        </label>
                        <input
                          id="edit-origen"
                          type="text"
                          list="origen-presets"
                          className="field__input"
                          value={selectedPiece.origen}
                          onChange={(e) =>
                            updatePieceById(selectedPiece.id, (p) => ({
                              ...p,
                              origen: e.target.value,
                            }))
                          }
                        />
                        <datalist id="origen-presets">
                          <option value="Chivor, Boyacá" />
                          <option value="Coscuez, Boyacá" />
                          <option value="Muzo, Boyacá" />
                          <option value="Taller Pura Gema, Bogotá" />
                        </datalist>
                      </div>
                    </div>

                    <div className="form-grid form-grid--2">
                      <div className="field">
                        <label htmlFor="edit-tratamiento" className="field__label">
                          Tratamiento
                        </label>
                        <input
                          id="edit-tratamiento"
                          type="text"
                          list="tratamiento-presets"
                          className="field__input"
                          value={selectedPiece.tratamiento}
                          onChange={(e) =>
                            updatePieceById(selectedPiece.id, (p) => ({
                              ...p,
                              tratamiento: e.target.value,
                            }))
                          }
                        />
                        <datalist id="tratamiento-presets">
                          <option value="F1 (Aceite de palma)" />
                          <option value="Sin tratamiento (Bruto natural)" />
                          <option value="N/A" />
                        </datalist>
                      </div>

                      <div className="field">
                        <label htmlFor="edit-material" className="field__label">
                          Material
                        </label>
                        <input
                          id="edit-material"
                          type="text"
                          list="material-presets"
                          className="field__input"
                          value={selectedPiece.material}
                          onChange={(e) =>
                            updatePieceById(selectedPiece.id, (p) => ({
                              ...p,
                              material: e.target.value,
                            }))
                          }
                        />
                        <datalist id="material-presets">
                          <option value="Oro macizo 18k (Ley 750)" />
                          <option value="Oro laminado 18k" />
                          <option value="Gema suelta natural" />
                        </datalist>
                      </div>
                    </div>

                    <div className="field">
                      <label htmlFor="edit-imagenes" className="field__label">
                        Imágenes locales en <code>public/images/</code> (una ruta por línea)
                      </label>
                      <textarea
                        id="edit-imagenes"
                        className="field__textarea"
                        value={selectedPiece.imagenes.join('\n')}
                        onChange={(e) => {
                          const list = e.target.value
                            .split(/[\n,|]+/)
                            .map((s) => s.trim())
                            .filter(Boolean);
                          updatePieceById(selectedPiece.id, (p) => ({
                            ...p,
                            imagenes: list,
                          }));
                        }}
                      />
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '4px' }}>
                        {KNOWN_IMAGES.map((imgPath) => (
                          <button
                            key={imgPath}
                            type="button"
                            className="category-tab"
                            style={{ padding: '4px 8px', fontSize: '0.73rem' }}
                            onClick={() =>
                              updatePieceById(selectedPiece.id, (p) => ({
                                ...p,
                                imagenes: p.imagenes.includes(imgPath)
                                  ? p.imagenes
                                  : [...p.imagenes, imgPath],
                              }))
                            }
                          >
                            + {imgPath.replace('/images/', '')}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="field">
                      <label htmlFor="edit-descripcion" className="field__label">
                        Descripción corta
                      </label>
                      <textarea
                        id="edit-descripcion"
                        className="field__textarea"
                        value={selectedPiece.descripcionCorta}
                        onChange={(e) =>
                          updatePieceById(selectedPiece.id, (p) => ({
                            ...p,
                            descripcionCorta: e.target.value,
                          }))
                        }
                      />
                    </div>

                    <div className="field">
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <label htmlFor="edit-whatsapp" className="field__label">
                          Mensaje prellenado de WhatsApp
                        </label>
                        <button
                          type="button"
                          style={{
                            background: 'transparent',
                            border: 'none',
                            fontSize: '0.76rem',
                            textDecoration: 'underline',
                            color: 'var(--bg-emerald-deep)',
                          }}
                          onClick={() =>
                            updatePieceById(selectedPiece.id, (p) => ({
                              ...p,
                              whatsappMensaje: `Hola Pura Gema, me interesa ${p.nombre} (Ref. ${p.id}). Quisiera confirmar disponibilidad y envío en Colombia.`,
                            }))
                          }
                        >
                          Autogenerar texto
                        </button>
                      </div>
                      <textarea
                        id="edit-whatsapp"
                        className="field__textarea"
                        value={selectedPiece.whatsappMensaje}
                        onChange={(e) =>
                          updatePieceById(selectedPiece.id, (p) => ({
                            ...p,
                            whatsappMensaje: e.target.value,
                          }))
                        }
                      />
                    </div>
                  </div>
                </>
              ) : (
                <p>No hay piezas en el catálogo. Haz clic en "+ Agregar pieza".</p>
              )}
            </section>
          </div>
        ) : (
          <section className="admin-card" aria-label="Textos generales y WhatsApp">
            <h2
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: '1.65rem',
                margin: '0 0 18px',
              }}
            >
              Configuración de marca, WhatsApp y textos de portada
            </h2>

            <div className="form-grid form-grid--2">
              <div className="field">
                <label htmlFor="cfg-marca-nombre" className="field__label">
                  Nombre de marca
                </label>
                <input
                  id="cfg-marca-nombre"
                  type="text"
                  className="field__input"
                  value={catalogo.marca.nombre}
                  onChange={(e) =>
                    onUpdateCatalogo({
                      ...catalogo,
                      marca: { ...catalogo.marca, nombre: e.target.value },
                    })
                  }
                />
              </div>

              <div className="field">
                <label htmlFor="cfg-whatsapp" className="field__label">
                  Número WhatsApp (con indicativo 57, sin +)
                </label>
                <input
                  id="cfg-whatsapp"
                  type="text"
                  className="field__input"
                  value={catalogo.marca.whatsappNumero}
                  onChange={(e) =>
                    onUpdateCatalogo({
                      ...catalogo,
                      marca: { ...catalogo.marca, whatsappNumero: e.target.value },
                    })
                  }
                />
              </div>

              <div className="field">
                <label htmlFor="cfg-ciudad" className="field__label">
                  Ubicación visible
                </label>
                <input
                  id="cfg-ciudad"
                  type="text"
                  className="field__input"
                  value={catalogo.marca.ciudad}
                  onChange={(e) =>
                    onUpdateCatalogo({
                      ...catalogo,
                      marca: { ...catalogo.marca, ciudad: e.target.value },
                    })
                  }
                />
              </div>

              <div className="field">
                <label htmlFor="cfg-correo" className="field__label">
                  Correo de contacto
                </label>
                <input
                  id="cfg-correo"
                  type="email"
                  className="field__input"
                  value={catalogo.marca.correo}
                  onChange={(e) =>
                    onUpdateCatalogo({
                      ...catalogo,
                      marca: { ...catalogo.marca, correo: e.target.value },
                    })
                  }
                />
              </div>

              <div className="field" style={{ gridColumn: '1 / -1' }}>
                <label htmlFor="cfg-hero-titulo" className="field__label">
                  Titular principal (Hero)
                </label>
                <input
                  id="cfg-hero-titulo"
                  type="text"
                  className="field__input"
                  value={catalogo.hero.titulo}
                  onChange={(e) =>
                    onUpdateCatalogo({
                      ...catalogo,
                      hero: { ...catalogo.hero, titulo: e.target.value },
                    })
                  }
                />
              </div>

              <div className="field" style={{ gridColumn: '1 / -1' }}>
                <label htmlFor="cfg-hero-desc" className="field__label">
                  Descripción del Hero
                </label>
                <textarea
                  id="cfg-hero-desc"
                  className="field__textarea"
                  value={catalogo.hero.descripcion}
                  onChange={(e) =>
                    onUpdateCatalogo({
                      ...catalogo,
                      hero: { ...catalogo.hero, descripcion: e.target.value },
                    })
                  }
                />
              </div>

              <div className="field" style={{ gridColumn: '1 / -1' }}>
                <label htmlFor="cfg-rifa-desc" className="field__label">
                  Texto dinámico de rifas (Lotería de Boyacá)
                </label>
                <textarea
                  id="cfg-rifa-desc"
                  className="field__textarea"
                  value={catalogo.secciones.rifa.descripcion}
                  onChange={(e) =>
                    onUpdateCatalogo({
                      ...catalogo,
                      secciones: {
                        ...catalogo.secciones,
                        rifa: {
                          ...catalogo.secciones.rifa,
                          descripcion: e.target.value,
                        },
                      },
                    })
                  }
                />
              </div>

              <div className="field">
                <label htmlFor="cfg-envios" className="field__label">
                  Nota de envíos en Colombia
                </label>
                <textarea
                  id="cfg-envios"
                  className="field__textarea"
                  value={catalogo.secciones.confianza.notaEnvios}
                  onChange={(e) =>
                    onUpdateCatalogo({
                      ...catalogo,
                      secciones: {
                        ...catalogo.secciones,
                        confianza: {
                          ...catalogo.secciones.confianza,
                          notaEnvios: e.target.value,
                        },
                      },
                    })
                  }
                />
              </div>

              <div className="field">
                <label htmlFor="cfg-garantia" className="field__label">
                  Nota de garantía
                </label>
                <textarea
                  id="cfg-garantia"
                  className="field__textarea"
                  value={catalogo.secciones.confianza.notaGarantia}
                  onChange={(e) =>
                    onUpdateCatalogo({
                      ...catalogo,
                      secciones: {
                        ...catalogo.secciones,
                        confianza: {
                          ...catalogo.secciones.confianza,
                          notaGarantia: e.target.value,
                        },
                      },
                    })
                  }
                />
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
