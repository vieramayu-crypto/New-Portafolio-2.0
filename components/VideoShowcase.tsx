import React, { useEffect, useRef, useState } from 'react';
import { GaleriaPiezas, PIEZAS_HORIZONTALES, PIEZAS_VERTICALES } from './GaleriaPiezas';
import { VideoNube } from './VideoNube';
import { MosaicoVerticales } from './MosaicoVerticales';
import { useIdioma } from '../src/lib/idioma';
import { crearT } from '../src/lib/textos';
import { useCercaDePantalla } from '../src/lib/cerca';

/** El bloque de vídeo de Inicio: DOS galerías, una por formato, y ya NO van
 *  seguidas -- ver `VideoVerticalesInicio` al final de este archivo.
 *
 *  HISTORIAL, PORQUE LA SECCIÓN SE REHÍZO SEIS VECES Y CONVIENE NO REPETIRLO.
 *
 *  1. Vídeo horizontal a sangre completa en un bloque pegajoso, y encima
 *     cuatro tarjetas verticales que se desplegaban al bajar. **Tapaban el
 *     vídeo** al primer scroll.
 *  2. Se separaron en dos secciones. Ahí se vio que las cuatro tarjetas
 *     verticales **no tenían nada dentro**: caja de color, círculo de play y
 *     la placa del nombre. Contraste con el fondo: 1,33:1.
 *  3. Se les metió el vídeo real y un tratamiento de "sala de proyección".
 *     Mayurlin: "no me cierra para nada".
 *  4. Opción C: los verticales como cuarto carrusel hermano, en marfil.
 *     "Está mejor que antes pero no me cierra aún."
 *  5. Opción D: las siete piezas en UNA sola galería. "Me gusta, es más
 *     elegante", pero con un fallo que ella detectó: "hay que desplazarse por
 *     todos los vídeos para poder ver una pieza u otra", y el marco pegaba un
 *     salto de alto en cada cambio de formato.
 *  6. Una galería POR FORMATO, las dos seguidas.
 *  7. Esto: las dos galerías repartidas por la página.
 *
 *  `PiezasVerticales.tsx` (la opción C) sigue en el repositorio sin usar, a
 *  propósito: ella dijo que podríamos volver.
 */
/** LOS NOMBRES CON LOS QUE SE ENLAZA CADA SECCIÓN DE VÍDEO DESDE FUERA.
 *
 *  Pedido de Mayurlin: "necesito que las secciones de vídeos tengan su propio
 *  nombre, para yo poder copiar el enlace directo de esa sección para
 *  compartir, sin que la persona tenga que bajar hasta ellas".
 *
 *      https://mayurlintravel.eu/#videos-de-marca
 *      https://mayurlintravel.eu/#piezas-verticales
 *
 *  Los eligió ella y no se cambian a la ligera: un enlace que ya haya mandado
 *  a un hotel dejaría de llevar a ninguna parte. El de las verticales lo
 *  llevan LAS DOS formas de esa sección (la galería publicada y el mosaico de
 *  la ruta de prueba), para que el enlace valga igual si algún día se cambia
 *  una por la otra.
 *
 *  Quien llega con uno de estos nombres NO VE LA INTRO: viene a ver una
 *  sección concreta, igual que quien abre el enlace de un hotel. Lo decide
 *  `esRutaDeEntradaConIntro` en `App.tsx`. */
export const ANCLA_HORIZONTALES = 'videos-de-marca';
export const ANCLA_VERTICALES = 'piezas-verticales';

export const VideoShowcase: React.FC = () => {
  const t = crearT(useIdioma().idioma);

  return (
    <>
      <div aria-hidden className="h-px w-full bg-[#1a1918]/12" />

      <GaleriaPiezas
        piezas={PIEZAS_HORIZONTALES}
        titulo={t('videosTitulo')}
        subtitulo={t('videosSubtitulo')}
        ancla={ANCLA_HORIZONTALES}
        conSonido
      />
    </>
  );
};

/** LAS PIEZAS VERTICALES VIVEN ARRIBA, ENTRE "QUÉ CREAMOS" Y "UNA PRODUCCIÓN,
 *  DOS DESTINOS".
 *
 *  PRIMERO SE PROBARON ABAJO, entre "Por qué Mayu Travel" y "Formas de
 *  trabajar juntos", por un argumento de copy: la banda de "Un rodaje tipo"
 *  promete 3 piezas verticales y la prueba quedaba justo antes. Sobre el papel
 *  encajaba; en la web no. Medido, caían al **80% de la página**, y Mayurlin
 *  no las encontró: *"han desaparecido"*, *"quedó enterrada abajo"*.
 *
 *  LECCIÓN, PARA NO REPETIRLA: un argumento de copy no compensa estar al final
 *  del scroll. Las piezas principales van donde se ven.
 *
 *  Va con `alterno` a propósito: sus dos vecinas son marfil `#fbfaf6`, y sin
 *  el cambio de fondo las tres se leerían como un solo bloque.
 */
export const VideoVerticalesInicio: React.FC = () => {
  const t = crearT(useIdioma().idioma);

  /* EL MOSAICO ES AHORA EL INICIO, y no una ruta escondida.
     Vivió en `/pruebas/inicio-mosaico` para contestar la única pregunta que no
     se puede contestar desde el entorno del agente: si un móvil de verdad
     sostiene seis piezas a la vez. Mayurlin lo probó en sus dispositivos y la
     contestó -- "funciona", y de ahí salió el último arreglo, el de la pieza
     repetida en la primera columna --, así que la ruta de prueba se retira y
     esto pasa a Inicio. Ver `MosaicoVerticales.tsx`.

     PARA VOLVER A LA GALERÍA DE UNA PIEZA CADA VEZ, que es lo que había
     publicado hasta hoy, basta con devolver esto en su lugar; los datos
     (`PIEZAS_VERTICALES`) y el componente siguen donde estaban:

       <GaleriaPiezas piezas={PIEZAS_VERTICALES} titulo={t('verticalesTitulo')}
         subtitulo={t('verticalesSubtitulo')} alterno ancla={ANCLA_VERTICALES} />

     El import de `PIEZAS_VERTICALES` se queda puesto a propósito, justo para
     que esa vuelta sea una línea y no tres. */
  return (
    <MosaicoVerticales
      titulo={t('verticalesTitulo')}
      subtitulo={t('verticalesSubtitulo')}
      alterno
      ancla={ANCLA_VERTICALES}
    />
  );
};

/** LA BANDA DE RESPIRO, entre "Por qué Mayu Travel" y "Formas de trabajar
 *  juntos". Es el único vídeo de la web SIN NINGÚN TEXTO: ni titular, ni
 *  subtítulo, ni nombre de hotel, ni flechas, ni índice. Tampoco se puede
 *  pulsar.
 *
 *  Y es a propósito. Mayurlin: *"ahí puede seguir habiendo un vídeo, para
 *  darle algo de aire entre tanto texto, pero sin ningún objetivo concreto de
 *  venta, sino más con aporte visual"*. El tramo final de Inicio son cuatro
 *  bloques de texto seguidos; esto los parte por la mitad sin pedir nada a
 *  cambio.
 *
 *  SI NO VENDE, NO LLEVA ROTULO. Ponerle un nombre de hotel o un "ver más" la
 *  convertiría en la cuarta llamada a la acción de ese tramo, compitiendo con
 *  el botón que cierra la página, que es donde se decide.
 *
 *  PARA CAMBIAR LA PIEZA: sólo esta constante.
 *
 *  Era la de Binidufà, puesta aquí de forma provisional mientras District
 *  Hive no tuviera pieza propia. Ya la tiene y la banda es suya.
 */
const PIEZA_BANDA = PIEZAS_HORIZONTALES.find((p) => p.id === 'v-district-hive') ?? PIEZAS_HORIZONTALES[0];

export const BandaVideo: React.FC = () => {
  const caja = useRef<HTMLDivElement>(null);

  /* Misma política que los mosaicos de hotel: se enciende al acercarse y se
   *  apaga cuando queda muy lejos, para no dejar un reproductor corriendo a
   *  catorce pantallas de distancia. Ver `src/lib/cerca.ts`. */
  const cerca = useCercaDePantalla(caja);

  if (!PIEZA_BANDA) return null;

  return (
    /* EL VÍDEO CUBRE LA BANDA, no al revés. El alto lo fija la banda y el
       ancho sale de `max(100%, alto * 16/9)`, así que la pieza siempre la
       tapa entera y lo que sobra lo recorta el contenedor -- que es como
       manda recortar `VideoNube`, desde fuera y sin deformar el iframe.
       Con el vídeo a ancho fijo, en móvil (390 px) un 16:9 mide 219 px de
       alto contra una banda de 287 y quedaban dos franjas negras. */
    <div
      ref={caja}
      aria-hidden
      className="relative h-[var(--banda)] w-full overflow-hidden bg-[#1a1918] [--banda:34svh] md:[--banda:52svh]"
    >
      {cerca && (
        <div className="absolute left-1/2 top-1/2 w-[max(100%,calc(var(--banda)*16/9))] -translate-x-1/2 -translate-y-1/2">
          <VideoNube src={PIEZA_BANDA.src} />
        </div>
      )}
    </div>
  );
};
