import type { BaseFilter, CollectionConfig, Field } from 'payload';
import { hasRole } from '../utils/auth';
import { appendPastedPicks } from './hooks/yearEndStaffPickHooks';
import { startStaffPicksYear } from '../features/staff-picks-year/startStaffPicksYear';
import { yepPreviewUrl } from '../features/yep-preview/yepPreviewUrl';

const pickList = (name: 'songs' | 'albums', label: string): Field[] => [
  {
    name,
    type: 'array',
    labels: { singular: label, plural: `${label}s` },
    admin: {
      description: 'In ranked order. Drag rows to reorder.',
      initCollapsed: true,
      components: { RowLabel: '/payload/src/components/StaffPickRowLabel#default' },
    },
    fields: [
      {
        type: 'row',
        fields: [
          { name: 'artist', type: 'text', admin: { width: '50%' } },
          {
            name: 'title',
            type: 'text',
            required: true,
            admin: { width: '50%' },
          },
        ],
      },
    ],
  },
  {
    name: `${name}Paste`,
    label: `Paste ${name}`,
    type: 'textarea',
    virtual: true,
    admin: {
      // Payload makes virtual fields read-only in the admin unless told otherwise.
      readOnly: false,
      // Empties the box after a save, so a row deleted afterwards isn't pasted back in.
      components: { Field: '/payload/src/components/fields/NomineeImportField#NomineeImportField' },
      description: `Paste ${name} one per line as Artist - Title or Artist "Title", then save. They're added to the end of the list; ones already on it are skipped.`,
    },
  },
];

const currentYearUnlessFiltered: BaseFilter = ({ req }) => (JSON.stringify(req.query?.where ?? {}).includes('"year"')
  ? null
  : { year: { equals: new Date().getFullYear() } });

export const YearEndStaffPicks: CollectionConfig = {
  slug: 'year-end-staff-picks',
  orderable: true,
  // Drag-to-reorder only works while the list is sorted by the order column.
  defaultSort: '_order',
  enableQueryPresets: true,
  versions: {
    drafts: true,
  },
  labels: {
    singular: 'Staff Pick',
    plural: 'Staff Picks',
  },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'year', 'showName', '_status', 'updatedAt'],
    group: 'Polls & Contests',
    description:
      "Each staff member's favorite songs and albums of the year. Published picks appear on the Staff Picks page once that year's poll is open; while the poll is a draft the page keeps showing last year's. The list shows this year; filter by Year to see others.",
    baseFilter: currentYearUnlessFiltered,
    preview: yepPreviewUrl(() => '/yearendstaffpicks.php'),
    groupBy: true,
    components: {
      beforeList: [
        '/payload/src/features/staff-picks-year/StaffPicksListHeader#StaffPicksListHeader',
      ],
    },
  },
  endpoints: [{ path: '/start-year', method: 'post', handler: startStaffPicksYear }],
  access: {
    read: () => true,
    create: ({ req }) => hasRole(req.user, ['admin', 'editor']),
    update: ({ req }) => hasRole(req.user, ['admin', 'editor']),
    delete: ({ req }) => hasRole(req.user, ['admin', 'editor']),
  },
  hooks: {
    beforeChange: [appendPastedPicks],
  },
  fields: [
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
          defaultValue: () => new Date().getFullYear(),
          admin: { width: '20%' },
        },
        {
          name: 'name',
          type: 'text',
          required: true,
          admin: { width: '40%' },
        },
        {
          name: 'dj',
          label: 'DJ',
          type: 'relationship',
          relationTo: 'djs',
          admin: { width: '40%', description: 'Optional link to their DJ profile.' },
        },
      ],
    },
    {
      name: 'showName',
      type: 'text',
      admin: { description: 'Shown in italics under the name.' },
    },
    {
      name: 'details',
      type: 'textarea',
      admin: { description: 'Role and time slot, one per line (e.g. "Music Director").' },
    },
    {
      name: 'mixcloudUrls',
      label: 'Mixcloud links',
      type: 'textarea',
      admin: {
        description:
          'Mixcloud show links, one per line (best-of show first). Each shows as a mini player.',
      },
    },
    ...pickList('songs', 'Song'),
    ...pickList('albums', 'Album'),
  ],
  timestamps: true,
};
