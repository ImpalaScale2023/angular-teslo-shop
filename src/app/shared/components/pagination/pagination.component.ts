import { Component, computed, input, linkedSignal, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-pagination',
  imports: [RouterLink],
  templateUrl: './pagination.component.html',
})
export class PaginationComponent {
  pages = input(0);
  currentPage =  input<number>(1);

  //se crea otra variable debido a que como es inputo no se pued actuializar desde la miama pagina hija
  activePage = linkedSignal(this.currentPage);

  getPagesList =  computed(()=>{
    return Array.from({ length: this.pages()},(_,i)=> i+1);
  })

 }
