import type { CategoriaJoya, JoyaItem } from '../types/catalog';
import { JewelryCard } from './JewelryCard';

export type CatalogFilter = 'todas' | CategoriaJoya;

interface CatalogSectionProps {
  piezas: JoyaItem[];
  selectedCategory: CatalogFilter;
  onSelectCategory: (cat: CatalogFilter) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onlyAvailable: boolean;
  onToggleOnlyAvailable: (v: boolean) => void;
  onSelectPiece: (piece: JoyaItem) => void;
}

const FILTER_OPTIONS: Array<{ id: CatalogFilter; label: string }> = [
  { id: 'todas', label: 'Todas' },
  { id: 'esmeraldas', label: 'Esmeraldas' },
  { id: 'oro-macizo-18k', label: 'Oro macizo 18k' },
  { id: 'oro-laminado-18k', label: 'Oro laminado 18k' },
  { id: 'rifas', label: 'Rifas' },
];

export function CatalogSection({
  piezas,
  selectedCategory,
  onSelectCategory,
  searchQuery,
  onSearchChange,
  onlyAvailable,
  onToggleOnlyAvailable,
  onSelectPiece,
}: CatalogSectionProps) {
  const getCountForCategory = (cat: CatalogFilter) => {
    if (cat === 'todas') return piezas.length;
    if (cat === 'rifas') {
      return piezas.filter((p) => p.categoria === 'rifas' || p.enRifa).length;
    }
    return piezas.filter((p) => p.categoria === cat).length;
  };

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredPieces = piezas.filter((piece) => {
    const matchesCategory =
      selectedCategory === 'todas'
        ? true
        : selectedCategory === 'rifas'
          ? piece.categoria === 'rifas' || piece.enRifa
          : piece.categoria === selectedCategory;

    if (!matchesCategory) return false;
    if (onlyAvailable && !piece.disponible) return false;

    if (!normalizedQuery) return true;
    const haystack = [
      piece.id,
      piece.nombre,
      piece.origen,
      piece.material,
      piece.tratamiento,
      piece.quilates,
      piece.descripcionCorta,
    ]
      .join(' ')
      .toLowerCase();

    return haystack.includes(normalizedQuery);
  });

  return (
    <section id="catalogo" className="section">
      <div className="container">
        <div className="section__header section__header--split">
          <div>
            <span className="eyebrow">Colección curada · COP</span>
            <h2 className="section__title">Catálogo de piezas y gemas</h2>
          </div>
          <p className="section__subtitle">
            Precios expresados en pesos colombianos (COP). Selecciona cualquier
            pieza para ver su ficha gemológica completa y consultar por WhatsApp.
          </p>
        </div>

        <div className="catalog-toolbar">
          <div className="catalog-toolbar__top">
            <div className="category-tabs" role="tablist" aria-label="Categorías del catálogo">
              {FILTER_OPTIONS.map((option) => {
                const active = selectedCategory === option.id;
                return (
                  <button
                    key={option.id}
                    id={`filter-cat-${option.id}`}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    className={`category-tab ${active ? 'category-tab--active' : ''}`}
                    onClick={() => onSelectCategory(option.id)}
                  >
                    <span>{option.label}</span>
                    <span className="category-tab__count">
                      ({getCountForCategory(option.id)})
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="catalog-search-group">
              <div className="search-field">
                <svg
                  className="search-field__icon"
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  aria-hidden="true"
                >
                  <circle cx="11" cy="11" r="7" />
                  <path d="M21 21l-4.35-4.35" />
                </svg>
                <label htmlFor="catalogo-buscador" className="sr-only">
                  Buscar en el catálogo
                </label>
                <input
                  id="catalogo-buscador"
                  type="text"
                  className="search-field__input"
                  placeholder="Buscar por nombre, Chivor, Coscuez, ID..."
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                />
                {searchQuery && (
                  <button
                    type="button"
                    className="search-field__clear"
                    aria-label="Limpiar búsqueda"
                    onClick={() => onSearchChange('')}
                  >
                    ×
                  </button>
                )}
              </div>

              <label className="checkbox-toggle">
                <input
                  id="toggle-solo-disponibles"
                  type="checkbox"
                  checked={onlyAvailable}
                  onChange={(e) => onToggleOnlyAvailable(e.target.checked)}
                />
                <span>Solo disponibles</span>
              </label>
            </div>
          </div>
        </div>

        <div className="catalog-meta-bar">
          <span>
            Mostrando {filteredPieces.length} de {piezas.length} piezas
          </span>
          {(selectedCategory !== 'todas' || searchQuery || onlyAvailable) && (
            <button
              id="reset-catalog-filters"
              type="button"
              className="btn btn--outline btn--small"
              onClick={() => {
                onSelectCategory('todas');
                onSearchChange('');
                onToggleOnlyAvailable(false);
              }}
            >
              Restablecer filtros
            </button>
          )}
        </div>

        {filteredPieces.length > 0 ? (
          <div className="catalog-grid">
            {filteredPieces.map((piece) => (
              <JewelryCard
                key={piece.id}
                piece={piece}
                onSelect={onSelectPiece}
              />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <h3 className="empty-state__title">No encontramos piezas con ese filtro</h3>
            <p className="empty-state__desc">
              Prueba limpiando la búsqueda o revisando todas las categorías
              disponibles.
            </p>
            <button
              type="button"
              className="btn btn--primary btn--small"
              onClick={() => {
                onSelectCategory('todas');
                onSearchChange('');
                onToggleOnlyAvailable(false);
              }}
            >
              Ver todo el catálogo
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
