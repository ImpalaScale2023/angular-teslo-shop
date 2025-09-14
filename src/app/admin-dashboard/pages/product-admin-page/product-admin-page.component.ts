import { Component, effect, inject } from '@angular/core';
import { rxResource, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { ProductsService } from '@products/services/product.service';
import { map } from 'rxjs';
import { ProductDetailsComponent } from './product-details/product-details.component';

@Component({
  selector: 'app-product-admin-page',
  imports: [ProductDetailsComponent],
  templateUrl: './product-admin-page.component.html',
})
export class ProductAdminPageComponent { 

  activatedRoute = inject(ActivatedRoute);
  router =  inject(Router);
  productService= inject(ProductsService);
  
  //capturar el id del la ruta
  //http://localhost:4200/admin/products/2810f2c8-7eca-41ee-af2e-c964f145d0e7
  productId = toSignal(
    this.activatedRoute.params.pipe(map((params=> params['id'])))  
  );

  productResource = rxResource({
    params: ()=> ({id: this.productId()}),
    stream: ( {params}) => {
      return this.productService.getProductById(params.id);
    }
  });

  //si hayt un error lo regresamos a la pantalla de lista de productos

  redirectEffect =  effect(()=>{
    if( this.productResource.error()){
      this.router.navigate(['/admin/products']);
    }
  });
}

