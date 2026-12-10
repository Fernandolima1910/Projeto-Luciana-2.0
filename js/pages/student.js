<<<<<<< Updated upstream
/**
 * TELAS DO PERFIL ALUNO
 * Rotas disponíveis: #inicio, #boletim, #notificacoes, #documentos
 */

function studentPage(p, d, u) {
  const s = d.students.find(x => x.id === '202503') || d.students[0];

  if (p === 'boletim') {
    const assessments = assessmentList(s.class);
    const grades = s.grades || {};
    return head('Meu boletim', 'Acompanhe suas notas e frequência acadêmica.') + `
    <div class="grid">
      ${kpi('Média geral', average(s), 'Média ponderada das avaliações')}
      ${kpi('Frequência', attendance(s) + '%', 'Referência mínima: 75%')}
      ${kpi('Faltas registradas', s.absences, 'Total acumulado')}
    </div>
    <div class="card">
      <h3 class="section-title">Desempenho • ${s.course}</h3>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Disciplina</th>
              ${assessments.map(a => `<th>${a.name}<br><small>Peso: ${a.weight}</small></th>`).join('')}
              <th>Média</th>
              <th>Situação</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>${s.course}</td>
              ${assessments.map(a => `
                <td>${grades[a.id] !== undefined ? Number(grades[a.id]).toFixed(1) : '—'}</td>
              `).join('')}
              <td><b>${average(s)}</b></td>
              <td><span class="badge good">Em acompanhamento</span></td>
            </tr>
          </tbody>
        </table>
      </div>
      <p class="hint">As informações exibidas são dados demonstrativos do protótipo.</p>
    </div>`;
  }

  if (p === 'notificacoes') {
    const notices = d.notices.filter(n => !n.studentId || n.studentId === s.id);
    return head('Notificações', 'Avisos sobre lançamentos acadêmicos e comunicados.') + `
    <div class="list">
      ${notices.map(n => `
        <div class="list-item">
          <div>
            <b>${n.title}</b>
            <p>${n.detail}</p>
          </div>
          <small>${n.date}</small>
        </div>
      `).join('') || '<div class="card empty">Você não possui notificações no momento.</div>'}
    </div>`;
  }

  if (p === 'documentos') {
    return head('Solicitar documentos', 'Faça solicitações sem precisar ir até a secretaria.') + `
    <div class="card">
      <h3 class="section-title">Nova solicitação</h3>
      <form id="docForm">
        <div class="field">
          <label>Tipo de documento</label>
          <select id="docType">
            <option>Declaração de matrícula</option>
            <option>Comprovante de escolaridade</option>
            <option>Histórico escolar</option>
          </select>
        </div>
        <div class="field">
          <label>Observações (opcional)</label>
          <input id="docObs" placeholder="Informe algum detalhe">
        </div>
        <button class="btn primary">Enviar solicitação</button>
      </form>
    </div>
    <div class="card">
      <h3 class="section-title">Minhas solicitações</h3>
      ${d.requests.filter(x => x.studentId === s.id || (!x.studentId && x.student === s.name)).map(x => `
        <div class="list-item">
          <div>
            <b>${x.type}</b>
            <p>${x.date}</p>
          </div>
          <span class="badge warn">${x.status}</span>
        </div>
      `).join('') || '<p class="muted">Você ainda não possui solicitações.</p>'}
    </div>`;
  }

  // Tela padrão: #inicio
  const studentNotices = d.notices.filter(n => !n.studentId || n.studentId === s.id);
  return head('Olá, Fagner!', 'Bem-vindo ao seu espaço acadêmico.') + `
  <div class="grid">
    ${kpi('Média geral', average(s), 'Seu desempenho atual')}
    ${kpi('Frequência', attendance(s) + '%', 'Acompanhamento de presença')}
    ${kpi('Notificações', studentNotices.length, 'Avisos disponíveis')}
  </div>
  <div class="notice">Consulte seu boletim regularmente para acompanhar notas e frequência.</div>
  <div class="grid">
    <div class="card">
      <h3 class="section-title">Acesso rápido</h3>
      <div class="actions">
        <a class="btn primary" href="#boletim">Consultar boletim</a>
        <a class="btn outline" href="#documentos">Solicitar documento</a>
      </div>
    </div>
    <div class="card">
      <h3 class="section-title">Último aviso</h3>
      ${studentNotices.length ? `
        <b>${studentNotices[0].title}</b>
        <p class="muted">${studentNotices[0].detail}</p>
      ` : '<p class="muted">Não há avisos disponíveis.</p>'}
    </div>
  </div>`;
=======
/**
 * TELAS DO PERFIL ALUNO
 * Rotas disponíveis: #inicio, #boletim, #notificacoes, #documentos
 */

function studentPage(p, d, u) {
  const s = d.students.find(x => x.id === '202503') || d.students[0];

  if (p === 'boletim') {
    const assessments = assessmentList(s.class);
    const grades = s.grades || {};
    return head('Meu boletim', 'Acompanhe suas notas e frequência acadêmica.') + `
    <div class="grid">
      ${kpi('Média geral', average(s), 'Média ponderada das avaliações')}
      ${kpi('Frequência', attendance(s) + '%', 'Referência mínima: 75%')}
      ${kpi('Faltas registradas', s.absences, 'Total acumulado')}
    </div>
    <div class="card">
      <h3 class="section-title">Desempenho • ${s.course}</h3>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Disciplina</th>
              ${assessments.map(a => `<th>${a.name}<br><small>Peso: ${a.weight}</small></th>`).join('')}
              <th>Média</th>
              <th>Situação</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>${s.course}</td>
              ${assessments.map(a => `
                <td>${grades[a.id] !== undefined ? Number(grades[a.id]).toFixed(1) : '—'}</td>
              `).join('')}
              <td><b>${average(s)}</b></td>
              <td><span class="badge good">Em acompanhamento</span></td>
            </tr>
          </tbody>
        </table>
      </div>
      <p class="hint">As informações exibidas são dados demonstrativos do protótipo.</p>
    </div>`;
  }

  if (p === 'notificacoes') {
    const notices = d.notices.filter(n => !n.studentId || n.studentId === s.id);
    return head('Notificações', 'Avisos sobre lançamentos acadêmicos e comunicados.') + `
    <div class="list">
      ${notices.map(n => `
        <div class="list-item">
          <div>
            <b>${n.title}</b>
            <p>${n.detail}</p>
          </div>
          <small>${n.date}</small>
        </div>
      `).join('') || '<div class="card empty">Você não possui notificações no momento.</div>'}
    </div>`;
  }

  if (p === 'documentos') {
    return head('Solicitar documentos', 'Faça solicitações sem precisar ir até a secretaria.') + `
    <div class="card">
      <h3 class="section-title">Nova solicitação</h3>
      <form id="docForm">
        <div class="field">
          <label>Tipo de documento</label>
          <select id="docType">
            <option>Declaração de matrícula</option>
            <option>Comprovante de escolaridade</option>
            <option>Histórico escolar</option>
          </select>
        </div>
        <div class="field">
          <label>Observações (opcional)</label>
          <input id="docObs" placeholder="Informe algum detalhe">
        </div>
        <button class="btn primary">Enviar solicitação</button>
      </form>
    </div>
    <div class="card">
      <h3 class="section-title">Minhas solicitações</h3>
      ${d.requests.filter(x => x.studentId === s.id || (!x.studentId && x.student === s.name)).map(x => `
        <div class="list-item">
          <div>
            <b>${x.type}</b>
            <p>${x.date}</p>
          </div>
          <span class="badge warn">${x.status}</span>
        </div>
      `).join('') || '<p class="muted">Você ainda não possui solicitações.</p>'}
    </div>`;
  }

  // Tela padrão: #inicio
  const studentNotices = d.notices.filter(n => !n.studentId || n.studentId === s.id);
  return head('Olá, Fagner!', 'Bem-vindo ao seu espaço acadêmico.') + `
  <div class="grid">
    ${kpi('Média geral', average(s), 'Seu desempenho atual')}
    ${kpi('Frequência', attendance(s) + '%', 'Acompanhamento de presença')}
    ${kpi('Notificações', studentNotices.length, 'Avisos disponíveis')}
  </div>
  <div class="notice">Consulte seu boletim regularmente para acompanhar notas e frequência.</div>
  <div class="grid">
    <div class="card">
      <h3 class="section-title">Acesso rápido</h3>
      <div class="actions">
        <a class="btn primary" href="#boletim">Consultar boletim</a>
        <a class="btn outline" href="#documentos">Solicitar documento</a>
      </div>
    </div>
    <div class="card">
      <h3 class="section-title">Último aviso</h3>
      ${studentNotices.length ? `
        <b>${studentNotices[0].title}</b>
        <p class="muted">${studentNotices[0].detail}</p>
      ` : '<p class="muted">Não há avisos disponíveis.</p>'}
    </div>
  </div>`;
>>>>>>> Stashed changes
}