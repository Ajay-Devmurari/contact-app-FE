import { Component, inject, Inject } from '@angular/core';
import { Services } from '../../services/services';
import { AsyncPipe, TitleCasePipe } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { switchMap } from 'rxjs/operators';

@Component({
  selector: 'app-contacts',
  imports: [AsyncPipe, RouterLink],
  templateUrl: './contacts.html',
  styleUrl: './contacts.css',
})
export class Contacts {
  api = inject(Services);
  contacts$ = this.api.getAllContacts();
  router = inject(Router);

  gotoAddContact() {
    this.router.navigate(['/contact-form']);
  }

  deleteContact(name: string) {
    this.contacts$ = this.api.deleteContact(name).pipe(switchMap(() => this.api.getAllContacts()));
  }
}
