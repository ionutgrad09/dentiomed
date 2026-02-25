import React, { useState, useEffect } from 'react';
import {
  Box,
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
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { DateCalendar } from '@mui/x-date-pickers/DateCalendar';
import { CalendarMonth, CheckCircle } from '@mui/icons-material';
import { supabase } from '../lib/supabase';
import type { WorkingHours } from '../lib/supabase';
import { format, addDays, parse, isBefore, startOfDay } from 'date-fns';
import { ro } from 'date-fns/locale';

const AppointmentPage: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [reason, setReason] = useState('');
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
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
    if (selectedDate && workingHours.length > 0) {
      fetchAvailableSlots(format(selectedDate, 'yyyy-MM-dd'));
    }
  }, [selectedDate, workingHours]);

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
      currentTime = new Date(currentTime.getTime() + 30 * 60000);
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

  const shouldDisableDate = (date: Date) => {
    // Disable date în trecut
    if (isBefore(startOfDay(date), startOfDay(new Date()))) {
      return true;
    }

    // Disable date peste 30 zile
    const maxDate = addDays(new Date(), 30);
    if (date > maxDate) {
      return true;
    }

    const dayOfWeek = date.getDay();
    const workHours = workingHours.find((wh) => wh.day_of_week === dayOfWeek);

    // Disable dacă cabinetul e închis
    if (!workHours || workHours.is_closed) {
      return true;
    }

    return false;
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

    const dateStr = format(selectedDate, 'yyyy-MM-dd');
    const appointmentDateTime = `${dateStr}T${selectedTime}:00`;

    // Check if slot is still available
    const { data: existing } = await supabase
      .from('appointments')
      .select('id')
      .eq('appointment_date', appointmentDateTime)
      .single();

    if (existing) {
      setError('Acest slot a fost deja rezervat. Vă rugăm selectați alt slot.');
      setLoading(false);
      fetchAvailableSlots(dateStr);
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
    setSelectedDate(null);
    setSelectedTime('');
  };

  if (success) {
    return (
      <Box sx={{ py: 8, px: { xs: 2, md: 4 }, minHeight: '100vh', backgroundColor: '#f5f5f5', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Card sx={{ textAlign: 'center', p: 6, maxWidth: 600 }}>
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
      </Box>
    );
  }

  return (
    <Box sx={{ backgroundColor: '#f5f5f5', minHeight: '100vh', py: 8, px: { xs: 2, md: 4 } }}>
      <Box sx={{ maxWidth: '1200px', mx: 'auto' }}>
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
                direction={{ xs: 'column', md: 'row' }}
                spacing={3}
                sx={{ alignItems: { md: 'flex-start' } }}
              >
                <Box sx={{ flex: 1, width: '100%' }}>
                  <Typography variant="subtitle1" sx={{ mb: 1, fontWeight: 600 }}>
                    Selectează data *
                  </Typography>
                  <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={ro}>
                    <DateCalendar
                      value={selectedDate}
                      onChange={(newDate: Date | null) => {
                        setSelectedDate(newDate);
                        setSelectedTime('');
                      }}
                      shouldDisableDate={shouldDisableDate}
                      minDate={new Date()}
                      maxDate={addDays(new Date(), 30)}
                      sx={{
                        width: '100%',
                        maxWidth: '100%',
                        border: '1px solid',
                        borderColor: 'divider',
                        borderRadius: 2,
                        '& .MuiPickersDay-root': {
                          borderRadius: 2,
                          fontSize: '0.95rem',
                        },
                        '& .Mui-selected': {
                          backgroundColor: 'primary.main',
                          fontWeight: 600,
                        },
                        '& .MuiPickersDay-today': {
                          border: '2px solid',
                          borderColor: 'primary.main',
                        },
                      }}
                    />
                  </LocalizationProvider>
                </Box>

                <FormControl fullWidth required disabled={!selectedDate} sx={{ flex: 1 }}>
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
      </Box>
    </Box>
  );
};

export default AppointmentPage;
