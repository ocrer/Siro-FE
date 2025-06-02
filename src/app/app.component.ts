import { ChangeDetectorRef, Component } from '@angular/core';
import { NavigationEnd, Router, Event as RouterEvent } from '@angular/router';
import { L10n, loadCldr, setCulture } from "@syncfusion/ej2-base";
import { forkJoin, Subject, Subscription } from 'rxjs';
import { filter, switchMap, takeUntil } from 'rxjs/operators';
import { AuthService } from './services/auth.service';

import * as numbers from 'cldr-data/main/es-GT/numbers.json';
import * as timezones from 'cldr-data/main/es-GT/timeZoneNames.json';
import * as numbering from 'cldr-data/supplemental/numberingSystems.json'; //imports para traducción syncfusion
import * as weekData from 'cldr-data/supplemental/weekData.json';
import * as gregorian from '../assets/json/ca-gregorian.json';
import { User } from './interface/usuario/usuario';
import { RequestService } from './services/request.service';
import { AuthGroup } from './models/db-models/DB-models.model';
import { UserService } from './services/user.service';

setCulture("es-GT");
loadCldr(numbering, weekData, gregorian, numbers, timezones);

L10n.load({//traducciones a aplicar a diagrama de gantt
  'es-GT': {
    'gantt': {
      'emptyRecord': 'Sin registros para mostrar.',
      'name': 'Nombre',
      'startDate': 'Fecha de Inicio',
      'endDate': 'Fecha de Fin',
      'duration': 'Duración',
      'progress': 'Progreso',
      'dependency': 'Dependencia',
      'day': 'día',
      'hour': 'hora',
      'minute': 'minute',
      'days': 'días',
      'hours': 'horas',
      'minutes': 'minutos',
      'descripcion': 'Fecha'
    },
    'daterangepicker': {
      'startLabel': 'Fecha de Inicio',
      'endLabel': 'Fecha de Fin',
      'applyText': 'Confirmar',
      'cancelText': 'Cancelar',
      'selectedDays': 'Selecciona una fecha límite.',
      'days': 'días'
    },
    'datepicker': {
      'today': 'Hoy'
    }
  }
})

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent {
  siteUrl = location.protocol + '//' + location.host

  private subscription: Subscription = new Subscription();
  isLoginPage: boolean = false;
  currentRoute: string = '';

  collapsed = true;
  subMenuStates: { [key: string]: boolean } = {};

  esAdmin: boolean = false;
  esGerencia: boolean= false;
  esDireccion: boolean= false;
  esCooperacion: boolean= false;

  user?: any;
  internalUser: any[] = [];
  authGroups: AuthGroup[] = [];
  direccionesList: any[] = [];
  direccionUsuario: any;
  grupoUsuario: any;
  direccionUsuarioNombre: string = ''; // Will store mapped name of direccion
  grupoUsuarioNombre: string = ''; // Will store mapped name of group
  isLoading: boolean = false;
  private destroy$ = new Subject<void>();
  direcciones: any[] = [];
  grupos: any[] = [];

  constructor(
    private router: Router, 
    private authService: AuthService, 
    private requestService: RequestService, 
    private userService: UserService,
    private cdr: ChangeDetectorRef
    ) {

  }

  ngOnInit(): void {
    this.subscription = this.router.events.pipe(
      filter((event: RouterEvent): event is NavigationEnd => event instanceof NavigationEnd)
    ).subscribe((event: NavigationEnd) => {
      this.currentRoute = event.urlAfterRedirects;
      this.isLoginPage = this.currentRoute.includes('/login') || this.currentRoute.includes('/registro') || this.currentRoute.includes('/restablecer-contra') || this.currentRoute.includes('nueva-contra');
    });
    
    this.loadAllData();

  }

  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }

  salir() {
    this.authService.logout();
  }

  // QA Siro 5. 
  // Method to fetch user, role, and department information
  roleAndDepartament() {
    console.log('Calling roles and department');

    // Fetch current user info
    this.authService.getCurrentUser().subscribe({
      next: (data) => {
        this.user = data; 
        this.grupoUsuario = this.user.groups[0];
        // console.log(this.user);
      },
      error: (error) => console.error(error)
    });

    this.userService.getInternalUser(this.user.id).subscribe({
      next: (data) => {
        this.direccionUsuario = data.direccion; // Store user info
        //console.log(this.internalUser);
      },
      error: (error) => console.error(error)
    })
  }

  callingDireccionesAndAddresses() {
    this.userService.getDireccionesUsuario().subscribe({
      next: (data) => {
        this.direccionesList = data;
        this.mapDireccion(); // Map the fetched address name after fetching the list
      },
      error: (error) => console.error(error)
    });

    this.userService.getAuthGroups().subscribe({
      next: (data) => {
        this.authGroups = data;
        this.mapGrupo(); // Map the group name after fetching the list
      },
      error: (error) => console.error(error)
    });
  }

  mapDireccion() {
    const direccion = this.direccionesList.find(dir => dir.id === this.direccionUsuario);
    if (direccion) {
      this.direccionUsuarioNombre = direccion.nombre; // Assuming 'nombre' is the field for the name
    }
  }

  // Map grupoUsuario (array) to its names
  mapGrupo() {
    const grupoNames = this.authGroups
      .filter(group => this.grupoUsuario.includes(group.id)) // Match groups by IDs
      .map(group => group.name); // Collect group names

    this.grupoUsuarioNombre = grupoNames.join(', '); // Combine group names into a string
  }

  loadAllData(): void {
  this.isLoading = true;

  // Fetch current user first, then fetch internal user data, direcciones, and grupos
  this.authService.getCurrentUser().pipe(
    takeUntil(this.destroy$),
    switchMap(user => {
      this.user = user;
      return forkJoin({
        internalUser: this.userService.getInternalUser(this.user.id), // Fetch internal user after current user
        direcciones: this.userService.getDireccionesUsuario(),
        grupos: this.userService.getAuthGroups(),
      });
    })
  ).subscribe({
    next: ({ internalUser, direcciones, grupos }) => {
      this.internalUser = internalUser;
      this.direcciones = direcciones;
      this.grupos = grupos;
      this.mapuser(); // Map the fetched data
      this.isLoading = false;
      this.cdr.detectChanges();
    },
    error: (error) => {
      console.error('Error loading data:', error);
      this.isLoading = false;
      this.cdr.detectChanges();
    }
  });
}

mapuser(): void {
  // Map the direccion for the user
  this.internalUser = this.mapDireccionuser([this.internalUser], this.direcciones); // Wrap internalUser in an array since map expects an array
  // Map the groups for the user
  this.internalUser = this.mapGrupouser(this.internalUser, this.grupos);
  //console.log(`this.internalUser: ${JSON.stringify(this.internalUser)}`);
}

private mapDireccionuser(userArray: any[], direcciones: any[]): any[] {
  return userArray.map(usuario => {
    const direccion = direcciones.find(d => d.direccion_id === Number(usuario.direccion));
    if (direccion) {
      usuario.direccion_descripcion = direccion.descripcion;
    } else {
      usuario.direccion_descripcion = 'No disponible';
      console.log(`No matching direccion found for usuario with direccion_id: ${usuario.direccion}`);
    }
    return usuario;
  });
}

private mapGrupouser(userArray: any[], grupos: any[]): any[] {
  return userArray.map(usuario => {
    usuario.grupo_descripcion = usuario.groups && Array.isArray(usuario.groups) ? 
      usuario.groups.map(roleId => {
        const grupo = grupos.find(g => g.id === Number(roleId));
        return grupo ? grupo.name : 'No disponible';
      }).join(', ') : 'No disponible';
    return usuario;
  });
}

  printUser() {
    
  }
  // QA Siro 5. ends

  sidebarCollapse() {
    this.collapsed = !this.collapsed;

    // Si la barra lateral se colapsa, contraer todos los submenús
    if (this.collapsed) {
      for (let key in this.subMenuStates) {
        this.subMenuStates[key] = false;
      }
    }
  }

}
