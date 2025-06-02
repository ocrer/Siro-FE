import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class FileUploadService {

  constructor(private http: HttpClient) { }

  apiurl = environment.apiUrl;

  uploadFile(file: File, contentType: string, objectId: string, userId: number, id_foranea?: number): Observable<any> {
    const formData = new FormData();
    const fileSizeInMB = (file.size / (1024 * 1024)).toFixed(2);
    formData.append('file', file);
    formData.append('content_type', contentType);
    formData.append('folio', objectId);
    formData.append('user', userId.toString());
    formData.append('file_length', fileSizeInMB);
    formData.append('file_name', file.name);
    formData.append('file_path', '/mockpath');
    if(id_foranea) formData.append('id_foranea', id_foranea.toString());

    return this.http.post(`${this.apiurl}/ocret/file_storages/`, formData);
  }
}
