import type { ReactNode } from 'react';
import type { ConcertRow } from '../_lib/concerts';

export type ConcertsTableProps = { concerts: ConcertRow[] };

type CellProps = { label: string; children: ReactNode; className?: string };

const Cell = ({ label, children, className }: CellProps) => (
  <td data-label={label} className={className}>
    <span className="concerts-cell-value">{children}</span>
  </td>
);

export const ConcertsTable = ({ concerts }: ConcertsTableProps) => (
  <div className="table-responsive concerts-table-wrapper">
    <table className="table table-striped table-bordered-horizontal table-condensed concerts-table">
      <colgroup>
        <col className="concerts-col-date" />
        <col />
        <col className="concerts-col-venue" />
        <col className="concerts-col-ticket" />
      </colgroup>
      <thead>
        <tr>
          <th>Date</th>
          <th>Artist</th>
          <th>Venue</th>
          <th>Ticket Info</th>
        </tr>
      </thead>
      <tbody>
        {concerts.map((c) => (
          <tr key={c.id}>
            <Cell label="Date">{c.date}</Cell>
            <td data-label="Artist">
              {c.titleHtml ? (
                // Safe: convertConcertTitleToHtml escapes text and allowlists link schemes.
                // eslint-disable-next-line react/no-danger
                <span
                  className="concerts-cell-value"
                  dangerouslySetInnerHTML={{ __html: c.titleHtml }}
                />
              ) : (
                <span className="concerts-cell-value">{c.artists}</span>
              )}
            </td>
            <Cell label="Venue">{c.venue}</Cell>
            <Cell label="Ticket Info" className={c.ticketUrl && c.soldOut ? 'soldout' : undefined}>
              {c.ticketUrl ? (
                <a href={c.ticketUrl} target="_blank" rel="noopener noreferrer">
                  {c.ticketInfo}
                </a>
              ) : (
                c.ticketInfo
              )}
            </Cell>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);
