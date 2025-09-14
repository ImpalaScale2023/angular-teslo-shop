import { Routes } from '@angular/router';
import { NotAuthenticatedGuard } from '@auth/guards/not-authenticated.guard';

export const routes: Routes = [
    {
        path:'auth',
        loadChildren:()=>import('./auth/auth.routes'),
        canMatch: 
        [
            NotAuthenticatedGuard, ()=>{ 
                // console.log('Hola Mundo desde Guard Routyersd')
                // return true; // false:no muestra contenido
                //este control afecta tambioen el acceso a las rutas hijas
            }
        ]
        

    },
    {
        path:'admin',
        loadChildren:()=>  import('./admin-dashboard/admin-dashboard.routes')
    },
    
    {
        path:'',
        loadChildren:()=> import('./store-front/store-front.routes'),
    }

];
