import { describe, expect, it } from 'vitest';
import { buildEntrants } from './entrants';

const categories = [
  {
    id: 13,
    displayName: 'Songs of the Year',
    nominees: [
      { id: 'a1', song: { displayName: 'Wishy - Sick Sense' } },
      { id: 'a2', customLabel: 'Geese - Taxes' },
      { id: 'a3', customLabel: 'Beck - Run Away' },
    ],
  },
  {
    id: 14,
    displayName: 'Albums of the Year',
    nominees: [{ id: 'b1', customLabel: 'Wet Leg - moisturizer' }],
  },
];

const pat = {
  id: 1,
  name: 'Pat Q',
  email: 'pat@example.com',
  userId: 'auth0|pat',
  hometown: 'Ardmore',
};

describe('buildEntrants', () => {
  it("lists each entrant's picks by category, named and in order", () => {
    const [entrant] = buildEntrants(
      [pat],
      [
        { category: 13, nomineeId: 'a2', userId: 'auth0|pat' },
        { category: 13, nomineeId: 'a1', userId: 'auth0|pat' },
        { category: 14, nomineeId: 'b1', userId: 'auth0|pat' },
        { category: 13, nomineeId: 'a3', userId: 'auth0|someone-else' },
      ],
      [],
      categories,
    );

    expect(entrant).toMatchObject({
      name: 'Pat Q',
      email: 'pat@example.com',
      hometown: 'Ardmore',
      voted: 2,
      ballot: [
        { category: 'Songs of the Year', picks: ['Geese - Taxes', 'Wishy - Sick Sense'] },
        { category: 'Albums of the Year', picks: ['Wet Leg - moisturizer'] },
      ],
    });
  });

  it('includes a write-in, and a category where it was the only pick', () => {
    const [entrant] = buildEntrants(
      [pat],
      [{ category: { id: 13 }, nomineeId: 'a1', userId: 'auth0|pat' }],
      [
        { category: 13, writeIn: 'Wet Leg - CPR', userId: 'auth0|pat' },
        { category: 14, writeIn: 'Fat Dog - Woof', userId: 'auth0|pat' },
      ],
      categories,
    );

    expect(entrant.ballot).toEqual([
      { category: 'Songs of the Year', picks: ['Wishy - Sick Sense'], writeIn: 'Wet Leg - CPR' },
      { category: 'Albums of the Year', picks: [], writeIn: 'Fat Dog - Woof' },
    ]);
  });

  it('marks a vote for a nominee that was removed since', () => {
    const [entrant] = buildEntrants(
      [pat],
      [{ category: 13, nomineeId: 'gone', userId: 'auth0|pat' }],
      [],
      categories,
    );

    expect(entrant.ballot[0].picks).toEqual(['(removed nominee)']);
  });

  it('shows an entrant with no ballot tied to them, and skips non-entrants', () => {
    const entrants = buildEntrants(
      [
        { id: 2, name: 'Sam', email: 's@example.com', userId: null },
        {
          id: 3,
          name: 'Opted Out',
          email: 'o@example.com',
          userId: 'auth0|o',
          enteredContest: false,
        },
      ],
      [{ category: 13, nomineeId: 'a1', userId: 'auth0|o' }],
      [],
      categories,
    );

    expect(entrants).toHaveLength(1);
    expect(entrants[0]).toMatchObject({
      name: 'Sam',
      voted: 0,
      ballot: [],
      phone: '',
      newsletter: false,
    });
  });

  it('sorts entrants by name', () => {
    const entrants = buildEntrants(
      [
        { id: 1, name: 'Zed', email: 'z@example.com' },
        { id: 2, name: 'Amy', email: 'a@example.com' },
      ],
      [],
      [],
      categories,
    );

    expect(entrants.map((entrant) => entrant.name)).toEqual(['Amy', 'Zed']);
  });
});
