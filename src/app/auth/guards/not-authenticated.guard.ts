import { inject } from '@angular/core';
import { CanMatchFn, Route, Router, UrlSegment } from '@angular/router';
import { AuthService } from '@auth/services/auth.service';
import { firstValueFrom } from 'rxjs';

export const NotAuthenticatedGuard: CanMatchFn = async(
    route: Route,
    segments: UrlSegment[]
        ) => {
            
            const autService =  inject(AuthService);
            const router = inject(Router);

            const isAuthenticated = await firstValueFrom(autService.checkStatus());

            if (isAuthenticated) {
                //sacamos al usauriuos de la ruta 
                router.navigateByUrl('/');
                return false;
            }   
                  
            return true;
        }