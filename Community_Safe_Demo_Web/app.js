(() => {
  'use strict';

  const STORAGE_KEY = 'communitySafeAdminDemo.v1';
  const STATUS_LABELS = { pending: 'En espera', in_progress: 'En proceso', attended: 'Atendido' };
  const PRIORITY_LABELS = { low: 'Baja', medium: 'Media', high: 'Alta' };
  const CATEGORY_LABELS = {
    public_lighting: 'Alumbrado público',
    public_space: 'Espacio público',
    road_safety: 'Seguridad vial',
    community_risk: 'Riesgo comunitario',
    other: 'Otro'
  };

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  let toastTimer;

  const sampleData = () => {
    const ago = (days, hours = 10) => {
      const date = new Date();
      date.setDate(date.getDate() - days);
      date.setHours(hours, 20, 0, 0);
      return date.toISOString();
    };
    const people = [
      { id: 'u-1', name: 'Ana Demo Portete', email: 'ana.portete@example.test', active: true, createdAt: ago(18, 9) },
      { id: 'u-2', name: 'Luis Demo Portete', email: 'luis.portete@example.test', active: true, createdAt: ago(15, 11) },
      { id: 'u-3', name: 'María Demo Portete', email: 'maria.portete@example.test', active: true, createdAt: ago(11, 14) },
      { id: 'u-4', name: 'José Demo Portete', email: 'jose.portete@example.test', active: false, createdAt: ago(35, 8) }
    ];
    const cases = [
      {
        id: 'r-1', code: 'CS-2026-0001', title: 'Luminaria apagada en la calle principal', category: 'public_lighting',
        sector: 'Portete, calle principal', description: 'La luminaria de la esquina permanece apagada durante la noche.',
        citizenId: 'u-1', priority: 'high', status: 'pending', createdAt: ago(3), updatedAt: ago(3),
        history: [{ type: 'created', note: 'Reporte de demostración registrado.', status: 'pending', priority: 'high', at: ago(3) }]
      },
      {
        id: 'r-2', code: 'CS-2026-0002', title: 'Bache cerca del parque del sector', category: 'road_safety',
        sector: 'Portete, parque central', description: 'Hay un bache visible que dificulta el paso de vehículos y peatones.',
        citizenId: 'u-2', priority: 'medium', status: 'in_progress', createdAt: ago(8), updatedAt: ago(1),
        history: [
          { type: 'created', note: 'Reporte de demostración registrado.', status: 'pending', priority: 'medium', at: ago(8) },
          { type: 'updated', note: 'Se inició la revisión del sitio.', status: 'in_progress', priority: 'medium', at: ago(1) }
        ]
      },
      {
        id: 'r-3', code: 'CS-2026-0003', title: 'Limpieza del espacio comunitario', category: 'public_space',
        sector: 'Portete, área comunitaria', description: 'El área común requiere limpieza y retiro de residuos acumulados.',
        citizenId: 'u-3', priority: 'low', status: 'attended', createdAt: ago(13), updatedAt: ago(4),
        history: [
          { type: 'created', note: 'Reporte de demostración registrado.', status: 'pending', priority: 'low', at: ago(13) },
          { type: 'updated', note: 'La limpieza fue registrada como atendida.', status: 'attended', priority: 'low', at: ago(4) }
        ]
      },
      {
        id: 'r-4', code: 'CS-2026-0004', title: 'Señal de tránsito con daño visible', category: 'road_safety',
        sector: 'Portete, avenida secundaria', description: 'Una señal presenta daños y necesita revisión para mantenerla visible.',
        citizenId: 'u-1', priority: 'high', status: 'in_progress', createdAt: ago(5), updatedAt: ago(0, 8),
        history: [{ type: 'created', note: 'Reporte de demostración registrado.', status: 'in_progress', priority: 'high', at: ago(0, 8) }]
      },
      {
        id: 'r-5', code: 'CS-2026-0005', title: 'Área verde con mantenimiento pendiente', category: 'public_space',
        sector: 'Portete, parque del barrio', description: 'Se observa vegetación crecida en el borde del área de juegos.',
        citizenId: '', priority: 'low', status: 'pending', createdAt: ago(2), updatedAt: ago(2),
        history: [{ type: 'created', note: 'Reporte de demostración registrado.', status: 'pending', priority: 'low', at: ago(2) }]
      }
    ];
    return { users: people, reports: cases };
  };

  function loadData() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (saved && Array.isArray(saved.users) && Array.isArray(saved.reports)) return saved;
    } catch (_) {
      // En algunos navegadores el almacenamiento local puede estar desactivado.
    }
    return sampleData();
  }

  let data = loadData();

  function persist() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch (_) { /* La demo sigue funcionando en memoria. */ }
  }

  function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, character => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[character]);
  }

  function displayDate(value, withTime = false) {
    if (!value) return '—';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '—';
    return new Intl.DateTimeFormat('es-EC', withTime
      ? { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }
      : { day: '2-digit', month: 'short', year: 'numeric' }).format(date);
  }

  function getUser(id) { return data.users.find(user => user.id === id); }
  function userName(id) { return getUser(id)?.name || 'Sin asignar'; }
  function initials(name) {
    return String(name || 'U').trim().split(/\s+/).slice(0, 2).map(part => part[0]?.toUpperCase() || '').join('');
  }

  function toast(message, isError = false) {
    const element = $('#toast');
    element.textContent = message;
    element.classList.toggle('is-error', isError);
    element.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => element.classList.remove('is-visible'), 2800);
  }

  function setView(viewName) {
    const names = { dashboard: 'Resumen', reports: 'Reportes', users: 'Usuarios', settings: 'Configuración' };
    if (!names[viewName]) return;
    $$('.view').forEach(view => view.classList.toggle('is-visible', view.id === `view-${viewName}`));
    $$('.nav-item').forEach(item => item.classList.toggle('is-active', item.dataset.view === viewName));
    $('#breadcrumb-current').textContent = names[viewName];
    $('#sidebar').classList.remove('is-open');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function reportTableRow(report, compact = false) {
    const user = getUser(report.citizenId);
    const reportInfo = `<span class="case-title">${escapeHtml(report.title)}</span><span class="case-subtitle">${escapeHtml(CATEGORY_LABELS[report.category] || 'Otro')} · ${escapeHtml(report.sector)}</span>`;
    const action = `<button class="row-action" data-action="edit-report" data-id="${escapeHtml(report.id)}">Editar</button>`;
    if (compact) {
      return `<tr>
        <td><span class="case-code">${escapeHtml(report.code)}</span><span class="case-subtitle">${reportInfo}</span></td>
        <td>${escapeHtml(user?.name || 'Sin asignar')}</td>
        <td><span class="priority-badge priority-${escapeHtml(report.priority)}">${PRIORITY_LABELS[report.priority] || 'Media'}</span></td>
        <td><span class="status-badge status-${escapeHtml(report.status)}">${STATUS_LABELS[report.status] || 'En espera'}</span></td>
        <td>${action}</td>
      </tr>`;
    }
    return `<tr>
      <td><span class="case-code">${escapeHtml(report.code)}</span></td>
      <td>${reportInfo}</td>
      <td>${escapeHtml(user?.name || 'Sin asignar')}</td>
      <td><span class="priority-badge priority-${escapeHtml(report.priority)}">${PRIORITY_LABELS[report.priority] || 'Media'}</span></td>
      <td><span class="status-badge status-${escapeHtml(report.status)}">${STATUS_LABELS[report.status] || 'En espera'}</span></td>
      <td>${displayDate(report.updatedAt)}</td>
      <td>${action}</td>
    </tr>`;
  }

  function renderMetrics() {
    const total = data.reports.length;
    const pending = data.reports.filter(report => report.status === 'pending').length;
    const progress = data.reports.filter(report => report.status === 'in_progress').length;
    const attended = data.reports.filter(report => report.status === 'attended').length;
    const activeUsers = data.users.filter(user => user.active).length;
    $('#metrics').innerHTML = `
      <article class="metric-card metric-blue"><div class="metric-top"><span>Total de reportes</span><span class="metric-icon">▤</span></div><strong class="metric-value">${total}</strong><span class="metric-foot">Casos registrados</span></article>
      <article class="metric-card metric-amber"><div class="metric-top"><span>En espera</span><span class="metric-icon">◷</span></div><strong class="metric-value">${pending}</strong><span class="metric-foot">Pendientes de revisión</span></article>
      <article class="metric-card metric-purple"><div class="metric-top"><span>En proceso</span><span class="metric-icon">↗</span></div><strong class="metric-value">${progress}</strong><span class="metric-foot">Atención iniciada</span></article>
      <article class="metric-card metric-green"><div class="metric-top"><span>Atendidos</span><span class="metric-icon">✓</span></div><strong class="metric-value">${attended}</strong><span class="metric-foot">Atención registrada</span></article>
      <article class="metric-card metric-cyan"><div class="metric-top"><span>Usuarios activos</span><span class="metric-icon">♙</span></div><strong class="metric-value">${activeUsers}</strong><span class="metric-foot">Fichas del directorio</span></article>`;
  }

  function renderDashboard() {
    renderMetrics();
    const recent = [...data.reports].sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)).slice(0, 5);
    $('#recent-reports').innerHTML = recent.map(report => reportTableRow(report, true)).join('');
    $('#recent-empty').classList.toggle('hidden', recent.length > 0);
    const activeReports = data.reports.filter(report => report.status !== 'attended');
    const total = activeReports.length || 1;
    $('#priority-summary').innerHTML = ['high', 'medium', 'low'].map(priority => {
      const count = activeReports.filter(report => report.priority === priority).length;
      const width = activeReports.length ? Math.round((count / total) * 100) : 0;
      return `<div class="priority-line"><span>${PRIORITY_LABELS[priority]}</span><div class="bar-track"><div class="bar-fill priority-${priority}" style="width:${width}%"></div></div><strong>${count}</strong></div>`;
    }).join('');
  }

  function currentFilteredReports() {
    const query = ($('#report-search').value || '').trim().toLocaleLowerCase('es');
    const status = $('#status-filter').value;
    const priority = $('#priority-filter').value;
    return [...data.reports]
      .filter(report => !status || report.status === status)
      .filter(report => !priority || report.priority === priority)
      .filter(report => {
        if (!query) return true;
        return [report.code, report.title, report.sector, userName(report.citizenId)].some(value => String(value).toLocaleLowerCase('es').includes(query));
      })
      .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
  }

  function renderReports() {
    const reports = currentFilteredReports();
    $('#report-rows').innerHTML = reports.map(report => reportTableRow(report)).join('');
    $('#report-result-count').textContent = `${reports.length} ${reports.length === 1 ? 'reporte' : 'reportes'}`;
    $('#reports-empty').classList.toggle('hidden', reports.length > 0);
  }

  function renderUsers() {
    const query = ($('#user-search').value || '').trim().toLocaleLowerCase('es');
    const users = [...data.users]
      .filter(user => !query || `${user.name} ${user.email}`.toLocaleLowerCase('es').includes(query))
      .sort((a, b) => Number(b.active) - Number(a.active) || a.name.localeCompare(b.name, 'es'));
    $('#user-rows').innerHTML = users.map((user, index) => {
      const reportCount = data.reports.filter(report => report.citizenId === user.id).length;
      return `<tr>
        <td><div class="user-cell"><span class="user-avatar color-${index % 4}">${escapeHtml(initials(user.name))}</span><span><strong>${escapeHtml(user.name)}</strong><small>Registro local de demostración</small></span></div></td>
        <td>${escapeHtml(user.email || 'No indicado')}</td><td>${reportCount}</td>
        <td><span class="user-badge ${user.active ? '' : 'is-inactive'}">${user.active ? 'Activo' : 'Inactivo'}</span></td>
        <td>${displayDate(user.createdAt)}</td>
        <td><button class="row-action" data-action="edit-user" data-id="${escapeHtml(user.id)}">Editar</button> <button class="row-action" data-action="toggle-user" data-id="${escapeHtml(user.id)}">${user.active ? 'Desactivar' : 'Reactivar'}</button></td>
      </tr>`;
    }).join('');
    $('#users-empty').classList.toggle('hidden', users.length > 0);
    $('#user-total').textContent = `${users.length} ${users.length === 1 ? 'usuario' : 'usuarios'}`;
  }

  function render() {
    renderDashboard();
    renderReports();
    renderUsers();
    $('#nav-report-count').textContent = data.reports.length;
  }

  function fillCitizenOptions(selectedId = '') {
    const active = data.users.filter(user => user.active);
    const selected = getUser(selectedId);
    if (selected && !selected.active) active.push(selected);
    $('#report-citizen').innerHTML = '<option value="">Sin asignar</option>' + active.map(user =>
      `<option value="${escapeHtml(user.id)}">${escapeHtml(user.name)}${user.active ? '' : ' · Inactivo (ya asociado)'}</option>`
    ).join('');
    $('#report-citizen').value = selectedId || '';
  }

  function renderHistory(report) {
    const history = [...(report.history || [])].sort((a, b) => new Date(b.at) - new Date(a.at));
    $('#history-count').textContent = `${history.length} ${history.length === 1 ? 'movimiento' : 'movimientos'}`;
    $('#report-history').innerHTML = history.length ? history.map(item => {
      const changed = item.type === 'created' ? 'Reporte creado' : 'Reporte actualizado';
      return `<li><strong>${changed}</strong><time>${displayDate(item.at, true)}</time><br>${escapeHtml(item.note)} <span class="history-state">${STATUS_LABELS[item.status] || ''} · Prioridad ${PRIORITY_LABELS[item.priority] || ''}</span></li>`;
    }).join('') : '<li>No hay cambios registrados.</li>';
  }

  function showReportModal(report = null) {
    const form = $('#report-form');
    form.reset();
    $('#report-id').value = report?.id || '';
    $('#modal-title').textContent = report ? `Editar reporte · ${report.code}` : 'Nuevo reporte';
    $('#modal-eyebrow').textContent = report ? 'SEGUIMIENTO DEL CASO' : 'REGISTRO DE CASO';
    $('#save-report').textContent = report ? 'Guardar cambios' : 'Guardar reporte';
    $('#report-title-input').value = report?.title || '';
    $('#report-category').value = report?.category || 'public_lighting';
    $('#report-sector').value = report?.sector || '';
    $('#report-priority').value = report?.priority || 'medium';
    $('#report-status').value = report?.status || 'pending';
    $('#report-description').value = report?.description || '';
    $('#report-note').value = '';
    fillCitizenOptions(report?.citizenId || '');
    $('#report-history-container').classList.toggle('hidden', !report);
    if (report) renderHistory(report);
    openModal('modal-backdrop');
    window.setTimeout(() => $('#report-title-input').focus(), 0);
  }

  function showUserModal(user = null) {
    $('#user-form').reset();
    $('#user-id').value = user?.id || '';
    $('#user-modal-title').textContent = user ? 'Editar usuario' : 'Registrar usuario';
    $('#user-name').value = user?.name || '';
    $('#user-email').value = user?.email || '';
    openModal('user-modal-backdrop');
    window.setTimeout(() => $('#user-name').focus(), 0);
  }

  function openModal(id) {
    const backdrop = document.getElementById(id);
    backdrop.classList.remove('hidden');
    backdrop.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeModal(id) {
    const backdrop = document.getElementById(id);
    backdrop.classList.add('hidden');
    backdrop.setAttribute('aria-hidden', 'true');
    if ($$('.modal-backdrop:not(.hidden)').length === 0) document.body.style.overflow = '';
  }

  function makeId(prefix) {
    return `${prefix}-${window.crypto?.randomUUID ? window.crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`}`;
  }

  function saveReport(event) {
    event.preventDefault();
    const id = $('#report-id').value;
    const title = $('#report-title-input').value.trim();
    const category = $('#report-category').value;
    const sector = $('#report-sector').value.trim();
    const citizenId = $('#report-citizen').value;
    const priority = $('#report-priority').value;
    const status = $('#report-status').value;
    const description = $('#report-description').value.trim();
    const note = $('#report-note').value.trim();
    if (title.length < 5 || sector.length < 2 || description.length < 20) {
      toast('Revisa el título, el sector y la descripción antes de guardar.', true);
      return;
    }
    if (citizenId && !data.users.some(user => user.id === citizenId && (user.active || user.id === getReport(id)?.citizenId))) {
      toast('Elige un usuario activo para asociarlo al reporte.', true);
      return;
    }

    const now = new Date().toISOString();
    if (id) {
      const report = getReport(id);
      if (!report) { toast('No se encontró ese reporte.', true); return; }
      const changedFields = ['title', 'category', 'sector', 'citizenId', 'priority', 'status', 'description']
        .filter(field => report[field] !== ({ title, category, sector, citizenId, priority, status, description })[field]);
      if (!changedFields.length) { closeModal('modal-backdrop'); toast('No se detectaron cambios.'); return; }
      Object.assign(report, { title, category, sector, citizenId, priority, status, description, updatedAt: now });
      report.history = report.history || [];
      report.history.push({ type: 'updated', note: note || `Campos actualizados: ${changedFields.join(', ')}.`, status, priority, at: now });
      toast('Reporte actualizado y añadido al historial.');
    } else {
      const sequence = String(data.reports.length + 1).padStart(4, '0');
      const report = {
        id: makeId('r'), code: `CS-${new Date().getFullYear()}-${sequence}`, title, category, sector,
        description, citizenId, priority, status, createdAt: now, updatedAt: now,
        history: [{ type: 'created', note: note || 'Reporte registrado en la demo.', status, priority, at: now }]
      };
      data.reports.unshift(report);
      toast('Reporte registrado en la demo.');
    }
    persist();
    render();
    closeModal('modal-backdrop');
  }

  function getReport(id) { return data.reports.find(report => report.id === id); }
  function getUserById(id) { return data.users.find(user => user.id === id); }

  function saveUser(event) {
    event.preventDefault();
    const id = $('#user-id').value;
    const name = $('#user-name').value.trim();
    const email = $('#user-email').value.trim().toLocaleLowerCase('es');
    if (name.length < 2) { toast('Escribe un nombre de al menos 2 caracteres.', true); return; }
    const duplicate = email && data.users.some(user => user.email.toLocaleLowerCase('es') === email && user.id !== id);
    if (duplicate) { toast('Ese correo ya está registrado en la demo.', true); return; }
    if (id) {
      const user = getUserById(id);
      if (!user) { toast('No se encontró ese usuario.', true); return; }
      Object.assign(user, { name, email });
      toast('Ficha de usuario actualizada.');
    } else {
      data.users.push({ id: makeId('u'), name, email, active: true, createdAt: new Date().toISOString() });
      toast('Usuario registrado en la demo.');
    }
    persist();
    render();
    fillCitizenOptions($('#report-citizen').value);
    closeModal('user-modal-backdrop');
  }

  function toggleUser(id) {
    const user = getUserById(id);
    if (!user) return;
    user.active = !user.active;
    persist();
    render();
    toast(user.active ? 'Usuario reactivado.' : 'Usuario desactivado.');
  }

  function csvSafe(value) {
    let text = String(value ?? '');
    if (/^[\s]*[=+\-@\t\r]/.test(text)) text = `'${text}`;
    return `"${text.replace(/"/g, '""')}"`;
  }

  function exportCsv() {
    const rows = currentFilteredReports();
    const headings = ['Código', 'Título', 'Categoría', 'Sector', 'Usuario', 'Prioridad', 'Estado', 'Descripción', 'Creado', 'Actualizado'];
    const lines = [headings, ...rows.map(report => [
      report.code, report.title, CATEGORY_LABELS[report.category], report.sector, userName(report.citizenId),
      PRIORITY_LABELS[report.priority], STATUS_LABELS[report.status], report.description,
      displayDate(report.createdAt), displayDate(report.updatedAt)
    ])].map(row => row.map(csvSafe).join(','));
    const blob = new Blob(['\ufeff', lines.join('\r\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'community-safe-reportes-demo.csv';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    toast(`${rows.length} reportes preparados para exportar.`);
  }

  function resetDemo() {
    if (!window.confirm('¿Restaurar la muestra? Se reemplazarán los cambios guardados en este navegador.')) return;
    data = sampleData();
    persist();
    render();
    $('#report-search').value = '';
    $('#status-filter').value = '';
    $('#priority-filter').value = '';
    $('#user-search').value = '';
    toast('Datos de demostración restaurados.');
  }

  function handleAction(action, id) {
    if (action === 'new-report') showReportModal();
    if (action === 'edit-report') {
      const report = getReport(id);
      if (report) showReportModal(report);
    }
    if (action === 'new-user') showUserModal();
    if (action === 'edit-user') {
      const user = getUserById(id);
      if (user) showUserModal(user);
    }
    if (action === 'toggle-user') toggleUser(id);
    if (action === 'export-csv') exportCsv();
  }

  document.addEventListener('click', event => {
    const viewButton = event.target.closest('[data-view]');
    if (viewButton) { setView(viewButton.dataset.view); return; }
    const actionButton = event.target.closest('[data-action]');
    if (actionButton) handleAction(actionButton.dataset.action, actionButton.dataset.id);
  });

  $('#report-form').addEventListener('submit', saveReport);
  $('#user-form').addEventListener('submit', saveUser);
  $('#report-search').addEventListener('input', renderReports);
  $('#status-filter').addEventListener('change', renderReports);
  $('#priority-filter').addEventListener('change', renderReports);
  $('#user-search').addEventListener('input', renderUsers);
  $('#clear-filters').addEventListener('click', () => {
    $('#report-search').value = '';
    $('#status-filter').value = '';
    $('#priority-filter').value = '';
    renderReports();
  });
  $('#reset-demo').addEventListener('click', resetDemo);
  $('#menu-toggle').addEventListener('click', () => $('#sidebar').classList.toggle('is-open'));

  $$('.close-modal').forEach(button => button.addEventListener('click', () => closeModal('modal-backdrop')));
  $$('.close-user-modal').forEach(button => button.addEventListener('click', () => closeModal('user-modal-backdrop')));
  $('#modal-backdrop').addEventListener('click', event => { if (event.target.id === 'modal-backdrop') closeModal('modal-backdrop'); });
  $('#user-modal-backdrop').addEventListener('click', event => { if (event.target.id === 'user-modal-backdrop') closeModal('user-modal-backdrop'); });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      closeModal('modal-backdrop');
      closeModal('user-modal-backdrop');
      $('#sidebar').classList.remove('is-open');
    }
  });

  $('#today-label').textContent = new Intl.DateTimeFormat('es-EC', { dateStyle: 'medium' }).format(new Date());
  render();
  persist();
})();
