# Writing on Musafir

Store new pieces in `content/editorial/<slug>.md`. Use a short lowercase kebab-case filename; that filename is the public permalink at `/blog/<slug>`. Keep the slug stable if you change the title.

```yaml
---
title: "Title of the piece"
description: "One sentence describing it"
date: "2026-12-19"
kind: paper
status: working paper
tags: ["Search", "AI agents"]
published: false
---
```

Choose `kind: article` for a regular piece. For papers, set `status: preprint` or `status: working paper` only if accurate. Include optional `pdf` and `code` HTTPS URLs for public artifacts. Start the Markdown body with prose or a second-level heading; the page already provides the title, and file-based entries render as plain Markdown.

The default public run excludes drafts from the list and direct links. For a local review only, bind Next to `127.0.0.1:3194` and enable `MUSAFIR_LOCAL_PREVIEW=1`. The preview flag is not a password: never set it on a deployment. Before a later authorized release, review the exact copy and its artifact links, mark the manuscript `published: true`, verify with preview disabled, and deploy the approved change separately. No database migration is needed for file-based pieces. Published legacy database posts retain their existing direct URLs with editorial context and noindex, but are absent from the writing index, RSS and sitemap. Unpublished database records are never shown in local preview.

The checked-in Android lifecycle guide is also available from a single explicit public archive fallback. On a preview without database credentials, this lets you test its existing canonical URL with the real guide text. Production still prefers its existing published database record.
