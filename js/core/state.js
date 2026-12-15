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
  courses: [
    {
      id: 'curso-1',
      name: 'Desenvolvimento Web Mobile'
    },
    {
      id: 'curso-2',
      name: 'Marketing e Mídias Sociais'
    }
  ],

  subjects: [
    {
      id: 'disciplina-1',
      name: 'Análise e Levantamento de Requisitos',
      courseId: 'curso-1'
    },
    {
      id: 'disciplina-2',
      name: 'Programação Mobile',
      courseId: 'curso-1'
    },
    {
      id: 'disciplina-3',
      name: 'Estratégia Digital e Métricas',
      courseId: 'curso-2'
    },
    {
      id: 'disciplina-4',
      name: 'Gestão de Conteúdo',
      courseId: 'curso-2'
    }
  ],

  classes: [
    {
      id: 'DWM-N1',
      name: 'DWM-N1',
      courseId: 'curso-1'
    },
    {
      id: 'MKT-M1',
      name: 'MKT-M1',
      courseId: 'curso-2'
    }
  ],
  notices: [
    { title: 'Boletim atualizado', detail: 'Uma nova nota foi disponibilizada em Desenvolvimento Web Mobile.', date: '06/12/2026' },
    { title: 'Atenção à frequência', detail: 'Acompanhe seu percentual de presença para evitar atingir o limite de faltas.', date: '05/12/2026' }
  ],
  requests: [],
  
  audit: [],

  // Cadastro dos professores
  teachers: [],

  // Disciplinas e turmas atribuídas a cada professor
  teacherAssignments: [],
  
  // Horários semanais definidos pela coordenação
  timetable: [],

  // Planos de curso cadastrados pelos professores
  coursePlans: [],

  // Planos de aula cadastrados pelos professores
  lessonPlans: []
};

// Avaliações criadas por padrão para cada turma
const defaultAssessments = [
  { id: 'n1', name: 'Nota 1', weight: 1 },
  { id: 'n2', name: 'Nota 2', weight: 1 },
  { id: 'n3', name: 'Atividade prática', weight: 1 }
];

// Estado temporário da interface (mantém filtros selecionados ao re-renderizar)
let frequencySelectedClass = '';
let frequencySelectedSubject = '';

let gradeSelectedCourse = '';
let gradeSelectedClass = '';
let gradeSelectedSubject = '';

// Filtros da tela de planos de curso.
let coursePlanSelectedCourse = '';
let coursePlanSelectedClass = '';
let coursePlanSelectedSubject = '';

// Filtros da tela de planos de aula.
let lessonPlanSelectedDate = '';
let lessonPlanSelectedTimetable = '';

// Filtros dos indicadores acadêmicos da coordenação.
let coordSelectedCourse = '';
let coordSelectedClass = '';
let coordSelectedSubject = '';

// Turma selecionada na organização da grade semanal.
let timetableSelectedClass = '';

function frequencyData() {
  const date = new Date();
  if(date.getDay() === 0){
    date.setDate(date.getDate() + 1);
  }
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

let frequencyDate = frequencyData();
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
  d.teachers = Array.isArray(d.teachers) ? d.teachers : [];
  d.teacherAssignments = Array.isArray(d.teacherAssignments) ? d.teacherAssignments : [];
  d.timetable = Array.isArray(d.timetable) ? d.timetable : [];
  d.coursePlans = Array.isArray(d.coursePlans) ? d.coursePlans : [];
  d.lessonPlans = Array.isArray(d.lessonPlans) ? d.lessonPlans : [];
  d.assessments = d.assessments || {};

  // Migra a conta antiga da professora Luciana
  // para o novo cadastro de professores.
  const luciana = d.teachers.find(t => t.username === 'professor');

  if (!luciana) {
    d.teachers.push({
      id: 'professor-padrao',
      name: 'Prof. Luciana Alves',
      username: 'professor',
      password: '1234',
      email: ''
    });
  }

  // Garante que o histórico de chamadas seja armazenado como objeto.
  if (!d.frequencySessions || Array.isArray(d.frequencySessions)) {
      const previousSessions = Array.isArray(d.frequencySessions)
          ? d.frequencySessions
          : [];

      d.frequencySessions = {};

      // Recupera registros antigos, caso existam.
      previousSessions.forEach(session => {
          const className = session.class || session.className;

          if (!className || !session.subject || !session.date) {
              return;
          }

          const key = [className, session.subject, session.date].join('_');

          d.frequencySessions[key] = {
              ...session,
              class: className
          };
      });
  }

  // Garante a existência das estruturas acadêmicas
  if (!Array.isArray(d.courses)) {
    const courseNames = [
      ...new Set([
        ...Object.keys(classSubjects),
        ...d.students.map(s => s.course).filter(Boolean)
      ])
    ];

    d.courses = courseNames.map((name, index) => ({
      id: `curso-${index + 1}`,
      name
    }));
  }

  // Recupera as disciplinas dos cursos existentes
  if (!Array.isArray(d.subjects)) {
    d.subjects = [];

    let subjectIndex = 1;

    d.courses.forEach(course => {
      const subjects = classSubjects[course.name] || [];

      subjects.forEach(subjectName => {
        d.subjects.push({
          id: `disciplina-${subjectIndex++}`,
          name: subjectName,
          courseId: course.id
        });
      });
    });
  }

  // Recupera as turmas já vinculadas aos alunos
  if (!Array.isArray(d.classes)) {
    const classMap = new Map();

    d.students.forEach(student => {
      if (!student.class || student.class === '—') return;

      const course = d.courses.find(
        c => c.name === student.course
      );

      if (!course) return;

      if (!classMap.has(student.class)) {
        classMap.set(student.class, {
          id: student.class,
          name: student.class,
          courseId: course.id
        });
      }
    });

    d.classes = [...classMap.values()];
  }

  // Define senha padrão para alunos que ainda não possuem senha
  d.students.forEach(s => {
    if (!s.password) {
      s.password = '1234';
    }
  });

  // Identifica todas as turmas existentes
  const classNames = new Set([
    ...d.classes.map(c => c.name),
    ...d.students
      .map(s => s.class)
      .filter(c => c && c !== '—')
  ]);
  
  // Garante avaliações para cada turma e preserva as avaliações existentes.
  classNames.forEach(className => {

    // Cria as avaliações padrão somente se a turma ainda não possuir avaliações.
    if (!Array.isArray(d.assessments[className])) {
      d.assessments[className] =
        JSON.parse(JSON.stringify(defaultAssessments));
    }

    // Identifica avaliações que ainda não possuem disciplina vinculada.
    d.assessments[className].forEach(assessment => {

      if (assessment.subjectId === undefined || assessment.subjectId === '') {
        assessment.subjectId = null;
      }

    });

  });


  // Migra notas antigas
  d.students.forEach(s => {
    s.email = s.email || '';
    s.phone = s.phone || '';
    s.address = s.address || '';
    s.grades = s.grades || {};

    if (s.grades.n1 === undefined && s.n1 !== undefined)
      s.grades.n1 = s.n1;

    if (s.grades.n2 === undefined && s.n2 !== undefined)
      s.grades.n2 = s.n2;

    if (s.grades.n3 === undefined && s.n3 !== undefined)
      s.grades.n3 = s.n3;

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
}

//Dados das turmas e disciplinas
const classSubjects = {
  'Desenvolvimento Web Mobile': ['Análise e Levantamento de Requisitos', 'Programação Mobile'],
  'Marketing e Mídias Sociais': ['Estratégia Digital e Métricas', 'Gestão de Conteúdo']
};

// Dias disponíveis para a organização da grade semanal.
const weekdays = ['Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'];