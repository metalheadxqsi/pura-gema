import type { MarcaConfig, RifaSeccionConfig } from '../types/catalog';
import { buildWhatsAppUrl } from '../utils/formatters';

interface RaffleBannerProps {
  rifa: RifaSeccionConfig;
  marca: MarcaConfig;
  raffleCount: number;
  onViewRaffles: () => void;
}

export function RaffleBanner({
  rifa,
  marca,
  raffleCount,
  onViewRaffles,
}: RaffleBannerProps) {
  const whatsappUrl = buildWhatsAppUrl(
    marca.whatsappNumero,
    'Hola Pura Gema, quisiera conocer los números disponibles y fecha del próximo sorteo con Lotería de Boyacá.',
  );

  return (
    <section id="rifas" className="raffle-band">
      <div className="container raffle-band__grid">
        <div>
          <span className="eyebrow eyebrow--light">Participación transparente</span>
          <h2 className="raffle-band__title">{rifa.titulo}</h2>
          <p className="raffle-band__desc">{rifa.descripcion}</p>
          <div className="raffle-band__disclaimer">
            {rifa.avisoTransparencia}
          </div>
        </div>

        <div className="raffle-band__card">
          <span className="raffle-band__ref">{rifa.referenciaLoteria}</span>
          <p style={{ margin: 0, fontSize: '0.92rem', color: 'var(--ink-on-dark-muted)' }}>
            Actualmente hay <strong>{raffleCount}</strong>{' '}
            {raffleCount === 1 ? 'pieza habilitada' : 'piezas habilitadas'} bajo
            dinámica de rifa en el catálogo.
          </p>
          <button
            id="raffle-filter-cta"
            type="button"
            className="btn btn--light"
            onClick={onViewRaffles}
          >
            Ver piezas en rifa
          </button>
          <a
            id="raffle-whatsapp-cta"
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn--outline-light"
          >
            Consultar números por WhatsApp
          </a>
        </div>
      </div>
    </section>
  );
}
