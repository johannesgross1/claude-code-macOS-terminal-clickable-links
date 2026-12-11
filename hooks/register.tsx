import type { Register } from 'claude-code'

// A markdown link to a web address, e.g. [Docs](https://example.com/docs)
const WEB_LINK = /\]\((https?:\/\/[^)\s]+)\)/

// Short, stable key per message, required by Markdown's onLinkPress
const hash = (s: string): string => {
  let h = 0
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0
  return (h >>> 0).toString(36)
}

export const register: Register = on => {
  on('ui.render', { component: 'AssistantMessage' }, ($, e, next) => {
    const text = e.props.text
    if (e.surface !== 'terminal' || !WEB_LINK.test(text)) return next(e)

    const { Markdown } = $.ui.resolve(e)
    return (
      <Markdown
        key={`links-${hash(text)}`}
        text={text}
        onLinkPress={link => {
          // Only web links are opened; everything else is ignored
          if (!/^https?:\/\//.test(link.href)) return
          return $.process.run(['open', link.href])
        }}
      />
    )
  })
}
