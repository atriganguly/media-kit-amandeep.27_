import { resolveExpanded } from '../../data/expanded';
import { PageNav, numberPages } from '../../pages';
import { filterByVertical } from '../../utils/pricing';
import type { LayoutProps } from '../layout';
import { AdminLink, KitUtilityBar, SkipLink } from '../shared';
import { kindredCopy as copy } from './copy';
import { ClosingPage } from './components/ClosingPage';
import { AudiencePage, GrowthPage, PillarsPage, audienceHasContent, growthHasContent, pillarList } from './components/DataPages';
import { OneSheet } from './components/OneSheet';
import { RatesPage } from './components/RatesPage';
import { StoryPage, storyHasContent } from './components/StoryPage';
import { CasesPage, WallPage, WordsPage, wallHasContent, wordsHaveContent } from './components/WorkPages';
import { has } from './components/parts';

/**
 * Kindred: a family album with a data heart. Page 1 is a stand-alone one-sheet (deep-wine story
 * hero over a cream bento); pages 2+ alternate cream editorial spreads and wine dashboards.
 */
export function KindredLayout(props: LayoutProps) {
  const { kitData, activeVertical } = props;
  const x = resolveExpanded(kitData.expanded);
  const formats = kitData.formatPerformance;
  const pillars = pillarList(kitData);
  const cases = filterByVertical(kitData.caseStudies, activeVertical).filter((c) => has(c.brandName));
  const p = copy.pages;

  const pages = numberPages([
    { id: 'kit', label: p.kit },
    { id: 'story', label: p.story, show: storyHasContent(x) },
    { id: 'growth', label: p.growth, show: growthHasContent(x, formats) },
    { id: 'audience', label: p.audience, show: audienceHasContent(kitData.audience) },
    { id: 'pillars', label: p.pillars, show: pillars.length > 0 || formats.some((f) => has(f.format)) },
    { id: 'work', label: p.work, show: cases.length > 0 },
    { id: 'wall', label: p.wall, show: wallHasContent(x) },
    { id: 'words', label: p.words, show: wordsHaveContent(x) },
    { id: 'rates', label: p.rates },
    { id: 'contact', label: p.contact },
  ]);
  const byId = Object.fromEntries(pages.map((pg) => [pg.id, pg]));

  return (
    <div className="k-root">
      <SkipLink />
      <KitUtilityBar {...props} />
      <PageNav pages={pages} label={p.navLabel} numbered />
      <main id="main-content" tabIndex={-1} className="k-main">
        {byId.kit ? <OneSheet page={byId.kit} props={props} copy={copy} x={x} /> : null}
        {byId.story ? <StoryPage page={byId.story} copy={copy} x={x} /> : null}
        {byId.growth ? <GrowthPage page={byId.growth} copy={copy} x={x} formats={formats} /> : null}
        {byId.audience ? <AudiencePage page={byId.audience} copy={copy} audience={kitData.audience} /> : null}
        {byId.pillars ? <PillarsPage page={byId.pillars} copy={copy} pillars={pillars} formats={formats} /> : null}
        {byId.work ? <CasesPage page={byId.work} copy={copy} cases={cases} /> : null}
        {byId.wall ? <WallPage page={byId.wall} copy={copy} x={x} /> : null}
        {byId.words ? <WordsPage page={byId.words} copy={copy} x={x} /> : null}
        {byId.rates ? <RatesPage page={byId.rates} props={props} copy={copy} x={x} /> : null}
        {byId.contact ? <ClosingPage page={byId.contact} props={props} copy={copy} /> : null}
      </main>
      <AdminLink onAdmin={props.onAdmin} />
    </div>
  );
}

