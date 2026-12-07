import type { ReactNode } from 'react';
import { resolveExpanded } from '../../data/expanded';
import { wallItems } from '../../embed';
import { KitPage, PageNav, numberPages } from '../../pages';
import type { LayoutProps } from '../layout';
import { AdminLink, DemoRibbon, SkipLink } from '../shared';
import { cleanExtra as cx } from './copy';
import { Bar } from './components/Bar';
import { Overview } from './components/Overview';
import { Audience, Journal, Numbers, Story, Work, Words, hasAudience, hasNumbers, hasStory, hasWork, hasWords } from './components/Pages';
import { Closing, Rates, Together, hasTogether } from './components/Rates';

/**
 * Clean: slow-living wellness. Page 1 is a calm one-sheet (arched portrait, six soft numbers,
 * audience, brands, recent work, contact); later pages unfold the story, numbers, audience,
 * partnerships, journal wall, kind words, rates and how we work together.
 */
export function CleanLayout(props: LayoutProps) {
  const { kitData, liveMeta, siteUrl } = props;
  const x = resolveExpanded(kitData.expanded);
  const P = cx.pages;
  const together = hasTogether(x);
  const pages = numberPages([
    { id: 'overview', label: P.overview },
    { id: 'story', label: P.story, show: hasStory(x) },
    { id: 'numbers', label: P.numbers, show: hasNumbers(x, kitData) },
    { id: 'audience', label: P.audience, show: hasAudience(kitData) },
    { id: 'work', label: P.work, show: hasWork(kitData) },
    { id: 'journal', label: P.journal, show: wallItems(x.contentWall).length > 0 },
    { id: 'words', label: P.words, show: hasWords(x, kitData) },
    { id: 'rates', label: P.rates },
    { id: 'together', label: P.together, show: together },
  ]);
  const byId = Object.fromEntries(pages.map((p) => [p.id, p]));
  const page = (id: string, content: ReactNode, theme?: string) => {
    const info = byId[id];
    return info ? (
      <KitPage key={id} {...info} theme={theme}>
        {content}
      </KitPage>
    ) : null;
  };

  return (
    <div className="cl-root">
      <SkipLink />
      <Bar {...props} />
      <PageNav pages={pages} label={P.navLabel} numbered className="cl-nav no-og" />
      <main id="main-content" tabIndex={-1} className="cl-main">
        <KitPage {...pages[0]} compact className="cl-p1">
          <DemoRibbon show={kitData.meta.demoMode} />
          <Overview {...props} />
        </KitPage>
        {page('story', <Story x={x} />)}
        {page('numbers', <Numbers x={x} data={kitData} />)}
        {page('audience', <Audience data={kitData} />)}
        {page('work', <Work data={kitData} vertical={props.activeVertical} />)}
        {page('journal', <Journal x={x} />)}
        {page('words', <Words x={x} data={kitData} />)}
        {page(
          'rates',
          <>
            <Rates {...props} />
            {!together ? <Closing data={kitData} liveUrl={liveMeta.liveUrl} siteUrl={siteUrl} /> : null}
          </>,
        )}
        {page('together', <Together x={x} data={kitData} liveUrl={liveMeta.liveUrl} siteUrl={siteUrl} />)}
        <AdminLink onAdmin={props.onAdmin} />
      </main>
    </div>
  );
}
