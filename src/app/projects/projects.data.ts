import { Entry } from './entry';

/**
 * The entries of the projects section, projects and articles, in display order. Adding or editing
 * a project changes only this file (and images under `public/projects/` if it has a screenshot or a
 * gallery); an article also has its body module under `articles/`. Rules checked by
 * `projects.data.spec.ts`; texts describe only public facts.
 */
export const ENTRIES: readonly Entry[] = [
  {
    type: 'project',
    slug: 'anvil',
    name: 'anvil',
    summary: {
      en: 'A local project manager for one person with many projects: tasks and decisions as files in your own git repository, a web board and a Claude Code plugin.',
      es: 'Un gestor de proyectos local para una persona con muchos proyectos: tareas y decisiones como archivos en tu propio repositorio git, un tablero web y un plugin para Claude Code.',
    },
    description: [
      {
        en: 'anvil keeps projects, tasks, features, bugs, decisions and ideas as Markdown and JSON files in a private git repository of your own, so every change has history and a backup. The anvil command reads and writes them: it validates each change and commits only the files it touched.',
        es: 'anvil guarda proyectos, tareas, funcionalidades, bugs, decisiones e ideas como archivos Markdown y JSON en un repositorio git privado tuyo, así que cada cambio tiene historial y copia de seguridad. El comando anvil los lee y los escribe: valida cada cambio y hace commit solo de los archivos que ha tocado.',
      },
      {
        en: 'It is written in TypeScript that Node.js runs directly, with no dependencies to install. A local board built with Angular shows the same data and listens only on your own machine.',
        es: 'Está escrito en TypeScript que Node.js ejecuta directamente, sin dependencias que instalar. Un tablero local hecho con Angular muestra los mismos datos y solo escucha en tu propio equipo.',
      },
      {
        en: 'Its Claude Code plugin brings each project into the sessions: when a session starts in a repository anvil knows, Claude receives the briefing (what is in progress, blocked and next, and the last journal note), keeps the items up to date while it works and asks before creating or closing one. At the end, a command proposes the updates and the journal note for the next session.',
        es: 'Su plugin para Claude Code lleva cada proyecto a las sesiones: cuando una sesión empieza en un repositorio que anvil conoce, Claude recibe el resumen (qué está en curso, bloqueado y pendiente, y la última nota del diario), mantiene los elementos al día mientras trabaja y pregunta antes de crear o cerrar uno. Al terminar, un comando propone las actualizaciones y la nota del diario para la siguiente sesión.',
      },
      {
        en: 'I use it every day in my own projects.',
        es: 'Lo uso a diario en mis propios proyectos.',
      },
    ],
    technologies: ['typescript', 'nodejs', 'angular', 'claude'],
    status: 'published',
    kind: 'developer-tool',
    platforms: ['cli', 'claude-code'],
    date: '2026-11',
    links: { code: 'https://github.com/modular-forge/anvil-hq' },
    licence: 'open-source',
    cover: {
      image: 'projects/anvil/03-panel-960.webp',
      alt: {
        en: "The board with a feature's detail panel open: status, priority, the Markdown file it lives in, its child tasks and its history from git.",
        es: 'El tablero con el panel de detalle de una funcionalidad abierto: estado, prioridad, el archivo Markdown donde vive, sus tareas hijas y su historial de git.',
      },
      width: 960,
      height: 600,
    },
    gallery: {
      video: {
        url: 'https://youtu.be/FhcKbI_Xdoo',
        thumbnail: {
          image: 'projects/anvil/video.webp',
          alt: {
            en: 'Play the anvil demo video (1:17)',
            es: 'Reproducir el vídeo de demostración de anvil (1:17)',
          },
          width: 1280,
          height: 720,
        },
      },
      screenshots: [
        {
          image: 'projects/anvil/01-home.webp',
          alt: {
            en: "anvil's Home view: the items in progress or blocked across every project, an inbox notice and one card per project with its counts by status.",
            es: 'Vista de inicio de anvil: las tareas en curso o bloqueadas de todos los proyectos, un aviso de la bandeja de entrada y una tarjeta por proyecto con sus recuentos por estado.',
          },
          width: 1920,
          height: 1200,
        },
        {
          image: 'projects/anvil/02-board.webp',
          alt: {
            en: 'Kanban board of an example project in anvil, with Backlog, Todo, Doing, Blocked, Done and Released columns and filters by kind, label and priority.',
            es: 'Tablero kanban de un proyecto de ejemplo en anvil, con columnas Backlog, Todo, Doing, Blocked, Done y Released y filtros por tipo, etiqueta y prioridad.',
          },
          width: 1920,
          height: 1200,
        },
        {
          image: 'projects/anvil/03-panel.webp',
          alt: {
            en: "The board with a feature's detail panel open: status, priority, the Markdown file it lives in, its child tasks and its history from git.",
            es: 'El tablero con el panel de detalle de una funcionalidad abierto: estado, prioridad, el archivo Markdown donde vive, sus tareas hijas y su historial de git.',
          },
          width: 1920,
          height: 1200,
        },
        {
          image: 'projects/anvil/04-item.webp',
          alt: {
            en: 'An anvil task page with a checklist of steps, one of three checked, and a notice that it cannot be closed while steps remain unchecked.',
            es: 'Página de una tarea en anvil con una lista de pasos, uno de tres marcado, y un aviso de que no se puede cerrar mientras queden pasos sin marcar.',
          },
          width: 1920,
          height: 1200,
        },
        {
          image: 'projects/anvil/05-journal.webp',
          alt: {
            en: "A project's journal in anvil: a box to write today's note and earlier dated notes that link to the items they mention.",
            es: 'El diario de un proyecto en anvil: un cuadro para escribir la nota de hoy y notas anteriores con fecha que enlazan a las tareas que mencionan.',
          },
          width: 1920,
          height: 1200,
        },
        {
          image: 'projects/anvil/06-inbox.webp',
          alt: {
            en: "anvil's Inbox: ideas and problems that do not belong to a project yet, filtered into problems and ideas.",
            es: 'Bandeja de entrada de anvil: ideas y problemas que aún no pertenecen a ningún proyecto, filtrados en problemas e ideas.',
          },
          width: 1920,
          height: 1200,
        },
        {
          image: 'projects/anvil/07-general.webp',
          alt: {
            en: "anvil's General view: decisions that apply to every project, one in force and an older one marked as superseded by it.",
            es: 'Vista General de anvil: decisiones que se aplican a todos los proyectos, una vigente y otra anterior marcada como sustituida por ella.',
          },
          width: 1920,
          height: 1200,
        },
        {
          image: 'projects/anvil/08-release.webp',
          alt: {
            en: 'Publishing a release in anvil: the first of three steps, choosing the version, with patch, minor and major suggestions based on the last release.',
            es: 'Publicar una versión en anvil: el primero de tres pasos, elegir el número de versión, con sugerencias de parche, menor y mayor a partir de la última versión.',
          },
          width: 1920,
          height: 1200,
        },
        {
          image: 'projects/anvil/09-palette.webp',
          alt: {
            en: 'anvil\'s search palette, opened with Ctrl K over a project board, listing the items that match the word "split".',
            es: 'La paleta de búsqueda de anvil, abierta con Ctrl K sobre el tablero de un proyecto, con las tareas que coinciden con la palabra «split».',
          },
          width: 1920,
          height: 1200,
        },
      ],
    },
  },
  {
    type: 'project',
    slug: 'ci-web',
    name: 'ci-web',
    summary: {
      en: 'A reusable GitHub Actions workflow that checks, builds and deploys my static websites, then confirms from the Internet that the new version is live.',
      es: 'Un workflow reutilizable de GitHub Actions que verifica, compila y despliega mis webs estáticas, y comprueba desde Internet que la versión nueva está publicada.',
    },
    description: [
      {
        en: 'Each website calls it from its own CI with a few inputs. It runs the checks the project defines (linting, formatting, unit tests with coverage, translations) and builds once; every push to main deploys that same build to my own server.',
        es: 'Cada web lo llama desde su propia CI con unos pocos parámetros. Ejecuta las comprobaciones que define el proyecto (lint, formato, tests unitarios con cobertura, traducciones) y compila una sola vez; cada push a main despliega ese mismo build en mi propio servidor.',
      },
      {
        en: 'After deploying, it checks from the Internet that the published version is the new one and that the security headers are in place. It also handles Angular sites built once per language.',
        es: 'Después de desplegar, comprueba desde Internet que la versión publicada es la nueva y que las cabeceras de seguridad están presentes. También admite webs Angular compiladas una vez por idioma.',
      },
      {
        en: 'Projects pin it by full commit SHA and Dependabot proposes each new version. This portfolio and my other websites are deployed with it.',
        es: 'Los proyectos lo fijan por el SHA completo del commit y Dependabot propone cada versión nueva. Este portfolio y el resto de mis webs se despliegan con él.',
      },
    ],
    technologies: ['github-actions', 'nodejs'],
    status: 'published',
    kind: 'developer-tool',
    platforms: ['github-actions'],
    date: '2026-10',
    links: { code: 'https://github.com/modular-forge/ci-web' },
    licence: 'source-available',
    cover: { detail: 'uses: modular-forge/ci-web' },
  },
  {
    type: 'project',
    slug: 'claude-harness',
    name: 'claude-harness',
    summary: {
      en: 'Claude Code harness templates for my projects: instructions, rules, subagents, skills, hooks, permissions and MCP servers that each project copies and adapts when it starts.',
      es: 'Plantillas de configuración (harness) de Claude Code para mis proyectos: instrucciones, reglas, subagentes, skills, hooks, permisos y servidores MCP que cada proyecto copia y adapta al empezar.',
    },
    description: [
      {
        en: "The adapted copy lives in each project's own repository; claude-harness only keeps the generic base. There are two templates: web-angular, for Angular websites, and node-tooling, for dependency-free Node and TypeScript tools.",
        es: 'La copia adaptada vive en el repositorio de cada proyecto; claude-harness solo guarda la base genérica. Hay dos plantillas: web-angular, para webs Angular, y node-tooling, para herramientas de Node y TypeScript sin dependencias.',
      },
      {
        en: 'Every template works with the same flow: anvil tracks the work and OpenSpec holds the decisions. Work is classified as trivial, small, normal or risky; in normal and risky work each task goes to the subagent it names, and Claude stops for a review before every commit.',
        es: 'Todas las plantillas siguen el mismo flujo: anvil registra el trabajo y OpenSpec guarda las decisiones. El trabajo se clasifica como trivial, pequeño, normal o arriesgado; en el trabajo normal y arriesgado cada tarea va al subagente que tiene asignado, y Claude se detiene para una revisión antes de cada commit.',
      },
      {
        en: 'Git hooks scan every commit for secrets with gitleaks and refuse pushes to main. It is shared as is, as a reference, and follows my own preferences. This portfolio is developed with its web-angular template.',
        es: 'Unos hooks de git revisan cada commit en busca de secretos con gitleaks y rechazan los push a main. Se comparte como referencia, tal cual, y sigue mis propias preferencias. Este portfolio se desarrolla con su plantilla web-angular.',
      },
    ],
    technologies: ['claude', 'openspec', 'angular', 'nodejs', 'typescript'],
    status: 'published',
    kind: 'developer-tool',
    platforms: ['claude-code'],
    date: '2026-10',
    links: { code: 'https://github.com/modular-forge/claude-harness' },
    licence: 'source-available',
    cover: { detail: 'templates/web-angular' },
  },
  {
    type: 'article',
    slug: 'forging-the-portfolio',
    title: { en: 'Forging the portfolio', es: 'Forjando el portfolio' },
    summary: {
      en: 'How this site was redesigned as a forge: the blacksmith intro rendered in Blender, the footer scene and the final polish.',
      es: 'Cómo se rediseñó este sitio como una forja: la intro del herrero renderizada en Blender, la escena del pie y el pulido final.',
    },
    date: '2026-12',
    technologies: ['angular', 'typescript', 'blender'],
    cover: {
      image: 'projects/forging-the-portfolio/cover.webp',
      alt: {
        en: 'The blacksmith of the home page intro lands the third blow on the glowing metal, beside the whole heading: "I build mobile and full-stack apps with Angular, from idea to store."',
        es: 'El herrero de la intro de la página de inicio da el tercer golpe sobre el metal incandescente, junto al titular completo en inglés: «I build mobile and full-stack apps with Angular, from idea to store.»',
      },
      width: 1280,
      height: 720,
    },
    body: () => import('./articles/forging-the-portfolio.article').then(({ SECTIONS }) => SECTIONS),
  },
  {
    type: 'project',
    slug: 'dianto',
    name: 'Dianto',
    summary: {
      en: 'A mobile training journal for intermediate and advanced strength athletes: log every session and follow your progress over time.',
      es: 'Un diario de entrenamiento móvil para deportistas de fuerza de nivel intermedio y avanzado: registra cada sesión y sigue tu progreso con el tiempo.',
    },
    description: [
      {
        en: 'Dianto is for people who already know how to train: no beginner onboarding, just a focused, data-driven tool to record workouts and improve performance step by step.',
        es: 'Dianto es para quien ya sabe entrenar: sin tutoriales de iniciación, solo una herramienta centrada en los datos para registrar entrenamientos y mejorar el rendimiento paso a paso.',
      },
      {
        en: 'You build workouts from exercises grouped by muscle group and equipment, save them as templates and assign them to days of the week; the home screen shows the week with the days planned and done.',
        es: 'Creas entrenamientos con ejercicios agrupados por grupo muscular y material, los guardas como plantillas y los asignas a días de la semana; la pantalla de inicio muestra la semana con los días planificados y completados.',
      },
      {
        en: 'During a session it times the rest between sets, logs the reps, weight, RIR and notes of each set, and shows your latest personal records and a live chart against the previous session of the same exercise. When you finish, you save the session with a name, notes and how tired you feel.',
        es: 'Durante la sesión cronometra el descanso entre series, registra las repeticiones, el peso, el RIR y las notas de cada serie, y muestra tus últimas marcas personales y una gráfica en directo frente a la sesión anterior del mismo ejercicio. Al terminar, guardas la sesión con un nombre, notas y tu nivel de fatiga.',
      },
      {
        en: 'The history keeps every session with its sets, weights, total volume and a body map of the muscles worked, and the progress charts follow each exercise and muscle group over time.',
        es: 'El historial guarda cada sesión con sus series, pesos, volumen total y un mapa corporal de los músculos trabajados, y las gráficas de progreso siguen cada ejercicio y grupo muscular a lo largo del tiempo.',
      },
      {
        en: 'It is a hybrid app for Android and iOS built with Angular, Ionic and Capacitor, with Supabase for sign-in, the PostgreSQL database and file storage. It is in development; its store links will appear here once it is published.',
        es: 'Es una app híbrida para Android e iOS hecha con Angular, Ionic y Capacitor, con Supabase para el inicio de sesión, la base de datos PostgreSQL y el almacenamiento de archivos. Está en desarrollo; sus enlaces a las tiendas aparecerán aquí cuando se publique.',
      },
    ],
    technologies: ['angular', 'ionic', 'capacitor', 'typescript', 'supabase'],
    status: 'in-development',
    kind: 'mobile-app',
    platforms: ['android', 'ios'],
    date: '2025-10',
    links: {},
    cover: { detail: 'Android · iOS' },
  },
];
