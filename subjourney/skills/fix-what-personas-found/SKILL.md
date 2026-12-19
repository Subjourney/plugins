---
description: Fix what Subjourney's personas ran into in the app, then have them try again to confirm. Use when asked to "fix what the personas found", "work through the Subjourney issues", or after a run reported problems with the app.
argument-hint: "[run id]"
---

# Fix what personas found

## Steps

1. **Gather the issues.** Call `list_issues` for the app's address. Each has an id, what happened, how severe, and who ran into it. Given a run id, call `get_result` with it too, for what that persona said.

2. **Keep what is the app's to fix:** errors, failed requests, dead clicks, slow pages, and things a persona couldn't find or understand that the app could make clearer. Leave out a persona's own fumbles: they say more about the test than about the app.

3. **Find each issue in the code.** Use the page it happened on and what the persona was doing. Fix the cause, not the symptom. If you can't tell what an issue means, say so rather than guessing.

4. **Mark it.** Call `update_issue` with `status: "fixed"` and a note of what you changed, or `"dismissed"` with why it isn't a problem.

5. **Have them try again.** Run the same persona with the same goal (`simulate`), on the updated app. Then compare:
   - Did they get further?
   - Is the issue gone? A run that finds it again opens it again.
   - Did anything new appear?

   Personas vary from run to run. One clean run is a good sign, not proof, so say how many runs you looked at.

If the user is out of runs without an account, the result says so and includes a sign-in link. Tell them they've reached the limit for runs without an account, give them the link to sign in in their browser, and don't start another run until they've signed in.
