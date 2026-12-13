import type { Register } from 'claude-code'

// A markdown link to a web address or a local file or folder,
// e.g. [Docs](https://example.com/docs) or [Video](file:///Users/me/a.mp4)
const LINK = /\]\(<?(?:https?:\/\/|file:\/\/\/)[^)]+\)/

// Opened in their default app. Anything else (scripts, apps, no extension)
// is only shown in Finder, so a click never runs a program.
const OPENS =
  /\.(?:mp4|mov|m4v|mkv|webm|mp3|m4a|wav|png|jpe?g|gif|webp|heic|svg|pdf|html?|txt|md|csv|json|srt|vtt|docx|xlsx|pptx|pages|numbers|key)$/i

// Short, stable key per message, required by Markdown's onLinkPress
const hash = (s: string): string => {
  let h = 0
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0
  return (h >>> 0).toString(36)
}

const toPath = (href: string): string | undefined => {
  try {
    return decodeURIComponent(href.slice('file://'.length).replace(/[?#].*$/, ''))
  } catch {
    return undefined
  }
}

export const register: Register = on => {
  on('ui.render', { component: 'AssistantMessage' }, ($, e, next) => {
    const text = e.props.text
    if (e.surface !== 'terminal' || !LINK.test(text)) return next(e)

    const openFile = async (href: string) => {
      const path = toPath(href)
      if (!path) return
      const is = async (flag: string) => (await $.process.run(['test', flag, path])).exitCode === 0
      if (!(await is('-e'))) return $.ui.toast(`File not found: ${path}`)
      const isPlainFolder = (await is('-d')) && !/\.[a-z]+\/*$/i.test(path)
      const argv = isPlainFolder || ((await is('-f')) && OPENS.test(path)) ? ['open', path] : ['open', '-R', path]
      return $.process.run(argv)
    }

    const { Markdown } = $.ui.resolve(e)
    return (
      <Markdown
        key={`links-${hash(text)}`}
        text={text}
        onLinkPress={link => {
          if (/^https?:\/\//.test(link.href)) return $.process.run(['open', link.href])
          if (link.href.startsWith('file:///')) return openFile(link.href)
        }}
      />
    )
  })
}
