import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export function phoneNumberValidator(
  length: number = 10
): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value;

    if (!value) return null; // required validator handles empty

    const str = value.toString();

    // digits only
    if (!/^\d+$/.test(str)) {
      return { phoneInvalid: 'Only digits allowed' };
    }

    // exact length
    if (str.length !== length) {
      return {
        phoneLength: {
          requiredLength: length,
          actualLength: str.length,
        },
      };
    }

    return null;
  };
}
