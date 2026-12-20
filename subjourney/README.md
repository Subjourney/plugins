# Subjourney for Claude Code

Subjourney sends personas into the app you're building, in real browsers in the cloud. Each one works towards a goal as that kind of person would, and Subjourney reports where they got stuck, what the app did wrong, and a replay of what they saw. Several personas can take part in one session, each with their own login, as an admin, a host and the people taking part would. Your coding agent can then fix what they found and run them again to check.

Install it in Claude Code:

```
/plugin install subjourney --marketplace Subjourney/plugins
```

Your first runs need no account. You connect once: in the Claude app, open Subjourney on the Plugins page and press **Connect** beside its connector; in the terminal, run `/mcp`, choose **subjourney** and authenticate. Then press **Continue** on the Subjourney page that opens in your browser. When you reach the limit of what Subjourney gives anonymous users, the agent gives you a link to sign in, and your runs so far come with you.

## What it includes

- **Skills.** `try-it-with-personas` tells the agent when and how to run personas and read back what they found. `fix-what-personas-found` works through the issues they reported, then runs them again.
- **An MCP server**, at `https://cloud.subjourney.com/mcp`, run by Subjourney. Its tools look up your projects, save test logins, start runs and sessions, and read their results and issues.

## What it runs, sends and fetches

- **Connecting.** The MCP server uses OAuth. Claude Code registers with Subjourney and opens a Subjourney page in your browser; pressing Continue gives Claude Code a token for a new, anonymous install. That's how Subjourney knows your runs belong together before you have an account. Your browser keeps a cookie on that page, so connecting again comes back to the same install. Nothing about you or your computer is sent.
- **An app on localhost.** The personas' browsers are in the cloud, so they can't open `localhost` on their own. When the agent runs them on an app on your computer, the run waits, and its watch page asks you to connect the app through the Subjourney desktop app. Nothing is connected unless you do, only the ports you allow are reachable, and your app is never given a public address.
- **What goes to Subjourney.** Your app's address; what the personas see and do in it (pages, screenshots, video of their screens); the goals, briefs and personas the agent writes; and test logins you choose to save, which are stored encrypted and never shown again. Subjourney runs the personas' browsers with a cloud browser provider and their thinking with AI models, on its own accounts.
- **What runs on your computer.** Nothing. The plugin contains no code: only these skills, the MCP server's address and this README.

## Privacy and support

- Privacy policy: https://www.subjourney.com/privacy
- Terms: https://www.subjourney.com/terms
- Docs: https://www.subjourney.com/docs/coding-agents
- Support: team@subjourney.com, or https://www.subjourney.com/contact

## License

MIT
