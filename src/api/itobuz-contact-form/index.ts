import { sendMail } from '../../service/mailService';
import { z } from 'zod';
import { getIp } from '../../service/get-ip';
import { APIGatewayProxyEventV2, APIGatewayProxyResult } from 'aws-lambda';
import * as Sentry from '@sentry/serverless';

Sentry.AWSLambda.init({
  dsn: 'https://a92fe09fdd01fe1caea03bfcac5c746f@o119107.ingest.us.sentry.io/4507694708359168'
});

const contactFormSchema = z
  .object({
    name: z.string().optional(),
    email: z.string().email().optional(),
    phone: z.string().optional(),
    message: z.string().optional(),
    company: z.string().optional(),
    budget: z.string().optional(),
    utm_source: z.string().optional().nullable(),
  })
  .strict();

// Infer types
type FromData = z.infer<typeof contactFormSchema>;

export const handler = Sentry.AWSLambda.wrapHandler(
  async function (event: APIGatewayProxyEventV2): Promise<APIGatewayProxyResult> {
    console.log({event});
    const formData = JSON.parse(event.body!) as FromData;
    const ipInfo = await getIp(event.requestContext.http?.sourceIp || event.headers['x-forwarded-for']);

    try {
      contactFormSchema.parse(formData);
    } catch (error: any) {
      Sentry.setContext("Validation failed", {
        formData,
        event
      });
      Sentry.captureException(error);

      return {
        statusCode: 500,
        body: JSON.stringify({ message: error.message, errors: error.errors }),
        headers: {
          "Access-Control-Allow-Origin": event.headers.origin || '',  // You can specify your domain instead of '*'
          "Access-Control-Allow-Headers": "Content-Type",
          "Access-Control-Allow-Methods": "OPTIONS,POST,GET"
        },
      };
    }

    const contactTemplate = `
      <h1>New Contact Form Submission</h1>
      <p><strong>Name:</strong> ${formData.name}</p>
      <p><strong>Email:</strong> ${formData.email}</p>
      <p><strong>Phone:</strong> ${formData.phone || ''}</p>
      <p><strong>Company:</strong> ${formData.company || 'NA'}</p>
      <p><strong>Message:</strong> ${formData.message}</p>
      <p><strong>Geo Location:</strong> Country: ${ipInfo?.country || 'NA'} City: ${ipInfo?.city || 'NA'} IP: ${ipInfo?.ip}</p>
      <p><strong>UTM Source:</strong> ${formData.utm_source}</p>
    `;

    try {
      await sendMail({
        to: process.env.ITOBUZ_CONTACT_FORM_EMAIL!,
        replyTo: formData.email,
        subject: 'Itobuz contact form',
        html: contactTemplate,
        from: process.env.SMTP_SENDER!,
      });
    } catch (error: any) {
      Sentry.setContext("Failed to send email", {
        formData,
        event
      });
      Sentry.captureException(error);
      return {
        statusCode: 500,
        body: JSON.stringify({ message: error.message }),
        headers: {
          "Access-Control-Allow-Origin": event.headers.origin || '',  // You can specify your domain instead of '*'
          "Access-Control-Allow-Headers": "Content-Type",
          "Access-Control-Allow-Methods": "OPTIONS,POST,GET"
        },
      };
    }

    return {
      statusCode: 200,
      body: JSON.stringify({success: true}),
      headers: {
        "Access-Control-Allow-Origin": event.headers.origin || '',  // You can specify your domain instead of '*'
        "Access-Control-Allow-Headers": "Content-Type",
        "Access-Control-Allow-Methods": "OPTIONS,POST"
      },
    };
  }
);
