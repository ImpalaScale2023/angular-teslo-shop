import { AfterViewInit, COMPILER_OPTIONS, Component, ElementRef, input, OnChanges, SimpleChanges, viewChild } from '@angular/core';
import { productImagePipe } from '@products/pipes/product-image.pipe';

// import Swiper JS
import Swiper from 'swiper';
import { Navigation, Pagination } from 'swiper/modules';
// import Swiper styles
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';


@Component({
  selector: 'product-carousel',
  imports: [productImagePipe],
  templateUrl: './product-carousel.component.html',
  styles:
  `
    .swiper{
      width:100%;
      height:500px;
    }
  `
})
export class ProductCarouselComponent  implements AfterViewInit, OnChanges{
  
  images = input.required<string[]>(); 
  swiperDiv = viewChild.required<ElementRef>('swiperDiv') //es la referencia que se puso en el contenedor
  
  swiper : Swiper|undefined = undefined;
  
  
  ngAfterViewInit(): void {
    this.swiperInit();
  } 
  // 
  ngOnChanges(changes: SimpleChanges): void {
    //cuando las imagenes cambien hay que inicialiar el swiper
    if (changes['images'].firstChange) {
      return
    }
    if (!this.swiper) return;
    //
    this.swiper.destroy(true, true);

    const paginationElement: HTMLDivElement =  this.swiperDiv().nativeElement?.querySelector('.swiper-pagination'); //ubica la clase

    paginationElement.innerHTML='';
    //console.log(paginationElement);
    //le damos un timepo para el DOM se actualice
    setTimeout(() => {
      this.swiperInit();
    }, 100);
    
  }
  
  swiperInit(){
    const element = this.swiperDiv().nativeElement;
    if (!element) return;
    //
    this.swiper = new Swiper(element, {
      // Optional parameters
      direction: 'horizontal',
      loop: true,

      modules:[
        Navigation, Pagination
      ],

      // If we need pagination
      pagination: {
        el: '.swiper-pagination',
      },

      // Navigation arrows
      navigation: {
        nextEl: '.swiper-button-next',
        prevEl: '.swiper-button-prev',
      },

      // And if we need scrollbar
      scrollbar: {
        el: '.swiper-scrollbar',
      },
    });
  }
}
