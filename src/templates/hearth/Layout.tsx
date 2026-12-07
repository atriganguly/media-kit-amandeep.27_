import type { ReactNode } from 'react';
import { resolveExpanded } from '../../data/expanded';
import { wallItems } from '../../embed';
import { filledItems, hasText, KitPage, numberPages, PageNav } from '../../pages';
import type { LayoutProps } from '../layout';
import { AdminLink, DemoRibbon, KitUtilityBar, PrintFooter, SkipLink } from '../shared';
import { hearthCopy as copy } from './copy';
import {
  AboutSlide,
  AudienceSlide,
  CaseSlide,
  ClientsSlide,
  FormatsSlide,
  GrowthSlide,
  HeroSlide,
  JourneySlide,
  MetricsSlide,
  ProcessSlide,
  ProjectsIntro,
  RatesSlide,
  SheetContact,
  SheetFeatured,
  SheetNumbers,
  SheetPillars,
  ThankYouSlide,
  ValuesSlide,
  visibleCases,
  WallSlide,
} from './sections';

/**
 * Hearth: a food, home and hosting portfolio told as a deck of slides on textured red and warm
 * cream. Page 1 is the stand-alone one-sheet; the rest is the expanded portfolio.
 */
export function HearthLayout(props: LayoutProps) {
  const { kitData: kit, siteUrl } = props;
  const x = resolveExpanded(kit.expanded);
  const cases = visibleCases(props);
  const hasStory =
    hasText(x.storyHeadline) || x.storyParagraphs.some(hasText) || filledItems(x.values).length > 0 || filledItems(x.milestones).length > 0;
  const hasNumbers =
    x.growth.filter((p) => hasText(p.label) && p.value > 0).length > 1 ||
    x.extendedMetrics.some((m) => hasText(m.value)) ||
    kit.audience.ageBrackets.some((b) => b.percentage > 0);
  const hasKitchen = wallItems(x.contentWall).length > 0 || kit.formatPerformance.some((f) => hasText(f.format));
  const hasClients = x.testimonials.some((t) => hasText(t.quote)) || x.faqs.some((f) => hasText(f.question));

  const pages = numberPages([
    { id: 'overview', label: copy.pages.overview },
    { id: 'about', label: copy.pages.about, show: hasStory },
    { id: 'numbers', label: copy.pages.numbers, show: hasNumbers },
    { id: 'projects', label: copy.pages.work, show: cases.length > 0 },
    { id: 'kitchen', label: copy.pages.wall, show: hasKitchen },
    { id: 'clients', label: copy.pages.clients, show: hasClients },
    { id: 'rates', label: copy.pages.rates },
    { id: 'contact', label: copy.pages.contact },
  ]);
  const page = (id: string) => pages.find((p) => p.id === id);
  // Every sheet is full-bleed (the red runs to the paper edge). Print scale lives on the inner
  // stack, not on KitPage `compact`, so the bleed sheet itself keeps its true A4 height.
  const render = (id: string, body: ReactNode, extra?: { compact?: boolean; className?: string; before?: ReactNode }) => {
    const p = page(id);
    if (!p) return null;
    return (
      <KitPage
        key={id}
        {...p}
        theme="hearth"
        bleed
        className={['hh-page', extra?.compact && 'hh-page--compact', extra?.className].filter(Boolean).join(' ')}
      >
        {extra?.before}
        <div className="hh-stack">{body}</div>
      </KitPage>
    );
  };

  return (
    <div className="hh-root">
      <SkipLink />
      <div className="hh-utility">
        <KitUtilityBar {...props} />
      </div>
      <PageNav pages={pages} label={copy.pages.navLabel} numbered className="hh-nav no-print no-og" />

      <main id="main-content" tabIndex={-1} className="hh-main focus:outline-none">
        {render(
          'overview',
          <>
            <HeroSlide kit={kit} copy={copy} />
            <SheetNumbers kit={kit} copy={copy} />
            <div className="hh-duo">
              <SheetPillars kit={kit} copy={copy} />
              <SheetFeatured kit={kit} x={x} copy={copy} />
            </div>
            <SheetContact props={props} copy={copy} />
          </>,
          { className: 'hh-page--sheet', before: <div className="hh-ribbon"><DemoRibbon show={kit.meta.demoMode} /></div> }
        )}
        {render(
          'about',
          <>
            <AboutSlide kit={kit} x={x} copy={copy} />
            <ValuesSlide x={x} copy={copy} />
            <JourneySlide x={x} copy={copy} />
          </>,
          { compact: true, className: 'hh-page--tight' }
        )}
        {render(
          'numbers',
          <>
            <GrowthSlide x={x} copy={copy} />
            <MetricsSlide x={x} copy={copy} />
            <AudienceSlide kit={kit} copy={copy} />
          </>,
          { compact: true }
        )}
        {render(
          'projects',
          <>
            <ProjectsIntro kit={kit} x={x} copy={copy} />
            {cases.map((cs, i) => (
              <CaseSlide key={cs.id || i} cs={cs} i={i} copy={copy} />
            ))}
          </>,
          { compact: true, className: 'hh-page--tight' }
        )}
        {render(
          'kitchen',
          <>
            <FormatsSlide kit={kit} copy={copy} />
            {wallItems(x.contentWall).length > 0 ? <WallSlide x={x} copy={copy} /> : null}
          </>,
          { compact: true }
        )}
        {render(
          'clients',
          <>
            <ClientsSlide kit={kit} x={x} copy={copy} />
            <ProcessSlide x={x} copy={copy} part="faq" />
          </>,
          { compact: true }
        )}
        {render(
          'rates',
          <>
            <RatesSlide props={props} copy={copy} />
            <ProcessSlide x={x} copy={copy} part="steps" />
          </>,
          { compact: true }
        )}
        {render(
          'contact',
          <>
            <ThankYouSlide props={props} copy={copy} />
            <div className="hh-printfoot">
              <PrintFooter siteUrl={siteUrl} lastUpdated={kit.meta.lastUpdated} />
            </div>
          </>,
          { className: 'hh-page--thanks' }
        )}
        <div className="hh-endnote">
          <AdminLink onAdmin={props.onAdmin} />
        </div>
      </main>
    </div>
  );
}

