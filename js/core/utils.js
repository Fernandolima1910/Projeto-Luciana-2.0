<<<<<<< Updated upstream
/**
 * UTILITÁRIOS E CÁLCULOS
 * Funções reaproveitadas por vários perfis (média, frequência, data e notificações).
 */

function assessmentList(className) {
  const d = JSON.parse(localStorage.getItem(KEY) || 'null') || initial;
  return (d.assessments && d.assessments[className]) || defaultAssessments;
}

/**
 * Calcula a média ponderada de um aluno com base nas avaliações da turma.
 */
function average(s) {
  const assessments = assessmentList(s.class);
  const grades = s.grades || {};
  let total = 0;
  let totalWeight = 0;

  assessments.forEach(a => {
    const grade = grades[a.id];
    if (grade !== undefined && grade !== null && grade !== '' && Number.isFinite(Number(grade))) {
      const weight = Number(a.weight);
      if (weight > 0) {
        total += Number(grade) * weight;
        totalWeight += weight;
      }
    }
  });

  if (totalWeight === 0) return '0.0';
  return (total / totalWeight).toFixed(1);
}

/**
 * Calcula percentual de presença considerando 40 aulas no total.
 */
function attendance(s) {
  return Math.max(0, Math.round((40 - s.absences) / 40 * 100));
}

function today() {
  return new Date().toLocaleDateString('pt-BR');
}

/**
 * Registra uma notificação para o aluno e salva no banco local.
 */
function addNotice(studentId, title, detail) {
  const d = data();
  d.notices.unshift({
    id: Date.now().toString() + Math.random().toString(36).slice(2),
    studentId,
    title,
    detail,
    date: today(),
    read: false
  });
  save(d);
=======
/**
 * UTILITÁRIOS E CÁLCULOS
 * Funções reaproveitadas por vários perfis (média, frequência, data e notificações).
 */

function assessmentList(className) {
  const d = JSON.parse(localStorage.getItem(KEY) || 'null') || initial;
  return (d.assessments && d.assessments[className]) || defaultAssessments;
}

/**
 * Calcula a média ponderada de um aluno com base nas avaliações da turma.
 */
function average(s) {
  const assessments = assessmentList(s.class);
  const grades = s.grades || {};
  let total = 0;
  let totalWeight = 0;

  assessments.forEach(a => {
    const grade = grades[a.id];
    if (grade !== undefined && grade !== null && grade !== '' && Number.isFinite(Number(grade))) {
      const weight = Number(a.weight);
      if (weight > 0) {
        total += Number(grade) * weight;
        totalWeight += weight;
      }
    }
  });

  if (totalWeight === 0) return '0.0';
  return (total / totalWeight).toFixed(1);
}

/**
 * Calcula percentual de presença considerando 40 aulas no total.
 */
function attendance(s) {
  return Math.max(0, Math.round((40 - s.absences) / 40 * 100));
}

function today() {
  return new Date().toLocaleDateString('pt-BR');
}

/**
 * Registra uma notificação para o aluno e salva no banco local.
 */
function addNotice(studentId, title, detail) {
  const d = data();
  d.notices.unshift({
    id: Date.now().toString() + Math.random().toString(36).slice(2),
    studentId,
    title,
    detail,
    date: today(),
    read: false
  });
  save(d);
>>>>>>> Stashed changes
}