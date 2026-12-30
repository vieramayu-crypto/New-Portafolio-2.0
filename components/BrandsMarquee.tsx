import React, { useEffect, useRef, useState } from 'react';
import { useSiteContent } from '../src/lib/content';
import { useIdioma, segun } from '../src/lib/idioma';

/* TODAS PESAN LO MISMO. Mayurlin: "da la impresión de que Honeymoon Petra
 *  Villas sea más importante que Terra Dominicata... debemos hacer que todos
 *  tengan el mismo peso en cuanto a tonalidad y grosor, para que aunque se
 *  diferencien en tipografía, la diferencia no sea tan drástica".
 *
 *  Tenía razón y era medible: los grosores iban de 400 a 700, así que una
 *  marca en negrita se leía como cliente principal y una en cursiva fina como
 *  relleno. Ahora NINGUNA pasa de 500, y eso vale para las que vengan.
 *
 *  LAS MAYÚSCULAS SANS VAN UN TAMAÑO POR DEBAJO, y no es un descuido: con el
 *  mismo cuerpo ponen bastante más tinta que una serif en caja baja, porque
 *  todas sus letras ocupan la altura completa. Bajarlas un escalón es lo que
 *  iguala el peso ÓPTICO, que es lo que el ojo compara. El color ya era común
 *  para todas, lo pone el contenedor. */
const ELEGANT = 'font-serif italic tracking-wide text-2xl md:text-3xl';
const SANS_BOLD_UPPER = 'font-sans font-normal uppercase tracking-wide text-lg md:text-xl';
const SANS_MEDIUM_UPPER = 'font-sans font-normal uppercase tracking-[0.1em] text-lg md:text-xl';
const SERIF_WIDE = 'font-serif tracking-[0.15em] text-2xl md:text-3xl';
const SERIF_SEMI = 'font-serif tracking-wide text-2xl md:text-3xl';

/** `subEn` SOLO DONDE EL SUBTITULO CAMBIA DE IDIOMA. Santorini, Menorca,
 *  Mallorca o Sóller se escriben igual en los dos; Lisboa no, y la propiedad
 *  se presenta como InterContinental Lisbon en su web inglesa. */
/** `destacada` parte la lista en dos tiras que NO se repiten. Arriba, bajo
 *  el hero, van las que esta web puede demostrar: las nueve con galería
 *  propia, Stic Urban (tiene tres piezas verticales en Inicio y no estaba en
 *  ninguna lista, que era la única incoherencia real) y las cadenas que dan
 *  respaldo de grupo. Abajo va el resto, que son propiedades con las que se
 *  ha trabajado pero que no tienen galería aquí. Mayurlin: "arriba lo más
 *  importante, incluido el que tenemos en nuestro propio portafolio, y abajo
 *  el resto. Lo que sí es importante es que deberían estar todas". */
const BRANDS: { name: string; sub?: string; subEn?: string; className: string; destacada?: boolean }[] = [
  { destacada: true, name: 'The Ritz-Carlton', className: SERIF_WIDE },
  { destacada: true, name: 'InterContinental', sub: 'LISBOA', subEn: 'LISBON', className: SERIF_SEMI },
  { destacada: true, name: 'Holiday Inn Express', className: SANS_MEDIUM_UPPER },
  { destacada: true, name: 'numa', className: 'font-sans font-normal lowercase text-2xl md:text-3xl' },
  { destacada: true, name: 'Dolce', sub: 'BARCELONA RESORT', className: SERIF_WIDE },
  { destacada: true, name: 'Hotel Gold River', sub: 'PORTAVENTURA WORLD', className: SERIF_SEMI },
  { destacada: true, name: 'Vestige Collection', className: ELEGANT },
  { destacada: true, name: 'GPRO Valparaíso Palace & Spa', className: ELEGANT },
  { destacada: true, name: 'Honeymoon Petra Villas', sub: 'SANTORINI', className: SANS_MEDIUM_UPPER },
  { destacada: true, name: 'Terra Dominicata', className: 'font-serif italic text-2xl md:text-3xl' },
  { destacada: true, name: 'Deltapark Vitalresort', className: ELEGANT },
  { destacada: true, name: 'District Hive', className: SANS_BOLD_UPPER },
  { name: 'Villa Venecia', className: ELEGANT },
  { name: 'Portixol', sub: 'MALLORCA', className: SERIF_WIDE },
  { name: 'Carema Hotels', sub: 'MENORCA', className: SANS_MEDIUM_UPPER },
  { name: 'Lago Resort', sub: 'MENORCA', className: SERIF_SEMI },
  { name: 'Bluesea Hotels', className: SANS_BOLD_UPPER },
  { destacada: true, name: 'Welmoon Villas', className: ELEGANT },
  { destacada: true, name: 'Hotel Espléndido', sub: 'SÓLLER', className: SERIF_WIDE },
  { name: 'Casa Marquina', className: 'font-serif italic text-2xl md:text-3xl' },
  { name: 'Costa Mágica', sub: 'TENERIFE', className: ELEGANT },
  { name: 'COEO', sub: 'STAY & SHARE', className: SANS_BOLD_UPPER },
  { destacada: true, name: 'Stic Urban', className: SANS_BOLD_UPPER },
  { name: 'Villa Retiro', className: ELEGANT },
  { name: 'Hort de Nal', sub: 'ELCHE', className: SERIF_WIDE },
  { name: 'La Guarida', sub: 'LUGÁS', className: ELEGANT },
  { name: 'Mirador de Pideago', sub: 'BOLEA', className: SERIF_SEMI },
  { name: 'Glamping do Mar', sub: 'BAIONA', className: SANS_MEDIUM_UPPER },
  { name: 'Hotel Plenamar', className: SERIF_WIDE },
  { name: 'Cala Lanuza Suites', className: SANS_MEDIUM_UPPER },
  { name: 'Casa del Encanto', className: 'font-serif italic text-2xl md:text-3xl' },
  { name: 'La Dehesa Experiences', className: SANS_BOLD_UPPER },
  { name: 'Domo Suites', className: SANS_MEDIUM_UPPER },
  { name: 'Etti Paradise', className: ELEGANT },
  { name: 'Cal Rossa', sub: 'TAÚS', className: SERIF_SEMI },
];

const BrandLogo: React.FC<{ brand: (typeof BRANDS)[number]; menudo?: boolean }> = ({ brand, menudo }) => {
  const { idioma } = useIdioma();
  const sub = brand.sub && segun(idioma, brand.sub, brand.subEn ?? brand.sub);
  return (
    <div
      className={`flex shrink-0 flex-col items-center justify-center text-[#1a1918]/70 ${
        menudo ? 'px-6 md:px-8' : 'px-10 md:px-14'
      }`}
    >
      <span className={brand.className}>{brand.name}</span>
      {/* En la tira de arriba el subtítulo no va: esa cinta tiene que leerse
          de un vistazo, y una segunda línea en cada marca la convierte en un
          bloque de texto. Abajo sí, que ahí hay sitio. */}
      {sub && !menudo && (
        <span className="mt-1 text-[11px] font-sans uppercase tracking-[0.3em] text-[#5a5854]">{sub}</span>
      )}
    </div>
  );
};

interface BrandsMarqueeProps {
  /** Qué mitad de la lista pintar. `destacadas` son las que esta web puede
   *  demostrar y las cadenas que dan respaldo; `resto`, las demás. Las dos
   *  juntas son las 35 propiedades, sin que ninguna se repita. Sin valor,
   *  salen todas (Proyectos y Contacto). */
  grupo?: 'destacadas' | 'resto';
  /** Pinta solo la tira, sin la cabecera de trayectoria y a tamaño menudo.
   *  Es la de debajo del hero: ahí apoya la cifra de 35+ propiedades con un
   *  vistazo, y el bloque de texto de trayectoria sigue viviendo abajo, una
   *  sola vez. */
  soloCinta?: boolean;
}

/* Píxeles por segundo. Antes la duración era fija (77,6 s por vuelta), así
 *  que la cinta de 15 marcas corría más despacio que la de 20 sin que nadie
 *  lo decidiera. En píxeles por segundo las dos van igual. */
const VELOCIDAD = 40;

/* Cuántas veces se repite la lista. Hacen falta DOS como mínimo: con el
 *  desplazamiento siempre dentro de una copia, la segunda es la que rellena
 *  lo que entra por la derecha. La tercera es margen por si una cinta corta
 *  cabe entera en una pantalla ancha, que es cuando dos se quedan sin
 *  material y aparece el hueco. */
const COPIAS = 3;

export const BrandsMarquee: React.FC<BrandsMarqueeProps> = ({ grupo, soloCinta }) => {
  const ventana = useRef<HTMLDivElement>(null);
  const pista = useRef<HTMLDivElement>(null);
  const unaCopia = useRef<HTMLDivElement>(null);
  const [arrastrando, setArrastrando] = useState(false);
  const { milestones } = useSiteContent();
  const brands =
    grupo === 'destacadas'
      ? BRANDS.filter((b) => b.destacada)
      : grupo === 'resto'
        ? BRANDS.filter((b) => !b.destacada)
        : BRANDS;

  /* EL BUCLE NO TIENE PRINCIPIO NI FINAL, Y ESO OBLIGA A UN SOLO MECANISMO.
   *
   *  Antes había dos a la vez y se peleaban: la animación de CSS movía la
   *  tira con `transform` mientras el arrastre movía el contenedor con
   *  `scrollLeft`. Los dos desplazamientos se sumaban, así que al arrastrar
   *  hasta el extremo el contenido ya estaba corrido otro tanto por el
   *  `transform` y detrás no quedaba nada. Eso era el hueco en blanco que
   *  Mayurlin veía al final, con la cinta parándose en seco.
   *
   *  Ahora manda una sola cosa: `x`, los píxeles que la tira lleva corridos.
   *  El tiempo la empuja y el dedo la empuja, pero los dos escriben en la
   *  misma variable, y al pintar se le aplica el módulo del ancho de UNA
   *  copia. Como las copias son idénticas, volver de golpe al principio es
   *  invisible: no hay extremo al que llegar, ni arrastrando. */
  const x = useRef(0);
  const anchoCopia = useRef(0);
  const dedo = useRef({ activo: false, ultimo: 0 });

  useEffect(() => {
    const medir = () => {
      anchoCopia.current = unaCopia.current?.getBoundingClientRect().width ?? 0;
    };
    medir();

    /* La medida cambia cuando cargan las tipografías y al girar el móvil. Sin
       esto, la primera medida (con la fuente de reserva) se queda fija y el
       salto del bucle deja de ser invisible. */
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(medir) : null;
    if (ro && unaCopia.current) ro.observe(unaCopia.current);
    if (typeof document !== 'undefined' && 'fonts' in document) {
      (document as Document & { fonts: FontFaceSet }).fonts.ready.then(medir).catch(() => {});
    }

    const quieto =
      typeof window !== 'undefined' &&
      !!window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let marco = 0;
    let anterior = 0;
    const paso = (ahora: number) => {
      if (!anterior) anterior = ahora;
      /* Un tope al salto: al volver de otra pestaña el navegador entrega un
         delta enorme y la cinta pegaría un brinco de varias pantallas. */
      const dt = Math.min(100, ahora - anterior) / 1000;
      anterior = ahora;
      const w = anchoCopia.current;
      if (w > 0) {
        if (!dedo.current.activo && !quieto) x.current += VELOCIDAD * dt;
        x.current = ((x.current % w) + w) % w;
        if (pista.current) pista.current.style.transform = `translate3d(${-x.current}px,0,0)`;
      }
      marco = requestAnimationFrame(paso);
    };
    marco = requestAnimationFrame(paso);
    return () => {
      cancelAnimationFrame(marco);
      ro?.disconnect();
    };
  }, [brands.length]);

  const alPulsar = (e: React.PointerEvent<HTMLDivElement>) => {
    dedo.current = { activo: true, ultimo: e.clientX };
    setArrastrando(true);
    ventana.current?.setPointerCapture(e.pointerId);
  };

  const alMover = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dedo.current.activo) return;
    x.current -= e.clientX - dedo.current.ultimo;
    dedo.current.ultimo = e.clientX;
    /* El módulo lo pone el bucle de pintado, así que arrastrar tampoco tiene
       tope: se puede seguir tirando en cualquiera de los dos sentidos. */
  };

  const alSoltar = (e: React.PointerEvent<HTMLDivElement>) => {
    dedo.current.activo = false;
    setArrastrando(false);
    ventana.current?.releasePointerCapture(e.pointerId);
  };

  return (
    <div
      className={`relative left-1/2 right-1/2 -mx-[50vw] w-screen overflow-hidden ${
        soloCinta ? 'bg-[#fbfaf6] py-5 md:py-6' : 'bg-white py-8 md:py-10'
      }`}
    >
      {/* El carrusel era el unico bloque de Inicio que entraba en seco. Y sin
          rotulo, los 22 nombres se leen como una lista suelta: nadie ata que
          Ritz-Carlton es Marriott, que InterContinental y Holiday Inn Express
          son los dos IHG. Esta cabecera nombra los grupos y rescata la linea
          de clientes recurrentes, que llevaba escrita en el contenido sin
          pintarse en ninguna parte.
          WYNDHAM YA NO SE NOMBRA, y no es un descuido: Mayurlin lo quito de
          la linea y de la ficha de Google. El logo de Dolce sigue en la tira
          porque ella no pidio quitarlo, solo la mencion al grupo.
          "Properties within" y no "clients": son propiedades dentro de esos
          grupos, no contratos con la corporacion. */}
      {/* `text-balance` reparte las lineas en vez de llenar cada una hasta el
          borde: sin el, la medida justa partia "IHG Hotels & / Resorts" y
          "Numa Group (3 / properties)" por la mitad del nombre. */}
      {/* El contenedor es 4xl por la linea de recurrentes, que necesita ~780px
          para caber en una sola: la frase de grupos se queda estrecha con su
          propio ancho y sigue centrada. */}
      {/* LA CABECERA NO SE DUPLICA. El rótulo de trayectoria, la frase de
          grupos y la línea de clientes recurrentes viven una sola vez, abajo.
          Arriba va la tira sola: si subiera también el texto, Inicio diría
          dos veces lo mismo en la misma página. */}
      {!soloCinta && (
      <div className="mx-auto mb-11 max-w-4xl px-6 text-center md:mb-16 md:px-12">
        <span className="font-sans text-[11px] uppercase tracking-[0.3em] text-[#5a5854] md:text-xs">
          {milestones.eyebrow}
        </span>
        <p className="mx-auto mt-5 max-w-[46ch] text-balance font-serif text-[18px] font-light leading-[1.5] text-[#1a1918] md:mt-6 md:max-w-[62ch] md:text-[22px] md:leading-[1.45]">
          {milestones.affiliations}
        </p>
        <p className="mx-auto mt-4 max-w-[52ch] text-balance font-sans text-[12px] leading-relaxed text-[#5a5854] md:mt-5 md:max-w-none md:text-xs">
          {milestones.footnote}
        </p>
      </div>
      )}

      <div
        ref={ventana}
        onPointerDown={alPulsar}
        onPointerMove={alMover}
        onPointerUp={alSoltar}
        onPointerCancel={alSoltar}
        onPointerLeave={alSoltar}
        className={`no-scrollbar select-none overflow-hidden ${arrastrando ? 'cursor-grabbing' : 'cursor-grab'} ${
          soloCinta ? '[&_span]:!text-[13px] md:[&_span]:!text-[15px]' : ''
        }`}
        /* `pan-y`, no `none`: el dedo que sube o baja tiene que poder seguir
           desplazando la página aunque empiece encima de la cinta. */
        style={{ touchAction: 'pan-y' }}
      >
        <div ref={pista} className="flex w-max whitespace-nowrap will-change-transform">
          {Array.from({ length: COPIAS }, (_, copia) => (
            <div
              key={copia}
              ref={copia === 0 ? unaCopia : undefined}
              aria-hidden={copia > 0}
              className="flex items-center"
            >
              {brands.map((brand) => (
                <BrandLogo key={`${copia}-${brand.name}`} brand={brand} menudo={soloCinta} />
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
