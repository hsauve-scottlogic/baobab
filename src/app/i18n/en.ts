/**
 * All interface text for the site, in English.
 * To add a language: copy this file (e.g. `ar.ts`), translate the values (keep the keys),
 * then register it in `languages.ts`. `{placeholders}` must be kept as they are.
 */
export const en = {
  common: {
    appName: 'Baobab',
    tagline: 'Local support, together',
    skipToContent: 'Skip to main content',
    opensInNewTab: '(opens in a new tab)',
    sampleContent: 'Sample content',
    ukWide: 'UK-wide or online',
    free: 'Free',
    lowCost: 'Low cost',
    findOutMore: 'Find out more',
    emailOrganiser: 'Email the organiser',
    loading: 'Loading…',
    loadError: 'Sorry, we could not load this information. Please refresh the page to try again.',
  },
  nav: {
    label: 'Main',
    home: 'Home',
    activities: 'Activities',
    volunteering: 'Volunteer',
    education: 'Education',
    information: 'Information',
    about: 'About',
    contact: 'Contact',
    submit: 'Add a listing',
    menu: 'Menu',
  },
  location: {
    label: 'Your area',
    allUk: 'All of the UK',
    noneChosen:
      'You are seeing everything across the UK. Choose your area to see what is near you.',
    showing: 'Showing {area} and UK-wide results.',
  },
  sections: {
    activities: {
      title: 'Activities',
      intro:
        'Free and low-cost things to do near you: classes, sport, days out, holiday clubs and more.',
      tile: 'Things to do, from dance classes to cinema tickets',
    },
    volunteering: {
      title: 'Volunteer',
      intro:
        'Volunteering is a great way to meet people, practise English and build experience. These roles welcome refugees and people seeking asylum.',
      tile: 'Meet people and build experience',
    },
    education: {
      title: 'Education',
      intro:
        'English classes, college courses, university sanctuary scholarships and training to help you take your next step.',
      tile: 'English classes, courses and scholarships',
    },
    information: {
      title: 'Information',
      intro:
        'Clear, up-to-date information about your rights, the asylum process, housing, health and money.',
      tile: 'Your rights, housing, health and legal changes',
    },
  },
  categories: {
    activities: {
      arts: 'Arts and culture',
      sport: 'Sport and wellbeing',
      families: 'Children and families',
      language: 'Conversation and language',
      social: 'Social and community',
      trips: 'Trips and days out',
    },
    volunteering: {
      community: 'Community support',
      food: 'Food and cooking',
      environment: 'Gardening and environment',
      interpreting: 'Interpreting and befriending',
      events: 'Events and arts',
    },
    education: {
      english: 'English classes (ESOL)',
      university: 'University and scholarships',
      college: 'College courses',
      employability: 'Skills for work',
      digital: 'Digital skills',
    },
  },
  filters: {
    title: 'Filter listings',
    search: 'Search',
    searchPlaceholder: 'For example: football, women, Saturday',
    category: 'Type',
    allCategories: 'All types',
    cost: 'Cost',
    anyCost: 'Free or low cost',
    freeOnly: 'Free only',
    lowCostOnly: 'Low cost only',
    clear: 'Clear filters',
    resultsOne: '1 listing',
    resultsMany: '{count} listings',
    emptyTitle: 'Nothing matches yet',
    emptyText: 'Try clearing your filters, or look at listings from all of the UK.',
    showAllUk: 'Show all of the UK',
  },
  listing: {
    when: 'When',
    where: 'Where',
    cost: 'Cost',
    organisedBy: 'Organised by {organisation}',
  },
  home: {
    heroTitle: 'Find free and low-cost support near you',
    heroText:
      'Activities, volunteering, education and important information for refugees and people seeking asylum in the UK, and everyone who supports them.',
    sectionsTitle: 'What are you looking for?',
    comingUpTitle: 'Coming up',
    comingUpIn: 'Coming up in {area}',
    comingUpNone: 'No upcoming activities in your area yet.',
    seeAllActivities: 'See all activities',
    updatesTitle: 'Important information',
    seeAllInformation: 'See all information',
    orgTitle: 'Do you run something for refugees and people seeking asylum?',
    orgText:
      'Charities, councils, universities, venues and community groups can add free or low-cost opportunities to Baobab.',
    orgCta: 'Add a listing',
  },
  information: {
    disclaimerTitle: 'This is information, not legal advice',
    disclaimer:
      'Rules can change and everyone’s situation is different. Before you make a decision, speak to a qualified immigration adviser or a support organisation.',
    allTopics: 'All topics',
    topicsLabel: 'Topics',
    updated: 'Last checked {date}',
    sources: 'Sources',
    readMore: 'Read more',
    categories: {
      legal: 'Legal and asylum process',
      housing: 'Housing',
      rights: 'Your rights',
      health: 'Health',
      money: 'Money and support',
    },
  },
  submit: {
    title: 'Add a listing',
    intro:
      'Share a free or low-cost activity, volunteering role or education opportunity for refugees and people seeking asylum.',
    previewNotice:
      'Baobab is in preview. Submissions are not saved yet: this form shows how your listing will look.',
    errorSummaryTitle: 'There is a problem',
    sectionOrganisation: 'About your organisation',
    sectionListing: 'About the opportunity',
    organisation: 'Organisation name',
    contactEmail: 'Contact email',
    contactEmailHint: 'People will use this to ask questions. It will be shown on the listing.',
    type: 'What kind of listing is it?',
    listingTitle: 'Title',
    listingTitleHint: 'Short and clear, for example “Free family swim sessions”.',
    description: 'Description',
    descriptionHint:
      'Who is it for, what will happen, and what do people need to bring? Use simple words. Up to {max} characters.',
    region: 'Area',
    venue: 'Venue or address (optional)',
    schedule: 'When does it happen?',
    scheduleHint: 'For example “Every Saturday, 10am to 12pm” or “From 3 February 2027”.',
    cost: 'Cost',
    costNote: 'Cost details (optional)',
    costNoteHint: 'For example “£1 per session, free for under 16s”.',
    link: 'Website link (optional)',
    confirm:
      'I confirm this opportunity is free or low cost and welcomes refugees and people seeking asylum.',
    send: 'Preview listing',
    successTitle: 'Here is how your listing will look',
    successText:
      'Thank you. While Baobab is in preview, listings are added by our team. Please email your details to {email} and we will be in touch.',
    another: 'Start again',
    errors: {
      required: 'Enter {field}',
      choose: 'Choose {field}',
      email: 'Enter an email address in the correct format, like name@example.org',
      url: 'Enter a web address starting with https://',
      maxlength: '{field} must be {max} characters or fewer',
      confirm: 'Confirm the opportunity is free or low cost',
    },
    fieldNames: {
      organisation: 'your organisation name',
      contactEmail: 'a contact email',
      type: 'the kind of listing',
      title: 'a title',
      description: 'a description',
      category: 'a type',
      region: 'an area',
      schedule: 'when it happens',
      cost: 'the cost',
      link: 'a website link',
    },
  },
  about: {
    title: 'About Baobab',
    lead: 'In many African cultures, the baobab tree is a place where people gather to share news, shade and support. Baobab aims to be that place online.',
    whyTitle: 'Why Baobab exists',
    why: 'Across the UK, organisations offer free or discounted opportunities for refugees and people seeking asylum: dance classes, cinema tickets, holiday clubs for children, English lessons and more. But there is no single place to find them. Most people only hear about them through a support charity or word of mouth.',
    whatTitle: 'What we do',
    what: 'Baobab brings these opportunities together by area, alongside clear information about rights, housing, health and changes to the law. It is for refugees and people seeking asylum, and for the volunteers, charities, solicitors and public bodies who support them.',
    placeholder: 'This page has placeholder text and will be updated.',
  },
  contact: {
    title: 'Contact us',
    lead: 'We would love to hear from you, whether you have a question, a suggestion or something to share.',
    generalTitle: 'General questions',
    general: 'We aim to reply within 5 working days. Email us at:',
    orgTitle: 'For organisations',
    org: 'Want to share an opportunity? You can add a listing.',
    urgentTitle: 'If you need help now',
    urgentEmergency: 'In an emergency, call 999.',
    urgentAsylum:
      'For help with asylum support, accommodation problems or your asylum claim, contact Migrant Help.',
    urgentNote: 'Baobab cannot give advice on individual cases.',
  },
  footer: {
    about:
      'Baobab brings together free and low-cost opportunities and trusted information for refugees and people seeking asylum in the UK.',
    linksTitle: 'Baobab',
    helpTitle: 'Need help now?',
    emergency: 'In an emergency, call 999.',
    migrantHelp: 'Migrant Help (asylum support)',
    disclaimer: 'Baobab shares information, not legal advice.',
    privacy: 'We do not use tracking cookies. Your chosen area is only saved on this device.',
  },
  notFound: {
    title: 'Page not found',
    text: 'We could not find that page. It may have moved.',
    home: 'Go to the home page',
  },
};

export type Dictionary = typeof en;
