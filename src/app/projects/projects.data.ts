import { Project } from './project';

/**
 * The projects shown on the site, in display order. Adding or editing a project changes only this
 * file (and an image under `public/projects/` if it has a screenshot). Rules checked by
 * `projects.data.spec.ts`; texts describe only public facts.
 */
export const PROJECTS: readonly Project[] = [
  {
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
    status: 'in-development',
    kind: 'developer-tool',
    date: '2026-11',
    links: { code: 'https://github.com/modular-forge/anvil-hq' },
    cover: { detail: 'anvil serve' },
  },
  {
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
    date: '2026-10',
    links: { code: 'https://github.com/modular-forge/ci-web' },
    cover: { detail: 'uses: modular-forge/ci-web' },
  },
  {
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
    date: '2025-10',
    links: {},
    cover: { detail: 'Android · iOS' },
  },
];
