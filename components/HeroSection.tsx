import React from 'react';
import { motion } from 'motion/react';
import { HERO_PHOTO, HERO_PHOTO_MOBILE } from '../data/media';
import { useSiteContent } from '../src/lib/content';
import { useIdioma } from '../src/lib/idioma';
import { crearT } from '../src/lib/textos';

interface HeroSectionProps {
  /** El hero se monta debajo del video de intro. Si la entrada arrancara al
   *  montar, se reproduciria entera tapada por el video y al descubrirse ya
   *  estaria puesta — que es justo lo que pasaba. */
  introDone: boolean;
  /** El CTA de la banda de cristal abre el formulario de solicitud en vez de
   *  solo hacer scroll: la Home necesita un gesto comercial, no solo uno de
   *  navegación (pedido explícito del rediseño). */
  onOpenAvailability: () => void;
}

/** Entrada compartida del bloque editorial, con los mismos valores que el
 *  titular de Acerca de y el de Contacto: sube, se aclara y se queda. */
const rise = (delay: number) => ({
  initial: { opacity: 0, y: 24, filter: 'blur(10px)' },
  transition: { duration: 0.9, ease: 'easeOut' as const, delay },
});

const SETTLED = { opacity: 1, y: 0, filter: 'blur(0px)' } as const;

/** Hero D — Editorial Index refinado.
 *
 *  ESCRITORIO (md y arriba) no ha cambiado: titular a media altura sobre el
 *  margen izquierdo y toda la trayectoria recogida en una banda de cristal
 *  estrecha al pie, flotando sobre la foto.
 *
 *  MÓVIL es otra composición, la que aprobó Mayurlin sobre una referencia
 *  visual. Tres cosas la definen:
 *
 *  1. LA SECCIÓN YA NO MIDE UNA PANTALLA EXACTA. Antes era `h-[100svh]` y
 *     todo se colgaba por dentro con porcentajes y anclajes al borde
 *     inferior. Ahora el área de la foto tiene un alto mínimo y crece con lo
 *     que lleva dentro, así que no hay nada que recortar ni que solapar
 *     cuando el texto se agranda o la pantalla es estrecha.
 *  2. EL TEXTO VA EN FLUJO, en dos grupos: arriba el rótulo con el titular
 *     (que se leen como una sola unidad) y abajo el párrafo con el enlace.
 *     Los separa un `justify-between`, no coordenadas.
 *  3. LAS CIFRAS SALEN DE LA FOTO. En móvil dejan de ser una caja de cristal
 *     flotando encima y pasan a una franja marfil plana, debajo de la
 *     fotografía. Mismo dato, mismo marcado: sólo cambian las clases (ver
 *     `.mt-hero-cifras` en `index.css`, que apaga el cristal por debajo de
 *     768px).
 */
export const HeroSection: React.FC<HeroSectionProps> = ({ introDone, onOpenAvailability }) => {
  const t = crearT(useIdioma().idioma);
  const { hero, milestones } = useSiteContent();
  const animate = introDone ? SETTLED : undefined;

  return (
    <section className="relative w-full select-none bg-[#1a1918] font-sans text-white md:h-[100svh] md:min-h-[680px] md:overflow-hidden">
      {/* ÁREA FOTOGRÁFICA.
          En móvil es una caja en flujo, con alto mínimo, que contiene la foto,
          los velos y el texto. En escritorio se convierte en una capa que
          cubre la sección entera (`md:absolute md:inset-0`), así que todo lo
          que hay dentro mantiene exactamente las coordenadas que tenía cuando
          colgaba de la sección. */}
      <div className="mt-hero-foto relative flex flex-col overflow-hidden md:absolute md:inset-0 md:block md:min-h-0">
        {/* UN ENCUADRE POR PANTALLA, hecho por Mayurlin, no por el codigo.
            La horizontal puesta en vertical obligaba al movil a usar un tercio
            de su ancho y ampliarlo, y ahi se perdia la nitidez. Ahora llegan
            dos archivos ya encuadrados y aqui no se recorta nada.
            `<picture>` no crea bloque contenedor, asi que el `absolute` del
            <img> sigue midiendo contra su caja. */}
        <picture>
          <source media="(min-width: 768px)" srcSet={HERO_PHOTO} />
          <img
            src={HERO_PHOTO_MOBILE}
            alt={t('heroAlt')}
            // LAS DOS FOTOS ENTRAN TAL CUAL, SIN UN SOLO FILTRO. Las graduó
            // ella: cálidas, claras y con su propio degradado. Ni `grayscale`,
            // ni `brightness`, ni `contrast`, ni el `saturate(.84)` que
            // escritorio arrastraba de cuando su foto no venía graduada --
            // cualquiera de ellos se llevaría por delante su trabajo.
            //
            // Y TAMPOCO HACE FALTA CUADRAR EL ENCUADRE A MANO. Aquí hubo tres
            // porcentajes calculados (-73,22% / -6,71% / 273,22%) mientras el
            // archivo era la escena entera y el hero usaba sólo una ventana de
            // 732 px de ancho. Ahora cada archivo ya es su encuadre, así que
            // basta con llenar la caja.
            //
            // LO QUE SÍ DECIDE EL CÓDIGO ES QUÉ SE RECORTA AL LLENARLA, porque
            // ninguna de las dos tiene exactamente la proporción de su caja:
            //   móvil      0,574 contra 0,621 -> sobran 291 px de alto (7,7%)
            //   escritorio 1,413 contra 1,600 -> sobran 453 px de alto (11,7%)
            // En los dos casos el recorte se tira hacia arriba (el tejado), no
            // hacia abajo: abajo está la grava sobre la que cae el texto, y en
            // escritorio también los pies de la figura.
            //
            // EL 65% DE MÓVIL SON LOS 72% DE ANTES MENOS UN 2% DE LA CAJA.
            // Mayurlin pidió bajar la foto "un 2% para que se alinee mejor con
            // el título". Un 2% de los 627,7 px de la caja son 12,55, y como
            // lo que sobra de alto son 174,5 px, eso son 7,2 puntos de
            // `object-position`: 72 - 7,2 = 64,8, redondeado a 65.
            className="absolute inset-y-0 left-0 h-full w-[123%] max-w-none object-cover object-[50%_65%] md:w-full md:max-w-full md:object-[50%_66%]"
          />
        </picture>

        {/* UNA SOLA CAPA, Y NO TOCA LA FOTO: va encima, en su propio div,
            así que el archivo de Mayurlin sigue intacto. Es la lateral
            izquierda al 15% que ella aprobó, y sostiene el titular.

            AQUÍ HABÍA UNA SEGUNDA CAPA Y SE QUITÓ. Era una elipse enorme
            anclada fuera del encuadre, bajo la esquina inferior izquierda
            (`at 16% 108%` en móvil, `at 6% 112%` en escritorio), y existía
            por una razón única: levantar el contraste del subtítulo sobre la
            grava, que es la zona más clara de la foto. Medido entonces en los
            glifos del párrafo de móvil, mediana: sin nada 1,88:1, al 34%
            2,59:1, al 46% (la que estaba) 2,99:1, al 58% 3,50:1 y ya se veía.
            Nunca llegó a los 4,5:1 de la norma sin notarse.

            Al quitar el subtítulo se quedó sin motivo, y Mayurlin la mandó
            fuera con él: "elimina ese texto y por ende el degradado que está
            ahí para que ese subtítulo se vea mejor". Lo que queda en esa zona
            es el enlace de móvil, que lleva su propia sombra.
            SI ALGÚN DÍA VUELVE UN TEXTO AHÍ ABAJO, vuelve también la elipse:
            sin ella, sobre la grava, el blanco no se sostiene. */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 md:hidden"
          style={{
            background:
              'linear-gradient(90deg, rgba(0,0,0,.15), transparent 55%)',
          }}
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 hidden md:block"
          style={{
            background:
              'linear-gradient(90deg, rgba(0,0,0,.15), transparent 55%)',
          }}
        />

        {/* BLOQUE EDITORIAL.
            Móvil: columna en flujo con dos grupos separados por
            `justify-between`. Escritorio: exactamente donde estaba, a media
            altura sobre el margen izquierdo. */}
        {/* EN ESCRITORIO EL TEXTO SE CENTRA SOBRE EL HUECO QUE LE QUEDA, NO
            SOBRE LA SECCIÓN ENTERA.

            Antes iba a `top-1/2` de la sección, y la banda de cifras flota
            sobre ese mismo espacio. En una ventana ancha y baja -- un portátil
            con la barra del navegador, que es lo normal -- el párrafo se metía
            debajo de la banda. Medido barriendo nueve anchos por siete altos:
            a 1440x768 la banda le comía 18px, a 1512x768 30px y a 1920x700
            los 76px enteros, o sea sus dos últimas líneas.

            Ahora el bloque ocupa desde DEBAJO DE LA CABECERA (90px medidos,
            más aire) hasta donde empieza la banda
            (su alto, su separación del borde y 20px de aire) y se centra ahí
            dentro. Lo de la cabecera no es un detalle: al centrar sobre el
            hueco sin contarla, el rótulo "ESTUDIO · HOTELERÍA" se metía
            debajo de ella a 1920x700, y a 1440x900 la tocaba por 5px. El solape deja de ser posible por construcción, a
            cualquier proporción de pantalla. En una ventana alta el texto sube
            unos 60px respecto a donde estaba; es el precio, y es el que
            Mayurlin eligió al pedir que no se tape nunca. */}
        <div
          className="relative z-[3] flex flex-1 flex-col justify-between gap-10 px-7 pb-[clamp(26px,4.5vh,44px)] pt-[calc(39.8vw_+_56px)]
                     md:absolute md:bottom-[calc(76px_+_clamp(22px,3vw,42px)_+_20px)] md:left-[clamp(22px,3.4vw,54px)] md:right-auto md:top-[102px] md:translate-y-0 md:flex-col md:justify-center md:gap-0 md:p-0"
        >
          {/* GRUPO SUPERIOR: el rótulo y el titular se leen como una unidad.
              El hueco entre ellos era de 57 px medidos y dejaba el rótulo
              suelto arriba; ahora son 20. */}
          <div>
            <motion.p
              {...rise(0.1)}
              animate={animate}
              className="mt-hero-rotulo m-0 mb-5 text-[10px] uppercase tracking-[0.24em] text-white/[.78] md:mb-10 md:tracking-[0.28em] md:text-white/[.72]"
            >
              {hero.eyebrow}
            </motion.p>

            {/* El corte en cuatro líneas -- "Fotografía y / producción /
                audiovisual para / hoteles de lujo." -- sale del ancho máximo
                en `ch`, no de saltos escritos a mano: así aguanta otros anchos
                y otro idioma.

                EL CUERPO TAMBIÉN MIRA EL ALTO, PERO SÓLO EN VENTANAS BAJAS.
                Escalar sólo con `vw` dejaba el titular en 104px dentro de una
                ventana de 700px de alto: el bloque medía 648px y encima de la
                banda cabían 562, así que no entraba ni colocándolo perfecto.
                Pero meter el alto en el `clamp` de aquí encogía también la
                composición que Mayurlin aprobó a 1440x900 (de 93,6 a 88,2px),
                y eso no se toca. Así que la regla vive en `index.css`, bajo
                `.mt-hero-titular`, y sólo se activa por debajo de 860px de
                alto. Ver allí los números.

                EL CUERPO LO MANDA LA FIGURA, no una cifra redonda. El encargo
                pedía 34-40 px a 390, pero a ese tamaño el renglón más largo
                ("audiovisual para") llega a 234 px y el vestido empieza en
                225: el texto se le montaba encima, que era justo lo que había
                que evitar. A 31 px termina en 208 y queda libre por 17. Medido
                con el texto escondido, para no confundir el vestido con los
                propios glifos blancos. */}
            <motion.h1
              {...rise(0.18)}
              animate={animate}
              className="mt-hero-titular m-0 max-w-[13ch] font-serif text-[clamp(29px,8.3vw,35px)] font-normal leading-[1.12] tracking-[-0.03em] md:max-w-[16ch] md:text-[clamp(48px,6.5vw,104px)] md:leading-[1.05] md:tracking-[-0.045em]"
            >
              {hero.titleLead} <i>{hero.titleEmphasis}</i>
            </motion.h1>
          </div>

          {/* GRUPO INFERIOR: ya sólo la salida.
              EL SUBTÍTULO SE QUITÓ, y con él la elipse que existía para
              sostenerlo (ver el bloque de capas, arriba). Decía "Creamos
              fotografías, vídeos de marca y piezas verticales para mostrar
              los espacios, el servicio y la experiencia de tu hotel", y
              sobraba por dos motivos medidos: en esta misma pantalla
              "fotografía" o "producción visual" aparecía TRES veces (titular,
              párrafo y banda de cristal), y esas 20 palabras resumían "Qué
              creamos", la sección que entra justo debajo con los mismos tres
              servicios en fichas.
              Se probó antes a cambiarlo por una frase corta de posicionamiento
              ("Lo que se siente al estar ahí.") y a encogerla a 14 y 16,6 px.
              Se veía bien, y aun así Mayurlin lo mandó fuera entero:
              "intentamos meter más cosas cuando el camino probablemente sea
              poner menos". Si algún día vuelve, vuelve con su elipse.
              La banda de cristal de escritorio SÍ se queda en tinta: es el
              único sitio donde ella dijo que se lee mejor así. */}
          <div>
            {/* El CTA vivía solo dentro de la banda de cristal, y esa banda
                esconde su columna de acción por debajo de 768px: en móvil no
                había ninguna forma de contactar desde la primera pantalla.
                Aquí va el enlace para ese tamaño; en escritorio manda el de la
                banda.

                `py-3.5 -my-3.5` deja la zona táctil en 45 px (el mínimo son
                44) sin mover el subrayado ni el sitio del enlace: el relleno
                se compensa con el margen negativo. Con `py-3` se quedaba en 41.

                LA SOMBRA ES DOBLE Y NO ES ADORNO. Al quitar la elipse de la
                esquina, este enlace se quedó solo sobre la grava, que es lo
                más claro de la foto: medido en sus glifos, la mediana cayó de
                3,51:1 a 1,96:1 y en la captura casi no se leía. Una sombra
                corta y cerrada (3 px) lo vuelve a despegar sin tocar la foto,
                que es lo que Mayurlin pidió. La ancha de 18 px se queda para
                el volumen. Se probó una tercera más dura (72% a 2 px) y hacía
                halo alrededor de cada letra, el efecto que ella ya mandó
                quitar una vez. */}
            <motion.div {...rise(0.34)} animate={animate} className="mt-7 md:hidden">
              <button
                onClick={onOpenAvailability}
                className="group relative inline-block -my-3.5 py-3.5 text-[12px] font-sans uppercase tracking-[0.2em] font-semibold text-white [text-shadow:0_1px_3px_rgba(0,0,0,.55),0_1px_18px_rgba(0,0,0,.45)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white/80"
              >
                {hero.ctaLabel}
                {/* Se dibuja sola de izquierda a derecha, despacio, y se
                    queda. Mismo tiempo y misma curva que la de la banda de
                    escritorio, para que sea el mismo gesto y no dos
                    parecidos.

                    EL ANCHO NO ES 100% Y NO ES UN DESCUIDO. Con `w-full` la
                    línea se iba a la derecha: el `tracking` de 0,2em mete
                    2,4 px DESPUÉS de la última letra, y la caja los cuenta.
                    Medido en píxeles a 4x, sobresalía 3,00 px por la derecha
                    contra 0,75 por la izquierda, y Mayurlin lo vio. Restando
                    el propio tracking queda en 0,60 contra 0,75, que ya es
                    simétrico. El mismo arreglo lleva la línea de la banda de
                    escritorio, con su 0,18em.

                    AL 45% Y NO AL 90%: "que sea más ligera, un toque ligero,
                    no una línea borde y bruta". Es la mitad exacta de lo que
                    había. La de la banda de escritorio se queda como estaba,
                    que vive sobre el cristal y no sobre la foto. */}
                <motion.span
                  aria-hidden
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 1.5, delay: 1.2, ease: [0.22, 1, 0.36, 1] }}
                  style={{ transformOrigin: 'left' }}
                  className="absolute bottom-[8px] left-0 block h-[1.5px] w-[calc(100%-0.2em)] bg-white/45"
                />
              </button>
            </motion.div>
          </div>
        </div>
      </div>

      {/* LAS CIFRAS.
          Móvil: franja marfil plana, en flujo, justo debajo de la foto.
          Escritorio: la misma banda de cristal de siempre, flotando sobre la
          fotografía y centrada con `mx-auto` -- no con `translate`, porque
          Framer Motion escribe su propio `transform` para animar y se llevaría
          por delante el centrado.

          `mt-hero-cifras` apaga el cristal por debajo de 768px: `.mt-glass`
          declara el desenfoque, el fondo y la sombra sin condición, así que no
          basta con no ponerla.

          TODO EN TINTA, TAMBIÉN EN ESCRITORIO. La banda iba en blanco desde
          que el hero era una foto oscura. Con la de Mayurlin, que es clara, el
          cristal translúcido se vuelve casi blanco y el blanco encima
          desaparecía -- "ESTUDIO DE PRODUCCIÓN VISUAL" y "VER PROYECTOS"
          apenas se leían. Aquí vive el CTA de escritorio, así que entra en el
          mismo arreglo que el párrafo.

          EL FONDO NO SE ANIMA, SÓLO SU CONTENIDO. La caja entera llevaba el
          `rise` (opacidad de 0 a 1) y en móvil eso dejaba ver el `bg-[#1a1918]`
          de la sección durante el primer segundo: al cargar aparecía un bloque
          negro a pantalla completa debajo de la foto, y luego se aclaraba
          hasta marfil. En escritorio no se notaba porque la banda flota sobre
          la fotografía, no sobre el fondo de la sección. Ahora el marfil está
          desde el primer fotograma y lo que entra son las cifras. */}
      <div
        className="mt-glass mt-hero-cifras relative z-[3] w-full text-[#1a1918] md:text-white
                   md:absolute md:inset-x-0 md:bottom-[clamp(22px,3vw,42px)] md:mx-auto md:h-[76px] md:w-[min(68vw,1120px)] md:min-w-[680px] md:overflow-hidden md:rounded-[10px]"
      >
        {/* EL VELO QUE SOSTIENE EL BLANCO.
            El texto de la banda pasó a blanco porque es más congruente con el
            titular, pero el cristal tiene un destello que llega al 50% de
            blanco y debajo hay grava clara: medido sobre los glifos, "Iniciar
            un proyecto" se quedaba en 1,73:1, prácticamente invisible, y es el
            botón que trae trabajo. Este velo le da al blanco contra qué
            apoyarse, y va al mínimo que deja el CTA por encima de 3:1 -- el
            mismo nivel que ella ya aprobó para el párrafo del hero.

            El `position: absolute` vive en `.mt-hero-velo` (en `index.css`) y
            no aquí: `.mt-glass > *` declara `position: relative` y esa hoja
            va después de las utilidades de Tailwind, así que con la utilidad
            `absolute` este div salía de 0 px de alto y no tapaba nada. La
            tabla de medidas está junto a esa clase.

            Sólo en escritorio: en móvil la banda vive sobre marfil y el texto
            sigue en tinta. */}
        <div
          aria-hidden
          className="mt-hero-velo pointer-events-none hidden rounded-[10px] bg-[#1a1918]/[.25] md:block"
        />
        <motion.div {...rise(0.42)} animate={animate} className="relative z-[1] md:h-full">
        {/* Las columnas son algo mas anchas que en el prototipo: la metrica
            aprobada ("4 clientes recurrentes") es mas larga que la que habia
            ("6 anos") y con el reparto original partia en dos lineas. */}
        <div className="grid grid-cols-3 items-start px-5 pb-[15px] pt-[18px] text-[9px] uppercase tracking-[0.14em] md:h-full md:grid-cols-[1.05fr_repeat(3,0.88fr)_0.9fr] md:items-center md:whitespace-nowrap md:px-6 md:py-0 md:tracking-[0.18em]">
          {/* El rotulo y el enlace solo caben en escritorio. */}
          <div className="hidden md:block">{hero.glassLabel}</div>

          {milestones.items.map((item, i) => (
            <div
              key={item.label}
              className={`md:border-l md:border-white/30 md:pl-5 ${
                i === 0 ? 'pl-0' : 'border-l border-[#1a1918]/15 pl-4'
              }`}
            >
              <b className="mb-1 block font-serif text-[27px] font-normal italic leading-none tracking-normal md:mb-0 md:mr-[7px] md:inline md:text-[22px] md:leading-normal">
                {item.value}
              </b>
              {/* Dos líneas caben a propósito: "CLIENTES RECURRENTES" no
                  cabe de una en pantallas estrechas, y encoger las tres
                  columnas para forzarlo sería peor. */}
              <span className="block min-h-[2.3em] leading-[1.3] md:inline md:min-h-0 md:leading-normal">
                {item.label}
              </span>
            </div>
          ))}

          <div className="hidden flex-col items-end gap-1 text-right md:flex">
            {/* La acción principal y la secundaria vivían con el mismo peso:
                dos líneas de texto seguidas, la de abajo un poco más apagada.
                No hacía falta otro botón fuera de la caja de cristal -- eso
                rompería el bloque entero -- sino un detalle que sólo tiene
                ésta: una línea finísima que se dibuja sola de izquierda a
                derecha, despacio, y se queda. Basta para que el ojo caiga
                aquí primero. */}
            <button
              onClick={onOpenAvailability}
              className="group relative uppercase tracking-[0.18em] text-[#1a1918] transition-opacity hover:opacity-70 md:text-white"
            >
              {hero.ctaLabel}
              <motion.span
                aria-hidden
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 1.5, delay: 1.2, ease: [0.22, 1, 0.36, 1] }}
                style={{ transformOrigin: 'left' }}
                className="absolute -bottom-[3px] left-0 block h-px w-[calc(100%-0.18em)] bg-[#1a1918]/65 md:bg-white/75"
              />
            </button>
            {/* Ruta secundaria: nunca compite en peso con el CTA comercial,
                solo baja a Trabajo para quien todavia quiere ver el portafolio. */}
            <button
              onClick={() =>
                document.getElementById('hotel-section')?.scrollIntoView({ behavior: 'smooth' })
              }
              className="uppercase tracking-[0.18em] text-[#1a1918]/65 transition-opacity hover:text-[#1a1918] md:text-white/80 md:hover:text-white"
            >
              {hero.secondaryLabel}
            </button>
          </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
