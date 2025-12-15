import { Component, computed, effect, inject } from '@angular/core';
import { Services } from '../../services/services';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { toSignal } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-contact-form',
  standalone: true,
  imports: [FormsModule, ReactiveFormsModule, RouterLink],
  templateUrl: './contact-form.html',
  styleUrl: './contact-form.css',
})
export class ContactForm {
  router = inject(Router);
  api = inject(Services);
  private fb = inject(FormBuilder);
  route = inject(ActivatedRoute);
  paramsMap = toSignal(this.route.paramMap);
  userId = computed(() => this.paramsMap()?.get('id') || '');
  getContactById = toSignal(this.api.getContactId(this.userId()));
  EditMode = computed(() => !!this.userId());

  constructor(){
    effect(()=>{
      if (this.EditMode()) {
        let contact = this.getContactById();
        this.form.patchValue(contact);
      }
    })
  }

  form = this.fb.group({
    name: ['', [Validators.required]],
    email: ['', [Validators.email, Validators.required]],
    phone_no: ['', [Validators.required, Validators.minLength(10)]],
    image_url: ['', [Validators.required]],
  });

  async saveContact() {
    const payload = this.form.value;

    try {
      let api = this.EditMode()
        ? this.api.updateContact(this.userId(), payload)
        : this.api.addContact(payload);
      api.subscribe((next) => {
        alert(`Contact ${this.EditMode() ? 'updated' : 'added'} successfully!`);
        this.router.navigate(['/']);
      });
    } catch (err: any) {
      alert('Error adding contact: ' + (err.message || err));
    }
  }
}
