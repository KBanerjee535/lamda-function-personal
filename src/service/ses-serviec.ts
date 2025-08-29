import { SESClient, SendEmailCommand } from '@aws-sdk/client-ses';

// Create SES client with proper configuration
const sesClient = new SESClient({
  region: "ap-south-1", // AWS SES region
  credentials: {
    accessKeyId: process.env.A_KEY ?? "",
    secretAccessKey: process.env.S_KEY ?? "",
  },
});

const sesSendEmail = async ({ to, sub, body, source }: { to: string[], sub: string, body: string, source?: string }) => {
  try {
    const params = {
      Destination: {
        ToAddresses: to,
      },
      Message: {
        Subject: { Data: sub },
         Body: {
          Html: { 
            Data: body
          },
        },
      },
      Source: source ? source : 'Design Studio UI/UX <hello@designstudiouiux.com>',
    };

    const command = new SendEmailCommand(params);
    const result = await sesClient.send(command);
    console.log('Email sent successfully:', result.MessageId);
    return result;
  } catch (error) {
    console.error('Error sending email:', error);
    throw error;
  }
};

export { sesSendEmail };