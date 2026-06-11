import { PlanetData } from '../types';

export const SUN_DATA = {
  id: 'sun',
  name: 'Sol',
  translationName: 'O Sol',
  type: 'star' as const,
  color: '#ffdd44',
  atmosphereColor: 'rgba(255, 100, 0, 0.4)',
  glowColor: 'rgba(255, 180, 0, 0.8)',
  size: 38,
  actualSize: 1392700,
  distanceToSun: 0,
  actualDistanceToSun: 0,
  orbitalPeriod: 1, // does not orbit
  dayLength: 609.6, // rotation period at equator
  mass: '1.989 x 10^30 kg',
  gravity: 274, // m/s^2
  temperature: {
    mean: 5505, // surface temp in Celsius
    max: 15000000 // core temp
  },
  moons: [],
  composition: [
    { gas: 'Hidrogênio', percentage: 73.4 },
    { gas: 'Hélio', percentage: 24.9 },
    { gas: 'Oxigênio', percentage: 0.77 },
    { gas: 'Carbono', percentage: 0.29 }
  ],
  shortDescription: 'Uma esfera quase perfeita de plasma quente, aquecida por fusão nuclear, que provê energia para todo o sistema solar.',
  description: 'O Sol é a estrela no centro do nosso Sistema Solar. Ele contém 99,8% de toda a massa do sistema e seu campo gravitacional mantém todos os planetas em órbita. No seu núcleo profundo, as reações de fusão nuclear transformam hidrogênio em hélio a pressões e temperaturas colossais, gerando a radiação eletromagnética que experienciamos como luz e calor na Terra.',
  exploration: [
    'SOHO (ESA/NASA - 1995): Monitoramento constante da atmosfera solar.',
    'Parker Solar Probe (NASA - 2018): A espaçonave que "tocou o Sol", voando diretamente pela corona externa.',
    'Solar Orbiter (ESA - 2020): Capturando imagens detalhadas dos polos solares.'
  ],
  synthNote: 110, // Deep resonant A
  image: '/src/assets/images/sun_sphere_1781133858688.png'
};

export const PLANETS: PlanetData[] = [
  {
    id: 'mercury',
    name: 'Mercúrio',
    translationName: 'Mercúrio',
    type: 'rocky',
    color: '#9e9e9e',
    atmosphereColor: 'rgba(180, 180, 180, 0.2)',
    glowColor: 'rgba(220, 220, 220, 0.3)',
    size: 8,
    actualSize: 4879,
    distanceToSun: 75,
    actualDistanceToSun: 57.9,
    orbitalPeriod: 88,
    dayLength: 1407.6,
    mass: '3.285 x 10^23 kg',
    gravity: 3.7,
    temperature: {
      min: -180,
      max: 430,
      mean: 167
    },
    moons: [],
    composition: [
      { gas: 'Oxigênio', percentage: 42.0 },
      { gas: 'Sódio', percentage: 29.0 },
      { gas: 'Hidrogênio', percentage: 22.0 },
      { gas: 'Hélio', percentage: 6.0 }
    ],
    shortDescription: 'O menor planeta do nosso sistema solar e o mais próximo do Sol, flagelado por temperaturas extremas e sem luas.',
    description: 'Mercúrio é um mundo de extremos térmicos: na face voltada para o Sol, a temperatura atinge brutais 430°C, enquanto nas crateras permanentemente nas sombras a temperatura despenca para -180°C. Com um núcleo de ferro gigantesco que ocupa quase todo o seu volume interno, Mercúrio possui uma exosfera tênue em vez de uma atmosfera ativa.',
    exploration: [
      'Mariner 10 (1974): Primeira espaçonave a mapear partes da superfície.',
      'MESSENGER (2011-2015): Entrou em órbita e confirmou a existência de gelo de água nas crateras polares à sombra.',
      'BepiColombo (ESA/JAXA - voo orbital em andamento): Próxima grande exploração.'
    ],
    synthNote: 329.63 // High metallic E
  },
  {
    id: 'venus',
    name: 'Vênus',
    translationName: 'Vênus',
    type: 'rocky',
    color: '#e29b53',
    atmosphereColor: 'rgba(230, 160, 90, 0.5)',
    glowColor: 'rgba(245, 200, 140, 0.6)',
    size: 14,
    actualSize: 12104,
    distanceToSun: 110,
    actualDistanceToSun: 108.2,
    orbitalPeriod: 224.7,
    dayLength: 2802, // retrograde!
    mass: '4.867 x 10^24 kg',
    gravity: 8.87,
    temperature: {
      min: 438,
      max: 482,
      mean: 462 // Greenhouse effect
    },
    moons: [],
    composition: [
      { gas: 'Dióxido de Carbono', percentage: 96.5 },
      { gas: 'Nitrogênio', percentage: 3.5 },
      { gas: 'Dióxido de Enxofre', percentage: 0.015 }
    ],
    shortDescription: 'O planeta mais quente do sistema solar, coberto por um espesso cobertor tóxico de nuvens ácidas que criam um efeito estufa descontrolado.',
    description: 'Vênus é frequentemente chamado de "planeta irmão" da Terra devido a dimensões e massa semelhantes, mas sua evolução culminou em um ambiente infernal. A pressão atmosférica em sua superfície é 92 vezes maior que a da Terra — equivalente a estar a 1 km sob o oceano. Chove ácido sulfúrico em altitude e sua rotação é retrógrada (o Sol nasce no oeste).',
    exploration: [
      'Venera 7 (URSS - 1970): Primeira sonda a pousar e transmitir dados do inferno venusiano.',
      'Sonda Magellan (NASA - 1990-1994): Utilizou radar para penetrar nuvens e mapear 98% da topografia volcânica.',
      'Akatsuki (JAXA - 2015-presente): Sonda climática estudando as dinâmicas super-rotativas de suas nuvens.'
    ],
    synthNote: 220.00 // Rich warm low A (dense atmosphere)
  },
  {
    id: 'earth',
    name: 'Terra',
    translationName: 'A Terra',
    type: 'rocky',
    color: '#3b82f6',
    atmosphereColor: 'rgba(59, 130, 246, 0.4)',
    glowColor: 'rgba(96, 165, 250, 0.7)',
    size: 16,
    actualSize: 12742,
    distanceToSun: 155,
    actualDistanceToSun: 149.6,
    orbitalPeriod: 365.25,
    dayLength: 24,
    mass: '5.972 x 10^24 kg',
    gravity: 9.81,
    temperature: {
      min: -89.2,
      max: 56.7,
      mean: 15
    },
    moons: ['Lua'],
    composition: [
      { gas: 'Nitrogênio', percentage: 78.08 },
      { gas: 'Oxigênio', percentage: 20.95 },
      { gas: 'Argônio', percentage: 0.93 },
      { gas: 'CO₂ e Outros', percentage: 0.04 }
    ],
    shortDescription: 'O único mundo conhecido a abrigar vida inteligente, com água líquida em abundância, oceanos vastos e uma biosfera exuberante.',
    description: 'A Terra é o terceiro planeta a partir do Sol e o maior dos planetas rochosos. Nossa confortável atmosfera rica em oxigênio e nosso poderoso escudo magnético dinâmico nos protegem da radiação solar prejudicial. Um intrincado sistema de correntes de ar, oceanos de água líquida e oceanos biológicos mantêm o equilíbrio necessário para as milhões de espécies que prosperam aqui.',
    exploration: [
      'Apollo 11 (1969): Desbravamento lunar a partir do nosso ponto orbital de ancoragem terrestre.',
      'Milhares de satélites científicos orbitais mapeando meteorologia, magnetismo e desmatamento global.',
      'Telescópios espaciais posicionados em pontos de Lagrange operados a partir de bases terrestres.'
    ],
    synthNote: 261.63, // Harmonious Middle C (organic resonance)
    image: '/src/assets/images/earth_sphere_1781133870764.png'
  },
  {
    id: 'mars',
    name: 'Marte',
    translationName: 'Marte',
    type: 'rocky',
    color: '#ca4b34',
    atmosphereColor: 'rgba(202, 75, 52, 0.3)',
    glowColor: 'rgba(235, 120, 100, 0.4)',
    size: 11,
    actualSize: 6779,
    distanceToSun: 200,
    actualDistanceToSun: 227.9,
    orbitalPeriod: 687,
    dayLength: 24.6,
    mass: '6.39 x 10^23 kg',
    gravity: 3.71,
    temperature: {
      min: -140,
      max: 20,
      mean: -63
    },
    moons: ['Fobos', 'Deimos'],
    composition: [
      { gas: 'Dióxido de Carbono', percentage: 95.3 },
      { gas: 'Nitrogênio', percentage: 2.7 },
      { gas: 'Argônio', percentage: 1.6 },
      { gas: 'Oxigênio', percentage: 0.13 }
    ],
    shortDescription: 'O Planeta Vermelho: um deserto gélido e empoeirado, rico em óxido de ferro, com vulcões colossais e vales secos que outrora fluíram oceanos.',
    description: 'Marte fascina a humanidade há milênios. Sua cor vermelha-ox ferruginosa é visível a olho nu no céu noturno. Apesar de hoje ser um deserto congelante e árido, com uma atmosfera extremamente fina de CO2, evidências geológicas robustas provam de forma incontestável que canais fluviais colossais e oceanos rasos de água líquida existiram no seu passado distante, levantando a eterna questão se houve vida microbiana antiga.',
    exploration: [
      'Viking 1 e 2 (1976): Primeiros landers a tocarem o solo marciano e buscarem vida.',
      'Opportunity e Spirit (NASA - 2004): Rovers gêmeos que comprovaram cientificamente o passado úmido de Marte.',
      'Curiosity (2012) e Perseverance (2021-presente): Investigam crateras sedimentares profundas em busca de bioassinaturas químicas permanentes.'
    ],
    synthNote: 196.00, // Industrial/iron G note (dusty tone)
    image: '/src/assets/images/mars_sphere_1781133908884.png'
  },
  {
    id: 'jupiter',
    name: 'Júpiter',
    translationName: 'Júpiter',
    type: 'gas_giant',
    color: '#b07f35',
    atmosphereColor: 'rgba(176, 127, 53, 0.3)',
    glowColor: 'rgba(215, 170, 110, 0.4)',
    size: 26,
    actualSize: 139820,
    distanceToSun: 270,
    actualDistanceToSun: 778.5,
    orbitalPeriod: 4333, // 11.86 Earth years
    dayLength: 9.9, // fastest rotating planet!
    mass: '1.898 x 10^27 kg',
    gravity: 24.79,
    temperature: {
      min: -160,
      max: -100,
      mean: -110
    },
    moons: ['Io', 'Europa', 'Ganimedes', 'Calisto', 'Outras 91'],
    composition: [
      { gas: 'Hidrogênio', percentage: 89.8 },
      { gas: 'Hélio', percentage: 10.2 },
      { gas: 'Metano', percentage: 0.3 },
      { gas: 'Amônia', percentage: 0.02 }
    ],
    shortDescription: 'O rei incontestável dos planetas, um gigante de gás colossal com tempestades giratórias colossais e dezenas de luas misteriosas.',
    description: 'Júpiter é duas vezes mais massivo do que todos os outros planetas do sistema solar combinados. É um mundo gasoso dinâmico de hidrogênio e hélio, sem superfície sólida detectável. Suas nuvens externas são arrastadas em faixas coloridas devido a ventos furiosos. Destaca-se a "Grande Mancha Vermelha", um furacão anticiclônico imenso com tamanho maior que a própria Terra, ativo pelo menos nos últimos 350 anos.',
    exploration: [
      'Voyager 1 e 2 (1979): Descobriram anéis delicados e vulcanismo ativo em Io.',
      'Galileo (1995-2003): Sonda orbital que penetrou na sua turbulenta atmosfera com uma subsonda suicida.',
      'Juno (NASA - 2016-presente): Orbita os polos revelando ciclones geométricos organizados e um núcleo interno diluído de rocha e gelo sob pressões exóticas.'
    ],
    synthNote: 146.83, // Power sub-harmonic D note (gargantuan storms)
    image: '/src/assets/images/jupiter_sphere_1781133884096.png'
  },
  {
    id: 'saturn',
    name: 'Saturno',
    translationName: 'Saturno',
    type: 'gas_giant',
    color: '#e2bf7d',
    atmosphereColor: 'rgba(226, 191, 125, 0.3)',
    glowColor: 'rgba(250, 220, 160, 0.4)',
    size: 22,
    actualSize: 116460,
    distanceToSun: 340,
    actualDistanceToSun: 1434,
    orbitalPeriod: 10759, // 29.45 Earth years
    dayLength: 10.7,
    mass: '5.683 x 10^26 kg',
    gravity: 10.44,
    temperature: {
      min: -190,
      max: -130,
      mean: -140
    },
    moons: ['Titã', 'Encélado', 'Mimas', 'Outras 143'],
    rings: {
      innerRadius: 1.3,
      outerRadius: 2.3,
      color: 'rgba(210, 185, 140, 0.6)'
    },
    composition: [
      { gas: 'Hidrogênio', percentage: 96.3 },
      { gas: 'Hélio', percentage: 3.25 },
      { gas: 'Metano', percentage: 0.45 }
    ],
    shortDescription: 'A joia do Sistema Solar, um deslumbrante gigante gasoso mundialmente famoso pelos seus anéis intrincados e espetaculares de gelo e poeira.',
    description: 'Saturno é segundo maior gigante de gás, possuindo uma densidade média tão incrivelmente baixa que, se houvesse uma banheira de água gigante o suficiente, Saturno flutuaria confortavelmente! Sua joia principal é o vasto e intrincado sistema de anéis composto por bilhões de detritos de gelo cristalizado e rochas pulverizadas, estendendo-se por mais de 280.000 km, mas medindo apenas cerca de 10 metros de espessura.',
    exploration: [
      'Pioneer 11 (1979): Primeira passagem para detectar partículas nocivas perto dos anéis.',
      'Voyager 1 e 2 (1980-1981): Revelaram que os indicados anéis são feitos de milhares de ranhuras finas.',
      'Cassini-Huygens (NASA/ESA - 2004-2017): Estudou o sistema por 13 anos. Pousou na enigmática e nebulosa lua Titã e descobriu gêiseres de água salgada irrompendo das fendas de gelo em Encélado.'
    ],
    synthNote: 164.81, // Airy resonant wide E note (crystalline planetary rings)
    image: '/src/assets/images/saturn_sphere_1781133896610.png'
  },
  {
    id: 'uranus',
    name: 'Urano',
    translationName: 'Urano',
    type: 'ice_giant',
    color: '#4bf4f7',
    atmosphereColor: 'rgba(75, 244, 247, 0.3)',
    glowColor: 'rgba(120, 255, 255, 0.5)',
    size: 17,
    actualSize: 50724,
    distanceToSun: 410,
    actualDistanceToSun: 2871,
    orbitalPeriod: 30687, // 84 Earth years
    dayLength: 17.2, // retrograde rotation
    mass: '8.681 x 10^25 kg',
    gravity: 8.69,
    temperature: {
      min: -224, // coldest planet
      max: -180,
      mean: -195
    },
    moons: ['Titânia', 'Oberon', 'Miranda', 'Ariel', 'Umbriel', 'Outras 23'],
    rings: {
      innerRadius: 1.15,
      outerRadius: 1.35,
      color: 'rgba(75, 244, 247, 0.2)'
    },
    composition: [
      { gas: 'Hidrogênio', percentage: 82.5 },
      { gas: 'Hélio', percentage: 15.2 },
      { gas: 'Metano', percentage: 2.3 }
    ],
    shortDescription: 'Um gigante de gelo pálido e deitado, cujo eixo de rotação é inclinado em impressionantes 98 graus, fazendo-o orbitar o Sol de lado.',
    description: 'Urano é um gigante gelado azul-turquesa cujo clima contêm alta concentração de água, amônia e fluidos de metano sobre um minúsculo núcleo rochoso seco. Sua assinatura única é a inclinação orbital bizarra: seu equador é quase perpendicular à órbita. Cientistas teorizam que um cataclismo em escala planetária com um planetóide gigante no início da história arrancou-lhe o eixo original.',
    exploration: [
      'Voyager 2 (1986): A única espaçonave na história a fazer um sobrevoo raso, revelando anéis escuros finos, uma exosfera turbulenta e um campo magnético inclinado bizarro.'
    ],
    synthNote: 293.66 // Eerie gliding high D note (retrograde/cold wind)
  },
  {
    id: 'neptune',
    name: 'Netuno',
    translationName: 'Netuno',
    type: 'ice_giant',
    color: '#2b6bf5',
    atmosphereColor: 'rgba(43, 107, 245, 0.4)',
    glowColor: 'rgba(90, 140, 255, 0.6)',
    size: 16.5,
    actualSize: 49244,
    distanceToSun: 470,
    actualDistanceToSun: 4495,
    orbitalPeriod: 60190, // 164.8 Earth years
    dayLength: 16.1,
    mass: '1.024 x 10^26 kg',
    gravity: 11.15,
    temperature: {
      min: -218,
      max: -190,
      mean: -200
    },
    moons: ['Tritão', 'Nereida', 'Proteu', 'Outras 13'],
    rings: {
      innerRadius: 1.25,
      outerRadius: 1.45,
      color: 'rgba(43, 107, 245, 0.25)'
    },
    composition: [
      { gas: 'Hidrogênio', percentage: 80.0 },
      { gas: 'Hélio', percentage: 19.0 },
      { gas: 'Metano', percentage: 1.5 }
    ],
    shortDescription: 'O mundo azul profundo mais remoto do nosso sistema solar, varrido por ventos hipersônicos furiosos e hospedeiro da ativa e gélida lua Tritão.',
    description: 'Netuno é azul escuro cobalto, matiz resultante da absorção frequente de luz vermelha pelo metano atmosférico em altitudes abissais. Possui ventos supersônicos que ultrapassam massivos 2.100 km/h — os mais velozes do sistema solar inteiro. Sob as densas camadas de sua atmosfera de gelo flutuante, oceanos exóticos de diamantes líquidos podem chover esmagados por pressões planetárias.',
    exploration: [
      'Voyager 2 (1989): Única nave a visitar, tirando fotografias incríveis da sua Grande Mancha Escura, anéis finos descontínuos com arcos e da enorme lua gélida Tritão, que orbita na direção contrária das outras.'
    ],
    synthNote: 196.00 // Distant cold G note deep hum (deep space)
  }
];
