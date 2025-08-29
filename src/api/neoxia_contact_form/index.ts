import { sendMail } from '../../service/mailService';
import z from 'zod';
import { APIGatewayProxyEventV2, APIGatewayProxyResult } from "aws-lambda";

/**
 * This for is contact page
 * /contact-new/
 */

const contactFormSchema = z.object({
  Name: z.string(),
  Email: z.string().email(),
  Message: z.string()
});

type FormData = z.infer<typeof contactFormSchema>;

function parseMultipartFormData(body: string, boundary: string): Record<string, string> {
  const parts = body.split(`--${boundary}`);
  const formData: Record<string, string> = {};

  for (const part of parts) {
    if (
      part.includes('Content-Disposition') &&
      part.includes('form-data') &&
      part.includes('name="')
    ) {
      const nameMatch = part.match(/name="([^"]+)"/);
      if (nameMatch) {
        const name = nameMatch[1];
        const value = part.split('\r\n\r\n')[1]?.trim().replace(/\r\n--$/, '') || '';
        formData[name] = value;
      }
    }
  }

  return formData;
}

export async function contactFormNeoxia(event: APIGatewayProxyEventV2): Promise<APIGatewayProxyResult> {
  console.log('Headers:', event.headers);
  try {
    const contentType =
  event.headers['content-type'] ||
  event.headers['Content-Type'] ||
  Object.entries(event.headers).find(([key]) => key.toLowerCase() === 'content-type')?.[1];

    if (!contentType || !contentType.includes('multipart/form-data')) {
      return {
        statusCode: 400,
        body: JSON.stringify({ message: 'Invalid Content-Type. Expected multipart/form-data' }),
        headers: corsHeaders(event),
      };
    }

    const boundaryMatch = contentType.match(/boundary=(.*)$/);
    if (!boundaryMatch) {
      return {
        statusCode: 400,
        body: JSON.stringify({ message: 'Missing boundary in Content-Type header' }),
        headers: corsHeaders(event),
      };
    }

    const boundary = boundaryMatch[1];
    const rawBody = event.isBase64Encoded
      ? Buffer.from(event.body!, 'base64').toString('utf8')
      : event.body!;

    const formData = parseMultipartFormData(rawBody, boundary);

    contactFormSchema.parse(formData); // throws if invalid

    const contactTemplate = `
      <h1>New Contact Form Submission</h1>
      <p><strong>Name:</strong> ${formData.Name}</p>
      <p><strong>Email:</strong> ${formData.Email || 'NA'}</p>
      <p><strong>Message:</strong> ${formData.Message || 'NA'}</p>
    `;

    await Promise.allSettled([
      sendMail({
        to: process.env.NEOXIA_CONTACT_FORM_EMAIL!,
        replyTo: formData.Email,
        subject: 'New Contact Form Submission',
        html: contactTemplate,
        from: process.env.SMTP_SENDER!,
      }),
    ]);

    return {
      statusCode: 200,
      body: JSON.stringify({ success: true }),
      headers: corsHeaders(event),
    };

  } catch (error: any) {
    console.error('Error:', error);

    return {
      statusCode: 500,
      body: JSON.stringify({
        message: error.message || 'Server Error',
        errors: error.errors || null,
      }),
      headers: corsHeaders(event),
    };
  }
}

function corsHeaders(event: APIGatewayProxyEventV2) {
  return {
    "Access-Control-Allow-Origin": event.headers.origin || '*',
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Allow-Methods": "OPTIONS,POST",
  };
}

export const handler = contactFormNeoxia;
