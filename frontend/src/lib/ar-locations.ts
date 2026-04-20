export const PROVINCES = [
  'Buenos Aires',
  'Catamarca',
  'Chaco',
  'Chubut',
  'Ciudad Autónoma de Buenos Aires',
  'Córdoba',
  'Corrientes',
  'Entre Ríos',
  'Formosa',
  'Jujuy',
  'La Pampa',
  'La Rioja',
  'Mendoza',
  'Misiones',
  'Neuquén',
  'Río Negro',
  'Salta',
  'San Juan',
  'San Luis',
  'Santa Cruz',
  'Santa Fe',
  'Santiago del Estero',
  'Tierra del Fuego',
  'Tucumán',
] as const;

export type Province = (typeof PROVINCES)[number];

export const CITIES_BY_PROVINCE: Record<Province, string[]> = {
  'Buenos Aires': [
    'La Plata', 'Mar del Plata', 'Quilmes', 'Bahía Blanca', 'Lanús', 'Lomas de Zamora',
    'General San Martín', 'Morón', 'Tigre', 'Berazategui', 'Florencio Varela',
    'Tres de Febrero', 'Avellaneda', 'San Isidro', 'Vicente López', 'Almirante Brown',
    'Merlo', 'Moreno', 'La Matanza', 'Esteban Echeverría', 'Malvinas Argentinas',
    'José C. Paz', 'San Miguel', 'Hurlingham', 'Ituzaingó', 'Pergamino',
    'San Nicolás de los Arroyos', 'Tandil', 'Azul', 'Olavarría', 'Luján',
    'Zárate', 'Campana', 'San Pedro', 'Necochea', 'Pinamar', 'Villa Gesell',
    'Dolores', 'Junín', 'Bragado', 'Chivilcoy', 'Mercedes', 'Lobos',
    'General Pueyrredón', 'Pilar', 'Escobar', 'San Fernando', 'Ramallo',
  ],
  'Catamarca': [
    'San Fernando del Valle de Catamarca', 'Andalgalá', 'Belén', 'Santa María',
    'Tinogasta', 'Frías', 'Recreo', 'Chumbicha', 'Pomán',
  ],
  'Chaco': [
    'Resistencia', 'Barranqueras', 'Fontana', 'Presidencia Roque Sáenz Peña',
    'Villa Ángela', 'Charata', 'General Pinedo', 'Las Breñas', 'Quitilipi', 'Machagai',
  ],
  'Chubut': [
    'Rawson', 'Comodoro Rivadavia', 'Trelew', 'Puerto Madryn', 'Esquel',
    'Madryn', 'Río Mayo', 'Sarmiento', 'Gaiman', 'Dolavon',
  ],
  'Ciudad Autónoma de Buenos Aires': [
    'Palermo', 'Belgrano', 'Recoleta', 'San Telmo', 'La Boca', 'Caballito',
    'Flores', 'Villa Urquiza', 'Almagro', 'Boedo', 'Núñez', 'Villa del Parque',
    'Villa Devoto', 'Villa Luro', 'Liniers', 'Mataderos', 'Floresta',
    'Monte Castro', 'Balvanera', 'Barracas', 'Parque Patricios', 'Nueva Pompeya',
    'Puerto Madero', 'Retiro', 'San Cristóbal', 'Constitución', 'Chacarita',
    'Villa Ortúzar', 'Colegiales', 'Saavedra', 'Paternal', 'Versalles',
  ],
  'Córdoba': [
    'Córdoba', 'Villa Carlos Paz', 'Río Cuarto', 'San Francisco', 'Alta Gracia',
    'Bell Ville', 'Villa María', 'Río Tercero', 'Cosquín', 'La Falda',
    'Jesús María', 'Laboulaye', 'Marcos Juárez', 'Villa General Belgrano',
    'Oncativo', 'Deán Funes', 'Cruz del Eje', 'Mina Clavero', 'Villa Dolores',
    'Unquillo', 'Río Ceballos', 'Malagueño', 'Falda del Carmen', 'Mendiolaza',
  ],
  'Corrientes': [
    'Corrientes', 'Goya', 'Paso de los Libres', 'Mercedes', 'Bella Vista',
    'Curuzú Cuatiá', 'Santo Tomé', 'Yapeyú', 'Saladas', 'Mburucuyá',
  ],
  'Entre Ríos': [
    'Paraná', 'Concordia', 'Gualeguaychú', 'Concepción del Uruguay', 'Victoria',
    'Gualeguay', 'Villaguay', 'Colón', 'San José', 'Federación',
  ],
  'Formosa': [
    'Formosa', 'Clorinda', 'Pirané', 'El Colorado', 'Ingeniero Juárez',
    'General Lucio Victorio Mansilla', 'Herradura',
  ],
  'Jujuy': [
    'San Salvador de Jujuy', 'Palpalá', 'Libertador General San Martín',
    'Humahuaca', 'Tilcara', 'Perico', 'La Quiaca', 'El Aguilar',
    'San Pedro de Jujuy', 'Abra Pampa',
  ],
  'La Pampa': [
    'Santa Rosa', 'General Pico', 'Toay', 'Victorica', 'Eduardo Castex',
    'Realicó', 'Guatraché', 'Catriló', 'General Acha', 'Macachín',
  ],
  'La Rioja': [
    'La Rioja', 'Chilecito', 'Chamical', 'Chepes', 'Aimogasta',
    'Famatina', 'Vinchina', 'Patquía',
  ],
  'Mendoza': [
    'Mendoza', 'San Rafael', 'Godoy Cruz', 'Las Heras', 'Guaymallén',
    'Maipú', 'Luján de Cuyo', 'Rivadavia', 'Tunuyán', 'Malargüe',
    'San Martín', 'Junín', 'La Paz', 'General Alvear',
  ],
  'Misiones': [
    'Posadas', 'Oberá', 'Eldorado', 'Puerto Iguazú', 'Apóstoles',
    'Aristóbulo del Valle', 'San Pedro', 'Jardín América', 'Wanda', 'Puerto Rico',
  ],
  'Neuquén': [
    'Neuquén', 'San Martín de los Andes', 'Zapala', 'Villa La Angostura',
    'Junín de los Andes', 'Centenario', 'Plottier', 'Cutral Có', 'Plaza Huincul',
    'Rincón de los Sauces', 'Chos Malal',
  ],
  'Río Negro': [
    'Viedma', 'San Carlos de Bariloche', 'General Roca', 'Cipolletti',
    'Allen', 'Villa Regina', 'El Bolsón', 'Catriel', 'Choele Choel', 'Cinco Saltos',
  ],
  'Salta': [
    'Salta', 'San Ramón de la Nueva Orán', 'Tartagal', 'Metán',
    'Rosario de la Frontera', 'Cafayate', 'Güemes', 'Embarcación', 'Cachi', 'Iruya',
  ],
  'San Juan': [
    'San Juan', 'Rivadavia', 'Caucete', 'Valle Fértil', 'Jáchal',
    'Santa Lucía', 'Pocito', 'Rawson', 'Chimbas', 'Zonda',
  ],
  'San Luis': [
    'San Luis', 'Villa Mercedes', 'Merlo', 'La Punta', 'Juana Koslay',
    'Potrero de los Funes', 'Quines', 'Concarán',
  ],
  'Santa Cruz': [
    'Río Gallegos', 'Caleta Olivia', 'Pico Truncado', 'El Calafate',
    'Las Heras', 'Puerto San Julián', 'Gobernador Gregores', 'El Chaltén',
  ],
  'Santa Fe': [
    'Santa Fe', 'Rosario', 'Rafaela', 'Reconquista', 'Venado Tuerto',
    'Villa Constitución', 'San Lorenzo', 'Casilda', 'Esperanza', 'Cañada de Gómez',
    'Firmat', 'Rufino', 'Las Rosas', 'Ceres', 'Tostado',
  ],
  'Santiago del Estero': [
    'Santiago del Estero', 'La Banda', 'Añatuya', 'Frías', 'Termas de Río Hondo',
    'Loreto', 'Quimilí', 'Fernández', 'Suncho Corral',
  ],
  'Tierra del Fuego': [
    'Ushuaia', 'Río Grande', 'Tolhuin',
  ],
  'Tucumán': [
    'San Miguel de Tucumán', 'Tafí Viejo', 'Banda del Río Salí', 'Aguilares',
    'Concepción', 'Famaillá', 'Yerba Buena', 'Alderetes', 'Lules', 'Monteros',
  ],
};
