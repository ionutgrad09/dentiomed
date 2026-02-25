import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Typography,
  Button,
  Card,
  CardContent,
  TextField,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Switch,
  FormControlLabel,
  Alert,
  Tabs,
  Tab,
  Chip,
  Stack,
  CircularProgress,
} from '@mui/material';
import {
  Delete,
  Logout,
  Add,
  Edit,
  CalendarMonth,
  Image as ImageIcon,
  Schedule,
  Message,
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import type { Appointment, WorkingHours, GalleryImage, GlobalMessage } from '../lib/supabase';
import { format } from 'date-fns';
import { ro } from 'date-fns/locale';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

const TabPanel: React.FC<TabPanelProps> = ({ children, value, index }) => {
  return (
    <div hidden={value !== index}>
      {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
    </div>
  );
};

const AdminDashboard: React.FC = () => {
  const [tabValue, setTabValue] = useState(0);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [workingHours, setWorkingHours] = useState<WorkingHours[]>([]);
  const [galleryImages, setGalleryImages] = useState<GalleryImage[]>([]);
  const [globalMessage, setGlobalMessage] = useState<GlobalMessage | null>(null);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  // Dialog states
  const [workHoursDialog, setWorkHoursDialog] = useState(false);
  const [imageDialog, setImageDialog] = useState(false);

  // Form states
  const [selectedDay, setSelectedDay] = useState<WorkingHours | null>(null);
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('18:00');
  const [isClosed, setIsClosed] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imageTitle, setImageTitle] = useState('');
  const [uploading, setUploading] = useState(false);
  const [messageText, setMessageText] = useState('');
  const [messageActive, setMessageActive] = useState(true);

  const { signOut } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchAllData();
  }, []);

  const fetchAllData = async () => {
    await Promise.all([
      fetchAppointments(),
      fetchWorkingHours(),
      fetchGalleryImages(),
      fetchGlobalMessage(),
    ]);
  };

  const fetchAppointments = async () => {
    const { data } = await supabase
      .from('appointments')
      .select('*')
      .order('appointment_date', { ascending: true });
    if (data) setAppointments(data);
  };

  const fetchWorkingHours = async () => {
    const { data } = await supabase
      .from('working_hours')
      .select('*')
      .order('day_of_week', { ascending: true });
    if (data) setWorkingHours(data);
  };

  const fetchGalleryImages = async () => {
    const { data } = await supabase
      .from('gallery_images')
      .select('*')
      .order('order_index', { ascending: true });
    if (data) setGalleryImages(data);
  };

  const fetchGlobalMessage = async () => {
    const { data } = await supabase
      .from('global_messages')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(1)
      .single();
    if (data) {
      setGlobalMessage(data);
      setMessageText(data.message);
      setMessageActive(data.is_active);
    }
  };

  const handleDeleteAppointment = async (id: string) => {
    if (!confirm('Sigur doriți să ștergeți această programare?')) return;

    const { error } = await supabase.from('appointments').delete().eq('id', id);
    if (error) {
      setError('Eroare la ștergerea programării');
    } else {
      setSuccess('Programare ștearsă cu succes');
      fetchAppointments();
    }
  };

  const handleSaveWorkingHours = async () => {
    if (!selectedDay) return;

    const { error } = await supabase
      .from('working_hours')
      .update({
        start_time: startTime,
        end_time: endTime,
        is_closed: isClosed,
      })
      .eq('id', selectedDay.id);

    if (error) {
      setError('Eroare la salvarea programului');
    } else {
      setSuccess('Program actualizat cu succes');
      setWorkHoursDialog(false);
      fetchWorkingHours();
    }
  };

  const handleAddImage = async () => {
    if (!imageFile) {
      setError('Vă rugăm selectați o imagine');
      return;
    }

    setUploading(true);

    try {
      // Upload image to Supabase Storage
      const fileExt = imageFile.name.split('.').pop();
      const fileName = `${Math.random().toString(36).substring(2)}-${Date.now()}.${fileExt}`;
      const filePath = `gallery/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('images')
        .upload(filePath, imageFile);

      if (uploadError) {
        console.error('Upload error:', uploadError);
        setError('Eroare la încărcarea imaginii. Asigurați-vă că bucket-ul "images" există în Supabase Storage.');
        setUploading(false);
        return;
      }

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('images')
        .getPublicUrl(filePath);

      // Save to database
      const maxOrder = galleryImages.length > 0
        ? Math.max(...galleryImages.map(img => img.order_index))
        : 0;

      const { error: dbError } = await supabase.from('gallery_images').insert([
        {
          url: publicUrl,
          title: imageTitle || imageFile.name,
          order_index: maxOrder + 1,
        },
      ]);

      if (dbError) {
        setError('Eroare la salvarea imaginii în baza de date');
        setUploading(false);
        return;
      }

      setSuccess('Imagine adăugată cu succes');
      setImageDialog(false);
      setImageFile(null);
      setImageTitle('');
      fetchGalleryImages();
    } catch (err) {
      console.error('Error:', err);
      setError('Eroare la adăugarea imaginii');
    }

    setUploading(false);
  };

  const handleDeleteImage = async (id: string) => {
    if (!confirm('Sigur doriți să ștergeți această imagine?')) return;

    // Get image data first to extract storage path
    const image = galleryImages.find(img => img.id === id);

    if (image) {
      // Extract file path from public URL
      // URL format: https://xxx.supabase.co/storage/v1/object/public/images/gallery/filename.jpg
      const urlParts = image.url.split('/');
      const bucketIndex = urlParts.indexOf('images');
      if (bucketIndex !== -1) {
        const filePath = urlParts.slice(bucketIndex + 1).join('/');

        // Delete from storage
        await supabase.storage
          .from('images')
          .remove([filePath]);
      }
    }

    // Delete from database
    const { error } = await supabase.from('gallery_images').delete().eq('id', id);

    if (error) {
      setError('Eroare la ștergerea imaginii');
    } else {
      setSuccess('Imagine ștearsă cu succes');
      fetchGalleryImages();
    }
  };

  const handleSaveMessage = async () => {
    if (globalMessage) {
      const { error } = await supabase
        .from('global_messages')
        .update({
          message: messageText,
          is_active: messageActive,
        })
        .eq('id', globalMessage.id);

      if (error) {
        setError('Eroare la salvarea mesajului');
      } else {
        setSuccess('Mesaj actualizat cu succes');
        fetchGlobalMessage();
      }
    } else {
      const { error } = await supabase.from('global_messages').insert([
        {
          message: messageText,
          is_active: messageActive,
        },
      ]);

      if (error) {
        setError('Eroare la salvarea mesajului');
      } else {
        setSuccess('Mesaj creat cu succes');
        fetchGlobalMessage();
      }
    }
  };

  const handleLogout = async () => {
    await signOut();
    navigate('/admin/login');
  };

  const getDayName = (dayOfWeek: number) => {
    const days = ['Duminică', 'Luni', 'Marți', 'Miercuri', 'Joi', 'Vineri', 'Sâmbătă'];
    return days[dayOfWeek];
  };

  return (
    <Box sx={{ backgroundColor: '#f5f5f5', minHeight: '100vh', py: 4 }}>
      <Container maxWidth="xl">
        {/* Header */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
          <Typography variant="h3" sx={{ fontWeight: 700 }}>
            Panou Administrare
          </Typography>
          <Button
            variant="outlined"
            startIcon={<Logout />}
            onClick={handleLogout}
            color="error"
          >
            Logout
          </Button>
        </Box>

        {/* Alerts */}
        {success && (
          <Alert severity="success" sx={{ mb: 3 }} onClose={() => setSuccess('')}>
            {success}
          </Alert>
        )}
        {error && (
          <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError('')}>
            {error}
          </Alert>
        )}

        {/* Tabs */}
        <Card sx={{ mb: 3 }}>
          <Tabs
            value={tabValue}
            onChange={(_, newValue) => setTabValue(newValue)}
            variant="scrollable"
            scrollButtons="auto"
          >
            <Tab icon={<CalendarMonth />} label="Programări" />
            <Tab icon={<Schedule />} label="Program Lucru" />
            <Tab icon={<ImageIcon />} label="Galerie" />
            <Tab icon={<Message />} label="Mesaj Global" />
          </Tabs>
        </Card>

        {/* Appointments Tab */}
        <TabPanel value={tabValue} index={0}>
          <Card>
            <CardContent>
              <Typography variant="h5" sx={{ mb: 3, fontWeight: 600 }}>
                Toate Programările
              </Typography>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell><strong>Nume</strong></TableCell>
                      <TableCell><strong>Email</strong></TableCell>
                      <TableCell><strong>Telefon</strong></TableCell>
                      <TableCell><strong>Data</strong></TableCell>
                      <TableCell><strong>Motiv</strong></TableCell>
                      <TableCell><strong>Acțiuni</strong></TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {appointments.map((apt) => (
                      <TableRow key={apt.id}>
                        <TableCell>{apt.name}</TableCell>
                        <TableCell>{apt.email}</TableCell>
                        <TableCell>{apt.phone}</TableCell>
                        <TableCell>
                          {format(new Date(apt.appointment_date), 'dd MMMM yyyy, HH:mm', { locale: ro })}
                        </TableCell>
                        <TableCell>{apt.reason}</TableCell>
                        <TableCell>
                          <IconButton
                            color="error"
                            onClick={() => handleDeleteAppointment(apt.id)}
                          >
                            <Delete />
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    ))}
                    {appointments.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={6} align="center">
                          Nu există programări
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </TabPanel>

        {/* Working Hours Tab */}
        <TabPanel value={tabValue} index={1}>
          <Card>
            <CardContent>
              <Typography variant="h5" sx={{ mb: 3, fontWeight: 600 }}>
                Program de Lucru
              </Typography>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell><strong>Zi</strong></TableCell>
                      <TableCell><strong>Program</strong></TableCell>
                      <TableCell><strong>Status</strong></TableCell>
                      <TableCell><strong>Acțiuni</strong></TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {workingHours.map((wh) => (
                      <TableRow key={wh.id}>
                        <TableCell>{getDayName(wh.day_of_week)}</TableCell>
                        <TableCell>
                          {wh.is_closed ? '-' : `${wh.start_time} - ${wh.end_time}`}
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={wh.is_closed ? 'Închis' : 'Deschis'}
                            color={wh.is_closed ? 'error' : 'success'}
                            size="small"
                          />
                        </TableCell>
                        <TableCell>
                          <IconButton
                            color="primary"
                            onClick={() => {
                              setSelectedDay(wh);
                              setStartTime(wh.start_time);
                              setEndTime(wh.end_time);
                              setIsClosed(wh.is_closed);
                              setWorkHoursDialog(true);
                            }}
                          >
                            <Edit />
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </TabPanel>

        {/* Gallery Tab */}
        <TabPanel value={tabValue} index={2}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h5" sx={{ fontWeight: 600 }}>
                  Galerie Imagini
                </Typography>
                <Button
                  variant="contained"
                  startIcon={<Add />}
                  onClick={() => setImageDialog(true)}
                >
                  Adaugă Imagine
                </Button>
              </Box>
              <Stack
                spacing={0}
                sx={{
                  display: 'grid',
                  gridTemplateColumns: {
                    xs: '1fr',
                    sm: 'repeat(2, 1fr)',
                    md: 'repeat(3, 1fr)',
                  },
                  gap: 3,
                }}
              >
                {galleryImages.map((img) => (
                  <Card key={img.id}>
                    <Box
                      component="img"
                      src={img.url}
                      alt={img.title}
                      sx={{
                        width: '100%',
                        height: 200,
                        objectFit: 'cover',
                      }}
                    />
                    <CardContent>
                      <Typography variant="body2" gutterBottom>
                        {img.title}
                      </Typography>
                      <Button
                        variant="outlined"
                        color="error"
                        size="small"
                        startIcon={<Delete />}
                        onClick={() => handleDeleteImage(img.id)}
                        fullWidth
                      >
                        Șterge
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </Stack>
            </CardContent>
          </Card>
        </TabPanel>

        {/* Global Message Tab */}
        <TabPanel value={tabValue} index={4}>
          <Card>
            <CardContent>
              <Typography variant="h5" sx={{ mb: 3, fontWeight: 600 }}>
                Mesaj Global (Banner)
              </Typography>
              <Box sx={{ mb: 3 }}>
                <TextField
                  fullWidth
                  label="Mesaj"
                  multiline
                  rows={3}
                  value={messageText}
                  onChange={(e) => setMessageText(e.target.value)}
                  sx={{ mb: 2 }}
                />
                <FormControlLabel
                  control={
                    <Switch
                      checked={messageActive}
                      onChange={(e) => setMessageActive(e.target.checked)}
                    />
                  }
                  label="Mesaj activ (vizibil pe site)"
                />
              </Box>
              <Button
                variant="contained"
                onClick={handleSaveMessage}
                size="large"
              >
                Salvează Mesaj
              </Button>
            </CardContent>
          </Card>
        </TabPanel>

        {/* Working Hours Dialog */}
        <Dialog open={workHoursDialog} onClose={() => setWorkHoursDialog(false)} maxWidth="sm" fullWidth>
          <DialogTitle>
            Editează Program - {selectedDay && getDayName(selectedDay.day_of_week)}
          </DialogTitle>
          <DialogContent>
            <Box sx={{ pt: 2 }}>
              <FormControlLabel
                control={
                  <Switch
                    checked={isClosed}
                    onChange={(e) => setIsClosed(e.target.checked)}
                  />
                }
                label="Cabinet închis"
                sx={{ mb: 3 }}
              />
              {!isClosed && (
                <Stack direction="row" spacing={2}>
                  <TextField
                    fullWidth
                    label="Ora început"
                    type="time"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    slotProps={{ inputLabel: { shrink: true } }}
                  />
                  <TextField
                    fullWidth
                    label="Ora sfârșit"
                    type="time"
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    slotProps={{ inputLabel: { shrink: true } }}
                  />
                </Stack>
              )}
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setWorkHoursDialog(false)}>Anulează</Button>
            <Button onClick={handleSaveWorkingHours} variant="contained">
              Salvează
            </Button>
          </DialogActions>
        </Dialog>

        {/* Image Upload Dialog */}
        <Dialog open={imageDialog} onClose={() => setImageDialog(false)} maxWidth="sm" fullWidth>
          <DialogTitle>Adaugă Imagine Nouă</DialogTitle>
          <DialogContent>
            <Box sx={{ pt: 2 }}>
              <Button
                variant="outlined"
                component="label"
                fullWidth
                sx={{ mb: 2, py: 2 }}
              >
                {imageFile ? imageFile.name : 'Selectează Imagine (JPG, PNG)'}
                <input
                  type="file"
                  hidden
                  accept="image/png,image/jpeg,image/jpg"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      setImageFile(file);
                    }
                  }}
                />
              </Button>
              {imageFile && (
                <Alert severity="info" sx={{ mb: 2 }}>
                  Fișier selectat: {imageFile.name} ({(imageFile.size / 1024 / 1024).toFixed(2)} MB)
                </Alert>
              )}
              <TextField
                fullWidth
                label="Titlu (opțional)"
                value={imageTitle}
                onChange={(e) => setImageTitle(e.target.value)}
                placeholder="Descriere imagine..."
              />
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => {
              setImageDialog(false);
              setImageFile(null);
              setImageTitle('');
            }}>
              Anulează
            </Button>
            <Button
              onClick={handleAddImage}
              variant="contained"
              disabled={!imageFile || uploading}
            >
              {uploading ? <CircularProgress size={24} /> : 'Încarcă'}
            </Button>
          </DialogActions>
        </Dialog>
      </Container>
    </Box>
  );
};

export default AdminDashboard;
