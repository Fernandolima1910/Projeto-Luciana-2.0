/**
 * UTILITÁRIOS E CÁLCULOS
 * Funções reaproveitadas por vários perfis (média, frequência, data e notificações).
 */


/**
 * RETORNA AS AVALIAÇÕES DE UMA TURMA
 * Permite filtrar também por disciplina.
 *
 * @param {string} className - Nome da turma.
 * @param {string|null} subjectId - ID da disciplina (opcional).
 */
function assessmentList(className, subjectId = null) {
  const d = JSON.parse(localStorage.getItem(KEY) || 'null') || initial;

  const assessments =
    (d.assessments && d.assessments[className]) || defaultAssessments;

  // Sem disciplina informada, retorna todas as avaliações da turma.
  if (subjectId === null || subjectId === '') {
    return assessments;
  }

  // Com disciplina informada, retorna somente as avaliações vinculadas.
  return assessments.filter(assessment =>
    String(assessment.subjectId) === String(subjectId)
  );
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
 * CALCULA A MÉDIA DO ALUNO POR DISCIPLINA
 * Considera somente as avaliações vinculadas à disciplina selecionada.
 */
function averageBySubject(student, subjectId) {
  const assessments = assessmentList(student.class, subjectId);
  const grades = student.grades || {};

  let total = 0;
  let totalWeight = 0;

  assessments.forEach(a => {
    const grade = grades[a.id];

    if (
      grade !== undefined &&
      grade !== null &&
      grade !== '' &&
      Number.isFinite(Number(grade))
    ) {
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

// Calcula a frequência de um aluno em uma disciplina específica.
function attendanceBySubject(student, subjectName) {
    const d = data();

    const sessions = Object.values(d.frequencySessions || {}).filter(session =>
        session.class === student.class &&
        session.subject === subjectName
    );

    if (sessions.length === 0) return 0;

    let present = 0;

    sessions.forEach(session => {
        const key = [
            session.class,
            session.subject,
            session.date
        ].join('_');

        const status = student.attendanceByDate?.[key];

        // Conta presença e situação justificada como presença.
        if (status === 'P' || status === 'J') {
            present++;
        }
    });

    return Math.round((present / sessions.length) * 100);
}

function today() {
  return new Date().toLocaleDateString('pt-BR');
}

/**
 * Registra uma notificação para o aluno e salva no banco local.
 */
function addNotice(d, studentId, title, detail) {
  d.notices = d.notices || [];

  d.notices.unshift({
    id: Date.now().toString() + Math.random().toString(36).slice(2),
    studentId: String(studentId),
    title,
    detail,
    date: today(),
    read: false
  });
}