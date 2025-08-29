import { sendMail } from "../../service/mailService";
import { z } from "zod";
import { getIp } from "../../service/get-ip";
import { APIGatewayProxyEventV2, APIGatewayProxyResult } from "aws-lambda";
import * as Sentry from "@sentry/serverless";

Sentry.AWSLambda.init({
  dsn: "https://a92fe09fdd01fe1caea03bfcac5c746f@o119107.ingest.us.sentry.io/4507694708359168",
});

const contactFormSchema = z
  .object({
    name: z.string(),
    email: z.string().email(),
    phone: z.string(),
    linkedIn: z.string().optional(),
    message: z.string().optional(),
    utm_source: z.string().optional().nullable(),
    attachments: z.string().optional().nullable(),
    filename: z.string().optional().nullable(),
  })
  .strict();

// Infer types
type FormData = z.infer<typeof contactFormSchema>;

export async function jobApplyForm(
  event: any,
): Promise<APIGatewayProxyResult> {
  console.log({ event });
  
  if (!event.body) {
    return {
      statusCode: 400,
      body: JSON.stringify({ message: "Request body is missing" }),
      headers: {
        "Access-Control-Allow-Origin": event.headers.origin || "",
        "Access-Control-Allow-Headers": "Content-Type",
        "Access-Control-Allow-Methods": "OPTIONS,POST,GET",
      },
    };
  }
  
  const formData = JSON.parse(event.body) as FormData;

  // console.log(event.requestContext.http?.sourceIp, event.headers['x-forwarded-for']);
  
  // Get IP information
  const ipInfo = await getIp(event.requestContext.http?.sourceIp || event.headers['x-forwarded-for']);

  // console.log({ipInfo});
  
  // Extract file data and filename
  const fileData = formData.attachments;
  const fileName = formData.filename || ''; 

  try {
    contactFormSchema.parse(formData);
  } catch (error: any) {
    Sentry.setContext("Validation failed", { formData, event });
    Sentry.captureException(error);

    return {
      statusCode: 500,
      body: JSON.stringify({ message: error.message, errors: error.errors }),
      headers: {
        "Access-Control-Allow-Origin": event.headers.origin || "",
        "Access-Control-Allow-Headers": "Content-Type",
        "Access-Control-Allow-Methods": "OPTIONS,POST,GET",
      },
    };
  }

  const jobApplyTemplate = `
    <h1>Itobuz Job Apply Form Submission</h1>
    <p><strong>Name:</strong> ${formData.name}</p>
    <p><strong>Email:</strong> ${formData.email}</p>
    <p><strong>Phone:</strong> ${formData.phone || ""}</p>
    <p><strong>LinkedIn profile:</strong> ${formData.linkedIn || ""}</p>
    <p><strong>Message:</strong> ${formData.message || ""}</p>
    <p><strong>Geo Location:</strong> Country: ${ipInfo?.country || "NA"} City: ${ipInfo?.city || "NA"} IP: ${ipInfo?.ip}</p>
    <p><strong>UTM Source:</strong> ${formData.utm_source || "NA"}</p>
  `;

  try {
    await sendMail({
      to: process.env.ITOBUZ_CONTACT_FORM_EMAIL!,
      replyTo: formData.email,
      subject: "Itobuz Job Apply Form Submission",
      html: jobApplyTemplate,
      from: process.env.SMTP_SENDER!,
      attachments: fileData
        ? [
            {
              filename: fileName,
              content: fileData,  // File is already in base64 format
              encoding: 'base64',
              contentType: getMimeType(fileName),
            },
          ]
        : [], // If no file, send without attachments
    });
  } catch (error: any) {
    Sentry.setContext("Failed to send email", { formData, event });
    Sentry.captureException(error);

    return {
      statusCode: 500,
      body: JSON.stringify({ message: error.message }),
      headers: {
        "Access-Control-Allow-Origin": event.headers.origin || "",
        "Access-Control-Allow-Headers": "Content-Type",
        "Access-Control-Allow-Methods": "OPTIONS,POST,GET",
      },
    };
  }

  return {
    statusCode: 200,
    body: JSON.stringify({ success: true }),
    headers: {
      "Access-Control-Allow-Origin": event.headers.origin || "",
      "Access-Control-Allow-Headers": "Content-Type",
      "Access-Control-Allow-Methods": "OPTIONS,POST",
    },
  };
}

function getMimeType(filename: string): string {
  const extension = filename.split('.').pop();
  switch (extension) {
    case 'pdf': return 'application/pdf';
    case 'doc': return 'application/msword';
    case 'docx': return 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
    case 'jpg':
    case 'jpeg': return 'image/jpeg';
    case 'png': return 'image/png';
    default: return 'application/octet-stream';
  }
}

export const handler = Sentry.AWSLambda.wrapHandler(jobApplyForm);
