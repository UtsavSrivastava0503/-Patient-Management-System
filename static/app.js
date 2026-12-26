const $ = s => document.querySelector(s);
const main = $('#main');
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const link = (r, id) => `#/${r}/${encodeURIComponent(id)}`;
const tag = v => `<span class="tag ${v === 'Obese' || v === 'Underweight' ? 'alert' : ''}">${esc(v)}</span>`;
const state = { q: '', gender: '', city: '', verdict: '', sort: 'id', dir: 1, page: 1 };
const SIZE = 8;
let visit = 0;

function toast(msg, bad) {
  $('#toast').innerHTML = `<p class="${bad ? 'bad' : ''}">${esc(msg)}</p>`;
  clearTimeout(toast.t);
  toast.t = setTimeout(() => $('#toast').innerHTML = '', 5000);
}
const head = (title, actions = '') => `<div class="head"><h1>${esc(title)}</h1><div>${actions}</div></div>`;
const empty = (text, extra = '') => `<div class="panel state"><p>${text}</p>${extra}</div>`;
const addBtn = '<a class="btn primary" href="#/new">Add patient</a>';

const columns = [['id', 'ID'], ['name', 'Name'], ['age', 'Age'], ['gender', 'Gender'], ['city', 'City'], ['bmi', 'BMI'], ['verdict', 'Verdict']];
const cells = p => columns.map(([k, label]) => `<td data-label="${label}">${
  k === 'name' ? `<a href="${link('patient', p.id)}">${esc(p.name)}</a>` : k === 'verdict' ? tag(p.verdict) : esc(p[k])
}</td>`).join('');

function dashboard(all) {
  const count = f => all.filter(f).length;
  const stats = [['Patients', all.length], ['BMI under 18.5', count(p => p.bmi < 18.5)],
    ['BMI 25 to 29.9', count(p => p.bmi >= 25 && p.bmi < 30)], ['BMI 30 or more', count(p => p.bmi >= 30)]];
  const latest = [...all].sort((a, b) => b.id.localeCompare(a.id, undefined, { numeric: true })).slice(0, 5);
  main.innerHTML = head('Dashboard', addBtn) + (all.length ? `
    <div class="panel counts">${stats.map(([l, n]) => `<div><b>${n}</b>${l}</div>`).join('')}</div>
    <h2>Highest patient IDs</h2>
    <table><thead><tr>${columns.map(c => `<th>${c[1]}</th>`).join('')}</tr></thead>
    <tbody>${latest.map(p => `<tr>${cells(p)}</tr>`).join('')}</tbody></table>`
    : empty('No patients yet. Add the first record.'));
}

function list(all) {
  const options = (key, label) => `<select data-f="${key}" aria-label="${label}"><option value="">${label}: all</option>${
    [...new Set(all.map(p => p[key]))].sort().map(v => `<option ${v === state[key] ? 'selected' : ''}>${esc(v)}</option>`).join('')}</select>`;
  for (const k of ['gender', 'city', 'verdict']) if (!all.some(p => p[k] === state[k])) state[k] = '';
  main.innerHTML = head('Patients', addBtn) + `<div class="tools">
    <input type="search" data-f="q" aria-label="Search" placeholder="Search name, ID or city" value="${esc(state.q)}">
    ${options('gender', 'Gender')}${options('city', 'City')}${options('verdict', 'Verdict')}</div><div id="results"></div>`;

  const draw = () => {
    const q = state.q.trim().toLowerCase(), k = state.sort;
    const found = all.filter(p =>
      `${p.id} ${p.name} ${p.city}`.toLowerCase().includes(q) &&
      ['gender', 'city', 'verdict'].every(f => !state[f] || p[f] === state[f])
    ).sort((a, b) => state.dir * String(a[k]).localeCompare(String(b[k]), undefined, { numeric: true }));
    const pages = Math.max(1, Math.ceil(found.length / SIZE));
    state.page = Math.min(state.page, pages);
    $('#results').innerHTML = found.length ? `<table><thead><tr>${columns.map(([key, l]) =>
      `<th aria-sort="${key === k ? (state.dir > 0 ? 'ascending' : 'descending') : 'none'}"><button data-sort="${key}">${l}${key === k ? (state.dir > 0 ? ' ▲' : ' ▼') : ''}</button></th>`).join('')}</tr></thead>
      <tbody>${found.slice((state.page - 1) * SIZE, state.page * SIZE).map(p => `<tr>${cells(p)}</tr>`).join('')}</tbody></table>
      <div class="actions"><span>${found.length} found, page ${state.page} of ${pages}</span>
      <button class="btn" data-page="-1" ${state.page === 1 ? 'disabled' : ''}>Previous</button>
      <button class="btn" data-page="1" ${state.page === pages ? 'disabled' : ''}>Next</button></div>`
      : empty(all.length ? 'No patients match. Clear the search or filters.' : 'No patients yet.');
  };
  main.querySelectorAll('[data-f]').forEach(el => el.oninput = () => { state[el.dataset.f] = el.value; state.page = 1; draw(); });
  $('#results').onclick = e => {
    const b = e.target.closest('button');
    if (!b) return;
    const { sort, page } = b.dataset;
    if (sort) { state.dir = state.sort === sort ? -state.dir : 1; state.sort = sort; }
    else state.page += +page;
    draw();
    $(sort ? `[data-sort="${sort}"]` : `[data-page="${page}"]:not(:disabled)`)?.focus();
  };
  draw();
}

function detail(p) {
  const pos = Math.min(100, Math.max(0, (p.bmi - 15) * 4)); // scale runs from BMI 15 to 40
  main.innerHTML = head(p.name, `<a class="btn" href="${link('edit', p.id)}">Edit</a> <button class="btn danger" id="del">Delete</button>`) + `
    <div class="panel"><h2>Details</h2><dl>${[['Patient ID', p.id], ['Age', p.age], ['Gender', p.gender], ['City', p.city],
      ['Height', p.height + ' m'], ['Weight', p.weight + ' kg']].map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join('')}</dl></div>
    <div class="panel"><h2>BMI ${esc(p.bmi)} ${tag(p.verdict)}</h2>
    <div class="scale" aria-hidden="true"><i style="left:${pos}%"></i></div>
    <small>Bands: under 18.5, 18.5 to 24.9, 25 to 29.9, 30 and above</small></div>`;
  $('#del').onclick = () => {
    const d = $('#confirm');
    d.returnValue = '';
    $('#cm').textContent = `${p.name} (${p.id}) will be permanently removed. This cannot be undone.`;
    d.onclose = async () => {
      if (d.returnValue !== 'yes') return;
      $('#del').disabled = true;
      try { await Api.remove(p.id); toast('Record deleted'); location.hash = '#/patients'; }
      catch (e) { toast(e.message, true); if ($('#del')) $('#del').disabled = false; }
    };
    d.showModal();
  };
}

function form(p) {
  const fields = [['id', 'Patient ID'], ['name', 'Full name'], ['city', 'City'], ['age', 'Age'], ['gender', 'Gender'], ['height', 'Height (metres)'], ['weight', 'Weight (kg)']];
  const control = k => k === 'gender'
    ? `<select id="gender" name="gender"><option value="">Choose</option>${['male', 'female', 'others'].map(g => `<option ${p?.gender === g ? 'selected' : ''}>${g}</option>`).join('')}</select>`
    : `<input id="${k}" name="${k}" ${['age', 'height', 'weight'].includes(k) ? `type="number" step="${k === 'age' ? 1 : 'any'}"` : ''} value="${esc(p?.[k])}" ${p && k === 'id' ? 'readonly' : ''}>`;
  main.innerHTML = head(p ? 'Edit patient' : 'Add patient') + `<form class="panel form" novalidate>
    ${fields.map(([k, l]) => `<div><label for="${k}">${l}</label>${control(k)}<small id="${k}-e"></small></div>`).join('')}
    <p class="error" role="alert"></p>
    <div class="actions"><a class="btn" href="${p ? link('patient', p.id) : '#/patients'}">Cancel</a><button class="btn primary">${p ? 'Save changes' : 'Add patient'}</button></div></form>`;
  const f = main.querySelector('form');
  f.onsubmit = async e => {
    e.preventDefault();
    const v = Object.fromEntries([...new FormData(f)].map(([k, x]) => [k, x.trim()]));
    for (const k of ['age', 'height', 'weight']) v[k] = v[k] === '' ? NaN : Number(v[k]);
    const errors = {};
    if (!p && !/^[A-Za-z0-9_-]+$/.test(v.id)) errors.id = 'Use letters, numbers, - or _, for example P006.';
    if (!v.name) errors.name = 'Enter the name.';
    if (!v.city) errors.city = 'Enter the city.';
    if (!(Number.isInteger(v.age) && v.age > 0 && v.age < 120)) errors.age = 'Enter a whole number from 1 to 119.';
    if (!v.gender) errors.gender = 'Choose a gender.';
    else if (p && v.gender === 'others' && p.gender !== 'others') errors.gender = 'The server cannot change gender to "others" yet.';
    if (!(v.height > 0 && v.height <= 2.75)) errors.height = 'Enter metres, for example 1.72 (not feet).';
    if (!(v.weight > 0)) errors.weight = 'Enter a weight above 0.';
    for (const [k] of fields) {
      $(`#${k}-e`).textContent = errors[k] || '';
      $('#' + k).setAttribute('aria-invalid', !!errors[k]);
      $('#' + k).setAttribute('aria-describedby', k + '-e');
    }
    const first = Object.keys(errors)[0];
    if (first) return $('#' + first).focus();
    const button = f.querySelector('button');
    button.disabled = true;
    f.querySelector('.error').textContent = '';
    try {
      if (p) {
        const changes = Object.fromEntries(Object.entries(v).filter(([k, x]) => k !== 'id' && x !== p[k]));
        if (Object.keys(changes).length) await Api.update(p.id, changes);
      } else await Api.create(v);
      toast(p ? 'Changes saved' : 'Patient added');
      location.hash = link('patient', p ? p.id : v.id);
    } catch (err) {
      f.querySelector('.error').textContent = err.message;
      button.disabled = false;
    }
  };
}

async function route() {
  const mine = ++visit;
  if ($('#confirm').open) $('#confirm').close('no');
  const [, page = '', raw = ''] = location.hash.split('/');
  document.querySelectorAll('[data-nav]').forEach(a => a.dataset.nav === page ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  if (page === 'new') return form();
  main.innerHTML = empty('Loading records…');
  try {
    const one = page === 'patient' || page === 'edit';
    const data = await (one ? Api.get(decodeURIComponent(raw)) : Api.list());
    if (mine !== visit) return;
    ({ patient: detail, edit: form, patients: list }[page] || dashboard)(data);
  } catch (e) {
    if (mine !== visit) return;
    main.innerHTML = empty(esc(e.message), '<button class="btn" id="retry">Try again</button>');
    $('#retry').onclick = route;
  }
}
$('#find').onsubmit = e => {
  e.preventDefault();
  Object.assign(state, { q: $('#findq').value, gender: '', city: '', verdict: '', page: 1 });
  location.hash === '#/patients' ? route() : location.hash = '#/patients';
};
document.addEventListener('keydown', e => {
  if (e.key === '/' && !/INPUT|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); $('#findq').focus(); }
});
addEventListener('hashchange', () => { route(); main.focus(); });
route();
