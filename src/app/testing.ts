import type { Settings } from '../storage/storage'

/**
 * Mientras se desarrolla, todo lo que se desbloquea viene abierto y Ajustes enseña un interruptor para verlo cerrado.
 * Para la versión final basta con ponerlo en `false`: se desbloquea jugando en todos los dispositivos, diga lo que diga lo guardado.
 */
export const IN_DEVELOPMENT: boolean = true

/** Si se puede elegir y ver todo sin haberlo ganado. */
export const isTesting = (settings: Pick<Settings, 'testing'>): boolean => IN_DEVELOPMENT && settings.testing
