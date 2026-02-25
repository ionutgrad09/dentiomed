import React, { useState } from 'react';
import {
  Box,
  Typography,
  TextField,
  Button,
  Card,
  Stack,
  Alert,
  CircularProgress,
} from '@mui/material';
import { Email, Phone, LocationOn, Send } from '@mui/icons-material';

const ContactPage: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // Call Netlify function to send email
      const response = await fetch('/.netlify/functions/send-contact-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name,
          email,
          message,
        }),
      });

      if (response.ok) {
        setSuccess(true);
        setName('');
        setEmail('');
        setMessage('');
      } else {
        setError('A apărut o eroare. Vă rugăm încercați din nou.');
      }
    } catch (err) {
      setError('A apărut o eroare. Vă rugăm încercați din nou.');
    }

    setLoading(false);
  };

  return (
    <Box sx={{ backgroundColor: '#f5f5f5', minHeight: '100vh', py: 8, px: { xs: 2, md: 4 } }}>
      <Box sx={{ maxWidth: '1400px', mx: 'auto' }}>
        <Typography
          variant="h2"
          textAlign="center"
          sx={{
            mb: 6,
            fontWeight: 700,
            fontSize: { xs: '2rem', sm: '2.5rem', md: '3rem' },
            background: 'linear-gradient(45deg, #1976d2, #00bcd4)',
            backgroundClip: 'text',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}
        >
          Contactează-ne
        </Typography>

        <Stack
          direction={{ xs: 'column', md: 'row' }}
          spacing={4}
        >
          <Card sx={{ flex: 1, p: { xs: 2, sm: 4 } }}>
            <Typography variant="h4" sx={{ mb: 3, fontWeight: 600, fontSize: { xs: '1.5rem', sm: '2rem' } }}>
              Trimite-ne un mesaj
            </Typography>

            {success && (
              <Alert severity="success" sx={{ mb: 3 }}>
                Mesajul a fost trimis cu succes! Vă vom răspunde în cel mai scurt timp.
              </Alert>
            )}

            {error && (
              <Alert severity="error" sx={{ mb: 3 }}>
                {error}
              </Alert>
            )}

            <form onSubmit={handleSubmit}>
              <Stack spacing={3}>
                <TextField
                  fullWidth
                  label="Nume"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />

                <TextField
                  fullWidth
                  label="Email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />

                <TextField
                  fullWidth
                  label="Mesaj"
                  multiline
                  rows={6}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  required
                />

                <Button
                  type="submit"
                  variant="contained"
                  size="large"
                  fullWidth
                  disabled={loading}
                  endIcon={loading ? <CircularProgress size={20} /> : <Send />}
                  sx={{ py: 2, fontSize: '1.1rem' }}
                >
                  Trimite mesaj
                </Button>
              </Stack>
            </form>
          </Card>

          <Card sx={{ flex: 1, p: { xs: 2, sm: 4 } }}>
            <Typography variant="h4" sx={{ mb: 3, fontWeight: 600, fontSize: { xs: '1.5rem', sm: '2rem' } }}>
              Informații contact
            </Typography>

            <Stack spacing={3}>
              <Stack direction="row" spacing={2}>
                <Phone sx={{ mt: 0.5, color: 'primary.main', fontSize: { xs: 24, sm: 28 } }} />
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 600, mb: 0.5 }}>
                    Telefon
                  </Typography>
                  <Typography variant="body1" color="text.secondary">
                    0740 123 456
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                    Luni - Vineri: 9:00 - 18:00
                  </Typography>
                </Box>
              </Stack>

              <Stack direction="row" spacing={2}>
                <Email sx={{ mt: 0.5, color: 'primary.main', fontSize: { xs: 24, sm: 28 } }} />
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 600, mb: 0.5 }}>
                    Email
                  </Typography>
                  <Typography variant="body1" color="text.secondary">
                    contact@dentiomed.ro
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                    Răspundem în maxim 24 ore
                  </Typography>
                </Box>
              </Stack>

              <Stack direction="row" spacing={2}>
                <LocationOn sx={{ mt: 0.5, color: 'primary.main', fontSize: { xs: 24, sm: 28 } }} />
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 600, mb: 0.5 }}>
                    Adresă
                  </Typography>
                  <Typography variant="body1" color="text.secondary">
                    Str. Exemplu Nr. 123
                  </Typography>
                  <Typography variant="body1" color="text.secondary">
                    București, Sector 1
                  </Typography>
                  <Typography variant="body1" color="text.secondary">
                    010101, România
                  </Typography>
                </Box>
              </Stack>
            </Stack>

            <Box
              sx={{
                mt: 4,
                p: 3,
                backgroundColor: 'primary.main',
                color: 'white',
                borderRadius: 2,
                textAlign: 'center',
              }}
            >
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 1 }}>
                Program urgențe
              </Typography>
              <Typography variant="body2">
                Pentru urgențe în afara programului,
                vă rugăm sunați la numărul de telefon.
              </Typography>
            </Box>
          </Card>
        </Stack>
      </Box>
    </Box>
  );
};

export default ContactPage;
