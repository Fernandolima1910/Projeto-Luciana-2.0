<<<<<<< Updated upstream
/**
 * ROTEADOR E PONTO DE ENTRADA DO PORTAL
 * Verifica se há usuário logado, lê a rota na URL (#...) e renderiza a tela correspondente.
 */

function page() {
  const user = JSON.parse(sessionStorage.getItem('eduUser') || 'null');
  if (!user) {
    location.href = 'index.html';
    return;
  }

  const p = location.hash.slice(1) || 'inicio';
  const d = data();
  let html = '';

  if (user.role === 'aluno') html = studentPage(p, d, user);
  else if (user.role === 'professor') html = teacherPage(p, d);
  else html = coordPage(p, d);

  shell(user, p, html);
}

// Executa automaticamente quando estiver no portal.html
if (location.pathname.endsWith('portal.html')) {
  data();
  page();
  window.addEventListener('hashchange', page);
=======
/**
 * ROTEADOR E PONTO DE ENTRADA DO PORTAL
 * Verifica se há usuário logado, lê a rota na URL (#...) e renderiza a tela correspondente.
 */

function page() {
  const user = JSON.parse(sessionStorage.getItem('eduUser') || 'null');
  if (!user) {
    location.href = 'index.html';
    return;
  }

  const p = location.hash.slice(1) || 'inicio';
  const d = data();
  let html = '';

  if (user.role === 'aluno') html = studentPage(p, d, user);
  else if (user.role === 'professor') html = teacherPage(p, d);
  else html = coordPage(p, d);

  shell(user, p, html);
}

// Executa automaticamente quando estiver no portal.html
if (location.pathname.endsWith('portal.html')) {
  data();
  page();
  window.addEventListener('hashchange', page);
>>>>>>> Stashed changes
}