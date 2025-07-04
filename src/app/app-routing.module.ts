import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ExternalredirectComponent } from './externalredirect/externalredirect.component';
import { AdminGuard, AuthGuard, ExternoGuard, InternoGuard } from './guards/auth.guard';
import { LoginComponent } from './login/login.component';
import { InboxRegistradorComponent } from './pages/inbox-registrador/inbox-registrador.component';
import { InboxComponent } from './pages/inbox/inbox.component';
import { ListadoComponent } from './pages/listado/listado.component';
import { RentalRequestComponent } from './pages/rental-request/rental-request.component';
import { RegistersComponent } from './registers/registers.component';

import { DocumentViewerComponent } from './components/document-viewer/document-viewer.component';
import { ForgotPasswordComponent } from './components/forgot-password/forgot-password.component';
import { BankAccountComponent } from './pages/bank-account/bank-account.component';
import { PasswordResetComponent } from './password-reset/password-reset.component';
import { BandejaUsuariosComponent } from './users/bandeja-usuarios/bandeja-usuarios.component';
import { UserCreateComponent } from './users/user-create/user-create.component';
import { UserFormComponent } from './users/user-form/user-form.component';
import { UserListExtComponent } from './users/user-list-ext/user-list-ext.component';
import { UserListComponent } from './users/user-list/user-list.component';
import { UserProfileExtComponent } from './users/user-profile-ext/user-profile-ext.component';
import { UserProfileIntComponent } from './users/user-profile-int/user-profile-int.component';
import { RentalRequestEditComponent } from './pages/rental-request-edit/rental-request-edit.component';
import { CesionComponent } from './pages/cesion/cesion.component';
import { ProrrogaComponent } from './pages/prorroga/prorroga.component';
import { SuCesionComponent } from './pages/sucesion/sucesion.component';
import { RequisitosComponent } from './pages/requisitos/requisitos.component';
import {ReporteriaComponent} from "./components/reporteria/reporteria.component";


const routes: Routes = [
  { path: 'external-redirect', component: ExternalredirectComponent },
  { path: '', redirectTo: 'inicio', pathMatch: 'full' }, // Redirige a la URL externa

  { path: 'login', component: LoginComponent },
  { path: 'restablecer-contraseña', component: PasswordResetComponent },
  { path: 'nueva-contraseña/:token', component: ForgotPasswordComponent },
  {
    path: 'inicio',
    component: ListadoComponent,
    canActivate: [AuthGuard]  // Protege esta ruta con AuthGuard
  },
  {
    path: 'registro',
    //component: RegistroConveniosComponent,
    component: RegistersComponent
    //canActivate: [CooperacionGuard]  // Protege esta ruta con AuthGuard
  },
  {
    path: 'crear-solicitud',
    component: RentalRequestComponent,
    canActivate: [ExternoGuard]
    //canActivate: [CooperacionGuard]  // Protege esta ruta con AuthGuard
  },
  {
    path: 'inbox',
    component: InboxComponent,
    canActivate: [AuthGuard]
    //canActivate: [DireccionGuard]  // Protege esta ruta con AuthGuard
  },
  {
    path: 'inbox-registrador',
    component: InboxRegistradorComponent,
    //canActivate: [DireccionGuard]  // Protege esta ruta con AuthGuard
  },
  // users starts
  {
    path: 'list',
    component: UserListComponent,
    canActivate: [AdminGuard]
  },
  {
    path: 'user-form',
    component: UserFormComponent
  },
  {
    path: 'bandeja',
    component: BandejaUsuariosComponent,
    canActivate: [AuthGuard]
  },
  {
    path: 'lista-externos',
    component: UserListExtComponent,
    canActivate: [AdminGuard]
  },
  {
  path: 'user-create' ,
  component: UserCreateComponent
  },
  {
    path: 'solicitud-arrendamiento',
    component: RentalRequestComponent,
    canActivate: [ExternoGuard]
  },
  {
    path: 'cesion',
    component: CesionComponent,
    canActivate: [ExternoGuard]
  },
  {
    path: 'prorroga',
    component: ProrrogaComponent,
    canActivate: [ExternoGuard]
  },
  {
    path: 'sucesion',
    component: SuCesionComponent,
    canActivate: [ExternoGuard]
  },
  {
    path: 'requisitos',
    component: RequisitosComponent,
    canActivate: [ExternoGuard]
  },
  {
    path: 'editar-solicitud',
    component: RentalRequestEditComponent,
   // canActivate: [ExternoGuard]
  },
  {
    path: 'perfil-usuario',
    component: UserProfileExtComponent,
    canActivate: [ExternoGuard]
  },
  {
    path: 'perfil-usuario-interno',
    component: UserProfileIntComponent,
    canActivate: [InternoGuard]
  },
  {
    path: 'lista-documentos',
    component: DocumentViewerComponent,
    canActivate: [AuthGuard]
  },
  // users ends

  // bank account
  {
    path: 'perfil-pagos',
    component: BankAccountComponent,
    canActivate: [AuthGuard]
  },
  // reporteria
  {
    path: 'reporteria',
    component: ReporteriaComponent,
    canActivate: [AdminGuard]
  },
  // bank account ends

  { path: '**', redirectTo: 'inicio'}
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
