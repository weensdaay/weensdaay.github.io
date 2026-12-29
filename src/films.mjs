// Public release dates as displayed by YouTube (datePublished, without timezone conversion).
// One collection for the public video shelf and the read-only calendar.
const films = [
  ['vqww3tuCwH8','2026-11-25','21:56','Меня окружили обезьяны, а бананы я съел','Surrounded by monkeys, out of bananas'],
  ['irn4uDPI7Ko','2026-11-02','24:21','На байках к кислотному вулкану','Riding to an acid volcano'],
  ['mldj7qPBAIg','2026-05-24','35:39','Таиланд. Всё пошло не по плану','Thailand, off script','vlog-thailand'],
  ['sP9Ri2fdiXw','2026-03-03','23:16','Каникулы в Куала-Лумпуре','A holiday in Kuala Lumpur','vlog-kuala-lumpur'],
  ['h1j-udxFGE4','2025-10-04','3:37','Лето, которое изменило всё','The summer that changed everything','more-vlog-summer'],
  ['xExfgBNIbck','2025-05-28','3:57','Один день на Бали','One day in Bali','vlog-bali'],
  ['bEoErsVW1eQ','2022-08-10','6:52','Что посмотреть в Петербурге','Exploring St Petersburg'],
  ['gHY6KgAizMI','2022-08-04','30:46','100 000 шагов по Минску','100,000 steps around Minsk','more-vlog-minsk'],
  ['_Ykq2bC3uJI','2022-04-27','17:04','Месяц ежедневных пробежек','Running every day for a month'],
  ['VZ0voORIkGo','2022-03-30','16:08','Что посмотреть в Гродно','Exploring Grodno','vlog-grodno'],
  ['2cdMjJNoWh0','2022-03-02','26:42','Как собрать пазл из 1500 деталей','A 1,500-piece puzzle'],
  ['FjnBndpCJBY','2022-01-19','11:48','Пленэр на Минском море','Painting by the Minsk Sea','more-vlog-minsk-sea'],
  ['rf4n0PwDb7M','2021-12-22','10:23','Браславские озёра','The Braslav Lakes','vlog-braslav'],
  ['naEol1GWcdo','2021-11-18','13:21','Батл дизайнеров. Обложки для YouTube','YouTube thumbnail design battle'],
  ['NermXXNP-W4','2021-09-22','19:04','В лес с палаткой','Camping in the woods']
];
export const collection = en => films.map(([id,date,time,ru,english,image])=>({
  id,date,time,title:en?english:ru,src:'/assets/'+(image||'vlog-'+id)+'.webp',
  url:'https://www.youtube.com/watch?v='+id
}));
