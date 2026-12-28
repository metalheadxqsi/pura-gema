import { useEffect, useState } from 'react';
import type { JoyaItem, MarcaConfig } from '../types/catalog';
import {
  assetUrl,
  buildPieceWhatsAppMessage,
  buildWhatsAppUrl,
  formatCop,
  getCategoryLabel,
  getPieceStatusInfo,
} from '../utils/formatters';

interface JewelryModalProps {
  piece: JoyaItem | null;
  marca: MarcaConfig;
  onClose: () => void;
}

export function JewelryModal({ piece, marca, onClose }: JewelryModalProps) {
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  useEffect(() => {
    if (!piece) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [piece, onClose]);

  if (!piece) return null;

  const rawImages =
    piece.imagenes.length > 0 ? piece.imagenes : ['/images/anillo-chivor.jpg'];
  const images = rawImages.map((src) => assetUrl(src));
  const currentImage = images[activeImageIndex] || images[0];
  const status = getPieceStatusInfo(piece);

  const whatsappText = buildPieceWhatsAppMessage(piece);
  const whatsappUrl = buildWhatsAppUrl(marca.whatsappNumero, whatsappText);

  return (
    <div
      id="jewelry-detail-modal"
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-piece-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="modal-panel">
        <button
          id="modal-close-btn"
          type="button"
          className="modal-close"
          aria-label="Cerrar ficha técnica"
          onClick={onClose}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
        </button>

        <div className="modal-grid">
          <div>
            <div className="modal-gallery__main">
              <img src={currentImage} alt={`${piece.nombre} vista ${activeImageIndex + 1}`} />
            </div>

            {images.length > 1 && (
              <div className="modal-gallery__thumbs" role="group" aria-label="Miniaturas de la pieza">
                {images.map((imgSrc, idx) => (
                  <button
                    key={`${imgSrc}-${idx}`}
                    type="button"
                    className={`modal-thumb ${
                      idx === activeImageIndex ? 'modal-thumb--active' : ''
                    }`}
                    aria-label={`Ver fotografía ${idx + 1}`}
                    onClick={() => setActiveImageIndex(idx)}
                  >
                    <img src={imgSrc} alt="" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div>
            <div className="modal-detail__meta">
              <span className={`status-badge status-badge--${status.tone}`}>
                {status.label}
              </span>
              <span className="modal-detail__ref">
                Ref. {piece.id} · {getCategoryLabel(piece.categoria)}
              </span>
            </div>

            <h2 id="modal-piece-title" className="modal-detail__title">
              {piece.nombre}
            </h2>

            <p className="modal-detail__price">
              {formatCop(piece.precioCop)}{' '}
              {piece.categoria === 'rifas' && (
                <span style={{ fontSize: '0.82rem', fontWeight: 500, color: 'var(--ink-muted)' }}>
                  (por boleta)
                </span>
              )}
            </p>

            <p className="modal-detail__desc">{piece.descripcionCorta}</p>

            <dl className="spec-table">
              <div className="spec-table__row">
                <dt className="spec-table__label">Referencia</dt>
                <dd className="spec-table__value">{piece.id}</dd>
              </div>
              <div className="spec-table__row">
                <dt className="spec-table__label">Quilates</dt>
                <dd className="spec-table__value">{piece.quilates}</dd>
              </div>
              <div className="spec-table__row">
                <dt className="spec-table__label">Origen</dt>
                <dd className="spec-table__value">{piece.origen}</dd>
              </div>
              <div className="spec-table__row">
                <dt className="spec-table__label">Tratamiento</dt>
                <dd className="spec-table__value">{piece.tratamiento}</dd>
              </div>
              <div className="spec-table__row">
                <dt className="spec-table__label">Material</dt>
                <dd className="spec-table__value">{piece.material}</dd>
              </div>
              <div className="spec-table__row">
                <dt className="spec-table__label">Peso aproximado</dt>
                <dd className="spec-table__value">{piece.pesoGramos} g</dd>
              </div>
              <div className="spec-table__row">
                <dt className="spec-table__label">Documentación</dt>
                <dd className="spec-table__value">Certificado geológico respectivo</dd>
              </div>
            </dl>

            {piece.enRifa && piece.disponible && (
              <div className="raffle-note-box">
                Esta pieza participa en dinámica tipo <strong>Lotería de Boyacá</strong>.
                No realizamos sorteos automáticos ni cobros en la web; consulta los
                números disponibles directamente con un asesor.
              </div>
            )}

            <div className="modal-actions">
              <a
                id="modal-whatsapp-cta"
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn--primary"
              >
                {!piece.disponible
                  ? 'Consultar pieza similar por WhatsApp'
                  : piece.enRifa
                    ? 'Consultar boletas por WhatsApp'
                    : 'Solicitar por WhatsApp'}
              </a>
              <button
                type="button"
                className="btn btn--outline"
                onClick={onClose}
              >
                Volver al catálogo
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
