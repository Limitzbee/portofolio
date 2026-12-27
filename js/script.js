// ===== FUNGSI BANTU =====
const $ = selector => document.querySelector(selector);
const names = Object.keys(DATA);
const id = name => name.toLowerCase();

const go = name => {
  $('#' + id(name)).scrollIntoView();
};

// ===== MEMBUAT SECTION =====
for (const name of names) {
  const value = DATA[name];
  let html = '';

  if (typeof value === 'string') {
    html = `<p>${value}</p>`;
  } else if (Array.isArray(value)) {
    html = value
      .map(([judul, keterangan, deskripsi, file]) => {
        let tombol = '';

        if (file) {
          tombol = `<button data-f="${file}">Lihat file</button>`;
        } else if (file !== null) {
          tombol = '<small>File belum ditambahkan</small>';
        }

        return `
          <details>
            <summary>
              ${judul}
              <small>${keterangan}</small>
            </summary>
            ${deskripsi ? `<p>${deskripsi}</p>` : ''}
            ${tombol}
          </details>
        `;
      })
      .join('');
  } else {
    const kategori = ['Semua', ...Object.keys(value)];

    html = `
      <input
        id="cari"
        placeholder="Cari keahlian"
        aria-label="Cari keahlian"
      >
      <div class="chips" id="kat">
        ${kategori
          .map((k, i) => `<button class="${i ? '' : 'on'}">${k}</button>`)
          .join('')}
      </div>
      <div class="chips" id="skill"></div>
    `;
  }

  $('#main').innerHTML += `
    <section id="${id(name)}">
      <h2>${name}</h2>
      ${html}
    </section>
  `;
}

// ===== GALERI PROYEK =====
$('#proyek').innerHTML = `
  <p class="label">Portfolio</p>
  <h2>Project</h2>
  <p class="sub">Berikut beberapa project yang pernah dikembangkan</p>
  <div class="galeri">
    ${DATA.Proyek
      .map(([judul, link, deskripsi, gambar]) => `
        <article>
          <div class="thumb">
            <img
              src="${gambar}"
              alt="Tampilan ${judul}"
              onerror="this.remove()"
            >
          </div>
          <h3>${judul}</h3>
          ${link ? `<a href="${link}" target="_blank">Lihat Disini</a>` : ''}
          <p>${deskripsi}</p>
        </article>
      `)
      .join('')}
  </div>
`;

// ===== NAVBAR =====
$('#nav').innerHTML =
  '<a class="brand" href="#">hikmahdhika</a>' +
  names
    .map(name => `<button data-n="${name}">${name}</button>`)
    .join('') +
  `<button id="tema" type="button" aria-label="Ganti tema">
    <img class="ikon-moon" src="files/moon.png" alt="">
    <img class="ikon-sun" src="files/sun.png" alt="">
  </button>`;

// ===== TOPOLOGI (MENU) =====
const nodes = [
  ['Tentang', 130, 4],
  ['Pengalaman', 5, 95],
  ['Sertifikasi', 130, 95],
  ['Prestasi', 255, 95]
];

nodes.forEach(([name, x, y]) => {
  $('#topo').insertAdjacentHTML('beforeend', `
    <g class="node" tabindex="0" role="button" data-n="${name}">
      <rect x="${x}" y="${y}" width="80" height="28" rx="6"/>
      <text x="${x + 40}" y="${y + 18}">${name}</text>
    </g>
  `);
});

$('#topo').onkeydown = event => {
  const node = event.target.closest('.node');

  if (node && (event.key === 'Enter' || event.key === ' ')) {
    event.preventDefault();
    go(node.dataset.n);
  }
};

// ===== FILTER KEAHLIAN =====
let kat = 'Semua';

function skills() {
  const query = $('#cari').value.toLowerCase();
  const data = DATA.Keahlian;
  const daftar = kat === 'Semua' ? Object.values(data).flat() : data[kat];

  $('#skill').innerHTML =
    daftar
      .filter(item => item.toLowerCase().includes(query))
      .map(item => `<span class="btn">${item}</span>`)
      .join('') || 'Tidak ditemukan';
}

skills();
$('#cari').oninput = skills;

// ===== POPUP FILE =====
function bukaFile(path) {
  const gambar = /\.(png|jpe?g|webp|gif|svg)$/i.test(path);
  const el = document.createElement(gambar ? 'img' : 'iframe');

  el.src = path;

  if (gambar) {
    el.alt = 'Pratinjau dokumen';
  } else {
    el.title = 'Pratinjau dokumen';
  }

  $('#view').replaceChildren(el);
  $('#dlg').showModal();
}

// ===== KLIK =====
document.onclick = event => {
  const target = event.target.closest('[data-n], [data-f], #tema, #kat button');

  if (!target) return;

  if (target.dataset.n) {
    go(target.dataset.n);
  } else if (target.dataset.f) {
    bukaFile(target.dataset.f);
  } else if (target.id === 'tema') {
    const root = document.documentElement;
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  } else {
    kat = target.textContent;

    document.querySelectorAll('#kat button').forEach(button => {
      button.classList.toggle('on', button === target);
    });

    skills();
  }
};

// ===== TEMA AWAL =====
const modeGelap = matchMedia('(prefers-color-scheme: dark)').matches;
document.documentElement.dataset.theme = modeGelap ? 'dark' : 'light';

// ===== SCROLL =====
function onScroll() {
  const root = document.documentElement;
  const tinggi = root.scrollHeight - root.clientHeight;

  $('#bar').style.width = (root.scrollTop / tinggi) * 100 + '%';

  let aktif = names[0];

  for (const name of names) {
    if ($('#' + id(name)).getBoundingClientRect().top < 150) {
      aktif = name;
    }
  }

  document.querySelectorAll('nav [data-n]').forEach(button => {
    button.classList.toggle('on', button.dataset.n === aktif);
  });
}

addEventListener('scroll', onScroll);
onScroll();