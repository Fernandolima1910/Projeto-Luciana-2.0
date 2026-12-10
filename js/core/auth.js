<<<<<<< Updated upstream
/**
 * AUTENTICAÇÃO E SESSÃO
 * Valida login na index.html e gerencia a sessão no sessionStorage.
 */

const users = {
  aluno: { user: 'aluno', pass: '1234', name: 'Fagner Oliveira Costa', role: 'aluno' },
  professor: { user: 'professor', pass: '1234', name: 'Prof. Luciana Alves', role: 'professor' },
  coordenador: { user: 'coordenador', pass: '1234', name: 'Coordenação Escolar', role: 'coordenador' }
};

function login() {
  const role = $('#role').value;
  const u = $('#user').value.trim().toLowerCase();
  const p = $('#pass').value;
  const found = users[role];

  if (u !== found.user || p !== found.pass) {
    $('#loginError').textContent = 'Usuário ou senha inválidos para o perfil selecionado.';
    return;
  }

  sessionStorage.setItem('eduUser', JSON.stringify(found));
  location.href = 'portal.html';
}

function logout() {
  sessionStorage.removeItem('eduUser');
  location.href = 'index.html';
}

// Só vincula o submit se estiver na página de login
if ($('#loginForm')) {
  $('#loginForm').addEventListener('submit', e => {
    e.preventDefault();
    login();
  });
=======
/**
 * AUTENTICAÇÃO E SESSÃO
 * Valida login na index.html e gerencia a sessão no sessionStorage.
 */

const users = {
  aluno: { user: 'aluno', pass: '1234', name: 'Fagner Oliveira Costa', role: 'aluno' },
  professor: { user: 'professor', pass: '1234', name: 'Prof. Luciana Alves', role: 'professor' },
  coordenador: { user: 'coordenador', pass: '1234', name: 'Coordenação Escolar', role: 'coordenador' }
};

function login() {
  const role = $('#role').value;
  const u = $('#user').value.trim().toLowerCase();
  const p = $('#pass').value;
  const found = users[role];

  if (u !== found.user || p !== found.pass) {
    $('#loginError').textContent = 'Usuário ou senha inválidos para o perfil selecionado.';
    return;
  }

  sessionStorage.setItem('eduUser', JSON.stringify(found));
  location.href = 'portal.html';
}

function logout() {
  sessionStorage.removeItem('eduUser');
  location.href = 'index.html';
}

// Só vincula o submit se estiver na página de login
if ($('#loginForm')) {
  $('#loginForm').addEventListener('submit', e => {
    e.preventDefault();
    login();
  });
>>>>>>> Stashed changes
}