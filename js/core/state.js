<<<<<<< Updated upstream
/**
 * ESTADO E PERSISTÊNCIA (BANCO LOCAL)
 * Centraliza o localStorage, dados iniciais (mock) e variáveis de filtro das telas.
 */

const KEY = 'edumanager_unificado_v1';

// Atalho global para buscar elementos no DOM
const $ = s => document.querySelector(s);

// Dados iniciais criados automaticamente no primeiro acesso
const initial = {
  students: [
    { id: '202503', name: 'Fagner Oliveira Costa', course: 'Desenvolvimento Web Mobile', class: 'DWM-N1', n1: 9, n2: 8.5, n3: 9.5, absences: 1 },
    { id: '202501', name: 'Ana Clara Ferreira', course: 'Desenvolvimento Web Mobile', class: 'DWM-N1', n1: 8.5, n2: 9, n3: 8, absences: 2 },
    { id: '202505', name: 'Gustavo Henrique Souza', course: 'Desenvolvimento Web Mobile', class: 'DWM-N1', n1: 6, n2: 5.5, n3: 6.5, absences: 9 },
    { id: '202521', name: 'Beatriz Gomes Teixeira', course: 'Marketing e Mídias Sociais', class: 'MKT-M1', n1: 8.5, n2: 8, n3: 9, absences: 2 }
  ],
  notices: [
    { title: 'Boletim atualizado', detail: 'Uma nova nota foi disponibilizada em Desenvolvimento Web Mobile.', date: '06/12/2026' },
    { title: 'Atenção à frequência', detail: 'Acompanhe seu percentual de presença para evitar atingir o limite de faltas.', date: '05/12/2026' }
  ],
  requests: [],
  audit: []
};

// Avaliações criadas por padrão para cada turma
const defaultAssessments = [
  { id: 'n1', name: 'Nota 1', weight: 1 },
  { id: 'n2', name: 'Nota 2', weight: 1 },
  { id: 'n3', name: 'Atividade prática', weight: 1 }
];

// Estado temporário da interface (mantém filtros selecionados ao re-renderizar)
let frequencySelectedClass = '';
let gradeSelectedClass = '';
let frequencyDate = '2026-12-06';
let frequencySearch = '';
let abonoStudentId = null;

/**
 * Lê os dados do localStorage, garante que nenhum campo venha undefined e salva.
 */
function data() {
  let d = JSON.parse(localStorage.getItem(KEY) || 'null');
  if (!d) {
    d = JSON.parse(JSON.stringify(initial));
  }

  d.students = d.students || [];
  d.notices = d.notices || [];
  d.requests = d.requests || [];
  d.audit = d.audit || [];
  d.assessments = d.assessments || {};

  // Garante que cada turma tenha sua lista de avaliações configurada
  const classes = [...new Set(d.students.map(s => s.class).filter(c => c && c !== '—'))];
  classes.forEach(className => {
    if (!d.assessments[className]) {
      d.assessments[className] = JSON.parse(JSON.stringify(defaultAssessments));
    }
  });

  // Compatibilidade: migra campos soltos (n1, n2, n3) para o objeto grades
  d.students.forEach(s => {
    s.grades = s.grades || {};
    if (s.grades.n1 === undefined && s.n1 !== undefined) s.grades.n1 = s.n1;
    if (s.grades.n2 === undefined && s.n2 !== undefined) s.grades.n2 = s.n2;
    if (s.grades.n3 === undefined && s.n3 !== undefined) s.grades.n3 = s.n3;
    s.absences = Number(s.absences) || 0;
  });

  save(d);
  return d;
}

/**
 * Persiste o objeto completo no localStorage.
 */
function save(d) {
  localStorage.setItem(KEY, JSON.stringify(d));
=======
/**
 * ESTADO E PERSISTÊNCIA (BANCO LOCAL)
 * Centraliza o localStorage, dados iniciais (mock) e variáveis de filtro das telas.
 */

const KEY = 'edumanager_unificado_v1';

// Atalho global para buscar elementos no DOM
const $ = s => document.querySelector(s);

// Dados iniciais criados automaticamente no primeiro acesso
const initial = {
  students: [
    { id: '202503', name: 'Fagner Oliveira Costa', course: 'Desenvolvimento Web Mobile', class: 'DWM-N1', n1: 9, n2: 8.5, n3: 9.5, absences: 1 },
    { id: '202501', name: 'Ana Clara Ferreira', course: 'Desenvolvimento Web Mobile', class: 'DWM-N1', n1: 8.5, n2: 9, n3: 8, absences: 2 },
    { id: '202505', name: 'Gustavo Henrique Souza', course: 'Desenvolvimento Web Mobile', class: 'DWM-N1', n1: 6, n2: 5.5, n3: 6.5, absences: 9 },
    { id: '202521', name: 'Beatriz Gomes Teixeira', course: 'Marketing e Mídias Sociais', class: 'MKT-M1', n1: 8.5, n2: 8, n3: 9, absences: 2 }
  ],
  notices: [
    { title: 'Boletim atualizado', detail: 'Uma nova nota foi disponibilizada em Desenvolvimento Web Mobile.', date: '06/12/2026' },
    { title: 'Atenção à frequência', detail: 'Acompanhe seu percentual de presença para evitar atingir o limite de faltas.', date: '05/12/2026' }
  ],
  requests: [],
  audit: []
};

// Avaliações criadas por padrão para cada turma
const defaultAssessments = [
  { id: 'n1', name: 'Nota 1', weight: 1 },
  { id: 'n2', name: 'Nota 2', weight: 1 },
  { id: 'n3', name: 'Atividade prática', weight: 1 }
];

// Estado temporário da interface (mantém filtros selecionados ao re-renderizar)
let frequencySelectedClass = '';
let gradeSelectedClass = '';
let frequencyDate = '2026-12-06';
let frequencySearch = '';
let abonoStudentId = null;

/**
 * Lê os dados do localStorage, garante que nenhum campo venha undefined e salva.
 */
function data() {
  let d = JSON.parse(localStorage.getItem(KEY) || 'null');
  if (!d) {
    d = JSON.parse(JSON.stringify(initial));
  }

  d.students = d.students || [];
  d.notices = d.notices || [];
  d.requests = d.requests || [];
  d.audit = d.audit || [];
  d.assessments = d.assessments || {};

  // Garante que cada turma tenha sua lista de avaliações configurada
  const classes = [...new Set(d.students.map(s => s.class).filter(c => c && c !== '—'))];
  classes.forEach(className => {
    if (!d.assessments[className]) {
      d.assessments[className] = JSON.parse(JSON.stringify(defaultAssessments));
    }
  });

  // Compatibilidade: migra campos soltos (n1, n2, n3) para o objeto grades
  d.students.forEach(s => {
    s.grades = s.grades || {};
    if (s.grades.n1 === undefined && s.n1 !== undefined) s.grades.n1 = s.n1;
    if (s.grades.n2 === undefined && s.n2 !== undefined) s.grades.n2 = s.n2;
    if (s.grades.n3 === undefined && s.n3 !== undefined) s.grades.n3 = s.n3;
    s.absences = Number(s.absences) || 0;
  });

  save(d);
  return d;
}

/**
 * Persiste o objeto completo no localStorage.
 */
function save(d) {
  localStorage.setItem(KEY, JSON.stringify(d));
>>>>>>> Stashed changes
}