import type { HeroConfig, MarcaConfig } from '../types/catalog';
import { assetUrl, buildWhatsAppUrl } from '../utils/formatters';

interface HeroProps {
  hero: HeroConfig;
  marca: MarcaConfig;
}

export function Hero({ hero, marca }: HeroProps) {
  const whatsappHref = buildWhatsAppUrl(
    marca.whatsappNumero,
    marca.whatsappConsultaGeneral,
  );

  return (
    <section id="inicio" className="hero">
      <div className="container hero__grid">
        <div className="hero__content">
          <span className="eyebrow">{hero.etiqueta}</span>
          <h1 className="hero__title">{hero.titulo}</h1>
          <p className="hero__desc">{hero.descripcion}</p>

          <div className="hero__ctas">
            <a id="hero-catalog-cta" href="#catalogo" className="btn btn--primary">
              {hero.ctaCatalogo}
            </a>
            <a
              id="hero-whatsapp-cta"
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn--outline"
            >
              {hero.ctaWhatsapp}
            </a>
          </div>

          <div className="hero__specs">
            <div>
              <span className="hero__spec-label">Origen trazable</span>
              <span className="hero__spec-value">Chivor &amp; Coscuez</span>
            </div>
            <div>
              <span className="hero__spec-label">Tratamiento</span>
              <span className="hero__spec-value">F1 Aceite de palma</span>
            </div>
            <div>
              <span className="hero__spec-label">Metales</span>
              <span className="hero__spec-value">Oro macizo y laminado 18k</span>
            </div>
            <div>
              <span className="hero__spec-label">Respaldo</span>
              <span className="hero__spec-value">Certificado geológico respectivo</span>
            </div>
          </div>
        </div>

        <figure className="hero__figure">
          <div className="hero__frame">
            <img
              src={assetUrl(hero.imagen)}
              alt={hero.imagenPie}
              className="hero__image"
            />
          </div>
          <figcaption className="hero__caption">{hero.imagenPie}</figcaption>
        </figure>
      </div>
    </section>
  );
}
