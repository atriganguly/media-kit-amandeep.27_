import { resolveExpanded } from '../../data/expanded';
import { wallItems } from '../../embed';
import { KitPage, numberPages, PageNav } from '../../pages';
import { filterByVertical } from '../../utils/pricing';
import type { LayoutProps } from '../layout';
import { AdminLink, DemoRibbon, SkipLink } from '../shared';
import { CollaboratePage, ContactPage, hasCollaborate } from './components/Collaborate';
import { Cover } from './components/Cover';
import { FeaturesPage, hasNumbers, hasReader, hasStory, NumbersPage, PortfolioPage, ReaderPage, StoryPage } from './components/Pages';
import { TopBar } from './components/parts';
import { editorialCopy as c } from './copy';
import './theme.css';

/**
 * Editorial: a press kit composed like a magazine. Page 1 is the cover (a complete one-sheet);
 * the following pages are the issue: story, numbers, reader, features, portfolio, collaborate, contact.
 */
export function EditorialLayout(props: LayoutProps) {
  const { kitData, liveMeta, siteUrl, activeVertical } = props;
  const x = resolveExpanded(kitData.expanded);
  const cases = filterByVertical(kitData.caseStudies, activeVertical).filter((cs) => cs.brandName.trim() || cs.campaignTitle.trim());
  const partners = filterByVertical(kitData.brandPartners, activeVertical);
  const allPartners = kitData.brandPartners;
  const pages = numberPages([
    { id: 'overview', label: c.pages.overview },
    { id: 'story', label: c.pages.story, show: hasStory(x) },
    { id: 'numbers', label: c.pages.numbers, show: hasNumbers(x, kitData) },
    { id: 'reader', label: c.pages.reader, show: hasReader(kitData) },
    { id: 'features', label: c.pages.features, show: cases.length > 0 },
    { id: 'portfolio', label: c.pages.portfolio, show: wallItems(x.contentWall).length > 0 },
    { id: 'collaborate', label: c.pages.collaborate, show: hasCollaborate(kitData, x) },
    { id: 'contact', label: c.pages.contact },
  ]);
  const page = (id: string) => pages.find((p) => p.id === id);
  const num = (id: string) => (page(id)?.index ?? 1) - 1;
  const ratesVisible = props.rateVisibility.isVisible && !props.rateVisibility.isLoading;

  const render = (id: string) => {
    switch (id) {
      case 'story':
        return <StoryPage x={x} num={num(id)} portrait={x.contentWall.find((w) => w.image.trim())?.image ?? ''} portraitAlt={x.contentWall.find((w) => w.image.trim())?.imageAlt ?? ''} />;
      case 'numbers':
        return <NumbersPage x={x} data={kitData} num={num(id)} />;
      case 'reader':
        return <ReaderPage data={kitData} num={num(id)} />;
      case 'features':
        return <FeaturesPage cases={cases} testimonials={x.testimonials} num={num(id)} />;
      case 'portfolio':
        return <PortfolioPage x={x} num={num(id)} />;
      case 'collaborate':
        return <CollaboratePage {...props} x={x} num={num(id)} />;
      case 'contact':
        return <ContactPage data={kitData} liveUrl={liveMeta.liveUrl} partners={allPartners} siteUrl={siteUrl} />;
      default:
        return null;
    }
  };
  const theme = (id: string) => (id === 'numbers' || id === 'contact' ? 'noir' : 'ivory');

  return (
    <div className="ed-root">
      <SkipLink />
      <TopBar {...props} />
      <PageNav pages={pages} label={c.pages.navLabel} numbered />
      <main id="main-content" tabIndex={-1} className="ed-main">
        {pages.map((p) =>
          p.index === 1 ? (
            <KitPage key={p.id} {...p} compact folio={false} theme="ivory" className="ed-page ed-page--cover">
              <DemoRibbon show={kitData.meta.demoMode} />
              <div className="ed-wrap">
                <Cover data={kitData} liveUrl={liveMeta.liveUrl} cases={cases} partners={partners} ratesVisible={ratesVisible} />
              </div>
            </KitPage>
          ) : (
            <KitPage
              key={p.id}
              {...p}
              theme={theme(p.id)}
              compact
              className={`ed-page ed-page--${p.id}`}
            >
              {render(p.id)}
            </KitPage>
          )
        )}
      </main>
      <AdminLink onAdmin={props.onAdmin} />
    </div>
  );
}
