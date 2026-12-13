/**
 * TELAS DO PERFIL ALUNO
 * Rotas disponíveis: #inicio, #boletim, #notificacoes, #documentos
 */

function studentPage(p, d, u) {
  const s = d.students.find(x => String(x.id) === String(u.id));
  if (!s) {
    return showAlert("Aluno não encontrado.", "#F59E0B", "#f8a413");
  }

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
    const notices = (d.notices || []).filter(n => String(n.studentId) === String(s.id));
    return head(
      'Notificações',
      'Avisos sobre lançamentos acadêmicos e comunicados.'
    ) + `
      <div class="list">
        ${notices.map(n => `
          <div class="list-item ${n.read ? 'notice-read' : 'notice-unread'}">

            <div class="notice-content">
              <div class="notice-title">
                <b>${n.title}</b>

                ${n.read
                  ? '<span class="notice-status">Lida</span>'
                  : '<span class="notice-status unread">Não lida</span>'
                }
              </div>

              <p>${n.detail}</p>
            </div>

            <div class="notice-actions">

              ${!n.read ? `
                <button
                  class="btn-notice-read"
                  onclick="markNoticeAsRead('${n.id}')">
                  Marcar como lida
                </button>
              ` : ''}

              <button
                class="btn-notice-delete"
                onclick="openDeleteNotice('${n.id}')">
                Excluir
              </button>

            </div>
                
          </div>
          <div class="modal-overlay" id="deleteNoticeModal" style="display:none;">
        <div class="modal-card">
          <div class="modal-header">
            <h3>Excluir avaliação</h3>
            <button type="button" class="modal-close" onclick="closeDeleteNotice()">×</button>
          </div>

          <p>Tem certeza de que deseja excluir esta notificação?</p>

          <p class="muted" id="deleteNoticeName"></p>

          <input type="hidden" id="deleteNoticeId">

          <div class="modal-actions">
            <button class="btn outline" onclick="closeDeleteNotice()">Cancelar</button>
            <button class="btn danger" onclick="confirmDeleteNotice()">Excluir avaliação</button>
          </div>
        </div>
      </div>
        `).join('') || `
          <div class="card empty">
            Você não possui notificações no momento.
          </div>
        `}
      </div>
      
    `;
  }

  if (p === 'documentos') {
    const requests = (d.requests || []).filter(
      r => String(r.studentId) === String(s.id)
    );

    return head(
      'Solicitar documentos',
      'Solicite documentos acadêmicos e acompanhe suas solicitações.'
    ) + `
      <div class="card">
        <h3 class="section-title">Nova solicitação</h3>

        <form onsubmit="submitDocumentRequest(event, '${s.id}')">
          <div class="field">
            <label for="documentType">Tipo de documento</label>
            <select id="documentType" required>
              <option value="">Selecione um documento</option>
              <option value="Declaração de matrícula">Declaração de matrícula</option>
              <option value="Histórico escolar">Histórico escolar</option>
              <option value="Declaração de frequência">Declaração de frequência</option>
              <option value="Boletim escolar">Boletim escolar</option>
              <option value="Justificar falta">Justificar falta</option>
            </select>
          </div>

          <div class="field">
            <label for="documentDetails">Observações</label>
            <textarea id="documentDetails" placeholder="Informações adicionais (opcional)"></textarea>
          </div>

          <button type="submit" class="btn primary">
            Solicitar documento
          </button>
        </form>
      </div>

      <div class="card">
        <h3 class="section-title">Minhas solicitações</h3>

        ${requests.length ? [...requests].sort((a, b) => {
        const statusA = (a.status || 'Pendente').toLowerCase();
        const statusB = (b.status || 'Pendente').toLowerCase();

        if (statusA === 'pendente' && statusB === 'concluída') return -1;
        if (statusA === 'concluída' && statusB === 'pendente') return 1;

        return 0;
      }).map(r => `
          <div class="list-item">
            <div>
              <b>${r.type || r.document || 'Documento'}</b>
              <p>${r.details || 'Sem observações.'}</p>
              <small>${r.date || ''}</small>
            </div>
            <span class="badge">${r.status || 'Pendente'}</span>
          </div>
        `).join('') : `
          <div class="empty">
            Você ainda não possui solicitações.
          </div>
        `}
      </div>
    `;
  }

  // Tela padrão: #inicio
  const studentNotices = (d.notices || []).filter(n => String(n.studentId) === String(s.id));
  return head(`Olá, ${s.name}!`, 'Bem-vindo ao seu espaço acadêmico.') + `
  <div class="grid">
    ${kpi('Média geral', average(s), 'Seu desempenho atual')}
    ${kpi('Frequência', attendance(s) + '%', 'Acompanhamento de presença')}
    ${kpi('Notificações', noticesNoRead(s.id), 'Avisos disponíveis')}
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
}