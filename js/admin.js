(function () {
  var DATA = [];
  var current = null;

  var loginView = document.getElementById('loginView');
  var adminView = document.getElementById('adminView');
  var loginForm = document.getElementById('loginForm');
  var loginError = document.getElementById('loginError');
  var logoutBtn = document.getElementById('logoutBtn');
  var adminList = document.getElementById('adminList');
  var adminEditor = document.getElementById('adminEditor');

  function esc(s) {
    return (s || '').toString().replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function showLogin() {
    loginView.hidden = false;
    adminView.hidden = true;
  }

  function showAdmin() {
    loginView.hidden = true;
    adminView.hidden = false;
    loadProducts();
  }

  fetch('/api/me')
    .then(function (r) { return r.json(); })
    .then(function (d) { d.authenticated ? showAdmin() : showLogin(); })
    .catch(showLogin);

  loginForm.addEventListener('submit', function (e) {
    e.preventDefault();
    loginError.hidden = true;
    var username = document.getElementById('loginUser').value;
    var password = document.getElementById('loginPass').value;
    fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: username, password: password })
    })
      .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, data: d }; }); })
      .then(function (res) {
        if (!res.ok) {
          loginError.textContent = res.data.error || 'Connexion refusée.';
          loginError.hidden = false;
          return;
        }
        showAdmin();
      })
      .catch(function () {
        loginError.textContent = 'Erreur réseau.';
        loginError.hidden = false;
      });
  });

  logoutBtn.addEventListener('click', function () {
    fetch('/api/logout', { method: 'POST' }).then(function () { location.reload(); });
  });

  function loadProducts() {
    adminList.innerHTML = '<div class="loading" style="height:auto;padding:40px 0;">Chargement…</div>';
    fetch('/api/products')
      .then(function (r) { return r.json(); })
      .then(function (json) {
        DATA = json;
        renderList();
      });
  }

  function renderList() {
    var html = '';
    DATA.forEach(function (p) {
      var dot = p.matched ? '' : '<span class="dot-tbd" title="Fiche à compléter">•</span>';
      var active = current && current.id === p.id ? ' active' : '';
      html += '<button class="nav-item' + active + '" data-id="' + p.id + '"><span class="nm">' + esc(p.name) + '</span>' + dot + '</button>';
    });
    adminList.innerHTML = html || '<div class="no-results">Aucun produit.</div>';
    Array.prototype.forEach.call(adminList.querySelectorAll('.nav-item'), function (btn) {
      btn.addEventListener('click', function () {
        var id = Number(btn.getAttribute('data-id'));
        current = DATA.find(function (p) { return p.id === id; });
        renderEditor();
        adminList.classList.add('hide-mobile');
        adminEditor.classList.add('show');
      });
    });
  }

  function field(label, id, value, type) {
    type = type || 'text';
    return (
      '<div class="admin-field"><div class="field-label">' + esc(label) + '</div>' +
      '<input type="' + type + '" id="' + id + '" value="' + esc(value == null ? '' : value) + '"></div>'
    );
  }

  function textField(label, id, value) {
    return (
      '<div class="admin-field"><div class="field-label">' + esc(label) + '</div>' +
      '<textarea id="' + id + '">' + esc(value || '') + '</textarea></div>'
    );
  }

  function renderEditor() {
    if (!current) return;
    var p = current;
    adminEditor.innerHTML =
      '<button class="admin-back" type="button" id="backBtn">← Retour à la liste</button>' +
      '<h2 class="block-title" style="margin-bottom:24px;">' + esc(p.name) + '</h2>' +
      field('Nom', 'f_name', p.name) +
      '<div class="admin-field"><div class="field-label">Catégorie</div><select id="f_cat">' +
        ['Visage', 'Corps', 'Cheveux'].map(function (c) {
          return '<option value="' + c + '"' + (c === p.cat ? ' selected' : '') + '>' + c + '</option>';
        }).join('') +
      '</select></div>' +
      field('Contenance', 'f_contenance', p.contenance) +
      textField('Description', 'f_desc', p.desc) +
      field('Bénéfices (séparés par des virgules)', 'f_benefices', (p.benefices || []).join(', ')) +
      textField("Conseils d'utilisation", 'f_usage', p.usage) +
      textField("Précautions d'emploi", 'f_precautions', p.precautions) +
      textField('Ingrédients (INCI)', 'f_ingredients', p.ingredients) +
      field('PAO', 'f_pao', p.pao) +
      field('N° de lot / DLUO', 'f_lot', p.lot) +
      field('Code-barre (EAN)', 'f_ean', p.ean) +
      field('PCB', 'f_pcb', p.pcb == null ? '' : p.pcb, 'number') +
      field('Photo (chemin relatif, ex. images/mon-produit.jpg)', 'f_photo', p.photo || '') +
      field('Source', 'f_source', p.source) +
      textField('Note / anomalie à signaler', 'f_note', p.note) +
      '<div class="admin-field admin-field-check"><input type="checkbox" id="f_matched"' + (p.matched ? ' checked' : '') + '>' +
      '<label for="f_matched">Fiche complétée à partir de l\'étiquette officielle</label></div>' +
      '<div class="admin-save-row"><button class="menu-btn" id="saveBtn" type="button">Enregistrer</button>' +
      '<span class="admin-status" id="saveStatus"></span></div>';

    document.getElementById('backBtn').addEventListener('click', function () {
      adminList.classList.remove('hide-mobile');
      adminEditor.classList.remove('show');
    });
    document.getElementById('saveBtn').addEventListener('click', save);
  }

  function save() {
    var status = document.getElementById('saveStatus');
    status.className = 'admin-status';
    status.textContent = 'Enregistrement…';

    var pcbVal = document.getElementById('f_pcb').value;
    var payload = {
      id: current.id,
      name: document.getElementById('f_name').value,
      cat: document.getElementById('f_cat').value,
      contenance: document.getElementById('f_contenance').value,
      desc: document.getElementById('f_desc').value,
      benefices: document.getElementById('f_benefices').value.split(',').map(function (s) { return s.trim(); }).filter(Boolean),
      usage: document.getElementById('f_usage').value,
      precautions: document.getElementById('f_precautions').value,
      ingredients: document.getElementById('f_ingredients').value,
      pao: document.getElementById('f_pao').value,
      lot: document.getElementById('f_lot').value,
      ean: document.getElementById('f_ean').value,
      pcb: pcbVal === '' ? null : Number(pcbVal),
      photo: document.getElementById('f_photo').value || null,
      source: document.getElementById('f_source').value,
      note: document.getElementById('f_note').value,
      matched: document.getElementById('f_matched').checked
    };

    fetch('/api/products', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
      .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, data: d }; }); })
      .then(function (res) {
        if (!res.ok) {
          status.className = 'admin-status err';
          status.textContent = res.data.error || 'Erreur.';
          return;
        }
        status.className = 'admin-status ok';
        status.textContent = 'Enregistré.';
        var idx = DATA.findIndex(function (x) { return x.id === current.id; });
        DATA[idx] = res.data;
        current = res.data;
        renderList();
      })
      .catch(function () {
        status.className = 'admin-status err';
        status.textContent = 'Erreur réseau.';
      });
  }
})();
