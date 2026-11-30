'use client';

import React from 'react';
import { useDocumentInfo } from '@payloadcms/ui';
import '../shared/ToolLinkPill.css';

/** Link on a saved poll to download its tally as a spreadsheet. */
export const ResultsDownloadField: React.FC = () => {
  const { id } = useDocumentInfo();
  if (!id) return null;

  return (
    <div className="field-type" style={{ marginBottom: 24 }}>
      <a className="tool-link-pill" href={`/api/year-end-polls/${id}/results`} download>
        Download results (CSV)
      </a>
      <p className="field-description">
        Every category&apos;s nominees ranked by votes, then its write-ins grouped by name. Opens in
        Excel or Google Sheets.
      </p>
    </div>
  );
};
