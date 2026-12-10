'use strict';

const { SESClient, SendEmailCommand } = require('@aws-sdk/client-ses');

const sesClient = new SESClient({ region: 'us-east-1' });

const headers = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Content-Type': 'application/json'
};

module.exports.sendEmail = async (event) => {
  // Handle preflight OPTIONS request
  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers, body: '' };
  }

  try {
    const body = JSON.parse(event.body);
    const { name, email, subject, message } = body;

    // Validation
    if (!name || !email || !message) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({
          success: false,
          error: 'Missing required fields: name, email, message'
        })
      };
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({
          success: false,
          error: 'Invalid email format'
        })
      };
    }

    const toEmail = process.env.CONTACT_EMAIL || 'hector.martinez.telecom@gmail.com';
    const emailSubject = subject || `Nuevo mensaje de contacto de ${name}`;

    const emailParams = {
      Source: toEmail, // Must be verified in SES
      Destination: {
        ToAddresses: [toEmail]
      },
      ReplyToAddresses: [email],
      Message: {
        Subject: {
          Data: emailSubject,
          Charset: 'UTF-8'
        },
        Body: {
          Html: {
            Data: `
              <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                <h2 style="color: #00d4ff; border-bottom: 2px solid #00d4ff; padding-bottom: 10px;">
                  Nuevo mensaje de contacto
                </h2>
                <div style="background: #f5f5f5; padding: 20px; border-radius: 8px; margin: 20px 0;">
                  <p><strong>Nombre:</strong> ${name}</p>
                  <p><strong>Email:</strong> <a href="mailto:${email}">${email}</a></p>
                  ${subject ? `<p><strong>Asunto:</strong> ${subject}</p>` : ''}
                </div>
                <div style="background: #ffffff; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px;">
                  <h3 style="margin-top: 0;">Mensaje:</h3>
                  <p style="white-space: pre-wrap;">${message}</p>
                </div>
                <p style="color: #888; font-size: 12px; margin-top: 20px;">
                  Este mensaje fue enviado desde el formulario de contacto de hmartinez.info
                </p>
              </div>
            `,
            Charset: 'UTF-8'
          },
          Text: {
            Data: `
Nuevo mensaje de contacto

Nombre: ${name}
Email: ${email}
${subject ? `Asunto: ${subject}` : ''}

Mensaje:
${message}

---
Enviado desde hmartinez.info
            `,
            Charset: 'UTF-8'
          }
        }
      }
    };

    const command = new SendEmailCommand(emailParams);
    await sesClient.send(command);

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        success: true,
        message: 'Email sent successfully'
      })
    };

  } catch (error) {
    console.error('Error sending email:', error);

    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({
        success: false,
        error: 'Failed to send email. Please try again later.'
      })
    };
  }
};
