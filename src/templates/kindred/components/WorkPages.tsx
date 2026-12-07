// Case studies (portfolio spreads), the content wall (polaroids on wine) and kind words.
import { ContentWall, wallItems } from '../../../embed';
import { Reveal, imageLoading } from '../../../motion';
import { KitPage, filledItems, type PageInfo } from '../../../pages';
import type { CaseStudy, ExpandedData } from '../../../types/mediaKit';
import type { KindredCopy } from '../copy';
import { KHead, Label, Rings, has } from './parts';

const pad = (n: number) => String(n).padStart(2, '0');

/* -------------------------------------------------------------- Case studies */

export function CasesPage({ page, copy, cases }: { page: PageInfo; copy: KindredCopy; cases: CaseStudy[] }) {
  return (
    <KitPage {...page} theme="cream" className="k-page k-page--cream k-cases">
      <KHead script={copy.work.script} title={copy.work.title} num={pad(page.index)} />
      <ol className="k-cases__list">
        {cases.map((c, i) => {
          const metrics = c.metrics.filter((m) => has(m.value));
          return (
            <li key={c.id || i} className={`k-case avoid-break${i % 2 ? ' k-case--flip' : ''}`}>
              {has(c.heroImage) ? (
                <Reveal variant={i % 2 ? 'slide-left' : 'slide-right'} className="k-case__media">
                  <img src={c.heroImage} alt={c.imageAlt} width={900} height={700} loading={imageLoading()} decoding="async" />
                  {has(c.verticalBadge) ? <span className="k-case__badge">{c.verticalBadge}</span> : null}
                </Reveal>
              ) : null}
              <Reveal variant="fade-up" delay={100} className="k-case__body">
                <p className="k-case__kicker">
                  <span className="k-script">{copy.work.ordinals[i] ?? pad(i + 1)}</span>
                </p>
                <h3 className="k-case__brand">{c.brandName}</h3>
                {has(c.campaignTitle) ? <p className="k-case__title">{c.campaignTitle}</p> : null}
                {has(c.summary) ? <p className="k-case__summary">{c.summary}</p> : null}
                {has(c.deliverablesSummary) ? (
                  <p className="k-case__deliv">
                    <span className="k-label k-label--inline">{copy.work.deliverablesLabel}</span> {c.deliverablesSummary}
                  </p>
                ) : null}
                {metrics.length ? (
                  <ul className="k-case__metrics">
                    {metrics.map((m, j) => (
                      <li key={j} className={`k-tile ${j === 0 ? 'k-tile--wine' : 'k-tile--blush'}`}>
                        <span className="k-case__value">{m.value}</span>
                        <span className="k-case__mlabel">{m.label}</span>
                      </li>
                    ))}
                  </ul>
                ) : null}
                {has(c.clientQuote) ? <blockquote className="k-case__quote">{c.clientQuote}</blockquote> : null}
              </Reveal>
            </li>
          );
        })}
      </ol>
    </KitPage>
  );
}

/* --------------------------------------------------------------- Content wall */

export function WallPage({ page, copy, x }: { page: PageInfo; copy: KindredCopy; x: ExpandedData }) {
  return (
    <KitPage {...page} theme="wine" className="k-page k-page--wine k-wall">
      <KHead script={copy.wall.script} title={copy.wall.title} num={pad(page.index)} blurb={copy.wall.blurb} className="k-head--split" />
      <ContentWall
        items={x.contentWall}
        layout="grid"
        reveal="fade-up"
        label={copy.wall.listLabel}
        labels={copy.embed}
        className="k-wall__list"
        renderImage={(entry, i) => (
          <figure className="k-polaroid k-wall__card" data-tilt={i % 3}>
            <img src={entry.item.image} alt={entry.item.imageAlt.trim() || entry.item.caption} loading={imageLoading()} decoding="async" />
            {has(entry.item.caption) ? <figcaption>{entry.item.caption}</figcaption> : null}
          </figure>
        )}
      />
    </KitPage>
  );
}

export function wallHasContent(x: ExpandedData): boolean {
  return wallItems(x.contentWall).length > 0;
}

/* ---------------------------------------------------------------- Kind words */

export function wordsHaveContent(x: ExpandedData): boolean {
  return filledItems(x.testimonials).some((t) => has(t.quote)) || x.recognition.some(has) || faqList(x).length > 0;
}

function faqList(x: ExpandedData) {
  return filledItems(x.faqs).filter((f) => has(f.question) || has(f.answer));
}

export function WordsPage({ page, copy, x }: { page: PageInfo; copy: KindredCopy; x: ExpandedData }) {
  const quotes = filledItems(x.testimonials).filter((t) => has(t.quote));
  const recognition = x.recognition.filter(has);
  const faqs = faqList(x);
  return (
    <KitPage {...page} theme="cream" className="k-page k-page--cream k-words">
      <KHead script={copy.words.script} title={copy.words.title} num={pad(page.index)} />
      {quotes.length ? (
        <Reveal as="ul" variant="fade-up" stagger={90} className="k-words__list" data-count={quotes.length}>
          {quotes.map((t, i) => (
            <li key={t.id || i} className="k-tile k-tile--wine k-quote avoid-break">
              <span className="k-quote__mark" aria-hidden="true">
                &ldquo;
              </span>
              <blockquote className="k-quote__text">{t.quote}</blockquote>
              <div className="k-quote__who">
                {has(t.avatar) ? (
                  <span className="k-quote__avatar">
                    <Rings className="k-quote__rings" />
                    <img src={t.avatar} alt="" width={96} height={96} loading={imageLoading()} decoding="async" />
                  </span>
                ) : null}
                <p>
                  {has(t.name) ? <b>{t.name}</b> : null}
                  <span>{[t.role, t.brand].filter(has).join(', ')}</span>
                </p>
              </div>
            </li>
          ))}
        </Reveal>
      ) : null}
      {recognition.length ? (
        <div className="k-tile k-tile--blush k-words__recog avoid-break">
          <Label>{copy.words.recognitionLabel}</Label>
          <ul>
            {recognition.map((r, i) => (
              <li key={i}>{r}</li>
            ))}
          </ul>
        </div>
      ) : null}
      {faqs.length ? (
        <div className="k-faq avoid-break">
          <Label>{copy.closing.faqLabel}</Label>
          <Reveal as="dl" variant="fade-up" stagger={60} className="k-faq__list">
            {faqs.map((f, i) => (
              <div key={i} className="k-tile k-tile--paper k-faq__item avoid-break">
                {has(f.question) ? <dt>{f.question}</dt> : null}
                {has(f.answer) ? <dd>{f.answer}</dd> : null}
              </div>
            ))}
          </Reveal>
        </div>
      ) : null}
    </KitPage>
  );
}
