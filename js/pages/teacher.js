/**
 * TELAS DO PERFIL PROFESSOR
 * Rotas disponíveis: #inicio, #turmas, #notas, #frequencia
 */

function teacherPage(p, d) {
  if (p === 'notas') {
    const classes = (d.classes || []).map(c => c.name);
    const selected = classes.includes(gradeSelectedClass) ? gradeSelectedClass : '';
    const students = selected ? d.students.filter(s => s.class === selected) : [];
    const assessments = selected ? assessmentList(selected) : [];

    return head('Lançamento de notas', 'Escolha a turma, gerencie as avaliações e informe as notas dos alunos.') + `
    <div class="card">
      <div class="field">
        <label for="gradeClass">Turma</label>
        <select id="gradeClass" onchange="selectGradeClass(this.value)">
          <option value="">Selecione uma turma</option>
          ${classes.map(c => `<option value="${c}" ${selected === c ? 'selected' : ''}>${c}</option>`).join('')}
        </select>
      </div>

      ${selected ? `
        <div class="page-head">
          <div>
            <h3 class="section-title">Avaliações da turma ${selected}</h3>
            <p class="muted">Cada avaliação possui um peso próprio no cálculo da média.</p>
          </div>
          <button class="btn primary" onclick="openAssessmentForm()">+ Adicionar avaliação</button>
        </div>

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
                      <button class="btn outline btn-small" onclick="openAssessmentForm('${a.id}')">Editar</button>
                      <button class="btn danger btn-small" onclick="openDeleteAssessment('${a.id}')">Excluir</button>
                    </div>
                  </td>
                </tr>
              `).join('')}
              ${assessments.length === 0 ? `
                <tr>
                  <td colspan="3">Nenhuma avaliação cadastrada nesta turma.</td>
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
                ${assessments.map(a => `<th>${a.name}<br><small>Peso ${a.weight}</small></th>`).join('')}
                <th>Média</th>
              </tr>
            </thead>
            <tbody>
              ${students.map(s => `
                <tr>
                  <td>${s.name}<br><small>${s.id}</small></td>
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
                  <td><b>${average(s)}</b></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>

        <button type="button" class="fab-btn" id="btnFlutuanteNotas" aria-label="Salvar notas" onclick="saveGrades()">💾</button>
        <p class="hint"></p>
        <p class="hint"></p>

      ` : '<p class="muted">Selecione uma turma para visualizar e atualizar as notas dos alunos.</p>'}
    </div>

    <!-- Card DE AVALIAÇÕES -->
    <div class="modal-overlay" id="assessmentForm" style="display:none;">
      <div class="modal-card">
        <div class="modal-header">
          <h3 id="assessmentFormTitle">Nova avaliação</h3>
          <button type="button" class="modal-close" onclick="closeAssessmentForm()">×</button>
        </div>

        <div class="field">
          <label for="assessmentName">Nome da avaliação</label>
          <input type="text" id="assessmentName" placeholder="Ex: Prova 1">
        </div>

        <div class="field">
          <label for="assessmentWeight">Peso da avaliação</label>
          <input type="number" id="assessmentWeight" min="0.1" step="0.1" placeholder="Ex: 2">
        </div>

        <input type="hidden" id="assessmentId">

        <div class="modal-actions">
          <button class="btn outline" onclick="closeAssessmentForm()">Cancelar</button>
          <button class="btn primary" onclick="saveAssessmentForm()">Salvar avaliação</button>
        </div>
      </div>
    </div>
    <!-- Card DE EXCLUSÃO DE AVALIAÇÃO -->
    <div class="modal-overlay" id="deleteAssessmentModal" style="display:none;">
      <div class="modal-card">
        <div class="modal-header">
          <h3>Excluir avaliação</h3>
          <button type="button" class="modal-close" onclick="closeDeleteAssessment()">×</button>
        </div>

        <p>Tem certeza de que deseja excluir esta avaliação?</p>

        <p class="muted" id="deleteAssessmentName"></p>

        <p class="muted">
          As notas vinculadas a esta avaliação também serão excluídas.
        </p>

        <input type="hidden" id="deleteAssessmentId">

        <div class="modal-actions">
          <button class="btn outline" onclick="closeDeleteAssessment()">Cancelar</button>
          <button class="btn danger" onclick="confirmDeleteAssessment()">Excluir avaliação</button>
        </div>
      </div>
    </div>`;
    
  }
  if (p === 'frequencia') {
    // Busca as turmas cadastradas pelo coordenador.
    const classes = (d.classes || []).map(c => c.name);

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

    // Busca somente as disciplinas daquele curso.
    const subjects = course
        ? (d.subjects || [])
            .filter(s => String(s.courseId) === String(course.id))
            .map(s => s.name)
        : [];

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

    return head(
        'Minhas turmas',
        'Turmas cadastradas e disciplinas vinculadas a cada curso.'
    ) + `

    <div class="grid">

      ${(d.classes || []).map(classItem => {

        const course = (d.courses || []).find(c =>
          String(c.id) === String(classItem.courseId)
        );

        const subjects = (d.subjects || []).filter(s =>
          String(s.courseId) === String(classItem.courseId)
        );

        const students = d.students.filter(s =>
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
              : '<p class="muted">Nenhuma disciplina cadastrada.</p>'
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