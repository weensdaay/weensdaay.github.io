// All destinations live here. Use null until a real public URL is ready.
// After editing: npm run build. Commit both source files and docs/.
const origin = 'https://weensdaay.com';
export default {
  origin,
  title: 'WENSDAY — понимать больше, видеть дальше',
  description: 'Научпоп, путешествия, музыка Andry Wednesday и проекты Андрея Середы. Всё моё творчество — в одном месте.',
  twitch: 'https://www.twitch.tv/weensdaay1',
  telegram: 'https://t.me/weensdaay1',
  contact: {
    email: 'comet-ode.9d@icloud.com',
    subject: 'WENSDAY — сотрудничество и реклама'
  },
  science: [
    { name: 'YouTube', icon: 'youtube', label: 'Большие вопросы. Длинные истории.', url: 'https://www.youtube.com/@weensdaay' },
    { name: 'TikTok', icon: 'tiktok', label: 'Когда «почему?» не отпускает.', url: 'https://www.tiktok.com/@weensdaay' },
    { name: 'Instagram', icon: 'instagram', label: 'Ещё одна точка любопытства.', url: null },
    { name: 'YouTube · архив', icon: 'youtube', label: 'Мой старый канал. С чего всё начиналось.', url: 'https://www.youtube.com/@wensday3151' }
  ],
  life: [
    { name: 'Instagram', icon: 'instagram', label: 'Моменты, которые хочется оставить.', url: 'https://www.instagram.com/weensdaay/' },
    { name: 'YouTube', icon: 'youtube', label: 'Влоги о путешествиях. И обо всём между.', url: 'https://www.youtube.com/@wensdayblog' },
    { name: 'TikTok · BedGuy', icon: 'tiktok', label: 'Тейки не вставая с кровати.', url: 'https://www.tiktok.com/@bed1guy' }
  ],
  music: [
    { name: 'Spotify', icon: 'spotify', url: 'https://open.spotify.com/artist/5myuZ9VeAWlwbWLtC5dduE' },
    { name: 'Apple Music', icon: 'music', url: 'https://music.apple.com/ru/artist/andry-wednesday/1490428863' },
    { name: 'YouTube Music', icon: 'youtube', url: 'https://music.youtube.com/channel/UCB7PPfULSbQjRlmmxXJETGA' },
    { name: 'Яндекс · Ticket', icon: 'music', url: 'https://music.yandex.ru/album/20508373' },
    { name: 'Deezer', icon: 'music', url: 'https://www.deezer.com/artist/92090752' },
    { name: 'TIDAL', icon: 'music', url: 'https://tidal.com/artist/19237615' },
    { name: 'Amazon Music', icon: 'music', url: 'https://music.amazon.com/artists/B087JQD7TQ/andry-wednesday' },
    { name: 'Audiomack', icon: 'music', url: 'https://audiomack.com/andry-wednesday' },
    { name: 'КИОН Музыка', icon: 'music', url: 'https://music.mts.ru/artist/9084732' }
  ],
  books: [
    { name: 'Книги на Литрес', url: 'https://www.litres.ru/author/andrey-sereda/' }
  ],
  projects: {
    hundred: null,
    continuum: origin + '/continuum/',
    bali: origin + '/bali-trips/',
    glowroster: 'https://getglowroster.org/',
    iconbeast: 'https://iconbeast.org/'
  }
};
