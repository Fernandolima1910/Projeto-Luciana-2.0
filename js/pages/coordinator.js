/**
 * TELAS DO PERFIL COORDENADOR
 * Rotas disponíveis: #inicio, #alunos, #indicadores, #solicitacoes
 */

// Professor selecionado para gerenciamento de atribuições.
let selectedTeacherId = null;

function coordPage(p, d) {
  // DETERMINA OS HORÁRIOS DAS DISCIPLINAS
  if (p === 'horarios') {

      const classes = d.classes || [];

      const selectedClass = classes.find(c =>
          String(c.id) === String(timetableSelectedClass)
      );

      const assignments = selectedClass
          ? (d.teacherAssignments || []).filter(a =>
              String(a.classId) === String(selectedClass.id)
            )
          : [];
      
      const timetableEntries = selectedClass
        ? (d.timetable || []).filter(entry =>
            String(entry.classId) === String(selectedClass.id)
          )
        : [];

      return head(
          'Grade de horários',
          'Organize os horários semanais das turmas.'
      ) + `

      <div class="card">
          <h3 class="section-title">Cadastro de horários</h3>

          <div class="field">
              <label for="timetableClass">Turma</label>

              <select
                  id="timetableClass"
                  required
                  onchange="selectTimetableClass(this.value)"
              >
                  <option value="">Selecione uma turma</option>

                  ${classes.map(classItem => `
                      <option
                          value="${classItem.id}"
                          ${String(classItem.id) === String(timetableSelectedClass) ? 'selected' : ''}
                      >
                          ${classItem.name}
                      </option>
                  `).join('')}
              </select>
          </div>

          <p class="muted">
              Selecione uma turma para organizar sua grade semanal.
          </p>
          ${selectedClass ? `
            <div class="divider"></div>

            <h3 class="section-title">Disciplinas e professores disponíveis</h3>

            <div class="table-wrap">
                <table>
                    <thead>
                        <tr>
                            <th>Disciplina</th>
                            <th>Professor</th>
                        </tr>
                    </thead>

                    <tbody>
                        ${assignments.map(assignment => {
                            const subject = d.subjects.find(s =>
                                String(s.id) === String(assignment.subjectId)
                            );

                            const teacher = d.teachers.find(t =>
                                String(t.id) === String(assignment.teacherId)
                            );

                            return `
                                <tr>
                                    <td>${subject ? subject.name : 'Disciplina não encontrada'}</td>
                                    <td>${teacher ? teacher.name : 'Professor não encontrado'}</td>
                                </tr>
                            `;
                        }).join('') || `
                            <tr>
                                <td colspan="2">Nenhuma disciplina atribuída a esta turma.</td>
                            </tr>
                        `}
                    </tbody>
                </table>
                        </div>

            <div class="divider"></div>

            <h3 class="section-title">Adicionar horário</h3>

            ${assignments.length ? `
                <form id="timetableForm">

                    <div class="form-grid">

                        <div class="field">
                            <label for="timetableWeekday">Dia da semana</label>
                            <select id="timetableWeekday" name="weekday" required>
                                <option value="">Selecione o dia</option>
                                ${weekdays.map(day => `
                                    <option value="${day}">${day}</option>
                                `).join('')}
                            </select>
                        </div>

                        <div class="field">
                            <label for="timetableAssignment">Disciplina e professor</label>
                            <select id="timetableAssignment" name="assignmentId" required>
                                <option value="">Selecione</option>
                                ${assignments.map(assignment => {
                                    const subject = d.subjects.find(s =>
                                        String(s.id) === String(assignment.subjectId)
                                    );

                                    const teacher = d.teachers.find(t =>
                                        String(t.id) === String(assignment.teacherId)
                                    );

                                    return `
                                        <option value="${assignment.id}">
                                            ${subject ? subject.name : 'Disciplina'} — ${teacher ? teacher.name : 'Professor'}
                                        </option>
                                    `;
                                }).join('')}
                            </select>
                        </div>

                        <div class="field">
                            <label for="timetableStart">Horário de início</label>
                            <input type="time" id="timetableStart" name="startTime" required>
                        </div>

                        <div class="field">
                            <label for="timetableEnd">Horário de término</label>
                            <input type="time" id="timetableEnd" name="endTime" required>
                        </div>

                    </div>

                    <button class="btn primary" type="submit">
                        Adicionar horário
                    </button>

                </form>
            ` : `
                <p class="muted">
                    Cadastre uma atribuição de disciplina e professor para esta turma antes de adicionar horários.
                </p>
            `}

            <div class="divider"></div>

              <h3 class="section-title">Horários cadastrados</h3>

              <div class="table-wrap">
                  <table>
                      <thead>
                          <tr>
                              <th>Dia</th>
                              <th>Horário</th>
                              <th>Disciplina</th>
                              <th>Professor</th>
                              <th>Ações</th>
                          </tr>
                      </thead>

                      <tbody>
                          ${timetableEntries
                              .sort((a, b) =>
                                  weekdays.indexOf(a.weekday) - weekdays.indexOf(b.weekday) ||
                                  a.startTime.localeCompare(b.startTime)
                              )
                              .map(entry => {
                                  const subject = d.subjects.find(s =>
                                      String(s.id) === String(entry.subjectId)
                                  );

                                  const teacher = d.teachers.find(t =>
                                      String(t.id) === String(entry.teacherId)
                                  );

                                  return `
                                      <tr>
                                          <td>${entry.weekday}</td>
                                          <td>${entry.startTime} às ${entry.endTime}</td>
                                          <td>${subject ? subject.name : 'Disciplina não encontrada'}</td>
                                          <td>${teacher ? teacher.name : 'Professor não encontrado'}</td>
                                          <td>
                                              <button
                                                  class="btn outline"
                                                  type="button"
                                                  onclick="editTimetableEntry('${entry.id}')"
                                              >
                                                  Editar
                                              </button>

                                              <button
                                                  class="btn danger"
                                                  type="button"
                                                  onclick="deleteTimetableEntry('${entry.id}')"
                                              >
                                                  Excluir
                                              </button>
                                          </td>
                                      </tr>
                                  `;
                              }).join('') || `
                                  <tr>
                                      <td colspan="5">Nenhum horário cadastrado para esta turma.</td>
                                  </tr>
                              `}
                      </tbody>
                  </table>
              </div>
          ` : ''}
        </div>

        `;
  }

  // TELA DE ATRIBUIÇÃO DE DISCIPLINAS E TURMAS
  if (p === 'atribuicoes') {
    const teacher = d.teachers.find(t =>
      String(t.id) === String(selectedTeacherId)
    );

    if (!teacher) {
      return head(
        'Professor não encontrado',
        'Não foi possível localizar o professor selecionado.'
      ) + `
        <div class="card">
          <a href="#professores" class="btn outline">
            Voltar aos professores
          </a>
        </div>
      `;
    }

    const assignments = d.teacherAssignments.filter(a =>
      String(a.teacherId) === String(teacher.id)
    );

    return head(
      'Atribuições do professor',
      'Defina as disciplinas e turmas que este professor poderá acessar.'
    ) + `

    <div class="card">
      <h3 class="section-title">${teacher.name}</h3>

      <form id="teacherAssignmentForm" class="toolbar">

        <select
          id="assignmentClass"
          required
          onchange="updateAssignmentSubjectOptions()"
          >
          <option value="">Selecione a turma</option>

          ${d.classes.map(classItem => {
            const course = d.courses.find(c =>
              String(c.id) === String(classItem.courseId)
            );

            return `
              <option value="${classItem.id}">${classItem.name} — ${course ? course.name : 'Curso não encontrado'}</option>
            `;
          }).join('')}

        </select>

       <select id="assignmentSubject" required>
          <option value="">Selecione primeiro uma turma</option>
       </select>

        <button type="submit" class="btn primary">
          Atribuir disciplina
        </button>

      </form>
    </div>

    <div class="card">
      <h3 class="section-title">Disciplinas e turmas atribuídas</h3>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Turma</th>
              <th>Disciplina</th>
              <th>Curso</th>
              <th>Ações</th>
            </tr>
          </thead>

          <tbody>
            ${assignments.map(assignment => {
              const classItem = d.classes.find(c =>
                String(c.id) === String(assignment.classId)
              );

              const subject = d.subjects.find(s =>
                String(s.id) === String(assignment.subjectId)
              );

              const course = d.courses.find(c =>
                String(c.id) === String(assignment.courseId)
              );

              return `
                <tr>
                  <td>${classItem ? classItem.name : 'Turma não encontrada'}</td>
                  <td>${subject ? subject.name : 'Disciplina não encontrada'}</td>
                  <td>${course ? course.name : 'Curso não encontrado'}</td>
                  <td>
                      <button
                          type="button"
                          class="btn danger btn-small"
                          onclick="deleteTeacherAssignment('${assignment.id}')">
                          Excluir
                      </button>
                  </td>
                </tr>
              `;
            }).join('') || `
              <tr>
                <td colspan="4">Nenhuma atribuição realizada.</td>
              </tr>
            `}
          </tbody>
        </table>
      </div>

      <a href="#professores" class="btn outline">
        Voltar aos professores
      </a>
    </div>

    `;
  }

  // GERENCIAMENTO DE PROFESSORES
  if (p === 'professores') {
    return head(
      'Gerenciamento de professores',
      'Cadastre professores e atribua turmas e disciplinas.'
    ) + `

    <div class="card">
      <h3 class="section-title">Cadastrar professor</h3>

      <form id="teacherForm" class="toolbar">

        <input
          type="text"
          id="teacherName"
          placeholder="Nome completo"
          required
        >

        <input
          type="email"
          id="teacherEmail"
          placeholder="E-mail"
        >

        <input
          type="text"
          id="teacherUsername"
          placeholder="Nome de usuário"
          required
        >

        <input
          type="password"
          id="teacherPassword"
          placeholder="Senha de acesso"
          required
        >

        <button type="submit" class="btn primary">
          Cadastrar professor
        </button>

      </form>
    </div>

    <div class="card">
      <h3 class="section-title">Professores cadastrados</h3>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Nome</th>
              <th>Usuário</th>
              <th>E-mail</th>
              <th>Disciplinas atribuídas</th>
              <th>Ações</th>
            </tr>
          </thead>

          <tbody>
            ${d.teachers.map(teacher => {
              const assignments = d.teacherAssignments.filter(a =>
                String(a.teacherId) === String(teacher.id)
              );

              return `
                <tr>
                  <td>${teacher.name}</td>
                  <td>${teacher.username}</td>
                  <td>${teacher.email || '—'}</td>
                  <td>${assignments.length}</td>
                  <td>
                    <div class="actions">
                      <button
                          type="button"
                          class="btn outline btn-small"
                          onclick="openTeacherAssignments('${teacher.id}')">
                          Atribuir disciplinas
                      </button>
                      <button
                          type="button"
                          class="btn outline btn-small"
                          onclick="editTeacher('${teacher.id}')">
                          Editar
                      </button>
                      <button
                          type="button"
                          class="btn danger btn-small"
                          onclick="deleteTeacher('${teacher.id}')">
                          Excluir
                      </button>
                    </div>
                  </td>
                </tr>
              `;
            }).join('') || `
              <tr>
                <td colspan="5">Nenhum professor cadastrado.</td>
              </tr>
            `}
          </tbody>
        </table>
      </div>
      <div class="modal-overlay" id="editTeacherModal" style="display:none;">
          <div class="modal-card">

              <div class="modal-header">
                  <h3>Editar professor</h3>

                  <button
                      type="button"
                      class="modal-close"
                      onclick="closeEditTeacher()">
                      ×
                  </button>
              </div>

              <input type="hidden" id="editTeacherId">

              <div class="field">
                  <label for="editTeacherName">Nome completo</label>
                  <input type="text" id="editTeacherName" required>
              </div>

              <div class="field">
                  <label for="editTeacherEmail">E-mail</label>
                  <input type="email" id="editTeacherEmail">
              </div>

              <div class="field">
                  <label for="editTeacherUsername">Nome de usuário</label>
                  <input type="text" id="editTeacherUsername" required>
              </div>

              <div class="field">
                  <label for="editTeacherPassword">Nova senha</label>
                  <input
                      type="password"
                      id="editTeacherPassword"
                      placeholder="Deixe vazio para manter a senha atual">
              </div>

              <div class="modal-actions">
                  <button
                      type="button"
                      class="btn outline"
                      onclick="closeEditTeacher()">
                      Cancelar
                  </button>

                  <button
                      type="button"
                      class="btn primary"
                      onclick="saveTeacherEdit()">
                      Salvar alterações
                  </button>
              </div>

          </div>
      </div>
    </div>

    `;
  }

  // GERENCIAMENTO DE CURSOS, DISCIPLINAS E TURMAS
  if (p === 'cursos') {

    return head(
      'Gerenciamento acadêmico',
      'Cadastre cursos, disciplinas e organize as turmas.'
    ) + `

    <!-- CADASTRO DE CURSOS -->
    <div class="card">

      <h3 class="section-title">Cadastro de cursos</h3>
      <p class="muted">Cadastre os cursos oferecidos pela instituição.</p>

      <form id="courseForm" class="toolbar">

        <input
          type="text"
          id="newCourseName"
          placeholder="Nome do curso"
          required
        >

        <button type="submit" class="btn primary">
          Cadastrar curso
        </button>

      </form>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Curso</th>
              <th>Disciplinas</th>
              <th>Turmas</th>
              <th>Ações</th>
            </tr>
          </thead>

          <tbody>
            ${d.courses.map(course => `
              <tr>
                <td>${course.name}</td>

                <td>
                  ${d.subjects.filter(s =>
                    String(s.courseId) === String(course.id)
                  ).length}
                </td>

                <td>
                  ${d.classes.filter(c =>
                    String(c.courseId) === String(course.id)
                  ).length}
                </td>

                <td>
                  <div class="actions">
                    <button
                      type="button"
                      class="btn outline btn-small"
                      onclick="editCourse('${course.id}')">
                      Editar
                    </button>

                    <button
                      type="button"
                      class="btn danger btn-small"
                      onclick="deleteCourse('${course.id}')">
                      Excluir
                    </button>
                  </div>
                </td>
              </tr>
            `).join('') || `
              <tr>
                <td colspan="4">Nenhum curso cadastrado.</td>
              </tr>
            `}
          </tbody>
        </table>
      </div>

    </div>

    <!-- CADASTRO DE DISCIPLINAS -->
    <div class="card">

      <h3 class="section-title">Cadastro de disciplinas</h3>

      <p class="muted">
        Selecione um curso e cadastre as disciplinas que fazem parte dele.
      </p>

      <form id="subjectForm" class="toolbar">

        <select id="subjectCourse" required>
          <option value="">Selecione o curso</option>

          ${d.courses.map(course => `
            <option value="${course.id}">
              ${course.name}
            </option>
          `).join('')}

        </select>

        <input
          type="text"
          id="newSubjectName"
          placeholder="Nome da disciplina"
          required
        >

        <button type="submit" class="btn primary">
          Cadastrar disciplina
        </button>

      </form>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Disciplina</th>
              <th>Curso</th>
              <th>Ações</th>
            </tr>
          </thead>

          <tbody>
            ${d.subjects.map(subject => {
              const course = d.courses.find(c =>
                String(c.id) === String(subject.courseId)
              );

              return `
                <tr>
                  <td>${subject.name}</td>
                  <td>${course ? course.name : 'Curso não encontrado'}</td>

                  <td>
                    <div class="actions">
                      <button
                        type="button"
                        class="btn outline btn-small"
                        onclick="editSubject('${subject.id}')">
                        Editar
                      </button>

                      <button
                        type="button"
                        class="btn danger btn-small"
                        onclick="deleteSubject('${subject.id}')">
                        Excluir
                      </button>
                    </div>
                  </td>
                </tr>
              `;
            }).join('') || `
              <tr>
                <td colspan="3">Nenhuma disciplina cadastrada.</td>
              </tr>
            `}
          </tbody>
        </table>
      </div>

    </div>

    <!-- CADASTRO DE TURMAS -->
    <div class="card">

      <h3 class="section-title">Cadastro de turmas</h3>

      <p class="muted">
        Crie turmas e vincule cada uma ao seu respectivo curso.
      </p>

      <form id="classForm" class="toolbar">

        <select id="classCourse" required>
          <option value="">Selecione o curso</option>

          ${d.courses.map(course => `
            <option value="${course.id}">
              ${course.name}
            </option>
          `).join('')}

        </select>

        <input
          type="text"
          id="newClassName"
          placeholder="Identificação da turma (Ex.: DWM-N2)"
          required
        >

        <button type="submit" class="btn primary">
          Cadastrar turma
        </button>

      </form>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Turma</th>
              <th>Curso</th>
              <th>Alunos</th>
              <th>Disciplinas</th>
              <th>Ações</th>
            </tr>
          </thead>

          <tbody>
            ${d.classes.map(classItem => {
              const course = d.courses.find(c =>
                String(c.id) === String(classItem.courseId)
              );

              const subjects = d.subjects.filter(s =>
                String(s.courseId) === String(classItem.courseId)
              );

              const students = d.students.filter(s =>
                String(s.class) === String(classItem.name)
              );

              return `
                <tr>
                  <td>${classItem.name}</td>
                  <td>${course ? course.name : 'Curso não encontrado'}</td>
                  <td>${students.length}</td>
                  <td>${subjects.length}</td>

                  <td>
                    <div class="actions">
                      <button
                        type="button"
                        class="btn outline btn-small"
                        onclick="editClass('${classItem.id}')">
                        Editar
                      </button>

                      <button
                        type="button"
                        class="btn danger btn-small"
                        onclick="deleteClass('${classItem.id}')">
                        Excluir
                      </button>
                    </div>
                  </td>
                </tr>
              `;
            }).join('') || `
              <tr>
                <td colspan="5">Nenhuma turma cadastrada.</td>
              </tr>
            `}
          </tbody>
        </table>
      </div>

    </div>
    <!-- MODAL ÚNICO DE EDIÇÃO E EXCLUSÃO (CURSOS, DISCIPLINAS E TURMAS) -->
        <div class="modal-overlay" id="academicModal" style="display:none;">
          <div class="modal-card">
            <div class="modal-header">
              <h3 id="academicModalTitle">Ação</h3>
              <button type="button" class="modal-close" onclick="closeAcademicModal()">×</button>
            </div>

            <p id="academicModalMessage" style="display:none;"></p>

            <div class="field" id="academicModalInputWrap" style="display:none;">
              <label id="academicModalInputLabel" for="academicModalInput"></label>
              <input type="text" id="academicModalInput">
            </div>

            <div class="field" id="academicModalSelectWrap" style="display:none;">
              <label id="academicModalSelectLabel" for="academicModalSelect"></label>
              <select id="academicModalSelect"></select>
            </div>

            <div class="modal-actions">
              <button type="button" class="btn outline" onclick="closeAcademicModal()">Cancelar</button>
              <button type="button" id="academicModalConfirmBtn" class="btn primary" onclick="confirmAcademicModal()">Confirmar</button>
            </div>
          </div>
        </div>
    `;
  }

  // GERENCIAMENTO DE ALUNOS
  if (p === 'alunos') {
    return head('Cadastro centralizado de alunos', 'Consulte e cadastre estudantes no sistema.') + `
    <div class="card">
      <form id="studentForm" class="toolbar">
        <input id="newName" type="text" placeholder="Nome completo do aluno" required>
        <input id="newId" type="text" inputmode="numeric" pattern="[0-9]+" placeholder="Matrícula" required>
        <select id="newCourse" required
                onchange="updateStudentClassOptions('newCourse', 'newClass')">
          <option value="">Selecione o curso</option>
          ${d.courses.map(course => `
            <option value="${course.name}">
              ${course.name}
            </option>
          `).join('')}
        </select>
        <select id="newClass" required>
          <option value="">Selecione primeiro um curso</option>
        </select>
        <input id="newEmail" type="email" placeholder="E-mail">
        <input id="newPhone" type="tel" placeholder="Contato / Telefone">
        <input id="newAddress" type="text" placeholder="Endereço">
        <button class="btn primary" type="submit">
            Adicionar aluno
        </button>
      </form>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Matrícula</th>
              <th>Nome</th>
              <th>Curso</th>
              <th>E-mail</th>
              <th>Contato</th>
              <th>Endereço</th>
              <th>Frequência</th>
              <th>Média</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            ${d.students.map(s => `
              <tr>
                <td>${s.id}</td>
                <td>${s.name}</td>
                <td>${s.course}</td>
                <td>${s.email || '—'}</td>
                <td>${s.phone || '—'}</td>
                <td>${s.address || '—'}</td>
                <td>${attendance(s)}%</td>
                <td>${average(s)}</td>
                <td>
                    <div class="actions">
                        <button type="button" class="btn outline btn-small" onclick="openEditStudent('${s.id}')"> Editar</button>
                        <button type="button" class="btn danger btn-small" onclick="openDeleteStudent('${s.id}')"> Excluir</button>
                    </div>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
      <div class="modal-overlay" id="editStudentModal" style="display:none;">
          <div class="modal-card">

              <div class="modal-header">
                  <h3>Editar aluno</h3>
                  <button type="button" class="modal-close" onclick="closeEditStudent()"> ×</button>
              </div>

              <input type="hidden" id="editStudentId">

              <div class="field">
                  <label for="editStudentName">Nome completo</label>
                  <input type="text" id="editStudentName" required>
              </div>

              <div class="field">
                  <label for="editStudentCourse">Curso</label>
                  <select id="editStudentCourse" required onchange="updateStudentClassOptions('editStudentCourse', 'editStudentClass')">
                      <option value="">Selecione o curso</option>

                      ${d.courses.map(course => `
                          <option value="${course.name}">
                              ${course.name}
                          </option>
                      `).join('')}
                  </select>
                  <select id="editStudentClass" required>
                      <option value="">Selecione primeiro um curso</option>
                  </select>
              </div>

              <div class="field">
                  <label for="editStudentEmail">E-mail</label>
                  <input type="email" id="editStudentEmail">
              </div>

              <div class="field">
                  <label for="editStudentPhone">Contato</label>
                  <input type="tel" id="editStudentPhone">
              </div>

              <div class="field">
                  <label for="editStudentAddress">Endereço</label>
                  <input type="text" id="editStudentAddress">
              </div>

              <div class="modal-actions">
                  <button type="button" class="btn outline" onclick="closeEditStudent()"> Cancelar</button>
                  <button type="button" class="btn primary" onclick="saveStudentEdit()"> Salvar alterações</button>
              </div>

          </div>
      </div>
      <div class="modal-overlay" id="deleteStudentModal" style="display:none;">
          <div class="modal-card">

              <div class="modal-header">
                  <h3>Excluir aluno</h3>
                  <button
                      type="button"
                      class="modal-close"
                      onclick="closeDeleteStudent()">
                      ×
                  </button>
              </div>

              <p>
                  Tem certeza de que deseja excluir este aluno?
              </p>

              <p class="muted" id="deleteStudentName"></p>

              <input type="hidden" id="deleteStudentId">

              <div class="modal-actions">
                  <button
                      type="button"
                      class="btn outline"
                      onclick="closeDeleteStudent()">
                      Cancelar
                  </button>

                  <button
                      type="button"
                      class="btn danger"
                      onclick="confirmDeleteStudent()">
                      Confirmar exclusão
                  </button>
              </div>

          </div>
      </div>
    </div>`;
  }

  // GERENCIAMENTO DAS SOLICITAÇÕES
  if (p === 'solicitacoes') {
    return head('Solicitações de documentos', 'Acompanhe os pedidos enviados pelos alunos.') + `
  <div class="list">
    ${[...(d.requests || [])].sort((a, b) => {
      const statusA = (a.status || 'Pendente').toLowerCase();
      const statusB = (b.status || 'Pendente').toLowerCase();

      const pendenteA = statusA === 'pendente';
      const pendenteB = statusB === 'pendente';

      return Number(pendenteB) - Number(pendenteA);
    }).map((r, i) => `
      <div class="list-item">
        <div>
          <b>${r.type}</b>
          <p>${r.studentId} • ${r.date}</p>
        </div>
        <div class="actions">
          <span class="badge warn">${r.status || 'Pendente'}</span>
          ${r.status !== 'Concluída'
            ? `<button class="btn success" onclick="finishRequest('${r.id}')">Concluir</button>`
            : '<span class="badge good">Finalizada</span>'
          }
        </div>
      </div>
    `).join('') || '<div class="card empty">Nenhuma solicitação recebida.</div>'}
  </div>
`;
  }

  // GERENCIAMENTO DOS INDICADORES ACADEMICOS
  if (p === 'indicadores') {
      const courses = getAcademicCourses(d);

      const selectedCourse = coordSelectedCourse;
      const selectedClass = coordSelectedClass;
      const selectedSubject = coordSelectedSubject;

      const classes = getAcademicClasses(d, selectedCourse);
      const subjects = getAcademicSubjects(d, selectedCourse);

      const students = getAcademicStudents(
          d,
          selectedCourse,
          selectedClass
      );

      const selectedStudents = students.filter(student => {
          if (!selectedSubject) return true;

          return assessmentList(student.class, selectedSubject).length > 0;
      });

      const averageStudents = selectedStudents.filter(student => {
          return !selectedSubject ||
              assessmentList(student.class, selectedSubject).length > 0;
      });

      const averageValue = averageStudents.length
          ? (
              averageStudents.reduce((total, student) => {
                  return total + Number(
                      selectedSubject
                          ? averageBySubject(student, selectedSubject)
                          : average(student)
                  );
              }, 0) / averageStudents.length
          ).toFixed(1)
          : '0.0';

      const frequencyAlerts = selectedSubject
          ? selectedStudents.filter(student =>
              attendanceBySubject(
                  student,
                  subjects.find(subject =>
                      String(subject.id) === String(selectedSubject)
                  )?.name || ''
              ) < 80
          ).length
          : selectedStudents.filter(student => attendance(student) < 80).length;

      return head(
          'Indicadores acadêmicos',
          'Visão geral para acompanhamento da coordenação.'
      ) + `

      <div class="card">
        <h3 class="section-title">Filtros acadêmicos</h3>

        <div class="grid">
          <div class="field">
            <label for="coordinatorCourse">Curso</label>
            <select id="coordinatorCourse"
                    onchange="selectCoordinatorCourse(this.value)">
              <option value="">Todos os cursos</option>
              ${courses.map(course => `
                <option value="${course.id}"
                  ${String(course.id) === String(selectedCourse) ? 'selected' : ''}>
                  ${course.name}
                </option>
              `).join('')}
            </select>
          </div>

          <div class="field">
            <label for="coordinatorClass">Turma</label>
            <select id="coordinatorClass"
                    onchange="selectCoordinatorClass(this.value)">
              <option value="">Todas as turmas</option>
              ${classes.map(classItem => `
                <option value="${classItem.name}"
                  ${classItem.name === selectedClass ? 'selected' : ''}>
                  ${classItem.name}
                </option>
              `).join('')}
            </select>
          </div>

          <div class="field">
            <label for="coordinatorSubject">Disciplina</label>
            <select id="coordinatorSubject"
                    onchange="selectCoordinatorSubject(this.value)">
              <option value="">Todas as disciplinas</option>
              ${subjects.map(subject => `
                <option value="${subject.id}"
                  ${String(subject.id) === String(selectedSubject) ? 'selected' : ''}>
                  ${subject.name}
                </option>
              `).join('')}
            </select>
          </div>
        </div>
      </div>

      <div class="grid">
        ${kpi('Alunos encontrados', selectedStudents.length, 'Conforme os filtros')}
        ${kpi('Média acadêmica', averageValue, 'Média dos alunos selecionados')}
        ${kpi('Alertas de frequência', frequencyAlerts, 'Abaixo de 80%')}
      </div>

      <div class="card">
        <div class="toolbar" style="align-items:end;justify-content:space-between">
          <div>
            <h3 class="section-title">Acompanhamento por aluno</h3>
            <p class="muted">Pesquise um estudante pela matrícula.</p>
          </div>

          <div class="field search-field">
            <label for="coordinatorEnrollmentSearch">Filtrar por matrícula</label>
            <input id="coordinatorEnrollmentSearch"
                  inputmode="numeric"
                  type="search"
                  placeholder="Digite a matrícula..."
                  oninput="filterCoordinatorStudents(this.value)">
          </div>
        </div>

        <div id="coordinatorStudentList">
          ${selectedStudents.map(student => {
              const studentAverage = selectedSubject
                  ? averageBySubject(student, selectedSubject)
                  : average(student);

              const studentAttendance = selectedSubject
                  ? attendanceBySubject(
                      student,
                      subjects.find(subject =>
                          String(subject.id) === String(selectedSubject)
                      )?.name || ''
                  )
                  : attendance(student);

              return `
                <div class="list-item coordinator-student-row"
                    data-enrollment="${student.id}">
                  <div>
                    <b>${student.name}</b>
                    <p>
                      Matrícula ${student.id} •
                      Turma ${student.class} •
                      Média ${studentAverage} •
                      ${studentAttendance}% de frequência
                    </p>
                  </div>

                  <span class="badge ${studentAttendance < 80 ? 'bad' : 'good'}">
                    ${studentAttendance}% presença
                  </span>
                </div>
              `;
          }).join('')}
        </div>

        <p id="coordinatorNoMatch"
          class="muted"
          style="display:${selectedStudents.length ? 'none' : ''}">
          Nenhum aluno encontrado com os filtros selecionados.
        </p>
      </div>`;
  }
  

if (p === 'comunicados') return `
  <div class="card">

    <h2 class="section-title">Comunicados</h2>
    <p class="section-subtitle">
      Publique avisos para alunos e professores.
    </p>

    <div class="form-group">
      <label>Título do comunicado</label>
      <input
        type="text"
        id="announcementTitle"
        placeholder="Digite o título"
      >
    </div>

    <div class="form-group">
      <label>Destinatários</label>
      <select id="announcementAudience">
        <option value="todos">Todos</option>
        <option value="alunos">Alunos</option>
        <option value="professores">Professores</option>
      </select>
    </div>

    <div class="form-group">
      <label>Mensagem</label>
      <textarea
        id="announcementMessage"
        placeholder="Escreva seu comunicado..."
        rows="4"
      ></textarea>
    </div>

    <button class="btn btn-primary" onclick="publishAnnouncement()">
      Publicar comunicado
    </button>

  </div>

  <div class="card announcement-list-card">
    <div id="announcementList">
      ${renderAnnouncements(d)}
    </div>
  </div>

  <!-- MODAL DE EXCLUSÃO -->
  <div id="deleteAnnouncementModal" class="announcement-modal">
    <div class="announcement-modal-card">

      <div class="announcement-modal-icon">🗑</div>

      <h3>Excluir comunicado?</h3>

      <p>
        Tem certeza de que deseja excluir este comunicado?
        Essa ação não poderá ser desfeita.
      </p>

      <div class="announcement-modal-actions">

        <button
          type="button"
          class="announcement-cancel"
          onclick="closeDeleteAnnouncement()"
        >
          Cancelar
        </button>

        <button
          type="button"
          class="announcement-confirm"
          onclick="confirmDeleteAnnouncement()"
        >
          Excluir comunicado
        </button>

      </div>
    </div>
  </div>
`;


  // Tela padrão: #inicio
  return head('Painel da coordenação', 'Acompanhe cadastros, rendimento e solicitações.') + `
  <div class="grid">
    ${kpi('Alunos', d.students.length, 'Cadastros ativos')}
    ${kpi('Solicitações', d.requests.length, 'Documentos solicitados')}
    ${kpi('Alertas', d.students.filter(s => attendance(s) < 80).length, 'Frequência abaixo de 80%')}
  </div>
  <div class="actions">
    <a class="btn primary" href="#alunos">Gerenciar alunos</a>
    <a class="btn outline" href="#professores">Gerenciar professores</a>
    <a class="btn outline" href="#comunicados">Criar Comunicado</a>
    <a class="btn outline" href="#cursos">Cursos e turmas</a>
    <a class="btn outline" href="#horarios">Grade de horários</a>
    <a class="btn outline" href="#indicadores">Ver indicadores</a>
    <a class="btn outline" href="#solicitacoes">Ver solicitações</a>
  </div>`;
}

// Filtro em tempo real na tela de indicadores da coordenação
function filterCoordinatorStudents(value) {
  const q = String(value || '').trim().toLowerCase();
  let shown = 0;

  document.querySelectorAll('.coordinator-student-row').forEach(row => {
    const match = row.dataset.enrollment.toLowerCase().includes(q);
    row.style.display = match ? '' : 'none';
    if (match) shown++;
  });

  const empty = document.getElementById('coordinatorNoMatch');
  if (empty) empty.style.display = shown ? 'none' : '';

}

// Atualiza o curso selecionado nos indicadores da coordenação.
function selectCoordinatorCourse(value) {
    coordSelectedCourse = value;
    coordSelectedClass = '';
    coordSelectedSubject = '';
    page();
}

// Atualiza a turma selecionada nos indicadores da coordenação.
function selectCoordinatorClass(value) {
    coordSelectedClass = value;
    coordSelectedSubject = '';
    page();
}

// Atualiza a disciplina selecionada nos indicadores da coordenação.
function selectCoordinatorSubject(value) {
    coordSelectedSubject = value;
    page();
}

// Atualiza a turma selecionada na grade de horários.
function selectTimetableClass(value) {
    timetableSelectedClass = value;
    page();
}