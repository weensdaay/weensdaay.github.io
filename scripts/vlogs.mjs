import {assignedJson} from './public-parsers.mjs';
import {vlogChannel, validateVlogs} from '../src/vlogs-model.mjs';

export function parseVlogs(html) {
  const data = assignedJson(html, 'var ytInitialData =');
  if (data.metadata?.channelMetadataRenderer?.externalId !== vlogChannel) throw Error('Unexpected YouTube channel');
  const tabs = data.contents?.twoColumnBrowseResultsRenderer?.tabs || [];
  const tab = tabs.find(item => item.tabRenderer?.selected)?.tabRenderer;
  if (tab?.endpoint?.commandMetadata?.webCommandMetadata?.url?.split('?')[0] !== '/@wensdayblog/videos') throw Error('Missing videos tab');
  const videos = [];
  for (const item of tab.content?.richGridRenderer?.contents || []) {
    const content = item.richItemRenderer?.content;
    const lockup = content?.lockupViewModel;
    const legacy = content?.videoRenderer;
    if (lockup?.contentType === 'LOCKUP_CONTENT_TYPE_VIDEO') videos.push({id: lockup.contentId, title: lockup.metadata?.lockupMetadataViewModel?.title?.content});
    else if (legacy?.videoId) videos.push({id: legacy.videoId, title: legacy.title?.runs?.map(run => run.text).join('')});
    if (videos.length === 2) break;
  }
  return validateVlogs({channel: vlogChannel, videos});
}
