import { ArticleSection } from '../article';

/**
 * Body of "Forging the portfolio", in reading order. Loaded only by the article's page (see
 * `body` in `projects.data.ts`).
 */
export const SECTIONS: readonly ArticleSection[] = [
  {
    heading: { en: 'Why a forge', es: 'Por qué una forja' },
    blocks: [
      {
        type: 'paragraph',
        text: {
          en: 'This site is called modular-forge, but until this redesign it looked like any other portfolio: a lemon-and-indigo palette and a soft serif that said nothing about a forge. The redesign builds the site around its name: a dark, warm workshop where sparks come and go behind the content, a blacksmith at work on the first screen, and the forge itself at the bottom of every page.',
          es: 'Este sitio se llama modular-forge, pero hasta este rediseño parecía un portfolio cualquiera: una paleta de limón e índigo y una serifa suave que no decían nada de una forja. El rediseño construye el sitio alrededor de su nombre: un taller oscuro y cálido donde las chispas van y vienen detrás del contenido, un herrero trabajando en la primera pantalla y la propia forja al pie de cada página.',
        },
      },
      {
        type: 'paragraph',
        text: {
          en: 'Two sites served as references, for inspiration only, with none of their assets, art, code or text copied: memoriasdepez.com, for a quiet ambient background that never competes with the content and a page that ends in a scene, and techsy.io, for showing products as proof that they run.',
          es: 'Dos sitios sirvieron de referencia, solo como inspiración y sin copiar nada de sus recursos, ilustraciones, código ni textos: memoriasdepez.com, por un fondo ambiental tranquilo que nunca compite con el contenido y una página que termina en una escena, y techsy.io, por mostrar los productos como prueba de que funcionan.',
        },
      },
      {
        type: 'paragraph',
        text: {
          en: 'The work went in four steps: the theme, the blacksmith intro, the footer in 3D and a final polish. I built them with Claude Code, and each step started as a written proposal and design, kept with the code, before any of it was written. This article follows those steps in order.',
          es: 'El trabajo fue en cuatro pasos: el tema, la intro del herrero, el pie en 3D y un pulido final. Los construí con Claude Code, y cada paso empezó como una propuesta y un diseño por escrito, guardados junto al código, antes de escribir nada de él. Este artículo sigue esos pasos en orden.',
        },
      },
    ],
  },
  {
    heading: { en: 'Palette, type and motion', es: 'Paleta, tipografía y movimiento' },
    blocks: [
      {
        type: 'paragraph',
        text: {
          en: 'The theme starts from the dark. Soot and Hearth, two warm near-black browns, are the backgrounds; Pale Lemon is the text, Peach Red the links and accents, and a new Amber the sparks and the glow. A pale Ash is the light theme’s background. Dark is now the theme of every visit, whatever the system prefers, and the light theme is one click away on the theme toggle.',
          es: 'El tema parte de lo oscuro. Soot y Hearth, dos marrones cálidos casi negros, son los fondos; Pale Lemon es el texto, Peach Red los enlaces y los acentos, y un nuevo Amber las chispas y el resplandor. Un Ash pálido es el fondo del tema claro. El oscuro es ahora el tema de cada visita, prefiera lo que prefiera el sistema, y el claro está a un clic en el selector de tema.',
        },
      },
      {
        type: 'paragraph',
        text: {
          en: 'Headings moved to Big Shoulders Display, a condensed display face served from the site’s own origin with its licence, while Inter and JetBrains Mono stay for the text and the labels. Every text colour keeps WCAG 2.2 AA contrast against its background in both themes.',
          es: 'Los títulos pasaron a Big Shoulders Display, una tipografía condensada servida desde el propio origen del sitio junto con su licencia, mientras Inter y JetBrains Mono siguen para el texto y las etiquetas. Cada color de texto mantiene el contraste AA de las WCAG 2.2 frente a su fondo en los dos temas.',
        },
      },
      {
        type: 'list',
        items: [
          {
            en: 'Sparks appear and fade at random behind the content, and no area of the screen flashes more than three times in a second.',
            es: 'Las chispas aparecen y se apagan al azar detrás del contenido, y ninguna zona de la pantalla destella más de tres veces por segundo.',
          },
          {
            en: 'They pause while the page is hidden and never run with reduced motion.',
            es: 'Se detienen mientras la página está oculta y nunca se animan con el movimiento reducido.',
          },
          {
            en: 'A motion toggle in the header stops and resumes every ongoing decorative animation, and the browser remembers the choice, as it does the theme.',
            es: 'Un botón de la cabecera pausa y reanuda todas las animaciones decorativas continuas, y el navegador recuerda la elección, igual que el tema.',
          },
        ],
      },
    ],
  },
  {
    heading: { en: 'The blacksmith intro', es: 'La intro del herrero' },
    blocks: [
      {
        type: 'paragraph',
        text: {
          en: 'The first screen now shows a blacksmith at the anvil. Scrolling plays his strike, and each of the three blows forges the next phrase of the heading: “I build mobile and full-stack apps”, “with Angular,” and “from idea to store.”',
          es: 'La primera pantalla muestra ahora a un herrero junto al yunque. Al hacer scroll se reproduce su martillazo, y cada uno de los tres golpes forja la siguiente frase del titular: «Desarrollo apps móviles y fullstack», «con Angular,» y «de la idea a la tienda.»',
        },
      },
      {
        type: 'paragraph',
        text: {
          en: 'Real-time 3D in the page, with Three.js and a model, was the obvious option, and the one I turned down: it adds a large dependency, needs WebGL, and light, fire and sparks of render quality cost far more in a browser. Instead the scene is rendered once in Blender as 72 still frames, in two framings (wide for landscape screens, tall for phones), and the scroll position picks the frame. Frames trade weight for quality, with nothing to run but a small player.',
          es: 'El 3D en tiempo real en la página, con Three.js y un modelo, era la opción evidente, y la que descarté: añade una dependencia grande, necesita WebGL, y una luz, un fuego y unas chispas con calidad de render cuestan mucho más en un navegador. En su lugar la escena se renderiza una sola vez en Blender como 72 fotogramas fijos, en dos encuadres (ancho para pantallas apaisadas, alto para móviles), y la posición del scroll elige el fotograma. Los fotogramas cambian peso por calidad, sin nada que ejecutar salvo un pequeño reproductor.',
        },
      },
      {
        type: 'paragraph',
        text: {
          en: 'Not every part of the scene was made the same way. The blacksmith’s character image and the reference images of the anvil and the other props were generated with Nano Banana in Google Gemini. The 3D models of the blacksmith and the anvil were generated from those images with Microsoft TRELLIS, an image-to-3D model. Neither was made by hand.',
          es: 'No todas las partes de la escena se hicieron igual. La imagen del personaje del herrero y las imágenes de referencia del yunque y del resto de piezas se generaron con Nano Banana en Google Gemini. Los modelos 3D del herrero y del yunque se generaron a partir de esas imágenes con Microsoft TRELLIS, un modelo de imagen a 3D. Ninguno de los dos se hizo a mano.',
        },
      },
      {
        type: 'paragraph',
        text: {
          en: 'Everything else comes from Blender scripts in the repository. The generated model arrived with no skeleton, so a script builds a simple humanoid rig on joints measured on the mesh and poses the strike, with the hammer’s handle passing through the centre of the closed fist. Other scripts model the hammer, the tongs, the forge, the quench tub and the workbench with the things I build on it, light the scene with a warm key from the fire, and render it. The render also writes the frame count and the three impact frames into the site’s code, so the page and the frames cannot drift apart.',
          es: 'Todo lo demás sale de scripts de Blender del repositorio. El modelo generado llegó sin esqueleto, así que un script construye un rig humanoide sencillo sobre articulaciones medidas en la malla y define la pose del martillazo, con el mango del martillo atravesando el centro del puño cerrado. Otros scripts modelan el martillo, las tenazas, la fragua, la tina de templado y el banco de trabajo con las cosas que construyo, iluminan la escena con una luz principal cálida desde el fuego y la renderizan. El render escribe además el número de fotogramas y los tres fotogramas de impacto en el código del sitio, para que la página y los fotogramas no puedan desajustarse.',
        },
      },
      {
        type: 'paragraph',
        text: {
          en: 'On the page, the intro is a tall section with a sticky stage one screen high. The first frame is an ordinary prerendered image and the page’s first paint. With motion allowed, a canvas over it draws the frame for the current scroll position, loading the frames nearest to it first. CSS scroll-driven animations could not do this: they are not yet Baseline Widely available, and they cannot swap images.',
          es: 'En la página, la intro es una sección alta con un escenario fijo (sticky) de una pantalla de alto. El primer fotograma es una imagen prerenderizada normal y el primer pintado de la página. Si se permite el movimiento, un canvas encima dibuja el fotograma de la posición actual del scroll y carga primero los fotogramas más cercanos. Las animaciones de CSS ligadas al scroll no podían hacerlo: aún no son Baseline Widely available y no pueden cambiar de imagen.',
        },
      },
      {
        type: 'figure',
        image: {
          image: 'projects/forging-the-portfolio/01-intro-still.webp',
          alt: {
            en: 'The home page in the dark theme: a blacksmith at his anvil in a dim forge, with the heading "I build mobile and full-stack apps with Angular, from idea to store" on the left.',
            es: 'La página de inicio en el tema oscuro: un herrero junto a su yunque en una forja en penumbra, con el titular en inglés «I build mobile and full-stack apps with Angular, from idea to store» a la izquierda.',
          },
          width: 1280,
          height: 720,
        },
        caption: {
          en: 'The intro at rest: the first rendered frame and the whole heading.',
          es: 'La intro en reposo: el primer fotograma renderizado y el titular completo.',
        },
      },
      {
        type: 'paragraph',
        text: {
          en: 'The heading is one sentence in a single h1, always in the page, so assistive technology reads all of it. The player only sets how many blows have landed, and CSS hides the phrases still to come with opacity. Without scripts, with reduced motion or with the animations paused, the intro is a still frame with the whole heading.',
          es: 'El titular es una sola frase en un único h1, siempre presente en la página, así que las tecnologías de apoyo lo leen entero. El reproductor solo indica cuántos golpes han caído, y el CSS oculta con opacidad las frases que faltan. Sin scripts, con el movimiento reducido o con las animaciones en pausa, la intro es un fotograma fijo con el titular completo.',
        },
      },
      {
        type: 'figure',
        image: {
          image: 'projects/forging-the-portfolio/02-second-blow.webp',
          alt: {
            en: 'The blacksmith brings the hammer down on the glowing metal; two of the three phrases of the heading are shown, under the header turned into a dark bar with a pause button.',
            es: 'El herrero baja el martillo sobre el metal incandescente; se ven dos de las tres frases del titular, bajo la cabecera convertida en una barra oscura con un botón de pausa.',
          },
          width: 1280,
          height: 720,
        },
        caption: {
          en: 'The second blow: each strike forges the next phrase of the heading.',
          es: 'El segundo golpe: cada martillazo forja la siguiente frase del titular.',
        },
      },
      {
        type: 'paragraph',
        text: {
          en: 'Two problems changed the plan along the way:',
          es: 'Dos problemas cambiaron el plan por el camino:',
        },
      },
      {
        type: 'list',
        items: [
          {
            en: 'Frames with a transparent background were about six times heavier, over the budget, for no visible difference on a stage of one colour. Each frame is now laid on the stage colour and saved without transparency: the wide set weighs about 1 MB and the tall set under 0.8 MB, against budgets of 3 and 2 MB.',
            es: 'Los fotogramas con fondo transparente pesaban unas seis veces más, por encima del presupuesto, sin ninguna diferencia visible sobre un escenario de un solo color. Ahora cada fotograma se coloca sobre el color del escenario y se guarda sin transparencia: el juego ancho pesa alrededor de 1 MB y el alto menos de 0,8 MB, frente a presupuestos de 3 y 2 MB.',
          },
          {
            en: 'Cropping the frames to cover the screen put the lit scene behind the heading, and the Peach Red phrase fell to about 1.6:1 contrast. The whole frame is shown instead, anchored to the bottom, with an overlay that fades the lit floor into the stage.',
            es: 'Recortar los fotogramas para cubrir la pantalla ponía la escena iluminada detrás del titular, y la frase en Peach Red bajaba a un contraste de 1,6:1. En su lugar se muestra el fotograma entero, anclado abajo, con una capa que funde el suelo iluminado con el escenario.',
          },
        ],
      },
    ],
  },
  {
    heading: { en: 'The footer in 3D', es: 'El pie en 3D' },
    blocks: [
      {
        type: 'paragraph',
        text: {
          en: 'The intro left the site with two styles of forge: rendered at the top, a flat SVG drawing at the bottom. The footer’s six pieces (the workbench, the forge, the anvil, the coal pile, the quench tub and the tool cabinet) are now rendered with the same models, lighting and palette, so the site starts and ends in one forge.',
          es: 'La intro dejó el sitio con dos estilos de forja: renderizada arriba y un dibujo SVG plano abajo. Las seis piezas del pie (el banco de trabajo, la fragua, el yunque, el montón de carbón, la tina de templado y el armario de herramientas) se renderizan ahora con los mismos modelos, la misma luz y la misma paleta, así que el sitio empieza y termina en una misma forja.',
        },
      },
      {
        type: 'paragraph',
        text: {
          en: 'Each piece is one transparent image, rendered alone with an orthographic camera tilted the same way for all of them and at one shared scale, so pieces rendered separately line up in a row and keep their real proportions. Each is rendered twice, with the forge’s light for the dark theme and with soft daylight for the light theme, and the page loads only the images of the active theme. The glow, the steam and the embers stay as small overlays drawn by the page.',
          es: 'Cada pieza es una imagen transparente, renderizada por separado con una cámara ortográfica igual de inclinada para todas y a una escala común, así que las piezas renderizadas por separado se alinean en una fila y conservan sus proporciones reales. Cada una se renderiza dos veces, con la luz de la fragua para el tema oscuro y con una luz de día suave para el claro, y la página carga solo las imágenes del tema activo. El resplandor, el vapor y las brasas siguen siendo pequeñas capas que dibuja la página.',
        },
      },
      {
        type: 'figure',
        image: {
          image: 'projects/forging-the-portfolio/03-footer-dark.webp',
          alt: {
            en: 'The footer scene in the dark theme: a workbench with a monitor and a laptop, a brick forge with a hood, an anvil on a stump, a heap of coal, a water bucket and a tool cabinet.',
            es: 'La escena del pie en el tema oscuro: un banco de trabajo con un monitor y un portátil, una fragua de ladrillo con campana, un yunque sobre un tocón, un montón de carbón, un cubo de agua y un armario de herramientas.',
          },
          width: 1280,
          height: 352,
        },
        caption: {
          en: 'The footer in the dark theme.',
          es: 'El pie en el tema oscuro.',
        },
      },
      {
        type: 'figure',
        image: {
          image: 'projects/forging-the-portfolio/04-footer-light.webp',
          alt: {
            en: 'The same footer scene in the light theme: the same pieces on a warm cream background, with a dark floor line.',
            es: 'La misma escena del pie en el tema claro: las mismas piezas sobre un fondo crema cálido, con la línea del suelo oscura.',
          },
          width: 1280,
          height: 352,
        },
        caption: {
          en: 'The same scene in the light theme.',
          es: 'La misma escena en el tema claro.',
        },
      },
      {
        type: 'paragraph',
        text: {
          en: 'The first render baked a floor that catches shadows into each image. Seen from above, that floor filled the whole background of each image and showed on the page as a tinted rectangle around every piece. The pieces are now rendered on pure transparency, and the page draws a soft elliptical shadow under each one, which no crop can cut.',
          es: 'El primer render incluía en cada imagen un suelo que recogía las sombras. Visto desde arriba, ese suelo llenaba todo el fondo de cada imagen y en la página se veía como un rectángulo teñido alrededor de cada pieza. Ahora las piezas se renderizan sobre transparencia pura, y la página dibuja debajo de cada una una sombra elíptica suave que ningún recorte puede cortar.',
        },
      },
      {
        type: 'paragraph',
        text: {
          en: 'Checking how the footer’s images loaded uncovered an older bug. Loading the home page shifted it, with a layout shift score between 0.4 and 1.0, and the footer’s lazy images were requested before any scroll. The cause was a single translated text in the app’s shell: without hydration’s i18n support, Angular skipped hydration, threw the prerendered page away and rendered it again, leaving the main content empty for a moment. One line in the app’s configuration fixed it:',
          es: 'Al revisar cómo cargaban las imágenes del pie apareció un bug más antiguo. Al cargar la página de inicio, la página se desplazaba, con una puntuación de cambio de diseño (CLS) de entre 0,4 y 1,0, y las imágenes diferidas del pie se pedían antes de cualquier scroll. La causa era un único texto traducido en el armazón de la app: sin el soporte de i18n de la hidratación, Angular se saltaba la hidratación, descartaba la página prerenderizada y la volvía a pintar, dejando el contenido principal vacío durante un momento. Una línea en la configuración de la app lo arregló:',
        },
      },
      {
        type: 'code',
        code: 'provideClientHydration(withNoIncrementalHydration(), withI18nSupport()),',
        label: { en: 'src/app/app.config.ts', es: 'src/app/app.config.ts' },
      },
      {
        type: 'paragraph',
        text: {
          en: 'A unit test cannot see this bug, because it only shows in the prerendered output. So the build now ends with a check that fails when a prerendered page would not hydrate, next to the one that checks every page against the Content-Security-Policy.',
          es: 'Un test unitario no puede ver este bug, porque solo aparece en la salida prerenderizada. Por eso la build termina ahora con una comprobación que falla si una página prerenderizada no se hidrataría, junto a la que comprueba cada página contra la Content-Security-Policy.',
        },
      },
    ],
  },
  {
    heading: { en: 'The final polish', es: 'El pulido final' },
    blocks: [
      {
        type: 'paragraph',
        text: {
          en: 'With the three parts in place, I went through the whole site and asked for these corrections:',
          es: 'Con las tres partes en su sitio, repasé todo el sitio y pedí estas correcciones:',
        },
      },
      {
        type: 'list',
        items: [
          {
            en: 'The footer leads with the workbench, the forge and the anvil. As it narrows, the cabinet leaves first, then the tub, then the coal. The pieces were rendered again for their new places, so the fire lights the workbench beside it.',
            es: 'El pie empieza por el banco de trabajo, la fragua y el yunque. Cuando se estrecha, sale primero el armario, luego la tina y luego el carbón. Las piezas se renderizaron de nuevo para sus nuevos sitios, así que el fuego ilumina el banco que tiene al lado.',
          },
          {
            en: 'The header stays at the top while the page scrolls, as a rounded bar that is dark over the intro in both themes. Keyboard focus and section links never land under it.',
            es: 'La cabecera se queda arriba mientras la página se desplaza, como una barra redondeada que es oscura sobre la intro en los dos temas. Ni el foco del teclado ni los enlaces a las secciones quedan nunca debajo de ella.',
          },
          {
            en: 'The run-up is shorter: the hammer’s first rise now takes 8 % of the scroll, so on a 900 px high screen the first blow lands about 215 px after the stage pins.',
            es: 'La subida inicial es más corta: la primera subida del martillo ocupa ahora el 8 % del scroll, así que en una pantalla de 900 px de alto el primer golpe cae unos 215 px después de que el escenario quede fijo.',
          },
          {
            en: 'Sparks rise in the side margins of the stage while the intro plays, under the same rules as on the rest of the page.',
            es: 'Mientras se reproduce la intro suben chispas en los márgenes laterales del escenario, con las mismas reglas que en el resto de la página.',
          },
        ],
      },
      {
        type: 'paragraph',
        text: {
          en: 'The shorter run-up is a mapping from scroll progress to frame in two pieces:',
          es: 'La subida más corta es una correspondencia en dos tramos entre el avance del scroll y el fotograma:',
        },
      },
      {
        type: 'code',
        code: [
          'export const RUN_UP_SHARE = 0.08;',
          '',
          'export function frameAt(progress: number, count: number, firstImpact: number): number {',
          '  const p = clamp(progress, 0, 1);',
          '  if (p <= RUN_UP_SHARE) return Math.round((p / RUN_UP_SHARE) * firstImpact);',
          '  const rest = (p - RUN_UP_SHARE) / (1 - RUN_UP_SHARE);',
          '  return Math.round(firstImpact + rest * (count - 1 - firstImpact));',
          '}',
        ].join('\n'),
        label: {
          en: 'src/app/home/forge-intro/forge-intro.player.ts',
          es: 'src/app/home/forge-intro/forge-intro.player.ts',
        },
      },
    ],
  },
  {
    heading: { en: 'What it taught', es: 'Qué me enseñó' },
    blocks: [
      {
        type: 'list',
        items: [
          {
            en: 'Limits are measured in the browser, not guessed: the heading’s place beside the scene, its contrast and the run-up were all tuned on screenshots at real screen sizes.',
            es: 'Los límites se miden en el navegador, no se adivinan: el sitio del titular junto a la escena, su contraste y la subida inicial se ajustaron con capturas a tamaños de pantalla reales.',
          },
          {
            en: 'Budgets go in the design before the assets exist: the frame sets have a weight limit, and the render reports their totals.',
            es: 'Los presupuestos van en el diseño antes de que existan los recursos: los juegos de fotogramas tienen un límite de peso, y el render informa de sus totales.',
          },
          {
            en: 'Some bugs only show in the build’s output, so the build checks it: a page that would break under the Content-Security-Policy, or one that would not hydrate, fails it.',
            es: 'Algunos bugs solo aparecen en la salida de la build, así que la build la comprueba: una página que se rompería con la Content-Security-Policy, o una que no se hidrataría, la hace fallar.',
          },
          {
            en: 'Decorative motion always has a way to stop: reduced motion, the motion toggle and a hidden page all stop it.',
            es: 'El movimiento decorativo siempre tiene forma de parar: el movimiento reducido, el botón de movimiento y una página oculta lo detienen.',
          },
        ],
      },
      {
        type: 'paragraph',
        text: {
          en: 'The forge is finished for now. This article tells its story up to the final polish, in December 2026.',
          es: 'Por ahora la forja está terminada. Este artículo cuenta su historia hasta el pulido final, en diciembre de 2026.',
        },
      },
    ],
  },
];
