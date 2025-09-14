import { Component, inject } from '@angular/core';
import { ProductCardComponent } from '@products/components/product-card/product-card.component';
import { ProductsService } from '@products/services/product.service';
import { rxResource } from '@angular/core/rxjs-interop';
import { PaginationComponent } from "@shared/components/pagination/pagination.component";
import { PaginationService } from '@shared/components/pagination/pagination.service';


@Component({
  selector: 'app-home-page',
  imports: [ProductCardComponent, PaginationComponent],
  templateUrl: './home-page.component.html',
})
export class HomePageComponent { 

  productService =inject(ProductsService);
  paginationService= inject(PaginationService);
  
  // activatedRoute = inject(ActivatedRoute);

  // currentPage= toSignal(
  //   this.activatedRoute.queryParamMap.pipe(
  //     map( (params) =>(params.get('page') ? +params.get('page')! :1) ),
  //     map( (page)=> ( isNaN(page) ? 1 : page))
  //   ),
  //   {
  //     initialValue:1,

  //   }
  // );


  productResource =  rxResource({
    params: ()=>({page: this.paginationService.currentPage() - 1 }), //x q s empieza de cERO
    stream:({params})=>{
      return this.productService.getProducts({
        offset: params.page * 9 //x q se esta cargando de 9 en 9
      });
    }
  })
  
  

}
