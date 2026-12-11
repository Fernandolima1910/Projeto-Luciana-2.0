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