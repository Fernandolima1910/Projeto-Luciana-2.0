
/**
 * FILTROS ACADÊMICOS COMPARTILHADOS
 * Funções utilizadas pela coordenação e pelos professores.
 */

// Retorna os cursos cadastrados.
function getAcademicCourses(d) {
    return Array.isArray(d.courses) ? d.courses : [];
}

// Retorna as turmas vinculadas a determinado curso.
function getAcademicClasses(d, courseId = '') {
    const classes = Array.isArray(d.classes) ? d.classes : [];

    if (!courseId) {
        return classes;
    }

    return classes.filter(classItem =>
        String(classItem.courseId) === String(courseId)
    );
}

// Retorna as disciplinas vinculadas a determinado curso.
function getAcademicSubjects(d, courseId = '') {
    const subjects = Array.isArray(d.subjects) ? d.subjects : [];

    if (!courseId) {
        return subjects;
    }

    return subjects.filter(subject =>
        String(subject.courseId) === String(courseId)
    );
}

// Retorna os alunos de um curso ou de uma turma.
function getAcademicStudents(d, courseId = '', className = '') {
    let students = Array.isArray(d.students) ? d.students : [];

    if (className) {
        students = students.filter(student =>
            student.class === className
        );
    } else if (courseId) {
        const course = getAcademicCourses(d).find(item =>
            String(item.id) === String(courseId)
        );

        if (!course) {
            return [];
        }

        students = students.filter(student =>
            student.course === course.name
        );
    }

    // Se curso e turma foram informados, verifica também
    // se a turma realmente pertence ao curso selecionado.
    if (courseId && className) {
        const classItem = getAcademicClasses(d, courseId).find(item =>
            item.name === className
        );

        if (!classItem) {
            return [];
        }
    }

    return students;
}
