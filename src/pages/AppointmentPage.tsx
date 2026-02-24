import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Typography,
  TextField,
  Button,
  Card,
  Stack,
  Alert,
  CircularProgress,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from '@mui/material';
import { CalendarMonth, CheckCircle } from '@mui/icons-material';
import { supabase } from '../lib/supabase';
import type { WorkingHours } from '../lib/supabase';
import { format, addDays, parse, isBefore } from 'date-fns';
import { ro } from 'date-fns/locale';

const AppointmentPage: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [reason, setReason] = useState('');
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [availableSlots, setAvailableSlots] = useState<string[]>([]);
  const [workingHours, setWorkingHours] = useState<WorkingHours[]>([]);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchWorkingHours();
  }, []);

  useEffect(() => {
    if (selectedDate) {
      fetchAvailableSlots(selectedDate);
    }
  }, [selectedDate]);

  const fetchWorkingHours = async () => {
    const { data } = await supabase
      .from('working_hours')
      .select('*')
      .order('day_of_week', { ascending: true });
    if (data) setWorkingHours(data);
  };

  const fetchAvailableSlots = async (date: string) => {
    const dayOfWeek = new Date(date).getDay();
    const workHours = workingHours.find((wh) => wh.day_of_week === dayOfWeek);

    if (!workHours || workHours.is_closed) {
      setAvailableSlots([]);
      return;
    }

    // Generate time slots (every 30 minutes)
    const slots: string[] = [];
    const startTime = parse(workHours.start_time, 'HH:mm', new Date());
    const endTime = parse(workHours.end_time, 'HH:mm', new Date());

    let currentTime = startTime;
    while (isBefore(currentTime, endTime)) {
      slots.push(format(currentTime, 'HH:mm'));
      currentTime = new Date(currentTime.getTime() + 30 * 60000); // Add 30 minutes
    }

    // Fetch already booked appointments
    const { data: appointments } = await supabase
      .from('appointments')
      .select('appointment_date')
      .gte('appointment_date', `${date}T00:00:00`)
      .lt('appointment_date', `${date}T23:59:59`);

    const bookedTimes = appointments?.map((apt) =>
      format(new Date(apt.appointment_date), 'HH:mm')
    ) || [];

    const available = slots.filter((slot) => !bookedTimes.includes(slot));
    setAvailableSlots(available);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!name || !email || !phone || !selectedDate || !selectedTime || !reason) {
      setError('Toate câmpurile sunt obligatorii');
      setLoading(false);
      return;
    }

    const appointmentDateTime = `${selectedDate}T${selectedTime}:00`;

    // Check if slot is still available
    const { data: existing } = await supabase
      .from('appointments')
      .select('id')
      .eq('appointment_date', appointmentDateTime)
      .single();

    if (existing) {
      setError('Acest slot a fost deja rezervat. Vă rugăm selectați alt slot.');
      setLoading(false);
      fetchAvailableSlots(selectedDate);
      return;
    }

    const { error: insertError } = await supabase
      .from('appointments')
      .insert([
        {
          name,
          email,
          phone,
          reason,
          appointment_date: appointmentDateTime,
        },
      ]);

    if (insertError) {
      setError('A apărut o eroare. Vă rugăm încercați din nou.');
      setLoading(false);
      return;
    }

    setSuccess(true);
    setLoading(false);

    // Reset form
    setName('');
    setEmail('');
    setPhone('');
    setReason('');
    setSelectedDate('');
    setSelectedTime('');
  };

  // Generate next 30 days for date selection
  const getAvailableDates = () => {
    const dates: string[] = [];
    for (let i = 0; i < 30; i++) {
      const date = addDays(new Date(), i);
      dates.push(format(date, 'yyyy-MM-dd'));
    }
    return dates;
  };

  if (success) {
    return (
      <Container maxWidth="md" sx={{ py: 8 }}>
        <Card sx={{ textAlign: 'center', p: 6 }}>
          <CheckCircle sx={{ fontSize: 80, color: 'success.main', mb: 3 }} />
          <Typography variant="h3" sx={{ mb: 2, fontWeight: 700 }}>
            Programare confirmată!
          </Typography>
          <Typography variant="h6" sx={{ mb: 4, color: 'text.secondary' }}>
            Veți primi un email de confirmare și reminder-uri înainte de programare.
          </Typography>
          <Button
            variant="contained"
            size="large"
            onClick={() => setSuccess(false)}
          >
            Programare nouă
          </Button>
        </Card>
      </Container>
    );
  }

  return (
    <Box sx={{ backgroundColor: '#f5f5f5', minHeight: '100vh', py: 8 }}>
      <Container maxWidth="md">
        <Card sx={{ p: { xs: 2, sm: 4 } }}>
          <Box sx={{ textAlign: 'center', mb: 4 }}>
            <CalendarMonth sx={{ fontSize: 60, color: 'primary.main', mb: 2 }} />
            <Typography variant="h3" sx={{ fontWeight: 700, mb: 2, fontSize: { xs: '2rem', sm: '3rem' } }}>
              Programare Online
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Completați formularul pentru a vă programa la cabinet
            </Typography>
          </Box>

          {error && (
            <Alert severity="error" sx={{ mb: 3 }}>
              {error}
            </Alert>
          )}

          <form onSubmit={handleSubmit}>
            <Stack spacing={3}>
              <TextField
                fullWidth
                label="Nume complet"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />

              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                spacing={3}
              >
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
                  label="Telefon"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                />
              </Stack>

              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                spacing={3}
              >
                <FormControl fullWidth required>
                  <InputLabel>Selectează data</InputLabel>
                  <Select
                    value={selectedDate}
                    label="Selectează data"
                    onChange={(e) => {
                      setSelectedDate(e.target.value);
                      setSelectedTime('');
                    }}
                  >
                    {getAvailableDates().map((date) => {
                      const dayOfWeek = new Date(date).getDay();
                      const workHours = workingHours.find((wh) => wh.day_of_week === dayOfWeek);
                      const isWorkDay = workHours && !workHours.is_closed;

                      return (
                        <MenuItem
                          key={date}
                          value={date}
                          disabled={!isWorkDay}
                        >
                          {format(new Date(date), 'dd MMMM yyyy (EEEE)', { locale: ro })}
                          {!isWorkDay && ' - Închis'}
                        </MenuItem>
                      );
                    })}
                  </Select>
                </FormControl>

                <FormControl fullWidth required disabled={!selectedDate}>
                  <InputLabel>Selectează ora</InputLabel>
                  <Select
                    value={selectedTime}
                    label="Selectează ora"
                    onChange={(e) => setSelectedTime(e.target.value)}
                  >
                    {availableSlots.length === 0 && selectedDate && (
                      <MenuItem disabled>Nu există sloturi disponibile</MenuItem>
                    )}
                    {availableSlots.map((slot) => (
                      <MenuItem key={slot} value={slot}>
                        {slot}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Stack>

              <TextField
                fullWidth
                label="Motivul programării"
                multiline
                rows={4}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                required
                placeholder="Descrieți pe scurt motivul pentru care doriți să vă programați..."
              />

              <Button
                type="submit"
                variant="contained"
                size="large"
                fullWidth
                disabled={loading}
                sx={{ py: 2, fontSize: '1.1rem' }}
              >
                {loading ? <CircularProgress size={24} /> : 'Confirmă programarea'}
              </Button>
            </Stack>
          </form>
        </Card>
      </Container>
    </Box>
  );
};

export default AppointmentPage;
