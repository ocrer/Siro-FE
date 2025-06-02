import { Component } from '@angular/core';
import { EmailService } from '../services/email.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-externalredirect',
  templateUrl: './externalredirect.component.html',
  styleUrls: ['./externalredirect.component.css']
})
export class ExternalredirectComponent {

  siteUrl = location.protocol + '//' + location.host

  constructor(private redirectionService: EmailService, private router: Router) {}

  ngOnInit() {
    if(this.siteUrl.includes('gob.gt')){//si se encuentra en la url de produccion, enviar a inicio de sigo.
      this.redirectionService.redirectTo(this.siteUrl + '/frontend/sigo/inicio');
    }else{
      this.router.navigate(['/login']);
    }
    
  }
}
