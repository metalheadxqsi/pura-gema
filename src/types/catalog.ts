export type CategoriaJoya =
  | 'esmeraldas'
  | 'oro-laminado-18k'
  | 'oro-macizo-18k'
  | 'rifas';

export interface JoyaItem {
  id: string;
  nombre: string;
  categoria: CategoriaJoya;
  precioCop: number;
  disponible: boolean;
  enRifa: boolean;
  quilates: string;
  origen: string;
  tratamiento: string;
  material: string;
  pesoGramos: number;
  imagenes: string[];
  descripcionCorta: string;
  whatsappMensaje: string;
}

export interface MarcaConfig {
  nombre: string;
  subtitulo: string;
  whatsappNumero: string;
  ciudad: string;
  correo: string;
  instagram: string;
  whatsappConsultaGeneral: string;
}

export interface HeroConfig {
  etiqueta: string;
  titulo: string;
  descripcion: string;
  ctaCatalogo: string;
  ctaWhatsapp: string;
  imagen: string;
  imagenPie: string;
}

export interface RifaSeccionConfig {
  titulo: string;
  descripcion: string;
  referenciaLoteria: string;
  avisoTransparencia: string;
}

export interface PersonalizadasConfig {
  etiqueta: string;
  titulo: string;
  descripcion: string;
  puntos: string[];
  imagen: string;
  ctaTexto: string;
  whatsappMensaje: string;
}

export interface PilarConfianza {
  titulo: string;
  detalle: string;
  notaTecnica: string;
}

export interface ConfianzaConfig {
  titulo: string;
  subtitulo: string;
  pilares: PilarConfianza[];
  notaEnvios: string;
  notaGarantia: string;
}

export interface CatalogoData {
  marca: MarcaConfig;
  hero: HeroConfig;
  secciones: {
    rifa: RifaSeccionConfig;
    personalizadas: PersonalizadasConfig;
    confianza: ConfianzaConfig;
  };
  piezas: JoyaItem[];
}

export const CATEGORIAS_META: Record<
  CategoriaJoya,
  { label: string; descripcion: string }
> = {
  esmeraldas: {
    label: 'Esmeraldas',
    descripcion: 'Gemas sueltas y cristales naturales de Chivor y Coscuez',
  },
  'oro-macizo-18k': {
    label: 'Oro macizo 18k',
    descripcion: 'Alta joyería en oro ley 750 con esmeraldas de Boyacá',
  },
  'oro-laminado-18k': {
    label: 'Oro laminado 18k',
    descripcion: 'Piezas cotidianas con recubrimiento 18k y gemas naturales',
  },
  rifas: {
    label: 'Rifas',
    descripcion: 'Dinámica transparente asociada a la Lotería de Boyacá',
  },
};
