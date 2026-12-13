# Clickable links in Claude Code on macOS Terminal.app

**Fix for Claude Code showing markdown links as `text (https://…)` in Apple Terminal, and links that are not clickable.**

A tiny Claude Code mod (plugin) for people who run Claude Code in the built-in macOS Terminal (Terminal.app). After installing it:

- links in Claude's replies show only their text, e.g. `Docs` instead of `Docs (https://example.com/docs)`
- a plain click on the link text opens the URL in your default browser
- links to local files and folders work too: `[Video](file:///Users/me/video.mp4)` opens in its default app, a folder opens in Finder
- no new terminal app needed: no iTerm2, Ghostty, WezTerm or Kitty, no dependencies

## The problem

Claude Code writes links as markdown: `[Docs](https://example.com/docs)`. Terminals that support **OSC 8 hyperlinks** (iTerm2, Ghostty, WezTerm, Kitty, VS Code) show just the underlined text. **macOS Terminal.app does not support OSC 8**, and there is no hidden `defaults write com.apple.Terminal` setting for it. So Claude Code falls back to printing the full URL in parentheses after every link text. In long answers with many links (tickets, docs, pull requests) this gets unreadable.

If you forced OSC 8 on (`FORCE_HYPERLINK=1`) without this mod, Terminal.app would silently drop the escape sequence: the text shows, but the link is not clickable.

## How it works

In Claude Code's **fullscreen renderer**, Claude Code receives mouse clicks itself instead of the terminal. This mod uses that:

1. `FORCE_HYPERLINK=1` makes Claude Code draw links as OSC 8 spans. Terminal.app hides the URL, so only the link text is visible.
2. The mod re-draws assistant messages that contain web or `file://` links with Claude Code's own markdown renderer and answers clicks on links (`onLinkPress`). A click runs macOS `open <url>`, which opens your default browser. For a `file:///` link it opens the file or folder.

Only `http://`, `https://` and `file:///` links are answered. Videos, audio, images, PDFs, HTML, text and office files open in their default app, plain folders open in Finder. Everything else (scripts, apps, files without an extension) is only shown in Finder, so a click never runs a program. A missing file shows a short notice. Nothing else is changed: the stored messages, `/copy` and what the model reads stay exactly as written.

## Requirements

- macOS with Terminal.app (tested with Terminal 470 on macOS 26)
- Claude Code with mods (built and tested on 2.1.345)
- The fullscreen renderer: `/tui fullscreen`

## Install

At the prompt of a Claude Code terminal session:

```
/plugin install macos-terminal-clickable-links --marketplace johannesgross1/claude-code-macOS-terminal-clickable-links
```

Answer `y` to add the marketplace, then pick a scope (user scope = every session).

From a shell:

```
claude plugin install macos-terminal-clickable-links --marketplace johannesgross1/claude-code-macOS-terminal-clickable-links
```

## Setup

1. Switch to the fullscreen renderer if you are not using it yet:

   ```
   /tui fullscreen
   ```

2. Add `FORCE_HYPERLINK` to the `env` block of `~/.claude/settings.json`, so the URL in parentheses disappears:

   ```json
   {
     "env": {
       "FORCE_HYPERLINK": "1"
     }
   }
   ```

3. Restart Claude Code (`/exit`, then `claude --continue`).

Without step 2 the links are still clickable with a plain click, but the URL in parentheses stays visible.

## Undo

- Remove the plugin: `/plugin uninstall macos-terminal-clickable-links`
- Remove `FORCE_HYPERLINK` from `~/.claude/settings.json`
- Back to the classic renderer: `/tui default`

## FAQ

**How do I get Claude to write file links?**
Ask for it, or add a line to your `CLAUDE.md`: write files and folders as markdown links with the full `file:///` path, spaces as `%20`, folders with a trailing `/`.

**Can I make links clickable in macOS Terminal.app without installing iTerm2 or Ghostty?**
Yes, inside Claude Code: with this mod and the fullscreen renderer. Outside Claude Code, Terminal.app still has no OSC 8 support.

**Why does Claude Code show the URL in parentheses after every link?**
Because it detects that Terminal.app cannot render OSC 8 hyperlinks and falls back to `text (URL)`.

**Does Cmd+click work?**
A plain click is enough. In fullscreen mode Terminal.app keeps Cmd+click for itself.

**Is it safe?**
The mod is about 60 lines of TypeScript in [`hooks/register.tsx`](hooks/register.tsx). It only opens `http(s)` links, documents, media and folders you click, via macOS `open`, with no shell. Scripts and apps are never started, only shown in Finder. Mods run with the same access as Claude Code, so read the code before installing any mod.

## Keywords

Claude Code Terminal.app links not clickable, Claude Code Apple Terminal hyperlinks, Claude Code markdown links show URL in parentheses, OSC 8 macOS Terminal, clickable links Claude Code macOS, Claude Code mod, Claude Code plugin, FORCE_HYPERLINK Claude Code.

## License

MIT
