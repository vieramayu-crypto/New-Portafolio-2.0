import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { VIDEOS_HORIZONTALES, VIDEOS_VERTICALES } from '../data/videos';
import { VideoNube } from './VideoNube';
import { useIdioma, segun } from '../src/lib/idioma';
import { ruta } from '../src/lib/rutas';
import { crearT } from '../src/lib/textos';
import { useCercaDePantalla } from '../src/lib/cerca';

/** UNA GALERÍA DE PIEZAS: un marco, una pieza a la vez, y debajo una línea
 *  fina que dice de quién es. Nada detrás ni al lado.
 *
 *  ES UN COMPONENTE PORTÁTIL, y eso es a propósito. Lleva su propia cabecera
 *  y su propio fondo, así que se puede mover a cualquier punto de la página
 *  cambiando una línea en `HomeMain`. Mayurlin quiere repartir más vídeo por
 *  la web y todavía no ha decidido dónde; esto lo deja preparado.
 *
 *  UNA GALERÍA POR FORMATO, NO UNA PARA TODO. Primero se probó con las siete
 *  piezas en la misma lista. Es más limpio, pero ella vio el fallo: "hay que
 *  desplazarse por todos los vídeos para poder ver una pieza u otra", y el
 *  marco pegaba un salto de alto en cada cambio de formato. Ahora cada
 *  formato tiene la suya y se le pasan las piezas por `piezas`.
 */

type Formato = 'h' | 'v';

interface Pieza {
  id: string;
  formato: Formato;
  hotel: string;
  /** El nombre en inglés, sólo cuando difiere. Ver `data/videos.ts`. */
  hotelEn?: string;
  src: string;
  hotelId?: string;
}

/** Las dos listas, DERIVADAS de `data/videos.ts` y no duplicadas: añadir un
 *  vídeo allí lo mete aquí solo. */
export const PIEZAS_HORIZONTALES: Pieza[] = VIDEOS_HORIZONTALES.map((v) => ({
  id: v.id,
  formato: 'h' as Formato,
  hotel: v.hotelName,
  hotelEn: v.hotelNameEn,
  src: v.src,
  hotelId: v.hotelId,
}));

/** OJO CON EL `v.src`: no es decorativo. Desde que hay piezas que sólo
 *  existen como archivo nuestro (`archivo`, sin copia en el proveedor), una
 *  de ellas aquí dentro sería un marco apuntando a ninguna parte. Esta
 *  galería es la del proveedor, así que sólo entra lo que tiene dirección
 *  suya. */
export const PIEZAS_VERTICALES: Pieza[] = VIDEOS_VERTICALES.filter(
  (v) => !v.provisional && v.src,
).map((v) => ({
  id: v.id,
  formato: 'v' as Formato,
  hotel: v.hotel,
  src: v.src,
  hotelId: v.hotelId,
}));

const Flecha: React.FC<{ hacia: 'izq' | 'der' }> = ({ hacia }) => (
  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.3">
    <path
      d={hacia === 'izq' ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

interface GaleriaPiezasProps {
  piezas: Pieza[];
  titulo: string;
  subtitulo: string;
  /** El marfil de la casa. `alterno` usa el otro, para que dos galerías
   *  seguidas no se lean como un solo bloque interminable. */
  alterno?: boolean;
  /** El nombre con el que se puede enlazar la sección desde fuera, por
   *  ejemplo `videos-de-marca`. Pedido de Mayurlin: "necesito que las
   *  secciones de vídeos tengan su propio nombre, para yo poder copiar el
   *  enlace directo de esa sección para compartir, sin que la persona tenga
   *  que bajar hasta ellas". Quien aterriza con ese nombre en la dirección
   *  cae aquí directamente; lo coloca el efecto de llegada de `App.tsx`. */
  ancla?: string;
  /** Pinta el botón de sonido en las piezas HORIZONTALES de esta galería.
   *  Lo activa `VideoShowcase` para la galería grande de Inicio y nadie
   *  más. Los verticales nunca lo llevan, aunque esta galería los admita:
   *  petición expresa de Mayurlin. */
  conSonido?: boolean;
}

export const GaleriaPiezas: React.FC<GaleriaPiezasProps> = ({
  piezas: PIEZAS,
  titulo,
  subtitulo,
  alterno,
  conSonido,
  ancla,
}) => {
  const { idioma } = useIdioma();
  const t = crearT(idioma);
  const total = PIEZAS.length;

  /* EL REPRODUCTOR NO EXISTE HASTA QUE LA GALERÍA SE ACERCA.
   *
   *  Esto era lo más caro de toda la web y no se veía. Las dos galerías
   *  montaban su reproductor NADA MÁS ABRIR la página, aunque vivan a seis y
   *  a once pantallas de distancia: dos marcos de otro dominio descargando
   *  vídeo mientras el móvil todavía está trayendo la foto del hero y el
   *  código de la web. Medido: dos reproductores en marcha con la página
   *  recién abierta y sin que nadie hubiera bajado nada.
   *
   *  Ahora esperan su turno, como ya hacían los mosaicos de hotel y la banda
   *  de respiro. Ver `src/lib/cerca.ts`. */
  const marcoRef = useRef<HTMLDivElement>(null);
  const cerca = useCercaDePantalla(marcoRef);

  /* TRES ÍNDICES, NO UNO, Y AHÍ ESTÁ TODO EL ARREGLO DEL PARPADEO NEGRO.
   *
   *  Antes el marco montaba un reproductor nuevo en cada flecha y tiraba el
   *  anterior. Entre las dos cosas el hueco quedaba a negro mientras el
   *  reproductor nuevo se construía y pedía el primer trozo de película.
   *  Mayurlin: "la pantalla se pone negra... es molesto".
   *
   *  NO SE PUEDE ARREGLAR MANDÁNDOLE AL REPRODUCTOR QUE EMPIECE. El vídeo
   *  está en otro dominio y el navegador no deja tocar nada dentro de ese
   *  marco: ni `play()`, ni saber si ya va. Lo único que llega de fuera es el
   *  `load` del `<iframe>`.
   *
   *  Así que en vez de acelerar la carga, se TAPA: la pieza nueva se monta
   *  DEBAJO, invisible, y sólo se descubre cuando ya está cargada. Mientras
   *  tanto sigue viéndose la anterior. Nunca hay negro.
   *
   *  - `i`        adónde vas. Cambia en el clic, sin esperar a nadie, y es lo
   *               que mueve la regla de piezas: la respuesta es inmediata.
   *  - `visible`  lo que se está viendo de verdad. Manda en el marco y en la
   *               firma, para que el nombre nunca vaya por delante de su
   *               vídeo.
   *  - `saliente` la que se va, viva un momento más por debajo para que el
   *               relevo sea un fundido y no un corte. */
  const [i, setI] = useState(0);
  const [visible, setVisible] = useState(0);
  const [saliente, setSaliente] = useState<string | null>(null);
  const [sentido, setSentido] = useState(1);

  const pieza = PIEZAS[visible];
  const entrante = i !== visible ? PIEZAS[i] : null;

  /** Del `load` del marco a descubrirlo. `load` dice que la página del
   *  reproductor está puesta, no que haya pintado el primer fotograma; este
   *  respiro cubre esa diferencia. */
  const RESPIRO = 280;
  /** Red de seguridad: si `load` no llegara nunca -- marco bloqueado, red
   *  caída -- se pasa igual. Vale más una pieza a medio cargar que una
   *  flecha que no hace nada. */
  const TOPE = 2600;
  /** Lo que dura el fundido, y lo que la saliente aguanta por debajo. */
  const FUNDIDO = 420;

  const relevo = useRef<number | null>(null);
  const pasar = () => {
    if (relevo.current) window.clearTimeout(relevo.current);
    relevo.current = window.setTimeout(() => {
      setSaliente(PIEZAS[visible]?.id ?? null);
      setVisible(i);
    }, RESPIRO);
  };

  useEffect(() => {
    if (i === visible) return;
    const tope = window.setTimeout(() => {
      setSaliente(PIEZAS[visible]?.id ?? null);
      setVisible(i);
    }, TOPE);
    return () => {
      window.clearTimeout(tope);
      if (relevo.current) window.clearTimeout(relevo.current);
    };
  }, [i, visible]);

  // La saliente se retira cuando el fundido ya la ha tapado.
  useEffect(() => {
    if (!saliente) return;
    const t = window.setTimeout(() => setSaliente(null), FUNDIDO);
    return () => window.clearTimeout(t);
  }, [saliente]);

  const ir = (delta: number) => {
    setSentido(delta);
    setI((n) => (n + delta + total) % total);
  };

  if (!pieza) return null;

  /* Qué reproductores hay montados en este instante: el que se ve, el que se
     va (un momento) y el que viene (invisible). Van con `key` por id, así que
     al ascender la entrante React NO la vuelve a montar -- sólo le cambia la
     opacidad. Si se remontara, el trabajo de precarga se tiraría a la basura
     y volvería el negro. */
  const montadas = [
    saliente ? PIEZAS.find((p) => p.id === saliente) : null,
    pieza,
    entrante,
  ].filter((p): p is Pieza => Boolean(p) && p!.id !== undefined);
  const unicas = montadas.filter((p, n) => montadas.findIndex((q) => q.id === p.id) === n);

  /* EL TAMAÑO SALE DE DOS TOPES, NO DE UNO.
     Primero se probó con el marco a un alto fijo y la pieza a `h-full` con su
     proporción: en móvil el horizontal salía de 960 px de ancho sobre una
     pantalla de 390 y se desbordaba. Con `min(100%, alto * proporción)` el
     ancho nunca pasa del contenedor y el alto nunca pasa de `--alto`, así que
     los dos formatos entran enteros en cualquier pantalla sin deformarse.

     Y el marco NO tiene alto fijo: se adapta a la pieza y Framer anima el
     cambio con `layout`. Con alto fijo, un horizontal en móvil dejaba 330 px
     de nada arriba y abajo -- justo el hueco vacío que ella ya había
     rechazado antes en esta misma sección. */
  const proporcion = pieza.formato === 'v' ? 9 / 16 : 16 / 9;

  return (
    <section
      id={ancla}
      className={`relative w-full pb-20 pt-16 md:pb-28 md:pt-24 ${
        alterno ? 'bg-[#f5f3ed]' : 'bg-[#fbfaf6]'
      }`}
    >
      <div className="mx-auto max-w-6xl px-6 md:px-12">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.7, ease: 'easeOut' }}
          className="mb-10 text-center md:mb-14"
        >
          <h2 className="mx-auto max-w-[20ch] font-serif text-3xl leading-[1.15] text-[#1a1918] md:max-w-none md:text-5xl">
            {titulo}
          </h2>
          <p className="mx-auto mt-4 max-w-[46ch] text-[14px] leading-[1.7] text-[#5a5854] md:mt-5 md:text-sm">
            {subtitulo}
          </p>
        </motion.div>

      </div>

      {/* UN 15% MÁS GRANDE, pedido de Mayurlin.
          EL MARCO SALE DEL CONTENEDOR DE LA SECCIÓN, a propósito. El tamaño de
          la pieza sale de DOS topes -- el alto y el ancho -- y en escritorio el
          horizontal ya estaba tocando el ancho del `max-w-6xl`: subiendo sólo
          `--alto` no se movía ni un píxel. Medido: seguía en 1056x594.

          La cabecera y el pie se quedan en `max-w-6xl` porque un titular a
          1.216 px se lee peor y las flechas del pie se irían a los extremos.
          Crece sólo la pieza, que es lo que ella quiere ver más grande.

          El ancho lleva su propio tope contra el viewport y no un margen
          negativo: con `-mx-20`, entre 1.152 y 1.216 px de pantalla el marco
          se salía y el `overflow-x-clip` de Inicio le habría cortado los
          bordes en silencio.

          Medido antes/después a 1440x900: horizontal 1056x594 → 1216x684,
          vertical 365x648 → 420x747. En móvil el horizontal NO crece: ya iba
          de lado a lado (342 de 390) y lo único que quedaba era comerse el
          margen. El vertical sí: 294x523 → 337x599. */}
      <div className="mx-auto w-[min(1216px,calc(100vw-3rem))]">
        <motion.div
          layout
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="flex justify-center [--alto:71svh] md:[--alto:83svh]"
        >
          {/* EL MARCO ES UNA PILA, NO UN SITIO. Las piezas montadas se apilan
              todas en el mismo hueco y lo que decide cuál se ve es la
              opacidad, nunca montar o desmontar. Por eso el relevo no tiene
              negro: la entrante ya está cargada y corriendo por debajo cuando
              se descubre, y la saliente aguanta el fundido por detrás.

              Se acabó el `AnimatePresence` con desplazamiento lateral que
              había aquí: para deslizar hay que sacar una y meter otra, y
              sacarla es tirar el reproductor. El fundido cuesta un marco de
              más durante medio segundo; el deslizamiento costaba el parpadeo
              en cada flecha. */}
          <div
            ref={marcoRef}
            className="relative"
            style={{
              aspectRatio: `${proporcion}`,
              width: `min(100%, calc(var(--alto) * ${proporcion}))`,
            }}
          >
            {cerca && unicas.map((p) => {
              const esVisible = p.id === pieza.id;
              const esSaliente = p.id === saliente && !esVisible;
              return (
                <motion.div
                  key={p.id}
                  initial={{ opacity: esVisible ? 1 : 0 }}
                  animate={{ opacity: esVisible || esSaliente ? 1 : 0 }}
                  transition={{ duration: FUNDIDO / 1000, ease: 'easeInOut' }}
                  style={{ zIndex: esVisible ? 2 : esSaliente ? 1 : 0 }}
                  className="absolute inset-0 overflow-hidden rounded-[10px] bg-[#1a1918] shadow-[0_30px_80px_-30px_rgba(26,25,24,0.55)]"
                >
                  <div className="h-full [&>div]:h-full [&_iframe]:h-full">
                    <VideoNube
                      src={p.src}
                      proporcion={p.formato === 'v' ? '177.778%' : '56.25%'}
                      className="h-full"
                      alCargar={p.id === entrante?.id ? pasar : undefined}
                      conSonido={conSonido && p.formato !== 'v'}
                    />
                  </div>
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      </div>

      <div className="mx-auto max-w-6xl px-6 md:px-12">
        {/* EL PIE: QUIÉN ES, Y NADA MÁS.
            Debajo del nombre había un rótulo que decía de qué iba la pieza, y
            Mayurlin lo quitó con un argumento que vale para toda la web:
            "sus títulos hacen alusión al espacio... habitación, spa, azotea.
            Eso es obvio. No entiendo qué valor tiene para una encargada de
            marketing. Si este nombre no aporta nada... mejor eliminarlo".

            Tenía razón. Era una cartela de museo: describía lo que el ojo
            acababa de ver, y gastaba en lo obvio el único hueco donde se
            podía decir algo. Si algún día hay algo que SÍ aporte (que el
            hotel publicó la pieza, o la decisión que hay detrás de ella),
            este es su sitio. Mientras no lo haya, va vacío. */}
        <div className="mt-7 flex items-center justify-between gap-4 md:mt-9">
          <button
            onClick={() => ir(-1)}
            aria-label={t('piezaAnterior')}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[#1a1918] transition-colors duration-300 hover:bg-[#1a1918]/[0.06]"
          >
            <Flecha hacia="izq" />
          </button>

          <div className="min-w-0 flex-1 text-center">
            <AnimatePresence mode="wait">
              <motion.div
                key={pieza.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.28, ease: 'easeOut' }}
              >
                {/* `nombre` resuelve el idioma una vez; ver `hotelEn` arriba. */}
                {pieza.hotelId ? (
                  <Link
                    to={ruta(idioma, 'trabajo', pieza.hotelId)}
                    className="font-serif text-lg text-[#1a1918] underline-offset-4 hover:underline md:text-2xl"
                  >
                    {segun(idioma, pieza.hotel, pieza.hotelEn ?? pieza.hotel)}
                  </Link>
                ) : (
                  <div className="font-serif text-lg text-[#1a1918] md:text-2xl">{segun(idioma, pieza.hotel, pieza.hotelEn ?? pieza.hotel)}</div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          <button
            onClick={() => ir(1)}
            aria-label={t('piezaSiguiente')}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[#1a1918] transition-colors duration-300 hover:bg-[#1a1918]/[0.06]"
          >
            <Flecha hacia="der" />
          </button>
        </div>

        {/* LA REGLA DE PIEZAS. No son puntos: son marcas de distinto ancho
            según el formato -- anchas las horizontales, estrechas las
            verticales -- así que el índice dice de un vistazo qué hay en la
            galería y en qué formato, sin una sola palabra. */}
        <div className="mt-8 flex items-center justify-center gap-2 md:mt-10">
          {PIEZAS.map((p, n) => (
            <button
              key={p.id}
              onClick={() => {
                setSentido(n > i ? 1 : -1);
                setI(n);
              }}
              aria-label={`${t('verPieza')} ${segun(idioma, p.hotel, p.hotelEn ?? p.hotel)}`}
              aria-current={n === i}
              className={`h-[3px] rounded-full transition-all duration-300 ${
                p.formato === 'h' ? 'w-9' : 'w-4'
              } ${n === i ? 'bg-[#1a1918]' : 'bg-[#1a1918]/20 hover:bg-[#1a1918]/40'}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
};
