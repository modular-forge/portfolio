import { Localized } from '../projects/project';
import { Language, Study, TechnologyGroup, TextPart } from './education';

/** Studies from the owner's CV, most recent first. */
export const STUDIES: readonly Study[] = [
  {
    from: 2017,
    to: 2021,
    title: {
      en: "Bachelor's Degree in Computer Engineering",
      es: 'Grado en Ingeniería Informática',
    },
    school: {
      en: 'Catholic University of Murcia (UCAM)',
      es: 'Universidad Católica de Murcia (UCAM)',
    },
  },
  {
    from: 2015,
    to: 2017,
    title: {
      en: 'Higher Vocational Degree in Networked Computer Systems Administration',
      es: 'CFGS en Administración de Sistemas Informáticos en Red',
    },
    school: { en: 'IES Las Espeñetas, Orihuela', es: 'IES Las Espeñetas, Orihuela' },
  },
];

/** Languages from the owner's CV. */
export const LANGUAGES: readonly Language[] = [
  { name: { en: 'Spanish', es: 'Español' }, level: { en: 'native', es: 'nativo' } },
  { name: { en: 'English', es: 'Inglés' }, level: { en: 'B2', es: 'B2' } },
];

/** One sentence on the main stack; the strong parts are the two key pairs. */
export const STACK_SUMMARY: { readonly [K in keyof Localized]: readonly TextPart[] } = {
  en: [
    { text: 'I work with ' },
    { text: 'Angular and TypeScript', strong: true },
    { text: ' on the web and with ' },
    { text: 'Ionic and Capacitor', strong: true },
    { text: ' in the apps.' },
  ],
  es: [
    { text: 'Trabajo con ' },
    { text: 'Angular y TypeScript', strong: true },
    { text: ' en web y con ' },
    { text: 'Ionic y Capacitor', strong: true },
    { text: ' en las apps.' },
  ],
};

/** The CV's technologies by area, in display order. */
export const TECHNOLOGY_GROUPS: readonly TechnologyGroup[] = [
  {
    title: { en: 'Front end and mobile', es: 'Frontend y móvil' },
    technologies: [
      'angular',
      'typescript',
      'ionic',
      'capacitor',
      'cordova',
      'html',
      'css',
      'angular-material',
      'primeng',
    ],
  },
  {
    title: { en: 'Back end', es: 'Backend' },
    technologies: ['dotnet', 'visual-basic', 'rest-apis', 'soap'],
  },
  {
    title: { en: 'Data and cloud', es: 'Datos y cloud' },
    technologies: ['sql-server', 'postgresql', 'supabase', 'db2', 'aws'],
  },
  {
    title: { en: 'Generative AI', es: 'IA generativa' },
    technologies: ['claude', 'openai-codex', 'openspec'],
  },
  {
    title: { en: 'Tools', es: 'Herramientas' },
    technologies: ['git', 'gitlab', 'sonarqube', 'karma', 'jasmine', 'jira', 'confluence', 'npm'],
  },
];
