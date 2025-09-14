import { Component, inject } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { ProductsService } from '@products/services/product.service';
import { ProductCarouselComponent } from "@products/components/product-card/product-carousel/product-carousel.component";

@Component({
  selector: 'app-product-page',
  imports: [ProductCarouselComponent],
  templateUrl: './product-page.component.html',
})
export class ProductPageComponent {
  
  //tomar la ruta activa
  activeRoute =  inject(ActivatedRoute);
  productService = inject(ProductsService);

  //esto viene definido desde las rutas
  productSlug = this.activeRoute.snapshot.params['idSlug'];

  productResource = rxResource({
    params: ()=> ({idSlug: this.productSlug }),
    stream: ({params}) =>{
      return this.productService.getProductByIdSlug(params.idSlug)
    }
  })
}
