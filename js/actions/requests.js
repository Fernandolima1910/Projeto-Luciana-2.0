<<<<<<< Updated upstream
/**
 * AÇÕES DE SOLICITAÇÕES E FORMULÁRIOS
 * Conclusão de documentos pela coordenação e captura global de submits.
 */

function finishRequest(id) {
  const d = data();
  const request = d.requests.find(r => r.id === id);
  if (!request || request.status === 'Concluída') return;

  request.status = 'Concluída';
  d.audit = d.audit || [];
  d.audit.push('Solicitação concluída: ' + request.type + ' • ' + request.student);
  save(d);

  const student = d.students.find(s => s.id === request.studentId || s.name === request.student);
  if (student) {
    addNotice(
      student.id,
      'Solicitação concluída',
      'Sua solicitação de ' + request.type.toLowerCase() + ' foi concluída.'
    );
  }

  page();
  alert('Solicitação concluída com sucesso.');
}

// Delegação de eventos para formulários injetados dinamicamente no DOM
document.addEventListener('submit', e => {
  // Envio de solicitação de documento (Perfil Aluno)
  if (e.target.id === 'docForm') {
    e.preventDefault();
    const d = data();
    const s = d.students.find(x => x.id === '202503');
    if (!s) return;

    const request = {
      id: Date.now().toString() + Math.random().toString(36).slice(2),
      student: s.name,
      studentId: s.id,
      type: $('#docType').value,
      observations: $('#docObs').value.trim(),
      date: today(),
      status: 'Em análise'
    };

    d.requests.unshift(request);
    d.audit = d.audit || [];
    d.audit.push('Solicitação criada: ' + request.type + ' • ' + s.name);
    save(d);

    addNotice(
      s.id,
      'Solicitação enviada',
      'Sua solicitação de ' + request.type.toLowerCase() + ' foi enviada e está em análise.'
    );

    alert('Solicitação enviada.');
    page();
  }

  // Cadastro de novo aluno (Perfil Coordenador)
  if (e.target.id === 'studentForm') {
    e.preventDefault();
    const d = data();
    const id = $('#newId').value.trim();
    const name = $('#newName').value.trim();

    if (d.students.some(s => s.id === id)) {
      alert('Matrícula já cadastrada.');
      return;
    }

    d.students.push({
      id,
      name,
      course: 'Não informado',
      class: '—',
      grades: {},
      absences: 0
    });

    d.audit = d.audit || [];
    d.audit.push('Aluno cadastrado: ' + name + ' • ' + id);
    save(d);
    page();
  }
=======
/**
 * AÇÕES DE SOLICITAÇÕES E FORMULÁRIOS
 * Conclusão de documentos pela coordenação e captura global de submits.
 */

function finishRequest(id) {
  const d = data();
  const request = d.requests.find(r => r.id === id);
  if (!request || request.status === 'Concluída') return;

  request.status = 'Concluída';
  d.audit = d.audit || [];
  d.audit.push('Solicitação concluída: ' + request.type + ' • ' + request.student);
  save(d);

  const student = d.students.find(s => s.id === request.studentId || s.name === request.student);
  if (student) {
    addNotice(
      student.id,
      'Solicitação concluída',
      'Sua solicitação de ' + request.type.toLowerCase() + ' foi concluída.'
    );
  }

  page();
  alert('Solicitação concluída com sucesso.');
}

// Delegação de eventos para formulários injetados dinamicamente no DOM
document.addEventListener('submit', e => {
  // Envio de solicitação de documento (Perfil Aluno)
  if (e.target.id === 'docForm') {
    e.preventDefault();
    const d = data();
    const s = d.students.find(x => x.id === '202503');
    if (!s) return;

    const request = {
      id: Date.now().toString() + Math.random().toString(36).slice(2),
      student: s.name,
      studentId: s.id,
      type: $('#docType').value,
      observations: $('#docObs').value.trim(),
      date: today(),
      status: 'Em análise'
    };

    d.requests.unshift(request);
    d.audit = d.audit || [];
    d.audit.push('Solicitação criada: ' + request.type + ' • ' + s.name);
    save(d);

    addNotice(
      s.id,
      'Solicitação enviada',
      'Sua solicitação de ' + request.type.toLowerCase() + ' foi enviada e está em análise.'
    );

    alert('Solicitação enviada.');
    page();
  }

  // Cadastro de novo aluno (Perfil Coordenador)
  if (e.target.id === 'studentForm') {
    e.preventDefault();
    const d = data();
    const id = $('#newId').value.trim();
    const name = $('#newName').value.trim();

    if (d.students.some(s => s.id === id)) {
      alert('Matrícula já cadastrada.');
      return;
    }

    d.students.push({
      id,
      name,
      course: 'Não informado',
      class: '—',
      grades: {},
      absences: 0
    });

    d.audit = d.audit || [];
    d.audit.push('Aluno cadastrado: ' + name + ' • ' + id);
    save(d);
    page();
  }
>>>>>>> Stashed changes
});