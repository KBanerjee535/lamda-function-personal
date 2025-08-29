import { sendMail } from '../../service/mailService';
import z from 'zod';
import { APIGatewayProxyEventV2, APIGatewayProxyResult } from "aws-lambda";
import { MongoClient } from 'mongodb';
import { getIp } from '../../service/get-ip';
import { renderEmailTemplate } from './renderEmailTemplate';
import { sesSendEmail } from '../../service/ses-serviec';

/**
 * This for is contact page
 * /itobuz-and-design-studio-contact-form/
 */

const contactFormSchema = z.object({
	name: z.string(),
	email: z.string().email(),
	phone: z.string().optional(),
	message: z.string(),
  how_to_hear: z.string().optional(),
  select_package: z.string().optional(),
  skypeId: z.string().optional(),
  service_items: z
      .array(
        z.object({
          id: z.number(),
          label: z.string(),
          text: z.string(),
          checked: z.boolean(),
        })
      )
      .refine(
        (items) => items?.some((item) => item.checked) ?? false,
        { message: 'At least one item must be selected' }
      ).optional(),
	utm_source: z.string().optional().nullable(),
	landing_page: z.string().optional().nullable(),
});

type FormData = z.infer<typeof contactFormSchema>;

const uri = process.env.MONGODB_URI as string;
const dbName = process.env.MONGODB_DB as string;



export async function contactFormItobuzDesignStudio (event: APIGatewayProxyEventV2): Promise<APIGatewayProxyResult> {
    const origin = event.headers.origin || event.headers.Origin;
    const formData = JSON.parse(event.body!) as FormData;
    const ipInfo = await getIp(event.requestContext.http?.sourceIp || event.headers['x-forwarded-for']);
    console.log({formData, ipInfo});
    // Prepare data for the email template
    const templateData = {
      name: formData.name,
      email: formData.email || 'NA',
      phone: formData.phone || 'NA',
      how_to_hear: formData.how_to_hear || '',
      select_package: formData.select_package || '',
      message: formData.message || 'NA',
      country: ipInfo?.country || 'NA',
      city: ipInfo?.city || 'NA',
      ip: ipInfo?.ip || 'NA',
      utm_source: formData.utm_source || '',
    };
    const contactTemplate = renderEmailTemplate(templateData);
    const subject = `Thanks for Reaching Out – We’ll Be in Touch Soon`;

    try {
      await sesSendEmail({ 
        to: [formData.email],
        sub: subject,
        body: contactTemplate
      })
    } catch (error: any) {
      console.log('Unable to send mail:', error.message,  error)
    }
   

    try {
      const client = new MongoClient(uri);
      await client.connect(); 
      const db = client.db(dbName);
      const collection = db.collection("contacts");
      const insertResult = await collection.insertOne({
        name: formData.name,
        email: formData.email,
        phone: formData.phone || '',
        message: formData.message,
        how_to_hear: formData.how_to_hear,
        select_package: formData.select_package,
        service_items: formData.service_items,
        skypeId: formData.skypeId,
        ip: ipInfo?.ip,
        country: ipInfo?.country,
        city: ipInfo?.city,
        createdAt: new Date().toISOString(),
        landing_page: formData.landing_page,
        analytic: formData.utm_source,
        origin: origin || 'http://localhost'
      });

      console.log("Inserted document ID:", insertResult.insertedId);
      await client.close();

      return {
        statusCode: 200,
        body: JSON.stringify({
          message: "Form submitted successfully",
          data: insertResult.insertedId
        }),
      };
    } catch (error: any) {
      console.error("MongoDB connection error:", error);

      return {
        statusCode: 500,
        body: JSON.stringify({ error: "Failed to connect to database", details: error.message }),
      };
    }
  }

export const handler = contactFormItobuzDesignStudio;

