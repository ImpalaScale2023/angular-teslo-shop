import { HttpHandlerFn, HttpRequest} from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from '@auth/services/auth.service';


export function authInterceptor(req: HttpRequest<unknown>,next: HttpHandlerFn) {
  
  const authToken = inject(AuthService).token();
  
  //console.log(authToken);

  //clonenamos interceptos, debido a que vamos a modificarla agregandole la cabecera
  const newReq = req.clone({
    headers: req.headers.append('Authorization',`Bearer ${ authToken }`),
  });

  return next(newReq);
  
}
