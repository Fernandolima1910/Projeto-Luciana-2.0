/**
 * AÇÕES DE FREQUÊNCIA E CHAMADA
 * Marcação diária (P/F/J), abono de falta, filtros e edição de histórico.
 */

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
        alert('Selecione uma turma e uma disciplina.');
        return;
    }
    const key = frequencyKey();
    if (!pendingFrequency[key]) {
        pendingFrequency[key] = {};
    }
    const d = data();
    const students = d.students.filter(student => student.class === frequencySelectedClass);
    students.forEach(student => {
        pendingFrequency[key][student.id] = 'P';
    });
    page();
}

function saveFrequency() {
    if (!frequencySelectedClass || !frequencySelectedSubject) {
        alert('Selecione uma turma e uma disciplina antes de salvar.');
        return;
    }
    const d = data();
    const key = frequencyKey();
    const students = d.students.filter(student => student.class === frequencySelectedClass);
    const pending = pendingFrequency[key];
    if (!pending || Object.keys(pending).length === 0) {
        alert('Não existem alterações de frequência para salvar.');
        return;
    }
    students.forEach(student => {
        const status = pending[student.id];
        if (status === undefined) {
            return;
        }
        student.attendanceByDate = student.attendanceByDate || {};
        const oldStatus = student.attendanceByDate[key] || 'P';
        if (oldStatus === status) {
            return;
        }
        if (oldStatus === 'F') {
          student.absences = Math.max(0, (student.absences || 0) - 1);
        }
        if (status === 'F') {
          student.absences = (student.absences || 0) + 1;
        }
        student.attendanceByDate[key] = status;
        addNotice( student.id, 'Frequência atualizada', 'Sua frequência do dia ' + frequencyDate.split('-').reverse().join('/') + ' foi atualizada.');
    });
    d.audit = d.audit || [];
    d.audit.push('Chamada registrada: ' + frequencySelectedClass + ' • ' + frequencySelectedSubject + ' • ' + frequencyDate);
    save(d);
    delete pendingFrequency[key];
    alert('Frequência registrada com sucesso.');
    page();
}

function changeFrequencyDate(value) {
    if (!value) {
        return;
    }
    frequencyDate = value;
    page();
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