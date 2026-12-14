/**
 * AÇÕES DE FREQUÊNCIA E CHAMADA
 * Marcação diária (P/F/J), abono de falta, filtros e edição de histórico.
 */
//

//objeto que armazena temporariamente as frequências;
let pendingFrequency = {};

function filterFrequencyRows() {
    const q = frequencySearch.toLowerCase();
    document.querySelectorAll('.frequency-row').forEach(row => {row.style.display = row.textContent.toLowerCase().includes(q) ? '' : 'none';});
}

function frequencyStatus(student, date = frequencyDate) {
    const key = frequencyKey(date);
    const pending = pendingFrequency[key];
    if (pending && pending[student.id] !== undefined) {
        return pending[student.id];
    }
    return (student.attendanceByDate || {})[key] || 'P';
}

function setFrequencyStatus(id, status) {
    const validStatuses = ['P', 'F'];
    if (!validStatuses.includes(status)) {
        return;
    }
    const key = frequencyKey();
    if (!pendingFrequency[key]) {
        pendingFrequency[key] = {};
    }
    pendingFrequency[key][id] = status;
    page();
}

function markAllPresent() { 
  if (!frequencySelectedClass || !frequencySelectedSubject) {
        return showAlert("Selecione uma turma e uma disciplina!", "#F59E0B", "#f8a413");
    }
    const key = frequencyKey();
  if (!pendingFrequency[key]) {
        pendingFrequency[key] = {};
    }
  const d = data();
  const students = d.students.filter(
    x => x.class === frequencySelectedClass
  );
  students.forEach(s => {
    pendingFrequency[key][s.id] = 'P';
  });
  page();
  showAlert("Todos os alunos foram marcados como presentes!.", "#F59E0B", "#f8a413");
}


function saveFrequency() {
    
  if (!frequencySelectedClass || !frequencySelectedSubject) {
        
        return showAlert("Selecione uma turma e disciplina!", "#F59E0B", "#f8a413");
    }
  if (!frequencyDate || frequencyDate === 'undefined') {
    return 
  }

  const d = data();
  const key = frequencyKey();

    // Verifica se o professor possui atribuição para esta turma e disciplina.
  const session = JSON.parse(
    sessionStorage.getItem('eduUser') || 'null'
  );

  if (session?.role === 'professor') {
    const classItem = (d.classes || []).find(c =>
      String(c.name) === String(frequencySelectedClass)
    );

    const subject = (d.subjects || []).find(s =>
      String(s.name) === String(frequencySelectedSubject) &&
      classItem &&
      String(s.courseId) === String(classItem.courseId)
    );

    if (
      !classItem ||
      !subject ||
      !teacherHasAssignment(frequencySelectedClass, subject.id)
    ) {
      showAlert(
        'Você não possui atribuição para registrar frequência nesta disciplina.',
        '#dc2626'
      );
      return;
    }
  }

  d.frequencySessions = d.frequencySessions || {};
  const alreadyRegistered = !!d.frequencySessions[key];
  const firstRegistration = !alreadyRegistered;
  const pending = pendingFrequency[key] || {};
  const students = d.students.filter(
    x => x.class === frequencySelectedClass
  );

  d.notices = d.notices || [];

  students.forEach(s => {
      // Em atualizações, ignora alunos que não tiveram sua situação alterada.
      if (!firstRegistration && pending[s.id] === undefined) return;

      s.attendanceByDate = s.attendanceByDate || {};

      const status = pending[s.id] ?? 'P';
      const old = s.attendanceByDate[key] || 'P';

      const statusChanged = old !== status;

      // Atualiza a quantidade de faltas somente se houver alteração.
      if (statusChanged) {
          if (old === 'F') {
              s.absences = Math.max(0, s.absences - 1);
          }

          if (status === 'F') {
              s.absences += 1;
          }

          s.attendanceByDate[key] = status;
      }

      // Notifica no primeiro lançamento ou quando a situação mudar.
      if (firstRegistration || statusChanged) {
          d.notices.unshift({
              id: Date.now().toString() + Math.random().toString(36).slice(2),
              studentId: String(s.id),
              title: 'Frequência atualizada',
              detail: 'Sua frequência do dia ' +
                  frequencyDate.split('-').reverse().join('/') +
                  ' foi registrada como: ' +
                  (status === 'P' ? 'Presente.' : 'Falta.') +
                  `<br>Disciplina: ${frequencySelectedSubject}`,
              read: false
          });
      }
  });

  const now = new Date().toISOString();
    d.frequencySessions[key] = {
        class: frequencySelectedClass,
        subject: frequencySelectedSubject,
        date: frequencyDate,
        registeredAt: d.frequencySessions[key]?.registeredAt || now,
        updatedAt: now
    };
    d.audit = d.audit || [];
    d.audit.push((alreadyRegistered ? 'Chamada atualizada: ' : 'Chamada registrada: ') + frequencySelectedClass + ' • ' + frequencySelectedSubject + ' • ' + frequencyDate);
  save(d);
  delete pendingFrequency[key];
  page();
  showAlert("Frequência registrada com sucesso.", "#16a34a");
}

function changeFrequencyDate(value) {
    const date = new Date(value + 'T12:00:00');

    if (date.getDay() === 0) {
      showAlert("Não é permitido selecionar domingos!", "#F59E0B", "#f8a413");
      frequencyDate = frequencyData();
      document.getElementById('frequencyDate').value = frequencyData();
      return;
    }

    frequencyDate = value;
    page()
}

function selectFrequencyClass(value) {
    frequencySelectedClass = value;
    frequencySelectedSubject = '';
    page();
}

function selectFrequencySubject(value) {
    frequencySelectedSubject = value;
    page();
}

function frequencyKey(date = frequencyDate) {
    return [frequencySelectedClass, frequencySelectedSubject, date].join('_');
}

function frequencySessionStatus(date = frequencyDate) {
    const d = data();
    const key = frequencyKey(date);
    return d.frequencySessions?.[key] ? 'Lançada' : 'Pendente';
}

function changeAbs(id, n) {
    const d = data();
    const student = d.students.find(x => x.id === id);
    if (!student) {
        return;
    }
    student.absences = Math.max(0, (student.absences || 0) + n);
    d.audit = d.audit || [];
    d.audit.push('Alteração manual de faltas: ' + student.name + ' • Alteração: ' + n);
    save(d);
    page();
}