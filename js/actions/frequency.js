/**
 * AÇÕES DE FREQUÊNCIA E CHAMADA
 * Marcação diária (P/F/J), abono de falta, filtros e edição de histórico.
 */
//

//objeto que armazena temporariamente as frequências;
let pendingFrequency = {};

function filterFrequencyRows() {
  const q = frequencySearch.toLowerCase();
  document.querySelectorAll('.frequency-row').forEach(row => {
    row.style.display = row.textContent.toLowerCase().includes(q) ? '' : 'none';
  });
}

function frequencyStatus(student, date = frequencyDate) {
  const pending = pendingFrequency[date];

  if (pending && pending[student.id] !== undefined) {
    return pending[student.id];
  }

  return (student.attendanceByDate || {})[date] || 'P';
}


function setFrequencyStatus(id, status) {
  // Verifica se já existe um objeto para essa data
  if (!pendingFrequency[frequencyDate]) {
    pendingFrequency[frequencyDate] = {};
  }
  // Armazena a frequência temporariamente
  pendingFrequency[frequencyDate][id] = status;
  // Atualiza a página
  page();
}

function markAllPresent() { 
  const d = data();
  const students = d.students.filter(
    x => x.class === frequencySelectedClass
  );
  students.forEach(s => {
    pendingFrequency[frequencyDate][s.id] = 'P';
  });
  page();
  showAlert("Todos os alunos foram marcados como presentes!.", "#F59E0B", "#f8a413");
}


function saveFrequency() {
  if (!frequencyDate || frequencyDate === 'undefined') {
    return showAlert("Selecione uma data antes de registrar!", "#F59E0B", "#f8a413");
  }

  const d = data();
  const students = d.students.filter(
    x => x.class === frequencySelectedClass
  );

  d.notices = d.notices || [];

  students.forEach(s => {
    const status = pendingFrequency[frequencyDate]?.[s.id] ?? 'P';

    s.attendanceByDate = s.attendanceByDate || {};

    const old = s.attendanceByDate[frequencyDate] || 'P';

    // Atualiza as faltas somente se houver mudança
    if (old !== status) {
      if (old === 'F') {
        s.absences = Math.max(0, s.absences - 1);
      }

      if (status === 'F') {
        s.absences += 1;
      }

      s.attendanceByDate[frequencyDate] = status;
    }

    // Cria uma notificação para o aluno
    d.notices.unshift({
      id: Date.now().toString() + Math.random().toString(36).slice(2),
      studentId: String(s.id),
      title: 'Frequência atualizada',
      detail: 'Sua frequência do dia ' +
        frequencyDate.split('-').reverse().join('/') +
        ' foi registrada como: ' +
        (status === 'P' ? 'Presente.' : 'Falta.'),
      read: false
    });
  });

  d.audit = d.audit || [];

  d.audit.push(
    'Chamada registrada: ' +
    frequencySelectedClass +
    ' • ' +
    frequencyDate
  );

  save(d);

  delete pendingFrequency[frequencyDate];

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
  page();
}

// function openAbsenceCredit(id) {
//   abonoStudentId = id;
//   const d = data();
//   const s = d.students.find(x => x.id === id);
//   if (!s) return;

//   const reason = prompt('Informe a justificativa/documento para abonar a falta de ' + s.name + ':');
//   if (!reason || !reason.trim()) return;

//   s.absences = Math.max(0, s.absences - 1);
//   d.audit = d.audit || [];
//   d.audit.push('Abono de falta: ' + s.name + ' • ' + reason.trim());
//   save(d);

//   addNotice(
//     s.id,
//     'Falta abonada',
//     'Uma falta foi abonada pela coordenação ou pelo professor responsável.'
//   );

//   page();
//   alert('Falta abonada e registrada na auditoria.');
// }

function changeAbs(id, n) {
  const d = data();
  const s = d.students.find(x => x.id === id);
  if (!s) return;
  s.absences = Math.max(0, s.absences + n);
  save(d);
  page();
}