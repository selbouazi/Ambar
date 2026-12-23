/** Horas para elegir en el móvil sin teclear: de 06:00 a 24:00, cada cuarto de hora. */
export const HORAS: string[] = []
for (let m = 6 * 60; m <= 24 * 60; m += 15) {
  HORAS.push(`${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`)
}

const FORMATO = /^([01]\d|2[0-3]):[0-5]\d$|^24:00$/

interface Dia {
  cerrado?: boolean
  abre?: string
  cierra?: string
}

/**
 * Comprueba la hora de apertura o de cierre de un día. Si el día está cerrado
 * no hace falta ninguna. `cerradoSiFalta`: qué pasa si no se ha marcado nada
 * (los festivos se crean cerrados; los días de la semana, abiertos).
 */
export const validarHora =
  (campo: 'abre' | 'cierra', cerradoSiFalta = false) =>
  (valor: string | undefined, contexto: { parent?: unknown }) => {
    const dia = contexto.parent as Dia | undefined
    if (dia?.cerrado ?? cerradoSiFalta) return true
    if (!valor) return campo === 'abre' ? 'Pon a qué hora abre' : 'Pon a qué hora cierra'
    if (!FORMATO.test(valor)) return 'Escribe la hora así: 12:30'
    if (campo === 'cierra' && dia?.abre && valor <= dia.abre) {
      return 'Tiene que cerrar después de abrir. Si cierra a medianoche, pon 24:00.'
    }
    return true
  }
