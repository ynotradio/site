'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Gutter, useDocumentInfo } from '@payloadcms/ui';
import { LoadingSpinner } from '../shared/LoadingSpinner';
import { EmptyState } from '../shared/EmptyState';
import type { CategorySummary, RankedItem } from './pollResults';
import type { Entrant } from './entrants';
import '../shared/ToolLinkPill.css';
import './PollResultsTab.css';

interface ResultsResponse {
  voters: number;
  categories: CategorySummary[];
}

const plural = (count: number, word: string, many = `${word}s`) => `${count} ${count === 1 ? word : many}`;

const RankedTable: React.FC<{ title: string; items: RankedItem[] }> = ({ title, items }) => (
  <table className="yep-results__table">
    <caption>{title}</caption>
    <thead>
      <tr>
        <th scope="col">Rank</th>
        <th scope="col">Name</th>
        <th scope="col">Votes</th>
      </tr>
    </thead>
    <tbody>
      {items.map((item) => (
        <tr key={`${item.name}`} className={item.votes === 0 ? 'yep-results__zero' : undefined}>
          <td>{item.rank}</td>
          <td>{item.name}</td>
          <td>{item.votes}</td>
        </tr>
      ))}
    </tbody>
  </table>
);

const CategoryCard: React.FC<{ category: CategorySummary }> = ({ category }) => {
  const leader = category.nominees[0];
  return (
    <details className="yep-results__card">
      <summary>
        <span className="yep-results__name">{category.name}</span>
        <span className="yep-results__meta">
          {plural(category.ballots, 'ballot')}
          {leader && leader.votes > 0 ? ` · #1 ${leader.name} (${leader.votes})` : ''}
        </span>
      </summary>
      <RankedTable title="Nominees" items={category.nominees} />
      {category.writeIns.length > 0 && <RankedTable title="Write-ins" items={category.writeIns} />}
    </details>
  );
};

const EntrantCard: React.FC<{ entrant: Entrant }> = ({ entrant }) => (
  <details className="yep-results__card yep-results__entrant">
    <summary>
      <span className="yep-results__name">{entrant.name}</span>
      <span className="yep-results__meta">
        {entrant.email}
        {entrant.hometown ? ` · ${entrant.hometown}` : ''}
        {` · voted in ${plural(entrant.voted, 'category', 'categories')}`}
      </span>
    </summary>
    {entrant.phone && <p className="yep-results__contact">{entrant.phone}</p>}
    {entrant.ballot.length === 0 ? (
      <p className="yep-results__contact">No ballot is tied to this entry.</p>
    ) : (
      <dl className="yep-results__ballot">
        {entrant.ballot.map((line) => (
          <React.Fragment key={line.category}>
            <dt>{line.category}</dt>
            <dd>
              <ul className="yep-results__picks">
                {[...line.picks, ...(line.writeIn ? [`Write-in: ${line.writeIn}`] : [])].map(
                  (pick) => (
                    <li key={pick}>{pick}</li>
                  ),
                )}
              </ul>
            </dd>
          </React.Fragment>
        ))}
      </dl>
    )}
  </details>
);

const Entrants: React.FC<{ pollId: number | string }> = ({ pollId }) => {
  const [entrants, setEntrants] = useState<Entrant[] | null>(null);
  const [error, setError] = useState(false);
  const [filter, setFilter] = useState('');

  const load = useCallback(async () => {
    if (entrants) return;
    try {
      const res = await fetch(`/api/year-end-polls/${pollId}/entrants`, { credentials: 'include' });
      if (!res.ok) throw new Error(String(res.status));
      setEntrants((await res.json()).entrants);
    } catch {
      setError(true);
    }
  }, [entrants, pollId]);

  const shown = (entrants ?? []).filter((entrant) => `${entrant.name} ${entrant.email}`.toLowerCase().includes(filter.trim().toLowerCase()));

  return (
    <details
      className="yep-results__section"
      onToggle={(event) => {
        if (event.currentTarget.open) load();
      }}
    >
      <summary>Prize entrants and their ballots</summary>
      {error && <p role="alert">Could not load the entrants.</p>}
      {!error && !entrants && <LoadingSpinner />}
      {entrants && (
        <>
          <label className="yep-results__filter">
            Find an entrant
            <input
              type="search"
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
              placeholder="Name or email"
            />
          </label>
          <p className="yep-results__contact">
            {plural(shown.length, 'entrant')}
            {filter && ` of ${entrants.length}`}
          </p>
          {entrants.length === 0 && (
            <EmptyState message="Nobody has entered the prize drawing yet." />
          )}
          {shown.map((entrant) => (
            <EntrantCard key={entrant.id} entrant={entrant} />
          ))}
        </>
      )}
    </details>
  );
};

/** The poll's results by category, plus who entered the prize drawing and what they picked. */
export const PollResultsTab: React.FC = () => {
  const { id } = useDocumentInfo();
  const [results, setResults] = useState<ResultsResponse | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!id) return;
    fetch(`/api/year-end-polls/${id}/results-data`, { credentials: 'include' })
      .then((res) => {
        if (!res.ok) throw new Error(String(res.status));
        return res.json();
      })
      .then(setResults)
      .catch(() => setError(true));
  }, [id]);

  if (!id) {
    return (
      <Gutter>
        <EmptyState message="Save the poll to see its results." />
      </Gutter>
    );
  }
  if (error) {
    return (
      <Gutter>
        <p role="alert">Could not load the results.</p>
      </Gutter>
    );
  }
  if (!results) {
    return (
      <Gutter>
        <LoadingSpinner />
      </Gutter>
    );
  }

  return (
    <Gutter>
      <div className="yep-results">
        <div className="yep-results__header">
          <p>
            {plural(results.voters, 'voter')}
            {' · ranked by votes, refreshed each time you open this tab'}
          </p>
          <a className="tool-link-pill" href={`/api/year-end-polls/${id}/results`} download>
            Download results (CSV)
          </a>
        </div>
        {results.categories.map((category) => (
          <CategoryCard key={category.id} category={category} />
        ))}
        <Entrants pollId={id} />
      </div>
    </Gutter>
  );
};

export default PollResultsTab;
