import type { ConfianzaConfig } from '../types/catalog';

interface TrustSectionProps {
  config: ConfianzaConfig;
}

export function TrustSection({ config }: TrustSectionProps) {
  return (
    <section id="confianza" className="section section--sand">
      <div className="container">
        <div className="section__header">
          <span className="eyebrow">Confianza y respaldo</span>
          <h2 className="section__title">{config.titulo}</h2>
          <p className="section__subtitle">{config.subtitulo}</p>
        </div>

        <div className="trust-grid">
          {config.pilares.map((pilar, index) => (
            <article key={index} className="trust-pillar">
              <span className="trust-pillar__num">
                {String(index + 1).padStart(2, '0')}
              </span>
              <h3 className="trust-pillar__title">{pilar.titulo}</h3>
              <p className="trust-pillar__desc">{pilar.detalle}</p>
              <span className="trust-pillar__note">{pilar.notaTecnica}</span>
            </article>
          ))}
        </div>

        <div className="trust-policies">
          <div>
            <strong>Política de envíos:</strong> {config.notaEnvios}
          </div>
          <div>
            <strong>Política de garantía:</strong> {config.notaGarantia}
          </div>
        </div>
      </div>
    </section>
  );
}
