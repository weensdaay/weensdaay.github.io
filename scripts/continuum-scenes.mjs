import {existsSync} from 'node:fs';

export const uhdDirectory = '/assets/continuum-uhd/';
const exists = name => existsSync(new URL('../assets/continuum-uhd/'+name,import.meta.url));

// Order follows the presentation. Each description refers to the scene on screen.
const chapters = [
 ['calendar','plan','Календарь','Calendar','Весь год по кругу.','A year, in the round.','Выберите месяц, приблизьте неделю и откройте день. Его фотографии, планы и дневник появляются рядом с кругом.','Choose a month, zoom into a week and open a day. Its photographs, plans and journal appear beside the orbit.'],
 ['overview','plan','Цели','Goals','Одна цель, несколько шагов.','One goal, several steps.','Разделите цель на две или три галочки. Частичный результат тоже учитывается: можно отметить четверть, половину или три четверти.','Give a goal two or three checkmarks. Partial progress counts too. Mark a quarter, a half or three quarters complete.'],
 ['customize','plan','Настройка цели','Goal editor','Настройте цель под себя.','Make the goal your own.','Назначьте тег, выберите важность и срочность, добавьте подцели. Если планы изменились, перенесите цель на завтра.','Choose a tag, set importance and urgency, and add subgoals. When plans change, move the goal to tomorrow.'],
 ['plans','plan','Неделя и месяц','Week and month','Планы меняют масштаб.','Step back from the day.','Соберите дела на неделю и месяц. Долгосрочные цели остаются рядом в планах на год и жизнь.','Build a plan for the week or month. Keep a longer view with yearly and lifetime goals.'],
 ['progress','plan','Графики','Charts','Как складывается прогресс.','See progress take shape.','Выберите день на графике, чтобы сопоставить поставленные и выполненные цели.','Pick a day on the chart to compare planned and completed goals.'],
 ['rhythm','plan','Ритм дня','Day rhythm','У времени есть ритм.','The rhythm of a workday.','Откройте сектор круга. Видны цель, начало и конец работы, а перерывы отделены от рабочего времени.','Open a segment to see its goal, start and finish. Breaks are separated from working time.'],
 ['results','plan','Итоги года','Year in review','Вернитесь к итогам.','Look back at the year.','Откройте год, сравните цели с тем, что произошло, и сохраните свои выводы.','Open a year, compare your goals with what happened, and keep your reflections.'],
 ['finance','money','Финансы','Finances','Деньги в деталях.','Follow the numbers.','Проведите по графику доходов и расходов. Календарь, счета и планы помогают восстановить картину по датам.','Follow income and spending on the chart. Accounts, plans and the calendar put the numbers in context.'],
 ['diary','personal','Дневник','Journal','У дня есть история.','Every day has a story.','Запишите, что запомнилось, добавьте фото и настроение. К записи можно вернуться через календарь.','Write down what stayed with you, add a photo and how you felt, then revisit the entry from the calendar.'],
 ['stickers','personal','Стикеры','Stickers','Мысль на своём месте.','Put a thought where it belongs.','Создайте стикер и перетащите туда, где он нужен. Закрепите его в разделе или оставьте поверх вкладок.','Make a sticky note and drag it into place. Pin it to one section or keep it across tabs.'],
 ['quotes','personal','Цитаты','Quotes','Слова, к которым возвращаешься.','Words worth coming back to.','Виджет «Цитата дня» оставляет выбранную мысль на виду рядом с планами.','The daily quote widget keeps a thought in view beside your plans.'],
 ['notes','personal','Заметки','Notes','Поймайте мысль.','Catch a thought.','Сохраните маршрут, список или идею. Откройте карточку и продолжите с того места, где остановились.','Keep a route, a list or an idea. Open its card to pick up where you left off.'],
 ['books','personal','Книги','Books','Книги на своей полке.','A shelf of your own.','Добавляйте книги, открывайте карточки и сохраняйте заметки к прочитанному.','Add books to your shelf, open their cards and keep notes as you read.'],
 ['languages','learn','Английский','English','Слова становятся картой.','Watch your vocabulary grow.','Цветные ячейки отмечают освоенные слова. Приблизьте карту, чтобы рассмотреть свой словарный запас.','Coloured tiles mark words you have learned. Zoom in to explore your vocabulary.'],
 ['lesson','learn','Урок','Lessons','Выучите следующее слово.','Learn the next word.','Откройте карточку слова, вспомните значение и переходите к повторению.','Open a word card, recall its meaning, and move on to review.'],
 ['brain','space','Второй мозг','Second brain','Память с источниками.','Memory with sources.','Знания, решения и уроки остаются связаны с исходными записями. Можно вернуться к источнику и исправить формулировку.','Knowledge, decisions and lessons stay linked to their source entries. Revisit a source or correct its wording.'],
 ['chat','space','Личный помощник','Personal assistant','Вы выбираете контекст.','You choose the context.','В локальном демо можно скачать свои цели для Dot или другого чата с поддержкой файлов. В настольном приложении у помощника есть свои настройки подключения.','Download your goals from the local demo for Dot or another chat that accepts files. The desktop app has its own assistant connection settings.'],
 ['awards','space','Награды','Achievements','Последняя галочка.','The last checkmark.','Завершённые периоды попадают в коллекцию. В веб-бете карточка дня появляется после последней выполненной цели.','Completed periods join the collection. In the web beta, the day card appears after the last goal is checked.'],
 ['models','space','Оформление','Appearance','Форма в движении.','A form in motion.','Выберите форму и палитру пространства. Ниже можно повернуть «Живое поле», «Перламутр» и «Тессеракт».','Choose a shape and palette for your workspace. Below, turn the Live field, Pearl and Tesseract models.'],
 ['phone','space','На iPhone','On iPhone','Тот же день на iPhone.','The same day on iPhone.','Переключайтесь между обзором и планами на день, неделю, месяц, год и жизнь. Войдите в тот же аккаунт беты для синхронизации.','Move between overview and your day, week, month, year and life plans. Sign in to the same beta account to sync.'],
 ['trailer','film','Фильм','Film','Это Continuum.','This is Continuum.','Календарь, цели, финансы и дневник в одном фильме. Всё, что вы увидите, снято на демонстрационных данных.','Calendar, goals, finances and journal in one film, recorded with demonstration data.']
];
export const groupLabels={
 plan:['Планы','Planning'],money:['Финансы','Money'],personal:['Личное','Personal'],
 learn:['Обучение','Learning'],space:['Пространство','Workspace'],film:['Фильм','Film']
};
export function continuumScenes(en) {
 return chapters.map(([id,group,ruName,enName,ruTitle,enTitle,ruText,enText])=>{
   const stem=uhdDirectory+id;
   return {id,group,name:en?enName:ruName,title:en?enTitle:ruTitle,copy:en?enText:ruText,
    poster:stem+'.webp',small:exists(id+'-small.webp')?stem+'-small.webp':'',
    video:exists(id+'.mp4')?stem+'.mp4':'',hd:exists(id+'-hd.mp4')?stem+'-hd.mp4':'',
    alternate:exists(id+'-next.webp')?stem+'-next.webp':''};
 });
}
