/**
 * COMPONENTES DE INTERFACE (UI)
 * Monta o layout fixo (sidebar + topbar) e os componentes visuais reutilizáveis.
 * DICA: Ao criar uma nova tela, registre o título em pageTitle() e o link em navFor().
 */

function labelRole(r) {
  return r === 'aluno' ? 'Aluno' : r === 'professor' ? 'Professor' : 'Coordenador';
}

function pageTitle(p) {
  return ({
    inicio: 'Visão geral',
    boletim: 'Meu boletim',
    notificacoes: 'Notificações',
    documentos: 'Solicitação de documentos',
    turmas: 'Minhas turmas',
    notas: 'Lançamento de notas',
    frequencia: 'Controle de frequência',
    'plano-curso': 'Plano de curso',
    'plano-aula': 'Plano de aula',
    alunos: 'Cadastro de alunos',
    indicadores: 'Indicadores acadêmicos',
    solicitacoes: 'Solicitações de documentos'
  })[p] || 'EduManager';
}


function navFor(r, a) {
  const user = JSON.parse(sessionStorage.getItem('eduUser') || 'null');
  const aluno_id = user?.id;

  const unread = r === 'aluno'
    ? noticesNoRead(aluno_id)
    : 0;

  const announcementUnread = 
    r === 'aluno' || r === 'professor'
      ? announcementsNoRead(user, r === 'aluno' ? 'alunos' : 'professores')
      : 0;

  const items = r === 'aluno'
    ? [
        ['inicio', 'Visão geral'],
        ['boletim', 'Meu boletim'],
        ['comunicado', `Comunicados ${announcementUnread > 0 ? `<span class="notification-count">${announcementUnread}</span>` : ''}`],
        ['notificacoes', `Notificações ${unread > 0 ? `<span class="notification-count">${unread}</span>` : ''}`],
        ['documentos', 'Solicitações']
      ]
    : r === 'professor'
    ? [
        ['inicio', 'Visão geral'],
        ['comunicado', `Comunicados ${announcementUnread > 0 ? `<span class="notification-count">${announcementUnread}</span>` : ''}`],
        ['turmas', 'Minhas turmas'],
        ['notas', 'Lançamento de notas'],
        ['frequencia', 'Frequência'],
        ['plano-curso', 'Plano de curso'],
        ['plano-aula', 'Plano de aula']
      ]
    : [
        ['inicio', 'Visão geral'],
        ['comunicados', 'Criar Comunicado'],
        ['alunos', 'Cadastro de alunos'],
        ['indicadores', 'Indicadores acadêmicos'],
        ['cursos', 'Cadastro de Turmas/Cursos'],
        ['professores', 'Gerenciar Professores'],
        ['solicitacoes', 'Solicitações']
      ];

  return items.map(([p, t]) =>
    `<a class="${a === p ? 'active' : ''}" href="portal.html#${p}">${t}</a>`
  ).join('');
}


function shell(user, active, content) {
  document.body.innerHTML = `
  <div class="app">
    <div id="alert-container"></div>
    <aside class="sidebar" id="sidebar">
      <div>
        <div class="side-brand">
          <span class="brand-mark">E</span>
          EduManager
        </div>
        <div class="nav-title">MENU PRINCIPAL</div>
        <nav class="nav">${navFor(user.role, active)}</nav>
      </div>
      <div class="side-bottom"><b>${user.name}</b><br>
        <span>${labelRole(user.role)}</span>
        <button class="btn outline" onclick="logout()">Sair do sistema</button>
      </div>
    </aside>
    <main class="main">
      <header class="topbar">
        <div>
          <button class="btn outline mobile-menu" onclick="document.querySelector('#sidebar').classList.toggle('open')">☰</button>
          <b>${pageTitle(active)}</b>
        </div>
        <span>EduManager • Ambiente demonstrativo</span>
      </header>
      <section class="content">
        ${content}
      </section>
    </main>
  </div>`;
}

function head(title, sub, action = '') {
  return `
  <div class="page-head">
    <div>
      <h1>${title}</h1>
      <p>${sub}</p>
    </div>${action}
  </div>`;
}

function kpi(label, value, sub = '') {
  return `
  <article class="card">
    <div class="k-label">${label}</div>
    <div class="k-value">${value}</div>
    <div class="k-sub">${sub}</div>
  </article>`;
}

function showAlert(mensagem, color, collorBord = "rgba(13, 158, 0, 0.801)") {
    const container = document.getElementById('alert-container');

    if (!container) return;

    const alert = document.createElement('div');

    alert.className = 'alert';
    alert.textContent = mensagem;
    alert.style.backgroundColor = color + 'CC';
    alert.style.borderLeftColor = collorBord;

    container.appendChild(alert);

    setTimeout(() => {
        alert.classList.add('hide');

        setTimeout(() => {
            alert.remove();
        }, 300);

    }, 5000);
}

function announcementsNoRead(user, role) {
  if (!user || !user.id) return 0;

  const d = data();

  const readIds = d.announcementReads?.[user.id] || [];

  return (d.announcements || []).filter(a =>
    (a.audience === 'todos' || a.audience === role) &&
    !readIds.includes(String(a.id))
  ).length;
}

function markAnnouncementsAsRead(user, role) {
  if (!user || !user.id) return;

  const d = data();

  if (!d.announcementReads) {
    d.announcementReads = {};
  }

  const readIds = d.announcementReads[user.id] || [];

  const visibleIds = (d.announcements || [])
    .filter(a => a.audience === 'todos' || a.audience === role)
    .map(a => String(a.id));

  d.announcementReads[user.id] = [
    ...new Set([...readIds, ...visibleIds])
  ];

  save(d);
}
