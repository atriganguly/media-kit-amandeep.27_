import { resolveExpanded } from '../../data/expanded';
import { wallItems } from '../../embed';
import { KitPage, numberPages, PageNav, filledItems, hasText } from '../../pages';
import { filterByVertical, packagesForVertical } from '../../utils/pricing';
import type { LayoutProps } from '../layout';
import { AdminLink, DemoRibbon, KitUtilityBar, PrintFooter, SkipLink } from '../shared';
import { BookPage } from './components/Book';
import { Overview } from './components/Overview';
import { AudiencePage, audienceHas, FeedPage, NumbersPage, numbersHas, StoryPage, storyHas, WorkPage } from './components/Pages';
import { RatesPage } from './components/Rates';
import { boldExtra as c } from './copy';
import { boldDefaults } from './schema';

/**
 * Bold: night-mode bento. Page 1 is a complete one-sheet; the pages after it are the expanded
 * portfolio (story, numbers, audience, receipts, feed, rates, booking). Pages hide when blank.
 */
export function BoldLayout(props: LayoutProps) {
  const { kitData, liveMeta, siteUrl, activeVertical } = props;
  const extra = { ...boldDefaults, ...(kitData.templateData?.bold ?? {}) };
  const x = resolveExpanded(kitData.expanded);
  const cases = filterByVertical(kitData.caseStudies, activeVertical).filter((cs) => hasText(cs.campaignTitle) || hasText(cs.brandName));
  const partners = filterByVertical(kitData.brandPartners, activeVertical).filter((p) => hasText(p.name));
  const packages = packagesForVertical(kitData.pricing.packages, activeVertical).filter((p) => hasText(p.name));
  const showRates = props.rateVisibility.isLoading || !props.rateVisibility.isVisible || packages.length > 0;

  const pages = numberPages([
    { id: 'overview', label: c.pages.overview },
    { id: 'story', label: c.pages.story, show: storyHas(x, extra) },
    { id: 'numbers', label: c.pages.numbers, show: numbersHas(x) },
    { id: 'audience', label: c.pages.audience, show: audienceHas(kitData) },
    {
      id: 'work',
      label: c.pages.work,
      show: cases.length > 0 || partners.length > 0,
    },
    {
      id: 'feed',
      label: c.pages.feed,
      show: wallItems(x.contentWall).length > 0 || filledItems(x.testimonials, ['quote']).length > 0,
    },
    { id: 'rates', label: c.pages.rates, show: showRates },
    { id: 'book', label: c.pages.book },
  ]);
  const last = pages[pages.length - 1]!;

  const body = (id: string, index: number) => {
    switch (id) {
      case 'story':
        return <StoryPage num={index} x={x} extra={extra} />;
      case 'numbers':
        return <NumbersPage num={index} x={x} />;
      case 'audience':
        return <AudiencePage num={index} data={kitData} />;
      case 'work':
        return <WorkPage num={index} cases={cases} partners={partners} />;
      case 'feed':
        return <FeedPage num={index} x={x} />;
      case 'rates':
        return <RatesPage num={index} props={props} packages={packages} />;
      case 'book':
        return <BookPage num={index} x={x} data={kitData} liveUrl={liveMeta.liveUrl} />;
      default:
        return null;
    }
  };

  return (
    <div className="bx-root">
      <SkipLink />
      <KitUtilityBar {...props} />
      {pages.length > 1 ? <PageNav pages={pages} label={c.pages.navLabel} numbered className="bx-nav" /> : null}
      <main id="main-content" tabIndex={-1} className="bx-main focus:outline-none">
        {pages.map((p) =>
          p.index === 1 ? (
            <KitPage key={p.id} {...p} compact theme="dark" className="bx-page bx-page--one">
              <Overview
                props={props}
                extra={extra}
                cases={cases}
                partners={partners}
                packages={packages}
                ribbon={kitData.meta.demoMode ? <DemoRibbon show /> : null}
              />
              {pages.length === 1 ? <PrintFooter siteUrl={siteUrl} lastUpdated={kitData.meta.lastUpdated} /> : null}
            </KitPage>
          ) : (
            <KitPage key={p.id} {...p} compact theme="dark" className={`bx-page bx-page--${p.id}`}>
              {body(p.id, p.index)}
              {p.id === last.id ? <PrintFooter siteUrl={siteUrl} lastUpdated={kitData.meta.lastUpdated} /> : null}
            </KitPage>
          ),
        )}
      </main>
      <AdminLink onAdmin={props.onAdmin} />
    </div>
  );
}
