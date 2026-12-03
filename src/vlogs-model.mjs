export const vlogChannel = 'UCHQgeXkN6mRV0bERKahlPIQ';
export function validateVlogs(feed) {
  if (feed?.channel !== vlogChannel || !Array.isArray(feed.videos) || !feed.videos.length || feed.videos.length > 2) throw Error('Invalid vlog feed');
  const seen = new Set();
  const videos = feed.videos.map(({id, title}) => {
    if (typeof id !== 'string' || !/^[A-Za-z0-9_-]{11}$/.test(id) || seen.has(id) || typeof title !== 'string' || !title.trim() || title.length > 180 || /[\u0000-\u001f\u007f]/u.test(title)) throw Error('Invalid vlog entry');
    seen.add(id);
    return {id, title: title.trim()};
  });
  return {channel: vlogChannel, videos};
}
