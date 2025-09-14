import { Component, computed, inject, input, OnInit, signal } from '@angular/core';
import { Product } from '@products/interfaces/product.interface';
import { ProductCarouselComponent } from "@products/components/product-card/product-carousel/product-carousel.component";
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { FormUtils } from '@utils/form-utils';
import { FormErrorLabelComponent } from "@shared/components/pagination/form-error-label/form-error-label.component";
import { ProductsService } from '@products/services/product.service';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';

@Component({
  selector: 'product-details',
  imports: [ProductCarouselComponent, ReactiveFormsModule, FormErrorLabelComponent],
  templateUrl: './product-details.component.html',
})
export class ProductDetailsComponent implements OnInit {
  
  product = input.required<Product>();

  router =  inject(Router);
  fb = inject(FormBuilder);
  productService =  inject(ProductsService);

  wasSaved=signal(false);
  imageFileList:FileList|undefined = undefined;
  tempImages = signal<string[]>([]);

  imagesToCarousel = computed(()=> {
      const currentProdImages = [...this.product().images, ...this.tempImages()]; //juintaod el actual contenido mas el temporal
      return currentProdImages;
  } );

  productForm =  this.fb.group({
    title: ['',Validators.required],
    description:['',Validators.required],
    slug:['',[Validators.required, Validators.pattern(FormUtils.slugPattern)]],
    price: [0,[Validators.required, Validators.min(0)]], 
    stock: [0,[Validators.required, Validators.min(0)]], 
    sizes:[['']],
    images:[[]],
    tags:[''],
    gender: ['men',[Validators.required, Validators.pattern(/men|women|kid|unisex/)]]

  });
  
  sizes=['XS','S','M','L','XL','XXL'];

  async onSubmit(){
    const isValid = this.productForm.valid;
    this.productForm.markAllAsTouched();

    //console.log(this.productForm.value,{isValid});

    if (!isValid) return;
    const formValue = this.productForm.value;
    /*
    Partial<T> : Convierte todas las propiedades del tipo T en opcionales.
    tags: Aquí está sobrescribiendo o asegurando el valor de la propiedad tags.
    formValue.tags?.toLowerCase() → Si tags existe, lo convierte a minúsculas.
    .split(',') → Lo divide en un array usando la coma como separador.
    .map(tag => tag.trim()) → Recorre el array y a cada elemento le quita los espacios al inicio y al final.

    tags: "nuevo, oferta ,  industria"
    tags: ["nuevo", "oferta", "industria"]
    */

    const productLike:Partial<Product> = {
      ...(formValue as any),
      tags:
        formValue.tags?.toLowerCase().split(',')
          .map(tag => tag.trim()  )?? [],
    };

    if (this.product().id === 'new') { //viene del emptyProduct
      //crear prod
      const producto = await firstValueFrom(this.productService.createProduct(productLike , this.imageFileList));
      console.log('Prd Created.')
      this.router.navigate(['/admin/products',producto.id]);

    }else {
      //console.log({productLike});
      await firstValueFrom(this.productService.updateProduct(this.product().id,  productLike, this.imageFileList));
      console.log('Prd Updated.')
    }
    this.wasSaved.set(true);

    setTimeout(() => { //solo que remos que se muestr el mensaje por un determinado timepo
      this.wasSaved.set(false);
    }, 3000);
    
  }  



  setFormValue(formLike: Partial<Product>){
    this.productForm.reset(this.product() as any);
//    this.productForm.patchValue(formLike as any);
    this.productForm.patchValue({ tags: formLike.tags?.join(',') })
  }

  OnSizeClicked(size:string){
    //al dar cclik se iran agregando las tallas al arrelgo
    //si se vuvle a dar click en la misma talla  es para retirar la talla del arreglo
    const currentSizes = this.productForm.value.sizes ?? [];

    if (currentSizes.includes(size)){
        //Esta línea elimina un elemento del array currentSizes, específicamente el que coincide con el valor de size.  
        currentSizes.splice(currentSizes.indexOf(size),1);

    }else {
      //si no existe el elemento lo va a adicionar
      currentSizes.push(size);
    }

    this.productForm.patchValue({sizes: currentSizes})

  }
  //mamejo de imagenes
  onFileChanged(event :Event){
    const filesList =  (event.target as HTMLInputElement ).files;
    //this.tempImages.set([])  ; //limpieza
    this.imageFileList = filesList?? undefined; //aca estas todos los datos de los archivos

    //aca solo los url para mostrar imagenes
    const imageUrls = Array.from(filesList ?? [])
      .map( file=>URL.createObjectURL(file) );

    this.tempImages.set(imageUrls)  ;
    
  }
  
  
  ngOnInit(): void {
    this.setFormValue(this.product())
    
  }


 }
