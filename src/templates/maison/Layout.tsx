// Maison: a strategy-deck media kit. Page 1 is a bento one-sheet on the wine page; the
// expanded pages are dashboard deep dives (story, numbers, audience, campaigns, lookbook,
// rates, booking). Composition only: kit state stays in KitView (LayoutProps).
import type { ReactNode } from 'react';
import { resolveExpanded } from '../../data/expanded';
import { wallItems } from '../../embed';
import { KitPage, PageNav, filledItems, hasText, numberPages } from '../../pages';
import { filterByVertical, packagesForVertical } from '../../utils/pricing';
import type { LayoutProps } from '../layout';
import { AdminLink, DemoRibbon, KitUtilityBar, PrintFooter, SkipLink } from '../shared';
import { maisonText as t } from './copy';
import { OneSheet } from './components/OneSheet';
import { AudiencePage, BookPage, LookbookPage, NumbersPage, StoryPage, WorkPage } from './components/Pages';
import { RatesPage } from './components/Rates';

export function MaisonLayout(props: LayoutProps) {
  const { kitData, liveMeta, siteUrl, activeVertical, rateVisibility } = props;
  const x = resolveExpanded(kitData.expanded);
  const cases = filterByVertical(kitData.caseStudies, activeVertical).filter((c) => hasText(c.brandName) || hasText(c.campaignTitle));
  const brands = filterByVertical(kitData.brandPartners, activeVertical);
  const packages = packagesForVertical(kitData.pricing.packages, activeVertical).filter((p) => hasText(p.name));
  const liveUrl = hasText(liveMeta.liveUrl) ? liveMeta.liveUrl : siteUrl;
  const a = kitData.audience;

  const pages = numberPages([
    { id: 'kit', label: t.pages.overview },
    {
      id: 'story',
      label: t.pages.story,
      show: hasText(x.storyHeadline) || x.storyParagraphs.some(hasText) || filledItems(x.milestones).length > 0 || filledItems(x.values).length > 0,
    },
    {
      id: 'numbers',
      label: t.pages.numbers,
      show: x.growth.filter((g) => g.value > 0).length >= 2 || filledItems(x.extendedMetrics, ['value']).length > 0 || kitData.formatPerformance.some((f) => hasText(f.format)),
    },
    {
      id: 'audience',
      label: t.pages.audience,
      show: a.ageBrackets.length > 0 || a.topCountries.length > 0 || a.purchasingPowerSignals.length > 0 || filledItems(x.testimonials, ['quote']).length > 0,
    },
    { id: 'work', label: t.pages.work, show: cases.length > 0 },
    { id: 'lookbook', label: t.pages.lookbook, show: wallItems(x.contentWall).length > 0 },
    { id: 'rates', label: t.pages.rates },
    { id: 'book', label: t.pages.book, show: filledItems(x.process).length > 0 || filledItems(x.faqs, ['question']).length > 0 },
  ]);

  return (
    <div className="mz-root">
      <SkipLink />
      <div className="mz-chrome no-print">
        <KitUtilityBar {...props} />
      </div>
      <PageNav pages={pages} label={t.pages.navLabel} numbered className="mz-nav no-og" />
      <main id="main-content" tabIndex={-1} className="mz-main">
        {pages.map((p) => {
          let body: ReactNode = null;
          switch (p.id) {
            case 'kit':
              body = (
                <>
                  {kitData.meta.demoMode ? (
                    <div className="mz-ribbon">
                      <DemoRibbon show />
                    </div>
                  ) : null}
                  <OneSheet
                    kitData={kitData}
                    liveMeta={liveMeta}
                    siteUrl={siteUrl}
                    pages={pages}
                    cases={cases}
                    brands={brands}
                    packages={packages}
                    ratesVisible={rateVisibility.isVisible}
                    ratesLoading={rateVisibility.isLoading}
                  />
                </>
              );
              break;
            case 'story':
              body = <StoryPage x={x} index={p.index} />;
              break;
            case 'numbers':
              body = <NumbersPage kitData={kitData} x={x} index={p.index} />;
              break;
            case 'audience':
              body = <AudiencePage kitData={kitData} x={x} index={p.index} />;
              break;
            case 'work':
              body = <WorkPage cases={cases} index={p.index} />;
              break;
            case 'lookbook':
              body = <LookbookPage x={x} index={p.index} />;
              break;
            case 'rates':
              body = <RatesPage props={props} packages={packages} index={p.index} />;
              break;
            case 'book':
              body = <BookPage kitData={kitData} liveMeta={liveMeta} liveUrl={liveUrl} x={x} index={p.index} />;
              break;
          }
          // Every sheet prints on the named page `mz-sheet` (theme.css), whose box is wine edge to edge.
          return (
            <KitPage key={p.id} {...p} compact={p.index === 1} className={`mz-sheet mz-sheet--${p.id}`}>
              {body}
              {p.index === p.total ? <PrintFooter siteUrl={siteUrl} lastUpdated={kitData.meta.lastUpdated} /> : null}
            </KitPage>
          );
        })}
        <AdminLink onAdmin={props.onAdmin} />
      </main>
    </div>
  );
}
