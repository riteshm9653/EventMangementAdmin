import { Injectable } from '@angular/core';
import {
  HttpInterceptor,
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpErrorResponse,
} from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { Router } from '@angular/router';

@Injectable()
export class HttpConfigInterceptor implements HttpInterceptor {
  constructor(private router: Router) {}

  intercept(
    request: HttpRequest<any>,
    next: HttpHandler
  ): Observable<HttpEvent<any>> {
    // Add authorization header if token exists
    const token = localStorage.getItem('authToken');
    if (token) {
      request = request.clone({
        setHeaders: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
    } else {
      // Ensure Content-Type is set
      request = request.clone({
        setHeaders: {
          'Content-Type': 'application/json',
        },
      });
    }

    return next.handle(request).pipe(
      catchError((error: HttpErrorResponse) => {
        console.error('HTTP Error:', error);

        // Handle 401 Unauthorized
        if (error.status === 401) {
          localStorage.removeItem('loggedIn');
          localStorage.removeItem('authToken');
          localStorage.removeItem('username');
          localStorage.removeItem('role');
          localStorage.removeItem('name');
          localStorage.removeItem('userId');
          this.router.navigate(['/auth']);
          return throwError(
            () => new Error('Session expired. Please login again.')
          );
        }

        // Handle 403 Forbidden
        if (error.status === 403) {
          return throwError(
            () => new Error('You do not have permission to access this resource.')
          );
        }

        // Handle 404 Not Found
        if (error.status === 404) {
          return throwError(() => new Error('Resource not found.'));
        }

        // Handle 500 Server Error
        if (error.status === 500) {
          return throwError(
            () => new Error('Server error. Please try again later.')
          );
        }

        // Generic error handling
        const errorMessage =
          error.error?.message || error.message || 'An error occurred';
        return throwError(() => new Error(errorMessage));
      })
    );
  }
}
