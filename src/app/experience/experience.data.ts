import { Localized } from '../projects/project';
import { ExperienceCase, Position } from './experience';

const NTT_DATA = 'NTT DATA';

const CLIENT: Localized = {
  en: 'client: an occupational health organisation',
  es: 'cliente: una organización de salud laboral',
};

/**
 * Real cases from the owner's work, in display order. Only what the owner's CV states: the client
 * is never named and no figure appears that the CV does not give.
 */
export const CASES: readonly ExperienceCase[] = [
  {
    employer: NTT_DATA,
    client: CLIENT,
    title: {
      en: 'End-to-end expense compensation',
      es: 'Compensación de gastos de punta a punta',
    },
    context: {
      en: 'Two hybrid apps (Angular, Ionic and Cordova) and a .NET web application where patients and companies follow their cases, with more than 43,000 downloads on iOS and Android.',
      es: 'Dos apps híbridas (Angular, Ionic y Cordova) y una web en .NET donde pacientes y empresas siguen sus casos, con más de 43.000 descargas en iOS y Android.',
    },
    problem: {
      en: 'Expense compensation was a manual process: it slowed down the customer support team and was a frequent source of incidents.',
      es: 'La compensación de gastos era un proceso manual: frenaba al equipo de atención al cliente y era una fuente habitual de incidencias.',
    },
    action: {
      en: 'I took on the whole feature, the largest in the project: planning, design, the .NET backend and the Angular frontend, including the rules that calculate the compensation for trips in the patient’s own vehicle.',
      es: 'Me encargué de la funcionalidad completa, la más grande del proyecto: planificación, diseño, el backend en .NET y el frontend en Angular, incluidas las reglas que calculan la compensación de los desplazamientos en vehículo propio.',
    },
    result: {
      en: 'The process now runs inside the apps, without the manual work that held up customer support and caused incidents.',
      es: 'El proceso funciona ahora dentro de las apps, sin el trabajo manual que frenaba a atención al cliente y provocaba incidencias.',
    },
  },
  {
    employer: NTT_DATA,
    client: CLIENT,
    title: {
      en: 'A critical upgrade on arrival',
      es: 'Una actualización crítica al llegar',
    },
    context: {
      en: 'When I joined the project, the same two apps relied on outdated Android APIs, old Cordova platforms for iOS and Android, and libraries that no longer worked together.',
      es: 'Cuando llegué al proyecto, las mismas dos apps dependían de APIs de Android desactualizadas, plataformas de Cordova antiguas para iOS y Android y librerías que ya no funcionaban entre sí.',
    },
    problem: {
      en: 'The project no longer built, so neither app could be published to the stores.',
      es: 'El proyecto ya no compilaba, así que ninguna de las dos apps se podía publicar en las tiendas.',
    },
    action: {
      en: 'I took on the migration: I updated the Android APIs and the Cordova platforms for iOS and Android and resolved the incompatibilities between the outdated libraries.',
      es: 'Me encargué de la migración: actualicé las APIs de Android y las plataformas de Cordova para iOS y Android y resolví las incompatibilidades entre las librerías desactualizadas.',
    },
    result: {
      en: 'The project built again and both apps went back to being published on the App Store and Google Play.',
      es: 'El proyecto volvió a compilar y las dos apps volvieron a publicarse en el App Store y en Google Play.',
    },
  },
];

/** What the owner is responsible for in the current job, one item per line of the list. */
export const DAY_TO_DAY: readonly Localized[] = [
  {
    en: 'I maintain the two mobile apps on my own and work with the team on large features that also involve the .NET web application.',
    es: 'Mantengo yo solo las dos apps móviles y trabajo con el equipo en las funcionalidades grandes que también afectan a la web en .NET.',
  },
  {
    en: 'I am the team’s reference for mobile development: colleagues come to me with questions about how a feature works, and I help them solve them.',
    es: 'Soy la referencia del equipo en desarrollo móvil: mis compañeros me consultan dudas sobre cómo funciona una funcionalidad y les ayudo a resolverlas.',
  },
  {
    en: 'I decide the scope of each task (Angular frontend, the apps’ backend, the architecture shared with the web, database or batch processes) and plan the deployment order so updates reach users with no interruption.',
    es: 'Defino el alcance de cada tarea (frontend en Angular, backend de las apps, arquitectura compartida con la web, base de datos o procesos batch) y planifico el orden de despliegue para que las actualizaciones lleguen sin cortes.',
  },
  {
    en: 'I resolve critical incidents and look after quality and delivery: unit tests with Karma and Jasmine, SonarQube, SQL Server and releases on the App Store and Google Play, within Scrum.',
    es: 'Resuelvo incidencias críticas y me ocupo de la calidad y las entregas: tests unitarios con Karma y Jasmine, SonarQube, SQL Server y publicaciones en el App Store y Google Play, dentro de Scrum.',
  },
  {
    en: 'I brought an AI-assisted development workflow (Claude Code, Codex and OpenSpec) from a personal project to the team’s Angular apps and a .NET project.',
    es: 'Llevé un flujo de desarrollo asistido por IA (Claude Code, Codex y OpenSpec) de un proyecto personal a las apps Angular del equipo y a un proyecto .NET.',
  },
];

/** Career timeline, most recent first. */
export const POSITIONS: readonly Position[] = [
  {
    from: 2023,
    to: null,
    role: { en: 'Full-stack developer', es: 'Desarrollador fullstack' },
    employer: NTT_DATA,
  },
  {
    from: 2023,
    to: 2023,
    role: { en: 'Front-end developer', es: 'Desarrollador frontend' },
    employer: NTT_DATA,
  },
  {
    from: 2021,
    to: 2022,
    role: { en: 'Full-stack developer', es: 'Desarrollador fullstack' },
    employer: 'CETEM',
  },
];
