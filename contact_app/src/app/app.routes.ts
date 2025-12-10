import { Routes } from '@angular/router';
import { ContactForm } from './components/contact-form/contact-form';
import { Contacts } from './components/contacts/contacts';

export const routes: Routes = [
  {
    path: '',
    component: Contacts,
  },
  {
    path: 'contact-form',
    children: [
      {
        path: '',
        component: ContactForm,
      },
      {
        path: ':id',
        component: ContactForm,
      },
    ],
  },
];
