import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class Services {
  api = inject(HttpClient);

  getAllContacts() {
    return this.api.get<any>(`${environment.API_URL}/contacts`);
  }

  getContactId(id: string) {
    return this.api.get<any>(`${environment.API_URL}/contacts/${id}`);
  }
  getUploadPresignedUrl(path: string, filename: string) {
    return this.api.get<{
      success: boolean;
      data: {
        uploadUrl: string;
        key: string;
      };
    }>(`${environment.API_URL}/s3/upload-url`, {
      params: { path, filename },
    });
  }

  getFileSignedUrl(key: string) {
    return this.api.get<{
      success: boolean;
      data: { url: string };
    }>(`${environment.API_URL}/s3/file-url`, {
      params: { key },
    });
  }


  addContact(contact: any) {
    return this.api.post<any>(`${environment.API_URL}/contacts`, contact);
  }

  updateContact(id: string, contact:any){
    return this.api.put<any>(`${environment.API_URL}/contacts/${id}`, contact);
  }

  deleteContact(contactName: string) {
    return this.api.delete<any>(`${environment.API_URL}/contacts/${contactName}`);
  }
}
