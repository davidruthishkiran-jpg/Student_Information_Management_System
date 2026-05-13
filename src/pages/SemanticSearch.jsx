import { useState, useRef, useCallback } from 'react';
import { useStudentStore } from '../store/studentStore';
import { Card, Avatar, Badge, ProgressBar, EmptyState } from '../components/ui/index.jsx';
import { gpaColor, attColor, statusBadge } from '../utils/index.js';
import { Search, Sparkles, Loader2, Zap, ChevronRight } from 'lucide-react';
import { useKeyPress } from '../hooks/index.js';

const SUGGESTED_QUERIES = [
  "Students weak in mathematics",
  "Top performing students in semester",
  "Students with low attendance",
  "Students on academic probation",
  "Computer Science students",
  "Final year students",
];

export default function SemanticSearch() {
  const { students, semanticResults, semanticQuery, isSearching, runSemanticSearch, clearSemanticSearch, getStudentAttendance, getStudentMarks } = useStudentStore();
  const [query, setQuery] = useState('');
  const [aiResponse, setAiResponse] = useState('');
  const [isAiLoading, setIsAiLoading] = useState(false);
  const inputRef = useRef(null);

  useKeyPress('/', () => { inputRef.current?.focus(); });

  const handleSearch = useCallback(async (q) => {
    const searchQ = q || query;
    if (!searchQ.trim()) return;
    setQuery(searchQ);

    // Run local vector search
    await runSemanticSearch(searchQ);

    // Run AI insight via Claude API
    setIsAiLoading(true);
    setAiResponse('');
    try {
      const results = students.filter(s => {
        const marks = useStudentStore.getState().getStudentMarks(s.id);
        const att = useStudentStore.getState().getStudentAttendance(s.id);
        return true;
      });

      const summaryData = students.map(s => {
        const att = useStudentStore.getState().getStudentAttendance(s.id);
        return `${s.name} (${s.id}): GPA=${s.gpa}, Dept=${s.dept}, Sem=${s.semester}, Attendance=${att?.percentage}%, Status=${s.status}`;
      }).join('\n');

      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          system: `You are an academic advisor AI for a student information management system. Analyze student data and answer queries with specific insights. Be concise, data-driven, and actionable. Format: 2-3 sentences of insight, then bullet points if needed.`,
          messages: [{
            role: "user",
            content: `Student data:\n${summaryData}\n\nQuery: "${searchQ}"\n\nProvide actionable insights based on this query.`
          }]
        })
      });
      const data = await response.json();
      const text = data.content?.map(c => c.text || '').join('') || 'Analysis complete.';
      setAiResponse(text);
    } catch (err) {
      setAiResponse('AI analysis unavailable. Local vector search results shown below.');
    } finally {
      setIsAiLoading(false);
    }
  }, [query, students, runSemanticSearch]);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') handleSearch();
  };

  return (
    <div className="page">
      <div className="page__header">
        <div>
          <h1 className="page__title">
            <Zap size={20} style={{ color: '#a78bfa', verticalAlign: 'middle', marginRight: 8 }} />
            AI Semantic Search
          </h1>
          <p className="page__sub">Natural language queries powered by vector embeddings + Claude AI</p>
        </div>
      </div>

      {/* Search bar */}
      <Card className="search-hero">
        <div className="search-hero__bar">
          <Search size={18} className="search-hero__icon" />
          <input
            ref={inputRef}
            type="search"
            placeholder="Ask anything… e.g. 'students struggling with math'"
            value={query}
            onChange={e => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            className="search-hero__input"
            aria-label="Semantic search input"
          />
          <button
            className="btn btn--primary search-hero__btn"
            onClick={() => handleSearch()}
            disabled={isSearching || !query.trim()}
          >
            {isSearching ? <Loader2 size={15} className="spin" /> : <Sparkles size={15} />}
            Search
          </button>
        </div>

        {/* Suggested queries */}
        <div className="suggested-queries">
          <span className="suggested-label">Try:</span>
          {SUGGESTED_QUERIES.map(q => (
            <button key={q} className="suggested-chip" onClick={() => handleSearch(q)}>
              {q} <ChevronRight size={11} />
            </button>
          ))}
        </div>
      </Card>

      {/* AI Response */}
      {(isAiLoading || aiResponse) && (
        <Card className="ai-response-card">
          <div className="ai-response-header">
            <Sparkles size={15} style={{ color: '#a78bfa' }} />
            <span>AI Insight</span>
            {isAiLoading && <Loader2 size={13} className="spin" style={{ color: '#a78bfa' }} />}
          </div>
          {isAiLoading ? (
            <div className="ai-loading">
              <div className="ai-loading__dot" />
              <div className="ai-loading__dot" />
              <div className="ai-loading__dot" />
            </div>
          ) : (
            <div className="ai-response-text">
              {aiResponse.split('\n').map((line, i) => (
                <p key={i} style={{ margin: '4px 0' }}>{line}</p>
              ))}
            </div>
          )}
        </Card>
      )}

      {/* Vector search results */}
      {semanticQuery && !isSearching && (
        <div>
          <div className="results-header">
            <h3>Vector Search Results</h3>
            <span className="results-count">{semanticResults.length} matches for "{semanticQuery}"</span>
            <button className="btn btn--ghost btn--sm" onClick={clearSemanticSearch}>Clear</button>
          </div>

          {semanticResults.length === 0 ? (
            <EmptyState icon={Search} title="No matches found" subtitle="Try a different query or use the suggested searches above" />
          ) : (
            <div className="search-results-grid">
              {semanticResults.map(({ student, score, matchedTags }) => {
                if (!student) return null;
                const att = getStudentAttendance(student.id);
                const marks = getStudentMarks(student.id);
                const avgScore = marks.length ? Math.round(marks.reduce((s, m) => s + m.total, 0) / marks.length) : 0;
                const sb = statusBadge(student.status);

                return (
                  <Card key={student.id} className="result-card" hover>
                    <div className="result-card__score-bar" style={{ width: `${score * 100}%` }} />
                    <div className="result-card__header">
                      <Avatar initials={student.avatar} size={44} />
                      <div className="result-card__info">
                        <span className="result-card__name">{student.name}</span>
                        <span className="result-card__sub">{student.dept} · Sem {student.semester}</span>
                      </div>
                      <div className="result-card__relevance">
                        <span className="relevance-score">{Math.round(score * 100)}%</span>
                        <span className="relevance-label">match</span>
                      </div>
                    </div>

                    <div className="result-card__metrics">
                      <div className="result-metric">
                        <span className="result-metric__label">GPA</span>
                        <span className="result-metric__val" style={{ color: gpaColor(student.gpa) }}>{student.gpa}</span>
                      </div>
                      <div className="result-metric">
                        <span className="result-metric__label">Avg Score</span>
                        <span className="result-metric__val">{avgScore}%</span>
                      </div>
                      <div className="result-metric">
                        <span className="result-metric__label">Attendance</span>
                        <span className="result-metric__val" style={{ color: attColor(att?.percentage || 0) }}>{att?.percentage}%</span>
                      </div>
                    </div>

                    <div className="result-card__tags">
                      {matchedTags.slice(0, 4).map(tag => (
                        <span key={tag} className="result-tag">{tag.replace(/_/g, ' ')}</span>
                      ))}
                    </div>

                    <Badge color={sb.color} bg={sb.bg}>{sb.label}</Badge>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Initial state */}
      {!semanticQuery && (
        <div className="search-empty">
          <div className="search-empty__graphic">
            <Zap size={48} style={{ color: '#a78bfa', opacity: 0.4 }} />
          </div>
          <p className="search-empty__text">Ask a natural language question about students. The system uses semantic vector embeddings to find relevant matches.</p>
          <div className="tech-badges">
            <span className="tech-badge">MongoDB Atlas Vector Search</span>
            <span className="tech-badge">Claude AI Insights</span>
            <span className="tech-badge">Semantic Embeddings</span>
          </div>
        </div>
      )}
    </div>
  );
}
