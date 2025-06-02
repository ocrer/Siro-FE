import { Component, OnInit, EventEmitter, Output } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
//import { ItemFile } from '../../../../../web-sit/src/app/models/filedata';
import { FileUploadService } from 'src/app/services/file-upload.service';
import { RequestService } from 'src/app/services/request.service';
import { DocumentType } from 'src/app/models/db-models/DB-models.model';

@Component({
  selector: 'app-file-upload',
  templateUrl: './file-upload.component.html',
  styleUrls: ['./file-upload.component.css']
})
export class FileUploadComponent {
  selectedFiles: File[] = [];
  selectedFile: File | null = null;
  contentType: string = '';
  objectId: number = 0;
  formFile: FormGroup;
  tiposDoc: DocumentType[] = [];
  files: any[] = [];
  editingFileIndex: number | null = null;

  @Output() fileUploaded = new EventEmitter<{ file: File, documentType: string }>();


  constructor(private fileUploadService: FileUploadService, private fb: FormBuilder, private requestService: RequestService) {
    this.formFile = this.fb.group({
      file: ['', Validators.required],
      documentType: ['', Validators.required]
    });
  }

  ngOnInit() {
    this.requestService.getDocumentTypes().subscribe({
      next: data => {
        this.tiposDoc = data;
        this.tiposDoc = this.tiposDoc.filter(tipo => tipo.id <= 12)
      }
    })
  }

  getTipoDoc(id: string | number): string {
    if (typeof id == 'string') id = parseInt(id);
    return this.tiposDoc.find(tipo => tipo.id == id)?.document_type || '';
  }

  onFileChange(event: any) {
    this.selectedFiles = Array.from(event.target.files);
  }

  onUpload() {
    if (this.selectedFile && this.formFile.valid) {
      this.fileUploaded.emit({ file: this.selectedFile, documentType: this.formFile.value.documentType });
    } else {
      console.error('Debe seleccionar un archivo y un tipo de documento');
    }
  }

  addFileData() {
    if (!this.formFile.valid || this.selectedFiles.length === 0) return;

    const documentType = this.formFile.controls['documentType'].value;

    this.selectedFiles.forEach(file => {
      const existingFileIndex = this.files.findIndex(f => f.file.name === file.name);
      if (existingFileIndex !== -1) {
        this.files[existingFileIndex] = {
          file: file,
          documentType: documentType,
          formType: 1
        };
      } else {
        this.files.push({
          file: file,
          documentType: documentType,
          formType: 1
        });
      }
    });

    // Clear selected files after adding
    this.selectedFiles = [];
    this.formFile.reset();
  }

  removeFile(index: number) {
    this.files.splice(index, 1);
  }

  editFile(index: number) {
    this.editingFileIndex = index;
    document.getElementById('editFileInput')?.click();
  }

  onEditFileChange(event: any) {
    const file = event.target.files[0];
    if (file && this.editingFileIndex !== null) {
      this.files[this.editingFileIndex].file = file;
      this.editingFileIndex = null;
    }
  }

  changeFile(index: number, event: any) {
    const file = event.target.files[0];
    if (file) {
      this.files[index].file = file;
    }
  }

  postFile(folio: string, user: number) {
    console.log(folio, user);

    if (this.files.length > 0) {
      this.files.forEach(fileData => {
        this.fileUploadService.uploadFile(
          fileData.file,
          fileData.documentType,
          folio,
          user
        ).subscribe({
          next: (response) => {
            console.log('File uploaded successfully', response);
            this.fileUploaded.emit({ file: fileData.file, documentType: fileData.documentType });
          },
          error: (error) => {
            console.error('Error uploading file', error);
          }
        });
      });
    } else {
      console.error('Debe seleccionar un archivo y un tipo de documento');
    }
  }

}
