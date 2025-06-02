import { Component, OnInit } from '@angular/core';

import { NavigationEnd, Router, Event as RouterEvent } from '@angular/router';
import { Subscription } from 'rxjs';
import { filter } from 'rxjs/operators';
import { AuthService } from '../services/auth.service';


@Component({
  selector: 'app-sidebar',
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.css']
})
export class SidebarComponent implements OnInit {

  esInterno: boolean = false;
  esExterno: boolean = false;

  siteUrl = location.protocol + '//' + location.host
  
  collapsed: boolean = false;
  subMenuStates: { [key: string]: boolean } = {};
  private subscription: Subscription = new Subscription();
  currentRoute: string = '';

  constructor(public authService: AuthService, private router: Router) {
    this.subscription = this.router.events.pipe(
      filter((event: RouterEvent): event is NavigationEnd => event instanceof NavigationEnd)
    ).subscribe((event: NavigationEnd) => {
      this.currentRoute = event.urlAfterRedirects;
      //this.isLoginPage = this.currentRoute.includes('/login');
      if (authService.esAutenticado()) {
        this.esInterno = authService.esInterno();
        this.esExterno = authService.esExterno();
        //console.log(this.esExterno);
        
      }
    });
  }

  redirectClick(ruta: string) {
    this.router.navigate([`/${ruta}`])
  }

  ngOnInit() {
    this.initializeSubMenuStates();
    
  }

  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }

  sidebarCollapse() {
  
    // Si la barra lateral se colapsa, contraer todos los submenús
    if (this.collapsed) {
      for (let key in this.subMenuStates) {
        this.subMenuStates[key] = false;
      }
    }
  }
  

  toggleSubMenu(subMenuId: string) {
    if (this.collapsed) {
      this.collapsed = false;
    }
    this.subMenuStates[subMenuId] = !this.subMenuStates[subMenuId];
    console.log(subMenuId)
    console.log(this.subMenuStates['submenu1'])
  }
  

  isSubMenuOpen(subMenuId: string): boolean {
    return this.subMenuStates[subMenuId];
  }

  private initializeSubMenuStates() {
    this.subMenuStates = {
      'submenu1': false,
      'submenu2': false,
      'crearTramite': false  // Add your new submenu
    };
  }

  salir(){
    this.authService.logout(); 
  }

  esBandejaDireccion(): boolean{
    return this.currentRoute.includes('/direccion');
  }

  esBandejaColaborador(): boolean{
    return this.currentRoute.includes('/colaborador');
  }

  esBandejaAsignacion(): boolean {
    return this.currentRoute.includes('/asignaciondoc');
  }

  esIngresoDoc(): boolean {
    return this.currentRoute.includes('/ingresodoc');
  }
}
