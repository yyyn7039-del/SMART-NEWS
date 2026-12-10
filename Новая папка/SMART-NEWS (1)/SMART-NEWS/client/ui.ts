import { tr } from '/i18n.js';
export const R = window.React,
  h = R.createElement,
  {
    useState,
    useEffect,
    useRef,
    useContext
  } = R;
export const C = R.createContext(null),
  ctx = () => useContext(C);
export const kinds = ['news', 'contest', 'olympiad', 'club'],
  dirs = {
    news: 'news',
    contest: 'contests',
    olympiad: 'olympiads',
    club: 'clubs'
  },
  labels = {
    news: 'Жаңалықтар',
    contest: 'Байқаулар',
    olympiad: 'Олимпиадалар',
    club: 'Үйірмелер'
  },
  singular = {
    news: 'Жаңалық',
    contest: 'Байқау',
    olympiad: 'Олимпиада',
    club: 'Үйірме'
  };
export const stateLabels = {
  new: 'Жаңа',
  review: 'Қарастырылуда',
  accepted: 'Қабылданды',
  declined: 'Қабылданбады',
  pending: 'Растауды күтуде',
  published: 'Жарияланған',
  archived: 'Архив',
  student: 'Оқушы',
  editor: 'Мұғалім / редактор',
  admin: 'Бас әкімші'
};
export const metaLabels = {
  organizer: 'Ұйымдастырушы',
  requirements: 'Талаптар',
  result: 'Нәтижелер',
  subject: 'Пән',
  place: 'Өтетін орны',
  schedule: 'Сабақ кестесі',
  time: 'Уақыты',
  leader: 'Жетекшісі'
};
export const href = p => '/' + dirs[p.kind] + '/' + p.id;
export const localized = (p, l) => l === 'kk' || !p.translations?.[l]?.title ? p : {
  ...p,
  ...p.translations[l],
  details: {
    ...p.details,
    ...p.translations[l].details
  }
};
const kkMonths = ['қаңтар', 'ақпан', 'наурыз', 'сәуір', 'мамыр', 'маусым', 'шілде', 'тамыз', 'қыркүйек', 'қазан', 'қараша', 'желтоқсан'];
const kkShort = ['қаң', 'ақп', 'нау', 'сәу', 'мам', 'мау', 'шіл', 'там', 'қыр', 'қаз', 'қар', 'жел'];
const kkDays = ['Жс', 'Дс', 'Сс', 'Ср', 'Бс', 'Жм', 'Сб'];
export function day(s, lang, options = {
  day: 'numeric',
  month: 'long',
  year: 'numeric'
}) {
  if (!s) return '';
  const d = new Date(s.slice(0, 10) + 'T12:00:00Z');
  if (lang !== 'kk') return new Intl.DateTimeFormat(lang, options).format(d);
  if (options.weekday) return kkDays[d.getUTCDay()];
  const month = options.month === 'short' ? kkShort[d.getUTCMonth()] : kkMonths[d.getUTCMonth()];
  return [options.day && d.getUTCDate(), options.month && month, options.year && d.getUTCFullYear()].filter(Boolean).join(' ');
}
export const iso = d => [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
const paths = {
  news: 'M4 4h14v16H6a2 2 0 0 1-2-2z M18 8h3v10a2 2 0 0 1-2 2 M7 8h8 M7 12h3v3H7z M13 12h2 M13 15h2',
  contest: 'M8 3h8v6a4 4 0 0 1-8 0z M8 5H4v2a4 4 0 0 0 5 4 M16 5h4v2a4 4 0 0 1-5 4 M12 13v5 M8 21h8 M10 18h4',
  olympiad: 'M8 2l4 6 4-6 M4 2l5 9 M20 2l-5 9 M18 15a6 6 0 1 1-12 0 6 6 0 0 1 12 0z M12 12.5l.9 1.7 1.8.3-1.3 1.3.3 1.7-1.7-.8-1.7.8.3-1.7-1.3-1.3 1.8-.3z',
  club: 'M16 19v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2 M13 7a3 3 0 1 1-6 0 3 3 0 0 1 6 0z M16 4a3 3 0 0 1 0 6 M18 14a4 4 0 0 1 3 4v1',
  calendar: 'M4 5h16v16H4z M8 3v4 M16 3v4 M4 10h16 M8 14h2 M13 14h2 M8 17h2',
  search: 'M17 17l4 4 M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0z',
  globe: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z M3 12h18 M12 3c-5 5-5 13 0 18 5-5 5-13 0-18z',
  moon: 'M21 13a9 9 0 0 1-11-11A9 9 0 1 0 21 13z',
  sun: 'M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0z M12 2v2 M12 20v2 M2 12h2 M20 12h2 M5 5l2 2 M17 17l2 2 M5 19l2-2 M17 7l2-2',
  bell: 'M5 17h14l-2-3V9A5 5 0 0 0 7 9v5z M10 20a2 2 0 0 0 4 0',
  login: 'M14 4h6v16h-6 M3 12h12 M10 7l5 5-5 5',
  cap: 'M2 9l10-5 10 5-10 5z M6 11v5c3 3 9 3 12 0v-5 M21 10v7',
  menu: 'M3 6h18 M3 12h18 M3 18h18',
  close: 'M5 5l14 14 M19 5L5 19',
  clock: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z M12 6v6l4 2',
  pin: 'M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0z M14 10a2 2 0 1 1-4 0 2 2 0 0 1 4 0z',
  book: 'M3 4l7 1 2 2 2-2 7-1v15l-7 1-2 1-2-1-7-1z M12 7v14',
  chev: 'M9 5l7 7-7 7',
  left: 'M15 5l-7 7 7 7',
  flag: 'M4 21V3 M4 4c5-4 9 3 16-1v11c-7 4-11-3-16 1',
  qr: 'M3 3h6v6H3z M15 3h6v6h-6z M3 15h6v6H3z M14 14h3v3h4v4h-3 M13 21v-3',
  mail: 'M3 5h18v14H3z M3 6l9 7 9-7',
  user: 'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0z M4 21v-2a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v2',
  filter: 'M3 6h18 M6 12h12 M9 18h6',
  plus: 'M12 4v16 M4 12h16',
  check: 'M4 12l5 5L20 6',
  grid: 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z'
};
export function I({
  name,
  size = 20
}) {
  return h('svg', {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.7,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': true
  }, h('path', {
    d: paths[name] || paths.book
  }));
}
export const ic = (name, size?) => h(I, {
  name,
  size
});
export const link = (url, children, cls = '', props = {}) => h('a', {
  href: url,
  className: cls,
  ...props
}, children);
export const button = (children, onClick, cls = 'btn', props = {}) => h('button', {
  type: 'button',
  className: cls,
  onClick,
  ...props
}, children);
export function Section({
  title,
  url,
  children
}) {
  const {
    t
  } = ctx();
  return h('section', {
    className: 'section'
  }, h('div', {
    className: 'section-title'
  }, h('h2', null, t(title)), url && link(url, t('Барлығын көру'), 'text-link')), children);
}
export function Tag({
  p
}) {
  const {
    t
  } = ctx();
  return h('span', {
    className: 'tag ' + p.kind
  }, p.tag || t(singular[p.kind]));
}
export function Card({
  p
}) {
  const {
    t,
    lang
  } = ctx();
  return link(href(p), [h('div', {
    className: 'card-pic',
    key: 'pic'
  }, h('img', {
    src: p.image,
    alt: '',
    loading: 'lazy'
  }), h(Tag, {
    p
  })), h('div', {
    className: 'card-copy',
    key: 'copy'
  }, h('div', {
    className: 'meta'
  }, ic('calendar', 15), day(p.date, lang), p.demo && h('small', null, t('Үлгі дерек'))), h('h3', null, p.title), h('p', null, p.summary))], 'story-card');
}
export function Empty({
  text = 'Нәтиже табылмады'
}) {
  const {
    t
  } = ctx();
  return h('p', {
    className: 'empty'
  }, t(text));
}
export function Modal({
  title,
  close,
  children
}) {
  const {
      t
    } = ctx(),
    ref = useRef(null);
  useEffect(() => {
    const d = ref.current;
    d.showModal();
    return () => d.close();
  }, []);
  return h('dialog', {
    className: 'dialog',
    ref,
    onCancel: close,
    onClick: e => {
      if (e.target === ref.current) {
        const rect = ref.current.getBoundingClientRect();
        if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) close();
      }
    }
  }, h('div', {
    className: 'dialog-head'
  }, h('h2', null, t(title)), button(ic('close'), close, 'iconbtn', {
    'aria-label': t('Жабу')
  })), children);
}
export async function api(path, method = 'GET', body?) {
  const opts: any = {
    method,
    credentials: 'same-origin',
    headers: {}
  };
  if (method !== 'GET') {
    opts.headers = {
      'Content-Type': 'application/json',
      'X-Smart-Request': '1'
    };
    opts.body = JSON.stringify(body || {});
  }
  const r = await fetch('/api/' + path, opts);
  const b = await r.json().catch(() => ({}));
  if (!r.ok) throw Error(b.error || 'server');
  return b;
}
const errors = {
  invalid: 'Деректерді тексеріңіз.',
  fields: 'Міндетті өрістерді толтырыңыз.',
  date: 'Күндер мен тіркелу мерзімін тексеріңіз.',
  login: 'Логинге 3–40 латын әрпін, сан немесе . _ - таңбасын енгізіңіз.',
  password: 'Құпиясөз кемінде 12 таңба және ең көбі 72 байт болуы керек.',
  credentials: 'Логин немесе құпиясөз қате.',
  auth: 'Жүйеге кіріңіз.',
  forbidden: 'Бұл әрекетке рұқсат жоқ.',
  contact: 'Жарамды телефон не пошта енгізіңіз.',
  consent: 'Келісімді белгілеңіз.',
  unavailable: 'Бұл логин қолжетімсіз.',
  duplicate: 'Өтінім бұрын берілген немесе іс-шара өзгерді.',
  closed: 'Өтінім қабылдау аяқталды',
  grade: 'Сыныпты тексеріңіз.',
  server: 'Серверге қосылу мүмкін болмады.',
  limit: 'Кейінірек қайталап көріңіз.',
  missing: 'Жазба табылмады.',
  stale: 'Жазба өзгерді. Бетті жаңартыңыз.',
  image: 'Жарамды суретті таңдаңыз.',
  large: 'Файл тым үлкен.',
  self: 'Өз рөліңізді өзгертуге болмайды.',
  setup: 'Бастапқы баптау қолжетімсіз.',
  url: 'HTTPS сілтемесін енгізіңіз.'
};
export const err = (t, e) => t(errors[e.message] || errors.server);
export const field = (label, control) => h('label', {
  className: 'field'
}, h('span', null, label), control);
export const input = (name, props = {}) => h('input', {
  name,
  ...props
});
export const select = (name, opts, val, props = {}) => h('select', {
  name,
  defaultValue: val,
  ...props
}, opts.map(([v, label]) => h('option', {
  key: v,
  value: v
}, label)));
export const callout = (s, good = false) => s && h('p', {
  className: 'feedback ' + (good ? 'success' : ''),
  role: 'status'
}, s);
export const formData = f => Object.fromEntries(new FormData(f).entries());
export const consentText = 'Деректерді өңдеуге келісемін. Кәмелетке толмаған оқушыға ата-анасының немесе қамқоршысының келісімі қажет.';
export function Consent() {
  const {
    t
  } = ctx();
  return h('label', {
    className: 'check'
  }, input('consent', {
    type: 'checkbox',
    required: true
  }), h('span', null, t(consentText), ' ', link('/privacy', t('Құпиялылық'), 'inline')));
}
export function QR() {
  const ref = useRef(null);
  useEffect(() => {
    ref.current.replaceChildren();
    new window.QRCode(ref.current, {
      text: location.origin + '/',
      width: 180,
      height: 180,
      correctLevel: window.QRCode.CorrectLevel.M
    });
  }, []);
  return h('div', {
    className: 'qrwrap',
    ref,
    'aria-label': 'SMART NEWS QR'
  });
}
