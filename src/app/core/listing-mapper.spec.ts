import { ListingRow, toListing, toRow } from './listing-mapper';

const row: ListingRow = {
  id: 'abc',
  type: 'education',
  title: 'ESOL class',
  organisation: 'City College',
  description: 'Free English classes.',
  category: 'english',
  region: 'leeds',
  venue: null,
  schedule: 'Mondays',
  start_date: '2027-01-10',
  end_date: null,
  cost: 'free',
  cost_note: null,
  link: 'https://example.org',
  contact_email: null,
  status: 'rejected',
  rejection_reason: 'Duplicate',
  created_at: '2026-12-16T10:00:00Z',
};

describe('listing mapper', () => {
  it('turns a database row into a listing, with nulls as missing fields', () => {
    const listing = toListing(row);
    expect(listing).toMatchObject({
      id: 'abc',
      startDate: '2027-01-10',
      link: 'https://example.org',
      status: 'rejected',
      rejectionReason: 'Duplicate',
      createdAt: '2026-12-16T10:00:00Z',
    });
    expect(listing).toHaveProperty('venue', undefined);
    expect(listing).toHaveProperty('endDate', undefined);
  });

  it('writes only the content columns, sending missing fields as null to clear them', () => {
    const { id, status, rejectionReason, createdAt, ...input } = toListing(row);
    const written = toRow(input);
    expect(written).toEqual({
      type: 'education',
      title: 'ESOL class',
      organisation: 'City College',
      description: 'Free English classes.',
      category: 'english',
      region: 'leeds',
      venue: null,
      schedule: 'Mondays',
      start_date: '2027-01-10',
      end_date: null,
      cost: 'free',
      cost_note: null,
      link: 'https://example.org',
      contact_email: null,
    });
  });
});
