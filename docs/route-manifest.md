# Route manifest

This local demo was mapped from the public route structure of Redovisningskollen before implementation. It uses independently written local content and fictional agency records; no source copy or company branding is used.

| Route family | Local coverage |
| --- | --- |
| Static public pages | All 11 routes implemented |
| `/foretag/[slug]` | Reference profile slugs resolve through a safe local demo fallback; selected profiles have fuller fictional demo content |
| `/redovisningsbyra/[city]` | Reference cities resolve alongside useful local city pages |
| `/kunskapsbanken` | Searchable index for all 786 imported articles with category and subcategory navigation |
| `/kunskapsbanken/[slug]` | Dynamic route for every imported article |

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

## Knowledge bank

The knowledge bank contains all 786 articles from the local `Bokforingstips_omskrivna_artiklar.docx` file. The importer preserves headings, paragraphs, lists, 1,492 tables and two embedded images in document order while omitting all 786 source URL paragraphs. Every article route is included in the sitemap. Categories, subcategories, article titles, paragraphs, lists and table text are available in Swedish and English. Both languages share slugs, block structure and images.
