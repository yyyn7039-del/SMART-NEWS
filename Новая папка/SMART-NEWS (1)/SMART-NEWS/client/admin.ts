import { auditTitle } from '/i18n.js';
import { h, R, ctx, useEffect, useState, kinds, labels, stateLabels, metaLabels, ic, link, button, Empty, Modal, api, err, field, input, select, callout, formData, day } from '/ui.js';
const sections = {
  posts: 'Жарияланымдар',
  applications: 'Өтінімдер',
  users: 'Қолданушылар',
  settings: 'Баптаулар',
  audit: 'Әрекеттер журналы'
};
async function upload(file) {
  if (!file || !file.size) return null;
  if (file.size > 10 * 1024 * 1024) throw Error('large');
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) throw Error('image');
  let img;
  try {
    img = await createImageBitmap(file);
  } catch {
    throw Error('image');
  }
  const scale = Math.min(1, 1400 / Math.max(img.width, img.height)),
    canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(img.width * scale));
  canvas.height = Math.max(1, Math.round(img.height * scale));
  const c = canvas.getContext('2d');
  c.fillStyle = '#ffffff';
  c.fillRect(0, 0, canvas.width, canvas.height);
  c.drawImage(img, 0, 0, canvas.width, canvas.height);
  img.close();
  const data = canvas.toDataURL('image/jpeg', 0.77).split(',')[1];
  return (await api('admin/image', 'POST', {
    data
  })).url;
}
const uploadInput = name => input(name, {
  type: 'file',
  accept: 'image/jpeg,image/png,image/webp'
});
function Editor({
  record,
  close,
  saved
}) {
  const {
      t,
      me,
      data
    } = ctx(),
    p = record || {},
    allowed = me.role === 'admin' ? kinds : me.scopes,
    [kind, setKind] = useState(p.kind || allowed[0]),
    [msg, setMsg] = useState(''),
    [busy, setBusy] = useState(false);
  const details = {
    news: [],
    contest: ['requirements', 'organizer', 'place', 'result'],
    olympiad: ['subject', 'place', 'organizer', 'requirements', 'result'],
    club: ['schedule', 'time', 'place', 'leader']
  }[kind] || [];
  const required = {
    news: [],
    contest: ['requirements', 'organizer'],
    olympiad: ['subject', 'place'],
    club: ['schedule', 'time', 'place', 'leader']
  }[kind] || [];
  const textField = (name, label, v, props = {}) => field(t(label), input(name, {
    defaultValue: v || '',
    ...props
  }));
  const textarea = (name, label, v, props = {}) => field(t(label), h('textarea', {
    name,
    defaultValue: v || '',
    rows: 3,
    ...props
  }));
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    const f = e.currentTarget,
      b = formData(f);
    try {
      const photo = await upload(b.photo);
      const translations = {};
      for (const l of ['ru', 'en']) if (b[l + 'title']?.trim()) {
        const ds = {};
        for (const k of details) if (b[l + k]) ds[k] = b[l + k];
        translations[l] = {
          title: b[l + 'title'],
          summary: b[l + 'summary'],
          body: b[l + 'body'],
          tag: b[l + 'tag'],
          details: ds
        };
      }
      const d = {};
      for (const k of details) if (b[k]) d[k] = b[k];
      const payload = {
        kind,
        title: b.title,
        tag: b.tag,
        summary: b.summary,
        body: b.body,
        date: b.date,
        deadline: b.deadline || '',
        grades: b.grades || '',
        image: photo || p.image,
        details: {
          ...d,
          important: b.important === 'on'
        },
        translations,
        revision: p.revision,
        action: 'save'
      };
      await api(p.id ? 'admin/posts/' + p.id : 'admin/posts', p.id ? 'PATCH' : 'POST', payload);
      await saved();
      close();
    } catch (ex) {
      setMsg(err(t, ex));
    } finally {
      setBusy(false);
    }
  }
  return h(Modal, {
    title: p.id ? 'Өңдеу' : 'Жарияланым қосу',
    close
  }, h('form', {
    className: 'form',
    onSubmit: submit
  }, field(t('Бөлім'), select('kind', allowed.map(k => [k, t(labels[k])]), undefined, {
    value: kind,
    disabled: !!p.id,
    onChange: e => setKind(e.target.value)
  })), textField('title', 'Тақырып', p.title, {
    required: true,
    maxLength: 160,
    minLength: 2
  }), textField('tag', 'Санат', p.tag, {
    maxLength: 80
  }), textarea('summary', 'Қысқаша сипаттама', p.summary, {
    required: true,
    minLength: 5,
    maxLength: 600
  }), textarea('body', 'Толық мәтін', p.body, {
    required: true,
    minLength: 5,
    maxLength: 12000,
    rows: 6
  }), h('div', {
    className: 'form-grid'
  }, textField('date', 'Күні', p.date || data.today, {
    type: 'date',
    required: true
  }), kind !== 'news' && textField('deadline', 'Соңғы тіркелу күні', p.deadline, {
    type: 'date',
    required: kind !== 'club'
  })), kind !== 'news' && textField('grades', 'Сыныптар', p.grades, {
    placeholder: '5-9',
    required: true
  }), ...details.map(k => h(R.Fragment, {
    key: k
  }, textField(k, metaLabels[k], p.details?.[k], {
    required: required.includes(k),
    maxLength: 600
  }))), kind === 'news' && h('label', {
    className: 'check'
  }, input('important', {
    type: 'checkbox',
    defaultChecked: !!p.details?.important
  }), t('Маңызды хабарландыру')), field(t('Сурет'), uploadInput('photo')), p.image && h('img', {
    className: 'thumbnail',
    src: p.image,
    alt: ''
  }), ...['ru', 'en'].map(l => {
    const v = p.translations?.[l] || {};
    return h('details', {
      key: l,
      className: 'translate'
    }, h('summary', null, l === 'ru' ? 'Русский' : 'English'), textField(l + 'title', 'Тақырып', v.title, {
      maxLength: 160
    }), textField(l + 'tag', 'Санат', v.tag), textarea(l + 'summary', 'Қысқаша сипаттама', v.summary), textarea(l + 'body', 'Толық мәтін', v.body), ...details.map(k => h(R.Fragment, {
      key: k
    }, textField(l + k, metaLabels[k], v.details?.[k]))));
  }), callout(msg), h('button', {
    className: 'btn primary',
    disabled: busy
  }, t('Растауға жіберу'))));
}
function UserEdit({
  record: u,
  close,
  saved
}) {
  const {
      t
    } = ctx(),
    [role, setRole] = useState(u.role),
    [msg, setMsg] = useState(''),
    [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    const fd = new FormData(e.currentTarget);
    try {
      await api('admin/users/' + u.id, 'PATCH', {
        role,
        scopes: fd.getAll('scopes'),
        reviewer: fd.has('reviewer'),
        active: fd.has('active')
      });
      await saved();
      close();
    } catch (ex) {
      setMsg(err(t, ex));
    } finally {
      setBusy(false);
    }
  }
  return h(Modal, {
    title: 'Рұқсаттар',
    close
  }, h('form', {
    className: 'form',
    onSubmit: submit
  }, h('h3', null, u.login), field(t('Рөл'), select('role', ['student', 'editor', 'admin'].map(k => [k, t(stateLabels[k])]), undefined, {
    value: role,
    onChange: e => setRole(e.target.value)
  })), role === 'editor' && h('fieldset', null, h('legend', null, t('Бөлім')), kinds.map(k => h('label', {
    className: 'check',
    key: k
  }, input('scopes', {
    type: 'checkbox',
    value: k,
    defaultChecked: u.scopes.includes(k)
  }), t(labels[k]))), h('label', {
    className: 'check'
  }, input('reviewer', {
    type: 'checkbox',
    defaultChecked: u.reviewer
  }), t('Жарияланымды растау'))), h('label', {
    className: 'check'
  }, input('active', {
    type: 'checkbox',
    defaultChecked: u.active
  }), t('Белсенді аккаунт')), callout(msg), h('button', {
    className: 'btn primary',
    disabled: busy
  }, t('Сақтау'))));
}
function SchoolSettings({
  saved
}) {
  const {
      t,
      data
    } = ctx(),
    [msg, setMsg] = useState(''),
    [good, setGood] = useState(false),
    [busy, setBusy] = useState(false),
    s = data.school;
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    const b = formData(e.currentTarget);
    try {
      const image = await upload(b.photo);
      const payload = {
        ...b,
        logo: image || (b.clear ? '' : s.logo)
      };
      delete payload.photo;
      await api('admin/settings', 'PATCH', payload);
      await saved();
      setGood(true);
      setMsg(t('Сақталды'));
    } catch (ex) {
      setGood(false);
      setMsg(err(t, ex));
    } finally {
      setBusy(false);
    }
  }
  return h('form', {
    className: 'panel form',
    onSubmit: submit
  }, ...[['name', 'Мектеп атауы'], ['address', 'Мекенжай'], ['phone', 'Телефон'], ['email', 'Электрондық пошта'], ['instagram', 'Instagram'], ['youtube', 'YouTube']].map(([k, l]) => h(R.Fragment, {
    key: k
  }, field(t(l), input(k, {
    type: k === 'email' ? 'email' : ['instagram', 'youtube'].includes(k) ? 'url' : 'text',
    defaultValue: s[k] || '',
    maxLength: 240
  })))), field(t('Сайт туралы'), h('textarea', {
    name: 'about',
    defaultValue: s.about || '',
    maxLength: 2500,
    rows: 4
  })), field(t('Мектеп логотипі'), uploadInput('photo')), s.logo && h('label', {
    className: 'check'
  }, input('clear', {
    type: 'checkbox'
  }), t('Логотипті алып тастау')), callout(msg, good), h('button', {
    className: 'btn primary',
    disabled: busy
  }, t('Сақтау')));
}
function ReadPost({
  p,
  close,
  approve
}) {
  const {
    t,
    lang
  } = ctx();
  return h(Modal, {
    title: 'Толығырақ',
    close
  }, h('article', {
    className: 'review'
  }, h('img', {
    src: p.image,
    alt: ''
  }), h('h3', null, p.title), h('p', null, p.summary), h('p', {
    className: 'pre'
  }, p.body), h('dl', {
    className: 'facts'
  }, ...[[t('Күні'), day(p.date, lang)], [t('Соңғы тіркелу күні'), day(p.deadline, lang)], [t('Сыныптар'), p.grades], ...Object.entries(metaLabels).map(([k, v]) => [t(v), p.details[k]])].filter(x => x[1]).flatMap(([k, v]) => [h('dt', {
    key: k
  }, k), h('dd', {
    key: k + 'v'
  }, v)])), p.canApprove && button(t('Растау'), approve, 'btn primary')));
}
export function Dashboard() {
  const {
      t,
      me,
      lang,
      refresh,
      go
    } = ctx(),
    [tab, setTab] = useState('posts'),
    [list, setList] = useState([]),
    [loading, setLoading] = useState(true),
    [msg, setMsg] = useState(''),
    [ok, setOk] = useState(false),
    [edit, setEdit] = useState(null),
    [review, setReview] = useState(null),
    [person, setPerson] = useState(null),
    [q, setQ] = useState(''),
    [filter, setFilter] = useState(''),
    [version, bump] = useState(0);
  const tabs = me.role === 'admin' ? Object.keys(sections) : ['posts', 'applications'];
  useEffect(() => {
    let valid = true;
    setMsg('');
    setList([]);
    setLoading(true);
    if (tab === 'settings') {
      setLoading(false);
      return;
    }
    api('admin/' + tab).then(data => {
      if (valid) setList(data);
    }).catch(ex => {
      if (valid) {
        setOk(false);
        setMsg(err(t, ex));
      }
    }).finally(() => {
      if (valid) setLoading(false);
    });
    return () => {
      valid = false;
    };
  }, [tab, version, me.id]);
  const saved = async () => {
    await refresh();
    bump(x => x + 1);
  };
  async function action(p, a) {
    if (['delete', 'archive'].includes(a) && !confirm(t(a === 'delete' ? 'Жарияланым және оның өтінімдері жойылады. Жалғастыру керек пе?' : 'Архивке жіберу') + (a === 'archive' ? '?' : ''))) return;
    try {
      await api('admin/posts/' + p.id, a === 'delete' ? 'DELETE' : 'PATCH', {
        action: a,
        revision: p.revision
      });
      setReview(null);
      await saved();
    } catch (ex) {
      setOk(false);
      setMsg(err(t, ex));
    }
  }
  const filtered = list.filter(x => (x.title || x.login || x.action || '').toLowerCase().includes(q.trim().toLowerCase()) && (!filter || (x.state || x.status) === filter));
  return h(R.Fragment, null, h('div', {
    className: 'dash-top'
  }, h('div', null, h('small', null, 'SMART NEWS'), h('h1', null, t('Әкімшілік панель'))), button(t('Жүйеден шығу'), async () => {
    try {
      await api('logout', 'POST');
      await refresh();
      go('/');
    } catch (ex) {
      setMsg(err(t, ex));
    }
  }, 'btn')), h('div', {
    className: 'dash'
  }, h('nav', {
    className: 'dash-menu'
  }, h('div', {
    className: 'profile'
  }, ic('user'), h('span', null, h('b', null, me.login), h('small', null, t(stateLabels[me.role])))), tabs.map(k => button([ic({
    posts: 'news',
    applications: 'book',
    users: 'club',
    settings: 'filter',
    audit: 'clock'
  }[k], 18), t(sections[k])], () => {
    setTab(k);
    setQ('');
    setFilter('');
  }, k === tab ? 'chosen' : '', {
    key: k
  }))), h('section', {
    className: 'dash-content'
  }, h('div', {
    className: 'section-title'
  }, h('h2', null, t(sections[tab])), tab === 'posts' && (me.role === 'admin' || me.scopes.length > 0) && button([ic('plus', 17), t('Қосу')], () => setEdit({}), 'btn primary')), callout(msg, ok), tab === 'settings' ? h(SchoolSettings, {
    saved
  }) : h(R.Fragment, null, h('div', {
    className: 'dash-filters'
  }, input('query', {
    value: q,
    onChange: e => setQ(e.target.value),
    placeholder: t('Іздеу'),
    'aria-label': t('Іздеу')
  }), ['posts', 'applications'].includes(tab) && select('status', [['', t('Барлығы')], ...(tab === 'posts' ? ['pending', 'published', 'archived'] : ['new', 'review', 'accepted', 'declined']).map(v => [v, t(stateLabels[v])])], undefined, {
    value: filter,
    onChange: e => setFilter(e.target.value),
    'aria-label': t('Мәртебе')
  })), loading ? h('p', null, t('Жүктелуде…')) : !filtered.length ? h(Empty) : filtered.map(x => h('article', {
    className: 'desk-row',
    key: x.id
  }, tab === 'posts' ? h(R.Fragment, null, h('div', {
    className: 'meta'
  }, ic(x.kind, 17), t(labels[x.kind]), h('span', {
    className: 'tag'
  }, t(stateLabels[x.state])), x.demo && h('small', null, t('Үлгі дерек'))), h('h3', null, x.title), h('div', {
    className: 'row-actions'
  }, button(t('Толығырақ'), () => setReview(x), 'btn small'), x.canEdit && button(t('Өңдеу'), () => setEdit(x), 'btn small'), x.canApprove && button(t('Растау'), () => setReview(x), 'btn small primary'), x.canEdit && x.state !== 'archived' && button(t('Архивке жіберу'), () => action(x, 'archive'), 'btn small'), x.canEdit && button(t('Жою'), () => action(x, 'delete'), 'text-link danger'))) : tab === 'applications' ? h(R.Fragment, null, h('small', null, day(x.created, lang)), h('h3', null, x.title), h('p', null, x.name, ' · ', t('Сынып'), ' ', x.grade, ' · ', x.contact), field(t('Мәртебе'), select('status', ['new', 'review', 'accepted', 'declined'].map(v => [v, t(stateLabels[v])]), undefined, {
    value: x.status,
    onChange: async e => {
      try {
        await api('admin/applications/' + x.id, 'PATCH', {
          status: e.target.value
        });
        await saved();
      } catch (ex) {
        setMsg(err(t, ex));
      }
    }
  }))) : tab === 'users' ? h(R.Fragment, null, h('h3', null, x.login), h('p', null, t(stateLabels[x.role]), ' · ', t(x.active ? 'Белсенді' : 'Бұғатталған')), x.id !== me.id && button(t('Рұқсаттар'), () => setPerson(x), 'btn small')) : h(R.Fragment, null, h('strong', null, auditTitle(lang, x.action)), h('p', null, x.actor || t('Жүйе'), ' · ', new Date(x.created).toLocaleString(lang)), h('small', null, x.target))))))), edit && h(Editor, {
    record: edit,
    close: () => setEdit(null),
    saved
  }), person && h(UserEdit, {
    record: person,
    close: () => setPerson(null),
    saved
  }), review && h(ReadPost, {
    p: review,
    close: () => setReview(null),
    approve: () => action(review, 'approve')
  }));
}
