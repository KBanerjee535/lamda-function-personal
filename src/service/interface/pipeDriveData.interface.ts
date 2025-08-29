import { IpInfo } from "../get-ip";

export interface PipeDriveFormData {
  name: string;
  email: string;
  phone?: string;
  message?: string;
  how_to_hear?: string;
  select_package?: string;
  project_requirement?: string;
  skype?: string;
  utm_source?: string | null;
  ipInfo?: IpInfo | null;
}
