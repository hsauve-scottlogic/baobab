import { Routes } from '@angular/router';
import { ListingType } from './core/models';
import { HomePage } from './pages/home/home-page';

// Titles are translation keys, resolved by TranslatedTitleStrategy.
const listings = (type: ListingType) => ({
  loadComponent: () => import('./pages/listings/listings-page').then((m) => m.ListingsPage),
  data: { type },
  title: `sections.${type}.title`,
});

export const routes: Routes = [
  { path: '', component: HomePage, title: 'nav.home' },
  { path: 'activities', ...listings('activities') },
  { path: 'volunteer', ...listings('volunteering') },
  { path: 'education', ...listings('education') },
  {
    path: 'information',
    loadComponent: () =>
      import('./pages/information/information-page').then((m) => m.InformationPage),
    title: 'sections.information.title',
  },
  {
    path: 'about',
    loadComponent: () => import('./pages/about/about-page').then((m) => m.AboutPage),
    title: 'about.title',
  },
  {
    path: 'contact',
    loadComponent: () => import('./pages/contact/contact-page').then((m) => m.ContactPage),
    title: 'contact.title',
  },
  {
    path: 'submit',
    loadComponent: () => import('./pages/submit/submit-page').then((m) => m.SubmitPage),
    title: 'submit.title',
  },
  {
    path: '**',
    loadComponent: () =>
      import('./pages/not-found/not-found-page').then((m) => m.NotFoundPage),
    title: 'notFound.title',
  },
];
