export interface ResponseSearchContact {
  success: boolean;
  data: Data;
  additional_data: AdditionalData;
}

export interface Data {
  items: Item[];
}

export interface Item {
  result_score: number;
  item: Contact;
}

export interface Contact {
  id: number;
  type: string;
  name: string;
  phones: any[];
  emails: string[];
  primary_email: string;
  visible_to: number;
  owner: Owner;
  organization: any;
  custom_fields: any[];
  notes: any[];
  update_time: string;
}

export interface Owner {
  id: number;
}

export interface AdditionalData {
  pagination: Pagination;
}

export interface Pagination {
  start: number;
  limit: number;
  more_items_in_collection: boolean;
}
