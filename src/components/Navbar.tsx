import type { MarcaConfig } from '../types/catalog';
import { assetUrl, buildWhatsAppUrl } from '../utils/formatters';

interface NavbarProps {
  marca: MarcaConfig;
  mobileMenuOpen: boolean;
  onToggleMobileMenu: () => void;
  onCloseMobileMenu: () => void;
}

export function Navbar({
  marca,
  mobileMenuOpen,
  onToggleMobileMenu,
  onCloseMobileMenu,
}: NavbarProps) {
  const whatsappHref = buildWhatsAppUrl(
    marca.whatsappNumero,
    marca.whatsappConsultaGeneral,
  );

  return (
    <header className="site-header">
      <div className="container site-header__inner">
        <a href="#inicio" className="brand-mark" aria-label={`${marca.nombre} inicio`}>
          <img
            src={assetUrl('/favicon.svg')}
            alt=""
            className="brand-mark__gem"
            width={30}
            height={30}
          />
          <span className="brand-mark__text">
            <span className="brand-mark__name">{marca.nombre}</span>
            <span className="brand-mark__sub">Boyacá · Colombia</span>
          </span>
        </a>

        <nav className="site-nav" aria-label="Navegación principal">
          <a href="#catalogo" className="site-nav__link">
            Catálogo
          </a>
          <a href="#rifas" className="site-nav__link">
            Rifas Boyacá
          </a>
          <a href="#personalizadas" className="site-nav__link">
            A medida
          </a>
          <a href="#confianza" className="site-nav__link">
            Transparencia
          </a>
        </nav>

        <div className="site-header__actions">
          <a
            id="nav-whatsapp-cta"
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn--primary btn--small"
          >
            WhatsApp
          </a>
          <button
            id="nav-mobile-toggle"
            type="button"
            className="menu-toggle"
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label="Abrir menú de navegación"
            onClick={onToggleMobileMenu}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              {mobileMenuOpen ? (
                <path d="M18 6L6 18M6 6l12 12" />
              ) : (
                <path d="M4 7h16M4 12h16M4 17h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <nav
          id="mobile-nav-drawer"
          className="mobile-drawer"
          aria-label="Menú móvil"
        >
          <a
            href="#catalogo"
            className="mobile-drawer__link"
            onClick={onCloseMobileMenu}
          >
            Catálogo en COP
          </a>
          <a
            href="#rifas"
            className="mobile-drawer__link"
            onClick={onCloseMobileMenu}
          >
            Dinámica Lotería de Boyacá
          </a>
          <a
            href="#personalizadas"
            className="mobile-drawer__link"
            onClick={onCloseMobileMenu}
          >
            Piezas personalizadas
          </a>
          <a
            href="#confianza"
            className="mobile-drawer__link"
            onClick={onCloseMobileMenu}
          >
            Origen, envíos y garantía
          </a>
        </nav>
      )}
    </header>
  );
}
