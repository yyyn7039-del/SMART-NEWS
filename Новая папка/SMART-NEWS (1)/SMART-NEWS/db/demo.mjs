// First-run examples. The publication layer must retain the demo flag.
// Text tuples are in Kazakh, Russian, English order.
const examples = [{
  slug: 'robottyn-algashky-bagyty',
  kind: 'news',
  image: 'robotics',
  day: 0,
  tag: ['Ғылым және техника', 'Наука и техника', 'Science & technology'],
  title: ['Оқушылар сызық бойымен жүретін робот құрастырды', 'Школьники собрали робота, который следует по линии', 'Students build a robot that follows a line'],
  summary: ['Робототехника зертханасында екі топ бір жолды екі түрлі бағдарлама арқылы өтіп көрді.', 'В лаборатории робототехники две команды испытали разные программы на одной трассе.', 'Two robotics teams tried different programs on the same test track.'],
  body: ['Алғашқы сынақта робот түзу жолмен жүргенімен, бұрылыста қара сызықтан шығып кетті. Оқушылар жарық датчигінің көрсеткіштерін жазып алып, дөңгелектердің жылдамдығын бөлек реттеді.\n\nКелесі кездесуде топтар жолға жаңа бұрылыс қосып, роботты әртүрлі жарықта сынайды. Осы жобаны байқап көргісі келетін оқушылар «Үйірмелер» бөлімінен робототехника кестесін таба алады.', 'На первом испытании робот прошёл прямой участок, но потерял чёрную линию в повороте. Ребята записали показания датчика света и настроили скорость каждого колеса отдельно.\n\nНа следующей встрече команды добавят поворот и сравнят результаты при разном освещении. Расписание занятий по робототехнике есть в разделе кружков.', 'The robot completed the straight but lost the black line at the first bend. Students recorded readings from its light sensor and adjusted each wheel’s speed independently.\n\nAt the next meeting, the teams will add a bend and test different lighting conditions. Students can find the robotics schedule in the clubs section.']
}, {
  slug: 'kitap-almasu-soresi',
  kind: 'news',
  image: 'library',
  day: -2,
  tag: ['Мектеп өмірі', 'Школьная жизнь', 'School life'],
  title: ['Кітапханада кітап алмасу сөресі ашылды', 'В библиотеке появилась полка для обмена книгами', 'A book exchange opens in the library'],
  summary: ['Оқыған кітабыңды әкеліп, келесі оқырманға ішіне қысқа ұсыныс қалдыр.', 'Можно принести прочитанную книгу и оставить будущему читателю короткую рекомендацию.', 'Bring a book you have finished and leave a short note for its next reader.'],
  body: ['Сөреге өзіңе тиесілі, жақсы сақталған кітапты қоюға болады. Кітаптың арасына сүйікті тұсың туралы бірнеше сөйлем жазылған бетбелгі қалдыр.\n\nКітапхана қорындағы оқулықтар алмасуға берілмейді. Қатысу тәртібін үзіліс кезінде кітапханашыдан сұрауға болады.', 'На полку можно поставить собственную книгу в хорошем состоянии. Вложи закладку с парой фраз о любимом эпизоде.\n\nШкольные учебники в обмене не участвуют. На перемене библиотекарь подскажет, как выбрать книгу.', 'Place a book that you own and that is in good condition on the shelf. Tuck in a bookmark with a few lines about your favourite scene.\n\nSchool textbooks are outside the exchange. Ask the librarian at break if you need help choosing a book.']
}, {
  slug: 'ashyq-zhattygu',
  kind: 'news',
  image: 'sport',
  day: -3,
  tag: ['Спорт', 'Спорт', 'Sport'],
  title: ['Футбол үйірмесі ашық жаттығуға шақырады', 'Футбольный кружок приглашает на открытую тренировку', 'Football club opens its practice to newcomers'],
  summary: ['Жаңа қатысушылар доп беру мен шағын топта ойнауды байқап көре алады.', 'Новички смогут потренировать передачи и сыграть в небольших командах.', 'Newcomers can practise passing and join a small-sided game.'],
  body: ['Жаттығу доппен қыздырынудан басталып, жұппен пас беру және шағын ойынмен жалғасады. Алдын ала футбол тәжірибесі қажет емес.\n\nУақыты мен өтетін орны футбол үйірмесінің парақшасында көрсетілген. Қатысушылар залға арналған таза аяқкиім мен су әкеледі.', 'Занятие начнётся с разминки с мячом, затем участники потренируют передачи в парах и сыграют короткий матч. Опыт игры не требуется.\n\nВремя и место указаны на странице футбольного кружка. Понадобятся чистая обувь для зала и вода.', 'Practice starts with a ball warm-up, followed by passing in pairs and a short match. Previous football experience is welcome but optional.\n\nThe club page lists the time and place. Bring clean indoor shoes and water.']
}, {
  slug: 'olimpiadaga-tirkelu',
  kind: 'news',
  image: 'science',
  day: -5,
  important: true,
  tag: ['Хабарландыру', 'Объявление', 'Announcement'],
  title: ['Олимпиадаға тіркелу мерзімін тексеріңіз', 'Проверьте срок регистрации на олимпиаду', 'Check the registration deadline for your olympiad'],
  summary: ['Әр пәннің өтінім қабылдау күні өз парақшасында көрсетілген.', 'Срок подачи заявки для каждого предмета указан на его странице.', 'Each subject page lists its own application deadline.'],
  body: ['«Олимпиадалар» бөлімінен пәнді ашып, қатысатын сыныптар мен тіркелудің соңғы күнін тексеріңіз. Тіркелу формасында жауап алуға болатын бір байланыс арнасын көрсету жеткілікті.\n\nЖеке кабинеттен өтінімнің мәртебесін қарай аласыз.', 'Откройте предмет в разделе олимпиад и проверьте классы и крайний срок подачи заявки. В форме достаточно указать один способ связи для ответа.\n\nСтатус заявки доступен в личном кабинете.', 'Open a subject in the olympiads section and check the eligible grades and closing date. The application asks for one contact method for a reply.\n\nYou can follow the application status in your account.']
}, {
  slug: 'bolashaq-mektebi',
  kind: 'contest',
  image: 'art',
  day: 14,
  close: 10,
  grades: '5-9',
  tag: ['Шығармашылық', 'Творчество', 'Creative arts'],
  title: ['Болашақ мектебі', 'Школа будущего', 'School of the future'],
  summary: ['Өзің оқығың келетін мектептің бір кеңістігін қағазға түсір.', 'Нарисуй одно пространство школы, в которой тебе хотелось бы учиться.', 'Illustrate one space in a school where you would like to learn.'],
  body: ['Оқушы сыныпты, шеберхананы немесе мектеп ауласын бейнелеп, оның оқуға қалай көмектесетінін үш сөйлеммен түсіндіреді. Бағалау кезінде идеяның түсініктілігі мен жұмыстың дербестігі ескеріледі. Түпнұсқа жұмысты ұйымдастырушыға тапсырады.', 'Выбери класс, мастерскую или школьный двор и в трёх предложениях объясни, как это пространство поможет учиться. Жюри оценит ясность идеи и самостоятельность. Оригинал работы передают организатору.', 'Choose a classroom, workshop or schoolyard and explain in three sentences how your design helps students learn. The panel considers clarity and original work. Give the original to the organiser.'],
  details: {
    organizer: ['Көркем еңбек бірлестігі', 'Объединение учителей искусства', 'Arts department'],
    requirements: ['А3 немесе А4 форматындағы бір жеке жұмыс', 'Одна индивидуальная работа на листе А3 или А4', 'One individual piece on A3 or A4 paper'],
    place: ['Көрме залы', 'Выставочный зал', 'Exhibition hall']
  }
}, {
  slug: 'oqyrman-ush-minut',
  kind: 'contest',
  image: 'library',
  day: 20,
  close: 15,
  grades: '6-11',
  tag: ['Әдебиет', 'Литература', 'Literature'],
  title: ['Үш минутта бір кітап', 'Книга за три минуты', 'A book in three minutes'],
  summary: ['Ұнатқан кітабың туралы қысқа ауызша ұсыныс дайында.', 'Подготовь короткий устный рассказ о любимой книге.', 'Prepare a short spoken recommendation of a book you enjoyed.'],
  body: ['Өзің оқыған бір көркем шығарманы таңдап, кейіпкері немесе негізгі сұрағы туралы айт. Тыңдарманға шығарманың соңын ашпай, неге оқуға тұратынын түсіндір. Баяндамадан кейін бір сұрақ қойылады.', 'Выбери прочитанную художественную книгу и расскажи о герое или главном вопросе. Объясни, почему её стоит прочитать, сохранив развязку в тайне. После выступления слушатели зададут один вопрос.', 'Choose a work of fiction you have read and introduce its central character or question. Explain why it is worth reading while keeping the ending a surprise. Take one audience question after the talk.'],
  details: {
    organizer: ['Мектеп кітапханасы', 'Школьная библиотека', 'School library'],
    requirements: ['Жеке қатысу, сөз ұзақтығы үш минутқа дейін', 'Индивидуальное выступление до трёх минут', 'Individual talk of up to three minutes'],
    place: ['Оқу залы', 'Читальный зал', 'Reading room']
  }
}, {
  slug: 'su-unemdeu',
  kind: 'contest',
  image: 'science',
  day: -8,
  close: -12,
  grades: '7-10',
  tag: ['Жоба', 'Проект', 'Project'],
  title: ['Суды үнемдеу идеялары', 'Идеи экономии воды', 'Ideas for saving water'],
  summary: ['Оқушылар күнделікті су шығынын азайтудың жолдарын ұсынды.', 'Участники предложили способы сократить повседневный расход воды.', 'Teams proposed ways to reduce everyday water use.'],
  body: ['Командалар мектептегі бір әдетті таңдап, оны өзгерткенде қанша су үнемдеуге болатынын есептеді. Жұмыстарға есептің негізділігі және ұсыныстың қолдануға қолайлылығы бойынша баға берілді.', 'Команды выбрали одну школьную привычку и подсчитали, сколько воды можно сэкономить, изменив её. При оценке учитывались обоснованность расчётов и практичность предложения.', 'Teams chose one school habit and calculated the water that a change could save. The panel considered the reasoning behind the estimates and the practicality of each proposal.'],
  details: {
    organizer: ['Жаратылыстану бірлестігі', 'Естественно-научное объединение', 'Science department'],
    requirements: ['Екі оқушыдан құралған топ', 'Команда из двух учащихся', 'Teams of two'],
    result: ['Үлгі нәтиже: бірінші орын — «Тамшы» командалық жобасы.', 'Пример результата: первое место у командного проекта «Тамшы».', 'Sample result: first place went to the Tamshy team project.']
  }
}, {
  slug: 'matematika-olimpiadasy',
  kind: 'olympiad',
  image: 'science',
  day: 7,
  close: 4,
  grades: '7-9',
  tag: ['Математика', 'Математика', 'Mathematics'],
  title: ['Математика олимпиадасы', 'Олимпиада по математике', 'Mathematics olympiad'],
  summary: ['Логика, сандар теориясы және геометриядан жазбаша есептер.', 'Письменные задачи на логику, теорию чисел и геометрию.', 'Written problems in logic, number theory and geometry.'],
  body: ['Әр сынып өз деңгейіндегі төрт есепті шығарады. Жауаппен бірге шешу жолы да бағаланады. Жұмысқа 90 минут беріледі. Қалам, қарындаш және сызғыш алып келіңіз.', 'У каждого класса четыре задачи своего уровня. Оцениваются и ответ, и ход решения. На работу отводится 90 минут. Возьмите ручку, карандаш и линейку.', 'Each grade has four problems at its own level. Both the result and the reasoning earn marks. The session lasts 90 minutes. Bring a pen, pencil and ruler.'],
  details: {
    subject: ['Математика', 'Математика', 'Mathematics'],
    place: ['204-кабинет', 'Кабинет 204', 'Room 204'],
    time: ['14:30', '14:30', '14:30']
  }
}, {
  slug: 'informatika-olimpiadasy',
  kind: 'olympiad',
  image: 'robotics',
  day: 16,
  close: 12,
  grades: '8-11',
  tag: ['Информатика', 'Информатика', 'Computer science'],
  title: ['Алгоритмдер олимпиадасы', 'Олимпиада по алгоритмам', 'Algorithms olympiad'],
  summary: ['Берілген шартқа сай алгоритм құрып, оны мысалдармен тексер.', 'Разработай алгоритм по условию и проверь его на примерах.', 'Design an algorithm and check it against sample inputs.'],
  body: ['Қатысушылар үш есептің шешімін компьютерде жазады. Әр есептің шартында кіріс пен шығыс үлгілері беріледі. Мектеп компьютерін пайдалануға болады. Жұмыс уақыты — 120 минут.', 'Участники решают три задачи за компьютером. Каждая задача содержит примеры входных и выходных данных. Можно использовать школьный компьютер. Продолжительность — 120 минут.', 'Participants solve three tasks on a computer. Every task includes sample inputs and outputs. School computers are available. The session lasts 120 minutes.'],
  details: {
    subject: ['Информатика', 'Информатика', 'Computer science'],
    place: ['Информатика кабинеті', 'Кабинет информатики', 'Computer lab'],
    time: ['15:00', '15:00', '15:00']
  }
}];
const clubExamples = [['robototehnika', 'robotics', '5-9', ['Робототехника', 'Робототехника', 'Robotics'], ['Датчиктермен жұмыс істеп, қозғалатын модель құрастыр.', 'Работай с датчиками и собери движущуюся модель.', 'Work with sensors and build a moving model.'], ['Топтар роботтың бөліктерін жинап, оның қозғалысын бағдарламалайды. Алғашқы сабақта жұппен жұмыс істеп, жарық датчигін сынайды.', 'Команды собирают робота и программируют его движения. На первом занятии участники в парах испытывают датчик света.', 'Teams assemble a robot and program its movements. The first session pairs students to test a light sensor.'], ['Сейсенбі, бейсенбі', 'Вторник, четверг', 'Tuesday, Thursday'], '15:30–16:30', ['STEM зертханасы', 'STEM-лаборатория', 'STEM lab'], ['Робототехника жетекшісі', 'Руководитель робототехники', 'Robotics instructor']], ['bagdarlamalau', 'robotics', '6-11', ['Бағдарламалау', 'Программирование', 'Programming'], ['Алғашқы шағын бағдарламаңды жаз.', 'Напиши свою первую небольшую программу.', 'Write your first small program.'], ['Оқушылар шарт, цикл және айнымалыны шағын ойындар арқылы меңгереді. Мектеп компьютерлерін сабақта пайдалануға болады.', 'Через небольшие игры ученики осваивают условия, циклы и переменные. Для занятий доступны школьные компьютеры.', 'Students explore conditions, loops and variables by making small games. School computers are available during sessions.'], ['Сәрсенбі', 'Среда', 'Wednesday'], '15:00–16:00', ['202-кабинет', 'Кабинет 202', 'Room 202'], ['Информатика мұғалімі', 'Учитель информатики', 'Computer science teacher']], ['futbol', 'sport', '5-8', ['Футбол', 'Футбол', 'Football'], ['Доп беру, алаңды көру және командалық ойын дағдыларын дамыт.', 'Отработай передачи, обзор поля и командную игру.', 'Improve your passing, positioning and team play.'], ['Сабақ қыздырынудан, жұптық жаттығулардан және шағын матчтан тұрады. Залға арналған таза аяқкиім мен су алып келу қажет.', 'Тренировка включает разминку, работу в парах и короткий матч. Возьми воду и чистую обувь для зала.', 'Practice includes a warm-up, passing exercises in pairs and a short match. Bring water and clean indoor shoes.'], ['Дүйсенбі, жұма', 'Понедельник, пятница', 'Monday, Friday'], '16:00–17:00', ['Спорт залы', 'Спортивный зал', 'Sports hall'], ['Дене шынықтыру мұғалімі', 'Учитель физкультуры', 'PE teacher']], ['shahmat', 'chess', '3-9', ['Шахмат', 'Шахматы', 'Chess'], ['Шахмат жүрістерін үйреніп, қысқа партияларды бірге талда.', 'Изучи ходы и разбирай короткие партии вместе с группой.', 'Learn chess moves and review short games with the group.'], ['Жаңадан келгендер фигуралардың жүрісінен бастайды. Тәжірибесі бар оқушылар тактикалық есептер шығарып, жұппен ойнайды.', 'Новички начинают с ходов фигур. Более опытные участники решают тактические задачи и играют в парах.', 'Beginners start with the pieces and their moves. More experienced players solve tactics and play paired games.'], ['Бейсенбі', 'Четверг', 'Thursday'], '15:00–16:00', ['Оқу залы', 'Читальный зал', 'Reading room'], ['Шахмат үйірмесінің жетекшісі', 'Руководитель шахматного кружка', 'Chess instructor']], ['suret-salu', 'art', '4-8', ['Сурет салу', 'Рисование', 'Drawing'], ['Нобай, композиция және бояумен жұмыс тәсілдерін байқап көр.', 'Попробуй эскизы, композицию и разные приёмы работы с краской.', 'Explore sketching, composition and painting techniques.'], ['Әр қатысушы қарындашпен нобай жасаудан бастап, өз суретін түспен аяқтайды. Алғашқы сабаққа қара қарындаш пен альбом әкелу жеткілікті.', 'Участники начинают с карандашного эскиза и завершают рисунок в цвете. На первую встречу достаточно принести простой карандаш и альбом.', 'Participants start with a pencil sketch and finish their drawing in colour. Bring a pencil and sketchbook to the first meeting.'], ['Сейсенбі', 'Вторник', 'Tuesday'], '14:30–15:30', ['Өнер шеберханасы', 'Мастерская искусств', 'Art studio'], ['Көркем еңбек мұғалімі', 'Учитель искусства', 'Art teacher']], ['muzyka', 'hero', '5-11', ['Музыка', 'Музыка', 'Music'], ['Ырғақты сезінуді және шағын ансамбльде ән айтуды үйрен.', 'Развивай чувство ритма и учись петь в небольшом ансамбле.', 'Develop your sense of rhythm and sing in a small ensemble.'], ['Сабақта оқушылар ырғақты қол соғу арқылы қайталап, әннің әуенін топпен орындайды. Алғашқы кездесуге жеке аспап алып келу міндетті емес.', 'Участники повторяют ритм хлопками и разучивают мелодию в группе. Для первой встречи собственный инструмент не нужен.', 'Students clap back rhythms and learn a melody as a group. A personal instrument is optional at the first meeting.'], ['Жұма', 'Пятница', 'Friday'], '15:30–16:30', ['Музыка кабинеті', 'Кабинет музыки', 'Music room'], ['Музыка мұғалімі', 'Учитель музыки', 'Music teacher']]];
const meetingDays = {
  robototehnika: [2, 4],
  bagdarlamalau: [3],
  futbol: [1, 5],
  shahmat: [4],
  'suret-salu': [2],
  muzyka: [5]
};
const clubs = clubExamples.map(([slug, image, grades, title, summary, body, schedule, time, place, leader]) => ({
  slug,
  kind: 'club',
  image,
  grades,
  title,
  summary,
  body,
  tag: ['Үйірме', 'Кружок', 'Club'],
  details: {
    schedule,
    time: [time, time, time],
    place,
    leader
  }
}));
function textFor(entry, index) {
  const details = {};
  for (const [key, value] of Object.entries(entry.details ?? {})) details[key] = value[index];
  if (entry.important) details.important = true;
  return {
    title: entry.title[index],
    summary: entry.summary[index],
    body: entry.body[index],
    tag: entry.tag[index],
    details
  };
}
export function demoPosts(today = new Date()) {
  const dateAfter = days => {
    const date = new Date(today);
    date.setUTCDate(date.getUTCDate() + days);
    return date.toISOString().slice(0, 10);
  };
  const weekday = new Date(today).getUTCDay();
  return [...examples, ...clubs].map(entry => {
    const meetings = meetingDays[entry.slug];
    const day = meetings ? 7 + Math.min(...meetings.map(target => (target - weekday + 7) % 7)) : entry.day;
    const close = meetings ? day - 1 : entry.close;
    return {
      slug: entry.slug,
      kind: entry.kind,
      ...textFor(entry, 0),
      image: '/media/' + entry.image + '.webp',
      date: dateAfter(day),
      deadline: close === undefined ? '' : dateAfter(close),
      grades: entry.grades ?? '',
      demo: true,
      translations: {
        ru: textFor(entry, 1),
        en: textFor(entry, 2)
      }
    };
  });
}
