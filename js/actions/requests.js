/**
 * AÇÕES DE SOLICITAÇÕES E FORMULÁRIOS
 * Conclusão de documentos pela coordenação e captura global de submits.
 */

// Normaliza o nome, removendo espaços desnecessários.
function normalizeStudentName(name) {
    return String(name || '').trim().replace(/\s+/g, ' ');
}

// Valida os dados recebidos no cadastro.
function validateStudentData(id, name, students, course, email, phone) {

    const errors = [];

    // Validação da matrícula.
    if (!id) {
        errors.push('Informe a matrícula.');
    } else if (!/^\d+$/.test(id)) {
        errors.push('A matrícula deve conter somente números.');
    }

    // Validação do nome.
    const validNamePattern = /^[\p{L}\p{M}]+(?:[ '\u2019.-][\p{L}\p{M}]+)*$/u;

    if (!name) {
        errors.push('Informe o nome do aluno.');
    } else if (!validNamePattern.test(name)) {
        errors.push('O nome deve conter somente letras e separadores válidos.');
    } else if (name.replace(/[^\p{L}\p{M}]/gu, '').length < 2) {
        errors.push('O nome deve possuir pelo menos duas letras.');
    }

    // Validação do curso.
    if (!course) {
        errors.push('Informe o curso do aluno.');
    }

    // Validação do e-mail, caso informado.
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        errors.push('Informe um endereço de e-mail válido.');
    }

    // Validação do contato, caso informado.
    if (phone && !/^\+?[\d\s().-]{10,20}$/.test(phone)) {
        errors.push('Informe um telefone válido.');
    }

    // Verifica se a matrícula já está cadastrada.
    if (id && students.some(s => String(s.id) === id)) {
        errors.push('Matrícula já cadastrada.');
    }
    return errors;
}

// Cria um objeto padronizado para o novo aluno.
function createStudent(id, name, course, email, phone, address) {
    return {
        id: id, name: name, course: course, email: email, phone: phone, address: address,
        class: '—', grades: {}, absences: 0, attendanceByDate: {}
    };
}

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
        d,
      student.id,
      'Solicitação concluída',
      'Sua solicitação de ' + request.type.toLowerCase() + ' foi concluída.'
    );
  }
  save(d)
  page();
  showAlert("Solicitação Concluida.", "#16a34a");
}

// Delegação de eventos para formulários injetados dinamicamente no DOM
document.addEventListener('submit', e => {
  
  // Cadastro de novo aluno (Perfil Coordenador)
  if (e.target.id === 'studentForm') {
      e.preventDefault();
      const d = data();
      
      // Captura e normaliza as informações.
      const id = $('#newId').value.trim();
      const name = normalizeStudentName($('#newName').value);
      const course = $('#newCourse').value.trim();
      const email = $('#newEmail').value.trim();
      const phone = $('#newPhone').value.trim();
      const address = $('#newAddress').value.trim();
      
      // Executa todas as validações.
      const errors = validateStudentData(id, name, d.students, course, email, phone);
      if (errors.length > 0) {
          alert(errors.join('\n'));
          return;
      }
      // Cria o aluno com estrutura padronizada.
      const newStudent = createStudent(id, name, course, email, phone, address);
      
      // Adiciona o aluno à lista.
      d.students.push(newStudent);
      
      // Registra a operação.
      d.audit = d.audit || [];
      d.audit.push('Aluno cadastrado: ' + name + ' • ' + id);
      
      // Persiste os dados.
      save(d);
      
      // Atualiza a interface.
      page();
      alert('Aluno cadastrado com sucesso.');
  }
});

function submitDocumentRequest(event, studentId) {
  event.preventDefault();

  const d = data();
  const type = $('#documentType').value;
  const details = $('#documentDetails').value.trim();
  if (!type) return;

  d.requests.push({
    id: Date.now().toString(),
    studentId: String(studentId),
    type,
    details,
    date: new Date().toLocaleDateString('pt-BR'),
    status: 'Pendente'
  });

  save(d);
  page();
  showAlert('Solicitação enviada com sucesso!', '#10B981', '#059669');
}