import axios from 'axios';
import { ResponseSearchContact } from './interface/pipedrive/searchContact.interface';
import { CreateContactPayload, CreateContactResponse } from './interface/pipedrive/createContact.interface';
import { CreateLeadPayload, CreateLeadResponse } from './interface/pipedrive/createLead.interface';
import { NoteCreateRequest, NoteCreateResponse } from './interface/pipedrive/noteCreate.interface';
import { PipeDriveFormData } from './interface/pipeDriveData.interface';
import { sentryCaptureError } from './sentry-error-handler';

const appEnv = {
  PIPE_DRIVE_URL: process.env.PIPE_DRIVE_URL!,
  PIPE_DRIVE_TOKEN: process.env.PIPE_DRIVE_TOKEN!,
  APP_DEBUG: process.env.APP_DEBUG!,
}

const pipeDriveAxios = axios.create({
  baseURL: appEnv.PIPE_DRIVE_URL,
});
pipeDriveAxios.interceptors.request.use(
  (request) => {
    const tokenURLPrefix = request.url?.includes('?') ? '&' : '?';
    request.url = `${request.url}${tokenURLPrefix}api_token=${appEnv.PIPE_DRIVE_TOKEN}`;
    if (appEnv.APP_DEBUG) {
      console.log('Axios Middleware request', request);
    }
    return request;
  },
  (e) => Promise.reject(e),
);

pipeDriveAxios.interceptors.response.use(
  (response) => {
    if (appEnv.APP_DEBUG) {
      console.log('Axios Middleware response', response);
    }
    return response;
  },
  (e) => {
    return Promise.reject(e);
  },
);

export const pipeDrive = {
  searchPerson: async ({ email }: { email: string }) => {
    return (await pipeDriveAxios.get(`${appEnv.PIPE_DRIVE_URL}/persons/search?term=${email}`)).data as ResponseSearchContact;
  },
  createPerson: async (contact: CreateContactPayload) => {
    const response = await pipeDriveAxios.post(`${appEnv.PIPE_DRIVE_URL}/persons`, contact);
    console.log('createPerson response', response);
    return response.data as CreateContactResponse;
  },

  createLead: async (lead: CreateLeadPayload): Promise<CreateLeadResponse> => {
    return (
      await pipeDriveAxios.post(`${appEnv.PIPE_DRIVE_URL}/leads`, {
        title: lead.title,
        person_id: lead.person_id,
      })
    ).data as CreateLeadResponse;
  },

  createNote: async (note: NoteCreateRequest): Promise<NoteCreateResponse> => {
    return (await pipeDriveAxios.post(`${appEnv.PIPE_DRIVE_URL}/notes`, note)).data as NoteCreateResponse;
  },
};

export async function pipeDriveSave(formData: PipeDriveFormData) {
  let personId: number | null = null;

  // Search Contact
  try {
    const response = await pipeDrive.searchPerson({ email: formData.email });
    console.log({pipedrive: response});

    if (response.data.items.length > 0) {
      const person = response.data.items[0];
      personId = person.item.id;
    }
  } catch (e: any) {
    console.log('pipedrive.searchPerson', e)
    sentryCaptureError(e);
  }

  // Create Contact
  if (!personId) {
    try {
      const response = await pipeDrive.createPerson({
        name: formData.name,
        email: [{ value: formData.email, primary: true, label: 'work' }],
        phone: formData.phone ? [{ value: formData.phone, primary: true, label: 'work' }] : [],
      });


      console.log('contact response', response.data);

      personId = response.data.id;
    } catch (e: any) {
      sentryCaptureError(e);
    }
  }

  // Create Lead
  let leadId: string | null = null;
  if (personId) {
    try {
      const lead = await pipeDrive.createLead({
        title: formData.name,
        person_id: personId,
      });
      leadId = lead.data.id;
    } catch (e: any) {
      sentryCaptureError(e);
    }
  }

  // Create Note
  if (leadId) {
    try {
      await pipeDrive.createNote({
        content: `Message: ${formData.message} <br> UTM Source: ${formData.utm_source} <br> IP: ${formData.ipInfo?.ip} <br> Country: ${formData.ipInfo?.country} <br> City: ${formData.ipInfo?.city}`,
        lead_id: leadId,
      });
    } catch (e: any) {
      console.log('SAVING TO PIPEDRIVE FAILED', e)
      sentryCaptureError(e);
    }
  }
}
