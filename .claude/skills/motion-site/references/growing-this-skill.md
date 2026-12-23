# Growing this skill

For sessions that build or clone a site and learned something. The skill should stay one entry point
that leads from "what does the user want to make" to the right knowledge.

1. **Finish and commit the site first.** Then change the skill in its own commit (scope `skill`). Edit
   only `.claude/skills/` in your worktree.
2. **Merge, do not append.** Look for the file that already covers the topic and improve it there. Remove
   what is now said twice. If your work proved a line wrong, correct that line.
3. **One topic per file, never one file per site.** Add a reference only for a technique no file covers.
   Make a separate skill only for something used on its own, outside building a motion site.
4. **Record only what you verified** and what would change how the next site is built. Leave out
   progress notes, one-off numbers of a layout and anything the library's documentation says.
5. **Keep `SKILL.md` short.** It routes and holds the rules. Detail goes to `references/`.
6. **Every reference and starter is reachable from a table in `SKILL.md`.** After adding an app to the
   repository, add it to the row for its kind of site, or add a row if the kind is new.
7. **Starters are generic code** that you wrote or that is freely licensed. Type-check them strictly and
   run them in a browser on their own, not only inside your app.
8. **Nothing from a reference site goes in**: no source, shaders, copy or assets. Describe the technique
   in your own words.
9. **Pitfalls**: one row, symptom first, in the group where someone would look for it. Skip it if a rule
   or reference already prevents it.

Check before committing: take three different requests a user might make, follow the routing table for
each, and confirm that every path exists and that the files answer the request. Say in your report what
changed, what was learned and how that check went.
