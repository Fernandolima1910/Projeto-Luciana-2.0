/**
 * AÇÕES DE SOLICITAÇÕES E FORMULÁRIOS
 * Conclusão de documentos pela coordenação e captura global de submits.
 */

// Normaliza o nome, removendo espaços desnecessários.
function normalizeStudentName(name) {
    return String(name || '').trim().replace(/\s+/g, ' ');
}

// Atualiza as opções de turma conforme o curso selecionado.
function updateStudentClassOptions(courseSelectId, classSelectId, selectedClass = '') {
    const courseSelect = document.getElementById(courseSelectId);
    const classSelect = document.getElementById(classSelectId);

    if (!courseSelect || !classSelect) return;

    const d = data();

    // Localiza o curso selecionado.
    const course = d.courses.find(c => c.name === courseSelect.value);

    // Limpa as opções anteriores.
    classSelect.innerHTML = '';

    const defaultOption = document.createElement('option');
    defaultOption.value = '';
    defaultOption.textContent = course
        ? 'Selecione a turma'
        : 'Selecione primeiro um curso';

    classSelect.appendChild(defaultOption);

    // Sem curso selecionado, não há turmas para exibir.
    if (!course) return;

    // Adiciona somente as turmas vinculadas ao curso.
    const classes = d.classes.filter(
        c => String(c.courseId) === String(course.id)
    );

    classes.forEach(classItem => {
        const option = document.createElement('option');
        option.value = classItem.name;
        option.textContent = classItem.name;

        classSelect.appendChild(option);
    });

    // Restaura a turma selecionada, caso exista.
    classSelect.value = selectedClass;
}

// Normaliza nomes de cursos, disciplinas e turmas.
function normalizeAcademicName(name) {
    return String(name || '').trim().replace(/\s+/g, ' ');
}

// Verifica se já existe um nome cadastrado.
function academicNameExists(items, name, ignoreId = null) {
    const normalized = normalizeAcademicName(name).toLowerCase();

    return items.some(item =>
        String(item.id) !== String(ignoreId) &&
        normalizeAcademicName(item.name).toLowerCase() === normalized
    );
}

// Registra operações acadêmicas na auditoria.
function registerAcademicAudit(d, action, detail) {
    d.audit = d.audit || [];

    d.audit.push({
        action,
        detail,
        date: new Date().toISOString()
    });
}

// Gera identificadores únicos para os novos registros.
function generateAcademicId(prefix) {
    return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

// Abre a tela de atribuições do professor selecionado.
function openTeacherAssignments(teacherId) {
    const d = data();

    const teacher = d.teachers.find(t =>
        String(t.id) === String(teacherId)
    );

    if (!teacher) {
        showAlert(
            'Professor não encontrado.',
            "#F59E0B", "#f8a413"
        );
        return;
    }

    selectedTeacherId = teacher.id;
    location.hash = 'atribuicoes';
}

// Atualiza as disciplinas disponíveis conforme a turma selecionada.
function updateAssignmentSubjectOptions() {
    const d = data();

    const classSelect = document.getElementById('assignmentClass');
    const subjectSelect = document.getElementById('assignmentSubject');

    if (!classSelect || !subjectSelect) return;

    const classItem = d.classes.find(c =>
        String(c.id) === String(classSelect.value)
    );

    subjectSelect.innerHTML = '';

    const defaultOption = document.createElement('option');
    defaultOption.value = '';
    defaultOption.textContent = classItem
        ? 'Selecione a disciplina'
        : 'Selecione primeiro uma turma';

    subjectSelect.appendChild(defaultOption);

    if (!classItem) return;

    const subjects = d.subjects.filter(subject =>
        String(subject.courseId) === String(classItem.courseId)
    );

    subjects.forEach(subject => {
        const option = document.createElement('option');
        option.value = subject.id;
        option.textContent = subject.name;
        subjectSelect.appendChild(option);
    });

    if (subjects.length === 0) {
        defaultOption.textContent =
            'Nenhuma disciplina cadastrada para este curso';
    }
}

// Exclui uma atribuição de disciplina e turma de um professor.
function deleteTeacherAssignment(assignmentId) {
    const confirmed = confirm(
        'Tem certeza de que deseja excluir esta atribuição?'
    );

    if (!confirmed) return;

    const d = data();

    const assignmentIndex = d.teacherAssignments.findIndex(a =>
        String(a.id) === String(assignmentId)
    );

    if (assignmentIndex === -1) {
        showAlert(
            'Atribuição não encontrada.',
            "#F59E0B", "#f8a413");
        
        return;
    }

    const assignment = d.teacherAssignments[assignmentIndex];

    const hasTimetable = (d.timetable || []).some(entry =>
        String(entry.subjectId) === String(assignment.subjectId) &&
        String(entry.teacherId) === String(assignment.teacherId) &&
        String(entry.classId) === String(assignment.classId)
    );

    if (hasTimetable) {
        showAlert(
            'Não é possível excluir esta atribuição enquanto houver horários vinculados a ela.',
            "#F59E0B", "#f8a413"
        );
        return;
    }

    const teacher = d.teachers.find(t =>
        String(t.id) === String(assignment.teacherId)
    );

    const subject = d.subjects.find(s =>
        String(s.id) === String(assignment.subjectId)
    );

    d.teacherAssignments.splice(assignmentIndex, 1);

    registerAcademicAudit(
        d,
        'Exclusão de atribuição',
        `A atribuição de ${subject?.name || 'disciplina não identificada'} do professor ${teacher?.name || 'não identificado'} foi excluída.`
    );

    save(d);
    page();

    showAlert(
        'Atribuição excluída com sucesso.',
        '#16a34a'
    );
}

// Abre a janela de edição do professor.
function editTeacher(teacherId) {
    const d = data();

    const teacher = d.teachers.find(t =>
        String(t.id) === String(teacherId)
    );

    if (!teacher) {
        showAlert('Professor não encontrado.', "#F59E0B", "#f8a413");
        return;
    }

    document.getElementById('editTeacherId').value = teacher.id;
    document.getElementById('editTeacherName').value = teacher.name;
    document.getElementById('editTeacherEmail').value = teacher.email || '';
    document.getElementById('editTeacherUsername').value = teacher.username;
    document.getElementById('editTeacherPassword').value = '';

    document.getElementById('editTeacherModal').style.display = 'flex';
}

// Fecha a janela de edição.
function closeEditTeacher() {
    const modal = document.getElementById('editTeacherModal');

    if (modal) {
        modal.style.display = 'none';
    }
}

// Salva as alterações do cadastro do professor.
function saveTeacherEdit() {
    const d = data();

    const teacherId = document.getElementById('editTeacherId').value;
    const name = document.getElementById('editTeacherName').value.trim();
    const email = document.getElementById('editTeacherEmail').value.trim();
    const username = document.getElementById('editTeacherUsername').value.trim();
    const password = document.getElementById('editTeacherPassword').value;

    const teacher = d.teachers.find(t =>
        String(t.id) === String(teacherId)
    );

    if (!teacher) {
        showAlert('Professor não encontrado.', "#F59E0B", "#f8a413");
        return;
    }

    if (!name || !username) {
        showAlert('Preencha o nome e o usuário.', "#F59E0B", "#f8a413");
        return;
    }

    const usernameExists = d.teachers.some(t =>
        String(t.id) !== String(teacherId) &&
        t.username.toLowerCase() === username.toLowerCase()
    );

    if (usernameExists) {
        showAlert('Este nome de usuário já está cadastrado.', "#F59E0B", "#f8a413");
        return;
    }

    teacher.name = name;
    teacher.email = email;
    teacher.username = username;

    if (password.trim()) {
        teacher.password = password;
    }

    registerAcademicAudit(
        d,
        'Edição de professor',
        `O cadastro do professor ${name} foi atualizado.`
    );

    save(d);
    closeEditTeacher();
    page();

    showAlert('Professor atualizado com sucesso.', '#16a34a');
}

// Exclui o cadastro de um professor e suas atribuições.
function deleteTeacher(teacherId) {
    const d = data();

    const teacher = d.teachers.find(t =>
        String(t.id) === String(teacherId)
    );

    if (!teacher) {
        showAlert('Professor não encontrado.', "#F59E0B", "#f8a413");
        return;
    }

    const hasTimetable = (d.timetable || []).some(entry =>
        String(entry.teacherId) === String(teacherId)
    );

    if (hasTimetable) {
        showAlert(
            'Não é possível excluir este professor enquanto houver horários vinculados a ele.',
            "#F59E0B", "#f8a413"
        );
        return;
    }

    const confirmed = confirm(
        `Tem certeza de que deseja excluir o professor ${teacher.name}?`
    );

    if (!confirmed) return;

    // Remove o professor.
    d.teachers = d.teachers.filter(t =>
        String(t.id) !== String(teacherId)
    );

    // Remove todas as atribuições vinculadas a ele.
    d.teacherAssignments = d.teacherAssignments.filter(a =>
        String(a.teacherId) !== String(teacherId)
    );

    registerAcademicAudit(
        d,
        'Exclusão de professor',
        `O professor ${teacher.name} e suas atribuições foram excluídos.`
    );

    save(d);
    page();

    showAlert(
        'Professor e suas atribuições excluídos com sucesso.',
        '#16a34a'
    );
}

// Valida os dados recebidos no cadastro.
function validateStudentData(id, name, students, course, email, phone, ignoreId = null) {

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
    if (id && students.some(s =>
        String(s.id) === String(id) &&
        String(s.id) !== String(ignoreId)
    )) {
        errors.push('Já existe um aluno cadastrado com essa matrícula.');
    }

    return errors;
}

// Cria um objeto padronizado para o novo aluno.
function createStudent(id, name, course, className, email, phone, address) {
    return {id: id, name: name, course: course, email: email, phone: phone, address: address, class: className, grades: {}, absences: 0, attendanceByDate: {}};
}

function finishRequest(id) {
  const d = data();
  const request = d.requests.find(r => r.id === id);
  if (!request || request.status === 'Concluída') return;

  request.status = 'Concluída';
  d.audit = d.audit || [];
  const student = d.students.find(s => String(s.id) === String(request.studentId));
  d.audit.push('Solicitação concluída: ' + request.type +' • ' + (student ? student.name : 'Aluno não encontrado'));

  save(d);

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

// Delegação de eventos dos formulários do coordenador.
document.addEventListener('submit', e => {

    // ==========================================
    // CADASTRO DE PROFESSORES
    // ==========================================
    if (e.target.id === 'teacherForm') {
        e.preventDefault();

        const d = data();

        const name = normalizeStudentName(
            $('#teacherName').value
        );

        const email = $('#teacherEmail').value.trim();

        const username = $('#teacherUsername').value
            .trim()
            .toLowerCase();

        const password = $('#teacherPassword').value;

        // Validação dos campos obrigatórios.
        if (!name || !username || !password) {
            showAlert(
                'Preencha todos os campos obrigatórios.',
             "#F59E0B", "#f8a413");
            return;
        }

        // Validação do nome.
        const validNamePattern =
            /^[\p{L}\p{M}]+(?:[ '\u2019.-][\p{L}\p{M}]+)*$/u;

        if (!validNamePattern.test(name)) {
            showAlert(
                'Informe um nome completo válido.',
              "#F59E0B", "#f8a413");
            return;
        }

        // Validação do e-mail.
        if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            showAlert(
                'Informe um endereço de e-mail válido.',
               "#F59E0B", "#f8a413");
            return;
        }

        // Verifica se o usuário já existe.
        const usernameExists = d.teachers.some(t =>
            String(t.username).toLowerCase() === username
        );

        if (usernameExists) {
            showAlert(
                'Este nome de usuário já está cadastrado.',
                "#F59E0B", "#f8a413"
            );
            return;
        }

        // Cria o novo professor.
        const newTeacher = {
            id: generateAcademicId('professor'),
            name,
            email,
            username,
            password
        };

        d.teachers.push(newTeacher);

        // Registra a operação na auditoria.
        registerAcademicAudit(
            d,
            'Cadastro de professor',
            `O professor ${name} foi cadastrado.`
        );

        save(d);
        page();

        showAlert(
            'Professor cadastrado com sucesso.',
            '#16a34a'
        );

        return;
    }

    // ==========================================
    // CADASTRO DE ALUNOS
    // ==========================================
    if (e.target.id === 'studentForm') {
        e.preventDefault();

        const d = data();

        const id = $('#newId').value.trim();
        const name = normalizeStudentName($('#newName').value);
        const course = $('#newCourse').value.trim();
        const className = $('#newClass').value.trim();
        const email = $('#newEmail').value.trim();
        const phone = $('#newPhone').value.trim();
        const address = $('#newAddress').value.trim();

        const errors = validateStudentData(
            id, name, d.students, course, email, phone
        );

        const selectedClass = d.classes.find(c => c.name === className && String(c.courseId) === String(d.courses.find(courseItem => courseItem.name === course)?.id));

        if (!selectedClass) {
            errors.push('Selecione uma turma válida para o curso escolhido.');
        }

        if (errors.length > 0) {
            alert(errors.join('\n'));
            return;
        }

        const newStudent = createStudent(id, name, course, className, email, phone, address);

        d.students.push(newStudent);

        d.audit = d.audit || [];
        d.audit.push('Aluno cadastrado: ' + name + ' • ' + id);

        save(d);
        page();

        showAlert('Aluno cadastrado com sucesso.', '#16a34a');
        return;
    }

    // ==========================================
    // CADASTRO DE CURSOS
    // ==========================================
    if (e.target.id === 'courseForm') {
        e.preventDefault();

        const d = data();
        const name = normalizeAcademicName(
            $('#newCourseName').value
        );

        if (!name) {
            showAlert('Informe o nome do curso.', "#F59E0B", "#f8a413");
            return;
        }

        if (academicNameExists(d.courses, name)) {
            showAlert('Este curso já está cadastrado.', "#F59E0B", "#f8a413");
            return;
        }

        const course = {
            id: generateAcademicId('curso'),
            name
        };

        d.courses.push(course);

        registerAcademicAudit(
            d,
            'Cadastro de curso',
            `O curso ${name} foi cadastrado.`
        );

        save(d);
        page();

        showAlert('Curso cadastrado com sucesso.', '#16a34a');
        return;
    }

    // ==========================================
    // CADASTRO DE DISCIPLINAS
    // ==========================================
    if (e.target.id === 'subjectForm') {
        e.preventDefault();

        const d = data();

        const courseId = $('#subjectCourse').value;
        const name = normalizeAcademicName(
            $('#newSubjectName').value
        );

        const course = d.courses.find(c =>
            String(c.id) === String(courseId)
        );

        if (!course) {
            showAlert('Selecione um curso válido.', "#F59E0B", "#f8a413");
            return;
        }

        if (!name) {
            showAlert('Informe o nome da disciplina.', "#F59E0B", "#f8a413");
            return;
        }

        const duplicate = d.subjects.some(s =>
            String(s.courseId) === String(courseId) &&
            s.name.trim().toLowerCase() === name.toLowerCase()
        );

        if (duplicate) {
            showAlert(
                'Esta disciplina já está cadastrada neste curso.',
               "#F59E0B", "#f8a413");
            return;
        }

        d.subjects.push({
            id: generateAcademicId('disciplina'),
            name,
            courseId
        });

        registerAcademicAudit(
            d,
            'Cadastro de disciplina',
            `A disciplina ${name} foi adicionada ao curso ${course.name}.`
        );

        save(d);
        page();

        showAlert('Disciplina cadastrada com sucesso.', '#16a34a');
        return;
    }

    // ==========================================
    // CADASTRO DE TURMAS
    // ==========================================
    if (e.target.id === 'classForm') {
        e.preventDefault();

        const d = data();

        const courseId = $('#classCourse').value;
        const name = normalizeAcademicName(
            $('#newClassName').value
        );

        const course = d.courses.find(c =>
            String(c.id) === String(courseId)
        );

        if (!course) {
            showAlert('Selecione um curso válido.', "#F59E0B", "#f8a413");
            return;
        }

        if (!name) {
            showAlert('Informe o nome da turma.', "#F59E0B", "#f8a413");
            return;
        }

        if (academicNameExists(d.classes, name)) {
            showAlert('Esta turma já está cadastrada.', "#F59E0B", "#f8a413");
            return;
        }

        d.classes.push({
            id: generateAcademicId('turma'),
            name,
            courseId
        });

        // Prepara as avaliações da nova turma.
        d.assessments = d.assessments || {};

        if (!d.assessments[name]) {
            d.assessments[name] =
                JSON.parse(JSON.stringify(defaultAssessments));
        }

        registerAcademicAudit(
            d,
            'Cadastro de turma',
            `A turma ${name} foi criada no curso ${course.name}.`
        );

        save(d);
        page();


        showAlert('Turma cadastrada com sucesso.', '#02026C');
        return;
    }

    // ==========================================
    // ATRIBUIÇÃO DE DISCIPLINAS A PROFESSORES
    // ==========================================
    if (e.target.id === 'teacherAssignmentForm') {
        e.preventDefault();

        const d = data();

        const teacher = d.teachers.find(t =>
            String(t.id) === String(selectedTeacherId)
        );

        const classId = $('#assignmentClass').value;
        const subjectId = $('#assignmentSubject').value;

        const classItem = d.classes.find(c =>
            String(c.id) === String(classId)
        );

        const subject = d.subjects.find(s =>
            String(s.id) === String(subjectId)
        );

        if (!teacher) {
            showAlert('Professor não encontrado.', "#F59E0B", "#f8a413");
            return;
        }

        if (!classItem || !subject) {
            showAlert('Selecione uma turma e uma disciplina válidas.', "#F59E0B", "#f8a413");
            return;
        }

        if (String(classItem.courseId) !== String(subject.courseId)) {
            showAlert(
                'A turma e a disciplina precisam pertencer ao mesmo curso.',
                "#F59E0B", "#f8a413"
            );
            return;
        }

        const alreadyAssigned = d.teacherAssignments.some(a =>
            String(a.teacherId) === String(teacher.id) &&
            String(a.classId) === String(classItem.id) &&
            String(a.subjectId) === String(subject.id)
        );

        if (alreadyAssigned) {
            showAlert(
                'Esta disciplina já está atribuída ao professor nesta turma.',
                "#F59E0B", "#f8a413");
            return;
        }

        d.teacherAssignments.push({
            id: generateAcademicId('atribuicao'),
            teacherId: teacher.id,
            courseId: classItem.courseId,
            classId: classItem.id,
            subjectId: subject.id
        });

        registerAcademicAudit(
            d,
            'Atribuição de disciplina',
            `${subject.name} foi atribuída ao professor ${teacher.name} na turma ${classItem.name}.`
        );

        save(d);
        page();

        showAlert(
            'Disciplina atribuída ao professor com sucesso.',
            '#16a34a'
        );

        return;
    }
    
    // Cadastro de horários da grade semanal.
    if (e.target.id === 'timetableForm') {
        e.preventDefault();

        const session = JSON.parse(
            sessionStorage.getItem('eduUser') || 'null'
        );

        if (!session || session.role !== 'coordenador') {
            showAlert('Apenas a coordenação pode cadastrar horários.', "#F59E0B", "#f8a413");
            return;
        }

        const d = data();
        const formData = new FormData(e.target);

        const weekday = formData.get('weekday');
        const assignmentId = formData.get('assignmentId');
        const startTime = formData.get('startTime');
        const endTime = formData.get('endTime');

        const classId = timetableSelectedClass;

        const classItem = (d.classes || []).find(c =>
            String(c.id) === String(classId)
        );

        if (!classItem) {
            showAlert('Turma não encontrada.', "#F59E0B", "#f8a413");
            return;
        }

        const assignment = (d.teacherAssignments || []).find(a =>
            String(a.id) === String(assignmentId) &&
            String(a.classId) === String(classItem.id)
        );

        if (!assignment) {
            showAlert('Atribuição de disciplina inválida.', "#F59E0B", "#f8a413");
            return;
        }

        if (!weekdays.includes(weekday)) {
            showAlert('Selecione um dia válido.', "#F59E0B", "#f8a413");
            return;
        }

        if (!startTime || !endTime || endTime <= startTime) {
            showAlert('O horário de término deve ser posterior ao início.', "#F59E0B", "#f8a413");
            return;
        }

        const toMinutes = time => {
            const [hours, minutes] = time.split(':').map(Number);
            return hours * 60 + minutes;
        };

        const start = toMinutes(startTime);
        const end = toMinutes(endTime);

        const hasOverlap = entry => {
            if (
                entry.weekday !== weekday ||
                !entry.startTime ||
                !entry.endTime
            ) {
                return false;
            }

            return (
                start < toMinutes(entry.endTime) &&
                end > toMinutes(entry.startTime)
            );
        };

        const editingId = e.target.dataset.editingId || '';

        const classConflict = (d.timetable || []).some(entry =>
            String(entry.id) !== String(editingId) &&
            String(entry.classId) === String(classItem.id) &&
            hasOverlap(entry)
        );

        if (classConflict) {
            showAlert('Já existe uma aula nesse horário para esta turma.', "#F59E0B", "#f8a413");
            return;
        }

        const teacherConflict = (d.timetable || []).some(entry =>
            String(entry.id) !== String(editingId) &&
            String(entry.teacherId) === String(assignment.teacherId) &&
            hasOverlap(entry)
        );

        if (teacherConflict) {
            showAlert('Este professor já possui uma aula nesse horário.', "#F59E0B", "#f8a413");
            return;
        }

        if (editingId) {
            const entryIndex = d.timetable.findIndex(entry =>
                String(entry.id) === String(editingId)
            );

            if (entryIndex === -1) {
                showAlert('Horário não encontrado.', "#F59E0B", "#f8a413");
                return;
            }

            d.timetable[entryIndex] = {
                ...d.timetable[entryIndex],
                subjectId: assignment.subjectId,
                teacherId: assignment.teacherId,
                weekday,
                startTime,
                endTime
            };

            registerAcademicAudit(
                d,
                'Edição de horário',
                `Horário atualizado para ${classItem.name}: ${weekday}, ${startTime} às ${endTime}.`
            );

        } else {
            d.timetable.push({
                id: generateAcademicId('horario'),
                classId: classItem.id,
                subjectId: assignment.subjectId,
                teacherId: assignment.teacherId,
                weekday,
                startTime,
                endTime
            });

            registerAcademicAudit(
                d,
                'Cadastro de horário',
                `Horário cadastrado para a turma ${classItem.name}: ${weekday}, ${startTime} às ${endTime}.`
            );
        }

        save(d);
        page();

        showAlert(
            editingId
                ? 'Horário atualizado com sucesso.'
                : 'Horário cadastrado com sucesso.',
            '#16a34a'
        );

        return;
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
window.openEditStudent = function(id) {
    const d = data();

    const student = d.students.find(s =>
        String(s.id) === String(id)
    );

    if (!student) {
        showAlert('Aluno não encontrado.', "#F59E0B", "#f8a413");
        return;
    }

    document.getElementById('editStudentId').value = student.id;
    document.getElementById('editStudentName').value = student.name || '';
    document.getElementById('editStudentCourse').value = student.course || '';
    updateStudentClassOptions('editStudentCourse', 'editStudentClass', student.class || '');
    document.getElementById('editStudentEmail').value = student.email || '';
    document.getElementById('editStudentPhone').value = student.phone || '';
    document.getElementById('editStudentAddress').value = student.address || '';

    document.getElementById('editStudentModal').style.display = 'flex';
};


window.closeEditStudent = function() {
    document.getElementById('editStudentModal').style.display = 'none';
};

//Edição do aluno
window.saveStudentEdit = function() {
    const d = data();

    const id = document.getElementById('editStudentId').value;

    const student = d.students.find(s => String(s.id) === String(id));

    if (!student) {
        showAlert('Aluno não encontrado.', "#F59E0B", "#f8a413");
        return;
    }

    const name = document.getElementById('editStudentName').value.trim();
    const course = document.getElementById('editStudentCourse').value.trim();
    const className = document.getElementById('editStudentClass').value.trim();
    const email = document.getElementById('editStudentEmail').value.trim();
    const phone = document.getElementById('editStudentPhone').value.trim();
    const address = document.getElementById('editStudentAddress').value.trim();

    const errors = validateStudentData(id, name, d.students, course, email, phone, id);

    // Verifica se o curso selecionado está cadastrado.
    const validCourse = d.courses.some(c => c.name === course);

    if (!validCourse) {
        errors.push('Selecione um curso cadastrado no sistema.');
    }

    const selectedCourse = d.courses.find(c => c.name === course);
    const validClass = d.classes.some(c => c.name === className && String(c.courseId) === String(selectedCourse?.id));

    if (!validClass) {
        errors.push('Selecione uma turma válida para o curso escolhido.');
    }

    if (errors.length > 0) {
        showAlert(errors.join('\n'), "#F59E0B", "#f8a413");
        return;
    }

    student.name = name;
    student.course = course;
    student.class = className;
    student.email = email;
    student.phone = phone;
    student.address = address;

    d.audit.push({
        action: 'Edição de aluno',
        detail: `Dados do aluno ${student.name} (${student.id}) foram atualizados. Turma: ${student.class}.`,
        date: new Date().toISOString()
    });

    save(d);

    closeEditStudent();
    page();

    showAlert('Dados do aluno atualizados com sucesso.', "#16a34a");
};

// Abre a confirmação de exclusão.
window.openDeleteStudent = function(id) {
    const d = data();

    const student = d.students.find(s =>
        String(s.id) === String(id)
    );

    if (!student) {
        showAlert('Aluno não encontrado.', "#F59E0B", "#f8a413");
        return;
    }

    // Guarda a matrícula do aluno selecionado.
    document.getElementById('deleteStudentId').value = student.id;

    // Exibe o nome do aluno na confirmação.
    document.getElementById('deleteStudentName').textContent =
        student.name + ' — Matrícula: ' + student.id;

    // Abre o modal.
    document.getElementById('deleteStudentModal').style.display = 'flex';
};


// Fecha a confirmação sem excluir.
window.closeDeleteStudent = function() {
    document.getElementById('deleteStudentModal').style.display = 'none';
};


// Executa a exclusão após a confirmação.
window.confirmDeleteStudent = function() {
    const d = data();

    const id = document.getElementById('deleteStudentId').value;

    const student = d.students.find(s =>
        String(s.id) === String(id)
    );

    if (!student) {
        showAlert('Aluno não encontrado.', "#F59E0B", "#f8a413");
        closeDeleteStudent();
        return;
    }

    // Remove o aluno da lista.
    d.students = d.students.filter(s =>
        String(s.id) !== String(id)
    );

    // Remove as notificações associadas ao aluno.
    d.notices = (d.notices || []).filter(n =>
        String(n.studentId) !== String(id)
    );

    // Remove as solicitações associadas ao aluno.
    d.requests = (d.requests || []).filter(r =>
        String(r.studentId) !== String(id)
    );

    // Registra a operação na auditoria.
    d.audit = d.audit || [];

    d.audit.push({
        action: 'Exclusão de aluno',
        detail: `O aluno ${student.name} (${student.id}) foi excluído.`,
        date: new Date().toISOString()
    });

    // Salva as alterações.
    save(d);

    // Fecha o modal e atualiza a página.
    closeDeleteStudent();
    page();

    showAlert('Aluno excluído com sucesso.', "#16a34a");
};


// ==========================================
// EDIÇÃO DE CURSOS
// ==========================================

// ==========================================
// CONTROLE DO MODAL ACADÊMICO (#cursos)
// ==========================================

let academicModalAction = null;

function openAcademicModal({
    title,
    message = '',
    inputLabel = '',
    inputValue = '',
    selectLabel = '',
    selectOptions = null,
    selectedValue = '',
    confirmText = 'Confirmar',
    confirmClass = 'btn primary',
    onConfirm
}) {
    const modal = document.getElementById('academicModal');
    if (!modal) return;

    document.getElementById('academicModalTitle').textContent = title;

    const msgEl = document.getElementById('academicModalMessage');
    msgEl.textContent = message;
    msgEl.style.display = message ? 'block' : 'none';

    const inputWrap = document.getElementById('academicModalInputWrap');
    const inputEl = document.getElementById('academicModalInput');
    if (inputLabel) {
        document.getElementById('academicModalInputLabel').textContent = inputLabel;
        inputEl.value = inputValue;
        inputWrap.style.display = 'block';
    } else {
        inputWrap.style.display = 'none';
    }

    const selectWrap = document.getElementById('academicModalSelectWrap');
    const selectEl = document.getElementById('academicModalSelect');
    if (selectLabel && Array.isArray(selectOptions)) {
        document.getElementById('academicModalSelectLabel').textContent = selectLabel;
        selectEl.innerHTML = selectOptions.map(opt =>
            `<option value="${opt.value}" ${String(opt.value) === String(selectedValue) ? 'selected' : ''}>${opt.label}</option>`
        ).join('');
        selectWrap.style.display = 'block';
    } else {
        selectWrap.style.display = 'none';
    }

    const confirmBtn = document.getElementById('academicModalConfirmBtn');
    confirmBtn.textContent = confirmText;
    confirmBtn.className = confirmClass;

    academicModalAction = onConfirm;
    modal.style.display = 'flex';
}

window.closeAcademicModal = function() {
    const modal = document.getElementById('academicModal');
    if (modal) modal.style.display = 'none';
    academicModalAction = null;
};

window.confirmAcademicModal = function() {
    if (typeof academicModalAction === 'function') {
        academicModalAction();
    }
};


// ==========================================
// EDIÇÃO DE CURSOS
// ==========================================

window.editCourse = function(id) {
    const d = data();
    const course = d.courses.find(c => String(c.id) === String(id));

    if (!course) {
        showAlert('Curso não encontrado.', "#F59E0B", "#f8a413");
        return;
    }

    openAcademicModal({
        title: 'Editar curso',
        inputLabel: 'Novo nome do curso',
        inputValue: course.name,
        confirmText: 'Salvar alterações',
        confirmClass: 'btn primary',
        onConfirm: () => {
            const newName = document.getElementById('academicModalInput').value;
            const name = normalizeAcademicName(newName);

            if (!name) {
                showAlert('O nome do curso não pode ficar vazio.', "#F59E0B", "#f8a413");
                return;
            }

            if (academicNameExists(d.courses, name, id)) {
                showAlert('Já existe um curso com esse nome.', "#F59E0B", "#f8a413");
                return;
            }

            const oldName = course.name;
            course.name = name;

            d.students.forEach(student => {
                if (student.course === oldName) {
                    student.course = name;
                }
            });

            registerAcademicAudit(
                d,
                'Edição de curso',
                `O curso ${oldName} foi alterado para ${name}.`
            );

            save(d);
            closeAcademicModal();
            page();

            showAlert('Curso atualizado com sucesso.', "#16a34a");
        }
    });
};


// ==========================================
// EXCLUSÃO DE CURSOS
// ==========================================

window.deleteCourse = function(id) {
    const d = data();
    const course = d.courses.find(c => String(c.id) === String(id));

    if (!course) {
        showAlert('Curso não encontrado.', "#F59E0B", "#f8a413");
        return;
    }

    const hasClasses = d.classes.some(c => String(c.courseId) === String(id));
    const hasStudents = d.students.some(s => s.course === course.name);
    const hasSubjects = d.subjects.some(s => String(s.courseId) === String(id));

    if (hasClasses || hasStudents || hasSubjects) {
        showAlert(
            'Não é possível excluir este curso enquanto houver disciplinas, turmas ou alunos vinculados.',
            "#F59E0B", "#f8a413"
        );
        return;
    }

    openAcademicModal({
        title: 'Excluir curso',
        message: `Deseja realmente excluir o curso "${course.name}"?`,
        confirmText: 'Confirmar exclusão',
        confirmClass: 'btn danger',
        onConfirm: () => {
            d.courses = d.courses.filter(c => String(c.id) !== String(id));

            registerAcademicAudit(
                d,
                'Exclusão de curso',
                `O curso ${course.name} foi excluído.`
            );

            save(d);
            closeAcademicModal();
            page();

            showAlert('Curso excluído com sucesso.', "#16a34a");
        }
    });
};


// ==========================================
// EDIÇÃO DE DISCIPLINAS
// ==========================================

window.editSubject = function(id) {
    const d = data();
    const subject = d.subjects.find(s => String(s.id) === String(id));

    if (!subject) {
        showAlert('Disciplina não encontrada.', "#F59E0B", "#f8a413");
        return;
    }

    openAcademicModal({
        title: 'Editar disciplina',
        inputLabel: 'Novo nome da disciplina',
        inputValue: subject.name,
        confirmText: 'Salvar alterações',
        confirmClass: 'btn primary',
        onConfirm: () => {
            const newName = document.getElementById('academicModalInput').value;
            const name = normalizeAcademicName(newName);

            if (!name) {
                showAlert('Informe um nome válido.', "#F59E0B", "#f8a413");
                return;
            }

            const duplicate = d.subjects.some(s =>
                String(s.id) !== String(id) &&
                String(s.courseId) === String(subject.courseId) &&
                s.name.toLowerCase() === name.toLowerCase()
            );

            if (duplicate) {
                showAlert(
                    'Já existe uma disciplina com esse nome neste curso.',
                    "#F59E0B", "#f8a413"
                );
                return;
            }

            const courseClasses = d.classes
                .filter(c => String(c.courseId) === String(subject.courseId))
                .map(c => c.name);

            const hasFrequencyHistory = Object.values(d.frequencySessions || {}).some(session =>
                courseClasses.includes(session.class) &&
                session.subject === subject.name
            );

            if (hasFrequencyHistory) {
                showAlert(
                    'Não é possível renomear esta disciplina porque existem registros de frequência associados a ela.',
                    "#F59E0B", "#f8a413"
                );
                return;
            }


            registerAcademicAudit(
                d,
                'Edição de disciplina',
                `A disciplina ${oldName} foi alterada para ${name}.`
            );

    const hasTimetable = (d.timetable || []).some(entry =>
        String(entry.subjectId) === String(subject.id)
    );

    if (hasTimetable) {
        showAlert(
            'Não é possível excluir esta disciplina enquanto houver horários vinculados a ela.',
            "#F59E0B", "#f8a413");
        return;
    }

    const hasAssignments = (d.teacherAssignments || []).some(assignment =>
        String(assignment.subjectId) === String(subject.id)
    );

    if (hasAssignments) {
        showAlert(
            'Não é possível excluir esta disciplina enquanto houver atribuições de professores vinculadas a ela.',
            "#F59E0B", "#f8a413");
        return;
    }

    const oldName = subject.name;
    subject.name = name;

    showAlert('Disciplina atualizada com sucesso.', "#16a34a");
    save(d);
            closeAcademicModal();
            page();

        }
    });
};


// ==========================================
// EXCLUSÃO DE DISCIPLINAS
// ==========================================

window.deleteSubject = function(id) {
    const d = data();
    const subject = d.subjects.find(s => String(s.id) === String(id));

    if (!subject) {
        showAlert('Disciplina não encontrada.', "#F59E0B", "#f8a413");
        return;
    }

    const courseClasses = d.classes
        .filter(c => String(c.courseId) === String(subject.courseId))
        .map(c => c.name);

    const hasFrequencyHistory = Object.values(d.frequencySessions || {}).some(session =>
        courseClasses.includes(session.class) &&
        session.subject === subject.name
    );

    if (hasFrequencyHistory) {
        showAlert(
            'Não é possível excluir a disciplina enquanto houver histórico de frequência nas turmas do curso.',
            "#F59E0B", "#f8a413"
        );
        return;
    }

    openAcademicModal({
        title: 'Excluir disciplina',
        message: `Deseja realmente excluir a disciplina "${subject.name}"?`,
        confirmText: 'Confirmar exclusão',
        confirmClass: 'btn danger',
        onConfirm: () => {
            d.subjects = d.subjects.filter(s => String(s.id) !== String(id));

            registerAcademicAudit(
                d,
                'Exclusão de disciplina',
                `A disciplina ${subject.name} foi excluída.`
            );

            save(d);
            closeAcademicModal();
            page();

            showAlert('Disciplina excluída com sucesso.', "#16a34a");
        }
    });
};


// ==========================================
// EDIÇÃO DE TURMAS
// ==========================================

window.editClass = function(id) {
    const d = data();
    const classItem = d.classes.find(c => String(c.id) === String(id));

    if (!classItem) {
        showAlert('Turma não encontrada.', "#F59E0B", "#f8a413");
        return;
    }

    openAcademicModal({
        title: `Editar turma (${classItem.name})`,
        selectLabel: 'Novo curso da turma',
        selectOptions: d.courses.map(course => ({
            value: course.id,
            label: course.name
        })),
        selectedValue: classItem.courseId,
        confirmText: 'Salvar alterações',
        confirmClass: 'btn primary',
        onConfirm: () => {
            const newCourseId = document.getElementById('academicModalSelect').value;
            const newCourse = d.courses.find(c => String(c.id) === String(newCourseId));

            if (!newCourse) {
                showAlert('Selecione um curso válido.', "#F59E0B", "#f8a413");
                return;
            }

            const oldCourse = d.courses.find(c => String(c.id) === String(classItem.courseId));

            if (String(newCourse.id) === String(classItem.courseId)) {
                closeAcademicModal();
                return;
            }

            const students = d.students.filter(s => String(s.class) === String(classItem.name));
            if (students.length > 0) {
                showAlert(
                    'Esta turma possui alunos vinculados. A transferência de curso precisa ser realizada pelo gerenciamento de alunos.',
                    "#F59E0B", "#f8a413"
                );
                return;
            }

            const hasFrequencyHistory = Object.values(d.frequencySessions || {}).some(
                session => session.class === classItem.name
            );

            if (hasFrequencyHistory) {
                showAlert(
                    'Não é possível transferir esta turma porque ela possui histórico de frequência.',
                    "#F59E0B", "#f8a413"
                );
                return;
            }

            classItem.courseId = newCourse.id;

            registerAcademicAudit(
                d,
                'Edição de turma',
                `A turma ${classItem.name} foi transferida de ${oldCourse?.name || 'curso anterior'} para ${newCourse.name}.`
            );

            save(d);
            closeAcademicModal();
            page();
        }})
    if (hasFrequencyHistory) {
        showAlert(
            'Não é possível transferir esta turma porque ela possui histórico de frequência.',
            "#F59E0B", "#f8a413"
        );
        return;
    }

    const hasAssignments = (d.teacherAssignments || []).some(assignment =>
        String(assignment.classId) === String(classItem.id)
    );

    if (hasAssignments) {
        showAlert(
            'Não é possível transferir esta turma enquanto houver atribuições de professores vinculadas a ela.',
            "#F59E0B", "#f8a413"
        );
        return;
    }

    const hasTimetable = (d.timetable || []).some(entry =>
        String(entry.classId) === String(classItem.id)
    );

    if (hasTimetable) {
        showAlert(
            'Não é possível transferir esta turma enquanto houver horários cadastrados para ela.',
            "#F59E0B", "#f8a413"
        );
        return;
    }

    classItem.courseId = newCourse.id;

    registerAcademicAudit(
        d,
        'Edição de turma',
        `A turma ${classItem.name} foi transferida de ${oldCourse?.name || 'curso anterior'} para ${newCourse.name}.`
    );

    save(d);
    page();

    showAlert('Turma atualizada com sucesso.',  "#16a34a");
    }



// ==========================================
// EXCLUSÃO DE TURMAS
// ==========================================

window.deleteClass = function(id) {
    const d = data();
    const classItem = d.classes.find(c => String(c.id) === String(id));

    if (!classItem) {
        showAlert('Turma não encontrada.', "#F59E0B", "#f8a413");
        return;
    }

    const hasStudents = d.students.some(s => String(s.class) === String(classItem.name));
    if (hasStudents) {
        showAlert(
            'Não é possível excluir uma turma que possui alunos vinculados.',
            "#F59E0B", "#f8a413"
        );
        return;
    }

    const hasFrequency = Object.values(d.frequencySessions || {}).some(
        session => session.class === classItem.name
    );
    if (hasFrequency) {
        showAlert(
            'Não é possível excluir esta turma porque ela possui histórico de frequência.',
            "#F59E0B", "#f8a413"
        );
        return;
    }
    openAcademicModal({
        title: 'Excluir turma',
        message: `Deseja realmente excluir a turma "${classItem.name}"?`,
        confirmText: 'Confirmar exclusão',
        confirmClass: 'btn danger',
        onConfirm: () => {
            d.classes = d.classes.filter(c => String(c.id) !== String(id));
            delete d.assessments[classItem.name];
    const hasTimetable = (d.timetable || []).some(entry =>
        String(entry.classId) === String(classItem.id)
    )}})

    if (hasTimetable) {
        showAlert(
            'Não é possível excluir esta turma enquanto houver horários cadastrados para ela.',
            "#F59E0B", "#f8a413"
        );
        return;
    }

    if (!confirm(`Deseja excluir a turma ${classItem.name}?`)) {
        return;
    }

            registerAcademicAudit(
                d,
                'Exclusão de turma',
                `A turma ${classItem.name} foi excluída.`
            );

            save(d);
            closeAcademicModal();
            page();

    registerAcademicAudit(
        d,
        'Exclusão de turma',
        `A turma ${classItem.name} foi excluída.`
    );

    save(d);
    page();

    showAlert('Turma excluída com sucesso.',  "#16a34a");
};

// Exclui um horário cadastrado na grade semanal.
window.deleteTimetableEntry = function(id) {
    const session = JSON.parse(
        sessionStorage.getItem('eduUser') || 'null'
    );

    if (!session || session.role !== 'coordenador') {
        showAlert(
            'Apenas a coordenação pode excluir horários.',
            "#F59E0B", "#f8a413"
        );
        return;
    }

    const d = data();

    const entry = (d.timetable || []).find(item =>
        String(item.id) === String(id)
    );

    if (!entry) {
        showAlert('Horário não encontrado.', "#F59E0B", "#f8a413");
        return;
    }

    if (!confirm('Tem certeza de que deseja excluir este horário?')) {
        return;
    }

    const classItem = (d.classes || []).find(c =>
        String(c.id) === String(entry.classId)
    );

    const subject = (d.subjects || []).find(s =>
        String(s.id) === String(entry.subjectId)
    );

    const teacher = (d.teachers || []).find(t =>
        String(t.id) === String(entry.teacherId)
    );

    d.timetable = d.timetable.filter(item =>
        String(item.id) !== String(id)
    );

    registerAcademicAudit(
        d,
        'Exclusão de horário',
        `Horário excluído: ${classItem?.name || 'Turma não encontrada'}, ${subject?.name || 'Disciplina não encontrada'}, ${entry.weekday}, ${entry.startTime} às ${entry.endTime}, professor ${teacher?.name || 'não encontrado'}.`
    );

    save(d);
    page();

    showAlert('Horário excluído com sucesso.', '#16a34a');
};

// Carrega os dados de um horário para edição.
window.editTimetableEntry = function(id) {
    const session = JSON.parse(
        sessionStorage.getItem('eduUser') || 'null'
    );

    if (!session || session.role !== 'coordenador') {
        showAlert(
            'Apenas a coordenação pode editar horários.',
            "#F59E0B", "#f8a413"
        );
        return;
    }

    const d = data();

    const entry = (d.timetable || []).find(item =>
        String(item.id) === String(id)
    );

    if (!entry) {
        showAlert('Horário não encontrado.', "#F59E0B", "#f8a413");
        return;
    }

    timetableSelectedClass = entry.classId;

    page();

    const weekdayInput = document.querySelector('#timetableWeekday');
    const assignmentInput = document.querySelector('#timetableAssignment');
    const startInput = document.querySelector('#timetableStart');
    const endInput = document.querySelector('#timetableEnd');
    const form = document.querySelector('#timetableForm');

    if (!form) return;

    weekdayInput.value = entry.weekday;
    assignmentInput.value = (d.teacherAssignments || []).find(a =>
        String(a.classId) === String(entry.classId) &&
        String(a.subjectId) === String(entry.subjectId) &&
        String(a.teacherId) === String(entry.teacherId)
    )?.id || '';

    startInput.value = entry.startTime;
    endInput.value = entry.endTime;

    form.dataset.editingId = entry.id;

    const submitButton = form.querySelector('button[type="submit"]');

    if (submitButton) {
        submitButton.textContent = 'Salvar alterações';
    }

    form.scrollIntoView({
        behavior: 'smooth',
        block: 'center'
    });
};

// Seleção de curso no plano de curso.
window.selectCoursePlanCourse = function(value) {
    coursePlanSelectedCourse = value;
    coursePlanSelectedClass = '';
    coursePlanSelectedSubject = '';
    page();
};

// Seleção de turma no plano de curso.
window.selectCoursePlanClass = function(value) {
    coursePlanSelectedClass = value;
    coursePlanSelectedSubject = '';
    page();
};

// Seleção de disciplina no plano de curso.
window.selectCoursePlanSubject = function(value) {
    coursePlanSelectedSubject = value;
    page();
};

// Salva o plano de curso.
window.saveCoursePlan = function() {
    const d = data();

    const session = JSON.parse(
        sessionStorage.getItem('eduUser') || 'null'
    );

    if (session?.role !== 'professor') {
        showAlert('Apenas professores podem salvar planos de curso.', "#F59E0B", "#f8a413");
        return;
    }

    const assignment = (d.teacherAssignments || []).find(a =>
        String(a.teacherId) === String(session.id) &&
        String(a.classId) === String(coursePlanSelectedClass) &&
        String(a.subjectId) === String(coursePlanSelectedSubject)
    );

    if (!assignment) {
        showAlert('Você não possui atribuição para esta disciplina e turma.', "#F59E0B", "#f8a413");
        return;
    }

    const fields = {
        ementa: $('#coursePlanEmenta').value.trim(),
        objectives: $('#coursePlanObjectives').value.trim(),
        skills: $('#coursePlanSkills').value.trim(),
        content: $('#coursePlanContent').value.trim(),
        methodology: $('#coursePlanMethodology').value.trim(),
        resources: $('#coursePlanResources').value.trim(),
        evaluation: $('#coursePlanEvaluation').value.trim(),
        bibliography: $('#coursePlanBibliography').value.trim()
    };

    if (!fields.ementa || !fields.objectives || !fields.content) {
        showAlert('Preencha pelo menos a ementa, os objetivos e o conteúdo programático.', "#F59E0B", "#f8a413");
        return;
    }

    let plan = (d.coursePlans || []).find(item =>
        String(item.teacherId) === String(session.id) &&
        String(item.classId) === String(coursePlanSelectedClass) &&
        String(item.subjectId) === String(coursePlanSelectedSubject)
    );

    if (plan) {
        Object.assign(plan, fields, {
            updatedAt: new Date().toISOString()
        });
    } else {
        d.coursePlans.push({
            id: `plano-curso-${Date.now()}`,
            teacherId: session.id,
            classId: coursePlanSelectedClass,
            subjectId: coursePlanSelectedSubject,
            ...fields,
            createdAt: new Date().toISOString()
        });
    }

    save(d);
    page();

    showAlert('Plano de curso salvo com sucesso.', '#16a34a');
};

// Atualiza a data selecionada no plano de aula.
window.selectLessonPlanDate = function(value) {
    lessonPlanSelectedDate = value;
    page();
};

// Atualiza o horário selecionado no plano de aula.
window.selectLessonPlanTimetable = function(value) {
    lessonPlanSelectedTimetable = value;
    page();
};

// Salva o plano de aula do professor.
window.saveLessonPlan = function() {
    const d = data();

    const session = JSON.parse(
        sessionStorage.getItem('eduUser') || 'null'
    );

    if (session?.role !== 'professor') {
        showAlert('Apenas professores podem salvar planos de aula.', "#F59E0B", "#f8a413");
        return;
    }

    if (!lessonPlanSelectedDate || !lessonPlanSelectedTimetable) {
        showAlert('Selecione a data e a aula.', "#F59E0B", "#f8a413");
        return;
    }

    const timetable = (d.timetable || []).find(entry =>
        String(entry.id) === String(lessonPlanSelectedTimetable) &&
        String(entry.teacherId) === String(session.id)
    );

    if (!timetable) {
        showAlert('Aula não encontrada na sua grade semanal.', "#F59E0B", "#f8a413");
        return;
    }

    const fields = {
        topic: $('#lessonPlanTopic').value.trim(),
        objectives: $('#lessonPlanObjectives').value.trim(),
        content: $('#lessonPlanContent').value.trim(),
        methodology: $('#lessonPlanMethodology').value.trim(),
        resources: $('#lessonPlanResources').value.trim(),
        homework: $('#lessonPlanHomework').value.trim()
    };

    if (!fields.topic || !fields.objectives || !fields.content) {
        showAlert('Preencha o tema, os objetivos e o conteúdo da aula.', "#F59E0B", "#f8a413");
        return;
    }

    let plan = (d.lessonPlans || []).find(item =>
        String(item.teacherId) === String(session.id) &&
        String(item.timetableId) === String(timetable.id) &&
        String(item.date) === String(lessonPlanSelectedDate)
    );

    if (plan) {
        Object.assign(plan, fields, {
            updatedAt: new Date().toISOString()
        });
    } else {
        d.lessonPlans.push({
            id: `plano-aula-${Date.now()}`,
            teacherId: session.id,
            timetableId: timetable.id,
            classId: timetable.classId,
            subjectId: timetable.subjectId,
            date: lessonPlanSelectedDate,
            ...fields,
            createdAt: new Date().toISOString()
        });
    }

    save(d);
    page();

    showAlert('Plano de aula salvo com sucesso.', '#16a34a');
};