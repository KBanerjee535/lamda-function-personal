export interface NoteCreateRequest {
  content: string;
  lead_id: string;
}

export interface NoteCreateResponse {
  success: boolean;
  data: Data;
}

export interface Data {
  id: number;
  active_flag: boolean;
  add_time: string;
  content: string;
  deal: Deal;
  lead_id: string;
  deal_id: number;
  last_update_user_id: number;
  org_id: number;
  organization: Organization;
  person: Person;
  person_id: number;
  pinned_to_lead_flag: boolean;
  pinned_to_deal_flag: boolean;
  pinned_to_organization_flag: boolean;
  pinned_to_person_flag: boolean;
  update_time: string;
  user: User;
  user_id: number;
}

export interface Deal {
  title: string;
}

export interface Organization {
  name: string;
}

export interface Person {
  name: string;
}

export interface User {
  email: string;
  icon_url: string;
  is_you: boolean;
  name: string;
}
