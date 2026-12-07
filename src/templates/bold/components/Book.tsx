// Last page: how it works, good questions and the big lime booking band.
import { Reveal } from '../../../motion';
import { filledItems, hasText } from '../../../pages';
import type { ExpandedData, MediaKitData } from '../../../types/mediaKit';
import { boldExtra } from '../copy';
import { BxHead, BxQr } from './parts';

const c = boldExtra;

export function BookPage({ num, x, data, liveUrl }: { num: number; x: ExpandedData; data: MediaKitData; liveUrl: string }) {
  const steps = filledItems(x.process);
  const faqs = filledItems(x.faqs, ['question']);
  const k = data.contact;
  const rows = [
    { k: c.book.email, v: k.bookingEmail, href: `mailto:${k.bookingEmail}` },
    { k: c.book.press, v: k.pressEmail, href: `mailto:${k.pressEmail}` },
    { k: hasText(k.representationLabel) ? k.representationLabel : c.book.manager, v: k.managerName },
    { k: c.book.phone, v: k.phoneDisplay },
    { k: c.book.gifting, v: k.giftingCityNote },
  ].filter((r) => hasText(r.v));
  return (
    <>
      <BxHead num={num} eyebrow={c.book.eyebrow} title={c.book.title} />
      {steps.length ? (
        <section className="bx-block" aria-label={c.book.process}>
          <h3 className="section-head bx-sub">{c.book.process}</h3>
          <Reveal as="ol" className="bx-steps" variant="slide-left" stagger={60}>
            {steps.map((s, i) => (
              <li key={i} className="bx-step avoid-break">
                <span className="bx-step__n" aria-hidden="true">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span className="bx-step__title">{s.title}</span>
                {hasText(s.text) ? <span className="bx-body-sm">{s.text}</span> : null}
              </li>
            ))}
          </Reveal>
        </section>
      ) : null}
      {faqs.length ? (
        <section className="bx-block" aria-label={c.book.faq}>
          <h3 className="section-head bx-sub">{c.book.faq}</h3>
          <dl className="bx-faq">
            {faqs.map((f, i) => (
              <div key={i} className="bx-faq__item avoid-break">
                <dt>{f.question}</dt>
                {hasText(f.answer) ? <dd>{f.answer}</dd> : null}
              </div>
            ))}
          </dl>
        </section>
      ) : null}
      <Reveal className="bx-cta avoid-break" variant="scale-in">
        <p className="bx-cta__line">{c.book.cta}</p>
        <div className="bx-cta__grid">
          {rows.length ? (
            <dl className="bx-cta__list">
              {rows.map((r, i) => (
                <div key={i}>
                  <dt>{r.k}</dt>
                  <dd>{r.href ? <a href={r.href}>{r.v}</a> : r.v}</dd>
                </div>
              ))}
            </dl>
          ) : null}
          {hasText(liveUrl) ? (
            <div className="bx-cta__qr">
              <BxQr url={liveUrl} size={104} title={c.overview.scan} />
              <span>{c.overview.scan}</span>
            </div>
          ) : null}
        </div>
      </Reveal>
    </>
  );
}
