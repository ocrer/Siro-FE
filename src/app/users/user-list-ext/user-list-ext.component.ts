import { ChangeDetectorRef, Component } from '@angular/core';
import { MatDialog, MatDialogConfig, MatDialogRef } from "@angular/material/dialog";
import { Subject, forkJoin, switchMap, takeUntil } from 'rxjs';
import { UserResponse } from 'src/app/interface/usuario/usuario';
import { UserService } from 'src/app/services/user.service';
import { UserFormComponent } from "../user-form/user-form.component";

@Component({
  selector: 'app-user-list-ext',
  templateUrl: './user-list-ext.component.html',
  styleUrls: ['./user-list-ext.component.scss']
})
export class UserListExtComponent {
  
  activeTab: 'externos' | 'eliminados' = 'externos';
  activeTabPJ: 'juridicas' | 'eliminados' = 'juridicas';

  filtroTexto: string = '';
  filtroTextoPJ: string = '';
  usuariosExternosFiltrados: any[] = [];
  usuariosExternosFiltradosPJ: any[] = [];
  usuariosFiltrados: any[] = []; 
  usuariosFiltradosPJ: any[] = []; 
  usuariosFiltradosDel: any[] = [];
  usuariosFiltradosPJDel: any[] = [];
  usuariosSeleccionados: Map<string, boolean> = new Map();
  usuariosSeleccionadosPJ: Map<string, boolean> = new Map();
  
  //usuariosExternos: any[] = [];
  usuariosExternos: UserResponse | null = null;
  currentPage: number = 1; 
  nextPage: number | null = null;
  previousPage: number | null = null;
  estadoFiltro: boolean = false;
  countPage: number = 0;
  usuariosExternosPJ: UserResponse | null = null;
  currentPagePJ: number = 1;
  nextPagePJ: number | null = null;
  previousPagePJ: number | null = null;
  estadoFiltroPJ: boolean = false;
  countPagePJ: number = 0;
  private destroy$ = new Subject<void>();
  isLoading: boolean = false;

  // State variables for individual users
  currentPageInd: number = 1;
  nextPageInd: number | null = null;
  previousPageInd: number | null = null;
  countPageInd: number = 0;

  // State variables for deactivated/deleted individual users
  currentPageIndDel: number = 1;
  nextPageIndDel: number | null = null;
  previousPageIndDel: number | null = null;
  countPageIndDel: number = 0;

  // State variables for juridico users
  currentPageJur: number = 1;
  nextPageJur: number | null = null;
  previousPageJur: number | null = null;
  countPageJur: number = 0;

  // State variables for deactivated/deleted juridico users
  currentPageJurDel: number = 1;
  nextPageJurDel: number | null = null;
  previousPageJurDel: number | null = null;
  countPageJurDel: number = 0;

  constructor(
    private dialog: MatDialog,
    private userService: UserService,
    private cdr: ChangeDetectorRef,
  ) {
  }

  ngOnInit(): void {
    this.isLoading = true;
    forkJoin({
      usuarios: this.userService.getUsuariosExternos(1),
      // usuariosdel: this.userService.getUsuariosExtEliminados(1),
      usuariosPJ: this.userService.getUsuariosExternosPJ(1),
      // usuariosPJdel: this.userService.getUsuariosExtEliminadosPJ(1)
      
    })
    .pipe(takeUntil(this.destroy$))
    .subscribe({
      next: ({ usuarios, usuariosPJ}) => {
        console.log(usuarios);
        console.log(usuariosPJ);
        this.usuariosExternos = usuarios;
        this.usuariosExternosPJ = usuariosPJ;
        this.loadUsuariosInd(1);
        this.loadUsuariosJur(1);
        this.loadUsuariosIndDel(1);
        this.loadUsuariosJurDel(1);
        this.usuariosFiltrados = usuarios.results;
        this.usuariosFiltradosPJ = usuariosPJ.results;
        this.aplicarFiltro(true, 1);
        
        this.isLoading = false;
        this.cdr.detectChanges()
      },
      error: (error) => {
        console.error(error);
        this.isLoading = false;
        this.cdr.detectChanges()
      }
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadUsuariosInd(page: number): void {
    this.userService.getUsuariosExternos(page).subscribe(data => {
      this.currentPageInd = page;
      this.countPageInd = Math.ceil(data.count / 10);
      this.previousPageInd = this.getPageNumberFromUrl(data.previous) ?? 1; // Default to page 1 if null
      this.nextPageInd = this.getPageNumberFromUrl(data.next) ?? this.countPageInd; // Default to last page if null
      this.usuariosFiltrados = data.results;
    });
  }
  
  loadUsuariosIndDel(page: number): void {
    this.userService.getUsuariosExternosEliminados(page).subscribe(data => {
      this.currentPageIndDel = page;
      this.countPageIndDel = Math.ceil(data.count / 10);
      this.previousPageIndDel = this.getPageNumberFromUrl(data.previous) ?? 1; // Default to page 1 if null
      this.nextPageIndDel = this.getPageNumberFromUrl(data.next) ?? this.countPageIndDel; // Default to last page if null
      this.usuariosFiltradosDel = data.results;
    });
  }
  
  loadUsuariosJur(page: number): void {
    this.userService.getUsuariosExternosPJ(page).subscribe(data => {
      this.currentPageJur = page;
      this.countPageJur = Math.ceil(data.count / 10);
      this.previousPageJur = this.getPageNumberFromUrl(data.previous) ?? 1; // Default to page 1 if null
      this.nextPageJur = this.getPageNumberFromUrl(data.next) ?? this.countPageJur; // Default to last page if null
      this.usuariosFiltradosPJ = data.results;
    });
  }
  
  loadUsuariosJurDel(page: number): void {
    this.userService.getUsuariosExternosEliminadosPJ(page).subscribe(data => {
      this.currentPageJurDel = page;
      this.countPageJurDel = Math.ceil(data.count / 10);
      this.previousPageJurDel = this.getPageNumberFromUrl(data.previous) ?? 1; // Default to page 1 if null
      this.nextPageJurDel = this.getPageNumberFromUrl(data.next) ?? this.countPageJurDel; // Default to last page if null
      this.usuariosFiltradosPJDel = data.results;
    });
  }
  

  openUserForm() {
    const config: MatDialogConfig = {
      disableClose: true,
      panelClass: 'panel-user-form',
      data: { type: 'EX' }
    };

    const dialog: MatDialogRef<UserFormComponent> = this.dialog.open(UserFormComponent, config);
    dialog.afterClosed().subscribe({
      next: (result: any) => console.log(result)
    });
  }

  openEditUserForm(selectedUser: any, type: string) {
    const config: MatDialogConfig = {
      disableClose: true,
      panelClass: 'panel-user-form',
      data: { user: selectedUser, type: type }
    };
    console.log(`selectedUser, type: ${selectedUser}, ${type}`);
    const dialog: MatDialogRef<UserFormComponent> = this.dialog.open(UserFormComponent, config);
    dialog.componentInstance.actionCompleted.subscribe((result: string) => {
      if (result === 'completed') {
        this.getUsuariosFiltradosExt(this.filtroTexto, this.currentPage); // Actualizar la lista de usuarios
        //dialog.close(); // Cerrar el diálogo después de completar la acción
      }
    });
  }
  
  // Pagination for individual users
getUsuariosInd(page: number) {
  this.isLoading = true;
  this.userService.getUsuariosExternos(page).subscribe(data => {
    this.currentPageInd = page;
    this.countPageInd = Math.ceil(data.count / 10);
    this.nextPageInd = this.getPageNumberFromUrl(data.next);
    this.previousPageInd = this.getPageNumberFromUrl(data.previous);
    this.usuariosFiltrados = data.results;
    this.isLoading = false;
    this.cdr.detectChanges();
  }, error => {
    console.error(error);
    this.isLoading = false;
    this.cdr.detectChanges();
  });
}

// Pagination for deactivated/deleted individual users
getUsuariosIndDel(page: number) {
  this.isLoading = true;
  this.userService.getUsuariosExtEliminados(page).subscribe(data => {
    this.currentPageIndDel = page;
    this.countPageIndDel = Math.ceil(data.count / 10);
    this.nextPageIndDel = this.getPageNumberFromUrl(data.next);
    this.previousPageIndDel = this.getPageNumberFromUrl(data.previous);
    this.usuariosFiltrados = data.results;
    this.isLoading = false;
    this.cdr.detectChanges();
  }, error => {
    console.error(error);
    this.isLoading = false;
    this.cdr.detectChanges();
  });
}

// Pagination for juridico users
getUsuariosJur(page: number) {
  this.isLoading = true;
  this.userService.getUsuariosExternosPJ(page).subscribe(data => {
    this.currentPageJur = page;
    this.countPageJur = Math.ceil(data.count / 10);
    this.nextPageJur = this.getPageNumberFromUrl(data.next);
    this.previousPageJur = this.getPageNumberFromUrl(data.previous);
    this.usuariosFiltradosPJ = data.results;
    this.isLoading = false;
    this.cdr.detectChanges();
  }, error => {
    console.error(error);
    this.isLoading = false;
    this.cdr.detectChanges();
  });
}

// Pagination for deactivated/deleted juridico users
getUsuariosJurDel(page: number) {
  this.isLoading = true;
  this.userService.getUsuariosExtEliminadosPJ(page).subscribe(data => {
    this.currentPageJurDel = page;
    this.countPageJurDel = Math.ceil(data.count / 10);
    this.nextPageJurDel = this.getPageNumberFromUrl(data.next);
    this.previousPageJurDel = this.getPageNumberFromUrl(data.previous);
    this.usuariosFiltradosPJ = data.results;
    this.isLoading = false;
    this.cdr.detectChanges();
  }, error => {
    console.error(error);
    this.isLoading = false;
    this.cdr.detectChanges();
  });
}


  getUsuariosFiltradosExt(filtroTexto: string, pagina: number): void {
    console.log(pagina)
    this.isLoading = true;
    this.userService.getUsuariosFiltradosExt(filtroTexto, pagina).subscribe({
      next: (data) => {
        this.usuariosExternos = data;
        this.usuariosFiltrados = data.results;
        this.countPage = Math.ceil(data.count / 10);
        this.nextPage = data.next ? this.getPageNumberFromUrl(data.next) : null;
        console.log(this.nextPage)
        this.previousPage = data.previous ? this.getPageNumberFromUrl(data.previous) : null;
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error(error);
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  getUsuariosFiltradosExtPJ(filtroTexto: string, pagina: number): void {
    console.log(pagina)
    this.isLoading = true;
    this.userService.getUsuariosFiltradosExtPJ(filtroTexto, pagina).subscribe({
      next: (data) => {
        this.usuariosExternosPJ = data;
        this.usuariosFiltradosPJ = data.results;
        this.countPagePJ = Math.ceil(data.count / 10);
        this.nextPagePJ = data.next ? this.getPageNumberFromUrl(data.next) : null;
        console.log(this.nextPagePJ)
        this.previousPagePJ = data.previous ? this.getPageNumberFromUrl(data.previous) : null;
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error(error);
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  transformarEstatus(estatus: string): string {
    console.log(estatus)
    switch (estatus) {
      case 'P':
        return 'Pendiente';
      case 'A':
        return 'Activo';
      case 'D':
        return 'Desactivado';
      default:
        return estatus; // O podrías devolver 'Desconocido' o cualquier valor por defecto que prefieras
    }
  }
  
  aplicarFiltro(estado: boolean, page: number): void {
    this.estadoFiltro = estado
    if(this.estadoFiltro == true){
      this.currentPage = 1;
    }
    else{
      console.log('next ',this.nextPage)
        this.currentPage =page
    }
     // Siempre vuelve a la primera página al aplicar un nuevo filtro
    this.getUsuariosFiltradosExt(this.filtroTexto, this.currentPage);
  }
  
  aplicarFiltroPJ(estado: boolean, page: number): void {
    this.estadoFiltroPJ = estado
    if(this.estadoFiltroPJ == true){
      this.currentPagePJ = 1;
    }
    else{
      console.log('next ',this.nextPage)
        this.currentPagePJ =page
    }
     // Siempre vuelve a la primera página al aplicar un nuevo filtro
    this.getUsuariosFiltradosExt(this.filtroTexto, this.currentPage);
  }

  toggleUsuarioSeleccionado(usuario: any, event: Event) {
    const element = event.target as HTMLInputElement;
    const isChecked = element.checked; 
  
    if (isChecked) {
      this.usuariosSeleccionados.set(usuario.user_id, isChecked); 
    } else {
      this.usuariosSeleccionados.delete(usuario.user_id); 
    }
    console.log(this.usuariosSeleccionados);
  }

  toggleUsuarioSeleccionadoPJ(usuario: any, event: Event) {
    const element = event.target as HTMLInputElement;
    const isChecked = element.checked; 
  
    if (isChecked) {
      this.usuariosSeleccionadosPJ.set(usuario.user_id, isChecked); 
    } else {
      this.usuariosSeleccionadosPJ.delete(usuario.user_id); 
    }
    console.log(this.usuariosSeleccionadosPJ);
  }
  
  limpiarSeleccion() {
    this.usuariosSeleccionados.clear(); 
    this.cdr.detectChanges(); 
  }

  limpiarSeleccionPJ() {
    this.usuariosSeleccionadosPJ.clear(); 
    this.cdr.detectChanges(); 
  }

getPageNumberFromUrl(url: string | null): number | null {
  if (!url) return null;
  const match = url.match(/[?&]page=(\d+)/);
  if (match && match[1]) {
    return parseInt(match[1], 10);
  }
  return null;
}

getSearchFromUrl(url: string | null): number | null {
  if (!url) return null;
  const match = url.match(/[?&]page=(\d+)/);
  if (match && match[1]) {
    return parseInt(match[1], 10);
  }
  return null;
}

// toggleTab(tab: 'externos' | 'eliminados'): void {
//   this.activeTab = tab;
//   this.loadUsers();
// }

// toggleTabPJ(tab: 'juridicas' | 'eliminados'): void {
//   this.activeTabPJ = tab;
//   this.loadUsersPJ();
// }

toggleTab(tab: 'externos' | 'eliminados'): void {
  this.activeTab = tab;
  if (tab === 'externos') {
    this.getUsuariosInd(this.currentPageInd);
  } else {
    this.getUsuariosIndDel(this.currentPageIndDel);
  }
}

toggleTabPJ(tab: 'juridicas' | 'eliminados'): void {
  this.activeTabPJ = tab;
  if (tab === 'juridicas') {
    this.getUsuariosJur(this.currentPageJur);
  } else {
    this.getUsuariosJurDel(this.currentPageJurDel);
  }
}


loadUsers(): void {
  this.isLoading = true;
  const service = this.activeTab === 'externos' ? this.userService.getUsuariosExternos(this.currentPage) : this.userService.getUsuariosExtEliminados(this.currentPage);

  service.subscribe(data => {
    this.usuariosFiltrados = data.results;
    this.isLoading = false;
    this.cdr.detectChanges();
  }, error => {
    console.error("Failed to load data", error);
    this.isLoading = false;
    this.cdr.detectChanges();
  });
}

loadUsersPJ(): void {
  this.isLoading = true;
  const service = this.activeTabPJ === 'juridicas' ? this.userService.getUsuariosExternosPJ(this.currentPage) : this.userService.getUsuariosExtEliminados(this.currentPage);

  service.subscribe(data => {
    this.usuariosFiltradosPJ = data.results;
    this.isLoading = false;
    this.cdr.detectChanges();
  }, error => {
    console.error("Failed to load data", error);
    this.isLoading = false;
    this.cdr.detectChanges();
  });
}


getUsuariosFiltrados(filtroTexto: string, pagina: number): void {
  console.log(pagina)
  this.isLoading = true;
  this.userService.getUsuariosFiltradosExt(filtroTexto, pagina).subscribe({
    next: (data) => {
      this.usuariosExternos = data;
      this.usuariosFiltrados = data.results;
      this.countPage = Math.ceil(data.count / 10);
      this.nextPage = data.next ? this.getPageNumberFromUrl(data.next) : null;
      console.log(this.nextPage)
      this.previousPage = data.previous ? this.getPageNumberFromUrl(data.previous) : null;
      this.isLoading = false;
      this.cdr.detectChanges();
    },
    error: (error) => {
      console.error(error);
      this.isLoading = false;
      this.cdr.detectChanges();
    }
  });
}

getUsuariosFiltradosPJ(filtroTexto: string, pagina: number): void {
  console.log(pagina)
  this.isLoading = true;
  this.userService.getUsuariosFiltradosExtPJ(filtroTexto, pagina).subscribe({
    next: (data) => {
      this.usuariosExternosPJ = data;
      this.usuariosFiltradosPJ = data.results;
      this.countPage = Math.ceil(data.count / 10);
      this.nextPagePJ = data.next ? this.getPageNumberFromUrl(data.next) : null;
      console.log(this.nextPagePJ)
      this.previousPagePJ = data.previous ? this.getPageNumberFromUrl(data.previous) : null;
      this.isLoading = false;
      this.cdr.detectChanges();
    },
    error: (error) => {
      console.error(error);
      this.isLoading = false;
      this.cdr.detectChanges();
    }
  });
}

getUsuariosFiltradosIntEliminados(filtroTexto: string, pagina: number): void {
  console.log(pagina)
  this.isLoading = true;
  this.userService.getUsuariosFiltradosExtEliminados(filtroTexto, pagina).subscribe({
    next: (data) => {
      this.usuariosExternos = data;
      this.usuariosFiltrados = data.results;
      this.countPage = Math.ceil(data.count / 10);
      this.nextPage = data.next ? this.getPageNumberFromUrl(data.next) : null;
      console.log(this.nextPage)
      this.previousPage = data.previous ? this.getPageNumberFromUrl(data.previous) : null;
      this.isLoading = false;
      this.cdr.detectChanges();
    },
    error: (error) => {
      console.error(error);
      this.isLoading = false;
      this.cdr.detectChanges();
    }
  });
}

getUsuariosFiltradosIntEliminadosPJ(filtroTexto: string, pagina: number): void {
  console.log(pagina)
  this.isLoading = true;
  this.userService.getUsuariosFiltradosExtEliminadosPJ(filtroTexto, pagina).subscribe({
    next: (data) => {
      this.usuariosExternosPJ = data;
      this.usuariosFiltradosPJ = data.results;
      this.countPagePJ = Math.ceil(data.count / 10);
      this.nextPagePJ = data.next ? this.getPageNumberFromUrl(data.next) : null;
      console.log(this.nextPagePJ)
      this.previousPagePJ = data.previous ? this.getPageNumberFromUrl(data.previous) : null;
      this.isLoading = false;
      this.cdr.detectChanges();
    },
    error: (error) => {
      console.error(error);
      this.isLoading = false;
      this.cdr.detectChanges();
    }
  });
}

activarUsuariosSeleccionados(): void {
  this.usuariosSeleccionados.forEach((isSelected, customUserId) => {
    if (isSelected) {
      this.userService.getCustomUserById(Number(customUserId)).subscribe(user => {
        const userData = { 
          status: "A", 
          customUser_id: customUserId, 
          is_active: true,
          dpi: user.dpi,
          passport: user.passport,
          password: "Guatemala2024"
        };
        this.userService.patchCustomUser(Number(customUserId), userData).pipe(
          switchMap(() => this.userService.updateAccountType(Number(customUserId), userData)),
        ).subscribe({
          next: (response) => {
            console.log(`Usuario con ID ${customUserId} ha sido activado.`, response);
            this.getUsuariosFiltrados(this.filtroTexto, this.currentPage);
          },
          error: (error) => {
            console.error(`Error al activar el usuario con ID ${customUserId}`, error);
          }
        });
      });
    }
  });
  this.cdr.detectChanges();
  this.limpiarSeleccion();
}

activarUsuariosSeleccionadosPJ(): void {
  this.usuariosSeleccionadosPJ.forEach((isSelected, customUserId) => {
    if (isSelected) {
      this.userService.getCustomUserById(Number(customUserId)).subscribe(user => {
        const userData = { 
          status: "A", 
          customUser_id: customUserId, 
          is_active: true,
          dpi: user.dpi,
          passport: user.passport,
          password: "Guatemala2024"
        };
        this.userService.patchCustomUser(Number(customUserId), userData).pipe(
          switchMap(() => this.userService.updateAccountType(Number(customUserId), userData)),
        ).subscribe({
          next: (response) => {
            console.log(`Usuario con ID ${customUserId} ha sido activado.`, response);
            this.getUsuariosFiltradosPJ(this.filtroTextoPJ, this.currentPagePJ);
          },
          error: (error) => {
            console.error(`Error al activar el usuario con ID ${customUserId}`, error);
          }
        });
      });
    }
  });
  this.cdr.detectChanges();
  this.limpiarSeleccion();
}


desactivarUsuariosSeleccionados(): void {
  this.usuariosSeleccionados.forEach((isSelected, customUserId) => {
    if (isSelected) {
      this.userService.getCustomUserById(Number(customUserId)).subscribe(user => {
        const userData = { 
          status: "D", 
          customUser_id: customUserId, 
          is_active: false,
          dpi: user.dpi,
          passport: user.passport,
          
        };
        this.userService.patchCustomUser(Number(customUserId), userData).pipe(
          switchMap(() => this.userService.updateAccountType(Number(customUserId), userData)),
        ).subscribe({
          next: (response) => {
            console.log(`Usuario con ID ${customUserId} ha sido desactivado.`, response);
            this.getUsuariosFiltrados(this.filtroTexto, this.currentPage);
          },
          error: (error) => {
            console.error(`Error al desactivar el usuario con ID ${customUserId}`, error);
          }
        });
      });
    }
  });
  this.cdr.detectChanges();
  this.limpiarSeleccion();
}

desactivarUsuariosSeleccionadosPJ(): void {
  this.usuariosSeleccionadosPJ.forEach((isSelected, customUserId) => {
    if (isSelected) {
      this.userService.getCustomUserById(Number(customUserId)).subscribe(user => {
        const userData = { 
          status: "D", 
          customUser_id: customUserId, 
          is_active: false,
          dpi: user.dpi,
          passport: user.passport,
        };
        this.userService.patchCustomUser(Number(customUserId), userData).pipe(
          switchMap(() => this.userService.updateAccountType(Number(customUserId), userData)),
        ).subscribe({
          next: (response) => {
            console.log(`Usuario con ID ${customUserId} ha sido desactivado.`, response);
            this.getUsuariosFiltradosPJ(this.filtroTexto, this.currentPage);
          },
          error: (error) => {
            console.error(`Error al desactivar el usuario con ID ${customUserId}`, error);
          }
        });
      });
    }
  });
  this.cdr.detectChanges();
  this.limpiarSeleccion();
}

eliminarCustomUsuariosSeleccionados(): void {
  this.usuariosSeleccionados.forEach((isSelected, customUserId) => {
    if (isSelected) {
      this.userService.getCustomUserById(Number(customUserId)).subscribe(user => {
        const userData = { 
          status: "E", 
          customUser_id: customUserId, 
          is_active: false,
          dpi: user.dpi,
          passport: user.passport,
        };
        this.userService.patchCustomUser(Number(customUserId), userData).pipe(
          switchMap(() => this.userService.updateAccountType(Number(customUserId), userData)),
        ).subscribe({
          next: (response) => {
            console.log(`Usuario con ID ${customUserId} ha sido desactivado.`, response);
            this.getUsuariosFiltrados(this.filtroTexto, this.currentPage);
          },
          error: (error) => {
            console.error(`Error al desactivar el usuario con ID ${customUserId}`, error);
          }
        });
      });
    }
  });
  this.cdr.detectChanges();
  this.limpiarSeleccion();
}

eliminarCustomUsuariosSeleccionadosPJ(): void {
  this.usuariosSeleccionadosPJ.forEach((isSelected, customUserId) => {
    if (isSelected) {
      this.userService.getCustomUserById(Number(customUserId)).subscribe(user => {
        const userData = { 
          status: "E", 
          customUser_id: customUserId, 
          is_active: false,
          dpi: user.dpi,
          passport: user.passport,
        };
        this.userService.patchCustomUser(Number(customUserId), userData).pipe(
          switchMap(() => this.userService.updateAccountType(Number(customUserId), userData)),
        ).subscribe({
          next: (response) => {
            console.log(`Usuario con ID ${customUserId} ha sido desactivado.`, response);
            this.getUsuariosFiltradosPJ(this.filtroTextoPJ, this.currentPagePJ);
          },
          error: (error) => {
            console.error(`Error al desactivar el usuario con ID ${customUserId}`, error);
          }
        });
      });
    }
  });
  this.cdr.detectChanges();
  this.limpiarSeleccion();
}

reactivarUsuariosSeleccionados(): void {
  this.usuariosSeleccionados.forEach((isSelected, customUserId) => {
    if (isSelected) {
      this.userService.getCustomUserById(Number(customUserId)).subscribe(user => {
        const userData = { 
          status: "A", 
          customUser_id: customUserId, 
          is_active: true,
          dpi: user.dpi,
          passport: user.passport,
        };
        this.userService.patchCustomUser(Number(customUserId), userData).pipe(
          switchMap(() => this.userService.updateAccountType(Number(customUserId), userData)),
        ).subscribe({
          next: (response) => {
            console.log(`Usuario con ID ${customUserId} ha sido desactivado.`, response);
            this.getUsuariosFiltrados(this.filtroTexto, this.currentPage);
          },
          error: (error) => {
            console.error(`Error al desactivar el usuario con ID ${customUserId}`, error);
          }
        });
      });
    }
  });
  this.cdr.detectChanges();
  this.limpiarSeleccion();
}

reactivarUsuariosSeleccionadosPJ(): void {
  this.usuariosSeleccionadosPJ.forEach((isSelected, customUserId) => {
    if (isSelected) {
      this.userService.getCustomUserById(Number(customUserId)).subscribe(user => {
        const userData = { 
          status: "A", 
          customUser_id: customUserId, 
          is_active: true,
          dpi: user.dpi,
          passport: user.passport,
        };
        this.userService.patchCustomUser(Number(customUserId), userData).pipe(
          switchMap(() => this.userService.updateAccountType(Number(customUserId), userData)),
        ).subscribe({
          next: (response) => {
            console.log(`Usuario con ID ${customUserId} ha sido desactivado.`, response);
            this.getUsuariosFiltradosPJ(this.filtroTextoPJ, this.currentPagePJ);
          },
          error: (error) => {
            console.error(`Error al desactivar el usuario con ID ${customUserId}`, error);
          }
        });
      });
    }
  });
  this.cdr.detectChanges();
  this.limpiarSeleccion();
}

editarUsuariosSeleccionado(id: number, data: any): void {
  this.usuariosSeleccionados.forEach((isSelected, customUserId) => {
    if (isSelected) {
      this.userService.getCustomUserById(Number(customUserId)).subscribe(user => {
        const userData = { 
          status: "A", 
          customUser_id: customUserId, 
          is_active: true,
          dpi: user.dpi,
          passport: user.passport,
        };
        this.userService.patchCustomUser(Number(customUserId), userData).pipe(
          switchMap(() => this.userService.updateAccountType(Number(customUserId), userData)),
        ).subscribe({
          next: (response) => {
            console.log(`Usuario con ID ${customUserId} ha sido desactivado.`, response);
            this.getUsuariosFiltrados(this.filtroTexto, this.currentPage);
          },
          error: (error) => {
            console.error(`Error al desactivar el usuario con ID ${customUserId}`, error);
          }
        });
      });
    }
  });
  this.cdr.detectChanges();
  this.limpiarSeleccion();
}

editarUsuariosSeleccionadoPJ(id: number, data: any): void {
  this.usuariosSeleccionadosPJ.forEach((isSelected, customUserId) => {
    if (isSelected) {
      this.userService.getCustomUserById(Number(customUserId)).subscribe(user => {
        const userData = { 
          status: "A", 
          customUser_id: customUserId, 
          is_active: true,
          dpi: user.dpi,
          passport: user.passport,
        };
        this.userService.patchCustomUser(Number(customUserId), userData).pipe(
          switchMap(() => this.userService.updateAccountType(Number(customUserId), userData)),
        ).subscribe({
          next: (response) => {
            console.log(`Usuario con ID ${customUserId} ha sido desactivado.`, response);
            this.getUsuariosFiltrados(this.filtroTextoPJ, this.currentPagePJ);
          },
          error: (error) => {
            console.error(`Error al desactivar el usuario con ID ${customUserId}`, error);
          }
        });
      });
    }
  });
  this.cdr.detectChanges();
  this.limpiarSeleccion();
}

}
