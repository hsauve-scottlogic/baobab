import { ListingType } from './models';

/** Per-section config shared by the listing pages, the home tiles and the submit form. */
export interface SectionConfig {
  type: ListingType;
  path: string;
  icon: 'star' | 'heart' | 'book';
  categories: readonly string[];
}

export const SECTIONS: Record<ListingType, SectionConfig> = {
  activities: {
    type: 'activities',
    path: '/activities',
    icon: 'star',
    categories: ['arts', 'sport', 'families', 'language', 'social', 'trips'],
  },
  volunteering: {
    type: 'volunteering',
    path: '/volunteer',
    icon: 'heart',
    categories: ['community', 'food', 'environment', 'interpreting', 'events'],
  },
  education: {
    type: 'education',
    path: '/education',
    icon: 'book',
    categories: ['english', 'university', 'college', 'employability', 'digital'],
  },
};

export const LISTING_TYPES = Object.keys(SECTIONS) as ListingType[];
