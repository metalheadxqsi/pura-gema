import type { MarcaConfig, PersonalizadasConfig } from '../types/catalog';
import { assetUrl, buildWhatsAppUrl } from '../utils/formatters';

interface BespokeSectionProps {
  config: PersonalizadasConfig;
  marca: MarcaConfig;
}

export function BespokeSection({ config, marca }: BespokeSectionProps) {
  const whatsappUrl = buildWhatsAppUrl(
    marca.whatsappNumero,
    config.whatsappMensaje,
  );

  return (
    <section id="personalizadas" className="section">
      <div className="container bespoke-grid">
        <div className="bespoke-media">
          <img
            src={assetUrl(config.imagen)}
            alt="Taller artesanal Pura Gema trabajando engaste en oro 18k con esmeralda de Boyacá"
          />
        </div>

        <div>
          <span className="eyebrow">{config.etiqueta}</span>
          <h2 className="section__title" style={{ marginTop: '14px', marginBottom: '16px' }}>
            {config.titulo}
          </h2>
          <p className="section__subtitle">{config.descripcion}</p>

          <ul className="bespoke-list">
            {config.puntos.map((point, index) => (
              <li key={index}>{point}</li>
            ))}
          </ul>

          <a
            id="bespoke-whatsapp-cta"
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn--primary"
          >
            {config.ctaTexto}
          </a>
        </div>
      </div>
    </section>
  );
}
