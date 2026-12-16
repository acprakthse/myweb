'use strict';

(() => {
  const params = new URLSearchParams(location.search);
  const level = Object.hasOwn(jenjang, params.get('jenjang')) ? params.get('jenjang') : 'sd';
  const subject = Object.hasOwn(bidang, params.get('bidang')) ? params.get('bidang') : 'semua';
  const get = id => document.getElementById(id);
  const search = get('query');
  const term = () => (search ? search.value : params.get('q') || '').trim().slice(0,100);
  const matches = (item, key) => item[level] && (key === 'semua' || item.bidang === key);
  const normalize = value => value.toLocaleLowerCase('id');
  const titleFor = item => item[level].judul || item.judul;
  const result = key => daftarMateri.filter(item => matches(item, key) &&
    normalize([item.judul, titleFor(item), bidang[item.bidang], item[level].ringkasan].join(' ')).includes(normalize(term())));

  function url(key, target, topic, query = '') {
    const values = new URLSearchParams({jenjang:target, bidang:key});
    if (topic) values.set('topik', topic);
    if (query) values.set('q', query);
    return (topic ? './materi.html?' : './katalog.html?') + values;
  }

  function link(label, href, current) {
    const a = document.createElement('a');
    a.href = href;
    a.textContent = label;
    if (current) a.setAttribute('aria-current','page');
    return a;
  }

  function levels(key, item) {
    const nav = document.querySelector('.levels');
    for (const [value, label] of Object.entries(jenjang)) {
      if (item && !item[value]) continue;
      nav.append(link(label, url(key, value, item?.id), value === level));
    }
  }

  function catalog() {
    get('back').href = get('map').href;
    get('campus').src = './ilustrasi/' + level + '.webp';
    levels(subject);
    for (const [key, label] of Object.entries({semua:'Semua', ...bidang})) {
      const a = link(label, url(key, level), subject === key);
      a.dataset.subject = key;
      get('subjects').append(a);
    }
    const title = (bidang[subject] || 'Semua materi') + ' · ' + jenjang[level];
    get('title').textContent = title;
    document.title = title + ' · Ruang Belajar';

    function render() {
      const topics = result(subject);
      const cards = document.createDocumentFragment();
      for (const item of topics) {
        const card = get('card').content.firstElementChild.cloneNode(true);
        card.href = url(subject, level, item.id, term());
        card.dataset.subject = item.bidang;
        const image = card.querySelector('img');
        image.src = item.gambar;
        if (cards.childElementCount < 3) image.loading = 'eager';
        card.querySelector('.subject').textContent = bidang[item.bidang];
        card.querySelector('h3').textContent = titleFor(item);
        card.querySelector('p').textContent = item[level].ringkasan;
        cards.append(card);
      }
      get('catalog').replaceChildren(cards);
      get('count').textContent = topics.length + ' materi';
      get('empty').hidden = topics.length > 0;
    }
    search.value = params.get('q')?.slice(0,100) || '';
    search.addEventListener('input', () => {
      history.replaceState(null,'',url(subject,level,null,term()));
      render();
    });
    get('clear').addEventListener('click', () => {
      location.href = url('semua',level);
    });
    render();
  }

  function lesson() {
    const id = params.get('topik') ?? daftarMateri.find(item => matches(item,subject))?.id;
    const item = daftarMateri.find(entry => entry.id === id);
    if (!item?.[level]) {
      get('missing').hidden = false;
      get('missing').querySelector('a').href = get('back').href = url(subject,level);
      return;
    }
    const key = params.get('bidang') === 'semua' ? 'semua' : item.bidang;
    const content = item[level];
    levels(key,item);
    document.title = titleFor(item) + ' · ' + jenjang[level] + ' · Ruang Belajar';
    document.body.dataset.subject = item.bidang;
    get('category').href = url(item.bidang, level);
    get('category').textContent = bidang[item.bidang];
    get('topic').textContent = titleFor(item);
    get('intro').textContent = content.ringkasan;
    get('figure').src = item.gambar;
    get('figure').alt = item.alt;
    get('explanation').textContent = content.pengantar;
    get('example').textContent = content.contoh;
    get('list').href = get('back').href = url(key,level,null,term());
    const topics = result(key);
    if (topics.length > 1) {
      const next = topics[(topics.indexOf(item)+1) % topics.length];
      get('next').href = url(key,level,next.id,term());
      get('next').textContent = titleFor(next) + ' →';
    } else get('next').hidden = true;
    document.querySelector('.detail').hidden = false;
    document.querySelector('article').hidden = false;
    exercise(content);
    activity(item);
  }

  function exercise(content) {
    get('quiz-heading').textContent = content.soal;
    const answers = get('answers');
    const solution = get('solution');
    get('reason').textContent = content.pembahasan;
    content.pilihan.forEach((answer,index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = answer;
      button.setAttribute('aria-pressed','false');
      button.addEventListener('click', () => {
        const ok = index === content.benar;
        for (const choice of answers.children) choice.setAttribute('aria-pressed', String(choice === button));
        answers.dataset.correct = String(ok);
        get('feedback').textContent = ok ? 'Benar!' : 'Belum tepat. Coba lagi atau lihat pembahasan.';
        solution.hidden = !content.pembahasan;
        solution.open = ok;
      });
      answers.append(button);
    });
  }

  // Only load the original interactive lesson when requested. Closing it releases
  // the WebGL context and leaves the reading position and quiz answer intact.
  function activity(item) {
    const dialog = document.querySelector('dialog');
    const launch = get('launch');
    launch.hidden = !item.simulasi;
    if (!item.simulasi) return;
    launch.querySelector('span').textContent = item.aksi;
    get('activity').textContent = titleFor(item) + ' · ' + jenjang[level];
    launch.addEventListener('click', () => {
      const frame = document.createElement('iframe');
      const src = new URL(item.simulasi, location.href);
      src.searchParams.set('jenjang',level);
      src.searchParams.set('semat','1');
      frame.title = item.aksi;
      // Keep the simulator from navigating to the site homepage inside the dialog.
      frame.addEventListener('load', () => {
        frame.contentDocument?.querySelector('a.home-link[href="/"]')?.remove();
      }, {once:true});
      frame.src = src.href;
      dialog.append(frame);
      dialog.showModal();
    });
    get('close').addEventListener('click', () => dialog.close());
    dialog.addEventListener('close', () => dialog.querySelector('iframe')?.remove());
  }

  get('map').href = './?jenjang=' + level;
  if (get('catalog')) catalog();
  else lesson();
})();
