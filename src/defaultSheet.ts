import type { Sheet } from './types';

export const defaultSheet: Sheet = {
  churchName: 'Enon Baptist Church',
  date:       '26 October 2025',
  preacher:   'Pastor Paul Relf',
  times:      'Prayer Time 6pm, Evening Service 6.30pm',
  address:    'Skinner Street, Chatham. ME4 5RF',
  website:    'www.enonbaptistchatham.org.uk',
  verseText:  'Moreover the law entered that the offence might abound. But where sin abounded, grace abounded much more ...',
  verseRef:   'Romans 5:20 NKJV',
  days: [
    {
      heading: 'Wednesday 29 October',
      events: [
        { time: '10.00am', desc: 'Small Group Study' },
        { time: '7.30pm',  desc: 'Small Group Study' },
      ],
    },
    {
      heading: 'Thursday 30 October',
      events: [
        { time: '7.30pm', desc: 'Small Group Study' },
      ],
    },
    {
      heading: 'Friday 31 October',
      events: [
        { time: '10.00am', desc: 'Coffee Morning' },
        { time: '7.30pm',  desc: 'Discoverers for 11–16s' },
      ],
    },
    {
      heading: "Next Lord's Day 2 November",
      events: [
        { time: '9.45am',  desc: 'Sunday Club' },
        { time: '11.15am', desc: 'Service – Pastor Paul Relf' },
        { time: '5.45pm',  desc: 'Prayer Time' },
        { time: '6.30pm',  desc: 'Service – Pastor Paul Relf' },
      ],
    },
  ],
  advanceNotices: [
    { 
        date: 'Tuesday 7th April',
        time: '7.30pm',
        desc: 'Farm Trip',
    },
    { 
        date: 'Monday 20th April',
        time: '7.30pm',
        desc: 'Church Members Meeting',
    },
    { 
        date: 'Sunday 26th May',
        desc: 'Men\'s Meeting',
    },
  ],
  notices: [
    // {
    //   title: 'Blythswood Shoeboxes',
    //   body:  'Each year Blythswood distribute shoeboxes with gifts to various countries where there is poverty. If you wish to fill a shoebox, please pick up a leaflet from the entrance or speak to Chris Clemence. The final date for bringing boxes to church is Sunday 23rd November.',
    // },
    // {
    //   title: 'Maintenance Morning',
    //   body:  'On Saturday 11th April we plan to do some Spring cleaning jobs inside and outside of the church. All help is appreciated.',
    // },
    
    // {
    //   title: 'Easter Meetings',
    //   body:  'Good Friday 3rd April at 10.00am and Easter Sunday 5th April at 11.15am and 6.30pm. There will be light refreshments after each meeting. We have some postcard invitations to give out. In the entrance there are these invitations , tracts and booklets. Please take any you want to give out to others.',
    // },
    // {
    //   title: 'Church Members Meeting',
    //   body:  'Monday 20th April at 7.30pm.',
    // },
    // {
    //   title: 'Quarterly Calendar',
    //   body:  'The quarterly calendar for April to June is now available in the entrance.',
    // },
    // {
    //   title: 'Ladies Conference at Bethersden',
    //   body:  'On Saturday 9th May - please see the information in the entrance hall.',
    // },
    // {
    //   title: 'Small Groups',
    //   body:  'We hold our small groups this week at church. Please see the days and times above. We shall continue looking at the theme of prayer. Speak to Pastor Paul if you would like to attend.',
    // },
  ],
};