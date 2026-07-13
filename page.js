'use client';

import { useEffect, useMemo, useState } from 'react';

const sections = [
  ['top', 'Front Page'],
  ['spurs', 'Tottenham & Premier League'],
  ['nba', 'Kings & NBA'],
  ['mlb', 'Giants & MLB'],
  ['nfl', '49ers & NFL'],
  ['college', 'Kansas Jayhawks'],
  ['news', 'U.S. & World'],
  ['work', 'AI, Fraud & Fintech'],
  ['culture', 'Movies, Music & Pop Culture'],
  ['books', 'Books & Writing'],
  ['art', 'Art, Museums & Photography'],
  ['local', 'NYC · Seattle · SF · Lawrence']
];

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning.';
  if (h < 18) return 'Good afternoon.';
  return 'Good evening.';
}

export default function Home() {
  const [edition, setEdition] = useState(null);
  const [theme, setTheme] = useState('newspaper');
  const [read, setRead] = useState({});
  const [error, setError] = useState('');

  useEffect(() => {
    setTheme(localStorage.getItem('fold-theme') || 'newspaper');
    setRead(JSON.parse(localStorage.getItem('fold-read') || '{}'));
    fetch('/api/edition')
      .then(r => {
        if (!r.ok) throw new Error('Could not load today’s edition.');
        return r.json();
      })
      .then(setEdition)
      .catch(e => setError(e.message));
  }, []);

  useEffect(() => {
    document.body.dataset.theme = theme;
    localStorage.setItem('fold-theme', theme);
  }, [theme]);

  const toggleRead = (id) => {
    const next = { ...read, [id]: !read[id] };
    setRead(next);
    localStorage.setItem('fold-read', JSON.stringify(next));
  };

  const totalStories = useMemo(() => {
    if (!edition) return 0;
    return Object.values(edition.sections).reduce((n, items) => n + items.length, 0);
  }, [edition]);

  const readCount = useMemo(() => Object.values(read).filter(Boolean).length, [read]);

  if (error) return <main className="shell"><div className="error">{error}</div></main>;
  if (!edition) return <main className="shell"><div className="loading">Preparing today’s edition…</div></main>;

  return (
    <main className="shell">
      <header className="masthead">
        <div>
          <div className="eyebrow">THE FOLD</div>
          <h1>{greeting()}</h1>
          <p>{edition.dateLabel}</p>
        </div>
        <div className="themeSwitch" aria-label="Theme selector">
          <button className={theme === 'newspaper' ? 'active' : ''} onClick={() => setTheme('newspaper')}>Paper</button>
          <button className={theme === 'dashboard' ? 'active' : ''} onClick={() => setTheme('dashboard')}>Dashboard</button>
        </div>
      </header>

      <section className="summaryCard">
        <div>
          <span>Today’s edition</span>
          <strong>{totalStories} stories</strong>
        </div>
        <div>
          <span>Estimated reading</span>
          <strong>{edition.readMinutes} min</strong>
        </div>
        <div>
          <span>Completed</span>
          <strong>{Math.min(readCount, totalStories)}/{totalStories}</strong>
        </div>
      </section>

      <nav className="sectionNav">
        {sections.map(([key, label]) => (
          <a key={key} href={`#${key}`}>{label}</a>
        ))}
      </nav>

      {sections.map(([key, label]) => {
        const items = edition.sections[key] || [];
        if (!items.length) return null;
        return (
          <section className="section" id={key} key={key}>
            <div className="sectionHeader">
              <h2>{label}</h2>
              <span>{items.length}</span>
            </div>
            <div className="storyGrid">
              {items.map((story, index) => (
                <article className={`story ${read[story.id] ? 'isRead' : ''} ${index === 0 && key === 'top' ? 'lead' : ''}`} key={story.id}>
                  <div className="storyMeta">
                    <span>{story.source}</span>
                    <span>{story.age}</span>
                  </div>
                  <h3><a href={story.link} target="_blank" rel="noreferrer">{story.title}</a></h3>
                  {story.summary && <p>{story.summary}</p>}
                  <div className="storyFooter">
                    <span>{story.readMinutes} min read</span>
                    <button onClick={() => toggleRead(story.id)}>{read[story.id] ? 'Unread' : 'Mark read'}</button>
                  </div>
                </article>
              ))}
            </div>
          </section>
        );
      })}

      <section className="finish">
        <div className="check">✓</div>
        <h2>{readCount >= totalStories ? 'You’re caught up.' : 'That’s enough for now.'}</h2>
        <p>Close the app and enjoy the rest of your day.</p>
      </section>
    </main>
  );
}
