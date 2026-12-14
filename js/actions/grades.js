/**
 * AÇÕES DE NOTAS E AVALIAÇÕES
 * CRUD de avaliações por turma e lançamento/validação de notas.
 */


/**
 * Verifica se o professor logado possui atribuição para a turma e disciplina informadas.
 */
function teacherHasAssignment(className, subjectId) {
    const session = JSON.parse(
      sessionStorage.getItem('eduUser') || 'null'
    );

    if (!session || session.role !== 'professor') {
        return false;
    }

    const d = data();

    const classItem = (d.classes || []).find(c =>
        String(c.name) === String(className)
    );

    if (!classItem) return false;

    return (d.teacherAssignments || []).some(a =>
        String(a.teacherId) === String(session.id) &&
        String(a.classId) === String(classItem.id) &&
        String(a.subjectId) === String(subjectId)
    );
}

// Seleciona o curso e reinicia os filtros dependentes.
function selectGradeCourse(value) {
  gradeSelectedCourse = value;
  gradeSelectedClass = '';
  gradeSelectedSubject = '';
  page();
}

function selectGradeClass(value) {
  gradeSelectedClass = value;
  gradeSelectedSubject = '';
  page();
}

function selectGradeSubject(value) {
  gradeSelectedSubject = value;
  page();
}

// Abre o card para cadastrar ou editar uma avaliação
window.openAssessmentForm = function (id = null) {
  const form = document.getElementById('assessmentForm');
  const title = document.getElementById('assessmentFormTitle');
  const nameInput = document.getElementById('assessmentName');
  const weightInput = document.getElementById('assessmentWeight');
  const idInput = document.getElementById('assessmentId');
  const subjectInput = document.getElementById('assessmentSubject');

  if (!form) return;

  if (id) {
    const d = data();
    const assessment = (d.assessments[gradeSelectedClass] || [])
      .find(a => String(a.id) === String(id));

    if (!assessment) {
      showAlert("Avaliação não encontrada.", "#F59E0B", "#f8a413")
      return;
    }

    title.textContent = "Editar avaliação";
    nameInput.value = assessment.name;
    weightInput.value = assessment.weight;
    idInput.value = assessment.id;

    if (subjectInput) {
      subjectInput.value = assessment.subjectId || '';
    }
  } else {
    title.textContent = "Nova avaliação";
    nameInput.value = "";
    weightInput.value = "";
    idInput.value = "";

    if (subjectInput) {
      subjectInput.value = gradeSelectedSubject || '';
    }
  }

  form.style.display = "flex";
  nameInput.focus();
};

// Fecha o card
window.closeAssessmentForm = function () {
  const form = document.getElementById('assessmentForm');
  if (form) form.style.display = "none";
};

// Salva uma avaliação nova ou editada.
window.saveAssessmentForm = function () {
  const name = document.getElementById('assessmentName').value.trim();
  const weightText = document.getElementById('assessmentWeight').value;
  const id = document.getElementById('assessmentId').value;

  const subjectInput = document.getElementById('assessmentSubject');
  const subjectId = subjectInput
    ? subjectInput.value
    : (gradeSelectedSubject || '');

  if (!gradeSelectedClass) {
    showAlert("Selecione uma turma.", "#F59E0B", "#f8a413");
    return;
  }

  if (!subjectId) {
    showAlert("Selecione uma disciplina para a avaliação.", "#F59E0B", "#f8a413");
    return;
  }

  if (!name) {
    showAlert("A avaliação precisa de um nome.", "#F59E0B", "#f8a413");
    return;
  }

  const weight = Number(weightText.replace(',', '.'));

  if (!Number.isFinite(weight) || weight <= 0) {
    showAlert("Informe um peso válido.", "#F59E0B", "#f8a413");
    return;
  }

  const d = data();
  const className = gradeSelectedClass;

  // Confere se a disciplina pertence ao curso da turma.
  const classItem = (d.classes || []).find(c => c.name === className);
  const subject = (d.subjects || []).find(s =>
    String(s.id) === String(subjectId)
  );

  if (!classItem || !subject ||
      String(classItem.courseId) !== String(subject.courseId)) {
    showAlert("A disciplina selecionada não pertence ao curso desta turma.", "#F59E0B", "#f8a413")
    return;
  }

  // Verifica se o professor possui atribuição para cadastrar avaliações.
  const session = JSON.parse(
    sessionStorage.getItem('eduUser') || 'null'
  );

  if (
    session?.role === 'professor' &&
    !teacherHasAssignment(className, subjectId)
  ) {
    showAlert(
      'Você não possui atribuição para cadastrar avaliações nesta disciplina.',
      "#F59E0B", "#f8a413"
    );
    return;
  }

  d.assessments = d.assessments || {};
  d.assessments[className] = d.assessments[className] || [];

  if (id) {
    const assessment = d.assessments[className]
      .find(a => String(a.id) === String(id));

    if (!assessment) {
      showAlert("Avaliação não encontrada.", "#F59E0B", "#f8a413")
      return;
    }

    assessment.name = name;
    assessment.weight = weight;
    assessment.subjectId = subjectId;

    d.audit = d.audit || [];
    d.audit.push(
      'Avaliação editada: ' + name +
      ' • Turma ' + className +
      ' • Disciplina ' + subject.name
    );

  } else {
    const newId = 'av_' + Date.now().toString();

    d.assessments[className].push({
      id: newId,
      name: name,
      weight: weight,
      subjectId: subjectId
    });

    d.audit = d.audit || [];
    d.audit.push(
      'Nova avaliação cadastrada: ' + name +
      ' • Turma ' + className +
      ' • Disciplina ' + subject.name +
      ' • Peso ' + weight
    );
  }

  save(d);
  page();

  showAlert(
    id ? "Avaliação atualizada!" : "Avaliação cadastrada!",
    "#16a34a"
  );
};

window.cancelAssessmentEdit = function () {
  document.getElementById('assessmentName').value = '';
  document.getElementById('assessmentWeight').value = '';
  document.getElementById('assessmentEditId').value = '';

  document.getElementById('assessmentFormTitle').textContent =
    'Cadastrar nova avaliação';

  document.getElementById('cancelAssessmentEdit').style.display = 'none';
};

// Abre o card de exclusão
window.openDeleteAssessment = function (id) {
  const d = data();
  const className = gradeSelectedClass;

  const assessment = (d.assessments[className] || [])
    .find(a => String(a.id) === String(id));

  if (!assessment) {
    showAlert("Avaliação não encontrada.", "#F59E0B", "#f8a413")
    return;
  }

  document.getElementById('deleteAssessmentId').value = id;
  document.getElementById('deleteAssessmentName').textContent =
    'Avaliação: ' + assessment.name;

  document.getElementById('deleteAssessmentModal').style.display = 'flex';
};

// Fecha o modal
window.closeDeleteAssessment = function () {
  document.getElementById('deleteAssessmentModal').style.display = 'none';
};

// Confirma e executa a exclusão
window.confirmDeleteAssessment = function () {
  const id = document.getElementById('deleteAssessmentId').value;

  closeDeleteAssessment();
  deleteAssessment(id);
};

window.deleteAssessment = function (id) {
  const className = gradeSelectedClass;
  if (!className) {
    showAlert("Selecione uma turma.", "#F59E0B", "#f8a413");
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
  
  // Verifica a autorização do professor antes de excluir.
  const session = JSON.parse(
    sessionStorage.getItem('eduUser') || 'null'
  );

  if (
    session?.role === 'professor' &&
    !teacherHasAssignment(className, assessment.subjectId)
  ) {
    showAlert(
      'Você não possui atribuição para excluir avaliações desta disciplina.',
      '#dc2626'
    );
    return;
  }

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
  // 0. Verifica se o professor possui atribuição para a turma e disciplina
  const session = JSON.parse(
    sessionStorage.getItem('eduUser') || 'null'
  );
  if (session?.role === 'professor') {
    if (!teacherHasAssignment(gradeSelectedClass, gradeSelectedSubject)) {
      showAlert(
        'Você não possui atribuição para lançar notas nesta disciplina.',
        '#dc2626'
      );
      return;
    }

    // Confere se todas as avaliações e alunos pertencem à seleção autorizada.
    const assessments = d.assessments?.[gradeSelectedClass] || [];
    const studentsById = new Map(
      d.students.map(s => [String(s.id), s])
    );

    const validInputs = inputs.every(input => {
      const student = studentsById.get(String(input.dataset.id));

      const assessment = assessments.find(a =>
        String(a.id) === String(input.dataset.assessment)
      );

      return (
        student &&
        String(student.class) === String(gradeSelectedClass) &&
        assessment &&
        String(assessment.subjectId) === String(gradeSelectedSubject)
      );
    });

    if (!validInputs) {
      showAlert(
        'Existem alunos ou avaliações fora da turma ou disciplina selecionada.',
        '#dc2626'
      );
      return;
    }
  }
  // 1. Valida todos os campos antes de alterar qualquer nota
  for (const input of inputs) {
    const value = input.value.trim();
    if (value === '') continue;
    const grade = Number(value);
    if (!Number.isFinite(grade) || grade < 0 || grade > 10) {
      showAlert("As notas devem variar de 0 a 10", "#F59E0B", "#f8a413");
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
    showAlert("Nenhuma alteração nas notas.", "#F59E0B", "#f8a413");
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
  // 5. Cria notificações para os alunos que tiveram notas alteradas
  for (const studentId of updatedStudents.keys()) {
    addNotice(
      d,
      studentId,
      'Boletim atualizado',
      'O professor atualizou suas notas. Acesse seu boletim para consultar os resultados.'
    );
  }
  // 6. Salva notas e notificações juntas
  save(d);
  page();
  // 7. Alerta final
  showAlert("Notas atualizadas.", "#16a34a");
}