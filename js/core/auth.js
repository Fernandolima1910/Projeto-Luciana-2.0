/**
 * AUTENTICAÇÃO E SESSÃO
 */

const users = {
  professor: {
    user: 'professor',
    pass: '1234',
    name: 'Prof. Luciana Alves',
    role: 'professor'
  },

  coordenador: {
    user: 'coordenador',
    pass: '1234',
    name: 'Coordenação Escolar',
    role: 'coordenador'
  }
};

function login() {
  const role = $('#role').value;
  const u = $('#user').value.trim();
  const p = $('#pass').value;

  const d = data();
  let found = null;

  // Login de professor e coordenador
  if (role === 'professor' || role === 'coordenador') {
    const fixedUser = users[role];

    if (u === fixedUser.user && p === fixedUser.pass) {
      found = fixedUser;
    }
  }

  // Login dos alunos cadastrados
  if (role === 'aluno') {
    const student = (d.students || []).find(s =>
      String(s.id) === String(u) &&
      String(s.password) === String(p) && p ==='1234'
    );

    if (student) {
      found = {
        id: student.id,
        user: String(student.id),
        name: student.name,
        pass: 1234,
        role: 'aluno'
      };
    }
  }

  if (!found) {
    $('#loginError').textContent =
      'Matrícula, usuário ou senha inválidos.';
    return;
  }

  sessionStorage.setItem('eduUser', JSON.stringify(found));

  location.href = 'portal.html';
}

function logout() {
  sessionStorage.removeItem('eduUser');
  location.href = 'index.html';
}

// Vincula o formulário de login
if ($('#loginForm')) {
  $('#loginForm').addEventListener('submit', e => {
    e.preventDefault();
    login();
  });
}