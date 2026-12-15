function markNoticeAsRead(noticeId) {
  const d = data();

  const notice = (d.notices || []).find(
    n => String(n.id) === String(noticeId)
  );

  if (!notice) return;

  notice.read = true;

  save(d);
  page();
}

// Abre o modal de exclusão
window.openDeleteNotice = function (id) {
  const d = data();

  const notice = (d.notices || []).find(
    n => String(n.id) === String(id)
  );

  if (!notice) return;

  document.getElementById('deleteNoticeId').value = id;

  document.getElementById('deleteNoticeName').textContent =
    notice.title;

  document.getElementById('deleteNoticeModal').style.display = 'flex';
};

// Fecha o modal
window.closeDeleteNotice = function () {
  document.getElementById('deleteNoticeModal').style.display = 'none';
};

// Confirma e executa a exclusão
window.confirmDeleteNotice = function () {
  const id = document.getElementById('deleteNoticeId').value;

  closeDeleteNotice();
  deleteNotice(id);
};

// Exclui a notificação
window.deleteNotice = function (id) {
  const d = data();

  d.notices = (d.notices || []).filter(
    n => String(n.id) !== String(id)
  );

  save(d);
  page();

  showAlert("Notificação excluída.", "#16a34a");
};

function noticesNoRead(aluno_id) {
  const d = data();

  return (d.notices || []).filter(n =>
    String(n.studentId) === String(aluno_id) &&
    n.read === false
  ).length;
}


/**
 * AÇÕES DE COMUNICADOS
 */

// Publicar comunicado

function publishAnnouncement() {
  const d = data();

  const title = document.getElementById('announcementTitle').value.trim();
  const message = document.getElementById('announcementMessage').value.trim();
  const audience = document.getElementById('announcementAudience').value;

  if (!title || !message) {
    showAlert('Preencha o título e a mensagem!', '#F59E0B', '#f8a413');
    return;
  }

  const user = JSON.parse(sessionStorage.getItem('eduUser') || 'null');

  const announcement = {
    id: 'com_' + Date.now(),
    title,
    message,
    audience,
    author: user?.name || 'Coordenação',
    authorId: user?.id || null,
    date: new Date().toISOString()
  };

  if (!Array.isArray(d.announcements)) {
    d.announcements = [];
  }

  d.announcements.unshift(announcement);

  save(d);

  showAlert('Comunicado publicado com sucesso!', '#10B981', '#059669');

  page();
}



function deleteAnnouncement(id) {
  if (!confirm('Deseja realmente excluir este comunicado?')) return;

  const d = data();

  d.announcements = (d.announcements || [])
    .filter(a => String(a.id) !== String(id));

  save(d);

  showAlert(
    'Comunicado excluído com sucesso!',
    '#10B981',
    '#059669'
  );

  page();
}


let announcementToDelete = null;

function openDeleteAnnouncement(id) {
  announcementToDelete = id;

  document
    .getElementById('deleteAnnouncementModal')
    .classList.add('active');
}

function closeDeleteAnnouncement() {
  announcementToDelete = null;

  document
    .getElementById('deleteAnnouncementModal')
    .classList.remove('active');
}

function confirmDeleteAnnouncement() {
  if (!announcementToDelete) return;

  const d = data();

  d.announcements = (d.announcements || [])
    .filter(a => String(a.id) !== String(announcementToDelete));

  save(d);

  announcementToDelete = null;

  showAlert(
    'Comunicado excluído com sucesso!',
    '#10B981',
    '#059669'
  );

  page();
}


function renderAnnouncements(d) {
  const announcements = d.announcements || [];

  if (!announcements.length) {
    return `
      <div class="announcement-empty">
        <span>📢</span>
        <h4>Nenhum comunicado por enquanto</h4>
        <p>Quando você publicar um comunicado, ele aparecerá aqui.</p>
      </div>
    `;
  }

  const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, char => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[char]);

  const audiences = {
    todos: 'Todos',
    alunos: 'Alunos',
    professores: 'Professores'
  };

  return `
    <div class="announcement-list-header">
      <h3 class="section-title">Comunicados publicados</h3>
      <span class="announcement-count">${announcements.length}</span>
    </div>

    <div class="announcement-list">

      ${announcements.map(a => `
        <div class="announcement-item announcement-view-item">

          <div class="announcement-item-icon">📢</div>

          <div class="announcement-item-content">

            <div class="announcement-item-heading">
              <h4>${escapeHTML(a.title)}</h4>

              <span class="announcement-tag">
                ${audiences[a.audience] || 'Geral'}
              </span>
            </div>

            <div class="announcement-message">
              <p>${escapeHTML(a.message)}</p>
            </div>

            <div class="announcement-item-meta">
              <span>
                ${a.date ? new Date(a.date).toLocaleDateString('pt-BR') : 'Sem data'}
              </span>
              <span>·</span>
              <span>${escapeHTML(a.author || 'Coordenação')}</span>
            </div>

            <button
              type="button"
              class="announcement-expand"
              onclick="toggleAnnouncement(this)"
            >
              Ver mais <span>⌄</span>
            </button>

          </div>

          <button
            type="button"
            class="announcement-delete"
            onclick="openDeleteAnnouncement(this.dataset.id)"
            data-id="${escapeHTML(a.id)}"
            title="Excluir comunicado"
            aria-label="Excluir comunicado"
          >
            🗑
          </button>

        </div>
      `).join('')}

    </div>
  `;
}

window.toggleAnnouncement = function(button) {
  const item = button.closest('.announcement-view-item');

  if (!item) return;

  item.classList.toggle('expanded');

  const expanded = item.classList.contains('expanded');

  button.innerHTML = expanded
    ? 'Ver menos <span>⌃</span>'
    : 'Ver mais <span>⌄</span>';
};
// ABRIR MODAL
window.openDeleteAnnouncement = function(id) {
  const modal = document.getElementById('deleteAnnouncementModal');

  if (!modal) {
    console.error('Modal de exclusão não encontrado!');
    return;
  }

  modal.dataset.id = id;
  modal.classList.add('active');
};

// FECHAR MODAL
window.closeDeleteAnnouncement = function() {
  const modal = document.getElementById('deleteAnnouncementModal');

  if (modal) {
    modal.classList.remove('active');
    delete modal.dataset.id;
  }
};

// CONFIRMAR EXCLUSÃO
window.confirmDeleteAnnouncement = function() {
  const modal = document.getElementById('deleteAnnouncementModal');

  if (!modal || !modal.dataset.id) return;

  const id = modal.dataset.id;
  const d = data();

  d.announcements = (d.announcements || []).filter(
    a => String(a.id) !== String(id)
  );

  save(d);

  modal.classList.remove('active');
  delete modal.dataset.id;

  showAlert(
    'Comunicado excluído com sucesso!',
    '#10B981',
    '#059669'
  );

  page();
};

function renderAnnouncementsView(d, role) {
  const announcements = (d.announcements || []).filter(a =>
    a.audience === 'todos' || a.audience === role
  );

  const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, char => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[char]);

  if (!announcements.length) {
    return `
      <div class="announcement-empty">
        <span>📢</span>
        <h4>Nenhum comunicado disponível</h4>
        <p>Quando a coordenação publicar um comunicado para você, ele aparecerá aqui.</p>
      </div>
    `;
  }

  return `
    <div class="announcement-list">

      ${announcements.map(a => `
        <div class="announcement-item announcement-view-item">

          <div class="announcement-item-icon">📢</div>

          <div class="announcement-item-content">

            <div class="announcement-item-heading">
              <h4>${escapeHTML(a.title)}</h4>

              <span class="announcement-tag">
                ${a.audience === 'todos' ? 'Todos' : role === 'alunos' ? 'Alunos' : 'Professores'}
              </span>
            </div>

            <div class="announcement-message">
              <p>${escapeHTML(a.message)}</p>
            </div>

            <div class="announcement-item-meta">
              <span>
                ${a.date ? new Date(a.date).toLocaleDateString('pt-BR') : 'Sem data'}
              </span>
              <span>·</span>
              <span>${escapeHTML(a.author || 'Coordenação')}</span>
            </div>

            <button
              type="button"
              class="announcement-expand"
              onclick="toggleAnnouncement(this)"
            >
              Ver mais
              <span>⌄</span>
            </button>

          </div>

        </div>
      `).join('')}

    </div>
  `;
}

// EXPANDIR E RECOLHER COMUNICADO
window.toggleAnnouncement = function(button) {
  const item = button.closest('.announcement-view-item');

  if (!item) return;

  item.classList.toggle('expanded');

  const expanded = item.classList.contains('expanded');

  button.innerHTML = expanded
    ? 'Ver menos <span>⌃</span>'
    : 'Ver mais <span>⌄</span>';
};
