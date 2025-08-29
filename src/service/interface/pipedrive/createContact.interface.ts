export interface CreateContactPayload {
  name: string;
  email: Email[];
  phone: Phone[];
}

export interface CreateContactResponse {
  success: boolean;
  data: Data;
  related_objects: RelatedObjects;
}

export interface Data {
  id: number;
  company_id: number;
  owner_id: OwnerId;
  org_id: OrgId;
  name: string;
  first_name: string;
  last_name: string;
  open_deals_count: number;
  related_open_deals_count: number;
  closed_deals_count: number;
  related_closed_deals_count: number;
  participant_open_deals_count: number;
  participant_closed_deals_count: number;
  email_messages_count: number;
  activities_count: number;
  done_activities_count: number;
  undone_activities_count: number;
  files_count: number;
  notes_count: number;
  followers_count: number;
  won_deals_count: number;
  related_won_deals_count: number;
  lost_deals_count: number;
  related_lost_deals_count: number;
  active_flag: boolean;
  phone: Phone[];
  email: Email[];
  primary_email: string;
  first_char: string;
  update_time: string;
  add_time: string;
  visible_to: string;
  marketing_status: string;
  picture_id: PictureId;
  next_activity_date: string;
  next_activity_time: string;
  next_activity_id: number;
  last_activity_id: number;
  last_activity_date: string;
  last_incoming_mail_time: string;
  last_outgoing_mail_time: string;
  label: number;
  org_name: string;
  owner_name: string;
  cc_email: string;
}

export interface OwnerId {
  id: number;
  name: string;
  email: string;
  has_pic: number;
  pic_hash: string;
  active_flag: boolean;
  value: number;
}

export interface OrgId {
  name: string;
  people_count: number;
  owner_id: number;
  address: string;
  active_flag: boolean;
  cc_email: string;
  value: number;
}

export interface Phone {
  value: string;
  primary: boolean;
  label: string;
}

export interface Email {
  value: string;
  primary: boolean;
  label: string;
}

export interface PictureId {
  item_type: string;
  item_id: number;
  active_flag: boolean;
  add_time: string;
  update_time: string;
  added_by_user_id: number;
  pictures: Pictures;
  value: number;
}

export interface Pictures {
  '128': string;
  '512': string;
}

export interface RelatedObjects {
  user: User;
}

export interface User {
  '123': N123;
}

export interface N123 {
  id: number;
  name: string;
  email: string;
  has_pic: number;
  pic_hash: string;
  active_flag: boolean;
}
