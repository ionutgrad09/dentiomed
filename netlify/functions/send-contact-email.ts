import { Handler } from '@netlify/functions';
import { createClient } from '@supabase/supabase-js';

// Folosim variabilele FĂRĂ prefix VITE_ pentru Netlify Functions
// În Netlify trebuie să setezi: SUPABASE_URL și SUPABASE_ANON_KEY
const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  throw new Error('Missing Supabase environment variables. Set SUPABASE_URL and SUPABASE_ANON_KEY in Netlify.');
}

const supabase = createClient(supabaseUrl, supabaseKey);

const handler: Handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      body: 'Method Not Allowed',
    };
  }

  try {
    const { name, email, message } = JSON.parse(event.body || '{}');

    if (!name || !email || !message) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: 'Missing required fields' }),
      };
    }

    // Salvează mesajul în Supabase
    const { error: dbError } = await supabase
      .from('contact_messages')
      .insert([
        {
          name,
          email,
          message,
          status: 'unread',
        },
      ]);

    if (dbError) {
      console.error('Database error:', dbError);
      return {
        statusCode: 500,
        body: JSON.stringify({ error: 'Failed to save message' }),
      };
    }

    // TODO: Aici poți adăuga trimiterea email-ului cu SendGrid
    // Exemplu cu SendGrid (decomentează după ce ai instalat @sendgrid/mail):
    /*
    const sgMail = require('@sendgrid/mail');
    sgMail.setApiKey(process.env.SENDGRID_API_KEY);

    const msg = {
      to: 'contact@dentiomed.ro', // Email-ul tău
      from: 'noreply@dentiomed.ro', // Email verificat în SendGrid
      subject: `Mesaj nou de la ${name}`,
      text: `
        Nume: ${name}
        Email: ${email}

        Mesaj:
        ${message}
      `,
      html: `
        <h2>Mesaj nou de contact</h2>
        <p><strong>Nume:</strong> ${name}</p>
        <p><strong>Email:</strong> ${email}</p>
        <p><strong>Mesaj:</strong></p>
        <p>${message}</p>
        <hr>
        <p><small>Primit prin formularul de contact DentioMed</small></p>
      `,
    };

    await sgMail.send(msg);
    */

    return {
      statusCode: 200,
      body: JSON.stringify({
        success: true,
        message: 'Mesajul a fost trimis cu succes'
      }),
    };
  } catch (error) {
    console.error('Error:', error);
    return {
      statusCode: 500,
      body: JSON.stringify({ error: 'Internal server error' }),
    };
  }
};

export { handler };
