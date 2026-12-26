# busy-clawd for the CLI

A small Clawd who sits above the Claude Code prompt and acts out what Claude is doing: typing, reading, running commands, browsing, and bossing around a mini Clawd for each subagent.

A fork of [samyin999/busy-clawd](https://github.com/samyin999/busy-clawd), which made him for the desktop app. All the animations and outfits are theirs; this fork adds the terminal drawing. He still works in the desktop app too.

> Fan-made. Not made, endorsed or supported by Anthropic. Clawd and the Claude logo belong to Anthropic.

## Install

The same on Windows, macOS and Linux:

```
claude plugin marketplace add zeroject/busy-clawd-cli
claude plugin install busy-clawd@busy-clawd-cli
```

Then restart Claude Code. If you already have the original busy-clawd, remove it first: `claude plugin uninstall busy-clawd`.

**Update:** `claude plugin marketplace update busy-clawd-cli` then `claude plugin update busy-clawd@busy-clawd-cli`

**Remove:** `claude plugin uninstall busy-clawd@busy-clawd-cli`

## Use

| Command | What it does |
|---|---|
| `/clawd` | opens the wardrobe |
| `/clawd off` | hides him |
| `/clawd on` | brings him back |

He uses no tokens: he makes no model calls and no network requests.

## Requirements

- A recent Claude Code with mod support. Tested with 2.1.358 on Windows 11; macOS and Linux are untested.
- A terminal with truecolor and Unicode block characters. If his colours look wrong, your terminal probably lacks truecolor.
- At least 48 columns wide and 12 free rows above the prompt. About 143 columns fits all five minis.

Clicking him only works in the desktop app, and the terminal wardrobe is a text list.

## Working on him

```
claude --plugin-dir .
claude plugin validate .
claude plugin test .
```

`hooks/terminal.tsx` runs him in the terminal and `hooks/raster.ts` turns his pixels into character cells. The rest is the original.

## Licence

The code is [MIT](LICENSE), copyright samyin999. That doesn't cover the Clawd character or the Claude logo, which are Anthropic's.
