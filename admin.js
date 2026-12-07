(() => {
  const config = window.SUPABASE_CONFIG || {};
  const buckets = window.SUPABASE_BUCKETS || {};
  const loginView = document.getElementById('loginView');
  const appView = document.getElementById('appView');
  const loginForm = document.getElementById('loginForm');
  const loginMessage = document.getElementById('loginMessage');
  const globalMessage = document.getElementById('globalMessage');

  const requiredIds = ['loginView','appView','loginForm','loginMessage'];
  if (requiredIds.some(id => !document.getElementById(id))) return;

  if (!window.supabase || !config.url || !config.publishableKey || config.publishableKey.includes('ВСТАВЬ_СЮДА')) {
    showMessage(loginMessage, 'Сначала вставь Publishable key в файл supabase-config.js. Это публичный ключ проекта, не Secret key.', 'error');
    return;
  }

  const db = window.supabase.createClient(config.url, config.publishableKey);
  let currentUser = null;
  let nominations = [];
  let candidates = [];
  let votes = [];
  let voteHistory = [];
  let siteSettings = { voting_open: false };
  let selectedCandidateId = null;
  let selectedNominationId = null;

  const $ = (id) => document.getElementById(id);
  const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  function showMessage(el, message, type='') {
    el.textContent = message;
    el.className = `notice ${type}`.trim();
    el.classList.remove('hidden');
  }
  function showGlobal(message, type='success') {
    showMessage(globalMessage, message, type);
    window.clearTimeout(showGlobal.timer);
    showGlobal.timer = window.setTimeout(() => globalMessage.classList.add('hidden'), 5000);
  }
  function setLoggedIn(value) {
    loginView.classList.toggle('hidden', value);
    appView.classList.toggle('hidden', !value);
  }
  function goTo(view) {
    document.querySelectorAll('.panel-view').forEach(panel => panel.classList.toggle('hidden', panel.dataset.panel !== view));
    document.querySelectorAll('.nav-btn').forEach(button => button.classList.toggle('active', button.dataset.view === view));
  }
  function nominationOptions(select, selectedId) {
    select.innerHTML = nominations.map(n => `<option value="${n.id}">${escapeHtml(n.title)}</option>`).join('');
    if (selectedId && nominations.some(n => n.id === selectedId)) select.value = selectedId;
  }
  function clearNominationForm() {
    $('nominationId').value = '';
    $('nominationFormTitle').textContent = 'Новая номинация';
    $('nominationTitle').value = '';
    $('nominationSlug').value = '';
    $('nominationDescription').value = '';
    $('nominationIcon').value = 'award';
    $('nominationMain').checked = false;
    $('nominationActive').checked = true;
    $('nominationOrder').value = String(nominations.length + 1);
    $('deleteNominationBtn').classList.add('hidden');
  }
  function fillNominationForm(id) {
    const n = nominations.find(item => item.id === id);
    if (!n) return clearNominationForm();
    $('nominationId').value = n.id;
    $('nominationFormTitle').textContent = 'Редактирование номинации';
    $('nominationTitle').value = n.title;
    $('nominationSlug').value = n.slug;
    $('nominationDescription').value = n.description || '';
    $('nominationIcon').value = n.icon_key || 'award';
    $('nominationMain').checked = !!n.is_main;
    $('nominationActive').checked = !!n.is_active;
    $('nominationOrder').value = String(n.sort_order ?? 100);
    $('deleteNominationBtn').classList.remove('hidden');
  }
  function renderNominationLists() {
    const list = $('nominationList');
    list.innerHTML = nominations.map(n => `<button class="list-row ${n.id === $('nominationSelect').value ? 'selected' : ''}" data-nomination-row="${n.id}"><span><span class="list-name">${escapeHtml(n.title)}</span><br><span class="list-meta">${n.is_active ? 'Показывается' : 'Скрыта'} · ${n.is_main ? 'Главная' : 'Обычная'}</span></span><small>${n.sort_order}</small></button>`).join('') || '<div class="empty-state">Номинаций пока нет.</div>';
    list.querySelectorAll('[data-nomination-row]').forEach(button => button.addEventListener('click', () => {
      $('nominationSelect').value = button.dataset.nominationRow;
      fillNominationForm(button.dataset.nominationRow);
      renderNominationLists();
    }));
  }
  function renderCandidateList() {
    const nominationId = $('candidateNominationSelect').value;
    const ownCandidates = candidates.filter(c => c.nomination_id === nominationId);
    $('candidateList').innerHTML = ownCandidates.map(c => `<button class="list-row ${c.id === selectedCandidateId ? 'selected' : ''}" data-candidate-row="${c.id}"><span><span class="list-name">${escapeHtml(c.display_name)}</span><br><span class="list-meta">${escapeHtml(c.candidate_type)} · ${c.is_active ? 'Активен' : 'Скрыт'}</span></span><small>✎</small></button>`).join('') || '<div class="empty-state">В этой номинации пока нет кандидатов.</div>';
    $('candidateList').querySelectorAll('[data-candidate-row]').forEach(button => button.addEventListener('click', () => fillCandidateForm(button.dataset.candidateRow)));
  }
  function clearCandidateForm() {
    selectedCandidateId = null;
    $('candidateId').value = '';
    $('candidateFormTitle').textContent = 'Новый кандидат';
    $('candidateName').value = '';
    $('candidateType').value = 'player';
    $('candidateAvatarUrl').value = '';
    $('candidateVideoUrl').value = '';
    $('candidateAvatarFile').value = '';
    $('candidateVideoFile').value = '';
    $('candidateActive').checked = true;
    $('candidateOrder').value = String(candidates.filter(c => c.nomination_id === $('candidateNominationSelect').value).length + 1);
    $('deleteCandidateBtn').classList.add('hidden');
    renderCandidateList();
  }
  function fillCandidateForm(id) {
    const c = candidates.find(item => item.id === id);
    if (!c) return clearCandidateForm();
    selectedCandidateId = c.id;
    $('candidateId').value = c.id;
    $('candidateFormTitle').textContent = 'Редактирование кандидата';
    $('candidateName').value = c.display_name;
    $('candidateType').value = c.candidate_type || 'player';
    $('candidateAvatarUrl').value = c.avatar_url || '';
    $('candidateVideoUrl').value = c.video_url || '';
    $('candidateAvatarFile').value = '';
    $('candidateVideoFile').value = '';
    $('candidateActive').checked = !!c.is_active;
    $('candidateOrder').value = String(c.sort_order ?? 100);
    $('deleteCandidateBtn').classList.remove('hidden');
    renderCandidateList();
  }
  async function uploadMedia(file, bucket, folder) {
    if (!file) return null;
    const safeName = file.name.normalize('NFKD').replace(/[^a-zA-Z0-9._-]+/g, '-').replace(/-+/g, '-').toLowerCase();
    const objectPath = `${folder}/${crypto.randomUUID()}-${safeName}`;
    const { error: uploadError } = await db.storage.from(bucket).upload(objectPath, file, { cacheControl: '3600', upsert: false, contentType: file.type });
    if (uploadError) throw uploadError;
    const { data } = db.storage.from(bucket).getPublicUrl(objectPath);
    return data.publicUrl;
  }
  async function refreshData() {
    const [nRes, cRes, vRes, sRes] = await Promise.all([
      db.from('nominations').select('*').order('sort_order'),
      db.from('candidates').select('*').order('sort_order'),
      db.from('votes').select('id,user_id,nomination_id,candidate_id,created_at'),
      db.from('site_settings').select('*').eq('id', 1).single()
    ]);
    for (const result of [nRes,cRes,vRes,sRes]) if (result.error) throw result.error;
    nominations = nRes.data || [];
    candidates = cRes.data || [];
    votes = vRes.data || [];
    siteSettings = sRes.data || { voting_open: false };
    $('statNominations').textContent = nominations.length;
    $('statCandidates').textContent = candidates.filter(c => c.is_active).length;
    $('statVotes').textContent = votes.length;
    $('statVoters').textContent = new Set(votes.map(v => v.user_id)).size;
    const stateText = siteSettings.voting_open ? 'ГОЛОСОВАНИЕ ОТКРЫТО' : 'ГОЛОСОВАНИЕ ЗАКРЫТО';
    $('votingStateLabel').textContent = stateText;
    $('settingsVotingLabel').textContent = stateText;
    $('votingStateLabel').className = siteSettings.voting_open ? 'voting-open' : 'voting-closed';
    $('settingsVotingLabel').className = siteSettings.voting_open ? 'voting-open' : 'voting-closed';
    $('toggleVotingBtn').textContent = siteSettings.voting_open ? 'Закрыть голосование' : 'Открыть голосование';
    $('settingsToggleVotingBtn').textContent = $('toggleVotingBtn').textContent;
    $('toggleVotingBtn').disabled = false;
    $('settingsToggleVotingBtn').disabled = false;
    nominationOptions($('nominationSelect'), $('nominationSelect').value || nominations[0]?.id);
    nominationOptions($('candidateNominationSelect'), $('candidateNominationSelect').value || nominations[0]?.id);
    nominationOptions($('resultsNominationSelect'), $('resultsNominationSelect').value || nominations[0]?.id);
    const historySelect = $('historyNominationSelect');
    const previousHistoryFilter = historySelect.value;
    historySelect.innerHTML = '<option value="">Все номинации</option>' + nominations.map(n => `<option value="${n.id}">${escapeHtml(n.title)}</option>`).join('');
    if (previousHistoryFilter && nominations.some(n => n.id === previousHistoryFilter)) historySelect.value = previousHistoryFilter;
    renderNominationLists();
    renderCandidateList();
    renderResults();
    await refreshVoteHistory();
    if ($('nominationSelect').value) fillNominationForm($('nominationSelect').value);
  }
  async function refreshVoteHistory() {
    const { data, error } = await db.rpc('admin_vote_history', { p_limit: 5000, p_offset: 0 });
    if (error) throw error;
    voteHistory = data || [];
    renderVoteHistory();
  }
  function renderVoteHistory() {
    const body = $('historyTableBody');
    if (!body) return;
    const nominationId = $('historyNominationSelect')?.value || '';
    const query = ($('historySearch')?.value || '').trim().toLowerCase();
    const filtered = voteHistory.filter(row => {
      const matchNomination = !nominationId || row.nomination_id === nominationId;
        const searchable = `${row.email || ''} ${row.candidate_name || ''} ${row.previous_candidate_name || ''} ${row.nomination_title || ''}`.toLowerCase();
      return matchNomination && (!query || searchable.includes(query));
    });
    const actionLabels = { cast: 'Проголосовал', changed: 'Изменил выбор', cancelled: 'Отменил голос' };
    const candidateLabel = row => row.action === 'changed' && row.previous_candidate_name
      ? `${row.previous_candidate_name} → ${row.candidate_name}`
      : row.candidate_name;
    $('historySummary').textContent = `Показано ${filtered.length} из ${voteHistory.length} событий. Здесь видны голоса, изменения и отмены. Email доступен только администратору.`;
    body.innerHTML = filtered.length ? filtered.map(row => `<tr><td>${escapeHtml(new Date(row.created_at).toLocaleString('ru-RU'))}</td><td>${escapeHtml(row.email || 'Email не найден')}</td><td>${escapeHtml(row.nomination_title || 'Номинация удалена')}</td><td>${escapeHtml(actionLabels[row.action] || row.action)}</td><td><strong>${escapeHtml(candidateLabel(row) || 'Кандидат удалён')}</strong></td></tr>`).join('') : '<tr><td colspan="5" class="history-empty">Пока нет событий, подходящих под фильтр.</td></tr>';
  }
  function exportVoteHistoryCsv() {
    const rows = voteHistory;
    if (!rows.length) { showGlobal('История пока пустая.', 'error'); return; }
    const quote = value => `"${String(value ?? '').replace(/"/g, '""')}"`;
    const actionLabels = { cast: 'Проголосовал', changed: 'Изменил выбор', cancelled: 'Отменил голос' };
    const candidateLabel = row => row.action === 'changed' && row.previous_candidate_name ? `${row.previous_candidate_name} → ${row.candidate_name}` : row.candidate_name;
    const lines = [['Дата','Email','Номинация','Действие','Кандидат'], ...rows.map(row => [new Date(row.created_at).toLocaleString('ru-RU'), row.email, row.nomination_title, actionLabels[row.action] || row.action, candidateLabel(row)])];
    const csv = '\uFEFF' + lines.map(line => line.map(quote).join(';')).join('\r\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a'); link.href = url; link.download = 'very-bad-awards-vote-history.csv'; link.click(); URL.revokeObjectURL(url);
  }
  async function toggleVoting() {
    const next = !siteSettings.voting_open;
    const { error } = await db.from('site_settings').update({ voting_open: next, updated_at: new Date().toISOString() }).eq('id', 1);
    if (error) throw error;
    await refreshData();
    showGlobal(next ? 'Голосование открыто.' : 'Голосование закрыто. Новые голоса больше не принимаются.');
  }
  function renderResults() {
    const nominationId = $('resultsNominationSelect').value;
    if (!nominationId) { $('resultsTable').innerHTML = '<div class="empty-state">Нет номинаций.</div>'; return; }
    const countByCandidate = new Map();
    votes.filter(v => v.nomination_id === nominationId).forEach(v => countByCandidate.set(v.candidate_id, (countByCandidate.get(v.candidate_id) || 0) + 1));
    const rows = candidates.filter(c => c.nomination_id === nominationId).map(c => ({ name:c.display_name, count:countByCandidate.get(c.id) || 0 })).sort((a,b) => b.count-a.count || a.name.localeCompare(b.name));
    const max = Math.max(1, ...rows.map(r => r.count));
    $('resultsTable').innerHTML = rows.length ? rows.map(row => `<div class="result-row"><span class="result-name">${escapeHtml(row.name)}</span><div class="bar"><span style="width:${Math.max(0, row.count/max*100)}%"></span></div><strong class="result-count">${row.count}</strong></div>`).join('') : '<div class="empty-state">В этой номинации пока нет кандидатов.</div>';
  }
  async function handleLogin(event) {
    event.preventDefault();
    const email = $('emailInput').value.trim();
    const password = $('passwordInput').value;
    showMessage(loginMessage, 'Проверяем вход…');
    const { data, error } = await db.auth.signInWithPassword({ email, password });
    if (error) { showMessage(loginMessage, error.message, 'error'); return; }
    const user = data.user;
    const { data: adminRow, error: adminError } = await db.from('admin_users').select('user_id').eq('user_id', user.id).maybeSingle();
    if (adminError || !adminRow) {
      await db.auth.signOut();
      showMessage(loginMessage, 'Аккаунт вошёл, но ему не выданы права администратора. Добавь его User UID через файл ADD_FIRST_ADMIN.sql в Supabase SQL Editor.', 'error');
      return;
    }
    currentUser = user;
    $('adminEmail').textContent = user.email || 'Администратор';
    setLoggedIn(true);
    try { await refreshData(); } catch (err) { showGlobal(`Не удалось загрузить данные: ${err.message}`, 'error'); }
  }
  async function handleLogout() {
    await db.auth.signOut();
    currentUser = null;
    setLoggedIn(false);
    $('passwordInput').value = '';
  }
  async function saveNomination(event) {
    event.preventDefault();
    const id = $('nominationId').value;
    const payload = {
      title: $('nominationTitle').value.trim(),
      slug: $('nominationSlug').value.trim().toLowerCase(),
      description: $('nominationDescription').value.trim(),
      icon_key: $('nominationIcon').value.trim() || 'award',
      is_main: $('nominationMain').checked,
      is_active: $('nominationActive').checked,
      sort_order: Number($('nominationOrder').value) || 100,
      updated_at: new Date().toISOString()
    };
    const query = id ? db.from('nominations').update(payload).eq('id', id) : db.from('nominations').insert(payload);
    const { error } = await query;
    if (error) throw error;
    await refreshData();
    showGlobal('Номинация сохранена.');
  }
  async function deleteNomination() {
    const id = $('nominationId').value;
    if (!id || !confirm('Удалить номинацию вместе со всеми кандидатами и голосами? Это действие нельзя отменить.')) return;
    const { error } = await db.from('nominations').delete().eq('id', id);
    if (error) throw error;
    clearNominationForm();
    await refreshData();
    showGlobal('Номинация удалена.');
  }
  async function saveCandidate(event) {
    event.preventDefault();
    const id = $('candidateId').value;
    const nominationId = $('candidateNominationSelect').value;
    if (!nominationId) throw new Error('Сначала создай номинацию.');
    let avatarUrl = $('candidateAvatarUrl').value.trim() || null;
    let videoUrl = $('candidateVideoUrl').value.trim() || null;
    const avatarFile = $('candidateAvatarFile').files[0];
    const videoFile = $('candidateVideoFile').files[0];
    if (avatarFile) {
      if (avatarFile.size > 5 * 1024 * 1024) throw new Error('Фотография больше 5 МБ. Уменьши файл и попробуй снова.');
      avatarUrl = await uploadMedia(avatarFile, buckets.photos || 'nominee-photos', 'players');
    }
    if (videoFile) {
      if (videoFile.size > 50 * 1024 * 1024) throw new Error('Видео больше 50 МБ. Сожми ролик и попробуй снова.');
      videoUrl = await uploadMedia(videoFile, buckets.videos || 'nominee-videos1', 'edits');
    }
    const payload = {
      nomination_id: nominationId,
      display_name: $('candidateName').value.trim(),
      candidate_type: $('candidateType').value,
      avatar_url: avatarUrl,
      video_url: videoUrl,
      is_active: $('candidateActive').checked,
      sort_order: Number($('candidateOrder').value) || 100,
      updated_at: new Date().toISOString()
    };
    const query = id ? db.from('candidates').update(payload).eq('id', id) : db.from('candidates').insert(payload);
    const { error } = await query;
    if (error) throw error;
    await refreshData();
    clearCandidateForm();
    showGlobal('Кандидат сохранён.');
  }
  async function deleteCandidate() {
    const id = $('candidateId').value;
    if (!id || !confirm('Удалить кандидата и связанные с ним голоса? Это действие нельзя отменить.')) return;
    const { error } = await db.from('candidates').delete().eq('id', id);
    if (error) throw error;
    clearCandidateForm();
    await refreshData();
    showGlobal('Кандидат удалён.');
  }
  function wrapAction(fn) { return async (event) => { try { await fn(event); } catch (error) { showGlobal(error.message || 'Произошла ошибка.', 'error'); console.error(error); } }; }

  loginForm.addEventListener('submit', handleLogin);
  $('logoutBtn').addEventListener('click', handleLogout);
  $('nominationForm').addEventListener('submit', wrapAction(saveNomination));
  $('candidateForm').addEventListener('submit', wrapAction(saveCandidate));
  $('deleteNominationBtn').addEventListener('click', wrapAction(deleteNomination));
  $('deleteCandidateBtn').addEventListener('click', wrapAction(deleteCandidate));
  $('newNominationBtn').addEventListener('click', () => { clearNominationForm(); $('nominationTitle').focus(); });
  $('newCandidateBtn').addEventListener('click', clearCandidateForm);
  $('nominationSelect').addEventListener('change', () => { fillNominationForm($('nominationSelect').value); renderNominationLists(); });
  $('candidateNominationSelect').addEventListener('change', clearCandidateForm);
  $('resultsNominationSelect').addEventListener('change', renderResults);
  $('historyNominationSelect').addEventListener('change', renderVoteHistory);
  $('historySearch').addEventListener('input', renderVoteHistory);
  $('refreshHistoryBtn').addEventListener('click', wrapAction(async () => { await refreshVoteHistory(); showGlobal('История голосов обновлена.'); }));
  $('exportHistoryBtn').addEventListener('click', exportVoteHistoryCsv);
  $('refreshResultsBtn').addEventListener('click', wrapAction(async () => { await refreshData(); showGlobal('Результаты обновлены.'); }));
  $('toggleVotingBtn').addEventListener('click', wrapAction(toggleVoting));
  $('settingsToggleVotingBtn').addEventListener('click', wrapAction(toggleVoting));
  document.querySelectorAll('.nav-btn').forEach(button => button.addEventListener('click', () => goTo(button.dataset.view)));
  document.querySelectorAll('[data-go]').forEach(button => button.addEventListener('click', () => goTo(button.dataset.go)));

  (async () => {
    try {
      const { data: { session } } = await db.auth.getSession();
      if (!session) return;
      const { data: adminRow } = await db.from('admin_users').select('user_id').eq('user_id', session.user.id).maybeSingle();
      if (!adminRow) { await db.auth.signOut(); return; }
      currentUser = session.user;
      $('adminEmail').textContent = currentUser.email || 'Администратор';
      setLoggedIn(true);
      await refreshData();
    } catch (error) {
      showMessage(loginMessage, `Ошибка подключения: ${error.message}`, 'error');
    }
  })();
})();
