<<<<<<< Updated upstream
/**
 * TELAS DO PERFIL COORDENADOR
 * Rotas disponíveis: #inicio, #alunos, #indicadores, #solicitacoes
 */

function coordPage(p, d) {
  if (p === 'alunos') {
    return head('Cadastro centralizado de alunos', 'Consulte e cadastre estudantes no sistema.') + `
    <div class="card">
      <form id="studentForm" class="toolbar">
        <input id="newName" placeholder="Nome do aluno" required>
        <input id="newId" placeholder="Matrícula" required>
        <button class="btn primary">Adicionar aluno</button>
      </form>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Matrícula</th>
              <th>Nome</th>
              <th>Curso</th>
              <th>Frequência</th>
              <th>Média</th>
            </tr>
          </thead>
          <tbody>
            ${d.students.map(s => `
              <tr>
                <td>${s.id}</td>
                <td>${s.name}</td>
                <td>${s.course}</td>
                <td>${attendance(s)}%</td>
                <td>${average(s)}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>`;
  }

  if (p === 'solicitacoes') {
    return head('Solicitações de documentos', 'Acompanhe os pedidos enviados pelos alunos.') + `
    <div class="list">
      ${d.requests.map((r, i) => `
        <div class="list-item">
          <div>
            <b>${r.type}</b>
            <p>${r.student} • ${r.date}</p>
          </div>
          <div class="actions">
            <span class="badge warn">${r.status}</span>
            ${r.status !== 'Concluída' ? `<button class="btn success" onclick="finishRequest('${r.id}')">Concluir</button>` : '<span class="badge good">Finalizada</span>'}
          </div>
        </div>
      `).join('') || '<div class="card empty">Nenhuma solicitação recebida.</div>'}
    </div>`;
  }

  if (p === 'indicadores') {
    return head('Indicadores acadêmicos', 'Visão geral para acompanhamento da coordenação.') + `
    <div class="grid">
      ${kpi('Alunos cadastrados', d.students.length, 'Base demonstrativa')}
      ${kpi('Média geral', (d.students.reduce((a, s) => a + Number(average(s)), 0) / Math.max(d.students.length, 1)).toFixed(1), 'Média das avaliações')}
      ${kpi('Em alerta de frequência', d.students.filter(s => attendance(s) < 75).length, 'Abaixo de 75%')}
    </div>
    <div class="card">
      <div class="toolbar" style="align-items:end;justify-content:space-between">
        <div>
          <h3 class="section-title">Acompanhamento por aluno</h3>
          <p class="muted">Pesquise um estudante pela matrícula.</p>
        </div>
        <div class="field search-field">
          <label for="coordinatorEnrollmentSearch">Filtrar por matrícula</label>
          <input id="coordinatorEnrollmentSearch" inputmode="numeric" type="search" placeholder="Digite a matrícula..." oninput="filterCoordinatorStudents(this.value)">
        </div>
      </div>
      <div id="coordinatorStudentList">
        ${d.students.map(s => `
          <div class="list-item coordinator-student-row" data-enrollment="${s.id}">
            <div>
              <b>${s.name}</b>
              <p>Matrícula ${s.id} • Média ${average(s)} • ${s.absences} faltas</p>
            </div>
            <span class="badge ${attendance(s) < 75 ? 'bad' : 'good'}">${attendance(s)}% presença</span>
          </div>
        `).join('')}
      </div>
      <p id="coordinatorNoMatch" class="muted" style="display:none">Nenhum aluno encontrado com essa matrícula.</p>
    </div>`;
  }

  // Tela padrão: #inicio
  return head('Painel da coordenação', 'Acompanhe cadastros, rendimento e solicitações.') + `
  <div class="grid">
    ${kpi('Alunos', d.students.length, 'Cadastros ativos')}
    ${kpi('Solicitações', d.requests.length, 'Documentos solicitados')}
    ${kpi('Alertas', d.students.filter(s => attendance(s) < 75).length, 'Frequência abaixo de 75%')}
  </div>
  <div class="actions">
    <a class="btn primary" href="#alunos">Gerenciar alunos</a>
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
=======
/**
 * TELAS DO PERFIL COORDENADOR
 * Rotas disponíveis: #inicio, #alunos, #indicadores, #solicitacoes
 */

function coordPage(p, d) {
  if (p === 'alunos') {
    return head('Cadastro centralizado de alunos', 'Consulte e cadastre estudantes no sistema.') + `
    <div class="card">
      <form id="studentForm" class="toolbar">
        <input id="newName" placeholder="Nome do aluno" required>
        <input id="newId" placeholder="Matrícula" required>
        <button class="btn primary">Adicionar aluno</button>
      </form>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Matrícula</th>
              <th>Nome</th>
              <th>Curso</th>
              <th>Frequência</th>
              <th>Média</th>
            </tr>
          </thead>
          <tbody>
            ${d.students.map(s => `
              <tr>
                <td>${s.id}</td>
                <td>${s.name}</td>
                <td>${s.course}</td>
                <td>${attendance(s)}%</td>
                <td>${average(s)}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>`;
  }

  if (p === 'solicitacoes') {
    return head('Solicitações de documentos', 'Acompanhe os pedidos enviados pelos alunos.') + `
    <div class="list">
      ${d.requests.map((r, i) => `
        <div class="list-item">
          <div>
            <b>${r.type}</b>
            <p>${r.student} • ${r.date}</p>
          </div>
          <div class="actions">
            <span class="badge warn">${r.status}</span>
            ${r.status !== 'Concluída' ? `<button class="btn success" onclick="finishRequest('${r.id}')">Concluir</button>` : '<span class="badge good">Finalizada</span>'}
          </div>
        </div>
      `).join('') || '<div class="card empty">Nenhuma solicitação recebida.</div>'}
    </div>`;
  }

  if (p === 'indicadores') {
    return head('Indicadores acadêmicos', 'Visão geral para acompanhamento da coordenação.') + `
    <div class="grid">
      ${kpi('Alunos cadastrados', d.students.length, 'Base demonstrativa')}
      ${kpi('Média geral', (d.students.reduce((a, s) => a + Number(average(s)), 0) / Math.max(d.students.length, 1)).toFixed(1), 'Média das avaliações')}
      ${kpi('Em alerta de frequência', d.students.filter(s => attendance(s) < 75).length, 'Abaixo de 75%')}
    </div>
    <div class="card">
      <div class="toolbar" style="align-items:end;justify-content:space-between">
        <div>
          <h3 class="section-title">Acompanhamento por aluno</h3>
          <p class="muted">Pesquise um estudante pela matrícula.</p>
        </div>
        <div class="field search-field">
          <label for="coordinatorEnrollmentSearch">Filtrar por matrícula</label>
          <input id="coordinatorEnrollmentSearch" inputmode="numeric" type="search" placeholder="Digite a matrícula..." oninput="filterCoordinatorStudents(this.value)">
        </div>
      </div>
      <div id="coordinatorStudentList">
        ${d.students.map(s => `
          <div class="list-item coordinator-student-row" data-enrollment="${s.id}">
            <div>
              <b>${s.name}</b>
              <p>Matrícula ${s.id} • Média ${average(s)} • ${s.absences} faltas</p>
            </div>
            <span class="badge ${attendance(s) < 75 ? 'bad' : 'good'}">${attendance(s)}% presença</span>
          </div>
        `).join('')}
      </div>
      <p id="coordinatorNoMatch" class="muted" style="display:none">Nenhum aluno encontrado com essa matrícula.</p>
    </div>`;
  }

  // Tela padrão: #inicio
  return head('Painel da coordenação', 'Acompanhe cadastros, rendimento e solicitações.') + `
  <div class="grid">
    ${kpi('Alunos', d.students.length, 'Cadastros ativos')}
    ${kpi('Solicitações', d.requests.length, 'Documentos solicitados')}
    ${kpi('Alertas', d.students.filter(s => attendance(s) < 75).length, 'Frequência abaixo de 75%')}
  </div>
  <div class="actions">
    <a class="btn primary" href="#alunos">Gerenciar alunos</a>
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
>>>>>>> Stashed changes
}