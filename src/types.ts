
export type Language = 'en' | 'kk' | 'ru';

export type ActivityStatus =
  | 'planned'
  | 'in_progress'
  | 'completed';

export interface Team {
  id: string;
  name: string;
  invite_code?: string;
  created_at: string;
}

export interface Activity {
  id: string;
  team_id: string;
  title: string;
  description: string;
  category: string;
  status: ActivityStatus;
  date: string;
  created_at: string;
}

export interface Evidence {
  id: string;
  team_id: string;
  activity_id: string;
  file_name: string;
  file_path: string;
  file_type: string;
  created_at: string;
}

export interface ImpactReport {
  id: string;
  team_id: string;
  title: string;
  content: string;
  created_at: string;
}
