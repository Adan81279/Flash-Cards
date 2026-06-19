export function calculateNewLevel(result, currentLevel) {
  if (result === 'sabia') {
    return Math.min(currentLevel + 1, 5);
  }
  return Math.max(currentLevel - 2, 0);
}

export function getIntervalDays(level) {
  return Math.pow(2, level);
}

export function isDueForReview(word) {
  if (word.nivel_conocimiento >= 5) return false;
  if (!word.ultima_practica) return true;
  const lastPractice = new Date(word.ultima_practica);
  const now = new Date();
  const diffDays = Math.floor((now - lastPractice) / (1000 * 60 * 60 * 24));
  return diffDays >= getIntervalDays(word.nivel_conocimiento);
}

export function getDueWords(words) {
  const due = words.filter(isDueForReview);
  return due.sort(() => Math.random() - 0.5);
}

export function predictDueByDay(words, daysAhead = 7) {
  const predictions = [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (let d = 0; d < daysAhead; d++) {
    const targetDate = new Date(today);
    targetDate.setDate(targetDate.getDate() + d);
    let count = 0;
    for (const word of words) {
      if (word.nivel_conocimiento >= 5) continue;
      if (!word.ultima_practica) {
        if (d === 0) count++;
        continue;
      }
      const lastPractice = new Date(word.ultima_practica);
      const diffDays = Math.floor((targetDate - lastPractice) / (1000 * 60 * 60 * 24));
      if (diffDays >= getIntervalDays(word.nivel_conocimiento) && diffDays < getIntervalDays(word.nivel_conocimiento) + 1) {
        count++;
      }
    }
    const dayNames = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
    const dayName = dayNames[targetDate.getDay()];
    predictions.push({ label: d === 0 ? 'Hoy' : dayName, value: count });
  }

  return predictions;
}
