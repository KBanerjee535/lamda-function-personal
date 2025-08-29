import { SESClient, SendEmailCommand } from '@aws-sdk/client-ses';

// Create SES client with proper configuration
const sesClient = new SESClient({
  region: "ap-south-1", // AWS SES region
  credentials: {
    accessKeyId: process.env.A_KEY ?? "",
    secretAccessKey: process.env.S_KEY ?? "",
  },
});

const sendEmail = async () => {
  try {
    const params = {
      Destination: {
        ToAddresses: ['prosenjit@itobuz.com'],
      },
      Message: {
        Subject: { Data: 'Hello from SES' },
        Body: {
          Text: { Data: 'This is a test email from SES in production.' },
          Html: { 
            Data: `
              <!DOCTYPE html>
              <html>
              <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>Test Email</title>
                
              </head>
              <body>
                <h1>Hello</h1>
              </body>
              </html>
            `
          },
        },
      },
      Source: 'Design Studio UI/UX <info@designstudiouiux.com>',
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

export { sendEmail };