# Route manifest

This local demo was mapped from the public route structure of Redovisningskollen before implementation. It uses independently written local content and fictional agency records; no source copy or company branding is used.

| Route family | Discovered | Local coverage |
| --- | ---: | --- |
| Static public pages | 11 | All 11 routes implemented |
| `/foretag/[slug]` | 150 | All source slugs resolve through a safe local demo fallback; 18 have fuller fictional demo profiles |
| `/redovisningsbyra/[city]` | 11 | All 11 source cities resolve, plus four useful local city pages |
| `/kunskapsbanken/[slug]` | 12 | All source article paths resolve through local guide templates |
| Bokföringstips public article topics | 786 | All topics are available as original local guides in the knowledge bank |

## Static routes

```text
/
 /sok-byra
 /fa-offert
 /priskalkylator
 /kunskapsbanken
 /priser
 /anslut-foretag
 /for-manga-kunder
 /integritetspolicy
 /anvandningsvillkor
 /cookies
```

## Query state handled in-place

- `/fa-offert?tjanster=...` preselects service needs.
- `/fa-offert?byra=<slug>` retains a preferred agency in the local lead draft.
- `/anslut-foretag?plan=standard|premium|unspecified` selects the appropriate join flow state.

## Knowledge-bank source coverage

The public Bokföringstips sitemap contained 824 URLs and 786 article-topic URLs:

| Section | Topics |
| --- | ---: |
| Bokföring | 396 |
| Ekonomistyrning | 251 |
| Redovisningsnormer | 116 |
| Deklaration | 22 |
| Blogg | 1 |

Only public URL identifiers were used to build the local topic index. Every on-site title extension, summary, article block, and visual is original local work.

