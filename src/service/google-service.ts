import { sheets_v4, Auth } from 'googleapis';
import cred from './credentials'
import { sentryCaptureError } from './sentry-error-handler';

const credentials = JSON.parse(atob(cred));

function googleAuthClient() {
  return new Auth.GoogleAuth({
    credentials,
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  }).getClient();
}

export async function writeGoogleSheet({ rows, sheetId, tabName, range }: { rows: any; sheetId: string; tabName: string; range: string }) {
  const auth: any = await googleAuthClient();
  const sheets = new sheets_v4.Sheets({  auth });

  const resource = {
    values: rows,
  };

  try {
    const res = await sheets.spreadsheets.values.append({
      spreadsheetId: sheetId,
      range: `${tabName}!${range}`,
      valueInputOption: 'USER_ENTERED',
      resource,
    } as any);
    console.log(res.data);
  } catch (e) {
    sentryCaptureError(e);
    console.log(e);
  }
}
