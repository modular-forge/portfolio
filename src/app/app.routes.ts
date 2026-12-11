import { Routes } from '@angular/router';
import {
  entryBodyResolver,
  entryDescriptionResolver,
  entryResolver,
  entryTitleResolver,
} from './projects/entry.resolvers';

/** Route `data.title` and `data.description` feed the page metadata (`PageMetadata`). */
export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./home/home').then((m) => m.Home),
    data: {
      title: $localize`:home page title|Title of the home page shown in the browser tab:Jesús García Pérez · Angular developer`,
      description: $localize`:home page description|Meta description of the home page for search engines:Jesús García Pérez, software engineer who builds hybrid mobile apps with Angular and Ionic and full-stack web apps. Projects and contact.`,
    },
  },
  {
    path: 'projects/:slug',
    loadComponent: () => import('./projects/entry-page/entry-page').then((m) => m.EntryPage),
    resolve: {
      entry: entryResolver,
      body: entryBodyResolver,
      title: entryTitleResolver,
      description: entryDescriptionResolver,
    },
  },
];
