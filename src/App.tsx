import { useEffect, useState } from 'react';
import { AdminPage } from './components/AdminPage';
import { AssistantWidget } from './components/AssistantWidget';
import { BespokeSection } from './components/BespokeSection';
import { CatalogSection, type CatalogFilter } from './components/CatalogSection';
import { Footer } from './components/Footer';
import { Hero } from './components/Hero';
import { JewelryModal } from './components/JewelryModal';
import { Navbar } from './components/Navbar';
import { RaffleBanner } from './components/RaffleBanner';
import { TrustSection } from './components/TrustSection';
import type { CatalogoData, JoyaItem } from './types/catalog';
import { buildAppPath, getAppRoute } from './utils/formatters';
import {
  clearLocalDraft,
  loadActiveCatalogo,
  saveLocalDraft,
} from './utils/storage';

export function App() {
  const [route, setRoute] = useState<'/admin' | '/'>(() => getAppRoute());
  const [{ data: catalogo, hasLocalDraft }, setCatalogState] = useState(() =>
    loadActiveCatalogo(),
  );

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<CatalogFilter>('todas');
  const [searchQuery, setSearchQuery] = useState('');
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [selectedPiece, setSelectedPiece] = useState<JoyaItem | null>(null);

  useEffect(() => {
    const onPopState = () => {
      setRoute(getAppRoute());
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigateTo = (target: '/' | '/admin') => {
    const targetPath = buildAppPath(target);
    if (window.location.pathname !== targetPath) {
      window.history.pushState({}, '', targetPath);
    }
    setRoute(target);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleUpdateCatalogo = (next: CatalogoData) => {
    saveLocalDraft(next);
    setCatalogState({ data: next, hasLocalDraft: true });
  };

  const handleResetDraft = () => {
    const base = clearLocalDraft();
    setCatalogState({ data: base, hasLocalDraft: false });
  };

  if (route === '/admin') {
    return (
      <AdminPage
        catalogo={catalogo}
        hasLocalDraft={hasLocalDraft}
        onUpdateCatalogo={handleUpdateCatalogo}
        onResetDraft={handleResetDraft}
        onNavigateStore={() => navigateTo('/')}
      />
    );
  }

  const raffleCount = catalogo.piezas.filter(
    (p) => (p.enRifa || p.categoria === 'rifas') && p.disponible,
  ).length;

  const handleViewRaffles = () => {
    setSelectedCategory('rifas');
    setOnlyAvailable(false);
    const section = document.getElementById('catalogo');
    section?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <>
      {hasLocalDraft && (
        <div className="draft-banner" role="status">
          <div className="container draft-banner__inner">
            <span>
              Previsualizando borrador editado en <strong>/admin</strong> (solo
              visible en este navegador hasta reemplazar{' '}
              <code>src/data/catalogo.json</code>).
            </span>
            <div className="draft-banner__actions">
              <a
                href={buildAppPath('/admin')}
                className="draft-banner__link"
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo('/admin');
                }}
              >
                Volver a /admin
              </a>
              <button
                type="button"
                className="btn btn--outline btn--small"
                onClick={handleResetDraft}
              >
                Restaurar base
              </button>
            </div>
          </div>
        </div>
      )}

      <Navbar
        marca={catalogo.marca}
        mobileMenuOpen={mobileMenuOpen}
        onToggleMobileMenu={() => setMobileMenuOpen((v) => !v)}
        onCloseMobileMenu={() => setMobileMenuOpen(false)}
      />

      <main>
        <Hero hero={catalogo.hero} marca={catalogo.marca} />

        <CatalogSection
          piezas={catalogo.piezas}
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onlyAvailable={onlyAvailable}
          onToggleOnlyAvailable={setOnlyAvailable}
          onSelectPiece={setSelectedPiece}
        />

        <RaffleBanner
          rifa={catalogo.secciones.rifa}
          marca={catalogo.marca}
          raffleCount={raffleCount}
          onViewRaffles={handleViewRaffles}
        />

        <BespokeSection
          config={catalogo.secciones.personalizadas}
          marca={catalogo.marca}
        />

        <TrustSection config={catalogo.secciones.confianza} />
      </main>

      <Footer
        marca={catalogo.marca}
        onNavigateAdmin={() => navigateTo('/admin')}
      />

      <JewelryModal
        key={selectedPiece?.id ?? 'closed'}
        piece={selectedPiece}
        marca={catalogo.marca}
        onClose={() => setSelectedPiece(null)}
      />

      <AssistantWidget
        catalogo={catalogo}
        onSelectPiece={setSelectedPiece}
      />
    </>
  );
}

export default App;
