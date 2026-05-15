const axios = require('axios');
const cheerio = require('cheerio');

async function scrapeJobPosting(url) {
  const { data } = await axios.get(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    },
    timeout: 15000,
  });

  const $ = cheerio.load(data);

  // Remove noise
  $('script, style, nav, header, footer, aside, iframe, .cookie-banner, [aria-hidden="true"]').remove();

  // Try known job board selectors first
  const selectors = [
    '[data-testid="jobDescriptionText"]',   // Indeed
    '.job-description',
    '.description__text',                   // LinkedIn
    '#job-details',
    '.jobsearch-jobDescriptionText',
    '[class*="jobDescription"]',
    '[class*="job-description"]',
    'article',
    'main',
  ];

  let content = '';
  for (const sel of selectors) {
    const el = $(sel).first();
    if (el.length && el.text().trim().length > 200) {
      content = el.text().trim();
      break;
    }
  }

  if (!content) {
    content = $('body').text().trim();
  }

  // Collapse whitespace
  content = content.replace(/\s+/g, ' ').trim();

  // Attempt to extract title and company from page meta
  const title = $('title').text().split(/[|\-–—]/)[0].trim() ||
    $('h1').first().text().trim();
  const company = $('meta[property="og:site_name"]').attr('content') || '';

  return { content, title, company };
}

module.exports = { scrapeJobPosting };
