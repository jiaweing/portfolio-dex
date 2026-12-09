---
title: "pnpm on external disk"
date: "2024-02-01"
lastEdited: "2026-04-29T15:51:00.000Z"
tags: ["Note"]
tagColors: {"Note":"brown"}
postTags: []
---

If you've tried `pnpm install` on a project stored on an external disk, you've probably noticed it doesn't work.
Anthony Fu posted a fix for this in July 2023:
[https://antfu.me/posts/pnpm-external-disk](https://antfu.me/posts/pnpm-external-disk)
It didn’t work for me.
So I dug through the other pnpm configuration options and found 2 additional settings that did the trick. If you're hitting the same issue, try the config below.
```bash
package-import-method=copy
prefer-symlinked-executables=false
symlink=false
node-linker=hoisted
```
