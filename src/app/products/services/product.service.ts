import { inject, Injectable } from '@angular/core';
import { User } from '@auth/interfaces/user.interface';
import { HttpClient } from '@angular/common/http';
import { Gender, Product, ProductResponse } from '@products/interfaces/product.interface';
import { forkJoin, map, Observable, of, switchMap, tap } from 'rxjs';
import { environment } from 'src/environments/environment.development';

const baseUrl = environment.baseUIrl;

interface Options {
    limit?:number;
    offset?:number;
    gender?:string
}

const emptyProduct : Product={
    id: 'new',
    title: '',
    price: 0,
    description: '',
    slug: '',
    stock: 0,
    sizes: [],
    gender: Gender.Men,
    tags: [],
    images: [],
    user: {} as User,
}


@Injectable({providedIn: 'root'})
export class ProductsService {
    private http = inject(HttpClient);

    //para la implementaciond de chache, objetivo es ir repetidas veces al Back
    private productosCache =  new Map<string,ProductResponse>();
    private productoCache =  new Map<string,Product>();


    getProducts(options: Options):Observable<ProductResponse>{

        const { limit = 9, offset =0, gender=''} = options;

        const key = `${limit} - ${offset} - ${gender}` //creamos un id unico para detectar asi cambios 9-0-'' 
        if ( this.productosCache.has(key) ){
            return of (this.productosCache.get(key)!)
            // el key es 
            // count:    52;
            // pages:    4;
            // products: [];
        }
        
        return this.http.get<ProductResponse>(`${baseUrl}/products`,
            {
                params:{
                    limit: limit,
                    offset :offset,
                    gender: gender
                }
            }
        )
        .pipe(
            tap( resp=> console.log({resp})),
            tap( resp => this.productosCache.set(key, resp)) //aca grabammos el KEY , con esto evitamos ir nuevamente al Back
        );
    }

    getProductByIdSlug(idSlug:string): Observable<Product> {
        //https://www.ejemplo.com/que-es-slug-seo
        if ( this.productoCache.has(idSlug)){ //buscamos x le slug para verificar que existe y no ir nuevamente al Back
            return of (this.productoCache.get(idSlug)!)
        }

        return this.http.get<Product>(`${baseUrl}/products/${idSlug}`)
        .pipe(
            //delay(2000), apra apreciar el efecto 
            tap(product => this.productoCache.set(idSlug,product))//aca grabammos el slug , con esto evitamos ir nuevamente al Back
        );
    }

    getProductById(id:string): Observable<Product> {
        //new viene del boton Nuevo con ruta, http://localhost:4200/admin/products/new . new lo toma como id del producto
        if (id === 'new'){
            //console.log('NEW')
            return of(emptyProduct);
            
        }
        
        if ( this.productoCache.has(id)){ //buscamos x le slug para verificar que existe y no ir nuevamente al Back
            return of (this.productoCache.get(id)!)
        }

        return this.http.get<Product>(`${baseUrl}/products/${id}`)
        .pipe(
            //delay(2000), apra apreciar el efecto 
            tap(product => this.productoCache.set(id,product))//aca grabammos el slug , con esto evitamos ir nuevamente al Back
        );
    }

    updateProduct(id:string, productLike: Partial<Product>, imageFileList?: FileList):Observable<Product> {

        const curretnImages = productLike.images ?? [];

        /*
        Map Crea un nuevo objeto de producto:
            Copia todas las propiedades de productLike con el spread operator (...productLike).
            Reemplaza la propiedad images con un nuevo array que contiene:
            Las imágenes actuales (curretnImages).
            Las nuevas imágenes subidas (imageNames).
        Resultado: un updatedProduct listo para enviarse al servidor.
        
        switchMap
            cambia la emisión actual por una nueva llamada HTTP que actualiza el producto en el backend.
            Retorna un Observable<Product> con el producto actualizado que viene del servidor.

        Tap
            permite ejecutar efectos secundarios sin modificar el flujo.
            Aquí se llama a updateProductCache(product) para:
                Actualizar la caché local con el producto recién actualizado.
                Posiblemente refrescar la vista o emitir cambios a otros compone
        */
        
        return this.uploadImages(imageFileList)
            .pipe(
                map( imageNames=> ({
                    ...productLike,
                    images: [...curretnImages, ...imageNames ],
                })),
                switchMap( updatedProduct =>
                    this.http.patch<Product>(`${baseUrl}/products/${id}`, updatedProduct)
                 ),
                 tap( product => this.updateProductCache(product))
            );
        
        // return this.http.patch<Product>(`${baseUrl}/products/${id}`, productLike)
        //      .pipe(
        //          tap( product => this.updateProductCache(product))
        //     );

       }

    createProduct(productLike:Partial<Product>, imageFileList?: FileList):Observable<Product>{
        //se grba y actualiza cache
        return this.http.post<Product>(`${baseUrl}/products`, productLike)
            .pipe(
                 tap( product => this.updateProductCache(product))
            );

    }   

    updateProductCache(product: Product){
        const productId = product.id;

        //actualiza cache de prodcuto
        this.productoCache.set(productId,product);

        //actualiza cache de productos por Id
        /*
        Si el id coincide con productId, entonces lo reemplaza con product que  contiene la versión actualizada del producto.
        Si no coincide, deja el producto como está (currentProduct).
         */
        this.productosCache.forEach(productResponse =>{
            productResponse.products = productResponse.products.map(
               currentProduct => currentProduct.id === productId ? product : currentProduct
            );    
        });

        console.log('cache updated')
        
    }   

    //tomar un file list y subir
    uploadImages(images?: FileList):Observable<string[]|void[]>{
        if (!images) return of ([]);

        //se suben todas a la vez
        const uploadObservables =  Array.from(images).map((imageFile)=>{
                this.uploadImage(imageFile);
                }
            );

         /*
         forkJoin toma un array de observables (uploadObservables) y espera que todos se completen.
         Devuelve un array con el último valor emitido por cada observable.
         */
            return forkJoin(uploadObservables)
                .pipe(
                    tap(imageNames => console.log(imageNames))
                ) ;
    }

    uploadImage(imageFile:File):Observable<string>{
        const formData = new FormData();
        formData.append('file',imageFile);

        /*
        lo que retorna el POST
            "secureUrl": "http://localhost:3000/api/files/product/854812cf-6cdc-4f78-ab5f-55addb938643.jpeg",
            "fileName": "854812cf-6cdc-4f78-ab5f-55addb938643.jpeg"

            deconstruimops por fileName
        */
        return this.http.post<{ fileName:string}>(`${baseUrl}/files/product`, formData)
                .pipe(
                    map( resp=>resp.fileName )
                )
    }

    
    
}