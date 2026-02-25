import { Handler, schedule } from '@netlify/functions';
import { createClient } from '@supabase/supabase-js';

// Folosim variabilele FĂRĂ prefix VITE_ pentru Netlify Functions
const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  throw new Error('Missing Supabase environment variables. Set SUPABASE_URL and SUPABASE_ANON_KEY in Netlify.');
}

const supabase = createClient(supabaseUrl, supabaseKey);

// This function should be triggered by a scheduled job (e.g., every hour)
// You can set this up in Netlify as a scheduled function or use a cron job service

const handler: Handler = async (event) => {
  try {
    const now = new Date();
    const oneDayFromNow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    const twoHoursFromNow = new Date(now.getTime() + 2 * 60 * 60 * 1000);

    // Get appointments that need 24-hour reminder
    const { data: oneDayAppointments } = await supabase
      .from('appointments')
      .select('*')
      .gte('appointment_date', oneDayFromNow.toISOString())
      .lt('appointment_date', new Date(oneDayFromNow.getTime() + 60 * 60 * 1000).toISOString());

    // Get appointments that need 2-hour reminder
    const { data: twoHourAppointments } = await supabase
      .from('appointments')
      .select('*')
      .gte('appointment_date', twoHoursFromNow.toISOString())
      .lt('appointment_date', new Date(twoHoursFromNow.getTime() + 60 * 60 * 1000).toISOString());

    // Send 24-hour reminders
    if (oneDayAppointments) {
      for (const appointment of oneDayAppointments) {
        await sendReminderEmail(appointment, '24 de ore');
      }
    }

    // Send 2-hour reminders
    if (twoHourAppointments) {
      for (const appointment of twoHourAppointments) {
        await sendReminderEmail(appointment, '2 ore');
      }
    }

    return {
      statusCode: 200,
      body: JSON.stringify({
        success: true,
        oneDayReminders: oneDayAppointments?.length || 0,
        twoHourReminders: twoHourAppointments?.length || 0,
      }),
    };
  } catch (error) {
    console.error('Error sending reminders:', error);
    return {
      statusCode: 500,
      body: JSON.stringify({ error: 'Failed to send reminders' }),
    };
  }
};

async function sendReminderEmail(appointment: any, timeframe: string) {
  console.log(`Sending ${timeframe} reminder to ${appointment.email}`);

  // Example with SendGrid (you need to install @sendgrid/mail and set SENDGRID_API_KEY)
  /*
  const sgMail = require('@sendgrid/mail');
  sgMail.setApiKey(process.env.SENDGRID_API_KEY);

  const appointmentDate = new Date(appointment.appointment_date);
  const formattedDate = appointmentDate.toLocaleDateString('ro-RO', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  const msg = {
    to: appointment.email,
    from: 'noreply@dentiomed.ro',
    subject: `Reminder: Programare în ${timeframe} la DentioMed`,
    text: `
      Bună ${appointment.name},

      Aceasta este o confirmare automată că aveți o programare la cabinetul DentioMed în ${timeframe}.

      Detalii programare:
      Data și ora: ${formattedDate}
      Motiv: ${appointment.reason}

      Vă rugăm să ajungeți cu 5 minute înainte.

      Pentru anulare sau reprogramare, vă rugăm să ne contactați la: 0740 123 456

      Cu stimă,
      Echipa DentioMed
    `,
    html: `
      <h2>Reminder Programare</h2>
      <p>Bună ${appointment.name},</p>
      <p>Aceasta este o confirmare automată că aveți o programare la cabinetul DentioMed în <strong>${timeframe}</strong>.</p>

      <h3>Detalii programare:</h3>
      <ul>
        <li><strong>Data și ora:</strong> ${formattedDate}</li>
        <li><strong>Motiv:</strong> ${appointment.reason}</li>
      </ul>

      <p>Vă rugăm să ajungeți cu 5 minute înainte.</p>
      <p>Pentru anulare sau reprogramare, vă rugăm să ne contactați la: <strong>0740 123 456</strong></p>

      <p>Cu stimă,<br>Echipa DentioMed</p>
    `,
  };

  await sgMail.send(msg);
  */
}

// Export for scheduled execution
export { handler };

// Optionally, you can use Netlify's scheduled functions feature
// export const handler = schedule("0 * * * *", mainHandler); // Run every hour
