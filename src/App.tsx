import { useEffect, useRef, useState } from 'react'
import ManualGuide from './manual/ManualGuide'
import { hybridSearch, keywordSearch, notes, sampleVersion } from './search'
import { useSearch } from './useSearch'
import { historyTransaction, withRecent } from './history'

const guide = 'https://rivian.com/support/article/r2-owners-guide'
const examples = ['How do I change the theme?', 'Where can I check a citation?', 'Can I search without the model?']
const appearanceKey = 'r2-companion.appearance.v1'
type Appearance = 'system' | 'light' | 'dark'

function initialAppearance(): Appearance {
  try {
    const stored = localStorage.getItem(appearanceKey)
    if (stored === 'dark' || stored === 'light') return stored
  } catch { /* System appearance also works when storage is unavailable. */ }
  return 'system'
}

function App() {
  const [showGuide, setShowGuide] = useState(() => location.hash === '#owners-guide')
  useEffect(() => {
    const navigate = () => setShowGuide(location.hash === '#owners-guide')
    window.addEventListener('hashchange', navigate)
    return () => window.removeEventListener('hashchange', navigate)
  }, [])
  useEffect(() => {
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView()
  }, [showGuide])

  const { model, result, ranking, search, enable } = useSearch(keywordSearch, hybridSearch, undefined, !showGuide)
  const [input, setInput] = useState('')
  const [history, setHistory] = useState<string[]>([])
  const [historyStatus, setHistoryStatus] = useState<'saved' | 'saving' | 'session'>('saved')
  const [appearance, setAppearance] = useState<Appearance>(initialAppearance)
  const edit = useRef(0)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    let live = true
    const revision = edit.current
    historyTransaction().then(saved => {
      if (live && edit.current === revision) setHistory(saved)
    }).catch(() => { if (live && edit.current === revision) setHistoryStatus('session') })
    return () => { live = false }
  }, [])

  useEffect(() => {
    document.documentElement.dataset.appearance = appearance
    try { localStorage.setItem(appearanceKey, appearance) } catch { /* Keep this session's choice. */ }
  }, [appearance])

  function changeHistory(change: (saved: string[]) => string[]) {
    const revision = ++edit.current
    setHistory(change)
    setHistoryStatus('saving')
    historyTransaction(change).then(saved => {
      if (edit.current !== revision) return
      setHistory(saved)
      setHistoryStatus('saved')
    }).catch(() => {
      if (edit.current === revision) setHistoryStatus('session')
    })
  }

  function ask(text: string) {
    const query = text.trim()
    if (!query) {
      inputRef.current?.focus()
      return
    }
    setInput(query)
    search(query)
    changeHistory(saved => withRecent(saved, query))
  }

  const modelTitle = {
    idle: 'Keyword search active',
    loading: 'Loading semantic model',
    ready: 'Hybrid search ready',
    error: 'Keyword search active',
  }[model]
  const modelDetail = {
    idle: 'Find related passages using different wording. First use downloads a 23 MB model from Hugging Face and additional runtime files.',
    loading: 'Preparing the model on this device. You can search by keyword while it loads.',
    ready: 'Questions and library passages are compared on this device using both meaning and keywords.',
    error: 'Semantic search is unavailable. Check your connection and try again, or continue searching by keyword.',
  }[model]

  return <>
    <a className="skip" href={showGuide ? "#owners-guide" : "#ask"}>Skip to content</a>
    <header className="mast">
      <div className="shell mast-inner">
        <a className="wordmark" href="#ask"><span className="r2">R2</span> Companion</a>
        <nav aria-label="Main navigation">
          <a href="#library">Sample library</a>
          <a href="#owners-guide" aria-current={showGuide ? "page" : undefined}>Owner’s Guide</a>
        </nav>
      </div>
    </header>

    <main className="shell">
      {showGuide ? <ManualGuide /> : <>
      <section id="ask" aria-labelledby="ask-title" className="hero">
        <div className="terrain" aria-hidden="true" />
        <div className="hero-content">
          <p className="eyebrow hero-label">Sample library search</p>
          <h1 id="ask-title">Ask R2<span aria-hidden="true">.</span></h1>
          <p className="intro">Search original notes about using this companion. For vehicle topics, <a className="guide-intro-link" href="#owners-guide">search your Owner’s Guide</a>.</p>
          <form role="search" onSubmit={event => { event.preventDefault(); ask(input) }}>
            <label className="sr-only" htmlFor="question">Question</label>
            <span className="lens" aria-hidden="true" />
            <input ref={inputRef} type="search" id="question" value={input} onChange={event => setInput(event.target.value)}
              maxLength={500} placeholder="Ask about the companion…" autoComplete="off" required />
            <button type="submit" className="search-submit">Search <span aria-hidden="true">→</span></button>
          </form>
          <div className="examples" aria-label="Example questions">
            {examples.map(query => <button type="button" key={query} onClick={() => ask(query)}>{query}</button>)}
          </div>
        </div>
      </section>

      <div className="workspace">
        <div className="primary">
          {result && <section aria-label="Search results" className="panel results" aria-live="polite">
            <div className="result-head"><h2>Search results</h2><span className="mode">{result.mode}</span></div>
            <p className="for-query">For “{result.query}”</p>
            {ranking && <p className="secondary">Comparing passages with the model…</p>}
            {result.notes.length ? <ol className="result-list">
              {result.notes.map(note => <li key={note.id}>
                <h3>{note.title}</h3><p>{note.body}</p>
                <a className="text-link" href={'#note-' + note.id} aria-label={`Read source: ${note.title}, sample edition ${note.version}`}>Read source · Sample v{note.version} <span aria-hidden="true">↓</span></a>
              </li>)}
            </ol> : <p className="empty">The sample library has insufficient evidence to answer this question. <a href={guide}>Open Rivian’s Owner’s Guide</a> for vehicle information.</p>}
          </section>}
          <section id="library" aria-labelledby="library-title">
            <div className="library-head"><div>
              <p className="eyebrow">Sample edition {sampleVersion}</p>
              <h2 id="library-title">Sample library</h2>
            </div><span className="count">{notes.length} notes</span></div>
            <div className="catalog">
              {notes.map(note => <article id={'note-' + note.id} key={note.id} tabIndex={-1} className="note">
                <p className="eyebrow">{note.section}</p>
                <h3>{note.title}</h3><p>{note.body}</p>
              </article>)}
            </div>
          </section>
        </div>
        <aside aria-label="Search settings" className="sidebar">
          <section className="panel settings">
            <p className="eyebrow">On this device</p>
            <h2>Search settings</h2>
            <div className="model-block">
              <div role="status"><h3><i aria-hidden="true" className={'indicator ' + model} />{modelTitle}</h3>
                <p>{modelDetail}</p></div>
              {(model === 'idle' || model === 'error') && <button className="outline" onClick={enable}>
                {model === 'error' ? 'Retry semantic search' : 'Enable semantic search'}</button>}
            </div>
            <label className="selector"><span>Appearance</span>
              <select value={appearance} onChange={event => setAppearance(event.target.value as Appearance)}>
                <option value="system">System</option><option value="light">Light</option><option value="dark">Dark</option>
              </select>
            </label>
          </section>
          {(history.length > 0 || historyStatus === 'saving') && <section className="panel history">
            <h2>Recent questions</h2>
            <p role="status" className="secondary">{{
              saved: 'Saved in this browser.',
              saving: 'Updating history…',
              session: 'Available for this session.',
            }[historyStatus]}</p>
            <ul>{history.map(text => <li key={text}><button onClick={() => ask(text)}>{text}</button></li>)}</ul>
            <button className="text-link" onClick={() => changeHistory(() => [])}>Clear history</button>
          </section>}
        </aside>
      </div>
      </>}
    </main>
    <footer className="shell"><strong>R2 Companion</strong><span>Unofficial community project. Independent of Rivian.</span></footer>
  </>
}

export default App
