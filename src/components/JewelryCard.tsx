import type { JoyaItem } from '../types/catalog';
import {
  assetUrl,
  formatCop,
  getCategoryLabel,
  getPieceStatusInfo,
} from '../utils/formatters';

interface JewelryCardProps {
  piece: JoyaItem;
  onSelect: (piece: JoyaItem) => void;
}

export function JewelryCard({ piece, onSelect }: JewelryCardProps) {
  const status = getPieceStatusInfo(piece);
  const coverImage = assetUrl(piece.imagenes[0] || '/images/anillo-chivor.jpg');

  return (
    <article className="jewelry-card">
      <div
        className="jewelry-card__media"
        onClick={() => onSelect(piece)}
        role="button"
        tabIndex={0}
        aria-label={`Ver ficha técnica de ${piece.nombre}`}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onSelect(piece);
          }
        }}
      >
        <img
          src={coverImage}
          alt={piece.nombre}
          className={`jewelry-card__img ${
            status.tone === 'sold' ? 'jewelry-card__img--sold' : ''
          }`}
        />
        <span
          className={`status-badge status-badge--floating status-badge--${status.tone}`}
        >
          {status.label}
        </span>
      </div>

      <div className="jewelry-card__body">
        <div className="jewelry-card__kicker">
          <span>
            {getCategoryLabel(piece.categoria)} · {piece.origen}
          </span>
          <span className="jewelry-card__id">{piece.id}</span>
        </div>

        <h3 className="jewelry-card__title">{piece.nombre}</h3>

        <p className="jewelry-card__specs">
          {piece.quilates} · {piece.tratamiento} · {piece.pesoGramos} g
        </p>

        <p className="jewelry-card__desc">{piece.descripcionCorta}</p>

        <div className="jewelry-card__footer">
          <div>
            <span className="jewelry-card__price">
              {formatCop(piece.precioCop)}
            </span>
            <span className="jewelry-card__price-note">
              {piece.categoria === 'rifas'
                ? 'Valor por boleta · COP'
                : 'Envío asegurado en Colombia'}
            </span>
          </div>
          <button
            id={`ver-ficha-${piece.id}`}
            type="button"
            className="btn btn--outline btn--small"
            onClick={() => onSelect(piece)}
          >
            Ver ficha
          </button>
        </div>
      </div>
    </article>
  );
}
