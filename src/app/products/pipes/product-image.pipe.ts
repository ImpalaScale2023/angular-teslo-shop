import { NgPlural } from '@angular/common';
import { Pipe, PipeTransform } from '@angular/core';
import { environment } from 'src/environments/environment.development';

const baseUrl = environment.baseUIrl;

@Pipe({
    name: 'productImage'
})

export class productImagePipe implements PipeTransform {
    transform(value: string |null| string[]): string {
        
        //console.log({value});

        if (value=== null){
            return '/assets/images/no-image.jpg';
        }
        //los blob vienen del arreglo tomporal
        if( typeof value === 'string' && value.startsWith('blob:')){
            return value;
        }

        //evaluamos si solo es un string
        if( typeof value === 'string'){
            return `${baseUrl}/files/product/${ value }`;
        }

        const image = value.at(0);// el primero

        if (!image) { 
            return '/assets/images/no-image.jpg';
        }

        return `${baseUrl}/files/product/${ image }`; //como vienen dos imagenes vbamoa a toma la primera en posicion 0

        
    }

}