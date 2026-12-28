import { useEffect, useRef, useState, type FormEvent } from 'react';
import type { CatalogoData, JoyaItem } from '../types/catalog';
import {
  buildPieceWhatsAppMessage,
  buildWhatsAppUrl,
  formatCop,
  getPieceStatusInfo,
} from '../utils/formatters';

interface AssistantWidgetProps {
  catalogo: CatalogoData;
  onSelectPiece: (piece: JoyaItem) => void;
}

interface ChatMessage {
  id: string;
  sender: 'bot' | 'user';
  text: string;
  pieces?: JoyaItem[];
  whatsappText?: string;
}

const QUICK_PROMPTS = [
  { id: 'disponibles', label: 'Ver disponibles' },
  { id: 'certificado', label: 'Certificado geológico' },
  { id: 'rifas', label: 'Rifas Lotería de Boyacá' },
  { id: 'envios', label: 'Envíos y garantía' },
  { id: 'medida', label: 'Pieza a medida' },
];

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

function buildBotReply(
  query: string,
  catalogo: CatalogoData,
): Omit<ChatMessage, 'id' | 'sender'> {
  const q = normalizeText(query);

  // Check for direct piece match by ID, name, or keywords
  const matchedPieces = catalogo.piezas.filter((p) => {
    const idNorm = normalizeText(p.id);
    const nameNorm = normalizeText(p.nombre);
    const originNorm = normalizeText(p.origen);
    const matNorm = normalizeText(p.material);
    const catNorm = normalizeText(p.categoria);

    if (q.includes(idNorm)) return true;
    const words = q.split(/\s+/).filter((w) => w.length >= 3);
    if (words.length === 0) return false;

    const matchCount = words.filter(
      (w) =>
        nameNorm.includes(w) ||
        originNorm.includes(w) ||
        matNorm.includes(w) ||
        catNorm.includes(w),
    ).length;

    return matchCount >= Math.min(2, words.length) && matchCount >= 1 &&
      !['que', 'como', 'para', 'con', 'los', 'las', 'por', 'una', 'unos', 'unas', 'esta', 'este', 'tiene', 'tienen', 'hola', 'buenas'].includes(words[0]);
  });

  if (q.includes('certific') || q.includes('geolog') || q.includes('autentic') || q.includes('tratamient') || q.includes('f1') || q.includes('aceite')) {
    return {
      text: 'Todas las piezas y esmeraldas de Pura Gema se entregan con su certificado geológico respectivo. Declaramos de forma abierta el origen boyacense (Chivor o Coscuez), el tratamiento F1 en aceite de palma (o bruto natural sin tratamiento), los quilates y el peso real en gramos.',
      whatsappText:
        'Hola Pura Gema, quisiera más información sobre el certificado geológico respectivo y el origen de sus esmeraldas.',
    };
  }

  if (q.includes('rifa') || q.includes('bolet') || q.includes('loteria') || q.includes('sorteo') || q.includes('numero')) {
    const rafflePieces = catalogo.piezas.filter(
      (p) => (p.enRifa || p.categoria === 'rifas') && p.disponible,
    );
    return {
      text: `${catalogo.secciones.rifa.descripcion} Recuerda que no ejecutamos sorteos automáticos ni pagos en esta web: la reserva de boletas se coordina directamente por WhatsApp.`,
      pieces: rafflePieces.slice(0, 3),
      whatsappText:
        'Hola Pura Gema, quiero consultar los números disponibles y condiciones de la dinámica tipo Lotería de Boyacá.',
    };
  }

  if (q.includes('envio') || q.includes('garant') || q.includes('domicilio') || q.includes('ciudad') || q.includes('medellin') || q.includes('bogota') || q.includes('cali') || q.includes('pago')) {
    return {
      text: `${catalogo.secciones.confianza.notaEnvios} ${catalogo.secciones.confianza.notaGarantia}`,
      whatsappText:
        'Hola Pura Gema, quisiera confirmar el tiempo de envío asegurado y medios de pago para mi ciudad.',
    };
  }

  if (q.includes('medida') || q.includes('personaliz') || q.includes('encarg') || q.includes('cotiz') || q.includes('talla')) {
    return {
      text: `${catalogo.secciones.personalizadas.descripcion} El tiempo estimado de taller es de 8 a 15 días hábiles e incluye el certificado geológico respectivo.`,
      whatsappText: catalogo.secciones.personalizadas.whatsappMensaje,
    };
  }

  if (q.includes('oro laminado') || q.includes('laminado')) {
    const items = catalogo.piezas.filter((p) => p.categoria === 'oro-laminado-18k');
    return {
      text: `Contamos con ${items.length} referencias en oro laminado 18k con esmeraldas naturales de Boyacá:`,
      pieces: items.slice(0, 3),
      whatsappText:
        'Hola Pura Gema, me interesan las piezas en oro laminado 18k con esmeralda natural.',
    };
  }

  if (q.includes('oro macizo') || q.includes('macizo') || q.includes('750')) {
    const items = catalogo.piezas.filter((p) => p.categoria === 'oro-macizo-18k');
    return {
      text: `Nuestras piezas en oro macizo 18k (Ley 750) incluyen ajuste de talla de primer año y certificado geológico respectivo:`,
      pieces: items.slice(0, 3),
      whatsappText:
        'Hola Pura Gema, me interesan las piezas en oro macizo 18k (Ley 750).',
    };
  }

  if (q.includes('suelta') || q.includes('gema') || q.includes('cristal') || q.includes('bruto')) {
    const items = catalogo.piezas.filter((p) => p.categoria === 'esmeraldas');
    return {
      text: `Tenemos ${items.length} esmeraldas de colección de Boyacá disponibles para compra directa o montaje personalizado:`,
      pieces: items.slice(0, 3),
      whatsappText:
        'Hola Pura Gema, quiero ver videos con luz natural de las esmeraldas disponibles.',
    };
  }

  if (q.includes('disponib') || q.includes('catalogo') || q.includes('precio') || q.includes('cuanto')) {
    const available = catalogo.piezas.filter((p) => p.disponible);
    return {
      text: `Actualmente tenemos ${available.length} piezas disponibles en COP. Aquí tienes algunas destacadas (puedes abrir su ficha técnica o escribirnos por WhatsApp):`,
      pieces: available.slice(0, 4),
      whatsappText: catalogo.marca.whatsappConsultaGeneral,
    };
  }

  if (matchedPieces.length > 0) {
    return {
      text: `Encontré ${matchedPieces.length} ${matchedPieces.length === 1 ? 'pieza relacionada' : 'piezas relacionadas'} con tu búsqueda:`,
      pieces: matchedPieces.slice(0, 3),
      whatsappText:
        matchedPieces.length === 1
          ? buildPieceWhatsAppMessage(matchedPieces[0])
          : `Hola Pura Gema, estoy buscando información sobre: "${query}".`,
    };
  }

  return {
    text: 'Puedo ayudarte al instante con disponibilidad en COP, esmeraldas de Chivor y Coscuez, certificado geológico respectivo, envíos asegurados, piezas a medida o rifas tipo Lotería de Boyacá. Si prefieres atención directa, te paso con nuestro WhatsApp.',
    whatsappText: `Hola Pura Gema, tengo esta consulta desde la página web: "${query}".`,
  };
}

export function AssistantWidget({
  catalogo,
  onSelectPiece,
}: AssistantWidgetProps) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      id: 'welcome',
      sender: 'bot',
      text: `Hola, soy el asistente de ${catalogo.marca.nombre}. Todas nuestras piezas se entregan con certificado geológico respectivo. ¿En qué te puedo ayudar?`,
    },
  ]);

  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const sendMessage = (text: string) => {
    const clean = text.trim();
    if (!clean) return;

    const reply = buildBotReply(clean, catalogo);
    const stamp = Date.now();
    setMessages((prev) => [
      ...prev,
      { id: `u-${stamp}`, sender: 'user', text: clean },
      { id: `b-${stamp}`, sender: 'bot', ...reply },
    ]);
    setInput('');
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  const directWaUrl = buildWhatsAppUrl(
    catalogo.marca.whatsappNumero,
    catalogo.marca.whatsappConsultaGeneral,
  );

  return (
    <div className="assistant-root">
      {open && (
        <aside
          id="assistant-panel"
          className="assistant-panel"
          aria-label="Asistente automático de Pura Gema"
        >
          <header className="assistant-header">
            <div>
              <strong className="assistant-header__title">
                Asistente {catalogo.marca.nombre}
              </strong>
              <span className="assistant-header__sub">
                Respuesta inmediata · Handoff a WhatsApp
              </span>
            </div>
            <button
              id="assistant-close-btn"
              type="button"
              className="assistant-close"
              aria-label="Cerrar asistente"
              onClick={() => setOpen(false)}
            >
              ×
            </button>
          </header>

          <div className="assistant-messages" role="log" aria-live="polite">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`assistant-msg assistant-msg--${msg.sender}`}
              >
                <p className="assistant-msg__text">{msg.text}</p>

                {msg.pieces && msg.pieces.length > 0 && (
                  <div className="assistant-piece-list">
                    {msg.pieces.map((piece) => {
                      const status = getPieceStatusInfo(piece);
                      return (
                        <button
                          key={piece.id}
                          type="button"
                          className="assistant-piece-btn"
                          onClick={() => {
                            setOpen(false);
                            onSelectPiece(piece);
                          }}
                        >
                          <span className="assistant-piece-btn__name">
                            {piece.nombre}
                          </span>
                          <span className="assistant-piece-btn__meta">
                            {formatCop(piece.precioCop)} · {status.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}

                {msg.sender === 'bot' && msg.whatsappText && (
                  <a
                    href={buildWhatsAppUrl(
                      catalogo.marca.whatsappNumero,
                      msg.whatsappText,
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="assistant-wa-inline"
                  >
                    Continuar por WhatsApp →
                  </a>
                )}
              </div>
            ))}
            <div ref={endRef} />
          </div>

          <div className="assistant-quick">
            {QUICK_PROMPTS.map((chip) => (
              <button
                key={chip.id}
                type="button"
                className="assistant-chip"
                onClick={() => sendMessage(chip.label)}
              >
                {chip.label}
              </button>
            ))}
          </div>

          <form className="assistant-form" onSubmit={handleSubmit}>
            <label htmlFor="assistant-input" className="sr-only">
              Escribe tu pregunta
            </label>
            <input
              id="assistant-input"
              type="text"
              className="assistant-input"
              placeholder="Pregunta por Chivor, rifas, envíos..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
            <button
              id="assistant-send-btn"
              type="submit"
              className="btn btn--primary btn--small"
            >
              Enviar
            </button>
          </form>

          <a
            href={directWaUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="assistant-footer-wa"
          >
            Hablar directo por WhatsApp (
            {catalogo.marca.whatsappNumero.replace(
              /^(\d{2})(\d{3})(\d{3})(\d{4})$/,
              '+$1 $2 $3 $4',
            )}
            )
          </a>
        </aside>
      )}

      <button
        id="assistant-toggle-btn"
        type="button"
        className="assistant-fab"
        aria-expanded={open}
        aria-controls="assistant-panel"
        onClick={() => setOpen((v) => !v)}
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          aria-hidden="true"
        >
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        </svg>
        <span className="assistant-fab__label">
          {open ? 'Cerrar' : 'Asistente'}
        </span>
      </button>
    </div>
  );
}
