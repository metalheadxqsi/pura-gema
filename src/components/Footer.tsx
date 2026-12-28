import type { MarcaConfig } from '../types/catalog';
import { assetUrl, buildAppPath, buildWhatsAppUrl } from '../utils/formatters';

const CURRENT_YEAR = new Date().getFullYear();

interface FooterProps {
  marca: MarcaConfig;
  onNavigateAdmin: () => void;
}

export function Footer({ marca, onNavigateAdmin }: FooterProps) {
  const whatsappUrl = buildWhatsAppUrl(
    marca.whatsappNumero,
    marca.whatsappConsultaGeneral,
  );

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div className="brand-mark" style={{ marginBottom: '12px' }}>
              <img src={assetUrl('/favicon.svg')} alt="" width={26} height={26} />
              <span className="brand-mark__name">{marca.nombre}</span>
            </div>
            <p style={{ margin: 0, maxWidth: '38ch', fontSize: '0.9rem', color: 'var(--ink-secondary)' }}>
              {marca.subtitulo}. Operación y envíos asegurados en toda Colombia
              con precios en pesos colombianos (COP).
            </p>
          </div>

          <div>
            <h3 className="footer-heading">Secciones</h3>
            <ul className="footer-list">
              <li>
                <a href="#catalogo">Catálogo de piezas</a>
              </li>
              <li>
                <a href="#rifas">Dinámica Lotería de Boyacá</a>
              </li>
              <li>
                <a href="#personalizadas">Piezas personalizadas</a>
              </li>
              <li>
                <a href="#confianza">Origen y garantías</a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="footer-heading">Contacto directo</h3>
            <ul className="footer-list">
              <li>{marca.ciudad}</li>
              <li>
                <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
                  WhatsApp asesoría directa
                </a>
              </li>
              <li>
                <a href={`mailto:${marca.correo}`}>{marca.correo}</a>
              </li>
              <li>Instagram: {marca.instagram}</li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>
            © {CURRENT_YEAR} {marca.nombre}. Todos los valores están
            expresados en COP.
          </span>
          <a
            id="footer-admin-link"
            href={buildAppPath('/admin')}
            className="footer-admin-link"
            onClick={(e) => {
              e.preventDefault();
              onNavigateAdmin();
            }}
          >
            Administrar catálogo (/admin)
          </a>
        </div>
      </div>
    </footer>
  );
}
