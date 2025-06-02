import { Injectable } from '@angular/core';
import { HttpEvent, HttpHandler, HttpInterceptor, HttpRequest } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from '../services/auth.service';

@Injectable()
export class JwtInterceptor implements HttpInterceptor {

  private excludedUrls: string[] = [
    '/api/user/create-user/',
    '/api/user/login/',
    '/api/user/external-user-type1/',
    '/api/user/external-user-type2/',
    '/api/user/profile-data/',
    '/api/user/account-type/',
    // Agrega aquí otras rutas que no necesiten autenticación
  ];

  constructor(private authService: AuthService) {}

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    // Excluir rutas que no requieren autenticación
    if (this.isExcluded(req.url)) {
      return next.handle(req);
    }

    const token = this.authService.getToken();
    if (token) {
      req = req.clone({
        setHeaders: {
          Authorization: `Bearer ${token}`
        }
      });
    }
    return next.handle(req);
  }

  private isExcluded(url: string): boolean {
    return this.excludedUrls.some(excludedUrl => url.endsWith(excludedUrl));
  }
}
