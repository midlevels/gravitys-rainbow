export interface Episode {
  title: string;
  place: string;
  date: string;
  summary: string;
}

export interface Part {
  number: string;
  title: string;
  period: string;
  description: string;
  episodes: Episode[];
}

export interface Entry {
  title: string;
  category: string;
  description: string;
  detail: string;
  related?: string;
}

export interface TimelineEvent {
  date: string;
  era: string;
  title: string;
  description: string;
  kind: 'Historical' | 'Novel';
}
