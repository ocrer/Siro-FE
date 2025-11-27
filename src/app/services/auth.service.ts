import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { jwtDecode } from 'jwt-decode';
import { BehaviorSubject, Observable, of, throwError } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';
import { User } from '../interface/usuario/usuario';
import { Usuario } from '../models/db-models/DB-models.model';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  
  private apiUrl = environment.apiUrl;
  isLoggedIn = false;
  currentUser: any;
  private _currentUser: Usuario | null = null;
  private userSubject: BehaviorSubject<Usuario | null>;
  public user$: Observable<Usuario | null>;
  // public fields
  isLoading$: Observable<boolean>;
  isLoadingSubject: BehaviorSubject<boolean>;
  // public fields end

  constructor(private http: HttpClient, private router: Router) {
    this.isLoggedIn = this.isTokenValid();
    this.isLoadingSubject = new BehaviorSubject<boolean>(false);
    this.isLoading$ = this.isLoadingSubject.asObservable();

    this.userSubject = new BehaviorSubject<Usuario | null>(null);
    this.user$ = this.userSubject.asObservable();

    // Initialize user from local storage if available
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      this._currentUser = JSON.parse(storedUser);
      this.userSubject.next(this._currentUser);
    }
  }

  login(username: string, password: string): Observable<any> {
    const body = { username, password };
    return this.http.post<any>(`${this.apiUrl}/api/user/login/`, body)
      .pipe(
        tap(response => {
          localStorage.setItem('access_token', response.authToken);
          localStorage.setItem('user', JSON.stringify(response.user));
          this._currentUser = response.user;
          this.userSubject.next(this._currentUser);
        }),
        catchError(error => {
          console.error('Error during login:', error);
          return throwError(error);
        })
      );
  }

  logout() {
    localStorage.removeItem('access_token');
    localStorage.removeItem('user');
    this._currentUser = null;
    this.userSubject.next(null);
    this.isLoggedIn = false;
    this.router.navigate(['/login']);
  }

  getCurrentUser(): Observable<Usuario | null> {
    //console.log(this._currentUser);

    if (this._currentUser) {
      return of(this._currentUser);
    }

    const headers = new HttpHeaders({
      Authorization: `Bearer ${this.getToken()}`
    });

    return this.http.get<Usuario>(`${this.apiUrl}/api/user/profile/`, { headers }).pipe(
      tap(user => {
        this._currentUser = user; // Almacena el usuario en el servicio
        localStorage.setItem('user', JSON.stringify(user));
        this.userSubject.next(user);
      }),
      catchError(error => {
        console.error('Error fetching user profile:', error);
      if (error.status === 401) {
        // Handle unauthorized access
        this.logout(); // Log out the user
      }
      return of(null);
      })
    );
  }

  getToken(): string | null {
    return localStorage.getItem('access_token');
  }

  isTokenValid(): boolean {
    const token = this.getToken();
    if (!token) {
      return false;
    }
    try {
      const decodedToken: any = jwtDecode(token);
      const expirationDate = decodedToken.exp * 1000;
      return Date.now() < expirationDate;
    } catch (error) {
      return false;
    }
  }

  getAuthorizationHeader(): string {
    const token = this.getToken();
    return `Bearer ${token}`;
  }

  getUser(): Observable<User | null> {
    const headers = { Authorization: this.getAuthorizationHeader() };

    return this.http.get<User>(`${this.apiUrl}/api/user/profile/`, { headers });
  }

  getCurrentUserGroup(): string[] | null {
    if (!this._currentUser) {
      const storedUser = localStorage.getItem('user');
      if (storedUser && storedUser !== 'undefined') {
        try {
          this._currentUser = JSON.parse(storedUser);
        } catch (e) {
          console.error('Failed to parse stored user:', e);
          return null;
        }
      } else {
        return null;
      }
    }
  
    if (this._currentUser && Array.isArray(this._currentUser.groups)) {
      return this._currentUser.groups.map(String);
    } else {
      console.warn('Current user does not have a valid groups array:', this._currentUser);
      return null;
    }
  }

  private getCSRFToken(): string {
    const csrfToken = document.cookie.split('; ')
      .find(row => row.startsWith('csrftoken='))
      ?.split('=')[1];
    return csrfToken || '';
  }

  sign_up(data: User): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/api/user/create-user/`, data, {
      headers: new HttpHeaders({
        'Content-Type': 'application/json'
      })
    }).pipe(
      tap(response => {
        //console.log('Usuario registrado exitosamente', response);
      }),
      catchError(error => {
        console.error('Error durante el registro:', error);
        return throwError(error);
      })
    );
  }

  esAutenticado() {
    return this.isLoggedIn;
  }

  esExterno(): boolean {
    const groups = this.getCurrentUserGroup();
    if (!groups) {
      return false;
    }
    return groups.includes("10");
  }
  
  esAdmin(): boolean {
    const groups = this.getCurrentUserGroup();
    if (!groups) {
      return false;
    }
    return groups.includes("1");
  }

  esInterno(): boolean {
    return !this.esExterno();
  }

  resetPassword(token: string, newPassword: string): Observable<any> {
  return this.http.post(`${this.apiUrl}/api/user/password-reset-confirm/${token}/`, { password: newPassword });
}

  requestPasswordReset(email: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/api/user/password-reset/`, { email });
  }

  passwordReset(token: string, password: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/api/user/password-reset-confirm/${token}/`, { password: password });
  }
  

}
