import nodemailer from "nodemailer";
import { SESClient, SendRawEmailCommand } from "@aws-sdk/client-ses";
import Mail from "nodemailer/lib/mailer";

// Create SES client
const sesClient = new SESClient({
  region: "ap-south-1", // AWS SES region
  credentials: {
    accessKeyId: process.env.A_KEY ?? "",
    secretAccessKey: process.env.S_KEY ?? "",
  },
});

// Create a custom SES transport
const sesTransport = {
  name: "ses-transport",
  version: "1.0.0",
  send: async (mail: any, callback: any) => {
    try {
      const message = await mail.message.build();
      const rawEmail = message.toString("ascii");

      const command = new SendRawEmailCommand({
        RawMessage: { Data: Buffer.from(rawEmail) },
      });

      const response = await sesClient.send(command);
      callback(null, { messageId: response.MessageId });
    } catch (error) {
      console.error("Error sending email:", error);
      callback(error);
    }
  },
};

// Create the transporter with the custom transport
const transporter = nodemailer.createTransport(sesTransport);

export const sendMail = async ({
  to,
  subject,
  html,
  from,
  replyTo,
  attachments,
}: {
  to: string;
  subject: string;
  html: string;
  from: string;
  replyTo?: string;
  attachments?: Mail.Attachment[];
}) => {
  return new Promise((res, rej) => {
    const mailOptions: Mail.Options = {
      from,
      to: to,
      replyTo: replyTo ? replyTo : from,
      subject: subject,
      html,
      attachments,
    };

    transporter.sendMail(mailOptions, (error, info) => {
      if (error) {
        console.log(error);
        rej(error.message);
      } else {
        console.log("Email sent: " + info.messageId);
        res(info);
      }
    });
  });
};
