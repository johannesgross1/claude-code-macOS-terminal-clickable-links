import { expect, test } from 'claude-code/testing'

const FOLDERS = ['/v/', '/v/Tool.app/']
const FILES = ['/v/Video 1.mp4', '/v/run.command', '/bin/ls']

const CASES: [string, string, string[] | undefined][] = [
  ['video', 'file:///v/Video%201.mp4', ['open', '/v/Video 1.mp4']],
  ['folder', 'file:///v/', ['open', '/v/']],
  ['web', 'https://example.com/a', ['open', 'https://example.com/a']],
  ['script only shown', 'file:///v/run.command', ['open', '-R', '/v/run.command']],
  ['program only shown', 'file:///bin/ls', ['open', '-R', '/bin/ls']],
  ['app only shown', 'file:///v/Tool.app/', ['open', '-R', '/v/Tool.app/']],
  ['missing file', 'file:///v/gone.mp4', undefined],
]

for (const [name, href, expected] of CASES) {
  test(name, async ($, on) => {
    const opened: string[][] = []
    on('process.run', (_, e) => {
      const argv = [...e.argv]
      let ok = true
      if (argv[0] === 'test') {
        const p = argv[2]!
        ok = argv[1] === '-d' ? FOLDERS.includes(p) : argv[1] === '-f' ? FILES.includes(p) : [...FOLDERS, ...FILES].includes(p)
      } else opened.push(argv)
      return { value: { exitCode: ok ? 0 : 1, stdout: '', stderr: '', isStdoutTruncated: false, isStderrTruncated: false } }
    })
    on('ui.toast', () => ({ value: undefined }))
    const text = `[x](${href}) and some text`
    const ui = await $.ui.mount({ plugin: 'macos-terminal-clickable-links', component: 'AssistantMessage', requestId: 'm1', surface: 'terminal', props: { text } } as any)
    const md = await ui.find({ type: 'Markdown' })
    await ui.press({ key: (md as any).key ?? (md as any).props.key, link: { href } })
    expect(JSON.stringify(opened)).toBe(JSON.stringify(expected ? [expected] : []))
    await ui.unmount()
  })
}
