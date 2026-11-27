import { useState, type FormEvent } from 'react'
import { Activity, Clock3, GitCommitHorizontal, LockKeyhole, Sparkles, Terminal, Trash2, Zap } from 'lucide-react'
import { classifyCommit, MAX_MESSAGE_LENGTH, moods, type Category } from './analyzer'

const HISTORY_KEY = 'commitmood.history'
const HISTORY_LIMIT = 6

type Analysis = { message: string; category: Category; verdict: string }

const examples = [
  { label: 'Bug fix', emoji: '🦸', message: 'fix: resolve production crash' },
  { label: 'Feature', emoji: '🚀', message: 'feat: add dark mode' },
  { label: 'WIP', emoji: '🫠', message: 'wip: maybe working' },
  { label: 'Refactor', emoji: '🧹', message: 'refactor: clean up code' },
  { label: 'Mystery', emoji: '🕵️', message: 'update: minor changes' },
]

const sample: Analysis = {
  message: examples[1].message,
  category: 'feature',
  verdict: 'The darkness grows stronger.',
}

const pixelFace = [
  '...#####...',
  '..#######..',
  '.#########.',
  '###########',
  '##..###..##',
  '##..###..##',
  '###########',
  '###.###.###',
  '.###...###.',
  '..#######..',
  '...#####...',
].join('')

function loadHistory(): Analysis[] {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(HISTORY_KEY) ?? '[]')
    if (!Array.isArray(stored)) return []

    return stored.filter((entry): entry is Analysis => {
      if (!entry || typeof entry !== 'object' || typeof entry.verdict !== 'string') return false
      const category = classifyCommit(entry.message)
      return category !== null && entry.category === category
    }).slice(0, HISTORY_LIMIT)
  } catch {
    return []
  }
}

function App() {
  const [message, setMessage] = useState('')
  const [history, setHistory] = useState(loadHistory)
  const [active, setActive] = useState<Analysis | null>(null)
  const [error, setError] = useState('')

  const result = active ?? sample
  const mood = moods[result.category]

  function saveHistory(entries: Analysis[]) {
    setHistory(entries)
    try {
      if (entries.length) localStorage.setItem(HISTORY_KEY, JSON.stringify(entries))
      else localStorage.removeItem(HISTORY_KEY)
    } catch {
      // History still works in this tab when browser storage is unavailable.
    }
  }

  function analyze(input: string) {
    const category = classifyCommit(input)
    if (!category) {
      setError('Enter a commit message with at least a letter, number, or emoji.')
      return
    }

    const trimmed = input.trim()
    const verdicts: string[] = [...moods[category].verdicts]
    if (category === 'feature' && /\bdark mode\b/i.test(trimmed)) {
      verdicts.unshift(sample.verdict)
    }

    const previous = history.find((entry) => entry.message === trimmed)
    const choices = verdicts.filter((verdict) => verdict !== previous?.verdict)
    const verdict = choices[Math.floor(Math.random() * choices.length)]
    const entry = { message: trimmed, category, verdict }
    setActive(entry)
    setError('')
    setMessage(input)
    saveHistory([entry, ...history.filter((item) => item.message !== trimmed)].slice(0, HISTORY_LIMIT))
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    analyze(message)
  }

  return (
    <div className="site">
      <header className="topbar">
        <div className="shell flex items-center justify-between gap-4">
          <a href="./" className="brand inline-flex items-center gap-3" aria-label="CommitMood home">
            <span className="brand-icon"><GitCommitHorizontal size={23} strokeWidth={2.4} /></span>
            <span>Commit<span>Mood</span></span>
          </a>
          <span className="local-badge"><LockKeyhole size={13} /> Runs locally</span>
        </div>
      </header>

      <main className="shell">
        <section className="hero" aria-labelledby="page-title">
          <div className="hero-copy">
            <p className="eyebrow"><span className="prompt-mark" aria-hidden="true">›_</span> GIT COMMIT ANALYZER</p>
            <h1 id="page-title">Every commit<br />has a <em>mood.</em></h1>
            <p className="hero-description">Paste a Git commit message for a quick vibe check and a verdict with a little attitude.</p>
          </div>
          <div className="hero-art" aria-hidden="true">
            <div className="orbit orbit-outside" />
            <div className="orbit orbit-inside" />
            <span className="art-star star-one">✦</span>
            <span className="art-star star-two">✧</span>
            <span className="art-star star-three">+</span>
            <span className="art-star star-four">+</span>
            <div className="pixel-face">
              {[...pixelFace].map((pixel, index) => <i key={index} className={pixel === '#' ? 'lit' : undefined} />)}
            </div>
            <span className="art-caption">git mood --check</span>
          </div>
        </section>

        <div className="workspace grid items-stretch gap-5 lg:grid-cols-[1.15fr_1fr]">
          <section className="panel editor" aria-labelledby="editor-title">
            <div className="panel-heading">
              <span className="panel-icon"><Terminal size={19} /></span>
              <h2 id="editor-title">Your commit</h2>
            </div>
            <form onSubmit={submit}>
              <label className="input-label" htmlFor="commit-message">Commit message</label>
              <div className="input-wrap">
                <span className="input-prompt" aria-hidden="true">$</span>
                <textarea
                  id="commit-message"
                  value={message}
                  maxLength={MAX_MESSAGE_LENGTH}
                  placeholder="feat: finally add dark mode"
                  spellCheck={false}
                  aria-invalid={Boolean(error)}
                  aria-describedby={error ? 'input-error' : undefined}
                  onChange={(event) => {
                    setMessage(event.target.value)
                    setError('')
                  }}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' && (event.ctrlKey || event.metaKey) && !event.nativeEvent.isComposing) {
                      event.preventDefault()
                      event.currentTarget.form?.requestSubmit()
                    }
                  }}
                />
                <span className="counter">{message.length} / {MAX_MESSAGE_LENGTH}</span>
              </div>
              {error && <p className="input-error" id="input-error" role="alert">{error}</p>}
              <button className="analyze-button flex w-full items-center justify-center gap-2" type="submit">
                <Zap size={17} fill="currentColor" /> Analyze commit
                <kbd className="shortcut" aria-label="Control or Command plus Enter">↵</kbd>
              </button>
            </form>
            <div className="examples">
              <span className="input-label">Quick examples</span>
              <div className="flex flex-wrap gap-2">
                {examples.map((example) => (
                  <button className="example" key={example.label} type="button" title={example.message} onClick={() => analyze(example.message)}>
                    <span aria-hidden="true">{example.emoji}</span> {example.label}
                  </button>
                ))}
              </div>
            </div>
          </section>

          <section className="panel result" aria-labelledby="result-title">
            <div className="panel-heading">
              <span className="panel-icon result-icon"><Sparkles size={18} /></span>
              <h2 id="result-title">The vibe check</h2>
              {!active && <span className="sample-badge">Sample result</span>}
            </div>
            <div aria-live="polite" aria-atomic="true">
              <div className="result-content" key={result.message + result.verdict} data-category={result.category}>
                <div className="mood-heading">
                  <div className="mood-icon" aria-hidden="true">{mood.emoji}</div>
                  <div>
                    <p className="category">{mood.label}</p>
                    <h3>{mood.mood}</h3>
                  </div>
                </div>
                <blockquote>“{result.verdict}”</blockquote>
                <p className="explanation">{mood.explanation}</p>
                <div className="meter">
                  <div className="flex items-center justify-between gap-3">
                    <span className="meter-label"><Activity size={15} /> Vibe score</span>
                    <span className="meter-value">{mood.score}<span> / 100</span></span>
                  </div>
                  <div className="meter-track" role="meter" aria-label="Vibe score" aria-valuemin={0} aria-valuemax={100} aria-valuenow={mood.score}>
                    <div className="meter-fill" style={{ width: `${mood.score}%` }} />
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>

        <section className="panel history" aria-labelledby="history-title">
          <div className="panel-heading">
            <span className="panel-icon history-icon"><Clock3 size={18} /></span>
            <h2 id="history-title">Recent commits</h2>
            <button className="clear-button" type="button" disabled={!history.length} onClick={() => saveHistory([])}>
              <Trash2 size={15} /> Clear history
            </button>
          </div>
          {history.length ? (
            <ul className="history-list">
              {history.map((entry) => (
                <li key={entry.message}>
                  <button type="button" className="history-item" onClick={() => {
                    setActive(entry)
                    setMessage(entry.message)
                    setError('')
                  }}>
                    <span aria-hidden="true">{moods[entry.category].emoji}</span>
                    <span className="history-message">{entry.message}</span>
                    <span className="history-mood">{moods[entry.category].mood}</span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="empty-history">No commits yet. Your last six analyses will show up here.</p>
          )}
        </section>
      </main>
    </div>
  )
}

export default App
