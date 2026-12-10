<<<<<<< Updated upstream
/**
 * TELAS DO PERFIL PROFESSOR
 * Rotas disponíveis: #inicio, #turmas, #notas, #frequencia
 */

function teacherPage(p, d) {
  if (p === 'notas') {
    const classes = [...new Set(d.students.map(s => s.class).filter(c => c && c !== '—'))];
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
          <button class="btn primary" onclick="addAssessment()">+ Adicionar avaliação</button>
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
                      <button class="btn outline btn-small" onclick="editAssessment('${a.id}')">Editar</button>
                      <button class="btn danger btn-small" onclick="deleteAssessment('${a.id}')">Excluir</button>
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
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Aluno</th>
                ${assessments.map(a => `<th>${a.name}<br><small>Peso ${a.weight}</small></th>`).join('')}
                <th>Média</th>
                <th>Ação</th>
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
                  <td>
                    <button class="btn primary btn-small" onclick="saveGrades('${s.id}')">Salvar</button>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
        <p class="hint"></p>
        <p class="hint"></p>
      ` : '<p class="muted">Selecione uma turma para visualizar e atualizar as notas dos alunos.</p>'}
    </div>`;
  }

  if (p === 'frequencia') {
    const classes = [...new Set(d.students.map(s => s.class).filter(c => c && c !== '—'))];
    const selected = classes.includes(frequencySelectedClass) ? frequencySelectedClass : '';
    const students = selected ? d.students.filter(s => s.class === selected) : [];
    const date = frequencyDate;
    const present = students.filter(s => frequencyStatus(s, date) === 'P').length;
    const absent = students.filter(s => frequencyStatus(s, date) === 'F').length;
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
        <label for="frequencyDate">Data da aula</label>
        <input id="frequencyDate" type="date" value="${date}" onchange="changeFrequencyDate(this.value)">
      </div>
      <div class="field search-field">
        <label for="frequencySearch">Filtrar aluno por nome</label>
        <input id="frequencySearch" type="text" placeholder="Digite o nome do aluno..." value="${q}" oninput="frequencySearch=this.value;filterFrequencyRows()">
      </div>
      <button class="btn outline" onclick="markAllPresent()" ${selected ? '' : 'disabled'}>✓ Todos presentes</button>
      <button class="btn primary" onclick="saveFrequency()" ${selected ? '' : 'disabled'}>💾 Registrar chamada</button>
    </div>
    <div class="card">
      <div class="freq-header">
        <div>
          <b>${selected ? selected + ' • Controle de chamada' : 'Selecione uma turma'}</b>
          <p class="muted">Legenda: P = Presente • F = Falta </p>
        </div>
        <span class="badge">Cabeçalho fixo na rolagem</span>
      </div>
      ${selected ? `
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
      ` : '<div class="empty">Escolha uma turma para visualizar a chamada e gerenciar a frequência dos alunos.</div>'}`;
  }

  if (p === 'turmas') {
    return head('Minhas turmas', 'Turmas vinculadas ao professor.') + `
    <div class="grid">
      <div class="card">
        <h3>Desenvolvimento Web Mobile</h3>
        <p class="muted">Análise e Levantamento de Requisitos • Noturno</p>
        <div class="actions">
          <a class="btn primary" href="#notas">Lançar notas</a>
          <a class="btn outline" href="#frequencia">Registrar frequência</a>
        </div>
      </div>
      <div class="card">
        <h3>Marketing e Mídias Sociais</h3>
        <p class="muted">Estratégia Digital e Métricas • Matutino</p>
        <div class="actions">
          <a class="btn primary" href="#notas">Lançar notas</a>
          <a class="btn outline" href="#frequencia">Registrar frequência</a>
        </div>
      </div>
    </div>`;
  }

  // Tela padrão: #inicio
  return head('Painel do professor', 'Gerencie turmas, notas e frequência.') + `
  <div class="grid">
    ${kpi('Turmas', '2', 'Turmas demonstrativas')}
    ${kpi('Alunos', d.students.length, 'Cadastros no protótipo')}
    ${kpi('Média geral', (d.students.reduce((a, s) => a + Number(average(s)), 0) / Math.max(d.students.length, 1)).toFixed(1), 'Entre os alunos listados')}
  </div>
  <div class="actions">
    <a class="btn primary" href="#turmas">Ver turmas</a>
    <a class="btn outline" href="#notas">Lançar notas</a>
    <a class="btn outline" href="#frequencia">Frequência</a>
  </div>`;
=======
/**
 * TELAS DO PERFIL PROFESSOR
 * Rotas disponíveis: #inicio, #turmas, #notas, #frequencia
 */

function teacherPage(p, d) {
  if (p === 'notas') {
    const classes = [...new Set(d.students.map(s => s.class).filter(c => c && c !== '—'))];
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
          <button class="btn primary" onclick="addAssessment()">+ Adicionar avaliação</button>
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
                      <button class="btn outline btn-small" onclick="editAssessment('${a.id}')">Editar</button>
                      <button class="btn danger btn-small" onclick="deleteAssessment('${a.id}')">Excluir</button>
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
    </div>`;
  }

  if (p === 'frequencia') {
    const classes = [...new Set(d.students.map(s => s.class).filter(c => c && c !== '—'))];
    const selected = classes.includes(frequencySelectedClass) ? frequencySelectedClass : '';
    const students = selected ? d.students.filter(s => s.class === selected) : [];
    const date = frequencyDate;
    const present = students.filter(s => frequencyStatus(s, date) === 'P').length;
    const absent = students.filter(s => frequencyStatus(s, date) === 'F').length;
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
        <label for="frequencyDate">Data da aula</label>
        <input id="frequencyDate" type="date" value="${date}" onchange="changeFrequencyDate(this.value)">
      </div>
      <div class="field search-field">
        <label for="frequencySearch">Filtrar aluno por nome</label>
        <input id="frequencySearch" type="text" placeholder="Digite o nome do aluno..." value="${q}" oninput="frequencySearch=this.value;filterFrequencyRows()">
      </div>
      <button class="btn outline" onclick="markAllPresent()" ${selected ? '' : 'disabled'}>✓ Todos presentes</button>
      <button class="btn primary" onclick="saveFrequency()" ${selected ? '' : 'disabled'}>💾 Registrar chamada</button>
    </div>
    <div class="card">
      <div class="freq-header">
        <div>
          <b>${selected ? selected + ' • Controle de chamada' : 'Selecione uma turma'}</b>
          <p class="muted">Legenda: P = Presente • F = Falta </p>
        </div>
        <span class="badge">Cabeçalho fixo na rolagem</span>
      </div>
      ${selected ? `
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
                        <button class="att-btn ${status === 'P' ? 'active-P' : ''}" onclick="setFrequencyStatus('${s.id}','P')">P</button>
                        <button class="att-btn ${status === 'F' ? 'active-F' : ''}" onclick="setFrequencyStatus('${s.id}','F')">F</button>
                        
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
      ` : '<div class="empty">Escolha uma turma para visualizar a chamada e gerenciar a frequência dos alunos.</div>'}
    </div>
    ${selected ? (() => {
        const history = students.flatMap(s => Object.entries(s.attendanceByDate || {}).map(([day, status]) => ({ s, day, status }))).sort((a, b) => b.day.localeCompare(a.day));
        return `
        <div class="card history-card">
          <div class="freq-header">
            <div>
              <b>Faltas e chamadas cadastradas anteriormente</b>
              <p class="muted">Consulte os registros anteriores e altere a situação quando necessário. As mudanças atualizam o total de faltas.</p>
            </div>
            <span class="badge">${history.length} registro(s)</span>
          </div>
          ${history.length ? `
            <div class="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Data</th>
                    <th>Aluno</th>
                    <th>Matrícula</th>
                    <th>Situação registrada</th>
                    <th>Alterar situação</th>
                  </tr>
                </thead>
                <tbody>
                  ${history.map(h => `
                    <tr>
                      <td>${h.day.split('-').reverse().join('/')}</td>
                      <td>${h.s.name}</td>
                      <td>${h.s.id}</td>
                      <td><b>${h.status}</b></td>
                      <td>
                        <select onchange="changeHistoricalStatus('${h.s.id}','${h.day}',this.value)">
                          <option value="P" ${h.status === 'P' ? 'selected' : ''}>P — Presente</option>
                          <option value="F" ${h.status === 'F' ? 'selected' : ''}>F — Falta</option>
                          <option value="J" ${h.status === 'J' ? 'selected' : ''}>J — Justificada</option>
                        </select>
                      </td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          ` : '<div class="empty">Ainda não existem chamadas anteriores cadastradas para esta turma. Os registros aparecerão aqui após salvar as chamadas.</div>'}
        </div>`;
      })() : ''}`;
  }

  if (p === 'turmas') {
    return head('Minhas turmas', 'Turmas vinculadas ao professor.') + `
    <div class="grid">
      <div class="card">
        <h3>Desenvolvimento Web Mobile</h3>
        <p class="muted">Análise e Levantamento de Requisitos • Noturno</p>
        <div class="actions">
          <a class="btn primary" href="#notas">Lançar notas</a>
          <a class="btn outline" href="#frequencia">Registrar frequência</a>
        </div>
      </div>
      <div class="card">
        <h3>Marketing e Mídias Sociais</h3>
        <p class="muted">Estratégia Digital e Métricas • Matutino</p>
        <div class="actions">
          <a class="btn primary" href="#notas">Lançar notas</a>
          <a class="btn outline" href="#frequencia">Registrar frequência</a>
        </div>
      </div>
    </div>`;
  }

  // Tela padrão: #inicio
  return head('Painel do professor', 'Gerencie turmas, notas e frequência.') + `
  <div class="grid">
    ${kpi('Turmas', '2', 'Turmas demonstrativas')}
    ${kpi('Alunos', d.students.length, 'Cadastros no protótipo')}
    ${kpi('Média geral', (d.students.reduce((a, s) => a + Number(average(s)), 0) / Math.max(d.students.length, 1)).toFixed(1), 'Entre os alunos listados')}
  </div>
  <div class="actions">
    <a class="btn primary" href="#turmas">Ver turmas</a>
    <a class="btn outline" href="#notas">Lançar notas</a>
    <a class="btn outline" href="#frequencia">Frequência</a>
  </div>`;
>>>>>>> Stashed changes
}