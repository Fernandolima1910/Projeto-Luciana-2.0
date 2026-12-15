/**
 * TELAS DO PERFIL PROFESSOR
 * Rotas disponíveis: #inicio, #turmas, #notas, #frequencia
 */

function teacherPage(p, d) {
  // PLANO DE AULA DO PROFESSOR
  if (p === 'plano-aula') {

      const session = JSON.parse(
          sessionStorage.getItem('eduUser') || 'null'
      );

      const timetableEntries = (d.timetable || []).filter(entry =>
          String(entry.teacherId) === String(session?.id)
      );

      const selectedEntry = timetableEntries.find(entry =>
          String(entry.id) === String(lessonPlanSelectedTimetable)
      );

      // Busca o plano já salvo para a data e aula selecionadas.
      const existingPlan = selectedEntry && lessonPlanSelectedDate
          ? (d.lessonPlans || []).find(item =>
              String(item.teacherId) === String(session?.id) &&
              String(item.timetableId) === String(selectedEntry.id) &&
              item.date === lessonPlanSelectedDate
          )
          : null;

      const classItem = selectedEntry
          ? d.classes.find(c => String(c.id) === String(selectedEntry.classId))
          : null;

      const subject = selectedEntry
          ? d.subjects.find(s => String(s.id) === String(selectedEntry.subjectId))
          : null;

      return head(
          'Plano de aula',
          'Prepare e organize o conteúdo de cada encontro.'
      ) + `

      <div class="card">

          <h3 class="section-title">Selecionar aula</h3>

          <div class="form-grid">

              <div class="field">
                  <label for="lessonPlanDate">Data da aula</label>
                  <input
                      type="date"
                      id="lessonPlanDate"
                      value="${lessonPlanSelectedDate}"
                      onchange="selectLessonPlanDate(this.value)"
                      required
                  >
              </div>

              <div class="field">
                  <label for="lessonPlanTimetable">Aula da grade semanal</label>

                  <select
                      id="lessonPlanTimetable"
                      onchange="selectLessonPlanTimetable(this.value)"
                      required
                  >
                      <option value="">Selecione uma aula</option>

                      ${timetableEntries.map(entry => {
                          const classItem = d.classes.find(c =>
                              String(c.id) === String(entry.classId)
                          );

                          const subject = d.subjects.find(s =>
                              String(s.id) === String(entry.subjectId)
                          );

                          return `
                              <option
                                  value="${entry.id}"
                                  ${String(entry.id) === String(lessonPlanSelectedTimetable) ? 'selected' : ''}
                              >
                                  ${entry.weekday} — ${entry.startTime} às ${entry.endTime}
                                  | ${classItem?.name || 'Turma'}
                                  | ${subject?.name || 'Disciplina'}
                              </option>
                          `;
                      }).join('')}
                  </select>
              </div>

          </div>

          ${selectedEntry ? `
              <div class="divider"></div>

              <p><strong>Turma:</strong> ${classItem?.name || 'Não encontrada'}</p>
              <p><strong>Disciplina:</strong> ${subject?.name || 'Não encontrada'}</p>
              <p><strong>Horário:</strong> ${selectedEntry.startTime} às ${selectedEntry.endTime}</p>

              <div class="divider"></div>

              <h3 class="section-title">Conteúdo do plano de aula</h3>

              <div class="field">
                  <label for="lessonPlanTopic">Tema da aula</label>
                  <input
                      type="text"
                      id="lessonPlanTopic"
                      value="${existingPlan?.topic || ''}"
                      placeholder="Tema principal da aula"
                  >
              </div>

              <div class="field">
                  <label for="lessonPlanObjectives">Objetivos</label>
                  <textarea id="lessonPlanObjectives">${existingPlan?.objectives || ''}</textarea>
              </div>

              <div class="field">
                  <label for="lessonPlanContent">Conteúdo programático</label>
                  <textarea id="lessonPlanContent">${existingPlan?.content || ''}</textarea>
              </div>

              <div class="field">
                  <label for="lessonPlanMethodology">Metodologia</label>
                  <textarea id="lessonPlanMethodology">${existingPlan?.methodology || ''}</textarea>
              </div>

              <div class="field">
                  <label for="lessonPlanResources">Recursos didáticos</label>
                  <textarea id="lessonPlanResources">${existingPlan?.resources || ''}</textarea>
              </div>

              <div class="field">
                  <label for="lessonPlanHomework">Atividades para casa</label>
                  <textarea id="lessonPlanHomework">${existingPlan?.homework || ''}</textarea>
              </div>

              <button
                  type="button"
                  class="btn primary"
                  onclick="saveLessonPlan()"
              >
                  Salvar plano de aula
              </button>

          ` : `
              <p class="muted">
                  Selecione uma aula da sua grade semanal para preencher o plano.
              </p>
          `}

          ${timetableEntries.length ? '' : `
              <p class="muted">
                  Você ainda não possui horários cadastrados na grade semanal.
                  Solicite à coordenação a organização da sua grade.
              </p>
          `}

      </div>
      `;
  }

  // GERENCIAMENTO DE PLANO DE CURSO
  if (p === 'plano-curso') {

      const session = JSON.parse(
          sessionStorage.getItem('eduUser') || 'null'
      );

      const assignments = (d.teacherAssignments || []).filter(a =>
          String(a.teacherId) === String(session?.id)
      );

      const assignedClassIds = new Set(
          assignments.map(a => String(a.classId))
      );

      const courses = getAcademicCourses(d).filter(course =>
          (d.classes || []).some(classItem =>
              String(classItem.courseId) === String(course.id) &&
              assignedClassIds.has(String(classItem.id))
          )
      );

      const selectedCourse = courses.some(c =>
          String(c.id) === String(coursePlanSelectedCourse)
      ) ? coursePlanSelectedCourse : '';

      const classes = getAcademicClasses(d, selectedCourse).filter(c =>
          assignedClassIds.has(String(c.id))
      );

      const selectedClass = classes.some(c =>
          String(c.id) === String(coursePlanSelectedClass)
      ) ? coursePlanSelectedClass : '';

      const subjects = getAcademicSubjects(d, selectedCourse).filter(subject =>
          assignments.some(a =>
              String(a.subjectId) === String(subject.id) &&
              String(a.classId) === String(selectedClass)
          )
      );

      const selectedSubject = subjects.some(s =>
          String(s.id) === String(coursePlanSelectedSubject)
      ) ? coursePlanSelectedSubject : '';

      const plan = (d.coursePlans || []).find(item =>
          String(item.teacherId) === String(session?.id) &&
          String(item.classId) === String(selectedClass) &&
          String(item.subjectId) === String(selectedSubject)
      );

      return head(
          'Plano de curso',
          'Elabore e organize o planejamento da disciplina.'
      ) + `

      <div class="card">

          <div class="field">
              <label>Curso</label>
              <select id="coursePlanCourse"
                  onchange="selectCoursePlanCourse(this.value)">
                  <option value="">Selecione um curso</option>
                  ${courses.map(c => `
                      <option value="${c.id}" ${selectedCourse === c.id ? 'selected' : ''}>
                          ${c.name}
                      </option>
                  `).join('')}
              </select>
          </div>

          <div class="field">
              <label>Turma</label>
              <select id="coursePlanClass"
                  onchange="selectCoursePlanClass(this.value)"
                  ${!selectedCourse ? 'disabled' : ''}>
                  <option value="">Selecione uma turma</option>
                  ${classes.map(c => `
                      <option value="${c.id}" ${selectedClass === c.id ? 'selected' : ''}>
                          ${c.name}
                      </option>
                  `).join('')}
              </select>
          </div>

          <div class="field">
              <label>Disciplina</label>
              <select id="coursePlanSubject"
                  onchange="selectCoursePlanSubject(this.value)"
                  ${!selectedClass ? 'disabled' : ''}>
                  <option value="">Selecione uma disciplina</option>
                  ${subjects.map(s => `
                      <option value="${s.id}" ${selectedSubject === s.id ? 'selected' : ''}>
                          ${s.name}
                      </option>
                  `).join('')}
              </select>
          </div>

          ${selectedSubject ? `

              <h3 class="section-title">
                  ${plan ? 'Editar plano de curso' : 'Novo plano de curso'}
              </h3>

              <div class="field">
                  <label>Ementa</label>
                  <textarea id="coursePlanEmenta" rows="4">${plan?.ementa || ''}</textarea>
              </div>

              <div class="field">
                  <label>Objetivos</label>
                  <textarea id="coursePlanObjectives" rows="4">${plan?.objectives || ''}</textarea>
              </div>

              <div class="field">
                  <label>Competências e habilidades</label>
                  <textarea id="coursePlanSkills" rows="4">${plan?.skills || ''}</textarea>
              </div>

              <div class="field">
                  <label>Conteúdo programático</label>
                  <textarea id="coursePlanContent" rows="5">${plan?.content || ''}</textarea>
              </div>

              <div class="field">
                  <label>Metodologia</label>
                  <textarea id="coursePlanMethodology" rows="4">${plan?.methodology || ''}</textarea>
              </div>

              <div class="field">
                  <label>Recursos didáticos</label>
                  <textarea id="coursePlanResources" rows="3">${plan?.resources || ''}</textarea>
              </div>

              <div class="field">
                  <label>Critérios e instrumentos de avaliação</label>
                  <textarea id="coursePlanEvaluation" rows="4">${plan?.evaluation || ''}</textarea>
              </div>

              <div class="field">
                  <label>Bibliografia</label>
                  <textarea id="coursePlanBibliography" rows="4">${plan?.bibliography || ''}</textarea>
              </div>

              <button class="btn primary" onclick="saveCoursePlan()">
                  Salvar plano de curso
              </button>

          ` : `
              <p class="muted">
                  Selecione o curso, a turma e a disciplina para elaborar o plano.
              </p>
          `}

      </div>`;
  }
  
  if (p === 'notas') {

      const session = JSON.parse(
          sessionStorage.getItem('eduUser') || 'null'
      );

      // Recupera as atribuições do professor conectado.
      const teacherAssignments = session?.role === 'professor'
          ? (d.teacherAssignments || []).filter(a =>
              String(a.teacherId) === String(session.id)
          )
          : [];

      // IDs dos cursos em que o professor possui atribuições.
      const assignedClassIds = new Set(
          teacherAssignments.map(a => String(a.classId))
      );

      const assignedCourseIds = new Set(
          (d.classes || [])
              .filter(c => assignedClassIds.has(String(c.id)))
              .map(c => String(c.courseId))
      );

      const allCourses = getAcademicCourses(d);

      const courses = session?.role === 'professor'
          ? allCourses.filter(c =>
              assignedCourseIds.has(String(c.id))
          )
          : allCourses;

      // Mantém somente um curso ainda existente.
      const selectedCourse = courses.some(c =>
          String(c.id) === String(gradeSelectedCourse)
      ) ? gradeSelectedCourse : '';

      // Turmas pertencentes ao curso selecionado.
      const allClasses = getAcademicClasses(d, selectedCourse);

      const availableClasses = session?.role === 'professor'
          ? allClasses.filter(c =>
              assignedClassIds.has(String(c.id))
          )
          : allClasses;

      const classes = availableClasses.map(c => c.name);

      const selected = classes.includes(gradeSelectedClass)
          ? gradeSelectedClass
          : '';

      // Disciplinas pertencentes ao curso selecionado.
      const allSubjects = getAcademicSubjects(d, selectedCourse);

      const availableSubjects = session?.role === 'professor'
          ? allSubjects.filter(s =>
              teacherAssignments.some(a =>
                  String(a.subjectId) === String(s.id) &&
                  assignedClassIds.has(String(a.classId)) &&
                  String(
                      (d.classes || []).find(c =>
                          String(c.id) === String(a.classId)
                      )?.courseId
                  ) === String(selectedCourse)
              )
          )
          : allSubjects;

      const selectedSubject = availableSubjects.some(s =>
          String(s.id) === String(gradeSelectedSubject)
      ) ? gradeSelectedSubject : '';

      // Alunos da turma selecionada.
      const students = selected
          ? getAcademicStudents(d, selectedCourse, selected)
          : [];

      // Avaliações da disciplina selecionada.
      const assessments = selected && selectedSubject
          ? assessmentList(selected, selectedSubject)
          : [];

      // Avaliações antigas ainda sem disciplina.
      const unassignedAssessments = selected
          ? assessmentList(selected).filter(a => !a.subjectId)
          : [];

      return head(
          'Lançamento de notas',
          'Selecione o curso, a turma e a disciplina para gerenciar as avaliações e lançar as notas.'
      ) + `

      <div class="card">

        <div class="field">
          <label for="gradeCourse">Curso</label>
          <select id="gradeCourse" onchange="selectGradeCourse(this.value)">
            <option value="">Selecione um curso</option>
            ${courses.map(c => `
              <option value="${c.id}" ${selectedCourse === c.id ? 'selected' : ''}>
                ${c.name}
              </option>
            `).join('')}
          </select>
        </div>

        <div class="field">
          <label for="gradeClass">Turma</label>
          <select
            id="gradeClass"
            onchange="selectGradeClass(this.value)"
            ${!selectedCourse ? 'disabled' : ''}
          >
            <option value="">Selecione uma turma</option>
            ${classes.map(c => `
              <option value="${c}" ${selected === c ? 'selected' : ''}>
                ${c}
              </option>
            `).join('')}
          </select>
        </div>

        <div class="field">
          <label for="gradeSubject">Disciplina</label>
          <select
            id="gradeSubject"
            onchange="selectGradeSubject(this.value)"
            ${!selected ? 'disabled' : ''}
          >
            <option value="">Selecione uma disciplina</option>
            ${availableSubjects.map(s => `
              <option value="${s.id}" ${selectedSubject === s.id ? 'selected' : ''}>
                ${s.name}
              </option>
            `).join('')}
          </select>
        </div>

        ${!selectedCourse
          ? '<p class="muted">Selecione um curso para visualizar suas turmas.</p>'
          : !selected
            ? '<p class="muted">Selecione uma turma para continuar.</p>'
            : !selectedSubject
              ? '<p class="muted">Selecione uma disciplina para visualizar as avaliações.</p>'
              : `

          <div class="page-head">
            <div>
              <h3 class="section-title">
                Avaliações de ${availableSubjects.find(s => String(s.id) === String(selectedSubject))?.name || ''}
              </h3>
              <p class="muted">
                Turma ${selected}. Cada avaliação possui um peso próprio.
              </p>
            </div>

            <button class="btn primary" onclick="openAssessmentForm()">
              + Adicionar avaliação
            </button>
          </div>

          ${unassignedAssessments.length ? `
            <div class="card">
              <h3>Avaliações sem disciplina</h3>
              <p class="muted">
                Estas avaliações foram cadastradas antes da organização por disciplina.
                Edite cada uma para vinculá-la à disciplina correta.
              </p>

              ${unassignedAssessments.map(a => `
                <div class="actions">
                  <span>${a.name}</span>
                  <button
                    class="btn outline btn-small"
                    onclick="openAssessmentForm('${a.id}')"
                  >
                    Vincular disciplina
                  </button>
                </div>
              `).join('')}
            </div>
          ` : ''}

          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Avaliação</th>
                  <th>Peso</th>
                  <th>Ação</th>
                </tr>
              </thead>

              <tbody>
                ${assessments.map(a => `
                  <tr>
                    <td><b>${a.name}</b></td>
                    <td>${a.weight}</td>
                    <td>
                      <div class="actions">
                        <button
                          class="btn outline btn-small"
                          onclick="openAssessmentForm('${a.id}')"
                        >
                          Editar
                        </button>

                        <button
                          class="btn danger btn-small"
                          onclick="openDeleteAssessment('${a.id}')"
                        >
                          Excluir
                        </button>
                      </div>
                    </td>
                  </tr>
                `).join('')}

                ${assessments.length === 0 ? `
                  <tr>
                    <td colspan="3">
                      Nenhuma avaliação cadastrada nesta disciplina.
                    </td>
                  </tr>
                ` : ''}
              </tbody>
            </table>
          </div>

          <div class="table-wrap" id="sessao_notas">
            <table>
              <thead>
                <tr>
                  <th>Aluno</th>
                  ${assessments.map(a => `
                    <th>
                      ${a.name}<br>
                      <small>Peso ${a.weight}</small>
                    </th>
                  `).join('')}
                  <th>Média</th>
                </tr>
              </thead>

              <tbody>
                ${students.map(s => `
                  <tr>
                    <td>
                      ${s.name}<br>
                      <small>${s.id}</small>
                    </td>

                    ${assessments.map(a => `
                      <td>
                        <input
                          class="grade"
                          data-id="${s.id}"
                          data-assessment="${a.id}"
                          type="number"
                          min="0"
                          max="10"
                          step=".1"
                          value="${s.grades && s.grades[a.id] !== undefined ? s.grades[a.id] : ''}"
                          placeholder="—"
                          style="width:75px"
                        >
                      </td>
                    `).join('')}

                    <td><b>${averageBySubject(s, selectedSubject)}</b></td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>

          <button
            type="button"
            class="fab-btn"
            id="btnFlutuanteNotas"
            aria-label="Salvar notas"
            onclick="saveGrades()"
            ${assessments.length === 0 ? 'disabled' : ''}
          >
            💾
          </button>

        `}
      </div>

      <!-- FORMULÁRIO DE AVALIAÇÃO -->
      <div class="modal-overlay" id="assessmentForm" style="display:none;">
        <div class="modal-card">

          <div class="modal-header">
            <h3 id="assessmentFormTitle">Nova avaliação</h3>
            <button
              type="button"
              class="modal-close"
              onclick="closeAssessmentForm()"
            >
              ×
            </button>
          </div>

          <div class="field">
            <label for="assessmentSubject">Disciplina</label>
            <select id="assessmentSubject">
              <option value="">Selecione uma disciplina</option>
              ${availableSubjects.map(s => `
                <option value="${s.id}" ${selectedSubject === s.id ? 'selected' : ''}>
                  ${s.name}
                </option>
              `).join('')}
            </select>
          </div>

          <div class="field">
            <label for="assessmentName">Nome da avaliação</label>
            <input
              type="text"
              id="assessmentName"
              placeholder="Ex: Prova 1"
            >
          </div>

          <div class="field">
            <label for="assessmentWeight">Peso da avaliação</label>
            <input
              type="number"
              id="assessmentWeight"
              min="0.1"
              step="0.1"
              placeholder="Ex: 2"
            >
          </div>

          <input type="hidden" id="assessmentId">

          <div class="modal-actions">
            <button class="btn outline" onclick="closeAssessmentForm()">
              Cancelar
            </button>

            <button class="btn primary" onclick="saveAssessmentForm()">
              Salvar avaliação
            </button>
          </div>

        </div>
      </div>

      <!-- MODAL DE EXCLUSÃO -->
      <div class="modal-overlay" id="deleteAssessmentModal" style="display:none;">
        <div class="modal-card">

          <div class="modal-header">
            <h3>Excluir avaliação</h3>
            <button
              type="button"
              class="modal-close"
              onclick="closeDeleteAssessment()"
            >
              ×
            </button>
          </div>

          <p>Tem certeza de que deseja excluir esta avaliação?</p>

          <p class="muted" id="deleteAssessmentName"></p>

          <p class="muted">
            As notas vinculadas a esta avaliação também serão excluídas.
          </p>

          <input type="hidden" id="deleteAssessmentId">

          <div class="modal-actions">
            <button class="btn outline" onclick="closeDeleteAssessment()">
              Cancelar
            </button>

            <button class="btn danger" onclick="confirmDeleteAssessment()">
              Excluir avaliação
            </button>
          </div>

        </div>
      </div>

      `;
  }

  if (p === 'frequencia') {
    // Identifica o professor conectado.
    const session = JSON.parse(
        sessionStorage.getItem('eduUser') || 'null'
    );

    // Recupera as atribuições do professor.
    const teacherAssignments = session?.role === 'professor'
        ? (d.teacherAssignments || []).filter(a =>
            String(a.teacherId) === String(session.id)
        )
        : [];

    // Identifica as turmas atribuídas.
    const assignedClassIds = new Set(
        teacherAssignments.map(a => String(a.classId))
    );

    // Busca as turmas cadastradas.
    const allClasses = d.classes || [];

    const availableClasses = session?.role === 'professor'
        ? allClasses.filter(c =>
            assignedClassIds.has(String(c.id))
        )
        : allClasses;

    const classes = availableClasses.map(c => c.name);

    const selected = classes.includes(frequencySelectedClass)
        ? frequencySelectedClass
        : '';

    // Busca os alunos da turma selecionada.
    const students = selected
        ? d.students.filter(s => s.class === selected)
        : [];

    // Localiza o cadastro da turma.
    const classItem = (d.classes || []).find(c =>
        c.name === selected
    );

    // Localiza o curso da turma.
    const course = classItem
        ? d.courses.find(c =>
            String(c.id) === String(classItem.courseId)
          )
        : null;

    // Busca somente as disciplinas do curso da turma.
    const allSubjects = course
        ? (d.subjects || []).filter(s =>
            String(s.courseId) === String(course.id)
        )
        : [];

    // Mantém somente as disciplinas atribuídas ao professor.
    const availableSubjects = session?.role === 'professor'
        ? allSubjects.filter(s =>
            teacherAssignments.some(a =>
                String(a.subjectId) === String(s.id) &&
                String(a.classId) === String(classItem?.id)
            )
        )
        : allSubjects;

    const subjects = availableSubjects.map(s => s.name);

    // Confere se a disciplina selecionada ainda existe.
    const selectedSubject = subjects.includes(frequencySelectedSubject)
        ? frequencySelectedSubject
        : '';

    const date = frequencyDate;

    // Mantém as variáveis globais sincronizadas com a seleção válida.
    frequencySelectedClass = selected;
    frequencySelectedSubject = selectedSubject;

    const present = selectedSubject ? students.filter(s => frequencyStatus(s, date) === 'P').length : 0;
    const absent = selectedSubject ? students.filter(s => frequencyStatus(s, date) === 'F').length : 0;
    const risk = students.filter(s => attendance(s) < 75).length;
    const q = typeof frequencySearch !== 'undefined' ? frequencySearch : '';
    const visible = students.filter(s => s.name.toLowerCase().includes(q.toLowerCase()));

    return head('Controle de Frequência', 'Chamada por aula, acompanhamento de faltas e abono de frequência.') + `
    <div class="grid">
      ${kpi('Presentes na aula', present, 'Atualizado a cada marcação')}
      ${kpi('Ausentes hoje', absent, 'Faltas registradas nesta chamada')}
      ${kpi('Alunos em risco', risk, 'Frequência abaixo de 75%')}
    </div>
    <div class="card toolbar frequency-toolbar">
      <div class="field">
        <label for="frequencyClass">Turma</label>
        <select id="frequencyClass" onchange="selectFrequencyClass(this.value)">
          <option value="">Selecione uma turma</option>
          ${classes.map(c => `<option value="${c}" ${selected === c ? 'selected' : ''}>${c}</option>`).join('')}
        </select>
      </div>
      <div class="field">
        <label for="frequencySubject">Disciplina</label>
        <select
          id="frequencySubject"
          onchange="selectFrequencySubject(this.value)"
          ${selected ? '' : 'disabled'} >
          <option value="">Selecione uma disciplina</option>
          ${subjects.map(subject => `
            <option
              value="${subject}"
              ${selectedSubject === subject ? 'selected' : ''} >
              ${subject}
            </option>
          `).join('')}
        </select>
      </div>
      <div class="field">
        <label for="frequencyDate">Data da aula</label>
        <input id="frequencyDate" type="date" value="${date}" onchange="changeFrequencyDate(this.value)">
      </div>
      <div class="field search-field">
        <label for="frequencySearch">Filtrar aluno por nome</label>
        <input id="frequencySearch" type="text" placeholder="Digite o nome do aluno..." value="${q}" oninput="frequencySearch=this.value;filterFrequencyRows()">
      </div>
      <button type="button" class="btn outline" onclick="markAllPresent()"> ✓ Todos presentes</button>
      <button type="button" class="btn primary" onclick="saveFrequency()"> 💾 Registrar chamada</button>
    </div>
    <div class="card">
      <div class="freq-header">
        <div>
          <b>${selected && selectedSubject ? selected + ' • ' + selectedSubject : 'Selecione uma turma e disciplina'}</b>
          <p class="muted">Legenda: P = Presente • F = Falta </p>
        </div>
        <span class="badge">Cabeçalho fixo na rolagem</span>
      </div>
      ${selected && selectedSubject ? `
        <div class="table-wrap freq-table">
          <table>
            <thead>
              <tr>
                <th>Aluno / Matrícula</th>
                <th>Chamada de hoje</th>
                <th>Faltas totais</th>
                <th>% Frequência</th>
                <th>Situação</th>
              </tr>
            </thead>
            <tbody id="frequencyRows">
              ${visible.map(s => {
                const a = attendance(s);
                const status = frequencyStatus(s, date);
                const badge = a < 75 ? '<span class="badge bad">Risco de reprovação</span>' : a < 82 ? '<span class="badge warn">Atenção</span>' : '<span class="badge good">Regular</span>';
                return `
                  <tr class="frequency-row">
                    <td>
                      <b>${s.name}</b>
                      <small class="student-id">Matrícula ${s.id}</small>
                    </td>
                    <td>
                      <div class="att-group">
                      <button class="att-btn ${status === 'P' ? 'active-P' : ''}"onclick="setFrequencyStatus('${s.id}', 'P')">P</button>
                      <button class="att-btn ${status === 'F' ? 'active-F' : ''}"onclick="setFrequencyStatus('${s.id}', 'F')">F</button>
                      </div>
                    </td>
                    <td><b>${s.absences}</b> / 40 aulas</td>
                    <td><b>${a}%</b></td>
                    <td>${badge}</td>
                  </tr>`;
              }).join('')}
            </tbody>
          </table>
        </div>
      ` : '<div class="empty">Escolha uma turma e uma disciplina para visualizar a chamada.</div>'}`;
  }

  if (p === 'turmas') {

      const session = JSON.parse(
          sessionStorage.getItem('eduUser') || 'null'
      );

      const teacherAssignments = (d.teacherAssignments || []).filter(a =>
          String(a.teacherId) === String(session?.id)
      );

      return head(
          'Minhas turmas',
          'Turmas cadastradas e disciplinas vinculadas a cada curso.'
      ) + `

      <div class="grid">

        ${(d.classes || []).filter(classItem =>
            teacherAssignments.some(a =>
                String(a.classId) === String(classItem.id)
            )
        ).map(classItem => {

          const course = (d.courses || []).find(c =>
            String(c.id) === String(classItem.courseId)
          );

          const subjects = (d.subjects || []).filter(s =>
              String(s.courseId) === String(classItem.courseId) &&
              teacherAssignments.some(a =>
                  String(a.classId) === String(classItem.id) &&
                  String(a.subjectId) === String(s.id)
              )
          );

          const students = (d.students || []).filter(s =>
            s.class === classItem.name
          );

          return `
            <div class="card">

              <h3>${classItem.name}</h3>

              <p class="muted">
                ${course ? course.name : 'Curso não encontrado'}
              </p>

              <p><b>Alunos:</b> ${students.length}</p>

              <p><b>Disciplinas:</b></p>

              ${subjects.length
                ? `
                  <ul>
                    ${subjects.map(s => `<li>${s.name}</li>`).join('')}
                  </ul>
                `
                : '<p class="muted">Nenhuma disciplina atribuída.</p>'
              }

              <div class="actions">
                <a class="btn primary" href="#notas">
                  Lançar notas
                </a>

                <a class="btn outline" href="#frequencia">
                  Registrar frequência
                </a>
              </div>

            </div>
          `;

        }).join('') || `
          <div class="card empty">
            Nenhuma turma cadastrada.
          </div>
        `}

      </div>`;
  }

  if (p === 'comunicado') {
    markAnnouncementsAsRead(
  JSON.parse(sessionStorage.getItem('eduUser') || 'null'),
  'professores'
  );
  return `
  <div class="card">

    <h2 class="section-title">Comunicados</h2>

    <p class="section-subtitle">
      Avisos publicados pela coordenação para professores.
    </p>

    ${renderAnnouncementsView(d, 'professores')}

  </div>
`;
  }

  // Tela padrão: #inicio
  return head('Painel do professor', 'Gerencie turmas, notas e frequência.') + `
  <div class="grid">
    ${kpi('Turmas', (d.classes || []).length, 'Turmas cadastradas')}
    ${kpi('Alunos', d.students.length, 'Cadastros no protótipo')}
    ${kpi('Média geral', (d.students.reduce((a, s) => a + Number(average(s)), 0) / Math.max(d.students.length, 1)).toFixed(1), 'Entre os alunos listados')}
  </div>
  <div class="actions">
    <a class="btn primary" href="#turmas">Ver turmas</a>
    <a class="btn outline" href="#notas">Lançar notas</a>
    <a class="btn outline" href="#frequencia">Frequência</a>
  </div>`;

}