export interface CreateLeadPayload {
  title: string;
  person_id: number;
}

export interface CreateLeadResponse {
  success: boolean;
  data: Data;
}

export interface Data {
  id: string;
  title: string;
  owner_id: number;
  creator_id: number;
  label_ids: string[];
  person_id: number;
  organization_id: any;
  source_name: string;
  origin: string;
  origin_id: any;
  channel: number;
  channel_id: string;
  is_archived: boolean;
  was_seen: boolean;
  value: Value;
  expected_close_date: any;
  next_activity_id: number;
  add_time: string;
  update_time: string;
  visible_to: string;
  cc_email: string;
}

export interface Value {
  amount: number;
  currency: string;
}
