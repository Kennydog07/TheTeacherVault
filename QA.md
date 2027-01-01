# Educational QA checklist

Every product is checked in two parts:

1. **Automated checks.** Run `python3 tools/qa.py`; `tools/publish.py` runs it too. The results go in
   `qa/qa-report.md` and `qa/qa-report.json`. Each product gets exactly one result:
   - **"automated checks passed"**: every automated check that could run passed.
   - **"needs human review"**: at least one check flagged something, and the reason is listed.
2. **Manual checks.** These are listed below. The script cannot do them, and the report never says that
   they, or any human review, have been done.

Never write "reviewed by a teacher", "checked by an expert" or anything similar in product copy unless a
named person really did it.

| Area | Automated (tools/qa.py) | Manual (a person must check) |
| --- | --- | --- |
| Accuracy | Not automatable | Every fact, number, definition and diagram label is correct. Maths answers worked through. |
| Answer keys | An answer key or mark scheme is present in the PDF text (worksheets, papers, toolkits, diagrams) | Every question has an answer, the answers match the questions, and the numbering lines up |
| Curriculum references | Some references are present. UK: National Curriculum, year, key stage or EYFS. US: CCSS/NGSS codes or the grade | The references are the right ones for the content (e.g. the correct Y3 Light statutory points; a CCSS code that matches the skill) |
| Spelling by region | US spellings flagged on UK pages and files (color, organize, center, math, mom…). UK spellings flagged on US pages and files (colour, organise, centre, maths, mum…) | Context-dependent words (practice/practise, program/programme, license/licence as verb/noun) |
| Differentiation | At least two levels found (Support / Core / Stretch or Challenge…) | The levels are really different in difficulty |
| Readability | Flesch-Kincaid grade of the pupil book (or the whole PDF) compared with the target age. Flagged when it is well above the target. Text that is mostly lists or labels is reported as not measurable | The pupil text suits the age. Instructions are short and clear |
| Illustrations and labels | Illustrated sets have labelling sheets and keys. Preview images have alt text. No "hand-painted/hand-drawn" claims | Labels point at the right parts. AI artwork has no errors (extra limbs, wrong anatomy, nonsense text). It is described honestly as AI-made |
| Print | Paper size matches the region (UK A4, US Letter). Text is at least 5 mm from the edge on sampled pages. A low-ink file exists and has the same page count as the colour file when low-ink is claimed | A test print at 100% looks right. The low-ink version is readable in black and white |
| Claims in copy | The validator (`scripts/validate-catalogue.py`) blocks audio, page-count, low-ink and paper claims that contradict the real files | Other claims on the product page (number of worksheets, "includes slides", etc.) match the files |

## Running it

```
python3 tools/qa.py                                   # all live products -> qa/qa-report.md
python3 tools/qa.py --id y1-weekly-spellings --region uk   # one product, printed only
```

The script needs pdftotext (poppler-utils) for the PDF checks. It reads the product files listed in
`data/product-files.json`. If a product's files aren't available, the report says so and marks the
product "needs human review".
