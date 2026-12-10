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
  if (!pendingFrequency[frequencyDate]) {
    pendingFrequency[frequencyDate] = {};
  }
  const d = data();
  const students = d.students.filter(
    x => x.class === frequencySelectedClass
  );
  students.forEach(s => {
    pendingFrequency[frequencyDate][s.id] = 'P';
  });
  page();
}

function saveFrequency() {
  const d = data();
  const students = d.students.filter(
    x => x.class === frequencySelectedClass
  );
  students.forEach(s => {
    const status = pendingFrequency[frequencyDate]?.[s.id];
    if (status === undefined) return;
    s.attendanceByDate = s.attendanceByDate || {};
    const old = s.attendanceByDate[frequencyDate] || 'P';
    if (old === status) return;
    if (old === 'F') {
      s.absences = Math.max(0, s.absences - 1);
    }
    if (status === 'F') {
      s.absences += 1;
    }
    s.attendanceByDate[frequencyDate] = status;
    addNotice(
      s.id,
      'Frequência atualizada',
      'Sua frequência do dia ' +
      frequencyDate.split('-').reverse().join('/') +
      ' foi atualizada.'
    );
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
  alert('Frequência registrada com sucesso.');
  page();
}
function changeFrequencyDate(value) {
  frequencyDate = value;
  page();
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