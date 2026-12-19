---
description: Have personas try a change in the app you're building, in real browsers, and report where they got stuck. Use after a change a person would notice (a new flow, a form, a page, a workflow several roles share), or when asked to "have someone try it", "test it like a user" or "run a session".
argument-hint: "[what to try, or who takes part]"
---

# Try it with personas

Subjourney sends personas into the app in real browsers in the cloud. Each acts on what they see, the way that person would, and Subjourney records what went wrong: what the app did (errors, dead clicks, slow pages) apart from what bothered them. No account is needed to start.

If Subjourney's tools aren't available, it isn't connected yet. Ask the user to connect it: in the Claude app, open Subjourney on the Plugins page and press **Connect** beside its connector; in the terminal, run `/mcp`, choose **subjourney** and authenticate. Their browser opens a Subjourney page where **Continue** connects without an account. Then carry on.

## Steps

1. **Name the project.** Pass `project`, a short name such as the repository's, on every call, so runs, personas, logins and scenarios stay together. Call `subjourney_overview` to see what each project already has.

2. **Let Subjourney reach the app.** The browsers are in the cloud.
   - If the app is deployed (a preview deploy or staging), pass that address as `url`.
   - If it runs on this computer, call `connect_local_app` with the `project` and the `ports` it answers on (its own, and its API's only if the browser calls that port directly: an API behind the dev server's proxy needs no port of its own). Don't run the `command` it returns yourself: give it to the user in a code block and ask them to run it in a terminal of their own and leave it open (it needs Node 22 or later). Tell them it lets Subjourney's browsers reach the app on those ports without putting it on a public address: only this project's runs can reach it, while it runs. When they say it's connected, pass `url: http://localhost:PORT`.
   - The connector passes ordinary requests. It doesn't carry WebSockets or server-sent events, so features that need them won't update live (a dev server's hot reload just stops).
   - When you're done, tell the user they can stop the connector (Ctrl+C in its terminal). If a run says the app couldn't be reached through the tunnel, the connector stopped or the app did: ask the user to start it again, then rerun.

3. **Save logins, if the app has sign-in.** Call `save_login` once for each role that signs in (`Admin`, `Facilitator`), with a test account: from the repository's seed or fixture files if it has them, otherwise ask the user. Never put a password in a goal or an `about`.

4. **Choose one persona or a session.**
   - **One persona, one goal** (`simulate`): a single person's task, such as signing up or finding the price. Give `persona` a name already in the project, or a new name, its `role` (the actor they are in the app, such as "Employee" or "Team player") and `about`: who they are and how they come to the app, in a sentence or two ("a café owner, busy, not technical, checking whether it handles staff rotas"). Write the `goal` as their own aim ("Find out what the Pro plan costs for a team of five", not "click Pricing"). If they sign in, pass `login` with the saved login's name.
   - **A session** (`simulate_session`): a workflow several people share, such as an admin who sets something up, a host who runs it and others who take part. List `personas` (names, or new names with `role` and `about`) and write one `brief` that says what happens and who does what. Subjourney gives each their part and the saved login that fits it, and saves it as a scenario. To run the same thing again after a fix, pass the scenario's name as `scenario` instead, so the sessions compare. Before running it again, if the repo has a way to put its data back (a reset or seed script), offer to run it: what an earlier run left behind, such as a second event with the same name, confuses people and ends up reported as the app's fault.
   - Say what each person is after, never how to do it in the app: no pages, menus, button labels or routes (not "find it under My sessions", not "go to /join"), even when you know them from the code. Finding their own way is what's being tested, and directions hide exactly the problems real people would hit. What they'd know in life is fine: who runs the event, the name of the team.
   - Choose people the change is for. Don't make everyone an expert. If the result lists `missing` roles, nobody taking part could play them: say so rather than giving their part to someone else.

5. **Run it and wait.** Pass `wait_seconds: 40`. A run takes a few minutes and a session 5 to 15, so it will usually still be going. Before you call `get_result`, tell the user its `watch` link in a line of its own: it shows everyone's browser as it happens, with no sign-in, and how it went once it's over. If you can open pages in a browser panel beside the conversation (such as the Claude app's built-in browser), open it there too. Then call `get_result` with its id, again with `wait_seconds: 40`, until it's done.

6. **Report back.**
   - For a session, lead with whether it got there and, if not, where it broke down. Otherwise lead with whether they got there, in their words from `outcome`.
   - Then the `issues`, most severe first, each with what happened.
   - Keep a persona's own fumbles apart from the app's faults.
   - Point to the `watch` link once more, for the scores, issues and report, and the `replay` link to watch it back.

7. **At the guest limit, stop and send the user to sign in.** When the user is out of runs without an account, the result says so and includes a sign-in link. Tell them they've reached the limit for runs without an account and give them the link to sign in in their browser; their runs so far come with them. Don't start another run until they've signed in.

To stop a run still going, call `stop` with its id.
