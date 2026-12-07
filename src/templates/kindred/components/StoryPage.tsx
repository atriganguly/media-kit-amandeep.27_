// Page "Our story": an editorial spread. Words and values on the left, an arch + polaroid
// collage with the pull quote on the right, and a milestone timeline of pill-shaped years under it.
import { Reveal, imageLoading } from '../../../motion';
import { KitPage, filledItems, type PageInfo } from '../../../pages';
import { wallItems } from '../../../embed';
import type { ExpandedData } from '../../../types/mediaKit';
import type { KindredCopy } from '../copy';
import { Arch, KHead, Label, has } from './parts';

export function storyHasContent(x: ExpandedData): boolean {
  return has(x.storyHeadline) || x.storyParagraphs.some(has);
}

export function StoryPage({ page, copy, x }: { page: PageInfo; copy: KindredCopy; x: ExpandedData }) {
  const paragraphs = x.storyParagraphs.filter(has);
  const values = filledItems(x.values);
  const milestones = filledItems(x.milestones);
  const photos = wallItems(x.contentWall).filter((e) => e.kind === 'image');
  const big = photos[photos.length - 1]?.item;
  const small = photos.length > 1 ? photos[1]?.item : undefined;
  const num = String(page.index).padStart(2, '0');

  return (
    <KitPage {...page} theme="cream" className="k-page k-page--cream k-story">
      <div className="k-story__grid">
        <div className="k-story__words">
          <KHead script={copy.story.script} title={copy.story.title} num={num} />
          {has(x.storyHeadline) ? <p className="k-story__headline">{x.storyHeadline}</p> : null}
          {paragraphs.map((p, i) => (
            <p key={i} className="k-story__p">
              {p}
            </p>
          ))}
        </div>
        {big || has(x.pullQuote) || milestones.length ? (
          <div className="k-story__side">
            {big || has(x.pullQuote) ? (
              <div className="k-story__collage">
                {big ? (
                  <Reveal variant="fade" className="k-story__big">
                    <Arch src={big.image} alt={big.imageAlt || big.caption} loading={imageLoading()} />
                  </Reveal>
                ) : null}
                {small && small !== big ? (
                  <Reveal as="figure" variant="fade-up" delay={160} className="k-polaroid k-story__small">
                    <img src={small.image} alt={small.imageAlt || small.caption} width={360} height={360} loading={imageLoading()} decoding="async" />
                    {has(small.caption) ? <figcaption className="k-script">{small.caption}</figcaption> : null}
                  </Reveal>
                ) : null}
                {has(x.pullQuote) ? (
                  <Reveal as="blockquote" variant="fade-up" delay={240} className="k-tile k-tile--wine k-story__quote avoid-break">
                    <p>{x.pullQuote}</p>
                  </Reveal>
                ) : null}
              </div>
            ) : null}
            {milestones.length ? (
              <div className="k-story__timeline">
                <Label>{copy.story.milestonesLabel}</Label>
                <Reveal as="ol" variant="fade-up" stagger={80} className="k-timeline">
                  {milestones.map((m, i) => (
                    <li key={i}>
                      {has(m.year) ? <span className="k-timeline__year">{m.year}</span> : <span className="k-timeline__year k-timeline__year--dot" aria-hidden="true" />}
                      {has(m.title) ? <p className="k-timeline__title">{m.title}</p> : null}
                      {has(m.text) ? <p className="k-timeline__text">{m.text}</p> : null}
                    </li>
                  ))}
                </Reveal>
              </div>
            ) : null}
          </div>
        ) : null}
      </div>

      {values.length ? (
        <div className="k-story__values avoid-break">
          <Label>{copy.story.valuesLabel}</Label>
          <Reveal as="ul" variant="scale-in" stagger={70} className="k-values">
            {values.map((v, i) => (
              <li key={i} className="k-tile k-tile--blush">
                <span className="k-values__num" aria-hidden="true">
                  {String(i + 1).padStart(2, '0')}
                </span>
                {has(v.title) ? <p className="k-values__title">{v.title}</p> : null}
                {has(v.text) ? <p className="k-values__text">{v.text}</p> : null}
              </li>
            ))}
          </Reveal>
        </div>
      ) : null}
    </KitPage>
  );
}
