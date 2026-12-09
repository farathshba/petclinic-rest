/* PetClinic frontend — plain JS, no build step.
   Talks to the spring-petclinic-rest API (default: http://localhost:9966/petclinic/api). */
'use strict';

const API_BASE = localStorage.getItem('petclinic.apiBase') || 'http://localhost:9966/petclinic/api';

const $ = (id) => document.getElementById(id);
const views = ['view-owners', 'view-vets', 'view-owner-form', 'view-owner-detail'];

function showView(id) {
  views.forEach((v) => $(v).classList.toggle('hidden', v !== id));
}

function toast(text, isError = false) {
  const t = $('toast');
  t.textContent = text;
  t.classList.toggle('error', isError);
  t.classList.remove('hidden');
  setTimeout(() => t.classList.add('hidden'), 3500);
}

async function api(path, opts = {}) {
  const res = await fetch(API_BASE + path, {
    headers: { 'Content-Type': 'application/json' },
    ...opts,
  });
  if (opts.method && opts.method !== 'GET') {
    return { status: res.status, ok: res.ok, body: await res.json().catch(() => null) };
  }
  if (!res.ok) throw new Error('API error ' + res.status);
  return { status: res.status, ok: true, body: await res.json() };
}

const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ---------- Owners list ---------- */

async function loadOwners(lastName = '') {
  const q = lastName ? '?lastName=' + encodeURIComponent(lastName) : '';
  const { body: owners } = await api('/owners' + q);
  const tbody = $('owners-tbody');
  tbody.innerHTML = '';
  $('owners-empty').classList.toggle('hidden', owners.length > 0);
  owners.forEach((o) => {
    const tr = document.createElement('tr');
    tr.setAttribute('data-testid', 'owner-row-' + o.id);
    tr.innerHTML = `
      <td><a href="#" class="owner-link" data-id="${o.id}" data-testid="owner-link-${o.id}">${esc(o.firstName)} ${esc(o.lastName)}</a></td>
      <td>${esc(o.address)}</td>
      <td>${esc(o.city)}</td>
      <td data-testid="owner-telephone-${o.id}">${esc(o.telephone)}</td>
      <td>${(o.pets || []).map((p) => esc(p.name)).join(', ')}</td>
      <td><button class="danger owner-delete" data-id="${o.id}" data-testid="btn-delete-owner-${o.id}">Delete</button></td>`;
    tbody.appendChild(tr);
  });
  tbody.querySelectorAll('.owner-link').forEach((a) =>
    a.addEventListener('click', (e) => { e.preventDefault(); showOwner(a.dataset.id); }));
  tbody.querySelectorAll('.owner-delete').forEach((btn) =>
    btn.addEventListener('click', () => deleteOwner(btn.dataset.id)));
}

async function deleteOwner(id) {
  if (!confirm('Delete this owner?')) return;
  const r = await api('/owners/' + id, { method: 'DELETE' });
  toast(r.status === 204 ? 'Owner deleted' : 'Delete returned HTTP ' + r.status, r.status !== 204);
  loadOwners($('owner-search').value.trim());
}

/* ---------- Owner form (add / edit) ---------- */

function openOwnerForm(owner) {
  $('owner-form-title').textContent = owner ? 'Edit Owner' : 'Add Owner';
  $('owner-id').value = owner ? owner.id : '';
  $('f-firstName').value = owner ? owner.firstName : '';
  $('f-lastName').value = owner ? owner.lastName : '';
  $('f-address').value = owner ? owner.address : '';
  $('f-city').value = owner ? owner.city : '';
  $('f-telephone').value = owner ? owner.telephone : '';
  $('owner-form-msg').classList.add('hidden');
  showView('view-owner-form');
}

async function saveOwner(e) {
  e.preventDefault();
  const id = $('owner-id').value;
  const payload = {
    firstName: $('f-firstName').value.trim(),
    lastName: $('f-lastName').value.trim(),
    address: $('f-address').value.trim(),
    city: $('f-city').value.trim(),
    telephone: $('f-telephone').value.trim(),
  };
  const r = await api('/owners' + (id ? '/' + id : ''), {
    method: id ? 'PUT' : 'POST',
    body: JSON.stringify(payload),
  });
  const msg = $('owner-form-msg');
  msg.classList.remove('hidden');
  if (r.ok) {
    msg.className = 'msg success';
    msg.textContent = 'Saved (HTTP ' + r.status + ')';
    toast('Owner saved');
    showView('view-owners');
    loadOwners();
  } else {
    msg.className = 'msg error';
    msg.textContent = 'Save failed (HTTP ' + r.status + ')';
    toast('Save failed', true);
  }
}

/* ---------- Owner detail ---------- */

let currentOwner = null;

async function showOwner(id) {
  const r = await api('/owners/' + id);
  const owner = r.body;
  if (!owner || !owner.id) {
    showView('view-owners');
    toast('Owner not found (HTTP ' + r.status + ')', true);
    return;
  }
  currentOwner = owner;
  $('owner-detail-name').textContent = owner.firstName + ' ' + owner.lastName;
  $('owner-detail-info').innerHTML = `
    <div data-testid="owner-info-address">${esc(owner.address)}</div>
    <div data-testid="owner-info-city">${esc(owner.city)}</div>
    <div data-testid="owner-info-telephone">${esc(owner.telephone)}</div>
    <button id="btn-edit-owner" data-testid="btn-edit-owner">Edit</button>`;
  $('btn-edit-owner').addEventListener('click', () => openOwnerForm(owner));
  renderPets(owner);
  showView('view-owner-detail');
}

function renderPets(owner) {
  const wrap = $('owner-pets');
  wrap.innerHTML = '';
  (owner.pets || []).forEach((p) => {
    const card = document.createElement('div');
    card.className = 'card pet-card';
    card.setAttribute('data-testid', 'pet-card-' + p.id);
    const visits = (p.visits || [])
      .map((v) => `<li>${esc(v.date)} — ${esc(v.description)}</li>`).join('');
    card.innerHTML = `
      <h3 data-testid="pet-name-${p.id}">${esc(p.name)}</h3>
      <div class="pet-meta">
        <span data-testid="pet-type-${p.id}">${esc(p.type ? p.type.name : '')}</span>
        <span data-testid="pet-birth-${p.id}">born ${esc(p.birthDate)}</span>
      </div>
      <h4>Visits</h4>
      <ul data-testid="pet-visits-${p.id}">${visits || '<li>No visits yet</li>'}</ul>`;
    wrap.appendChild(card);
  });
  if (!(owner.pets || []).length) {
    wrap.innerHTML = '<p class="empty" data-testid="owner-no-pets">No pets yet.</p>';
  }
}

/* ---------- Pet form ---------- */

async function loadPetTypes() {
  const { body: types } = await api('/pettypes');
  const sel = $('p-type');
  sel.innerHTML = types.map((t) => `<option value="${t.id}">${esc(t.name)}</option>`).join('');
}

function openPetForm() {
  $('pet-form-wrap').classList.remove('hidden');
  $('p-name').value = '';
  $('p-birthDate').value = '';
  loadPetTypes();
}

async function savePet(e) {
  e.preventDefault();
  const typeSel = $('p-type');
  const payload = {
    name: $('p-name').value.trim(),
    birthDate: $('p-birthDate').value,
    type: { id: Number(typeSel.value), name: typeSel.options[typeSel.selectedIndex].text },
  };
  const r = await api(`/owners/${currentOwner.id}/pets`, { method: 'POST', body: JSON.stringify(payload) });
  const msg = $('pet-form-msg');
  msg.classList.remove('hidden');
  if (r.ok) {
    msg.className = 'msg success';
    msg.textContent = 'Pet added (HTTP ' + r.status + ')';
    $('pet-form-wrap').classList.add('hidden');
    showOwner(currentOwner.id);
  } else {
    msg.className = 'msg error';
    msg.textContent = 'Failed to add pet (HTTP ' + r.status + ')';
  }
}

/* ---------- Visit form ---------- */

function openVisitForm() {
  const sel = $('v-pet');
  sel.innerHTML = (currentOwner.pets || [])
    .map((p) => `<option value="${p.id}">${esc(p.name)}</option>`).join('');
  if (!sel.options.length) { toast('Add a pet first', true); return; }
  $('v-date').value = new Date().toISOString().slice(0, 10);
  $('v-description').value = '';
  $('visit-form-wrap').classList.remove('hidden');
}

async function saveVisit(e) {
  e.preventDefault();
  const petId = $('v-pet').value;
  const payload = { date: $('v-date').value, description: $('v-description').value.trim() };
  const r = await api(`/owners/${currentOwner.id}/pets/${petId}/visits`, { method: 'POST', body: JSON.stringify(payload) });
  const msg = $('visit-form-msg');
  msg.classList.remove('hidden');
  if (r.ok) {
    msg.className = 'msg success';
    msg.textContent = 'Visit added (HTTP ' + r.status + ')';
    $('visit-form-wrap').classList.add('hidden');
    showOwner(currentOwner.id);
  } else {
    msg.className = 'msg error';
    msg.textContent = 'Failed to add visit (HTTP ' + r.status + ')';
  }
}

/* ---------- Vets ---------- */

async function loadVets() {
  const { body: vets } = await api('/vets');
  const tbody = $('vets-tbody');
  tbody.innerHTML = vets.map((v) => `
    <tr data-testid="vet-row-${v.id}">
      <td>${esc(v.firstName)} ${esc(v.lastName)}</td>
      <td>${(v.specialties || []).map((s) => esc(s.name)).join(', ') || '—'}</td>
    </tr>`).join('');
}

/* ---------- Wiring ---------- */

$('nav-owners').addEventListener('click', (e) => {
  e.preventDefault();
  document.querySelectorAll('.nav-link').forEach((a) => a.classList.remove('active'));
  $('nav-owners').classList.add('active');
  showView('view-owners');
  loadOwners($('owner-search').value.trim());
});

$('nav-vets').addEventListener('click', (e) => {
  e.preventDefault();
  document.querySelectorAll('.nav-link').forEach((a) => a.classList.remove('active'));
  $('nav-vets').classList.add('active');
  showView('view-vets');
  loadVets();
});

$('btn-search').addEventListener('click', () => loadOwners($('owner-search').value.trim()));
$('owner-search').addEventListener('keydown', (e) => { if (e.key === 'Enter') loadOwners(e.target.value.trim()); });
$('btn-add-owner').addEventListener('click', () => openOwnerForm(null));
$('owner-form').addEventListener('submit', saveOwner);
$('btn-cancel-owner').addEventListener('click', () => { showView('view-owners'); loadOwners(); });
$('btn-back').addEventListener('click', () => { showView('view-owners'); loadOwners(); });
$('btn-add-pet').addEventListener('click', openPetForm);
$('btn-cancel-pet').addEventListener('click', () => $('pet-form-wrap').classList.add('hidden'));
$('pet-form').addEventListener('submit', savePet);
$('btn-cancel-visit').addEventListener('click', () => $('visit-form-wrap').classList.add('hidden'));
$('visit-form').addEventListener('submit', saveVisit);

/* add-visit button appears with each owner view; use delegation */
$('view-owner-detail').addEventListener('click', (e) => {
  if (e.target && e.target.id === 'btn-add-visit') openVisitForm();
});

/* Inject an "Add Visit" trigger into the detail view */
const origShowOwner = showOwner;
showOwner = async function (id) {
  await origShowOwner(id);
  if (!$('btn-add-visit')) {
    const btn = document.createElement('button');
    btn.id = 'btn-add-visit';
    btn.setAttribute('data-testid', 'btn-add-visit');
    btn.className = 'primary';
    btn.textContent = 'Add Visit';
    $('owner-pets').after(btn);
  }
};

loadOwners();
