// Tema claro / oscuro de este aparato. La elección se guarda en el navegador y la aplica el script de index.html
// antes del primer render, así que la clave de acá y la de index.html tienen que ser la misma.
// Este archivo no va en scripts/separar-demo.sh a propósito: ese script le cambiaba el prefijo a la clave solo de
// este lado y en la demo /dev/ la página volvía a claro al recargar aunque Configuración marcara oscuro
// (Mati, 2026-12-20). El tema es del aparato, no de cada demo.
export type Tema = 'claro' | 'oscuro' | 'sistema'

export const CLAVE_TEMA = 'chipa-tia-tema'

/** Sin elección guardada el tema es claro (también lo aplica el script de index.html antes del primer render). */
export function leerTema(almacen: Pick<Storage, 'getItem'> | undefined = globalThis.localStorage): Tema {
  try {
    const v = almacen?.getItem(CLAVE_TEMA)
    return v === 'oscuro' || v === 'sistema' ? v : 'claro'
  } catch {
    return 'claro'
  }
}

export function guardarTema(tema: Tema, almacen: Pick<Storage, 'setItem'> | undefined = globalThis.localStorage) {
  try {
    almacen?.setItem(CLAVE_TEMA, tema)
  } catch {
    // sin almacenamiento: el tema vale hasta que se cierre la pestaña
  }
}
