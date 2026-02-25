import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Typography,
  Button,
  Card,
  CardContent,
  Stack,
  Alert,
} from '@mui/material';
import {
  Phone,
  Email,
  AccessTime,
  LocationOn,
  ArrowForward,
  CalendarMonth,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import type { GlobalMessage, WorkingHours, GalleryImage } from '../lib/supabase';
import ImageCarousel from '../components/ImageCarousel';
import ParallaxSection from '../components/ParallaxSection';

const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const [globalMessage, setGlobalMessage] = useState<GlobalMessage | null>(null);
  const [workingHours, setWorkingHours] = useState<WorkingHours[]>([]);
  const [galleryImages, setGalleryImages] = useState<GalleryImage[]>([]);

  useEffect(() => {
    fetchGlobalMessage();
    fetchWorkingHours();
    fetchGalleryImages();
  }, []);

  const fetchGlobalMessage = async () => {
    const { data } = await supabase
      .from('global_messages')
      .select('*')
      .eq('is_active', true)
      .order('created_at', { ascending: false })
      .limit(1);

    if (data && data.length > 0) {
      setGlobalMessage(data[0]);
    }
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

  const getDayName = (dayOfWeek: number) => {
    const days = ['Duminică', 'Luni', 'Marți', 'Miercuri', 'Joi', 'Vineri', 'Sâmbătă'];
    return days[dayOfWeek];
  };

  return (
    <Box>
      {/* Global Message Banner */}
      {globalMessage && (
        <Alert
          severity="warning"
          sx={{
            borderRadius: 0,
            mb: 0,
          }}
        >
          {globalMessage.message}
        </Alert>
      )}

      {/* Hero Section with Parallax */}
      <ParallaxSection
        imageUrl="https://images.unsplash.com/photo-1629909615184-74f495363b67?w=1600"
        height="600px"
      >
        <Box
          sx={{
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            color: 'white',
            textAlign: 'center',
            backgroundColor: 'rgba(0,0,0,0.4)',
            px: 2,
          }}
        >
          <Typography
            variant="h1"
            sx={{
              fontSize: { xs: '2.5rem', md: '3.5rem' },
              fontWeight: 700,
              mb: 2,
              textShadow: '2px 2px 4px rgba(0,0,0,0.5)',
            }}
          >
            Bun venit la DentioMed
          </Typography>
          <Typography
            variant="h5"
            sx={{
              mb: 4,
              maxWidth: '800px',
              fontSize: { xs: '1.2rem', md: '1.5rem' },
              textShadow: '1px 1px 2px rgba(0,0,0,0.5)',
            }}
          >
            Îngrijim zâmbetul tău cu profesionalism și dedicare
          </Typography>
          <Button
            variant="contained"
            size="large"
            endIcon={<CalendarMonth />}
            onClick={() => navigate('/programare')}
            sx={{
              py: 2,
              px: 4,
              fontSize: '1.1rem',
              boxShadow: '0 4px 20px rgba(0,0,0,0.3)',
            }}
          >
            Programează-te acum
          </Button>
        </Box>
      </ParallaxSection>

      {/* Gallery Carousel */}
      <Container maxWidth="xl" sx={{ py: 8 }}>
        <Typography
          variant="h2"
          textAlign="center"
          sx={{
            mb: 6,
            fontWeight: 700,
            fontSize: { xs: '2rem', md: '2.5rem' },
            background: 'linear-gradient(45deg, #1976d2, #00bcd4)',
            backgroundClip: 'text',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}
        >
          Cabinetul Nostru
        </Typography>
        <ImageCarousel images={galleryImages} />
      </Container>

      {/* Services Section */}
      <ParallaxSection
        imageUrl="https://images.unsplash.com/photo-1606811841689-23dfddce3e95?w=1600"
        height="auto"
      >
        <Box sx={{ backgroundColor: 'rgba(255,255,255,0.95)', py: 8 }}>
          <Container maxWidth="lg">
            <Typography
              variant="h2"
              textAlign="center"
              sx={{ mb: 6, fontWeight: 700, fontSize: { xs: '2rem', md: '2.5rem' } }}
            >
              Serviciile Noastre
            </Typography>
            <Stack
              spacing={0}
              sx={{
                display: 'grid',
                gridTemplateColumns: {
                  xs: '1fr',
                  sm: 'repeat(2, 1fr)',
                  md: 'repeat(3, 1fr)',
                },
                gap: 4,
              }}
            >
              {[
                { title: 'Consultație', description: 'Examinare completă și plan de tratament personalizat', icon: '🦷' },
                { title: 'Igienizare', description: 'Curățare profesională și detartraj', icon: '✨' },
                { title: 'Tratamente', description: 'Obturații, tratamente de canal, extracții', icon: '🔧' },
                { title: 'Estetică Dentară', description: 'Albire, fațete, coroane', icon: '💎' },
                { title: 'Ortodonție', description: 'Aparat dentar fix și invizibil', icon: '😁' },
                { title: 'Implanturi', description: 'Soluții moderne pentru dinții lipsă', icon: '⚕️' },
              ].map((service, index) => (
                <Card
                  key={index}
                  sx={{
                    height: '100%',
                    transition: 'transform 0.3s ease, box-shadow 0.3s ease',
                    '&:hover': {
                      transform: 'translateY(-8px)',
                      boxShadow: '0 12px 40px rgba(0,0,0,0.15)',
                    },
                  }}
                >
                  <CardContent sx={{ textAlign: 'center', p: { xs: 3, sm: 4 } }}>
                    <Typography variant="h3" sx={{ fontSize: '3rem', mb: 2 }}>
                      {service.icon}
                    </Typography>
                    <Typography variant="h5" sx={{ mb: 2, fontWeight: 600, fontSize: { xs: '1.2rem', sm: '1.5rem' } }}>
                      {service.title}
                    </Typography>
                    <Typography variant="body1" color="text.secondary">
                      {service.description}
                    </Typography>
                  </CardContent>
                </Card>
              ))}
            </Stack>
          </Container>
        </Box>
      </ParallaxSection>

      {/* Contact & Working Hours */}
      <Box sx={{ py: 8, px: { xs: 2, md: 4 } }}>
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          spacing={4}
          sx={{ maxWidth: '1400px', mx: 'auto' }}
        >
          <Card sx={{ flex: 1, p: { xs: 2, sm: 3 } }}>
            <CardContent>
              <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 3 }}>
                <AccessTime />
                <Typography variant="h4" sx={{ fontWeight: 600, fontSize: { xs: '1.5rem', sm: '2rem' } }}>
                  Program
                </Typography>
              </Stack>
              <Stack spacing={0}>
                {workingHours.map((wh) => (
                  <Box
                    key={wh.id}
                    sx={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      py: 1.5,
                      borderBottom: '1px solid #eee',
                      flexDirection: { xs: 'column', sm: 'row' },
                      gap: { xs: 0.5, sm: 0 },
                    }}
                  >
                    <Typography fontWeight={500}>{getDayName(wh.day_of_week)}</Typography>
                    <Typography color="text.secondary">
                      {wh.is_closed ? 'Închis' : `${wh.start_time} - ${wh.end_time}`}
                    </Typography>
                  </Box>
                ))}
              </Stack>
            </CardContent>
          </Card>

          <Card sx={{ flex: 1, p: { xs: 2, sm: 3 } }}>
            <CardContent>
              <Typography variant="h4" sx={{ mb: 3, fontWeight: 600, fontSize: { xs: '1.5rem', sm: '2rem' } }}>
                Contact
              </Typography>
              <Stack spacing={3}>
                <Stack direction="row" alignItems="center" spacing={2}>
                  <Phone sx={{ color: 'primary.main', fontSize: { xs: 24, sm: 28 } }} />
                  <Box>
                    <Typography variant="body2" color="text.secondary">
                      Telefon
                    </Typography>
                    <Typography variant="h6">0740 123 456</Typography>
                  </Box>
                </Stack>
                <Stack direction="row" alignItems="center" spacing={2}>
                  <Email sx={{ color: 'primary.main', fontSize: { xs: 24, sm: 28 } }} />
                  <Box>
                    <Typography variant="body2" color="text.secondary">
                      Email
                    </Typography>
                    <Typography variant="h6">contact@dentiomed.ro</Typography>
                  </Box>
                </Stack>
                <Stack direction="row" alignItems="center" spacing={2}>
                  <LocationOn sx={{ color: 'primary.main', fontSize: { xs: 24, sm: 28 } }} />
                  <Box>
                    <Typography variant="body2" color="text.secondary">
                      Adresă
                    </Typography>
                    <Typography variant="h6">Str. Exemplu Nr. 123, București</Typography>
                  </Box>
                </Stack>
                <Button
                  variant="outlined"
                  fullWidth
                  size="large"
                  endIcon={<ArrowForward />}
                  onClick={() => navigate('/contact')}
                  sx={{ mt: 2 }}
                >
                  Trimite un mesaj
                </Button>
              </Stack>
            </CardContent>
          </Card>
        </Stack>
      </Box>

      {/* CTA Section */}
      <Box
        sx={{
          backgroundColor: 'primary.main',
          color: 'white',
          py: 8,
          px: { xs: 2, md: 4 },
          textAlign: 'center',
        }}
      >
        <Box sx={{ maxWidth: '1200px', mx: 'auto' }}>
          <Typography variant="h3" sx={{ mb: 3, fontWeight: 700, fontSize: { xs: '1.8rem', md: '2.5rem' } }}>
            Gata să îți transformi zâmbetul?
          </Typography>
          <Typography variant="h6" sx={{ mb: 4, opacity: 0.9 }}>
            Programează o consultație gratuită astăzi!
          </Typography>
          <Button
            variant="contained"
            size="large"
            onClick={() => navigate('/programare')}
            sx={{
              backgroundColor: 'white',
              color: 'primary.main',
              py: 2,
              px: 5,
              fontSize: '1.1rem',
              '&:hover': {
                backgroundColor: '#f5f5f5',
              },
            }}
          >
            Programează-te acum
          </Button>
        </Box>
      </Box>
    </Box>
  );
};

export default HomePage;
