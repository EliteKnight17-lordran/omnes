/**
 * Bible lookup for the grown-ups' app: GET /api/bible?ref=John%203:16&v=kjv|web|esv|nlt
 * GET /api/bible?status=1 says which keyed versions are set up: { esv, nlt }.
 * Runs on Vercel as a serverless function so API keys stay on the server.
 * Keys come from Vercel environment variables: ESV_API_KEY (api.esv.org) and
 * NLT_API_KEY (api.nlt.to). KJV and WEB need no key (bible-api.com, public domain).
 * Returns { reference, text, version, copyright } or { error }.
 */
const COPYRIGHT: Record<string, string> = {
  kjv: 'King James Version (public domain).',
  web: 'World English Bible (public domain).',
  esv: 'Scripture quotations are from the ESV® Bible (The Holy Bible, English Standard Version®), © 2001 by Crossway, a publishing ministry of Good News Publishers. Used by permission. All rights reserved.',
  nlt: 'Scripture quotations are taken from the Holy Bible, New Living Translation, copyright © 1996, 2004, 2015 by Tyndale House Foundation. Used by permission of Tyndale House Publishers, Carol Stream, Illinois 60188. All rights reserved.',
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json', 'cache-control': 'public, max-age=86400' },
  });

const stripHtml = (html: string) =>
  html
    .replace(/<(h\d|span class="(?:vn|tn)")[^>]*>[\s\S]*?<\/\1?[^>]*>/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();

export async function GET(request: Request): Promise<Response> {
  const url = new URL(request.url);
  if (url.searchParams.has('status')) {
    return json({ esv: Boolean(process.env.ESV_API_KEY), nlt: Boolean(process.env.NLT_API_KEY) });
  }
  const ref = (url.searchParams.get('ref') ?? '').trim().slice(0, 60);
  const v = (url.searchParams.get('v') ?? 'kjv').toLowerCase();
  if (!ref) return json({ error: 'Type a passage, like John 3:16.' }, 400);
  if (!(v in COPYRIGHT)) return json({ error: 'Unknown version.' }, 400);

  try {
    if (v === 'kjv' || v === 'web') {
      const r = await fetch(`https://bible-api.com/${encodeURIComponent(ref)}?translation=${v}`);
      const j = (await r.json()) as {
        reference?: string;
        text?: string;
        error?: string;
        verses?: { verse: number; text: string }[];
      };
      if (!r.ok || j.error) return json({ error: 'Passage not found.' }, 404);
      return json({
        reference: j.reference,
        text: (j.text ?? '').trim(),
        verses: (j.verses ?? []).map((x) => [x.verse, x.text.trim()]),
        version: v.toUpperCase(),
        copyright: COPYRIGHT[v],
      });
    }
    if (v === 'esv') {
      const key = process.env.ESV_API_KEY;
      if (!key) return json({ error: 'ESV is not set up yet (missing ESV_API_KEY).' }, 503);
      const q = new URLSearchParams({
        q: ref,
        'include-headings': 'false',
        'include-footnotes': 'false',
        'include-verse-numbers': 'true',
        'include-short-copyright': 'false',
        'include-passage-references': 'false',
      });
      const r = await fetch(`https://api.esv.org/v3/passage/text/?${q}`, { headers: { Authorization: `Token ${key}` } });
      const j = (await r.json()) as { canonical?: string; passages?: string[] };
      if (!r.ok || !j.passages?.length) return json({ error: 'Passage not found.' }, 404);
      return json({ reference: j.canonical, text: j.passages.join(' ').trim(), version: 'ESV', copyright: COPYRIGHT.esv });
    }
    const key = process.env.NLT_API_KEY;
    if (!key) return json({ error: 'NLT is not set up yet (missing NLT_API_KEY).' }, 503);
    const r = await fetch(
      `https://api.nlt.to/api/passages?${new URLSearchParams({ ref, version: 'NLT', key })}`,
    );
    const html = await r.text();
    const text = stripHtml(html);
    if (!r.ok || !text) return json({ error: 'Passage not found.' }, 404);
    return json({ reference: ref, text, version: 'NLT', copyright: COPYRIGHT.nlt });
  } catch {
    return json({ error: 'The Bible service did not answer. Try again.' }, 502);
  }
}
