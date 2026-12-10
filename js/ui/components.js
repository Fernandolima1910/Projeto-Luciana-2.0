<<<<<<< Updated upstream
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
    alunos: 'Cadastro de alunos',
    indicadores: 'Indicadores acadêmicos',
    solicitacoes: 'Solicitações de documentos'
  })[p] || 'EduManager';
}

function navFor(r, a) {
  const items = r === 'aluno'
    ? [['inicio', 'Visão geral'], ['boletim', 'Meu boletim'], ['notificacoes', 'Notificações'], ['documentos', 'Solicitar documentos']]
    : r === 'professor'
    ? [['inicio', 'Visão geral'], ['turmas', 'Minhas turmas'], ['notas', 'Lançamento de notas'], ['frequencia', 'Frequência']]
    : [['inicio', 'Visão geral'], ['alunos', 'Cadastro de alunos'], ['indicadores', 'Indicadores acadêmicos'], ['solicitacoes', 'Solicitações']];

  return items.map(([p, t]) => `<a class="${a === p ? 'active' : ''}" href="portal.html#${p}">${t}</a>`).join('');
}

function shell(user, active, content) {
  document.body.innerHTML = `
  <div class="app">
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
=======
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
    alunos: 'Cadastro de alunos',
    indicadores: 'Indicadores acadêmicos',
    solicitacoes: 'Solicitações de documentos'
  })[p] || 'EduManager';
}

function navFor(r, a) {
  const items = r === 'aluno'
    ? [['inicio', 'Visão geral'], ['boletim', 'Meu boletim'], ['notificacoes', 'Notificações'], ['documentos', 'Solicitar documentos']]
    : r === 'professor'
    ? [['inicio', 'Visão geral'], ['turmas', 'Minhas turmas'], ['notas', 'Lançamento de notas'], ['frequencia', 'Frequência']]
    : [['inicio', 'Visão geral'], ['alunos', 'Cadastro de alunos'], ['indicadores', 'Indicadores acadêmicos'], ['solicitacoes', 'Solicitações']];

  return items.map(([p, t]) => `<a class="${a === p ? 'active' : ''}" href="portal.html#${p}">${t}</a>`).join('');
}

function shell(user, active, content) {
  document.body.innerHTML = `
  <div class="app">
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
>>>>>>> Stashed changes
}