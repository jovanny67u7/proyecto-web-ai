// Todos los textos del sitio. Edita aquí sin tocar los componentes.
// Lo que dice TODO hay que confirmarlo con el equipo antes de publicar.

export const CONTACTO = {
  correo: 'innovation@massimple.com.mx',
  whatsappVentas: '524426150681',
  whatsappVentasTexto: '442 615 0681',
  mensajeVentas: 'Hola, quiero platicarles mi caso: ',
  whatsappDemoBot: '524425533706', // número donde vive el bot de demostración
  mensajeDemoBot: 'Hola, quiero probar su bot',
  horario: 'Lunes a viernes, de 9:00 a 17:00',
  direccion: 'Circuito Puerta del Sol, Villa la Cañada 15A, Int. G4, Puerta Real Residencial, 76910 Santiago de Querétaro, Qro.',
  redes: {
    facebook: 'https://www.facebook.com/massimplemx',
    instagram: 'https://www.instagram.com/massimplemx/',
    tiktok: 'https://www.tiktok.com/@massimple_mx',
  },
};

export const urlWhatsappVentas = (texto = CONTACTO.mensajeVentas) =>
  `https://wa.me/${CONTACTO.whatsappVentas}?text=${encodeURIComponent(texto)}`;
export const urlWhatsappDemo = () =>
  `https://wa.me/${CONTACTO.whatsappDemoBot}?text=${encodeURIComponent(CONTACTO.mensajeDemoBot)}`;
export const urlMapa = () => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(CONTACTO.direccion)}`;

// Categorías del catálogo. "nombreCategoria" debe coincidir con el nombre en la base de datos.
export const CATEGORIAS = [
  {
    slug: 'chatbots',
    nombre: 'Chatbots IA',
    nombreCategoria: 'Chatbots IA',
    descripcion: 'Bots de WhatsApp, Instagram y Messenger que contestan, agendan y te pasan los casos importantes.',
  },
  {
    slug: 'crm',
    nombre: 'CRM Inteligente',
    nombreCategoria: 'CRM Inteligente',
    descripcion: 'Todos tus prospectos en una lista, con su estado y de dónde llegaron.',
  },
  {
    slug: 'automatizaciones',
    nombre: 'Automatizaciones',
    nombreCategoria: 'Automatizaciones',
    descripcion: 'Reportes, avisos y capturas que hoy haces a mano, funcionando solos.',
  },
];
export const urlCategoria = (slug) => `/productos?categoria=${slug}`;

export const NAV = {
  servicios: 'Servicios',
  serviciosExtra: [
    { texto: 'Ver cómo funciona', href: '/#como-funciona' },
    { texto: 'Ver por industria', href: '/#industrias' },
  ],
  enlaces: [
    { texto: 'Catálogo', href: '/productos' },
    { texto: 'Clientes', href: '/clientes' },
    { texto: 'Opiniones', href: '/opiniones' },
    { texto: 'Nosotros', href: '/nosotros' },
  ],
  cta: 'Platícanos tu caso',
  iniciarSesion: 'Iniciar sesión',
  crearCuenta: 'Crear cuenta',
  miCuenta: 'Mi cuenta',
  panel: 'Panel de administración',
  cerrarSesion: 'Cerrar sesión',
};


export const HERO = {
  ubicacion: 'Querétaro, México',
  titulo: ['Tu WhatsApp ya no se queda ', 'en visto', '.'], // la parte del medio lleva marcatextos
  subtitulo: 'Hacemos bots de WhatsApp, CRMs y automatizaciones para negocios en México. Tú nos cuentas qué te quita tiempo; nosotros lo dejamos funcionando.',
  ctaSecundario: 'Ve cómo funciona',
  demo: {
    negocio: 'La Cocina de Lupita', // ejemplo ficticio, no es cliente
    estado: 'en línea',
    conversacion: [
      { de: 'cliente', texto: '¿Tienen mesa para 6 el sábado?' },
      { de: 'bot', texto: '¡Claro! ¿A qué hora les acomoda? Tenemos 2:00, 3:30 y 8:00 pm.' },
      { de: 'cliente', texto: 'A las 3:30, a nombre de Mariana' },
      { de: 'bot', texto: 'Listo, Mariana: mesa para 6 el sábado a las 3:30. Te mando un recordatorio el viernes.' },
    ],
    hoja: {
      titulo: 'Reservaciones',
      columnas: ['Nombre', 'Personas', 'Fecha', 'Estado'],
      anteriores: [['Jorge R.', '2', 'Vie 7:00 pm', 'Confirmada'], ['Paty S.', '4', 'Sáb 1:30 pm', 'Confirmada']],
      nueva: ['Mariana', '6', 'Sáb 3:30 pm', 'Confirmada'],
    },
    notaBot: 'contesta el bot',
    notaHoja: 'y cae sola en tu hoja',
  },
};

export const ANTES_DESPUES = {
  titulo: 'Lo mismo de todos los días, sin que lo hagas tú',
  antes: 'Hoy',
  despues: 'Con asídesimple',
  filas: [
    ['Contestas lo mismo 40 veces al día.', 'El bot contesta lo repetido y te pasa lo importante.'],
    ['Los datos del cliente viven en cinco chats.', 'Todo cae en un CRM o en una hoja ordenada.'],
    ['No sabes de qué anuncio llegó cada cliente.', 'Cada contacto trae su origen y su seguimiento.'],
    ['Si escriben a las 11 de la noche, contestas al día siguiente.', 'Se contesta a la hora que escriban y tú lo ves en la mañana.'],
  ],
};

// TODO: confirmar con el equipo la lista de industrias y los ejemplos.
export const INDUSTRIAS = {
  titulo: 'Así se ve en tu tipo de negocio',
  intro: 'Lo construimos en n8n: cada caja es un paso real del flujo. Elige tu giro.',
  lista: [
    {
      id: 'restaurantes',
      nombre: 'Restaurantes',
      flujo: ['Mensaje de WhatsApp', 'Agente que reserva', 'Google Sheets', 'Aviso al gerente'],
      contesta: 'Horarios, menú del día, si hay mesa y para cuántas personas.',
      registra: 'Nombre, número de personas, fecha y hora de cada reservación.',
      humano: 'Eventos privados, quejas y grupos grandes.',
      dato: 'Funciona fuera de horario.',
    },
    {
      id: 'consultorios',
      nombre: 'Consultorios y clínicas',
      flujo: ['Mensaje de WhatsApp', 'Agente que agenda', 'Google Calendar', 'Recordatorio al paciente'],
      contesta: 'Costos de consulta, ubicación, horarios y preparación para estudios.',
      registra: 'Paciente, motivo de la cita y el horario que eligió.',
      humano: 'Urgencias, dudas médicas y cambios de tratamiento.',
      dato: 'Agenda directo en tu calendario.',
    },
    {
      id: 'inmobiliarias',
      nombre: 'Inmobiliarias',
      flujo: ['Mensaje de Facebook', 'Agente que califica', 'CRM', 'Aviso al asesor'],
      contesta: 'Precio, zona, metros y requisitos de cada propiedad.',
      registra: 'Presupuesto, zona buscada, forma de pago y de qué anuncio llegó.',
      humano: 'Visitas, negociación y apartados.',
      dato: 'Cada prospecto llega con su anuncio de origen.',
    },
    {
      id: 'escuelas',
      nombre: 'Escuelas',
      flujo: ['Mensaje de WhatsApp', 'Agente de informes', 'Google Sheets', 'Aviso a control escolar'],
      contesta: 'Colegiaturas, fechas de inscripción, horarios y requisitos.',
      registra: 'Nombre del alumno, grado de interés y datos del tutor.',
      humano: 'Becas, casos especiales y visitas al plantel.',
      dato: 'Responde en temporada de inscripciones sin saturar a nadie.',
    },
    {
      id: 'eventos',
      nombre: 'Eventos',
      flujo: ['Mensaje de Instagram', 'Agente que cotiza', 'CRM', 'Aviso al equipo'],
      contesta: 'Paquetes, fechas disponibles y qué incluye cada uno.',
      registra: 'Tipo de evento, fecha, invitados y presupuesto.',
      humano: 'Cotizaciones a la medida y visitas al lugar.',
      dato: 'Cotiza paquetes base en el momento.',
    },
  ],
};

export const SERVICIOS = {
  titulo: 'Lo que dejamos funcionando',
  bloques: [
    {
      id: 'bots',
      titulo: 'Bots de WhatsApp, Instagram y Messenger',
      texto: 'Contestan lo que siempre te preguntan, agendan y te pasan la conversación cuando hace falta una persona.',
      enlace: { texto: 'Ver chatbots en el catálogo', href: '/productos?categoria=chatbots' },
    },
    {
      id: 'crm',
      titulo: 'CRM y seguimiento',
      texto: 'Cada prospecto en una sola lista, con su estado y de dónde llegó.',
      enlace: { texto: 'Ver CRM en el catálogo', href: '/productos?categoria=crm' },
    },
    {
      id: 'automatizaciones',
      titulo: 'Automatizaciones y tableros',
      texto: 'Los reportes que hoy armas a mano, listos cada lunes.',
      enlace: { texto: 'Ver automatizaciones en el catálogo', href: '/productos?categoria=automatizaciones' },
    },
  ],
  catalogo: { texto: '¿Ya sabes qué necesitas? Arma tu cotización en el catálogo', href: '/productos' },
};

export const PROCESO = {
  titulo: 'Así trabajamos contigo',
  pasos: [
    { titulo: 'Diagnóstico', texto: 'Una llamada corta: qué te quita tiempo y qué herramientas ya usas.' },
    { titulo: 'Propuesta', texto: 'Te mandamos alcance y precio cerrado por escrito.' },
    { titulo: 'Construcción y pruebas', texto: 'Lo armamos y lo probamos con tus casos reales antes de encenderlo.' },
    { titulo: 'Lanzamiento y ajustes', texto: 'Lo prendemos y lo afinamos con las primeras conversaciones.' },
  ],
  cobro: 'TODO: confirmar cómo cobramos (proyecto cerrado, mensualidad o ambos).',
};

export const HERRAMIENTAS = {
  titulo: 'Con qué lo construimos',
  lista: ['n8n', 'WhatsApp Business API', 'Meta', 'Google Sheets', 'Gemini', 'OpenAI', 'PostgreSQL'],
  nota: 'Las herramientas son de terceros; nosotros elegimos la combinación que le queda a tu negocio.',
};

export const CASOS = {
  titulo: 'Casos reales',
  sinCasos: 'Hemos trabajado con restaurantes, consultorios, inmobiliarias y eventos en México. Pregúntanos por un caso parecido al tuyo.',
  sinCasosCta: 'Pregúntanos por un caso',
};

export const DEMO = {
  titulo: 'Pregúntale lo que le preguntarían tus clientes',
  texto: 'Este es un bot de ejemplo con respuestas fijas. El de tu negocio contesta con tu información.',
  saludo: '¡Hola! Soy el asistente de asídesimple. ¿Qué te gustaría saber?',
  preguntas: [
    {
      pregunta: '¿Qué puede hacer un bot por mi negocio?',
      respuesta: 'Contestar las dudas de siempre, agendar citas, mandar tu catálogo y pasarte a los clientes que ya quieren comprar.',
    },
    {
      pregunta: '¿Cuánto tarda en estar listo?',
      respuesta: 'Un bot sencillo puede quedar en días. Depende de cuántas cosas tenga que hacer y con qué herramientas se conecte.',
    },
    {
      pregunta: '¿Se conecta con mi Excel o Google Sheets?',
      respuesta: 'Sí. Cada conversación puede guardar los datos del cliente en una hoja o en un CRM.',
    },
    {
      pregunta: '¿Qué pasa si no sabe la respuesta?',
      respuesta: 'Te avisa y te pasa la conversación para que la sigas tú.',
    },
    {
      pregunta: 'Quiero una cotización',
      respuesta: 'Escríbenos por WhatsApp con lo que te quita tiempo, o arma tu cotización en el catálogo.',
    },
  ],
  reiniciar: 'Empezar de nuevo',
  probarReal: 'Prueba el bot de verdad en WhatsApp',
};

export const PREGUNTAS = {
  titulo: 'Preguntas frecuentes',
};

export const CIERRE = {
  titulo: '¿Qué te quita más tiempo hoy?',
  texto: 'Cuéntanos en un mensaje. Te respondemos en horario de oficina con una idea concreta de cómo resolverlo.',
  whatsapp: 'Escríbenos por WhatsApp',
  correo: 'Mándanos un correo',
  abrirMapa: 'Abrir en Google Maps',
};

export const FOOTER = {
  frase: 'Hecho en Querétaro por Más Simple.',
  sitio: [
    { texto: 'Catálogo', href: '/productos' },
    { texto: 'Clientes', href: '/clientes' },
    { texto: 'Opiniones', href: '/opiniones' },
    { texto: 'Nosotros', href: '/nosotros' },
    { texto: 'Preguntas frecuentes', href: '/#preguntas' },
  ],
  legal: [
    { texto: 'Términos de servicio', href: '/terminos' },
    { texto: 'Aviso de privacidad', href: '/privacidad' },
  ],
};

// Bloque de cierre de las páginas internas.
export const CTA_PAGINA = {
  titulo: '¿Qué te quita más tiempo hoy?',
  texto: 'Platícanos tu caso o arma tu cotización en el catálogo.',
  catalogo: 'Ver catálogo',
};

// Tarjetas de "También te puede interesar".
export const PAGINAS = {
  productos: { titulo: 'Catálogo', texto: 'Elige un producto, marca los módulos y pide tu cotización.', href: '/productos' },
  clientes: { titulo: 'Clientes', texto: 'Negocios con los que hemos trabajado.', href: '/clientes' },
  opiniones: { titulo: 'Opiniones', texto: 'Lo que dicen los negocios que ya lo usan.', href: '/opiniones' },
  nosotros: { titulo: 'Nosotros', texto: 'Quiénes somos y cómo trabajamos.', href: '/nosotros' },
  comoFunciona: { titulo: 'Cómo funciona', texto: 'Un ejemplo completo, del mensaje a tu hoja de cálculo.', href: '/#como-funciona' },
};
