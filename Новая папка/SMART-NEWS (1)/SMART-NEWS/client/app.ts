import { tr } from '/i18n.js';
import { R, h, C, ctx, useState, useEffect, useRef, kinds, dirs, labels, singular, stateLabels, metaLabels, href, localized, day, iso, ic, link, button, Section, Tag, Card, Empty, Modal, api, err, field, input, select, callout, formData, Consent, QR } from '/ui.js';
import { Dashboard } from '/admin.js';
const store = (k, v?) => {
  try {
    if (v !== undefined) localStorage.setItem('smart.' + k, v);
    return localStorage.getItem('smart.' + k);
  } catch {
    return null;
  }
};
const paths = Object.fromEntries(kinds.map(k => [dirs[k], k]));
const desc = {
  news: 'Мектеп өмірінен',
  contest: 'Шығармашылық пен жобалар',
  olympiad: 'Пәндік жарыстар',
  club: 'Қызығушылық клубтары'
};
const withKeys = (list, comp) => list.map(p => h(comp, {
  p,
  key: p.id
}));
function Brand() {
  const {
    t,
    data
  } = ctx();
  return link('/', [h('img', {
    src: data.school.logo || '/favicon.svg',
    alt: '',
    key: 1
  }), h('span', {
    key: 2
  }, h('b', null, 'SMART ', h('em', null, 'NEWS')), h('small', null, data.school.name || t('Мектеп порталы')))], 'brand');
}
function Header() {
  const {
    t,
    lang,
    setLang,
    dark,
    setDark,
    me,
    route,
    data,
    modal,
    setModal
  } = ctx();
  const [menu, setMenu] = useState(false);
  useEffect(() => setMenu(false), [route]);
  const current = location.pathname.split('/')[1],
    nav = [['/', 'Басты бет'], ...kinds.map(k => ['/' + dirs[k], labels[k]])];
  const news = data.posts.filter(x => x.kind === 'news'),
    unread = news.some(x => x.published > (store('read') || ''));
  return h(R.Fragment, null, h('a', {
    href: '#main',
    className: 'skip'
  }, t('Негізгі мазмұнға өту')), h('div', {
    className: 'utility'
  }, h('div', {
    className: 'shell utility-inner'
  }, h('span', {
    className: 'official'
  }, ic('cap', 17), data.school.name || t('Мектептің ақпараттық платформасы')), h('div', {
    className: 'utility-right'
  }, link('/calendar', [ic('calendar', 15), day(data.today, lang, {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  })], 'date-link'), h('label', {
    className: 'language'
  }, ic('globe', 15), h('select', {
    value: lang,
    onChange: e => setLang(e.target.value),
    'aria-label': t('Тіл')
  }, [['kk', 'ҚАЗ'], ['ru', 'РУС'], ['en', 'ENG']].map(([v, l]) => h('option', {
    value: v,
    key: v
  }, l)))), button(ic(dark ? 'sun' : 'moon', 15), () => setDark(!dark), 'theme', {
    'aria-label': t(dark ? 'Жарық режим' : 'Қараңғы режим')
  })))), h('header', {
    className: 'header'
  }, h('div', {
    className: 'shell header-inner'
  }, h(Brand), h('nav', {
    'aria-label': t('Мәзір'),
    className: menu ? 'nav open' : 'nav'
  }, nav.map(([p, l]) => link(p, t(l), current === p.slice(1) ? 'on' : '', {
    key: p,
    'aria-current': current === p.slice(1) ? 'page' : undefined
  }))), h('div', {
    className: 'actions'
  }, button(ic('search'), () => setModal('search'), 'iconbtn', {
    'aria-label': t('Іздеу')
  }), button([ic('bell'), unread && h('i', {
    key: 'mark',
    className: 'notif-dot'
  })], () => setModal('bell'), 'iconbtn', {
    'aria-label': t('Хабарландырулар')
  }), link(me ? me.role === 'student' ? '/account' : '/admin' : '/login', [ic(me ? 'user' : 'login', 17), h('span', {
    key: 'txt'
  }, t(me ? 'Жеке кабинет' : 'Кіру'))], 'btn primary loginbtn'), button(ic(menu ? 'close' : 'menu'), () => setMenu(!menu), 'iconbtn menubtn', {
    'aria-label': t('Мәзір'),
    'aria-expanded': menu
  })))));
}
function Agenda({
  list
}) {
  const {
    t,
    lang
  } = ctx();
  return h('div', {
    className: 'agenda'
  }, list.length ? list.map(p => link(href(p), [h('div', {
    className: 'date-tile',
    key: 'd'
  }, h('strong', null, p.date.slice(8)), h('span', null, day(p.date, lang, {
    month: 'short'
  }).replace('.', ''))), h('div', {
    className: 'ag-text',
    key: 't'
  }, h('span', {
    className: 'mini ' + p.kind
  }, t(singular[p.kind])), h('strong', null, p.title), h('small', null, ic('pin', 13), p.details.place || t('Мектеп порталы'), p.demo ? ' · ' + t('Үлгі дерек') : ''))], 'agenda-row', {
    key: p.id
  })) : h(Empty, {
    text: 'Әлі жарияланым жоқ'
  }));
}
function Home() {
  const {
    t,
    posts,
    data
  } = ctx();
  const news = posts.filter(p => p.kind === 'news').sort((a, b) => b.date.localeCompare(a.date));
  const soon = posts.filter(p => p.kind !== 'news' && p.date >= data.today).sort((a, b) => a.date.localeCompare(b.date));
  const robot = posts.find(p => p.kind === 'club' && /robot/i.test(p.id));
  return h(R.Fragment, null, h('div', {
    className: 'hero'
  }, h('div', {
    className: 'hero-photo'
  }, h('img', {
    src: '/media/hero.webp',
    alt: t('Робототехника сабағындағы оқушылар'),
    fetchPriority: 'high'
  })), h('div', {
    className: 'hero-copy'
  }, h('div', {
    className: 'eyebrow'
  }, h('i'), 'SMART NEWS', h('span', null, '/'), t('Мектеп порталы')), h('h1', null, t('Мектебіңдегі барлық'), h('br'), h('em', null, t('жаңалық бір жерде!'))), h('p', null, t('Жаңалықтарды оқы, байқаулар мен олимпиадаларға қатыс, өз үйірмеңді тап.')), h('div', {
    className: 'hero-buttons'
  }, link('/news', [ic('news', 18), t('Жаңалықтарды оқу')], 'btn hero-primary'), link('/calendar', [ic('calendar', 18), t('Күнтізбе')], 'btn hero-alt'))), robot && link(href(robot), [ic('club', 15), robot.title], 'photo-link')), h('div', {
    className: 'category-grid'
  }, kinds.map(k => link('/' + dirs[k], [h('span', {
    className: 'cat-icon ' + k,
    key: 'i'
  }, ic(k, 24)), h('span', {
    className: 'cat-name',
    key: 'n'
  }, h('strong', null, t(labels[k])), h('small', null, t(desc[k])))], 'category ' + k, {
    key: k
  }))), h('div', {
    className: 'news-layout'
  }, h(Section, {
    title: 'Соңғы жаңалықтар',
    url: '/news'
  }, news.length ? h('div', {
    className: 'story-grid two'
  }, withKeys(news.slice(0, 2), Card)) : h(Empty, {
    text: 'Әлі жарияланым жоқ'
  })), h(Section, {
    title: 'Алдағы іс-шаралар',
    url: '/calendar'
  }, h(Agenda, {
    list: soon.filter(p => p.kind !== 'club').slice(0, 3).length ? soon.filter(p => p.kind !== 'club').slice(0, 3) : soon.slice(0, 3)
  }))), news.some(p => p.details.important) && h(Section, {
    title: 'Маңызды хабарландырулар'
  }, h('div', {
    className: 'notice-list'
  }, news.filter(p => p.details.important).map(p => link(href(p), [ic('bell', 22), h('strong', {
    key: 't'
  }, p.title), h('span', {
    key: 'r'
  }, p.demo ? t('Үлгі дерек') : t('Толығырақ'))], 'notice', {
    key: p.id
  })))), ...['contest', 'olympiad', 'club'].map(k => h(Section, {
    key: k,
    title: k === 'contest' ? 'Танымал байқаулар' : labels[k],
    url: '/' + dirs[k]
  }, h('div', {
    className: 'story-grid three'
  }, withKeys(posts.filter(p => p.kind === k).sort((a, b) => k === 'contest' ? Number(b.deadline >= data.today) - Number(a.deadline >= data.today) || (b.popularity || 0) - (a.popularity || 0) || a.date.localeCompare(b.date) : a.title.localeCompare(b.title)).slice(0, 3), Card)), !posts.some(p => p.kind === k) && h(Empty, {
    text: 'Әлі жарияланым жоқ'
  }))));
}
function Bread({
  title,
  category
}) {
  const {
    t
  } = ctx();
  return h('div', {
    className: 'bread'
  }, link('/', t('Басты бет')), ic('chev', 13), category && link('/' + dirs[category], t(labels[category])), category && ic('chev', 13), h('span', null, title));
}
function Listing({
  kind
}) {
  const {
    t,
    posts,
    lang,
    data,
    go
  } = ctx();
  const query = new URLSearchParams(location.search),
    q = query.get('q') || '',
    tag = query.get('tag') || '',
    status = query.get('status') || '',
    from = query.get('from') || '',
    to = query.get('to') || '',
    sort = query.get('sort') || 'new',
    pg = Math.max(1, Number(query.get('page')) || 1);
  const change = (name, val) => {
    const qp = new URLSearchParams(location.search);
    val ? qp.set(name, val) : qp.delete(name);
    if (name !== 'page') qp.delete('page');
    go(location.pathname + (qp.size ? '?' + qp : ''), true);
  };
  const base = posts.filter(p => !kind || p.kind === kind),
    tags = [...new Set(base.map(p => p.tag).filter(Boolean))].sort();
  const filtered = base.filter(p => {
    const active = (!p.deadline || p.deadline >= data.today) && (p.kind === 'club' || p.date >= data.today);
    const texts = [p.title, p.summary, p.tag, ...Object.values(p.translations || {}).map(x => x.title)];
    return (!q || texts.join(' ').toLocaleLowerCase().includes(q.trim().toLocaleLowerCase())) && (!tag || p.tag === tag) && (!status || (status === 'active' ? active : !active)) && (!from || p.date >= from) && (!to || p.date <= to);
  }).sort((a, b) => sort === 'old' ? a.date.localeCompare(b.date) : b.date.localeCompare(a.date));
  const title = t(kind ? kind === 'news' ? 'Мектеп жаңалықтары' : labels[kind] : 'Іздеу нәтижелері');
  return h(R.Fragment, null, h(Bread, {
    title
  }), h('h1', {
    className: 'page-title'
  }, title), h('div', {
    className: 'filters'
  }, field(t('Іздеу'), h('div', {
    className: 'search-input'
  }, ic('search', 19), input('q', {
    value: q,
    onChange: e => change('q', e.target.value),
    placeholder: t('Іздеу үшін сөз енгізіңіз')
  }))), field(t('Санат'), select('tag', [['', t('Барлығы')], ...tags.map(s => [s, s])], undefined, {
    value: tag,
    onChange: e => change('tag', e.target.value)
  })), kind !== 'news' && field(t('Мәртебе'), select('status', [['', t('Барлығы')], ['active', t('Белсенді')], ['ended', t('Аяқталған')]], undefined, {
    value: status,
    onChange: e => change('status', e.target.value)
  })), field(t('Бастап'), input('from', {
    type: 'date',
    value: from,
    onChange: e => change('from', e.target.value)
  })), field(t('Дейін'), input('to', {
    type: 'date',
    min: from,
    value: to,
    onChange: e => change('to', e.target.value)
  })), field(t('Реті'), select('sort', [['new', t('Жаңадан ескіге')], ['old', t('Ескіден жаңаға')]], undefined, {
    value: sort,
    onChange: e => change('sort', e.target.value)
  }))), h('div', {
    className: 'results-head'
  }, h('span', null, t('Нәтижелер'), ' · ', filtered.length), (q || tag || from || to || status) && button(t('Сүзгілерді тазарту'), () => go(location.pathname), 'text-link')), filtered.length ? h('div', {
    className: 'story-grid three'
  }, withKeys(filtered.slice((pg - 1) * 9, pg * 9), Card)) : h(Empty), filtered.length > 9 && h('div', {
    className: 'pager'
  }, button(t('Алдыңғы'), () => change('page', pg - 1), 'btn', {
    disabled: pg === 1
  }), h('span', null, pg, ' / ', Math.ceil(filtered.length / 9)), button(t('Келесі'), () => change('page', pg + 1), 'btn', {
    disabled: pg * 9 >= filtered.length
  })));
}
function Apply({
  p
}) {
  const {
      t,
      refresh
    } = ctx(),
    [msg, setMsg] = useState(''),
    [done, finish] = useState(false),
    [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault();
    const b = formData(e.currentTarget);
    setBusy(true);
    try {
      await api('applications', 'POST', {
        post: p.id,
        name: b.name,
        grade: Number(b.grade),
        contact: b.contact,
        consent: b.consent === 'on'
      });
      finish(true);
    } catch (ex) {
      setMsg(err(t, ex));
    } finally {
      setBusy(false);
    }
  }
  if (done) return h('div', {
    className: 'panel'
  }, callout(t('Өтінім жіберілді'), true), link('/account', t('Менің өтінімдерім'), 'btn primary'));
  const [lo, hi = lo] = p.grades.split('-').map(Number);
  return h('form', {
    className: 'panel form',
    onSubmit: submit
  }, h('h2', null, t('Өтінім беру')), h('p', null, t('Таңдалған іс-шара'), ' · ', p.title), field(t('Аты-жөні'), input('name', {
    required: true,
    minLength: 2,
    maxLength: 90,
    autoComplete: 'name'
  })), field(t('Сынып'), select('grade', Array.from({
    length: hi - lo + 1
  }, (_, i) => [lo + i, '' + (lo + i)]), lo)), field(t('Бір байланыс арнасын көрсетіңіз'), input('contact', {
    required: true,
    maxLength: 150,
    placeholder: t('Телефон немесе электрондық пошта')
  })), h(Consent), callout(msg), h('button', {
    className: 'btn primary',
    disabled: busy
  }, t('Өтінім жіберу')));
}
function Detail({
  p
}) {
  const {
      t,
      lang,
      data,
      me
    } = ctx(),
    [apply, setApply] = useState(false);
  const closed = p.deadline && p.deadline < data.today || p.kind !== 'club' && p.date < data.today;
  return h(R.Fragment, null, h(Bread, {
    title: p.title,
    category: p.kind
  }), h('div', {
    className: 'article-grid'
  }, h('article', {
    className: 'article'
  }, h('div', {
    className: 'meta'
  }, h(Tag, {
    p
  }), p.demo && h('small', null, t('Үлгі дерек'))), h('h1', null, p.title), h('div', {
    className: 'meta'
  }, ic('calendar', 16), day(p.date, lang)), h('p', {
    className: 'lead'
  }, p.summary), h('img', {
    className: 'article-img',
    src: p.image,
    alt: p.title
  }), ...p.body.split(/\n+/).filter(Boolean).map((x, i) => h('p', {
    key: i
  }, x))), h('aside', null, h('div', {
    className: 'panel'
  }, h('h2', null, t(p.kind === 'news' ? 'Бөлім' : 'Қатысушылар')), p.kind === 'news' ? link('/news', t('Мектеп жаңалықтары'), 'text-link') : h(R.Fragment, null, h('dl', {
    className: 'facts'
  }, ...[[t('Сыныптар'), p.grades], [t('Күні'), day(p.date, lang)], [t('Соңғы тіркелу күні'), day(p.deadline, lang)], ...Object.entries(metaLabels).map(([k, l]) => [t(l), p.details[k]])].filter(x => x[1]).flatMap(([l, v]) => [h('dt', {
    key: l
  }, l), h('dd', {
    key: l + 'v'
  }, v)])), closed ? h('p', {
    className: 'empty'
  }, t('Өтінім қабылдау аяқталды')) : me?.role === 'student' ? button(t('Өтінім беру'), () => setApply(true), 'btn primary') : !me ? link('/login?next=' + encodeURIComponent(href(p)), t('Өтінім беру'), 'btn primary') : h('p', null, t('Өтінімді оқушы аккаунтынан беруге болады.')))))), apply && h(Modal, {
    title: 'Тіркелу',
    close: () => setApply(false)
  }, h(Apply, {
    p
  })));
}
function Calendar() {
  const {
      t,
      lang,
      posts,
      data
    } = ctx(),
    [month, setMonth] = useState(() => new Date(data.today + 'T12:00:00')),
    [selected, sel] = useState(''),
    [kind, setKind] = useState('');
  const first = new Date(month.getFullYear(), month.getMonth(), 1, 12),
    n = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate(),
    offset = (first.getDay() + 6) % 7;
  const all = posts.filter(p => p.kind !== 'news' && (!kind || p.kind === kind) && p.date.slice(0, 7) === iso(first).slice(0, 7)).sort((a, b) => a.date.localeCompare(b.date));
  const shift = v => {
    setMonth(new Date(month.getFullYear(), month.getMonth() + v, 1, 12));
    sel('');
  };
  return h(R.Fragment, null, h(Bread, {
    title: t('Күнтізбе')
  }), h('h1', {
    className: 'page-title'
  }, t('Іс-шаралар күнтізбесі')), h('div', {
    className: 'cal-layout'
  }, h('section', {
    className: 'panel'
  }, h('div', {
    className: 'cal-head'
  }, h('h2', null, day(iso(first), lang, {
    month: 'long',
    year: 'numeric'
  })), button(ic('left'), () => shift(-1), 'iconbtn', {
    'aria-label': t('Алдыңғы')
  }), button(t('Бүгін'), () => {
    setMonth(new Date(data.today + 'T12:00:00'));
    sel(data.today);
  }, 'btn small'), button(ic('chev'), () => shift(1), 'iconbtn', {
    'aria-label': t('Келесі')
  })), h('div', {
    className: 'cal-grid'
  }, ...Array.from({
    length: 7
  }, (_, i) => h('b', {
    key: 'w' + i
  }, day('2024-01-0' + (i + 1), lang, {
    weekday: 'short'
  }))), ...Array.from({
    length: offset
  }, (_, i) => h('i', {
    key: 'x' + i
  })), ...Array.from({
    length: n
  }, (_, i) => {
    const date = iso(new Date(first.getFullYear(), first.getMonth(), i + 1, 12)),
      ev = all.filter(p => p.date === date);
    return button([i + 1, ev.length > 0 && h('span', {
      key: 'ev'
    }, ev.length)], () => sel(selected === date ? '' : date), 'cal-day ' + (selected === date ? 'selected ' : '') + (date === data.today ? 'today' : ''), {
      key: date,
      'aria-label': day(date, lang) + ' · ' + ev.length,
      'aria-pressed': selected === date
    });
  }))), h('aside', {
    className: 'panel'
  }, h('h2', null, selected ? day(selected, lang) : t('Іс-шаралар')), field(t('Бөлім'), select('kind', [['', t('Барлығы')], ...kinds.slice(1).map(k => [k, t(labels[k])])], undefined, {
    value: kind,
    onChange: e => setKind(e.target.value)
  })), selected && button(t('Барлығын көру'), () => sel(''), 'text-link'), h(Agenda, {
    list: all.filter(p => !selected || p.date === selected)
  }))));
}
function Login({
  mode
}) {
  const {
      t,
      refresh,
      go
    } = ctx(),
    [msg, setMsg] = useState(''),
    [busy, setBusy] = useState(false);
  const reg = mode === 'register',
    setup = mode === 'setup',
    title = setup ? 'Әкімшіні тіркеу' : reg ? 'Жаңа аккаунт ашу' : 'Жүйеге кіру';
  const next = new URLSearchParams(location.search).get('next') || '',
    safeNext = /^\/(?:news|contests|olympiads|clubs)\/[a-z0-9-]+$/.test(next) ? next : '';
  async function submit(e) {
    e.preventDefault();
    const b = formData(e.currentTarget);
    setBusy(true);
    try {
      const a = await api(mode, 'POST', {
        ...b,
        consent: b.consent === 'on'
      });
      await refresh();
      go(safeNext || (a.user.role === 'student' ? '/account' : '/admin'));
    } catch (ex) {
      setMsg(err(t, ex));
    } finally {
      setBusy(false);
    }
  }
  return h('div', {
    className: 'auth-wrap'
  }, h('form', {
    className: 'panel form auth',
    onSubmit: submit
  }, h('span', {
    className: 'auth-icon'
  }, ic(setup ? 'cap' : 'user', 28)), h('h1', null, t(title)), field(t('Логин'), input('login', {
    required: true,
    minLength: 3,
    maxLength: 40,
    autoComplete: 'username',
    pattern: '[a-zA-Z0-9][a-zA-Z0-9_.\\-]{2,39}'
  })), field(t('Құпиясөз'), input('password', {
    type: 'password',
    required: true,
    minLength: 12,
    autoComplete: reg || setup ? 'new-password' : 'current-password'
  })), (reg || setup) && h('small', {
    className: 'muted'
  }, t('Құпиясөз кемінде 12 таңба және ең көбі 72 байт болуы керек.')), setup && field(t('Баптау коды'), input('token', {
    type: 'password',
    required: true,
    autoComplete: 'off'
  })), reg && h(Consent), callout(msg), h('button', {
    className: 'btn primary',
    disabled: busy
  }, t(reg ? 'Тіркелу' : title)), !setup && link((reg ? '/login' : '/register') + (safeNext ? '?next=' + encodeURIComponent(safeNext) : ''), t(reg ? 'Жүйеге кіру' : 'Жаңа аккаунт ашу'), 'text-link')));
}
function Account() {
  const {
      t,
      me,
      go,
      refresh,
      lang
    } = ctx(),
    [items, change] = useState(null),
    [msg, setMsg] = useState('');
  const reload = () => api('mine').then(change).catch(e => setMsg(err(t, e)));
  useEffect(() => {
    reload();
  }, [me?.id]);
  return h(R.Fragment, null, h(Bread, {
    title: t('Жеке кабинет')
  }), h('div', {
    className: 'section-title'
  }, h('h1', null, me.login), button(t('Жүйеден шығу'), async () => {
    try {
      await api('logout', 'POST');
      await refresh();
      go('/');
    } catch (e) {
      setMsg(err(t, e));
    }
  }, 'btn')), h('h2', null, t('Менің өтінімдерім')), callout(msg), items?.length ? items.map(a => h('article', {
    className: 'panel account-row',
    key: a.id
  }, h('div', null, h('h3', null, a.title), h('small', null, day(a.created, lang))), h('span', {
    className: 'tag'
  }, t(stateLabels[a.status])), button(t('Өтінімді қайтарып алу'), async () => {
    if (confirm(t('Өтінімді қайтарып алу') + '?')) try {
      await api('mine/' + a.id, 'DELETE');
      await reload();
    } catch (e) {
      setMsg(err(t, e));
    }
  }, 'btn small'))) : items && h(Empty, {
    text: 'Өтінім жоқ'
  }));
}
function Info({
  page
}) {
  const {
      t,
      data,
      setModal
    } = ctx(),
    s = data.school,
    title = t({
      about: 'Сайт туралы',
      contact: 'Байланыс',
      privacy: 'Құпиялылық'
    }[page]);
  return h(R.Fragment, null, h(Bread, {
    title
  }), h('h1', {
    className: 'page-title'
  }, title), h('article', {
    className: 'panel info'
  }, page === 'about' ? h(R.Fragment, null, h('h2', null, s.name || 'SMART NEWS'), h('p', null, s.about || t('SMART NEWS мектеп жаңалықтарын, байқауларды, олимпиадалар мен үйірмелерді бір жерге жинайды.')), h('p', null, t('Оқушылар күнтізбеден іс-шараны таңдап, өтінімнің мәртебесін жеке кабинетінен көре алады.')), link('/calendar', t('Іс-шаралар күнтізбесі'), 'btn primary')) : page === 'privacy' ? h(R.Fragment, null, ...['Аккаунт ашу үшін логин мен құпиясөз жеткілікті.', 'Өтінімге аты-жөні, сыныбы және жауап алуға арналған бір байланыс арнасы қажет.', 'Өтінімді оқушы, жауапты мұғалім және әкімші көре алады. Өтінімді жеке кабинеттен қайтарып алуға болады.', 'Кәмелетке толмағандар өтінімді ата-анасымен немесе қамқоршысымен бірге толтырады.', 'Деректерді түзету немесе жою туралы өтінішті мектеп әкімшісіне жолдаңыз.'].map(x => h('p', {
    key: x
  }, t(x))), link('/contact', t('Байланыс'), 'text-link')) : h(R.Fragment, null, h('h2', null, s.name || t('Мектеп порталы')), Object.values(s).length && [s.phone, s.email, s.address].some(Boolean) ? h('dl', {
    className: 'facts'
  }, s.address && h('dt', null, t('Мекенжай')), s.address && h('dd', null, s.address), s.phone && h('dt', null, t('Телефон')), s.phone && h('dd', null, link('tel:' + s.phone, s.phone)), s.email && h('dt', null, t('Электрондық пошта')), s.email && h('dd', null, link('mailto:' + s.email, s.email))) : h('p', null, t('Әкімші мектеп деректерін толықтырады.')), button([ic('qr'), t('QR-код')], () => setModal('qr'), 'btn'))));
}
function Footer() {
  const {
      t,
      data,
      setModal
    } = ctx(),
    s = data.school;
  return h('footer', null, h('div', {
    className: 'shell footer-inner'
  }, h(Brand), h('div', {
    className: 'foot-links'
  }, link('/about', t('Сайт туралы')), link('/contact', t('Байланыс')), link('/privacy', t('Құпиялылық')), button([ic('qr', 17), t('QR-код')], () => setModal('qr'), 'plain')), h('div', {
    className: 'foot-contact'
  }, s.email ? link('mailto:' + s.email, s.email) : link('/contact', t('Мектеп байланыстары')), s.phone && link('tel:' + s.phone, s.phone), s.address && h('span', null, s.address), ...['instagram', 'youtube'].filter(k => s[k]).map(k => link(s[k], k === 'instagram' ? 'Instagram' : 'YouTube', '', {
    key: k,
    target: '_blank',
    rel: 'noopener noreferrer'
  })))));
}
function Overlays() {
  const {
      t,
      lang,
      modal,
      setModal,
      posts,
      go
    } = ctx(),
    [q, setQ] = useState(''),
    [read, setRead] = useState(store('read') || '');
  if (!modal) return null;
  const close = () => setModal('');
  if (modal === 'qr') return h(Modal, {
    title: 'QR-код',
    close
  }, h(QR), h('p', {
    className: 'center muted'
  }, location.origin));
  if (modal === 'bell') {
    const news = posts.filter(p => p.kind === 'news').sort((a, b) => b.published.localeCompare(a.published));
    return h(Modal, {
      title: 'Хабарландырулар',
      close
    }, button(t('Қаралған деп белгілеу'), () => {
      const mark = new Date().toISOString();
      store('read', mark);
      setRead(mark);
      close();
    }, 'text-link'), news.length ? news.slice(0, 12).map(p => link(href(p), [h('small', {
      key: 's'
    }, p.published > read ? t('Жаңа') : day(p.published, lang)), h('strong', {
      key: 't'
    }, p.title)], 'noterow', {
      key: p.id
    })) : h(Empty, {
      text: 'Әлі жарияланым жоқ'
    }));
  }
  const shown = posts.filter(p => p.title.toLowerCase().includes(q.trim().toLowerCase())).slice(0, 5);
  return h(Modal, {
    title: 'Іздеу',
    close
  }, h('form', {
    className: 'quicksearch',
    onSubmit: e => {
      e.preventDefault();
      go('/search?q=' + encodeURIComponent(q));
      close();
    }
  }, input('q', {
    autoFocus: true,
    value: q,
    placeholder: t('Іздеу үшін сөз енгізіңіз'),
    onChange: e => setQ(e.target.value)
  }), h('button', {
    className: 'btn primary'
  }, t('Іздеу'))), shown.map(p => link(href(p), [ic(p.kind), h('strong', {
    key: 'title'
  }, p.title)], 'quickrow', {
    key: p.id
  })), !shown.length && h(Empty));
}
function App() {
  const [data, setData] = useState(() => JSON.parse(document.getElementById('initial').textContent)),
    [me, setMe] = useState(null),
    [ready, setReady] = useState(false),
    [errcode, setErr] = useState(''),
    [route, setRoute] = useState(location.pathname + location.search),
    [lang, setLanguage] = useState(() => ['kk', 'ru', 'en'].includes(store('lang')) ? store('lang') : 'kk'),
    [dark, setTheme] = useState(() => store('theme') === 'dark'),
    [modal, setModal] = useState('');
  const t = s => tr(lang, s);
  const refresh = async () => {
    const [a, b] = await Promise.all([api('public'), api('me')]);
    setData(a);
    setMe(b.user);
    setReady(true);
    setErr('');
  };
  const go = (url, replace = false) => {
    const old = location.pathname;
    if (!url.startsWith('/') || url.startsWith('//')) return;
    history[replace ? 'replaceState' : 'pushState']({}, '', url);
    setRoute(location.pathname + location.search);
    setModal('');
    if (location.pathname !== old || !replace) window.scrollTo(0, 0);
  };
  useEffect(() => {
    const get = () => refresh().catch(e => {
      setErr(e.message);
      setReady(true);
    });
    get();
    const interval = setInterval(() => {
      if (!document.hidden) get();
    }, 60000);
    const pop = () => {
      setRoute(location.pathname + location.search);
      setModal('');
    };
    const click = e => {
      const a = e.target.closest?.('a');
      if (!a || a.target || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || a.hasAttribute('download')) return;
      const u = new URL(a.href);
      if (u.origin === location.origin && !u.hash) {
        e.preventDefault();
        go(u.pathname + u.search);
      }
    };
    window.addEventListener('popstate', pop);
    document.addEventListener('click', click);
    return () => {
      clearInterval(interval);
      window.removeEventListener('popstate', pop);
      document.removeEventListener('click', click);
    };
  }, []);
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    store('lang', lang);
    store('theme', dark ? 'dark' : 'light');
  }, [lang, dark]);
  const posts = data.posts.map(p => localized(p, lang)),
    parts = location.pathname.split('/').filter(Boolean),
    page = parts[0],
    kind = paths[page],
    item = posts.find(p => p.id === parts[1] && p.kind === kind);
  useEffect(() => {
    const name = document.querySelector('main h1')?.textContent || 'SMART NEWS';
    document.title = name + ' · SMART NEWS';
  }, [route, lang, me, ready]);
  let view;
  if (!page) view = h(Home);else if (kind && parts.length === 1 || page === 'search') view = h(Listing, {
    kind,
    key: page
  });else if (item && parts.length === 2) view = h(Detail, {
    p: item,
    key: item.id
  });else if (page === 'calendar') view = h(Calendar);else if (['login', 'register', 'setup'].includes(page)) view = h(Login, {
    mode: page,
    key: page
  });else if (['about', 'contact', 'privacy'].includes(page)) view = h(Info, {
    page
  });else if (page === 'account' || page === 'admin') view = !ready ? h('p', null, t('Жүктелуде…')) : !me ? h(Login, {
    mode: 'login'
  }) : page === 'account' ? h(Account) : me.role !== 'student' ? h(Dashboard) : h(Empty, {
    text: 'Бұл әрекетке рұқсат жоқ.'
  });else view = h('div', {
    className: 'panel'
  }, h('h1', null, '404'), link('/', t('Басты бет'), 'btn'));
  return h(C.Provider, {
    value: {
      t,
      lang,
      setLang: setLanguage,
      dark,
      setDark: setTheme,
      me,
      route,
      data,
      posts,
      refresh,
      go,
      modal,
      setModal
    }
  }, h(Header), h('main', {
    className: 'shell main',
    id: 'main'
  }, errcode && callout(err(t, Error(errcode))), view), h(Footer), h(Overlays));
}
window.ReactDOM.createRoot(document.getElementById('root')).render(h(App));
