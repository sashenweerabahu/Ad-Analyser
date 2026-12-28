/* SW Ad analyser: the scoring rules and cost data. Edit these to tune the tool. */
'use strict';
/* The AI only answers yes, partly or no and says what it saw. The score is worked out here, so the same answers always give the same score. */
const RULES = [
  { name: 'Hook', w: 20, checks: { h1: 'One clear focal point, not several things competing', h2: 'The picture shows the result or the problem, not only the pack', h3: 'A headline that makes a promise or raises a question' } },
  { name: 'Offer', w: 20, checks: { o1: 'A concrete reason to act: price, saving, trial or guarantee', o2: 'A specific benefit with a number, time or visible result', o3: 'A reason to act now, such as a season, deadline or limited stock' } },
  { name: 'Clear message', w: 15, checks: { m1: 'A stranger knows what it is and who it is for within 3 seconds', m2: 'One main message', m3: 'The main text is in the language the buyer reads every day' } },
  { name: 'Call to action', w: 15, checks: { c1: 'It says exactly what to do next', c2: 'The action matches the campaign goal', c3: 'One way to respond stands out from the rest' } },
  { name: 'Trust', w: 10, checks: { t1: 'Proof is shown: result photo, review, certificate or demonstration', t2: 'Every claim looks supportable and agrees with the label' } },
  { name: 'Phone view', w: 10, checks: { p1: 'All important text is readable on a phone', p2: 'Uncluttered, with space around the main message' } },
  { name: 'Brand', w: 5, checks: { b1: 'The brand name or logo is easy to find', b2: 'The product is easy to recognise again' } },
  { name: 'Audience fit', w: 5, checks: { a1: 'The buyer, or a situation the buyer knows, is visible' } }
];
const VIDEO_RULE = { name: 'Video', w: 15, checks: { v1: 'The first 3 seconds give a reason to keep watching', v2: 'It makes sense with the sound off', v3: 'The product or brand appears within 5 seconds' } };

/* Sri Lanka, LKR, read December 2026. Published agency figures differ widely, so these are middle values with honest ranges. */
const LK = {
  tax: 18,
  sources: [
    { title: 'Webluxe', url: 'https://webluxeglobal.com/facebook-instagram-ads-cost-in-sri-lanka-2025/' },
    { title: 'Tectera', url: 'https://tectera.com/how-much-should-sri-lankan-businesses-spend-on-facebook-ads/' },
    { title: 'Hype Sri Lanka', url: 'https://www.hypesrilanka.com/case-the-real-cost-of-meta-ads-in-sri-lanka-2026/' },
    { title: 'Cypher Digital', url: 'https://cypherdigital.lk/advertising-in-sri-lanka' }
  ],
  note: 'View and click costs are based on ranges that Sri Lankan agencies publish. The share of clicks that become a result is our own guess. Your industry can sit outside them.',
  Leads: { cpm: [250, 420, 800], ctr: [.6, 1, 1.8], cvr: [4, 8.5, 18], close: 15 },
  Engagement: { cpm: [200, 350, 700], ctr: [.6, 1, 1.8], cvr: [4, 9, 20], close: 10 },
  Sales: { cpm: [300, 500, 1000], ctr: [.6, 1.1, 2], cvr: [.5, 1.5, 3], close: 100 },
  Traffic: { cpm: [170, 300, 600], ctr: [.7, 1.2, 2], cvr: [100, 100, 100], close: 1 },
  Awareness: { cpm: [150, 250, 500], ctr: [.3, .6, 1.2], cvr: [100, 100, 100], close: 1 },
  'App promotion': { cpm: [250, 420, 800], ctr: [.6, 1, 1.8], cvr: [5, 12, 25], close: 5 }
};
