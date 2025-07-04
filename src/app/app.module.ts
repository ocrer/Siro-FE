import { NgModule, LOCALE_ID } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';

import { HTTP_INTERCEPTORS, HttpClientModule } from '@angular/common/http';

import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatExpansionModule } from '@angular/material/expansion';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { RouterModule } from '@angular/router';

import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatStepperModule } from '@angular/material/stepper';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { DatePickerModule, DateRangePickerModule } from '@syncfusion/ej2-angular-calendars';
import { GanttModule, SelectionService } from '@syncfusion/ej2-angular-gantt';
import { StepperAllModule, StepperModule } from '@syncfusion/ej2-angular-navigations';
import { DialogModule } from '@syncfusion/ej2-angular-popups';
import { NgxDropzoneModule } from 'ngx-dropzone';

import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatTab, MatTabGroup, MatTabsModule } from '@angular/material/tabs';


import { ExternalredirectComponent } from './externalredirect/externalredirect.component';
import { JwtInterceptor } from './interceptors/jwt.interceptor.interceptor';
import { LoginComponent } from './login/login.component';
import { RedireccionComponent } from './pages/redireccion/redireccion.component';
import { RegistroConveniosComponent } from './pages/registro-convenios/registro-convenios.component';
import { SidebarComponent } from './sidebar/sidebar.component';


import { DragDropModule } from '@angular/cdk/drag-drop';
import { RecaptchaFormsModule, RecaptchaModule } from 'ng-recaptcha';
import { NgxExtendedPdfViewerModule } from 'ngx-extended-pdf-viewer';
import { DocumentViewerComponent } from './components/document-viewer/document-viewer.component';
import { FileUploadComponent } from './components/file-upload/file-upload.component';
import { SafeUrlPipe } from './components/Pipe/safe-url.pipe';
import { ModalConfirmarComponent } from './modals/modal-confirmar/modal-confirmar.component';
import { ModalNotaComponent } from './modals/modal-nota/modal-nota.component';
import { BankAccountComponent } from './pages/bank-account/bank-account.component';
import { InboxRegistradorComponent } from './pages/inbox-registrador/inbox-registrador.component';

import { InboxDebugComponent } from './pages/inbox-debug/inbox-debug.component';
import { InboxComponent } from './pages/inbox/inbox.component';
import { ModalAsignarUsuarioComponent } from './pages/inbox/modal-asignar-usuario/modal-asignar-usuario.component';
import { ModalAsignarSedeComponent } from './pages/inbox/modal-asignar-sede/modal-asignar-sede.component';

import { ForgotPasswordComponent } from './components/forgot-password/forgot-password.component';
import { ListadoComponent } from './pages/listado/listado.component';
import { RentalRequestComponent } from './pages/rental-request/rental-request.component';
import { RentalRequestEditComponent } from './pages/rental-request-edit/rental-request-edit.component';

import { PasswordResetComponent } from './password-reset/password-reset.component';
import { RegistersComponent } from './registers/registers.component';
import { BandejaUsuariosComponent } from './users/bandeja-usuarios/bandeja-usuarios.component';
import { UserCreateComponent } from './users/user-create/user-create.component';
import { DropListComponent } from './users/user-form/custom-listbox/drop-list.component';
import { UserFormComponent } from './users/user-form/user-form.component';
import { UserInnerComponent } from './users/user-inner/user-inner.component';
import { UserListExtComponent } from './users/user-list-ext/user-list-ext.component';
import { UserListComponent } from './users/user-list/user-list.component';
import { UserProfileExtComponent } from './users/user-profile-ext/user-profile-ext.component';
import { UserProfileIntComponent } from './users/user-profile-int/user-profile-int.component';
import { CesionComponent } from './pages/cesion/cesion.component';
import { ProrrogaComponent } from './pages/prorroga/prorroga.component';
import { SuCesionComponent } from './pages/sucesion/sucesion.component';
import { registerLocaleData } from '@angular/common';
import localeEs from '@angular/common/locales/es';
import { MAT_DATE_LOCALE } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import {ReporteriaComponent} from "./components/reporteria/reporteria.component";

registerLocaleData(localeEs, 'es');

@NgModule({
  declarations: [
    AppComponent,
    LoginComponent,
    SidebarComponent,
    ExternalredirectComponent,
    RedireccionComponent,
    RegistroConveniosComponent,
    ModalConfirmarComponent,
    InboxRegistradorComponent,
    ListadoComponent,
    InboxComponent,
    InboxDebugComponent,
    ModalAsignarUsuarioComponent,
    ModalAsignarSedeComponent,
    ModalNotaComponent,
    UserInnerComponent,
    UserListComponent,
    ReporteriaComponent,
    UserListExtComponent,
    UserCreateComponent,
    BandejaUsuariosComponent,
    UserFormComponent,
    DropListComponent,
    RegistersComponent,
    RentalRequestComponent,
    CesionComponent,
    SuCesionComponent,
    ProrrogaComponent,
    RentalRequestEditComponent,
    FileUploadComponent,
    UserFormComponent,
    UserProfileExtComponent,
    UserProfileIntComponent,
    DocumentViewerComponent,
    BankAccountComponent,
    SafeUrlPipe,
    ForgotPasswordComponent,
    PasswordResetComponent,

  ],
  imports: [
    RouterModule.forRoot([], {
      bindToComponentInputs: true
    }),
    RecaptchaModule,
    RecaptchaFormsModule,
    BrowserModule,
    AppRoutingModule,
    HttpClientModule,
    ReactiveFormsModule,
    DialogModule,
    FormsModule,
    NgbModule,
    MatDialogModule,
    MatExpansionModule,
    MatButtonToggleModule,
    MatStepperModule,
    BrowserAnimationsModule,
    DatePickerModule,
    DateRangePickerModule,
    GanttModule,
    StepperModule,
    StepperAllModule,
    NgxDropzoneModule,
    DragDropModule,
    MatTabsModule,
    MatTabGroup,
    MatTab,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatCheckboxModule,
    MatStepperModule,
    CommonModule,
    NgxExtendedPdfViewerModule,
    MatDatepickerModule
  ],
  exports: [
    DropListComponent
  ],
  providers: [
    {
      provide: HTTP_INTERCEPTORS,
      useClass: JwtInterceptor,
      multi: true },
      {
        provide: MatDialogRef,
        useValue: {}
      },
      { provide: MAT_DIALOG_DATA, useValue: {} },
      { provide: MatDialogRef, useValue: {} },
      SelectionService,
      { provide: LOCALE_ID, useValue: 'es' },
      { provide: MAT_DATE_LOCALE, useValue: 'es-ES' },
  ],
  bootstrap: [AppComponent]
})
export class AppModule { }
