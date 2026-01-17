import { useState } from 'react'

const BASE_URL = 'https://onderwijs.hetarchief.be'

type SimilarDocument = {
  id: string
  title: string
}

function App() {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SimilarDocument[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSearch = async () => {
    if (!query.trim()) return

    setLoading(true)
    setError(null)

    try {
      const response = await fetch('/api/find-similar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: query }),
      })

      if (!response.ok) {
        throw new Error(`Search failed: ${response.status}`)
      }

      const data = await response.json()
      setResults(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Search failed')
      setResults([])
    } finally {
      setLoading(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch()
    }
  }

  const openDocument = (id: string) => {
    window.open(`${BASE_URL}${id}`, '_blank')
  }

  return (
    <>
      <header className="header">
        <div className="header-content">
          <div className="logo">HET ARCHIEF</div>
          <div className="logo-sub">ONDERWIJS</div>
        </div>
      </header>

      <div className="container">
        <h1>Zoek in veelgestelde vragen</h1>

        <div className="search-box">
          <svg className="search-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8"></circle>
            <path d="m21 21-4.35-4.35"></path>
          </svg>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Wat zoek je? Typ hier je zoekterm of thema ..."
            disabled={loading}
          />
          {loading && <span className="loading-indicator">Zoeken...</span>}
        </div>

      {error && <div className="error">{error}</div>}

      {results.length > 0 && (
        <div className="results">
          <h2>Gerelateerde vragen ({results.length})</h2>
          <ul>
            {results.map((doc) => (
              <li key={doc.id}>
                <button className="result-link" onClick={() => openDocument(doc.id)}>
                  {doc.title}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
      </div>
    </>
  )
}

export default App
