/**
 * ankiService.js — Algoritmo de repetición espaciada (simplificado)
 *
 * Propósito:
 *   Simular un sistema de repetición espaciada tipo Anki sin la complejidad
 *   del algoritmo original (SM-2). Aquí usamos una progresión lineal por niveles.
 *
 * Reglas:
 *   - nivel_conocimiento: 0 (nueva/olvidada) → 5 (dominada)
 *   - "Lo sabía":   nivel += 1   (nunca baja de 0, nunca pasa de 5)
 *   - "Fallé":      nivel = max(0, nivel - 2)
 *   - Intervalo de repaso: 2^nivel días (0→1d, 1→2d, 2→4d, 3→8d, 4→16d, 5→32d)
 *   - Una palabra "dominada" (nivel 5) no aparecerá en sesiones normales.
 */

const MAX_LEVEL = 5;

/**
 * Calcula el nuevo nivel de conocimiento tras una respuesta del usuario.
 *
 * @param {'sabia'|'falle'} result - Resultado de la evaluación del usuario
 * @param {number} currentLevel - Nivel actual (0-5)
 * @returns {number} Nuevo nivel
 */
export function calculateNewLevel(result, currentLevel) {
  if (result === 'sabia') {
    return Math.min(currentLevel + 1, MAX_LEVEL);
  }
  if (result === 'falle') {
    return Math.max(currentLevel - 2, 0);
  }
  return currentLevel;
}

/**
 * Determina si una palabra necesita repaso hoy.
 *
 * @param {Object} word - Objeto palabra con { nivel_conocimiento, ultima_practica }
 * @returns {boolean} True si debe aparecer en la sesión de hoy
 */
export function isDueForReview(word) {
  if (word.nivel_conocimiento >= MAX_LEVEL) {
    return false;
  }
  if (word.ultima_practica === null) {
    return true;
  }
  const intervalDays = Math.pow(2, word.nivel_conocimiento);
  const lastPractice = new Date(word.ultima_practica);
  const today = new Date();
  const diffTime = today.getTime() - lastPractice.getTime();
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
  return diffDays >= intervalDays;
}

/**
 * Toma el listado completo y devuelve solo las palabras que deben repasarse hoy.
 * Mezcla el orden aleatoriamente para variar la sesión.
 *
 * @param {Array} vocabulary - Lista completa de palabras
 * @returns {Array} Palabras pendientes de repaso
 */
export function getDueWords(vocabulary) {
  const due = vocabulary.filter(isDueForReview);
  for (let i = due.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [due[i], due[j]] = [due[j], due[i]];
  }
  return due;
}
