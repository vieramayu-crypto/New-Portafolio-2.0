import React, { useEffect, useRef, useState } from 'react';
import { segun, useIdioma } from '../src/lib/idioma';
import { crearT } from '../src/lib/textos';
import { useGeneracionDeVideo } from '../src/lib/regreso';

/**
 * Vídeo del servicio en la nube de Mayurlin.
 *
 * ESTE COMPONENTE ES, A PROPÓSITO, EL CÓDIGO QUE DA EL PROVEEDOR. NADA MÁS.
 *
 * Historial, para no repetirlo: se le fueron añadiendo capas -- montar el
 * iframe con un IntersectionObserver, sondear la dirección con fetch antes de
 * cargarla, bloquear los toques, duplicar el iframe para móvil y escritorio, y
 * por último añadirle `playsinline=1` a la dirección. Cada capa tenía su
 * motivo y cada capa lo dejó peor, hasta que dejó de reproducirse en todos los
 * navegadores. Ninguna estaba verificada contra el servicio real, porque desde
 * el entorno de desarrollo no hay acceso a dominios externos.
 *
 * Así que la línea base vuelve a ser la del proveedor, literal:
 *
 *   <div style="padding:56.25% 0 0 0;position:relative;width:100%;">
 *     <iframe style="position:absolute;top:0;left:0;width:100%;height:100%;"
 *       allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture; web-share"
 *       allowfullscreen frameborder="0"
 *       referrerpolicy="strict-origin-when-cross-origin"
 *       src="..."></iframe>
 *   </div>
 *
 * Lo que se conserva de ese código, sin tocar:
 *
 *   - LA DIRECCIÓN, tal cual. No se le añade ni se le quita un parámetro.
 *     Los ajustes de reproducción (autoplay, loop, muted) se configuran en el
 *     panel del servicio y viajan en la dirección que él genera.
 *   - Los atributos `allow`, `allowFullScreen`, `frameBorder` y
 *     `referrerPolicy`, con los mismos valores.
 *   - La caja de proporción por `padding` y el iframe absoluto al 100%.
 *
 * Dos diferencias, y las dos están FUERA del iframe, así que no pueden afectar
 * a la reproducción:
 *
 *   - `title` es genérico en vez del nombre del archivo, que decía
 *     "MASTER 4K SDR — H265 10BIT" y se publicaba en el HTML.
 *   - `proporcion` permite una caja distinta de 16:9 sin tocar nada más.
 *
 * SI HAY QUE RECORTAR (el fondo de Inicio, que va a sangre completa), se
 * recorta el CONTENEDOR desde fuera, nunca deformando el iframe.
 *
 * EL RECORTE DE SEGURIDAD (`recorte`): unos pocos píxeles que se comen por los
 * cuatro lados. Mayurlin vio una línea negra de unos 4 px en el borde de
 * arriba, en Inicio y en la galería. Medido aquí: la caja es 16:9 exacta
 * (1600,02 x 900) y el iframe la cubre con 0 px de hueco en los cuatro bordes,
 * a 1x y a 2x. O sea que la línea la pinta el reproductor DENTRO del iframe, y
 * desde fuera de un marco de otro dominio no se puede ni mirar ni corregir.
 * Ella comprobó además que el archivo no la tiene.
 *
 * Así que se tapa, que es lo que hace cualquier reproductor de televisión: el
 * iframe crece unos píxeles y el contenedor recorta el sobrante. Crece EN
 * PROPORCIÓN -- y la proporción es la de ESTA caja, no una fija: ver el
 * cálculo de `rx` más abajo, que es justo lo que estaba mal para los
 * verticales. Así la imagen no se deforma: sólo se pierde ese par de píxeles
 * de borde. A 900 px de alto, 4 px son un 0,9%: invisible.
 *
 * Y NO CRECER EN PROPORCIÓN NO ES UN DETALLE ESTÉTICO. El reproductor de
 * dentro respeta la forma del vídeo: si el iframe no la tiene, centra la
 * imagen y rellena lo que sobra con sus propias barras. Eso es lo que dejaba
 * una línea negra fina en el borde de los verticales.
 *
 * REGLA PARA LOS PRÓXIMOS VÍDEOS: pegar la dirección y ya. Si algo no se
 * reproduce, se mira en el panel del servicio antes que en este archivo.
 */
/** Cuántos píxeles de borde se comen por defecto. Un solo número para todos
 *  los vídeos de la web: si mañana el reproductor deja de pintar esa línea, se
 *  pone a 0 aquí y se acabó. */
const RECORTE_POR_DEFECTO = 5;

/* EL SONIDO SE PIDE POR MENSAJE, NO TOCANDO EL MARCO NI LA DIRECCIÓN.
 *
 *  Leer arriba el historial de este archivo antes de añadir nada: cada capa
 *  que se le puso al iframe lo dejó peor. Esto NO es una capa más. El marco,
 *  sus atributos y su dirección se quedan exactamente igual; lo único que se
 *  añade es un botón que es HERMANO del iframe y un `postMessage`.
 *
 *  El reproductor de Livid habla player.js, que es el estándar abierto de
 *  Embedly: se le manda un JSON con `context: 'player.js'` y un método, y él
 *  responde. Así se puede silenciar y volver a dar sonido SIN recargar el
 *  marco, que es lo que pasaría si se cambiara un parámetro de la dirección.
 *  No hace falta ninguna librería: el protocolo es este JSON y nada más.
 *
 *  LO QUE NO SE PUEDE SABER DESDE AQUÍ: si de verdad está sonando. El vídeo
 *  vive en otro dominio. El botón refleja lo último que se ha PEDIDO, no lo
 *  que ocurre dentro. Es lo honesto que se puede hacer.
 *
 *  Sin verificar contra el servicio real: desde este entorno el dominio del
 *  reproductor está bloqueado. Si el botón no responde en un navegador de
 *  verdad, el primer sitio donde mirar es el plan contratado en Livid, no
 *  este archivo. */
function pedirAlReproductor(marco: HTMLIFrameElement | null, metodo: string, valor?: unknown) {
  const v = marco?.contentWindow;
  if (!v) return;
  try {
    v.postMessage(
      JSON.stringify({
        context: 'player.js',
        version: '0.0.11',
        method: metodo,
        ...(valor === undefined ? {} : { value: valor }),
      }),
      '*',
    );
  } catch {
    /* Un marco que aún no ha cargado no acepta mensajes. No es un error:
       el botón solo aparece cuando hay marco, y si falla no pasa nada. */
  }
}

/** Cuando uno empieza a sonar, los demás se callan. Pedido de Mayurlin:
 *  "si reproduzco en una, que se pause en otra, es natural". Un evento de
 *  ventana en vez de un contexto de React porque los vídeos que lo llevan
 *  están en páginas distintas y no cuelgan de un padre común. */
const EVENTO_SUENA = 'mt-video-suena';

interface VideoNubeProps {
  /** La dirección de incrustar tal cual la da el servicio. */
  src: string;
  /** Proporción de la caja. 56.25% es 16:9, que es lo que da el proveedor. */
  proporcion?: string;
  /** Clases del contenedor exterior. */
  className?: string;
  /** Píxeles de borde que se comen por arriba y por abajo (y lo proporcional
   *  a los lados). Tapa lo que pinte el reproductor en el borde. 0 lo apaga. */
  recorte?: number;
  /** Aviso de que el marco ha terminado de cargar.
   *
   *  ES LO ÚNICO QUE SE PUEDE SABER DESDE FUERA. El vídeo vive en otro
   *  dominio, así que el navegador no deja mirar dentro del marco: no hay
   *  forma de preguntarle si ya está reproduciendo, ni de mandarle que
   *  empiece. `load` del propio `<iframe>` avisa de que la página del
   *  reproductor está puesta, que es un poco antes de que pinte el primer
   *  fotograma -- de ahí el respiro que espera `GaleriaPiezas`.
   *
   *  No toca nada de lo que da el proveedor: es un escucha del elemento, no
   *  un parámetro de la dirección ni un atributo suyo. */
  alCargar?: () => void;
  /** Pinta el botón de sonido. APAGADO POR DEFECTO y así debe quedarse en
   *  casi todos: Mayurlin lo quiere sólo en la galería grande de vídeos
   *  horizontales de Inicio y en el vídeo de dentro de cada hotel. En los
   *  mosaicos que se van cruzando al bajar, no; en los verticales, tampoco.
   *  Un vídeo que puede sonar mientras alguien baja la página es una razón
   *  para cerrar la pestaña. */
  conSonido?: boolean;
}

export const VideoNube: React.FC<VideoNubeProps> = ({
  src,
  proporcion = '56.25%',
  className,
  recorte = RECORTE_POR_DEFECTO,
  alCargar,
  conSonido = false,
}) => {
  const { idioma } = useIdioma();
  const t = crearT(idioma);

  /* AL VOLVER DE OTRA APLICACIÓN, EL MARCO SE REHACE.
   *
   *  Los navegadores de móvil sueltan los marcos de otros dominios cuando la
   *  pestaña se va al fondo: al volver queda el hueco oscuro y el reproductor
   *  ya no está dentro. Como `key`, este número hace que React tire el marco
   *  viejo y monte uno nuevo, que vuelve a cargar la dirección del proveedor
   *  -- con su arranque automático y su bucle -- y se reproduce solo.
   *
   *  Va en el `<iframe>` y no en el contenedor a propósito: lo que hay que
   *  rehacer es el marco, no la caja que lo recorta. Ver `src/lib/regreso.ts`
   *  para el umbral de tiempo y por qué no hay otra forma de hacerlo. */
  const generacion = useGeneracionDeVideo();

  /* EL CRECIMIENTO HORIZONTAL SALE DE LA PROPORCIÓN DE ESTA CAJA, no de 16/9.
   *
   *  Estaba escrito a 16/9 fijo, y para los verticales eso era al revés: una
   *  caja 9:16 que crece 5 px de alto tiene que crecer 2,81 a los lados
   *  (5 x 9/16), no 8,89 (5 x 16/9). Medido en la galería a 1440x900, el
   *  iframe del vertical quedaba en 437,95 x 757 -- proporción 0,5785 contra
   *  los 0,5625 de la caja, un 2,8% más ancho de lo que le tocaba.
   *
   *  Y UN IFRAME DESPROPORCIONADO SE NOTA, porque el reproductor de dentro sí
   *  respeta la forma del vídeo: lo centraba en 425,81 px y rellenaba los
   *  12,14 que sobraban con sus propias barras negras, 6,07 por lado. El
   *  recorte se comía 8,89, así que quedaban 2,82 px de margen -- y con el
   *  ancho de la caja en 420,1875 px ese margen se iba en el redondeo de
   *  subpíxel, por un lado sí y por el otro no. De ahí la línea negra fina
   *  que Mayurlin veía SÓLO en el borde derecho de todos los verticales.
   *
   *  Con la proporción correcta el iframe conserva la forma de la caja, el
   *  vídeo lo llena entero y no hay barras que tapar. */
  /* Estado del sonido. Arranca en silencio siempre: el vídeo viene mudo de
   *  fábrica desde el panel de Livid, y cada vez que el marco se rehace
   *  (volver de otra aplicación en el móvil) vuelve a estarlo. */
  const marco = useRef<HTMLIFrameElement>(null);
  const yo = useRef(`v${Math.random().toString(36).slice(2, 9)}`);
  const [suena, setSuena] = useState(false);

  useEffect(() => setSuena(false), [generacion]);

  useEffect(() => {
    if (!conSonido) return;
    const alSonarOtro = (e: Event) => {
      if ((e as CustomEvent<string>).detail === yo.current) return;
      pedirAlReproductor(marco.current, 'mute');
      setSuena(false);
    };
    window.addEventListener(EVENTO_SUENA, alSonarOtro);
    return () => window.removeEventListener(EVENTO_SUENA, alSonarOtro);
  }, [conSonido]);

  const alternarSonido = () => {
    const siguiente = !suena;
    if (siguiente) {
      /* El volumen se pone antes de quitar el silencio: algunos
         reproductores guardan un 0 de la carga y desmutear solo no basta. */
      pedirAlReproductor(marco.current, 'setVolume', 100);
      pedirAlReproductor(marco.current, 'unmute');
      window.dispatchEvent(new CustomEvent(EVENTO_SUENA, { detail: yo.current }));
    } else {
      pedirAlReproductor(marco.current, 'mute');
    }
    setSuena(siguiente);
  };

  const r = Math.max(0, recorte);
  const alturaPorAncho = parseFloat(proporcion) / 100;
  const anchoPorAltura = alturaPorAncho > 0 ? 1 / alturaPorAncho : 16 / 9;
  const rx = +(r * anchoPorAltura).toFixed(2);

  return (
    <div
      className={className}
      style={{
        padding: `${proporcion} 0 0 0`,
        position: 'relative',
        width: '100%',
        overflow: r > 0 ? 'hidden' : undefined,
      }}
    >
      <iframe
        key={generacion}
        ref={marco}
        style={{
          position: 'absolute',
          top: -r,
          left: -rx,
          width: `calc(100% + ${rx * 2}px)`,
          height: `calc(100% + ${r * 2}px)`,
        }}
        allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture; web-share"
        allowFullScreen
        frameBorder="0"
        referrerPolicy="strict-origin-when-cross-origin"
        src={src}
        onLoad={alCargar}
        title={t('videoTitulo')}
      />

      {/* FUERA DEL MARCO, SIEMPRE. Es hermano del iframe, no un hijo ni una
          capa encima de toda la caja: así no intercepta el arrastre del
          carrusel ni los toques del vídeo, sólo sus propios 40 px.

          Visible desde que carga, sin pasar el ratón por encima: Mayurlin lo
          pidió así, "que quede el botón visible de activar audio y
          desactivar, porque le da más vida al vídeo". Sin borde, que es
          norma suya para todo lo que toca vídeo. */}
      {conSonido && (
        <button
          type="button"
          onClick={alternarSonido}
          aria-label={
            suena
              ? segun(idioma, 'Silenciar el vídeo', 'Mute the video')
              : segun(idioma, 'Activar el sonido', 'Turn the sound on')
          }
          aria-pressed={suena}
          className="absolute bottom-3 right-3 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-[#1a1918]/55 text-white backdrop-blur-[2px] transition-colors hover:bg-[#1a1918]/80 md:bottom-5 md:right-5 md:h-11 md:w-11"
        >
          <svg
            viewBox="0 0 24 24"
            aria-hidden
            className="h-[18px] w-[18px] md:h-5 md:w-5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M11 5 6 9H3v6h3l5 4z" />
            {suena ? (
              <>
                <path d="M15.5 8.5a5 5 0 0 1 0 7" />
                <path d="M18.5 5.5a9 9 0 0 1 0 13" />
              </>
            ) : (
              <>
                <path d="M16 9.5l4.5 5" />
                <path d="M20.5 9.5l-4.5 5" />
              </>
            )}
          </svg>
        </button>
      )}
    </div>
  );
};

/**
 * Ancho de móvil, el mismo corte `md` de Tailwind.
 *
 * Hace falta en JavaScript y no basta con `md:hidden`: ocultar un iframe con
 * CSS no impide que cargue ni que reproduzca, y con una copia para cada tamaño
 * el vídeo se descargaba dos veces y sonaban dos reproductores a la vez.
 */
export function useEsMovil(consulta = '(max-width: 767px)'): boolean {
  const [movil, setMovil] = useState(() =>
    typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia(consulta).matches,
  );
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia(consulta);
    const alCambiar = () => setMovil(mq.matches);
    alCambiar();
    mq.addEventListener('change', alCambiar);
    return () => mq.removeEventListener('change', alCambiar);
  }, [consulta]);
  return movil;
}
