import { Component, computed, effect, inject } from '@angular/core';
import { Services } from '../../services/services';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { toSignal } from '@angular/core/rxjs-interop';
import { firstValueFrom } from 'rxjs';
import { JsonPipe } from '@angular/common';
import { phoneNumberValidator } from '../../validators/phone-number.validator';

@Component({
  selector: 'app-contact-form',
  standalone: true,
  imports: [FormsModule, ReactiveFormsModule, RouterLink, JsonPipe],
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

  imageFile: File | null = null;
  imagePreview: string | null = null;
  
  constructor() {
    effect(() => {
      if (this.EditMode()) {
        const contact = this.getContactById();
        this.form.patchValue(contact);

        if (contact?.image_url) {
          this.loadImagePreview(contact.image_url);
        }
      }
    });
  }

  form = this.fb.group({
    name: ['', [Validators.required]],
    email: ['', [Validators.email, Validators.required]],
    phone_no: ['', [Validators.required, phoneNumberValidator(10)]],
    image_url: [''],
  });

  async saveContact() {
    try {
      if (this.imageFile) {
        const key = await this.uploadImage();
        this.form.patchValue({ image_url: key });
      }

      const payload = this.form.value;

      const req$ = this.EditMode()
        ? this.api.updateContact(this.userId(), payload)
        : this.api.addContact(payload);

      await firstValueFrom(req$);

      alert(`Contact ${this.EditMode() ? 'updated' : 'added'} successfully`);
      this.router.navigate(['/']);
    } catch (err: any) {
      alert(err.message || 'Something went wrong');
    }
  }

  onImageSelect(event: Event) {
    const input = event.target as HTMLInputElement;
    if (!input.files?.length) return;

    this.imageFile = input.files[0];

    const reader = new FileReader();
    reader.onload = () => (this.imagePreview = reader.result as string);
    reader.readAsDataURL(this.imageFile);
  }

  async uploadImage(): Promise<string> {
    if (!this.imageFile) throw new Error('No image selected');

    // 1️⃣ get upload url
    const res = await firstValueFrom(
      this.api.getUploadPresignedUrl(
        'users/avatar',               // path
        this.imageFile.name            // filename
      )
    );

    const { uploadUrl, key } = res.data;

    // 2️⃣ upload directly to S3 / MinIO
    await fetch(uploadUrl, {
      method: 'PUT',
      body: this.imageFile,
      headers: {
        'Content-Type': this.imageFile.type,
      },
    });

    // 3️⃣ return object key
    return key;
  }

  async loadImagePreview(key: string) {
    const res = await firstValueFrom(this.api.getFileSignedUrl(key));
    this.imagePreview = res.data.url;
  }
}
