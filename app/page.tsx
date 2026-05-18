"use client";

import React, { useState, useEffect } from 'react';
import {
  Typography,
  Button,
  Container,
  Grid,
  Card,
  CardContent,
  Box,
  Divider,
  IconButton,
  FormControl,
  InputLabel,
  Select,
  MenuItem
} from '@mui/material';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import FavoriteIcon from '@mui/icons-material/Favorite';
import PublicIcon from '@mui/icons-material/Public';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import Image from 'next/image';

// Suas importações de imagens
import Logo1 from '../public/images/Logo1.jpeg';
import Logo2 from '../public/images/Logo2.jpeg';
import Logo3 from '../public/images/Logo3.jpeg';
import Logo4 from '../public/images/Logo4.jpeg';
import Logo5 from '../public/images/Logo5.jpeg';
import Logo6 from '../public/images/Logo6.jpeg';
import Logo7 from '../public/images/Logo7.jpeg';
import Logo8 from '../public/images/Logo8.jpeg';
import Logo9 from '../public/images/Logo9.jpeg';
import Logo10 from '../public/images/Logo10.jpeg';
import Logo11 from '../public/images/Logo11.jpeg';
import Logo12 from '../public/images/lOGO12.jpeg';

export default function Home() {
  const whatsappNumber = process.env.NEXT_PUBLIC_WPP_NUMBER;
  const whatsappMessage = encodeURIComponent("Olá Rê! Vim pelo site e gostaria de pedir as empanadas congeladas.");
  const whatsappLink = `https://wa.me/${whatsappNumber}?text=${whatsappMessage}`;

  const empanadasSalgadas = [
    { id: 1, name: "Tradicional (Carne)", desc: "Carne moída, fatia de ovo e azeitona." },
    { id: 2, name: "Carne com Passas", desc: "Carne moída, uva passa, azeitona e fatia de ovo." },
    { id: 3, name: "Carne com Queijo", desc: "Carne moída, queijo mussarela, fatia de ovo e azeitona." },
    { id: 4, name: "Frango", desc: "Frango desfiado, azeitona e fatia de ovo." },
    { id: 5, name: "Caprese", desc: "Queijo mussarela, tomate e manjericão fresco." },
    { id: 6, name: "Grão de Bico (Massa Integral)", desc: "Grão de bico, cenoura e cebola." },
  ];

  const empanadasDoces = [
    { id: 7, name: "Strudel", desc: "Maçã, uva passa, canela e açúcar." },
    { id: 8, name: "Doce de Leite", desc: "O clássico e irresistível doce de leite argentino." },
  ];

  const colorPrimaryAccent = "#9f6060";
  const colorPrimaryPurple = "#423f66";

  const carouselImages = [Logo1, Logo2, Logo3, Logo4, Logo5, Logo6, Logo7, Logo8, Logo9, Logo10, Logo11, Logo12];
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentImageIndex((prevIndex) =>
        prevIndex === carouselImages.length - 1 ? 0 : prevIndex + 1
      );
    }, 3000);
    return () => clearInterval(interval);
  }, [carouselImages.length]);

  const scrollToDiferenciais = () => {
    const section = document.getElementById('diferenciais');
    if (section) {
      section.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const deliveryRegions = [
    { name: "Paranoá / Itapoã", price: "Grátis" },
    { name: "Lago Norte / Taquari", price: "R$ 15,00" },
    { name: "Lago Sul / Jardim Botânico", price: "R$ 20,00" },
    { name: "Plano Piloto (Asa Norte/Sul)", price: "R$ 30,00" },
    { name: "Sudoeste / Cruzeiro / Octogonal", price: "R$ 35,00" },
    { name: "Guará / Águas Claras / Vicente Pires", price: "R$ 45,00" },
    { name: "Taguatinga / Ceilândia / Samambaia", price: "R$ 55,00" },
    { name: "Outra Região", price: "A consultar no WhatsApp" }
  ];

  const [selectedRegion, setSelectedRegion] = useState("");
  const selectedDeliveryPrice = deliveryRegions.find(r => r.name === selectedRegion)?.price;

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>

      <Box
        sx={{
          position: 'relative',
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          overflow: 'hidden',
        }}
      >
        {carouselImages.map((image, index) => (
          <Image
            key={index}
            src={image}
            alt={`Background Empanadas ${index + 1}`}
            fill
            style={{
              objectFit: 'cover',
              zIndex: 0,
              opacity: currentImageIndex === index ? 1 : 0,
              transition: 'opacity 1.5s ease-in-out'
            }}
            priority={index === 0}
          />
        ))}

        <Box
          sx={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.6)',
            zIndex: 1,
          }}
        />

        <Container maxWidth="md" sx={{ flexGrow: 1, display: 'flex', alignItems: 'center', zIndex: 2, pt: { xs: 8, md: 12 }, pb: { xs: 4, md: 6 } }}>
          <Grid container spacing={6} sx={{ alignItems: 'center', textAlign: 'center', width: '100%' }}>
            <Grid size={12}>
              <Typography variant="h2" component="h1" sx={{ fontWeight: 900, mb: 3, color: '#fff', fontSize: { xs: '2.5rem', md: '4.5rem' } }}>
                Empanadas da Rê
              </Typography>
              <Typography variant="h4" component="h2" sx={{ fontWeight: 700, mb: 3, color: '#fff', fontSize: { xs: '1.5rem', md: '2rem' } }}>
                A autêntica empanada argentina, pronta para o seu forno.
              </Typography>
              <Typography variant="h6" sx={{ color: 'grey.300', mb: 6, fontWeight: 400, maxWidth: '800px', mx: 'auto' }}>
                Massa leve, recheio generoso e uma verdadeira receita de família. <strong>Entregamos congeladas</strong> para você assar facilmente em casa e saborear quentinha a qualquer momento!
              </Typography>
              <Button
                variant="contained"
                size="large"
                startIcon={<WhatsAppIcon />}
                href={whatsappLink}
                target="_blank"
                sx={{
                  bgcolor: '#25D366',
                  '&:hover': { bgcolor: '#1DA851' },
                  borderRadius: 8,
                  py: 1.5,
                  px: 4,
                  textTransform: 'none',
                  fontSize: '1.2rem',
                  fontWeight: 'bold'
                }}
              >
                Fazer Pedido pelo WhatsApp
              </Button>
            </Grid>
          </Grid>
        </Container>

        <Box sx={{ textAlign: 'center', mt: 4, zIndex: 2, pb: 4 }}>
          <IconButton
            onClick={scrollToDiferenciais}
            sx={{
              color: '#fff',
              animation: 'bounce 2s infinite',
              '@keyframes bounce': {
                '0%, 20%, 50%, 80%, 100%': { transform: 'translateY(0)' },
                '40%': { transform: 'translateY(-15px)' },
                '60%': { transform: 'translateY(-7px)' }
              }
            }}
          >
            <KeyboardArrowDownIcon sx={{ fontSize: 40 }} />
          </IconButton>
        </Box>
      </Box>

      <Box id="diferenciais" sx={{ py: 10, bgcolor: 'white' }}>
        <Container maxWidth="lg">
          <Grid container spacing={4} sx={{ textAlign: 'center' }}>
            <Grid size={{ xs: 12, md: 4 }}>
              <Box sx={{ p: 4, bgcolor: 'grey.50', borderRadius: 4, height: '100%' }}>
                <FavoriteIcon sx={{ fontSize: 48, color: 'error.main', mb: 2 }} />
                <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 1, color: colorPrimaryAccent }}>Receita de Família</Typography>
                <Typography variant="body1" color="text.secondary">
                  Uma herança repassada por gerações. Feitas à mão pela Rê com temperos frescos e muito amor.
                </Typography>
              </Box>
            </Grid>
            <Grid size={{ xs: 12, md: 4 }}>
              <Box sx={{ p: 4, bgcolor: 'grey.50', borderRadius: 4, height: '100%' }}>
                <PublicIcon sx={{ fontSize: 48, color: colorPrimaryPurple, mb: 2 }} />
                <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 1, color: colorPrimaryAccent }}>Tradição Argentina</Typography>
                <Typography variant="body1" color="text.secondary">
                  Autênticas empanadas argentinas, com massa no ponto perfeito e recheios incrivelmente suculentos.
                </Typography>
              </Box>
            </Grid>
            <Grid size={{ xs: 12, md: 4 }}>
              <Box sx={{ p: 4, bgcolor: 'grey.50', borderRadius: 4, height: '100%' }}>
                <LocationOnIcon sx={{ fontSize: 48, color: 'info.main', mb: 2 }} />
                <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 1, color: colorPrimaryAccent }}>Entrega no DF e Entorno</Typography>
                <Typography variant="body1" color="text.secondary">
                  Entregamos em toda Brasília e região. Nossas empanadas vão congeladas, garantindo a praticidade de ter um lanche fresco sempre que der vontade!
                </Typography>
              </Box>
            </Grid>
          </Grid>
        </Container>
      </Box>

      <Box sx={{ py: 10, bgcolor: 'grey.100' }}>
        <Container maxWidth="md">
          <Box sx={{ textAlign: 'center', marginBottom: 6 }}>
            <Typography variant="h3" component="h2" sx={{ fontWeight: 'bold', mb: 2, color: colorPrimaryPurple }}>
              Nosso Cardápio
            </Typography>
            <Typography variant="subtitle1" color="text.secondary">
              Escolha seus sabores favoritos. Entregues congeladas e prontas para ir ao forno!
            </Typography>
          </Box>

          <Box sx={{ textAlign: 'center', mb: 3, mt: 4 }}>
            <Typography variant="h5" sx={{ fontWeight: 'bold', color: colorPrimaryAccent }}>
              Empanadas Salgadas
            </Typography>
            <Typography variant="subtitle1" sx={{ color: 'success.main', fontWeight: 'bold' }}>
              R$ 14,00 a unidade
            </Typography>
          </Box>

          <Grid container spacing={4}>
            {empanadasSalgadas.map((item) => (
              <Grid size={{ xs: 12, sm: 6 }} key={item.id}>
                <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column', borderRadius: 4, boxShadow: 1 }}>
                  <CardContent sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
                    <Typography variant="h6" component="h3" sx={{ fontWeight: 'bold', color: colorPrimaryPurple }}>
                      {item.name}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                      {item.desc}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>

          <Divider sx={{ my: 6 }} />

          <Box sx={{ textAlign: 'center', mb: 3 }}>
            <Typography variant="h5" sx={{ fontWeight: 'bold', color: colorPrimaryAccent }}>
              Empanadas Doces
            </Typography>
            <Typography variant="subtitle1" sx={{ color: 'success.main', fontWeight: 'bold' }}>
              R$ 7,00 a unidade
            </Typography>
          </Box>

          <Grid container spacing={4}>
            {empanadasDoces.map((item) => (
              <Grid size={{ xs: 12, sm: 6 }} key={item.id}>
                <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column', borderRadius: 4, boxShadow: 1 }}>
                  <CardContent sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
                    <Typography variant="h6" component="h3" sx={{ fontWeight: 'bold', color: colorPrimaryPurple }}>
                      {item.name}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                      {item.desc}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>

          <Box sx={{ mt: 8, p: 4, bgcolor: 'white', borderRadius: 4, boxShadow: 1, textAlign: 'center' }}>
            <Typography variant="h5" sx={{ fontWeight: 'bold', color: colorPrimaryPurple, mb: 1 }}>
              Calcule seu Frete
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
              Nossa cozinha fica no Paranoá. Selecione sua região para ver a estimativa de entrega.
            </Typography>

            <Box sx={{ maxWidth: 400, mx: 'auto', mb: 4 }}>
              <FormControl fullWidth>
                <InputLabel id="region-select-label">Selecione sua Região</InputLabel>
                <Select
                  labelId="region-select-label"
                  value={selectedRegion}
                  label="Selecione sua Região"
                  onChange={(e) => setSelectedRegion(e.target.value)}
                  sx={{ textAlign: 'left' }}
                >
                  {deliveryRegions.map((region, index) => (
                    <MenuItem key={index} value={region.name}>{region.name}</MenuItem>
                  ))}
                </Select>
              </FormControl>

              {selectedRegion && (
                <Typography variant="h6" sx={{ mt: 3, fontWeight: 'bold', color: selectedDeliveryPrice === 'Grátis' ? 'success.main' : colorPrimaryAccent }}>
                  Estimativa: {selectedDeliveryPrice}
                </Typography>
              )}
            </Box>

            <Button
              variant="contained"
              startIcon={<WhatsAppIcon />}
              sx={{
                bgcolor: '#25D366',
                '&:hover': { bgcolor: '#1DA851' },
                borderRadius: 8,
                py: 1.5,
                px: 4,
                textTransform: 'none',
                fontSize: '1.1rem',
                fontWeight: 'bold'
              }}
              href={whatsappLink}
              target="_blank"
            >
              Fazer Pedido Agora
            </Button>
          </Box>
        </Container>
      </Box>

      <Box component="footer" sx={{ py: 4, bgcolor: colorPrimaryPurple, color: 'grey.400', textAlign: 'center' }}>
        <Typography variant="body2">
          © {new Date().getFullYear()} Empanadas da Rê. Feitas com ❤️.
        </Typography>
      </Box>

    </Box>
  );
}