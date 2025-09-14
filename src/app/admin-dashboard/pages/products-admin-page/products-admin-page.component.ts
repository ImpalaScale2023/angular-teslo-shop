import { Component, inject, input, signal } from '@angular/core';
import { Product } from '@products/interfaces/product.interface';
import { ProductTableComponent } from "@products/components/product-table/product-table.component";
import { rxResource } from '@angular/core/rxjs-interop';
import { PaginationService } from '@shared/components/pagination/pagination.service';
import { ProductsService } from '@products/services/product.service';
import { PaginationComponent } from "@shared/components/pagination/pagination.component";
import { RouterLink } from '@angular/router';


@Component({
  selector: 'app-products-admin-page',
  imports: [ProductTableComponent, PaginationComponent, RouterLink],
  templateUrl: './products-admin-page.component.html',
})
export class ProductsAdminPageComponent {

    productService = inject(ProductsService);
    paginationService = inject(PaginationService);

    productPerPage = signal(10);

    productResource =  rxResource({
    params: ()=>({
      page: this.paginationService.currentPage() - 1 , //x q s empieza de cERO
      limit:this.productPerPage()
      }),
    stream:({params})=>{
      return this.productService.getProducts({
        offset: params.page * 9, //x q se esta cargando de 9 en 9
        limit: params.limit
      });
    }
  })
}