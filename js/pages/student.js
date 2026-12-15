/**
 * TELAS DO PERFIL ALUNO
 * Rotas disponíveis: #inicio, #boletim, #notificacoes, #documentos
 */


// Retorna as avaliações de uma disciplina específica.
function getStudentSubjectAssessments(d, student, subjectId) {
    return (d.assessments?.[student.class] || []).filter(a =>
        String(a.subjectId) === String(subjectId)
    );
}

// Calcula a média ponderada de uma disciplina.
function getStudentSubjectAverage(d, student, subjectId) {
    const assessments = getStudentSubjectAssessments(
        d,
        student,
        subjectId
    );

    let totalPoints = 0;
    let totalWeight = 0;

    assessments.forEach(a => {
        const grade = student.grades?.[a.id];

        if (grade === undefined || grade === null || grade === '') {
            return;
        }

        const weight = Number(a.weight);

        totalPoints += Number(grade) * weight;
        totalWeight += weight;
    });

    return totalWeight > 0
        ? (totalPoints / totalWeight).toFixed(1)
        : '—';
}

// Calcula a frequência de uma disciplina específica.
function getStudentSubjectAttendance(d, student, subjectName) {
    const sessions = Object.entries(d.frequencySessions || {})
        .filter(([key, session]) =>
            session.class === student.class &&
            session.subject === subjectName &&
            student.attendanceByDate?.[key] !== undefined
        );

    if (!sessions.length) {
        return {
            present: 0,
            absent: 0,
            total: 0,
            percentage: null
        };
    }

    const present = sessions.filter(([key]) =>
        student.attendanceByDate[key] === 'P'
    ).length;

    const absent = sessions.filter(([key]) =>
        student.attendanceByDate[key] === 'F'
    ).length;

    const total = present + absent;

    return {
        present,
        absent,
        total,
        percentage: total > 0
            ? Number((present / total * 100).toFixed(1))
            : null
    };
}

// Guarda a disciplina selecionada no boletim do aluno.
let studentSelectedSubjectId = '';

// Armazena a disciplina selecionada no filtro do boletim.
let studentFilterSubjectId = '';

// Atualiza o filtro de disciplinas.
function selectStudentFilterSubject(subjectId) {
    studentFilterSubjectId = subjectId;
    page();
}

// Seleciona uma disciplina ou retorna à visão geral.
function selectStudentSubject(subjectId) {
    studentSelectedSubjectId = subjectId;

    // Limpa o filtro ao abrir ou fechar o detalhamento.
    studentFilterSubjectId = '';

    page();
}

function studentPage(p, d, u) {
  const s = d.students.find(x => String(x.id) === String(u.id));
  if (!s) {
    return showAlert("Aluno não encontrado.", "#F59E0B", "#f8a413");
  }

  if (p === 'boletim') {
      const classItem = (d.classes || []).find(c =>
          c.name === s.class
      );

      const subjects = (d.subjects || []).filter(subject =>
          String(subject.courseId) === String(classItem?.courseId)
      );

      const selectedSubject = subjects.find(subject =>
          String(subject.id) === String(studentSelectedSubjectId || '')
      );

      // Filtra as disciplinas conforme a escolha do aluno.
      const filteredSubjects = studentFilterSubjectId
          ? subjects.filter(subject =>
              String(subject.id) === String(studentFilterSubjectId)
          )
          : subjects;

      const subjectRows = filteredSubjects.map(subject => {
          const subjectAttendance = getStudentSubjectAttendance(
              d,
              s,
              subject.name
          );

          return `
              <tr>
                  <td>${subject.name}</td>
                  <td>${getStudentSubjectAverage(d, s, subject.id)}</td>
                  <td>${subjectAttendance.percentage !== null
                      ? `${subjectAttendance.percentage}%`
                      : '—'}</td>
                  <td>${subjectAttendance.absent}</td>
                  <td>
                      <button class="btn"
                          onclick="selectStudentSubject('${subject.id}')">
                          Ver detalhes
                      </button>
                  </td>
              </tr>
          `;
      }).join('');

      if (selectedSubject) {
          const assessments = getStudentSubjectAssessments(
              d,
              s,
              selectedSubject.id
          );

          const subjectAttendance = getStudentSubjectAttendance(
              d,
              s,
              selectedSubject.name
          );

          const assessmentRows = assessments.map(a => `
              <tr>
                  <td>${a.name}</td>
                  <td>${a.weight}</td>
                  <td>${s.grades?.[a.id] ?? '—'}</td>
              </tr>
          `).join('');

          return head(
              'Meu boletim',
              `Detalhamento de ${selectedSubject.name}.`
          ) + `
              <button class="btn"
                  onclick="selectStudentSubject('')">
                  Voltar às disciplinas
              </button>

              <div class="grid">
                  ${kpi(
                      'Média da disciplina',
                      getStudentSubjectAverage(d, s, selectedSubject.id),
                      'Média ponderada'
                  )}
                  ${kpi(
                      'Presenças',
                      subjectAttendance.present,
                      'Aulas registradas'
                  )}
                  ${kpi(
                      'Faltas',
                      subjectAttendance.absent,
                      'Aulas registradas'
                  )}
                  ${kpi(
                      'Frequência',
                      subjectAttendance.percentage !== null
                          ? `${subjectAttendance.percentage}%`
                          : '—',
                      'Por disciplina'
                  )}
              </div>

              <div class="card">
                  <h3>Avaliações e notas</h3>
                  <table>
                      <thead>
                          <tr>
                              <th>Avaliação</th>
                              <th>Peso</th>
                              <th>Nota</th>
                          </tr>
                      </thead>
                      <tbody>
                          ${assessmentRows || `
                              <tr>
                                  <td colspan="3">
                                      Nenhuma avaliação cadastrada.
                                  </td>
                              </tr>
                          `}
                      </tbody>
                  </table>
              </div>
          `;
      }

      return head(
          'Meu boletim',
          'Acompanhe suas médias e frequência em cada disciplina.'
      ) + `
          <div class="grid">
              ${kpi('Média geral', average(s), 'Todas as disciplinas')}
              ${kpi('Frequência geral', attendance(s), 'Frequência acumulada')}
              ${kpi('Faltas gerais', s.absences || 0, 'Total acumulado')}
          </div>

          <div class="card">
            <h3>Desempenho por disciplina</h3>

            <div class="field">
                <label for="studentSubjectFilter">
                    Filtrar disciplina
                </label>

                <select
                    id="studentSubjectFilter"
                    onchange="selectStudentFilterSubject(this.value)"
                >
                    <option value="">Todas as disciplinas</option>

                    ${subjects.map(subject => `
                        <option
                            value="${subject.id}"
                            ${String(studentFilterSubjectId) === String(subject.id) ? 'selected' : ''}
                        >
                            ${subject.name}
                        </option>
                    `).join('')}
                </select>
            </div>
                        <table>
                <thead>
                    <tr>
                        <th>Disciplina</th>
                        <th>Média</th>
                        <th>Frequência</th>
                        <th>Faltas</th>
                        <th>Ação</th>
                    </tr>
                </thead>
                <tbody>
                    ${subjectRows || `
                        <tr>
                            <td colspan="5">
                                Nenhuma disciplina encontrada.
                            </td>
                        </tr>
                    `}
                </tbody>
            </table>
          </div>
      `;
  }

  if (p === 'comunicado') {
      markAnnouncementsAsRead(
  JSON.parse(sessionStorage.getItem('eduUser') || 'null'),
  'alunos'
);
      return `
  <div class="card">

    <h2 class="section-title">Comunicados</h2>

    <p class="section-subtitle">
      Avisos publicados pela coordenação para alunos.
    </p>

    ${renderAnnouncementsView(d, 'alunos')}

  </div>
`;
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