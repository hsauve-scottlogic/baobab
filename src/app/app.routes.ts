import { Routes } from '@angular/router';
import { adminGuard, authGuard } from './core/auth.guard';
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
    canActivate: [authGuard],
    title: 'submit.title',
  },
  {
    path: 'login',
    loadComponent: () => import('./pages/login/login-page').then((m) => m.LoginPage),
    title: 'auth.title',
  },
  {
    path: 'account',
    loadComponent: () => import('./pages/account/account-page').then((m) => m.AccountPage),
    canActivate: [authGuard],
    title: 'account.title',
  },
  {
    path: 'admin',
    loadComponent: () => import('./pages/admin/admin-page').then((m) => m.AdminPage),
    canActivate: [adminGuard],
    title: 'admin.title',
  },
  {
    path: '**',
    loadComponent: () => import('./pages/not-found/not-found-page').then((m) => m.NotFoundPage),
    title: 'notFound.title',
  },
];
