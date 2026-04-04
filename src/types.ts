export interface SheetEvent {
  time: string;
  desc: string;
}

export interface SheetDay {
  heading: string;
  events: SheetEvent[];
}

export interface SheetNotice {
  title: string;
  body: string;
}

export interface Sheet {
  churchName: string;
  date: string;
  preacher: string;
  times: string;
  address: string;
  website: string;
  verseText: string;
  verseRef: string;
  days: SheetDay[];
  notices: SheetNotice[];
  advanceNotices: AdvanceNotice[];
}

export interface AdvanceNotice {
    date: string;
    time?: string | null;
    desc: string;
}