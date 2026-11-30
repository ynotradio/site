import type { CollectionConfig } from 'payload';
import { hasRole } from '../utils/auth';
import { yepPreviewUrl } from '../features/yep-preview/yepPreviewUrl';
import { pollEntrants } from '../features/yep-results/pollEntrants';
import { pollResultsCsv } from '../features/yep-results/pollResultsCsv';
import { pollResultsData } from '../features/yep-results/pollResultsData';

/**
 * YearEndPolls Collection
 *
 * Annual Year End Poll configuration. Each year a new poll is created here,
 * which contains one or more categories (via YearEndPollCategories).
 *
 * Modelled after ModernRockMadnessTournaments — one record drives the whole event.
 */
export const YearEndPolls: CollectionConfig = {
  slug: 'year-end-polls',
  labels: {
    singular: 'Year End Poll',
    plural: 'Year End Polls',
  },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'year', 'status', 'votingOpensAt', 'votingClosesAt', 'updatedAt'],
    group: 'Polls & Contests',
    description: 'Annual Year End Poll configuration. One record per year.',
    preview: yepPreviewUrl(() => '/yearendpoll.php'),
    components: {
      views: {
        edit: {
          results: {
            Component: '/payload/src/features/yep-results/PollResultsTab#PollResultsTab',
            path: '/results',
            tab: { label: 'Results', href: '/results' },
          },
        },
      },
    },
  },
  access: {
    read: () => true,
    create: ({ req }) => hasRole(req.user, ['admin', 'editor']),
    update: ({ req }) => hasRole(req.user, ['admin', 'editor']),
    delete: ({ req }) => hasRole(req.user, ['admin']),
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
      admin: {
        description: 'Poll name (e.g., "Y-Not Radio Year End Poll 2025")',
      },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'year',
          type: 'number',
          required: true,
          index: true,
          min: 2000,
          max: 2100,
          admin: {
            description: 'Poll year',
            width: '20%',
          },
        },
        {
          name: 'slug',
          type: 'text',
          required: true,
          unique: true,
          admin: {
            description: 'URL identifier (e.g., "yep-2025")',
            width: '40%',
          },
        },
        {
          name: 'status',
          type: 'select',
          required: true,
          defaultValue: 'draft',
          index: true,
          options: [
            { label: 'Draft', value: 'draft' },
            { label: 'Open', value: 'open' },
            { label: 'Closed', value: 'closed' },
            { label: 'Archived', value: 'archived' },
          ],
          admin: {
            description: 'Poll status. Only one poll should be "open" at a time.',
            width: '40%',
          },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'votingOpensAt',
          type: 'date',
          admin: {
            description: 'When voting opens',
            date: {
              pickerAppearance: 'dayAndTime',
            },
            width: '50%',
          },
        },
        {
          name: 'votingClosesAt',
          type: 'date',
          admin: {
            description: 'When voting closes',
            date: {
              pickerAppearance: 'dayAndTime',
            },
            width: '50%',
          },
        },
      ],
    },
    {
      // Virtual: reads year-end-poll-categories.poll, no column stored.
      name: 'categories',
      type: 'join',
      collection: 'year-end-poll-categories',
      on: 'poll',
      defaultLimit: 50,
      admin: {
        description:
          "This poll's categories. Open one to add nominees, or add a new category here.",
        defaultColumns: ['displayName', 'categoryType', 'maxPicks', 'requiredForContest'],
      },
    },
    {
      name: 'bannerImage',
      type: 'upload',
      relationTo: 'media',
      admin: {
        description: 'Optional banner image for the poll',
      },
    },
    {
      name: 'introHtml',
      type: 'code',
      admin: {
        language: 'html',
        description: 'Shown above the categories while voting is open (prize, countdown dates).',
      },
    },
    {
      name: 'closedHtml',
      type: 'code',
      admin: {
        language: 'html',
        description: 'Shown instead of the ballot once voting closes.',
      },
    },
  ],
  endpoints: [
    { path: '/:id/results', method: 'get', handler: pollResultsCsv },
    { path: '/:id/results-data', method: 'get', handler: pollResultsData },
    { path: '/:id/entrants', method: 'get', handler: pollEntrants },
  ],
  timestamps: true,
};
