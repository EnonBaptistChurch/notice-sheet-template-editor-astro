export interface SheetEvent {
  time: string;
  desc: string;
  hidden: boolean;
}

export interface SheetDay {
  heading: string;
  events: SheetEvent[];
}

export interface SheetNotice {
  title: string;
  body: string;
  hidden: boolean;
}

export interface Sheet {
  churchName: string;
  date: string;
  preacher: string;
  preacherCount: number;
  morningMessage: string;
  morningMessageBibleReference: string;
  eveningMessage?: string;
  eveningMessageBibleReference?: string;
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
    hidden: boolean;
    manual?: boolean;
}