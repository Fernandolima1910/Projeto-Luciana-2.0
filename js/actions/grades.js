<<<<<<< Updated upstream
/**
 * AÇÕES DE NOTAS E AVALIAÇÕES
 * CRUD de avaliações por turma e lançamento/validação de notas.
 */

function selectGradeClass(value) {
  gradeSelectedClass = value;
  page();
}

function addAssessment() {
  const className = gradeSelectedClass;
  if (!className) {
    alert('Selecione uma turma primeiro.');
    return;
  }

  const name = prompt('Digite o nome da nova avaliação:');
  if (!name || !name.trim()) return;

  const weightText = prompt('Digite o peso da avaliação:');
  if (weightText === null) return;

  const weight = Number(weightText.replace(',', '.'));
  if (!Number.isFinite(weight) || weight <= 0) {
    alert('Informe um peso numérico maior que zero.');
    return;
  }

  const d = data();
  d.assessments[className] = d.assessments[className] || JSON.parse(JSON.stringify(defaultAssessments));
  const id = 'av_' + Date.now().toString();
  d.assessments[className].push({ id, name: name.trim(), weight });
  d.audit = d.audit || [];
  d.audit.push('Nova avaliação cadastrada: ' + name.trim() + ' • Turma ' + className + ' • Peso ' + weight);

  save(d);
  page();
  alert('Avaliação adicionada com sucesso.');
}

window.editAssessment = function (id) {
  const className = gradeSelectedClass;
  if (!className) {
    alert('Selecione uma turma.');
    return;
  }

  const d = data();
  if (!d.assessments) d.assessments = {};
  if (!d.assessments[className]) d.assessments[className] = [];

  const assessment = d.assessments[className].find(a => String(a.id) === String(id));
  if (!assessment) {
    alert('Avaliação não encontrada.');
    return;
  }

  const name = prompt('Digite o nome da avaliação:', assessment.name);
  if (name === null) return;
  if (!name.trim()) {
    alert('O nome da avaliação não pode ficar vazio.');
    return;
  }

  const weightInput = prompt('Digite o peso da avaliação:', assessment.weight);
  if (weightInput === null) return;

  const weight = Number(weightInput.replace(',', '.'));
  if (!Number.isFinite(weight) || weight <= 0) {
    alert('Digite um peso válido maior que zero.');
    return;
  }

  assessment.name = name.trim();
  assessment.weight = weight;
  save(d);
  page();
};

window.deleteAssessment = function (id) {
  const className = gradeSelectedClass;
  if (!className) {
    alert('Selecione uma turma.');
    return;
  }

  const d = data();
  if (!d.assessments || !d.assessments[className]) {
    alert('Avaliação não encontrada.');
    return;
  }

  const assessment = d.assessments[className].find(a => String(a.id) === String(id));
  if (!assessment) {
    alert('Avaliação não encontrada.');
    return;
  }

  const confirmed = confirm(`Deseja excluir a avaliação "${assessment.name}"?\n\nAs notas vinculadas a ela também serão excluídas.`);
  if (!confirmed) return;

  d.assessments[className] = d.assessments[className].filter(a => String(a.id) !== String(id));
  d.students.forEach(s => {
    if (s.class === className && s.grades) {
      delete s.grades[id];
    }
  });

  save(d);
  page();
};

function saveGrades(id) {
  const d = data();
  const s = d.students.find(x => x.id === id);
  if (!s) return;

  s.grades = s.grades || {};
  const inputs = document.querySelectorAll(`.grade[data-id="${id}"]`);
  let changed = false;

  for (const input of inputs) {
    const value = input.value.trim();
    const assessmentId = input.dataset.assessment;

    if (value === '') {
      if (s.grades[assessmentId] !== undefined) {
        delete s.grades[assessmentId];
        changed = true;
      }
      continue;
    }

    const grade = Number(value);
    if (!Number.isFinite(grade) || grade < 0 || grade > 10) {
      alert('Todas as notas devem estar entre 0 e 10.');
      input.focus();
      return;
    }

    if (s.grades[assessmentId] !== grade) {
      s.grades[assessmentId] = grade;
      changed = true;
    }
  }

  if (!changed) {
    alert('Nenhuma alteração foi realizada nas notas.');
    return;
  }

  const assessments = d.assessments[s.class] || [];
  const names = assessments
    .filter(a => inputs.length && Array.from(inputs).some(i => i.dataset.assessment === a.id))
    .map(a => a.name);

  d.audit = d.audit || [];
  d.audit.push('Notas atualizadas: ' + s.name + ' • ' + names.join(', '));
  save(d);

  addNotice(
    s.id,
    'Boletim atualizado',
    'O professor atualizou suas notas. Acesse seu boletim para consultar os resultados.'
  );

  page();
  alert('Notas atualizadas com sucesso. O aluno recebeu uma notificação.');
=======
/**
 * AÇÕES DE NOTAS E AVALIAÇÕES
 * CRUD de avaliações por turma e lançamento/validação de notas.
 */

function selectGradeClass(value) {
  gradeSelectedClass = value;
  page();
}

function addAssessment() {
  const className = gradeSelectedClass;
  if (!className) {
    alert('Selecione uma turma primeiro.');
    return;
  }

  const name = prompt('Digite o nome da nova avaliação:');
  if (!name || !name.trim()) return;

  const weightText = prompt('Digite o peso da avaliação:');
  if (weightText === null) return;

  const weight = Number(weightText.replace(',', '.'));
  if (!Number.isFinite(weight) || weight <= 0) {
    alert('Informe um peso numérico maior que zero.');
    return;
  }

  const d = data();
  d.assessments[className] = d.assessments[className] || JSON.parse(JSON.stringify(defaultAssessments));
  const id = 'av_' + Date.now().toString();
  d.assessments[className].push({ id, name: name.trim(), weight });
  d.audit = d.audit || [];
  d.audit.push('Nova avaliação cadastrada: ' + name.trim() + ' • Turma ' + className + ' • Peso ' + weight);

  save(d);
  page();
  alert('Avaliação adicionada com sucesso.');
}

window.editAssessment = function (id) {
  const className = gradeSelectedClass;
  if (!className) {
    alert('Selecione uma turma.');
    return;
  }

  const d = data();
  if (!d.assessments) d.assessments = {};
  if (!d.assessments[className]) d.assessments[className] = [];

  const assessment = d.assessments[className].find(a => String(a.id) === String(id));
  if (!assessment) {
    alert('Avaliação não encontrada.');
    return;
  }

  const name = prompt('Digite o nome da avaliação:', assessment.name);
  if (name === null) return;
  if (!name.trim()) {
    alert('O nome da avaliação não pode ficar vazio.');
    return;
  }

  const weightInput = prompt('Digite o peso da avaliação:', assessment.weight);
  if (weightInput === null) return;

  const weight = Number(weightInput.replace(',', '.'));
  if (!Number.isFinite(weight) || weight <= 0) {
    alert('Digite um peso válido maior que zero.');
    return;
  }

  assessment.name = name.trim();
  assessment.weight = weight;
  save(d);
  page();
};

window.deleteAssessment = function (id) {
  const className = gradeSelectedClass;
  if (!className) {
    alert('Selecione uma turma.');
    return;
  }

  const d = data();
  if (!d.assessments || !d.assessments[className]) {
    alert('Avaliação não encontrada.');
    return;
  }

  const assessment = d.assessments[className].find(a => String(a.id) === String(id));
  if (!assessment) {
    alert('Avaliação não encontrada.');
    return;
  }

  const confirmed = confirm(`Deseja excluir a avaliação "${assessment.name}"?\n\nAs notas vinculadas a ela também serão excluídas.`);
  if (!confirmed) return;

  d.assessments[className] = d.assessments[className].filter(a => String(a.id) !== String(id));
  d.students.forEach(s => {
    if (s.class === className && s.grades) {
      delete s.grades[id];
    }
  });

  save(d);
  page();
};
//Função que que salva as notas do aluno
function saveGrades() {
  const d = data();
  const inputs = Array.from(document.querySelectorAll('#sessao_notas .grade'));
  if (!inputs.length) return;

  // 1. Valida todos os campos antes de alterar qualquer nota
  for (const input of inputs) {
    const value = input.value.trim();
    if (value === '') continue;

    const grade = Number(value);
    if (!Number.isFinite(grade) || grade < 0 || grade > 10) {
      alert('Todas as notas devem estar entre 0 e 10.');
      input.focus();
      return;
    }
  }

  // 2. Processa todos os alunos em uma única passada
  const studentsById = new Map(d.students.map(s => [String(s.id), s]));
  const updatedStudents = new Map();

  for (const input of inputs) {
    const studentId = String(input.dataset.id);
    const assessmentId = String(input.dataset.assessment);
    const s = studentsById.get(studentId);
    if (!s) continue;

    s.grades = s.grades || {};
    const value = input.value.trim();

    if (value === '') {
      if (s.grades[assessmentId] !== undefined) {
        delete s.grades[assessmentId];
        if (!updatedStudents.has(s.id)) updatedStudents.set(s.id, new Set());
        updatedStudents.get(s.id).add(assessmentId);
      }
      continue;
    }

    const grade = Number(value);
    if (Number(s.grades[assessmentId]) !== grade) {
      s.grades[assessmentId] = grade;
      if (!updatedStudents.has(s.id)) updatedStudents.set(s.id, new Set());
      updatedStudents.get(s.id).add(assessmentId);
    }
  }

  // 3. Um único aviso geral se NINGUÉM mudou
  if (updatedStudents.size === 0) {
    alert('Nenhuma alteração foi realizada nas notas.');
    return;
  }

  // 4. Registra auditoria e salva ANTES de notificar
  d.audit = d.audit || [];

  for (const [studentId, changedAssessmentIds] of updatedStudents.entries()) {
    const s = studentsById.get(String(studentId));
    const assessments = d.assessments[s.class] || [];
    const names = assessments
      .filter(a => changedAssessmentIds.has(String(a.id)))
      .map(a => a.name);

    d.audit.push('Notas atualizadas: ' + s.name + ' • ' + names.join(', '));
  }

  save(d);

  // 5. Notifica apenas quem teve nota alterada
  for (const studentId of updatedStudents.keys()) {
    addNotice(
      studentId,
      'Boletim atualizado',
      'O professor atualizou suas notas. Acesse seu boletim para consultar os resultados.'
    );
  }

  page();

  // 6. Um único alerta final
  const total = updatedStudents.size;
  alert(
    total === 1
      ? 'Notas atualizadas com sucesso. 1 aluno recebeu uma notificação.'
      : `Notas atualizadas com sucesso. ${total} alunos receberam uma notificação.`
  );
>>>>>>> Stashed changes
}