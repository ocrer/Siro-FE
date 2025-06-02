import { Component, OnInit } from '@angular/core';
import { RequestService } from 'src/app/services/request.service';

@Component({
  selector: 'app-document-viewer',
  templateUrl: './document-viewer.component.html',
  styleUrl: './document-viewer.component.scss'
})
export class DocumentViewerComponent implements OnInit {
  files: any[] = [];
  previewFile: any = null;

  constructor(private requestService: RequestService) {}

  ngOnInit(): void {
    this.requestService.getDocumentList().subscribe(files => {
      this.files = files;
    });
  }

  viewFile(file: any): void {
    this.previewFile = file;
  }

  closePreview(): void {
    this.previewFile = null;
  }

  getFileUrl(fileName: string): string {
    return `/media/uploads/${fileName}`;
  }

}

