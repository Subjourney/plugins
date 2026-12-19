# Subjourney for Claude Code

Subjourney sends personas into the app you're building, in real browsers in the cloud. Each one works towards a goal as that kind of person would, and Subjourney reports where they got stuck, what the app did wrong, and a replay of what they saw. Several personas can take part in one session, each with their own login, as an admin, a host and the people taking part would. Your coding agent can then fix what they found and run them again to check.

Your first runs need no account. When you reach the limit of what Subjourney gives anonymous users, the agent gives you a link to sign in, and your runs so far come with you.

## What it includes

- **Skills.** `try-it-with-personas` tells the agent when and how to run personas and read back what they found. `fix-what-personas-found` works through the issues they reported, then runs them again.
- **An MCP server**, at `https://cloud.subjourney.com/mcp`, run by Subjourney. Its tools look up your projects, save test logins, start runs and sessions, read their results and issues, and connect an app on your computer.

## What it runs, sends and fetches

- **An install id.** The first time the MCP server is used, `scripts/install-header.sh` makes a random id, keeps it in this plugin's data folder, and sends it to Subjourney in an `x-subjourney-install` header. That's how Subjourney knows your runs belong together before you have an account. It contains nothing about you or your computer.
- **A connector, only for an app on localhost.** The personas' browsers are in the cloud, so they can't open `localhost` on their own. When you ask for an app that runs on your computer, the agent runs `skills/try-it-with-personas/scripts/tunnel.mjs` (Node 22 or later, no dependencies) in the background. It opens a WebSocket to `cloud.subjourney.com` and passes requests from your project's runs to `localhost`, on the ports you allow, and nothing else. It sends your computer's time zone, so times in your app read as they do for you. Your app is never given a public address. It runs only while it's needed and the agent stops it when it's done.
- **What goes to Subjourney.** Your app's address; what the personas see and do in it (pages, screenshots, video of their screens); the goals, briefs and personas the agent writes; and test logins you choose to save, which are stored encrypted and never shown again. Subjourney runs the personas' browsers with a cloud browser provider and their thinking with AI models, on its own accounts.
- **Nothing is installed.** The plugin doesn't download or install packages, and runs no code other than the two scripts above.

## Privacy and support

- Privacy policy: https://www.subjourney.com/privacy
- Terms: https://www.subjourney.com/terms
- Docs: https://www.subjourney.com/docs/coding-agents
- Support: hello@subjourney.com

## License

MIT
