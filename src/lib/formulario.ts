/** Leva a pessoa ao primeiro campo com erro, depois que ele aparece. */
export function focarPrimeiroErro(formulario: HTMLFormElement | null) {
  requestAnimationFrame(() =>
    formulario
      ?.querySelector<HTMLInputElement>("[aria-invalid=true]")
      ?.focus(),
  );
}
