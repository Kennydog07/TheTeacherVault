# Breaking News: daily refresh instructions

The Education News pages (UK `/news` and US `/us/news`, linked from the
Teacher Tools menu and the footer) show a "Breaking news" panel with two
stories each. (Since January 2027 it is no longer on the home pages.) The stories live in two small JSON files, and `/breaking-news.js`
loads them and types the headlines out in the chalk font. A normal daily
refresh changes **only these two files**:

- `data/news-uk.json` (UK page, British spelling)
- `data/news-us.json` (US page, US spelling)

Never edit the markup, CSS or JS for a daily refresh. Never touch the What's
New ticker.

## JSON schema

```json
{
  "edition": "uk",                 // "uk" or "us", must match the file
  "updated": "2026-12-03",         // YYYY-MM-DD, the day you refreshed it
  "stories": [                     // exactly 2, most important first
    {
      "headline": "Short headline in your own words (about 50-80 characters)",
      "summary": "One sentence, about 100-140 characters.",
      "source": "Tes",             // publication name as readers know it
      "url": "https://...",        // the real article, https only
      "published": "2026-12-02"    // YYYY-MM-DD, the article's own date
    }
  ]
}
```

All fields are required. The script ignores a story that is missing one, and
keeps the page's baked-in fallback if the file is invalid. If `updated` is more
than 7 days old, the panel hides itself rather than show old "breaking" news.

## How to pick the stories

1. Search for news from the **last 1-2 days** (today's date first) for the
   region. UK: Tes, Schools Week, BBC News education, the Guardian education,
   gov.uk / DfE. US: Education Week, K-12 Dive, Chalkbeat, AP, NPR education.
2. Pick the **top 2 stories a classroom teacher would care about**: pay,
   workload, curriculum, exams and assessment, inspection, behaviour, SEND,
   safeguarding, strikes, new government guidance, AI in schools. Skip pure
   opinion pieces, vendor press releases, university or higher-education news,
   and stories from other countries.
3. Use only stories you actually opened and can link. **Never invent a
   headline, a figure or a URL.** Copy the real URL from the article page.
   If you cannot find two good stories for a region, keep yesterday's story
   for that slot and say so in your report.
4. Write the headline and summary **in your own words**. Do not copy
   headlines or sentences, and do not quote paywalled text. Check every number
   against the article.
5. Prefer two different stories from two different sources. Avoid repeating a
   story that was on the page yesterday unless it is still the biggest.
6. Spelling: British on the UK file, American on the US file.

## Commit steps

Nothing goes live without John's approval, so go through a branch and PR:

```bash
cd <repo checkout>
git fetch origin && git checkout -b news-refresh-YYYY-MM-DD origin/main
# edit data/news-uk.json and data/news-us.json
python3 -c "import json;[json.load(open(f'data/news-{r}.json')) for r in ('uk','us')]"   # valid JSON?
git add data/news-uk.json data/news-us.json
git commit -m "Breaking news: refresh for YYYY-MM-DD"
git push -u origin HEAD
gh pr create --title "Breaking news: YYYY-MM-DD" --body "Daily refresh of data/news-*.json. Stories: ..."
```

Do not merge. Report the PR URL and the four headlines with their source
links so John can approve.

Optional (weekly is plenty): run `python3 news/sync_fallback.py` to refresh the
static copy of the stories inside `news.html` and `us/news.html`. That copy
is only what visitors see with JavaScript off or if the data fails to load, so
a stale one is harmless, but keeping it near-current is tidier. If you run it,
commit those two HTML files in the same PR.
