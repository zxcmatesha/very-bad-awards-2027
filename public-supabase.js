/* VERY BAD AWARDS 2027 — public Supabase integration
   Public browser key only. All vote permissions are enforced by PostgreSQL RLS and unique index. */
(() => {
  'use strict';

  const config = window.SUPABASE_CONFIG || {};
  const required = ['authOpenBtn', 'authLogoutBtn', 'authModal', 'authForm', 'authMessage'];
  const $ = (id) => document.getElementById(id);
  if (required.some((id) => !document.getElementById(id))) return;

  if (!window.supabase || !config.url || !config.publishableKey || String(config.publishableKey).includes('ВСТАВЬ_СЮДА')) {
    const status = $('voteStatus');
    if (status) status.textContent = 'Общее голосование не подключено: добавь Publishable key в supabase-config.js. Локальные тестовые голоса отключены.';
    window.renderCandidates = function (index) {
      const nomination = nominations[index];
      if (!nomination || !candidateList) return;
      candidateList.innerHTML = '<div class="empty-candidates">Общее голосование пока не подключено. Вход и выбор кандидатов появятся после настройки Supabase.</div>';
      if (typeof setModalDescription === 'function') setModalDescription(index, 'Сначала нужно подключить Supabase. Локальное голосование отключено, чтобы голоса не терялись в одном браузере.');
    };
    return;
  }

  const db = window.supabase.createClient(config.url, config.publishableKey);
  window.VBA_SUPABASE = db;
  const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, (ch) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  let currentUser = null;
  let authMode = 'login';
  let myVoteRows = [];
  let votingOpen = false;
  let isLoading = true;
  let pendingVote = null;
  let candidateRowsByNomination = new Map();

  function authMessage(message, type = '') {
    const el = $('authMessage');
    el.textContent = message;
    el.className = `auth-message ${type}`.trim();
  }

  function openAuthModal(mode = 'login') {
    setAuthMode(mode);
    $('authModal').classList.add('active');
    $('authModal').setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    window.setTimeout(() => $(mode === 'signup' ? 'authEmail' : 'authEmail').focus(), 80);
  }

  function closeAuthModal() {
    $('authModal').classList.remove('active');
    $('authModal').setAttribute('aria-hidden', 'true');
    if (!document.getElementById('modal')?.classList.contains('active')) document.body.style.overflow = '';
  }

  function setAuthMode(mode) {
    authMode = mode;
    const signup = mode === 'signup';
    $('authTitle').innerHTML = signup ? 'СОЗДАТЬ АККАУНТ<span>.</span>' : 'ВХОД В АККАУНТ<span>.</span>';
    $('authSubmitBtn').textContent = signup ? 'ЗАРЕГИСТРИРОВАТЬСЯ' : 'ВОЙТИ';
    $('authModeToggle').textContent = signup ? 'Уже есть аккаунт? Войти' : 'Нет аккаунта? Зарегистрироваться';
    $('authPassword').setAttribute('autocomplete', signup ? 'new-password' : 'current-password');
    $('authPassword').setAttribute('minlength', '8');
    authMessage('');
  }

  function updateAccountControls() {
    $('authOpenBtn').hidden = !!currentUser;
    $('authLogoutBtn').hidden = !currentUser;
    $('authUserLabel').hidden = !currentUser;
    $('authUserLabel').textContent = currentUser ? currentUser.email : '';
  }

  function currentNominationIndex(nominationId) {
    return nominations.findIndex((nomination) => nomination.id === nominationId);
  }

  function syncLegacyVotesObject() {
    votes = {};
    myVoteRows.forEach((row) => {
      const index = currentNominationIndex(row.nomination_id);
      if (index >= 0) votes[index] = row.candidate_id;
    });
  }

  async function loadMyVotes() {
    if (!currentUser) {
      myVoteRows = [];
      syncLegacyVotesObject();
      return;
    }
    const { data, error } = await db.from('votes')
      .select('id,user_id,nomination_id,candidate_id,created_at')
      .eq('user_id', currentUser.id);
    if (error) throw error;
    myVoteRows = data || [];
    syncLegacyVotesObject();
  }

  function updateCloudVoteStatus() {
    const status = $('voteStatus');
    if (!status) return;
    if (isLoading) {
      status.textContent = 'Загружаем номинации и подключаем голосование…';
    } else if (!currentUser) {
      status.textContent = 'Войди или зарегистрируйся, чтобы голосовать. Все голоса сохраняются в общей базе.';
    } else if (!votingOpen) {
      status.textContent = `Ты вошёл как ${currentUser.email}. Голосование сейчас закрыто.`;
    } else {
      const available = nominations.filter((n) => (n.candidateRecords || []).length > 0).length;
      status.textContent = `Ты вошёл как ${currentUser.email}. Проголосовано: ${myVoteRows.length} из ${available} номинаций. Голоса доступны с любого устройства после входа в аккаунт.`;
    }
  }

  function mapDatabaseData(nominationData, candidateData) {
    const byNomination = new Map();
    for (const candidate of candidateData) {
      if (!byNomination.has(candidate.nomination_id)) byNomination.set(candidate.nomination_id, []);
      byNomination.get(candidate.nomination_id).push(candidate);
    }
    candidateRowsByNomination = byNomination;

    const mapped = nominationData.map((row) => {
      const records = byNomination.get(row.id) || [];
      const playerRecords = records.filter((candidate) => candidate.candidate_type !== 'video');
      const videoRecords = records.filter((candidate) => candidate.candidate_type === 'video' && candidate.video_url);
      return {
        ...row,
        main: !!row.is_main,
        icon: row.icon_key || 'award',
        candidateRecords: records,
        candidates: playerRecords.map((candidate) => candidate.display_name),
        videos: videoRecords.map((candidate) => ({
          id: candidate.id,
          title: candidate.display_name,
          fileName: candidate.video_url.split('/').pop().split('?')[0],
          src: candidate.video_url,
          record: candidate
        }))
      };
    });
    nominations.splice(0, nominations.length, ...mapped);
  }

  async function loadPublicData() {
    const [nomRes, candRes, settingsRes] = await Promise.all([
      db.from('nominations').select('*').eq('is_active', true).order('sort_order'),
      db.from('candidates').select('*').eq('is_active', true).order('sort_order'),
      db.from('site_settings').select('voting_open').eq('id', 1).single()
    ]);
    for (const result of [nomRes, candRes, settingsRes]) if (result.error) throw result.error;
    mapDatabaseData(nomRes.data || [], candRes.data || []);
    votingOpen = !!settingsRes.data?.voting_open;
  }

  function createCloudAvatar(record, nomination) {
    if (!record?.avatar_url) return createCandidateAvatar(record?.display_name || '', nomination);
    const avatar = document.createElement('div');
    avatar.className = 'candidate-avatar candidate-avatar-photo photo-loaded';
    avatar.setAttribute('aria-label', `Фотография кандидата ${record.display_name}`);
    const photo = document.createElement('img');
    photo.className = 'candidate-photo';
    photo.alt = `Фото ${record.display_name}`;
    photo.decoding = 'async';
    photo.loading = 'lazy';
    photo.src = record.avatar_url;
    photo.addEventListener('error', () => {
      avatar.replaceWith(createCandidateAvatar(record.display_name, nomination));
    }, { once: true });
    avatar.appendChild(photo);
    return avatar;
  }

  function createVoteButton(record, selected, hasVote, isVideo = false) {
    const button = document.createElement('button');
    button.className = 'vote-button';
    button.type = 'button';
    if (!currentUser) {
      button.textContent = 'ВОЙТИ, ЧТОБЫ ГОЛОСОВАТЬ';
      button.classList.add('vote-button-muted');
    } else if (!votingOpen) {
      button.textContent = 'ГОЛОСОВАНИЕ ЗАКРЫТО';
      button.classList.add('vote-button-muted');
      button.disabled = true;
    } else if (selected) {
      button.classList.add('vote-button-selected');
      button.textContent = '✓ ПРОГОЛОСОВАНО · ОТМЕНИТЬ';
    } else if (hasVote) {
      button.classList.add('vote-button-muted');
      button.textContent = 'НЕ ВЫБРАНО';
      button.disabled = true;
    } else {
      button.textContent = 'ГОЛОСОВАТЬ';
    }
    button.addEventListener('click', async () => {
      if (!currentUser) {
        pendingVote = { candidateId: record.id, nominationId: record.nomination_id };
        openAuthModal('login');
        authMessage('Сначала войди или зарегистрируйся. После входа вернёшься к голосованию.', 'info');
        return;
      }
      if (!votingOpen) return;
      button.disabled = true;
      try {
        await saveCloudVote(record, selected);
      } catch (error) {
        authMessage(error.message || 'Не удалось сохранить голос.', 'error');
        alert(error.message || 'Не удалось сохранить голос.');
      } finally {
        button.disabled = false;
      }
    });
    return button;
  }

  async function saveCloudVote(record, selected) {
    if (!currentUser) throw new Error('Войди в аккаунт, чтобы голосовать.');
    if (selected) {
      const { error } = await db.from('votes')
        .delete()
        .eq('user_id', currentUser.id)
        .eq('nomination_id', record.nomination_id)
        .eq('candidate_id', record.id);
      if (error) throw error;
    } else {
      const existing = myVoteRows.find((vote) => vote.nomination_id === record.nomination_id);
      if (existing) {
        const { error } = await db.from('votes')
          .update({ candidate_id: record.id })
          .eq('id', existing.id)
          .eq('user_id', currentUser.id);
        if (error) throw error;
      } else {
        const { error } = await db.from('votes').insert({
          user_id: currentUser.id,
          nomination_id: record.nomination_id,
          candidate_id: record.id
        });
        if (error) throw error;
      }
    }
    await loadMyVotes();
    updateCloudVoteStatus();
    const index = currentNominationIndex(record.nomination_id);
    if (index >= 0) renderCloudCandidates(index);
  }

  function renderCloudVideoCandidates(index, nomination, records, currentVote) {
    candidateList.innerHTML = '';
    records.filter((r) => r.video_url).forEach((record, videoIndex) => {
      const selected = currentVote?.candidate_id === record.id;
      const hasVote = !!currentVote;
      const card = document.createElement('article');
      card.className = selected ? 'candidate candidate-video candidate-voted' : hasVote ? 'candidate candidate-video candidate-not-selected' : 'candidate candidate-video';
      const frame = document.createElement('div');
      frame.className = 'edit-video-frame';
      const player = document.createElement('video');
      player.className = 'edit-video-player';
      player.controls = true;
      player.playsInline = true;
      player.preload = 'metadata';
      player.setAttribute('controlslist', 'nodownload');
      player.setAttribute('aria-label', `Видео ${record.display_name}`);
      const source = document.createElement('source');
      source.src = record.video_url;
      source.type = 'video/mp4';
      player.appendChild(source);
      const error = document.createElement('p');
      error.className = 'edit-video-error';
      error.textContent = 'Видео не загрузилось. Проверь публичную ссылку и Bucket Supabase.';
      player.addEventListener('play', () => {
        candidateList.querySelectorAll('.edit-video-player').forEach((other) => { if (other !== player) other.pause(); });
      });
      player.addEventListener('error', () => error.classList.add('visible'));
      player.addEventListener('loadedmetadata', () => error.classList.remove('visible'));
      frame.append(player, error);
      const name = document.createElement('span');
      name.className = 'candidate-name';
      name.textContent = record.display_name;
      const vote = createVoteButton(record, selected, hasVote, true);
      card.append(frame, name, vote);
      card.style.animationDelay = `${Math.min(videoIndex * 65, 325)}ms`;
      card.classList.add('candidate-enter');
      candidateList.appendChild(card);
    });
    setModalDescription(index, !currentUser
      ? 'Войди или зарегистрируйся, чтобы проголосовать за лучший эдит.'
      : !votingOpen
        ? 'Голосование сейчас закрыто.'
        : currentVote
          ? 'Твой выбор подсвечен оранжевым. Нажми «Отменить», чтобы снять голос.'
          : 'Смотри ролики прямо здесь и выбирай лучший. В одной номинации разрешён один голос.');
  }

  function renderCloudCandidates(index) {
    const nomination = nominations[index];
    if (!nomination || !candidateList) return;
    const records = nomination.candidateRecords || [];
    const currentVote = myVoteRows.find((vote) => vote.nomination_id === nomination.id) || null;
    candidateList.innerHTML = '';

    if (!records.length) {
      const empty = document.createElement('div');
      empty.className = 'empty-candidates';
      empty.textContent = nomination.emptyMessage || 'Номинантов пока нет. Они появятся позже.';
      candidateList.appendChild(empty);
      setModalDescription(index, nomination.description || 'Номинантов в этой категории пока нет.');
      return;
    }

    const videoRecords = records.filter((record) => record.candidate_type === 'video' && record.video_url);
    if (videoRecords.length) {
      renderCloudVideoCandidates(index, nomination, videoRecords, currentVote);
      return;
    }

    records.forEach((record, candidateIndex) => {
      const selected = currentVote?.candidate_id === record.id;
      const hasVote = !!currentVote;
      const card = document.createElement('article');
      card.className = selected ? 'candidate candidate-voted' : hasVote ? 'candidate candidate-not-selected' : 'candidate';
      const avatar = createCloudAvatar(record, nomination);
      const name = document.createElement('span');
      name.className = 'candidate-name';
      name.textContent = record.display_name;
      const vote = createVoteButton(record, selected, hasVote);
      card.append(avatar, name, vote);
      card.style.animationDelay = `${Math.min(candidateIndex * 65, 325)}ms`;
      card.classList.add('candidate-enter');
      candidateList.appendChild(card);
    });

    setModalDescription(index, !currentUser
      ? 'Войди или зарегистрируйся, чтобы отдать голос.'
      : !votingOpen
        ? 'Голосование сейчас закрыто.'
        : currentVote
          ? 'Оранжевая карточка — твой выбор. Нажми «Отменить», чтобы снять голос.'
          : 'Выбери одного кандидата. После выбора его карточка станет оранжевой. Голос можно отменить.');
  }

  // Existing openNomination() calls renderCandidates(); replace that renderer with the database version.
  window.renderCandidates = renderCloudCandidates;
  window.updateVoteStatus = updateCloudVoteStatus;

  function renderNominationsFromCloud() {
    if (typeof renderNominations === 'function') renderNominations();
    if (typeof updateVoteStatus === 'function') updateVoteStatus();
  }

  async function handleAuthSubmit(event) {
    event.preventDefault();
    const email = $('authEmail').value.trim().toLowerCase();
    const password = $('authPassword').value;
    $('authSubmitBtn').disabled = true;
    $('authSubmitBtn').textContent = authMode === 'signup' ? 'СОЗДАЁМ АККАУНТ…' : 'ВХОД…';
    authMessage('Пожалуйста, подожди…', 'info');
    try {
      if (authMode === 'signup') {
        const siteUrl = (window.location.origin && window.location.origin !== 'null')
          ? window.location.origin + window.location.pathname
          : config.siteUrl;
        const { data, error } = await db.auth.signUp({
          email,
          password,
          options: siteUrl ? { emailRedirectTo: siteUrl } : undefined
        });
        if (error) throw error;
        $('authPassword').value = '';
        if (!data.session) {
          authMessage('Аккаунт создан. Проверь почту и перейди по ссылке подтверждения, затем войди на сайт.', 'success');
        } else {
          authMessage('Аккаунт создан. Ты вошёл в систему.', 'success');
          closeAuthModal();
          await afterAuthChange(data.session);
          await completePendingVote();
        }
      } else {
        const { error } = await db.auth.signInWithPassword({ email, password });
        if (error) throw error;
        $('authPassword').value = '';
        authMessage('Вход выполнен.', 'success');
        closeAuthModal();
        await afterAuthChange((await db.auth.getSession()).data.session);
        await completePendingVote();
      }
    } catch (error) {
      authMessage(error.message || 'Не удалось выполнить действие.', 'error');
    } finally {
      $('authSubmitBtn').disabled = false;
      $('authSubmitBtn').textContent = authMode === 'signup' ? 'ЗАРЕГИСТРИРОВАТЬСЯ' : 'ВОЙТИ';
    }
  }

  async function completePendingVote() {
    if (!pendingVote || !currentUser) return;
    const toVote = pendingVote;
    pendingVote = null;
    const record = (candidateRowsByNomination.get(toVote.nominationId) || []).find((item) => item.id === toVote.candidateId);
    if (record) await saveCloudVote(record, false);
  }

  async function afterAuthChange(session) {
    currentUser = session?.user || null;
    updateAccountControls();
    try {
      await loadMyVotes();
      updateCloudVoteStatus();
      const activeIndex = nominations.findIndex((n) => document.getElementById('modal')?.classList.contains('active') && $('modalTitle').textContent === n.title);
      if (activeIndex >= 0) renderCloudCandidates(activeIndex);
    } catch (error) {
      console.error('Vote refresh failed:', error);
    }
  }

  async function handleGoogleSignIn() {
    const button = $('googleAuthBtn');
    button.disabled = true;
    button.classList.add('is-loading');
    authMessage('Открываем окно входа Google…', 'info');
    try {
      // GitHub Pages hosts this project in a subfolder, so keep the full page path.
      const redirectTo = config.siteUrl || (window.location.origin + window.location.pathname);
      const { error } = await db.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo,
          queryParams: { prompt: 'select_account' }
        }
      });
      if (error) throw error;
      // Supabase redirects the browser to Google; this line normally runs only on failure.
    } catch (error) {
      authMessage(error.message || 'Не удалось войти через Google.', 'error');
      button.disabled = false;
      button.classList.remove('is-loading');
    }
  }

  $('googleAuthBtn').addEventListener('click', handleGoogleSignIn);
  $('authOpenBtn').addEventListener('click', () => openAuthModal('login'));
  $('authLogoutBtn').addEventListener('click', async () => {
    const { error } = await db.auth.signOut();
    if (error) authMessage(error.message, 'error');
  });
  $('authCloseBtn').addEventListener('click', closeAuthModal);
  $('authModal').addEventListener('click', (event) => { if (event.target === $('authModal')) closeAuthModal(); });
  $('authModeToggle').addEventListener('click', () => setAuthMode(authMode === 'login' ? 'signup' : 'login'));
  $('authForm').addEventListener('submit', handleAuthSubmit);
  document.addEventListener('keydown', (event) => { if (event.key === 'Escape') closeAuthModal(); });

  db.auth.onAuthStateChange((_event, session) => {
    // Avoid awaiting Supabase calls inside the auth callback to prevent lock contention.
    window.setTimeout(() => afterAuthChange(session), 0);
  });

  (async () => {
    try {
      const { data: { session } } = await db.auth.getSession();
      currentUser = session?.user || null;
      updateAccountControls();
      await loadPublicData();
      await loadMyVotes();
      isLoading = false;
      renderNominationsFromCloud();
      updateCloudVoteStatus();
    } catch (error) {
      isLoading = false;
      updateCloudVoteStatus();
      const status = $('voteStatus');
      if (status) status.textContent = `Не удалось подключить общую базу голосования: ${error.message}. Проверь supabase-config.js и SQL-настройки.`;
      console.error('VERY BAD AWARDS Supabase init failed:', error);
    }
  })();
})();
