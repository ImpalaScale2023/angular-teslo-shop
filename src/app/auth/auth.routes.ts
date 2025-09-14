import {  Routes } from "@angular/router";
import { AuthLayoutComponent } from "./layout/auth-layout/auth-layout.component";
import { LoginPageComponent } from "./pages/login-page/login-page.component";
import { ResgisterPageComponent } from "./pages/resgister-page/resgister-page.component";


export const authRoutes: Routes = [
    {
        path:'',
        component: AuthLayoutComponent,
        children:[
            {
                path:'login',
                component: LoginPageComponent,
            },
            {
                path:'register',
                component: ResgisterPageComponent
            },
            {
                path:'**',
                redirectTo: 'login',
            }
        ]
    }
]

export default authRoutes;