(function(){
  var DATA = [];
  var MATCHED_COUNT = 0;

  var CAT_ORDER = ['Visage','Corps','Cheveux'];
  var CAT_LABEL = {'Visage':'Visage','Corps':'Corps','Cheveux':'Cheveux'};

  function slugify(s){
    return s.toString().normalize('NFKD').replace(/[̀-ͯ]/g,'')
      .toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/(^-|-$)/g,'');
  }
  function esc(s){
    return (s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  }

  var navScroll = document.getElementById('navScroll');
  var content = document.getElementById('content');
  var searchInput = document.getElementById('search');
  var sideFoot = document.getElementById('sideFoot');
  var sidebar = document.getElementById('sidebar');
  var menuBtn = document.getElementById('menuBtn');
  var sidebarClose = document.getElementById('sidebarClose');
  var sidebarBackdrop = document.getElementById('sidebarBackdrop');

  function openSidebar(){ sidebar.classList.add('open'); sidebarBackdrop.classList.add('show'); }
  function closeSidebar(){ sidebar.classList.remove('open'); sidebarBackdrop.classList.remove('show'); }

  menuBtn.addEventListener('click', function(){
    sidebar.classList.contains('open') ? closeSidebar() : openSidebar();
  });
  sidebarClose.addEventListener('click', closeSidebar);
  sidebarBackdrop.addEventListener('click', closeSidebar);
  document.addEventListener('keydown', function(e){
    if (e.key === 'Escape') closeSidebar();
  });

  function renderNav(filterText){
    var q = (filterText||'').trim().toLowerCase();
    var groups = {};
    CAT_ORDER.forEach(function(c){ groups[c] = []; });
    DATA.forEach(function(p){
      if (q && p.name.toLowerCase().indexOf(q) === -1) return;
      (groups[p.cat] = groups[p.cat] || []).push(p);
    });
    var html = '';
    var any = false;
    CAT_ORDER.forEach(function(cat){
      var items = groups[cat] || [];
      if (!items.length) return;
      any = true;
      html += '<div class="nav-group"><div class="nav-group-head"><span>' + CAT_LABEL[cat] + '</span><span>' + items.length + '</span></div>';
      items.forEach(function(p){
        var dot = p.matched ? '' : '<span class="dot-tbd" title="Fiche à compléter">•</span>';
        var thumb = p.photo
          ? '<img class="nav-thumb" src="' + p.photo + '" alt="" loading="lazy">'
          : '<span class="nav-thumb-empty" aria-hidden="true"></span>';
        html += '<button class="nav-item" data-slug="' + p._slug + '">' + thumb + '<span class="nm">' + esc(p.name) + '</span>' + dot + '</button>';
      });
      html += '</div>';
    });
    if (!any) html = '<div class="no-results">Aucun produit trouvé.</div>';
    navScroll.innerHTML = html;
    Array.prototype.forEach.call(navScroll.querySelectorAll('.nav-item'), function(btn){
      btn.addEventListener('click', function(){
        location.hash = '#/' + btn.getAttribute('data-slug');
        closeSidebar();
      });
    });
    markActive();
  }

  function markActive(){
    var slug = currentSlug();
    Array.prototype.forEach.call(navScroll.querySelectorAll('.nav-item'), function(btn){
      btn.classList.toggle('active', btn.getAttribute('data-slug') === slug);
    });
  }

  function currentSlug(){
    var h = location.hash.replace('#/', '');
    return h || null;
  }

  function renderIntro(){
    var byCat = {};
    DATA.forEach(function(p){ byCat[p.cat] = (byCat[p.cat]||0)+1; });
    content.innerHTML =
      '<div class="intro">' +
        '<div class="motif-big motif" aria-hidden="true"></div>' +
        '<h1>Catalogue des <span>fiches produits</span></h1>' +
        '<p>' + DATA.length + ' produits du catalogue N\'tifafa Beauty. ' + MATCHED_COUNT + ' fiches sont documentées à partir de l\'étiquette officielle réelle du produit &mdash; ingrédients INCI, mode d\'emploi, PAO et numéro de lot inclus. Les ' + (DATA.length - MATCHED_COUNT) + ' autres (marquées <span class="dot-tbd" style="font-size:13px;">&bull;</span> dans le menu) reprennent les informations du site en attendant leur étiquette. Choisissez un produit dans le menu pour consulter sa fiche.</p>' +
        '<div class="intro-stats">' +
          CAT_ORDER.map(function(c){
            return '<div class="intro-stat"><div class="num">' + (byCat[c]||0) + '</div><div class="lbl">' + CAT_LABEL[c] + '</div></div>';
          }).join('') +
        '</div>' +
      '</div>';
  }

  function renderFiche(p){
    var gapMsg = p.matched ? 'Non précisé sur l\'étiquette d\'origine.' : 'À compléter — aucune étiquette officielle disponible pour ce produit à ce jour.';

    var benefHtml = p.benefices && p.benefices.length
      ? '<div class="pills">' + p.benefices.map(function(b){ return '<span class="pill">' + esc(b) + '</span>'; }).join('') + '</div>'
      : '<div class="desc empty">' + (p.matched ? 'Bénéfices non détaillés séparément sur l\'étiquette.' : 'À compléter.') + '</div>';

    var descHtml = p.desc
      ? '<p class="desc">' + esc(p.desc) + '</p>'
      : '<p class="desc empty">' + gapMsg + '</p>';

    var usageHtml = p.usage
      ? '<div class="field-value">' + esc(p.usage) + '</div>'
      : '<div class="field-value muted">' + gapMsg + '</div>';

    var precauHtml = p.precautions
      ? '<div class="field-value">' + esc(p.precautions) + '</div>'
      : '<div class="field-value muted">' + gapMsg + '</div>';

    var ingrHtml = p.ingredients
      ? esc(p.ingredients)
      : (p.matched ? 'Liste non lisible sur l\'étiquette fournie.' : 'À compléter — aucune étiquette officielle disponible pour ce produit à ce jour.');

    var noteHtml = p.note
      ? '<div class="anomaly"><div class="field-label">' + (p.matched ? 'À vérifier' : 'Statut') + '</div>' + esc(p.note) + '</div>'
      : '';

    var tbdBanner = p.matched ? '' :
      '<div class="tbd-banner"><div class="field-label">Fiche à compléter</div>Aucune étiquette officielle n\'a encore été fournie pour ce produit — cette fiche reprend uniquement les informations publiées sur le site (nom, catégorie, contenance). Dès réception de l\'étiquette réelle, les sections ci-dessous seront complétées avec les données officielles.</div>';

    var idx = DATA.indexOf(p) + 1;
    var prev = findByIdxFor(p, -1);
    var next = findByIdxFor(p, 1);

    content.innerHTML =
      '<div class="sheet">' +
        '<div class="eyebrow">' +
          '<span class="eyebrow-label">Fiche produit</span>' +
          '<span class="eyebrow-label">' + String(idx).padStart(2,'0') + ' / ' + DATA.length + '</span>' +
        '</div>' +
        (p.photo ? '<div class="hero-photo"><img src="' + p.photo + '" alt="' + esc(p.name) + '"></div>' : '') +

        '<div class="identity">' +
          '<div>' +
            '<div class="id-type">' + esc(p.cat) + '</div>' +
            '<h1 class="product-name">' + esc(p.name) + '</h1>' +
          '</div>' +
          '<div class="id-meta">' +
            'Contenance : ' + esc(p.contenance || 'non communiquée') + '<br>' +
            'Code-barre : ' + esc(p.ean || 'non communiqué') + '<br>' +
            (p.pcb ? 'Conditionnement : PCB ' + p.pcb : '') +
          '</div>' +
        '</div>' +

        tbdBanner +

        '<section class="block">' +
          '<div class="block-head"><span class="block-num">01</span><span class="block-title">Présentation commerciale</span></div>' +
          descHtml + benefHtml +
        '</section>' +

        '<section class="block">' +
          '<div class="block-head"><span class="block-num">02</span><span class="block-title">Utilisation et précautions</span></div>' +
          '<div class="two-col">' +
            '<div><div class="field-label">Conseils d\'utilisation</div>' + usageHtml + '</div>' +
            '<div><div class="field-label">Précautions d\'emploi</div>' + precauHtml + '</div>' +
          '</div>' +
        '</section>' +

        '<section class="block">' +
          '<div class="block-head"><span class="block-num">03</span><span class="block-title">Composition et traçabilité</span></div>' +
          '<div class="inci-panel">' +
            '<div class="inci-label">Liste des ingrédients (INCI)</div>' +
            '<div class="inci-list">' + ingrHtml + '</div>' +
          '</div>' +
          '<div class="trace-row">' +
            '<div class="trace-item"><div class="field-label">PAO</div><div class="field-value">' + esc(p.pao || 'Non spécifiée') + '</div></div>' +
            '<div class="trace-item" style="grid-column: span 2;"><div class="field-label">N° de lot / DLUO</div><div class="field-value">' + esc(p.lot || 'Non spécifié') + '</div></div>' +
          '</div>' +
          noteHtml +
        '</section>' +

        '<footer class="source">' +
          '<div class="source-note"><strong>Source :</strong> ' + (p.matched ? 'étiquette officielle N\'tifafa (réf. ' + esc(p.source) + '), transcrite fidèlement — aucune donnée inventée.' : 'fiche produit du site ntifafabeauty.com — aucune étiquette officielle disponible, aucune donnée inventée.') + '</div>' +
          '<div class="source-note"><strong>Catalogue :</strong> ' + MATCHED_COUNT + ' fiches sur ' + DATA.length + ' confirmées avec étiquette officielle.</div>' +
        '</footer>' +

        '<div class="fiche-nav">' +
          '<button ' + (prev ? '' : 'disabled') + ' id="prevBtn">' + (prev ? '← ' + esc(prev.name) : '← Début du catalogue') + '</button>' +
          '<button ' + (next ? '' : 'disabled') + ' id="nextBtn">' + (next ? esc(next.name) + ' →' : 'Fin du catalogue →') + '</button>' +
        '</div>' +
      '</div>';

    var prevBtn = document.getElementById('prevBtn');
    var nextBtn = document.getElementById('nextBtn');
    if (prev) prevBtn.addEventListener('click', function(){ location.hash = '#/' + prev._slug; });
    if (next) nextBtn.addEventListener('click', function(){ location.hash = '#/' + next._slug; });

    window.scrollTo(0,0);
    content.scrollTop = 0;
  }

  function findByIdxFor(p, delta){
    var idx = DATA.indexOf(p);
    var n = idx + delta;
    if (n < 0 || n >= DATA.length) return null;
    return DATA[n];
  }

  function route(){
    var slug = currentSlug();
    if (!slug){ renderIntro(); markActive(); return; }
    var p = DATA.find(function(x){ return x._slug === slug; });
    if (!p){ renderIntro(); markActive(); return; }
    renderFiche(p);
    markActive();
  }

  var searchTimer;
  searchInput.addEventListener('input', function(){
    clearTimeout(searchTimer);
    var v = searchInput.value;
    searchTimer = setTimeout(function(){ renderNav(v); }, 80);
  });

  content.innerHTML = '<div class="loading">Chargement du catalogue…</div>';

  fetch('/api/products')
    .then(function(r){
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    })
    .then(function(json){
      DATA = json;
      DATA.forEach(function(p, i){ p._idx = i; p._slug = p.slug || slugify(p.name); });
      MATCHED_COUNT = DATA.filter(function(p){ return p.matched; }).length;
      sideFoot.innerHTML = DATA.length + ' fiches &middot; ' + MATCHED_COUNT + ' avec étiquette officielle<br>' + (DATA.length - MATCHED_COUNT) + ' à compléter (marquées <span class="dot-tbd">&bull;</span>)' +
        '<div class="credit">Site by <a href="https://www.nextwavesn.com/" target="_blank" rel="noopener">NextWave</a></div>';
      window.addEventListener('hashchange', route);
      renderNav('');
      route();
    })
    .catch(function(err){
      content.innerHTML = '<div class="loading">Erreur de chargement du catalogue (' + esc(err.message) + '). Si vous ouvrez ce fichier directement depuis le disque, lancez plutôt un serveur local (voir README).</div>';
    });
})();
