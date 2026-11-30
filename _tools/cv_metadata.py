"""Set the document properties of the CV PDF built by _tools/build_cv.js.

Run from the repository root:
    python _tools/cv_metadata.py

Requires: pip install pymupdf
"""

from datetime import date

import pymupdf

PDF = "assets/cv/Ibrahim_Goni_CV.pdf"

doc = pymupdf.open(PDF)

# Bookmarks: Chromium copies the headings as displayed (in capitals);
# give them their normal spelling.
SMALL = {"and", "of", "in", "the"}
toc = doc.get_toc(simple=False)
for entry in toc:
    if entry[0] > 1:
        words = entry[1].lower().split()
        entry[1] = " ".join(w if (i and w in SMALL) else w.capitalize() for i, w in enumerate(words))
doc.set_toc(toc)
doc.set_metadata({
    "title": "Ibrahim Goni Abdoulkadiri — Curriculum Vitae",
    "author": "Ibrahim Goni Abdoulkadiri",
    "subject": f"Curriculum vitae, {date.today():%B %Y}",
    "keywords": "development economics, digital economics, digital infrastructure, "
                "Africa, CERDI, Université Clermont Auvergne",
    "creator": "",
    "producer": "",
})
doc.saveIncr()
print(PDF, doc.page_count, "pages:", doc.metadata["title"])
