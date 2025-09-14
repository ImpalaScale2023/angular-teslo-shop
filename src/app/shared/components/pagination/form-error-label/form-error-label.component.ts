import { Component, input } from '@angular/core';
import { AbstractControl, ValidationErrors } from '@angular/forms';
import { FormUtils } from '@utils/form-utils';

@Component({
  selector: 'form-error-label',
  imports: [],
  templateUrl: './form-error-label.component.html',
})
export class FormErrorLabelComponent {

  control = input.required<AbstractControl>();

  errorMessage(){
    //errors o un vacio{}
    const errors: ValidationErrors = this.control().errors||{};

    //si ha sido tocado y tiene errores
    return this.control().touched && Object.keys(errors).length>0
      ? FormUtils.getTextError(errors)
      : null;
  }

 }
