import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import type { MediaKitData } from '../src/types/mediaKit.ts';
import { buildVCard, vCardFileName } from '../src/utils/vcard.ts';

// A fixed sample kit, not the live content: publishing from the editor must never fail a test.
const kit: MediaKitData = JSON.parse(
  readFileSync(new URL('../src/templates/editorial/demo.json', import.meta.url), 'utf-8')
);

const withData = (patch: {
  creator?: Partial<MediaKitData['creator']>;
  contact?: Partial<MediaKitData['contact']>;
  meta?: Partial<MediaKitData['meta']>;
}): MediaKitData => ({
  ...kit,
  creator: { ...kit.creator, ...patch.creator },
  contact: { ...kit.contact, ...patch.contact },
  meta: { ...kit.meta, ...patch.meta },
});

const lines = (vcf: string) => vcf.split('\r\n').filter(Boolean);

describe('buildVCard', () => {
  it('produces a well-formed vCard 3.0 with CRLF line endings', () => {
    const vcf = buildVCard(kit);
    assert.ok(vcf.startsWith('BEGIN:VCARD\r\nVERSION:3.0\r\n'));
    assert.ok(vcf.endsWith('END:VCARD\r\n'));
    assert.ok(!/[^\r]\n/.test(vcf), 'bare LF found');
    const out = lines(vcf);
    assert.ok(out.includes(`EMAIL;TYPE=INTERNET,PREF:${kit.contact.bookingEmail}`));
    assert.ok(out.includes(`URL:${kit.meta.liveUrl}`));
  });

  it('splits the name into N components', () => {
    const out = lines(buildVCard(withData({ creator: { fullName: '  Ana  María de la Cruz ' } })));
    assert.ok(out.includes('N:María de la Cruz;Ana;;;'));
  });

  it('escapes text values and cannot be broken by newlines (no property injection)', () => {
    const out = lines(
      buildVCard(
        withData({
          creator: { tagline: 'Line one\nEND:VCARD\r\nBEGIN:VCARD; a, b\\c' },
          contact: { phoneDisplay: '+1 555\r\nURL:https://evil.example' },
        })
      )
    );
    assert.equal(out.filter((l) => l === 'END:VCARD').length, 1);
    assert.equal(out.filter((l) => l.startsWith('URL:')).length, 1);
    const note = out.find((l) => l.startsWith('NOTE:'));
    assert.ok(note?.includes('Line one\\nEND:VCARD\\nBEGIN:VCARD\\; a\\, b\\\\c'), note);
    assert.ok(out.includes('TEL;TYPE=WORK,VOICE:+1 555URL:https://evil.example'));
  });

  it('omits empty optional fields and non-http URLs', () => {
    const out = lines(
      buildVCard(
        withData({
          contact: { phoneDisplay: '', pressEmail: '' },
          meta: { liveUrl: 'javascript:alert(1)' },
        })
      )
    );
    assert.ok(!out.some((l) => l.startsWith('TEL')));
    assert.equal(out.filter((l) => l.startsWith('EMAIL')).length, 1);
    assert.ok(!out.some((l) => l.startsWith('URL')));
  });

  it('does not repeat the press email when it equals the booking email', () => {
    const out = lines(buildVCard(withData({ contact: { pressEmail: kit.contact.bookingEmail } })));
    assert.equal(out.filter((l) => l.startsWith('EMAIL')).length, 1);
  });
});

describe('vCardFileName', () => {
  it('builds a safe ASCII slug', () => {
    assert.equal(vCardFileName('Elena Vance'), 'elena-vance-media-kit.vcf');
    assert.equal(vCardFileName('Zoë  O’Brien / Studio'), 'zoe-o-brien-studio-media-kit.vcf');
    assert.equal(vCardFileName('   '), 'contact-media-kit.vcf');
  });
});
