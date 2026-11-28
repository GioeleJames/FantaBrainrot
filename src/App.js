import React, {
  useState,
  useEffect,
  createContext,
  useContext,
  useMemo,
  useRef,
  useCallback,
} from "react";
import { initializeApp } from "firebase/app";
import { getAuth, signInAnonymously, onAuthStateChanged } from "firebase/auth";
import {
  getFirestore,
  doc,
  setDoc,
  onSnapshot,
  collection,
  deleteDoc,
} from "firebase/firestore";
import {
  AlertCircle,
  CheckCircle2,
  ChevronRight,
  Settings,
  Users,
  Trophy,
  Store,
  Play,
  LogOut,
  Volume2,
  VolumeX,
  ShieldAlert,
  Sparkles,
  Sword,
  Coins,
  X,
  Sun,
  Moon,
  Globe,
  Info,
  UserPlus,
  UserMinus,
  Shield,
} from "lucide-react";

// ==========================================
// 1. CONFIGURAZIONE FIREBASE E COSTANTI
// ==========================================
const firebaseConfig = {
  apiKey: "AIzaSyDLdwPS8iBqh_YlPCUf7zXWciCmPvFLYPY",
  authDomain: "fantabrainrot.firebaseapp.com",
  projectId: "fantabrainrot",
  storageBucket: "fantabrainrot.firebasestorage.app",
  messagingSenderId: "528758970419",
  appId: "1:528758970419:web:ce9d27d077550d847fab46",
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// ==========================================
// FILE MULTIMEDIALI
// Metti questi 3 file nella cartella "public" del progetto (CodeSandbox)
// ==========================================
const ASSETS = {
  logo: "/Fantabrainrot logo.png",
  menuMusic: "/Under_the_Floodlights.mp3",
  gameMusic: "/Game.mp3",
};

// ==========================================
// REGOLE INFORTUNI
// Possibili solo dopo la giornata 8-10 (il numero preciso è fisso per ogni stanza).
// Da lì, ogni 3 giornate c'è il 40% di probabilità che un titolare si infortuni
// e resti fuori da 1 a 3 giornate: al suo posto va schierato un panchinaro.
// ==========================================
const INJURY = {
  START_MIN: 8,
  START_MAX: 10,
  EVERY: 3,
  CHANCE: 0.4,
  MAX_ROUNDS_OUT: 3,
};

// ==========================================
// 2. DIZIONARIO TRADUZIONI (IT / EN)
// ==========================================
const TRANSLATIONS = {
  IT: {
    createRoom: "Crea Stanza",
    joinRoom: "Unisciti a Stanza",
    teamNamePlaceholder: "Nome della tua Squadra",
    roomCodePlaceholder: "Codice Stanza (es. X7F9P)",
    generateAndEnter: "Genera Codice & Entra",
    enterLobby: "Entra nella Lobby",
    lobbyTitle: "Lobby Stanza",
    codeLabel: "Codice:",
    leave: "Abbandona",
    connectedPlayers: "Giocatori Connessi",
    waitingPlayers: "In attesa di giocatori...",
    waitingHost: "In attesa dell'Host...",
    startGame: "Avvia Gioco",
    marketTitle: "Mercato Brainrot",
    marketSubtitle: "Crea la rosa (Max 8). Gestisci il budget.",
    budget: "Budget",
    inRoster: "In Rosa",
    searchPlaceholder: "Cerca Brainrot...",
    buy: "Acquista",
    sell: "Vendi",
    myRoster: "La Mia Rosa",
    lineup: "Formazione",
    leaderboard: "Classifica",
    adminPanel: "Pannello Admin",
    simulateRound: "Simula Giornata",
    points: "PUNTI",
    noBrainrot: "Nessun personaggio in rosa.",
    settingsTitle: "Impostazioni",
    darkMode: "Modalità Scura",
    lightMode: "Modalità Chiara",
    language: "Lingua",
    close: "Chiudi",
    profile: "Profilo Giocatore",
    height: "Altezza:",
    weight: "Peso:",
    secretMove: "Mossa Segreta:",
    pitch: "Campo da Gioco",
    bench: "Panchina",
    selectPlayer: "Scegli chi schierare in campo",
    removePlayer: "Rimuovi dal campo",
    starter: "Titolare",
    substitute: "Panchina",
    round: "Giornata",
    lastVote: "Ultimo voto",
    voteHistory: "Storico Voti",
    averageVote: "Media voti",
    roundShort: "G",
    noVotes: "Nessun voto ancora: simula una giornata!",
    benchNoVote: "Panchina - nessun voto",
    injuredNoVote: "Infortunato - nessun voto",
    injuredFor: (n) => `Infortunato (${n} ${n === 1 ? "giornata" : "giornate"})`,
    injuryHint: "Schiera un panchinaro al loro posto.",
    musicOn: "Musica: attiva",
    musicOff: "Musica: disattivata",
  },
  EN: {
    createRoom: "Create Room",
    joinRoom: "Join Room",
    teamNamePlaceholder: "Your Team Name",
    roomCodePlaceholder: "Room Code (e.g. X7F9P)",
    generateAndEnter: "Generate Code & Enter",
    enterLobby: "Enter Lobby",
    lobbyTitle: "Room Lobby",
    codeLabel: "Code:",
    leave: "Leave",
    connectedPlayers: "Connected Players",
    waitingPlayers: "Waiting for players...",
    waitingHost: "Waiting for Host...",
    startGame: "Start Game",
    marketTitle: "Brainrot Market",
    marketSubtitle: "Build your roster (Max 8). Manage budget.",
    budget: "Budget",
    inRoster: "In Roster",
    searchPlaceholder: "Search Brainrot...",
    buy: "Buy",
    sell: "Sell",
    myRoster: "My Roster",
    lineup: "Lineup",
    leaderboard: "Leaderboard",
    adminPanel: "Admin Panel",
    simulateRound: "Simulate Round",
    points: "POINTS",
    noBrainrot: "No characters in roster.",
    settingsTitle: "Settings",
    darkMode: "Dark Mode",
    lightMode: "Light Mode",
    language: "Language",
    close: "Close",
    profile: "Player Profile",
    height: "Height:",
    weight: "Weight:",
    secretMove: "Secret Move:",
    pitch: "Football Pitch",
    bench: "Bench",
    selectPlayer: "Choose player to deploy",
    removePlayer: "Remove from pitch",
    starter: "Starter",
    substitute: "Bench",
    round: "Round",
    lastVote: "Last rating",
    voteHistory: "Rating History",
    averageVote: "Average",
    roundShort: "R",
    noVotes: "No ratings yet: simulate a round!",
    benchNoVote: "Bench - no rating",
    injuredNoVote: "Injured - no rating",
    injuredFor: (n) => `Injured (${n} ${n === 1 ? "round" : "rounds"})`,
    injuryHint: "Deploy a bench player in their place.",
    musicOn: "Music: on",
    musicOff: "Music: off",
  },
};

// ==========================================
// 3. I 100 SPLASH TEXT (100% Brainrot & Meme)
// ==========================================
const SPLASH_TEXTS = [
  "La merenda è meglio della colazione",
  "Gugol Prepuzio",
  "six",
  "seven",
  "GIA",
  "cacca.",
  "homer let the barts out",
  "le backrrrrrrrrrrrrooms",
  "o..mama…sata..",
  "un cordiale buonasera",
  "vi auguro una grandiosa giornata",
  "il mio nome è tommaso perla",
  "so che c’è un sorriso sotto quella mascherina",
  "petaaa",
  "how to make pepis and pickles",
  "gli ack",
  "sono stato bravo",
  "pollozoo",
  "ciao sono enrico papi",
  "Son",
  "Skibidi bop bop bop yes yes",
  "What the sigma?",
  "John Pork sta chiamando...",
  "Smurf Cat è blu",
  "Sacro Cabro Spaghetti!",
  "Glorbo Fruttidrillo!",
  "La Grande Combinazione!",
  "Tung Tung Tung Sahur",
  "Ta Ta Ta Sahur",
  "Job Job Sahur",
  "Mateo chi?",
  "Zibra Zubra!",
  "Capuccino Assassino",
  "Espressona Signora",
  "Rhino Tosterino",
  "Bombardiro Crocodilo!",
  "Trick Track Barabum",
  "Santeo",
  "WL",
  "Tim Cheese",
  "Pipi Kiwi",
  "Sigma Boy",
  "Sigma Girl",
  "Gorillo Watermelondrillo!",
  "Strawberry Elephant",
  "Udindindun",
  "Karkirkarkarkur",
  "Garamaram",
  "Grainpussi",
  "Pot Hotspot",
  "Brr Brr Patapim",
  "Ballerina Cappuccina",
  "Ballerino Lololo",
  "Chimpanzini Bananini",
  "Spioniro Golubiro",
  "Bobrito Bondito",
  "Svinino Bombombino",
  "Bombombini Gusini",
  "Trallalero Trallalà",
  "Los Orcaleritos",
  "Los Tralaleritos",
  "Los Sahuritos",
  "Trippi Troppi",
  "Frigo Camelo",
  "Tob Tobi Tob",
  "Brr Baloni Luliloli",
  "Bananita Dolphinita",
  "Cavallo Virtuoso",
  "Il Cacto Ippopotamo",
  "Tigrotti Watermelonini",
  "Cocofanto Elefanto",
  "Okak",
  "Lirilì Larilà",
  "Gangster Footera",
  "Boneca Ambalabu",
  "Avocadini Antilopini",
  "Trulimero Trulicina",
  "Bicus Dicus",
  "Avocadini Guffo",
  "Penguino Cocosino",
  "Chef Crabracadabra",
  "Blueberrinni Octopusini",
  "Pandaccini Bananini",
  "Orangutini Ananassini",
  "Trenostruzzo Turbo 3000",
  "Piccione Macchina",
  "Verity",
  "Tictac Sahur",
  "Cannelloni Dragoni",
  "Chimpanzini Spiderini",
  "Tacozini Stegosaurini",
  "Bulbito Tractorito",
  "Orcalero Orcalà",
  "Vacca Saturno Saturnita",
  "Sguardo Rizz 100%",
  "Mewing streak intatta!",
  "Solo in Ohio!",
  "W Rizz!",
  "L Bozo!",
  "Touch grass!",
];

// ==========================================
// 4. DATABASE DEI PERSONAGGI (I 74 BRAINROT)
// ==========================================
const CATEGORIE = {
  S: {
    nomeIT: "Entità Suprema",
    nomeEN: "Supreme Entity",
    costo: 100,
    max: 1,
    color: "text-yellow-300",
    border: "border-yellow-400",
    glow: "shadow-[0_0_15px_rgba(250,204,21,0.5)]",
  },
  A: {
    nomeIT: "Meme Storico",
    nomeEN: "Historic Meme",
    costo: 75,
    max: 2,
    color: "text-orange-400",
    border: "border-orange-500",
    glow: "shadow-[0_0_15px_rgba(249,115,22,0.5)]",
  },
  B: {
    nomeIT: "Brainrot Comune",
    nomeEN: "Common Brainrot",
    costo: 50,
    max: 3,
    color: "text-sky-300",
    border: "border-sky-400",
    glow: "shadow-[0_0_15px_rgba(56,189,248,0.5)]",
  },
  C: {
    nomeIT: "Brainrot Base",
    nomeEN: "Brainrot Base",
    costo: 20,
    max: 2,
    color: "text-gray-300",
    border: "border-gray-400",
    glow: "shadow-[0_0_15px_rgba(156,163,175,0.5)]",
  },
};

// Per aggiungere altre mosse segrete basta aggiungere una riga qui sotto
const SECRET_MOVES = [
  "Mostra Ipergamia",
  "Applicazione Lavorativa",
  "Remigrazione",
  "Pisello",
  "Energia Aurifera",
  "Sono una Puzzola",
  "Cacca Sciolta",
];
const hashStr = (str) => {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = str.charCodeAt(i) + ((h << 5) - h);
  return Math.abs(h);
};

// Inizio infortuni per la stanza: un numero fisso tra START_MIN e START_MAX
const getInjuryStartRound = (roomCode) =>
  INJURY.START_MIN +
  (hashStr(roomCode || "") % (INJURY.START_MAX - INJURY.START_MIN + 1));

// Intervalli dei voti per tier: più il tier è alto, più il voto tende a essere alto
const VOTE_RANGES = {
  S: { min: 7.0, max: 10.0 },
  A: { min: 6.0, max: 9.0 },
  B: { min: 4.5, max: 8.0 },
  C: { min: 2.0, max: 7.0 },
};
const rollVote = (tier) => {
  const { min, max } = VOTE_RANGES[tier] || { min: 5.0, max: 6.0 };
  // media di due numeri casuali: i voti "centrali" sono più probabili di quelli estremi
  const r = (Math.random() + Math.random()) / 2;
  return Number((min + r * (max - min)).toFixed(1));
};
const voteColor = (v) =>
  v >= 8
    ? "text-orange-400"
    : v >= 6
    ? "text-sky-300"
    : v >= 5
    ? "text-[#8db4f5]"
    : "text-red-400";

const BRAINROT_DB = [
  {
    id: "br_01",
    nome: "Tung Tung Tung Sahur",
    tier: "S",
    img: "https://upload.wikimedia.org/wikipedia/commons/1/12/Full_image_of_Tung_Tung_Tung_Sahur.png?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original",
  },
  {
    id: "br_02",
    nome: "John Pork",
    tier: "S",
    img: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQN9-Ln7NhwCm6cVX7f4uJVBCdW258i0cUl1G8SKQQ1V6HODFWR2U7fW8k&s=10",
  },
  {
    id: "br_03",
    nome: "Skibidi Toilet",
    tier: "S",
    img: "https://s2.coinmarketcap.com/static/img/coins/200x200/32415.png",
  },
  {
    id: "br_04",
    nome: "Smurf Cat",
    tier: "S",
    img: "https://i.scdn.co/image/ab67616d00001e029b49d58213555e4a0fa2f6f2",
  },
  {
    id: "br_05",
    nome: "Sacro Cabro Spaghetti",
    tier: "S",
    img: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSzdGbjmP5f9EB0OP0U34VxeXBLUVvTxzWCiPET1vUkk9O5GeYFSiIYqGA&s=10",
  },
  {
    id: "br_06",
    nome: "Glorbo Fruttidrillo",
    tier: "S",
    img: "https://cdn.wikioasis.org/italianbrainrotwiki/3/37/Glorbo_Fruttodrillo.jpg",
  },
  {
    id: "br_07",
    nome: "La Grande Combinazione",
    tier: "S",
    img: "https://p16-capcut-sign-useast8.capcutcdn-us.com/tos-useast5-v-2795c799-tx/oUHQoAGxIDEIACG2edFAQHALRBgjBQfPf38bgE~tplv-4d650qgzx3-image.image?lk3s=2d54f6b1&x-expires=1823467338&x-signature=xgSTGlABauDVcafId%2FM6lO4ZWdo%3D",
  },
  {
    id: "br_67",
    nome: "Verity",
    tier: "S",
    img: "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/55/Verity_normal.svg/250px-Verity_normal.svg.png?utm_source=en.wikipedia.org&utm_campaign=parser&utm_content=thumbnail",
  },
  {
    id: "br_08",
    nome: "Ta Ta Ta Sahur",
    tier: "A",
    img: "https://i.scdn.co/image/ab67616d00001e028392b00491bc32df6727a4b0",
  },
  {
    id: "br_09",
    nome: "Job Job Sahur",
    tier: "A",
    img: "https://cdn.wikioasis.org/italianbrainrotwiki/a/ad/Job_Job_Job_Sahur.png",
  },
  {
    id: "br_10",
    nome: "Mateo",
    tier: "A",
    img: "https://cdn.wikioasis.org/italianbrainrotwiki/b/be/Matteo.webp",
  },
  {
    id: "br_11",
    nome: "Zibra Zubra",
    tier: "A",
    img: "https://cdn.wikioasis.org/italianbrainrotwiki/9/96/Zibra_zubra_zibralini.png",
  },
  {
    id: "br_12",
    nome: "Capuccino Assassino",
    tier: "A",
    img: "https://asset-metadata-service-production.s3.amazonaws.com/asset_icons/37d090671a35a113f5b4ea402ea1029e2ce2277e2f18e8602bf0b6782115ebcd.jpeg",
  },
  {
    id: "br_13",
    nome: "Espressona Signora",
    tier: "A",
    img: "https://preview.redd.it/rouge-as-sra-espresso-v0-toegvoy1d6ye1.jpg?width=389&format=pjpg&auto=webp&s=9493b8038ef85d6a0aa08495da0bdfa470abfb1b",
  },
  {
    id: "br_14",
    nome: "Rhino Tosterino",
    tier: "A",
    img: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTsuh_njbWR5L2U2nU2D27rA1d5bqfAz08gKzes52K_nHJfFG9HfFgOUeI&s=10",
  },
  {
    id: "br_15",
    nome: "Bombardiro Crocodilo",
    tier: "A",
    img: "https://hips.hearstapps.com/hmg-prod/images/bombardiro-crocodilo-67ff95644fc6d.png?resize=980:*",
  },
  {
    id: "br_16",
    nome: "Trick Track Barabum",
    tier: "A",
    img: "https://cdn.wikioasis.org/italianbrainrotwiki/f/f1/Tric_Trac_Baraboom.png",
  },
  {
    id: "br_17",
    nome: "Santeo",
    tier: "A",
    img: "https://static.wikia.nocookie.net/stealabr/images/c/c8/Santteo.png/revision/latest?cb=20260327200653",
  },
  {
    id: "br_18",
    nome: "Six Seven",
    tier: "A",
    img: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT-GMQVR5BrtP-Jk4bZepvPLR9wH7-TVtaIEVc8W6pEXxrXJoprDGC5YyA&s=10",
  },
  {
    id: "br_19",
    nome: "WL",
    tier: "A",
    img: "https://static.wikia.nocookie.net/stealabr/images/2/28/Win_Or_Lose.png/revision/latest?cb=20251123084507",
  },
  {
    id: "br_20",
    nome: "Tim Cheese",
    tier: "A",
    img: "https://tr.rbxcdn.com/180DAY-b86aeeab7bd4775149609523dc892ab0/420/420/BackAccessory/Webp/noFilter",
  },
  {
    id: "br_21",
    nome: "Pipi Kiwi",
    tier: "A",
    img: "https://i.pinimg.com/474x/50/28/de/5028de3ba732d11eee671a9f0a88a19c.jpg",
  },
  {
    id: "br_22",
    nome: "Sigma Boy",
    tier: "A",
    img: "https://i.ytimg.com/vi/bUuTKApuT3Y/maxresdefault.jpg",
  },
  {
    id: "br_23",
    nome: "Sigma Girl",
    tier: "A",
    img: "https://oyster.ignimgs.com/mediawiki/apis.ign.com/steal-a-brainrot/2/24/Sigma_Girl.jpg",
  },
  {
    id: "br_24",
    nome: "Gorillo Watermelondrillo",
    tier: "A",
    img: "https://i.scdn.co/image/ab67616d0000b273ff04deae40389a61ec4766bc",
  },
  {
    id: "br_25",
    nome: "Strawberry Elephant",
    tier: "A",
    img: "https://f4.bcbits.com/img/0028464964_10.jpg",
  },
  {
    id: "br_26",
    nome: "Udindindun",
    tier: "B",
    img: "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8c/Udin_din_din_din_dun.jpg/250px-Udin_din_din_din_dun.jpg?utm_source=commons.wikimedia.org&utm_campaign=index&utm_content=thumbnail",
  },
  {
    id: "br_27",
    nome: "Karkirkarkarkur",
    tier: "B",
    img: "https://play-lh.googleusercontent.com/61Pb1DEkKRCmcZyQQ22MVWLF8C8yHnEbUjTCf43fqfGIRml8eYxmbXqLbQiwAMVLFrr193cIQhW8SZp3jp3Mlg",
  },
  {
    id: "br_28",
    nome: "Garamaram",
    tier: "B",
    img: "https://media.tenor.com/JHSYQvMN_wYAAAAe/garamaram.png",
  },
  {
    id: "br_29",
    nome: "Grainpussi",
    tier: "B",
    img: "https://static.wikia.nocookie.net/stealabr/images/5/55/Graipuss_Medussi.png/revision/latest?cb=20260812015534",
  },
  {
    id: "br_30",
    nome: "Pot Hotspot",
    tier: "B",
    img: "https://i.scdn.co/image/ab67616d0000b27320d7c2e16099bf38d3b1eb2e",
  },
  {
    id: "br_31",
    nome: "Brr Brr Patapim",
    tier: "B",
    img: "https://cdn.wikioasis.org/italianbrainrotwiki/thumb/d/d5/Brr_brr_patapim_without_text.jpeg/1200px-Brr_brr_patapim_without_text.jpeg",
  },
  {
    id: "br_32",
    nome: "Ballerina Cappuccina",
    tier: "B",
    img: "https://i.scdn.co/image/ab67616d00001e020b0e45520decafc6e51cdadc",
  },
  {
    id: "br_33",
    nome: "Ballerino Lololo",
    tier: "B",
    img: "https://cdn.wikioasis.org/italianbrainrotwiki/f/fb/Ballerino_lololo.png",
  },
  {
    id: "br_34",
    nome: "Chimpanzini Bananini",
    tier: "B",
    img: "https://cdn.wikioasis.org/italianbrainrotwiki/5/50/Chimpanzini_Bananino.png",
  },
  {
    id: "br_35",
    nome: "Spioniro Golubiro",
    tier: "B",
    img: "https://cdn.wikioasis.org/italianbrainrotwiki/8/81/SPINOIRO_GOLUBIRO.jpg",
  },
  {
    id: "br_36",
    nome: "Bobrito Bondito",
    tier: "B",
    img: "https://cdn.wikioasis.org/italianbrainrotwiki/9/90/Bober_Bandito.jpg",
  },
  {
    id: "br_37",
    nome: "Svinino Bombombino",
    tier: "B",
    img: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQaUoLYme7m58CWa904ZbET1S9HwJwKE7CipTgbEXCn_FiXf6mIqWl_d7M&s=10",
  },
  {
    id: "br_38",
    nome: "Bombombini Gusini",
    tier: "B",
    img: "https://i.scdn.co/image/ab67616d0000b273fbf603cbd20761a0819e5898",
  },
  {
    id: "br_39",
    nome: "Trallalero Trallalà",
    tier: "B",
    img: "https://i.redd.it/xfl0obnc6vif1.jpeg",
  },
  {
    id: "br_40",
    nome: "Los Orcaleritos",
    tier: "B",
    img: "https://i.scdn.co/image/ab67616d0000b2730d4737fe35f5fc98b46cec7d",
  },
  {
    id: "br_41",
    nome: "Los Tralaleritos",
    tier: "B",
    img: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTDXE3ufHMbycJOQhI3BrxC5O4P5vowKYKPrx22vaR7RzLt4619-wMrHL1W&s=10",
  },
  {
    id: "br_42",
    nome: "Los Sahuritos",
    tier: "B",
    img: "https://cdn.wikioasis.org/italianbrainrotwiki/4/42/Lostungtungutnglit.png",
  },
  {
    id: "br_43",
    nome: "Trippi Troppi",
    tier: "B",
    img: "https://i.scdn.co/image/ab67616d0000b273b48e0d42b0369a174bab43e0",
  },
  {
    id: "br_44",
    nome: "Frigo Camelo",
    tier: "B",
    img: "https://cdn.wikioasis.org/italianbrainrotwiki/6/61/Frigo_Camelo.jpg",
  },
  {
    id: "br_45",
    nome: "Tob Tobi Tob",
    tier: "B",
    img: "https://static.animalbrainrot.com/images/Unta%20Tobi%20Tob%20Tob.webp",
  },
  {
    id: "br_46",
    nome: "Brr Baloni Luliloli",
    tier: "B",
    img: "https://static.animalbrainrot.com/images/Unta%20Tobi%20Tob%20Tob.webp",
  },
  {
    id: "br_47",
    nome: "Bananita Dolphinita",
    tier: "B",
    img: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQQ9PCMtUi5tWRh0TiTdH3jM0otWlFyLG2P7k1b3MTBhNoVW1zs2lF_aeBl&s=10",
  },
  {
    id: "br_48",
    nome: "Cavallo Virtuoso",
    tier: "B",
    img: "https://cdn.wikioasis.org/italianbrainrotwiki/8/8d/Caballopiano.jpg",
  },
  {
    id: "br_49",
    nome: "Il Cacto Ippopotamo",
    tier: "B",
    img: "https://m.media-amazon.com/images/I/41ZMPciFJML._UXNaN_FMjpg_QL85_.jpg",
  },
  {
    id: "br_50",
    nome: "Tigrotti Watermelonini",
    tier: "B",
    img: "https://i.scdn.co/image/ab67616d0000b273832704a38900c6733fbca5f5",
  },
  {
    id: "br_51",
    nome: "Cocofanto Elefanto",
    tier: "C",
    img: "https://cdn.wikioasis.org/italianbrainrotwiki/6/65/Cocofanto_Elefanto.webp",
  },
  {
    id: "br_52",
    nome: "Okak",
    tier: "C",
    img: "",
  },
  {
    id: "br_53",
    nome: "Lirilì Larilà",
    tier: "C",
    img: "https://image.api.playstation.com/vulcan/ap/rnd/202507/0123/20fc0f6b8e76133751c71541e68244e88604b1135fe456a2.png",
  },
  {
    id: "br_54",
    nome: "Gangster Footera",
    tier: "C",
    img: "https://i.scdn.co/image/ab67616d00001e02f9f0ed8fd850a0156ef78576",
  },
  {
    id: "br_55",
    nome: "Boneca Ambalabu",
    tier: "C",
    img: "https://i.scdn.co/image/ab67616d0000b273994f9a1a9bdfd711ed34234c",
  },
  {
    id: "br_56",
    nome: "Avocadini Antilopini",
    tier: "C",
    img: "https://i.scdn.co/image/ab67616d0000b2734c1107bdc8358503649c90b8",
  },
  {
    id: "br_57",
    nome: "Trulimero Trulicina",
    tier: "C",
    img: "https://brainrothub.com/brainrot-main/characters/Trulimero-Trulicina.webp",
  },
  {
    id: "br_58",
    nome: "Bicus Dicus",
    tier: "C",
    img: "https://media.printables.com/media/prints/7ceb2d7d-131b-4226-b89b-c7b09c25f74c/images/9706453_760cc380-2a64-4b03-8865-75ecad595e7d_544f30bd-29c6-40a4-bbe6-7f5405ccc23c/thumbs/cover/800x800/png/bri-bri-bicus-dicus.png",
  },
  {
    id: "br_59",
    nome: "Avocadini Guffo",
    tier: "C",
    img: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQk8RieKPEN79I5s-oZyn3uB6kraezC2w6yeBEt_GaS8KjX4pOkvqjg_UY&s=10",
  },
  {
    id: "br_60",
    nome: "Penguino Cocosino",
    tier: "C",
    img: "https://cdn.wikioasis.org/italianbrainrotwiki/f/f2/Pengin.jpeg",
  },
  {
    id: "br_61",
    nome: "Chef Crabracadabra",
    tier: "C",
    img: "https://cdn.wikioasis.org/italianbrainrotwiki/7/7a/Images_%2814%29.jpg",
  },
  {
    id: "br_62",
    nome: "Blueberrinni Octopusini",
    tier: "C",
    img: "https://cdn.wikioasis.org/italianbrainrotwiki/6/6e/Blueberrini_Octopussini.webp",
  },
  {
    id: "br_63",
    nome: "Pandaccini Bananini",
    tier: "C",
    img: "https://static.wikia.nocookie.net/stealabr/images/c/c3/Pandaccini_Bananini_Original.png/revision/latest?cb=20250821133932",
  },
  {
    id: "br_64",
    nome: "Orangutini Ananassini",
    tier: "C",
    img: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT5UqiSiO0YZkMyrk6lVRnvBQKRSvExYgUWobNQttJDLP_gJngUlmZ6rLs&s=10",
  },
  {
    id: "br_65",
    nome: "Trenostruzzo Turbo 3000",
    tier: "C",
    img: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSEf2BzUS9hdBVDmKCsdcGkzcCIEXv7A0nDJxPBsmHKb4JvuNLPolbmlLc&s=10",
  },
  {
    id: "br_66",
    nome: "Piccione Macchina",
    tier: "C",
    img: "https://i.scdn.co/image/ab67616d00001e02e13108e23a8a9ea0656e36a0",
  },
  {
    id: "br_68",
    nome: "Tictac Sahur",
    tier: "C",
    img: "https://brainrothub.com/brainrot-main/characters/Tik-Tak-Sahur.webp",
  },
  {
    id: "br_69",
    nome: "Cannelloni Dragoni",
    tier: "C",
    img: "https://i.scdn.co/image/ab67616d0000b273a7b09b389b79a95b439a1d5f",
  },
  {
    id: "br_70",
    nome: "Chimpanzini Spiderini",
    tier: "C",
    img: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTx_4CT9-fDEs3CexX7hFeGaXi8DEjlDxAql18_MnBYuA&s",
  },
  {
    id: "br_71",
    nome: "Tacozini Stegosaurini",
    tier: "C",
    img: "",
  },
  {
    id: "br_72",
    nome: "Bulbito Tractorito",
    tier: "C",
    img: "https://i.scdn.co/image/ab67616d00001e0243a86a52ca2bdc628568a82e",
  },
  {
    id: "br_73",
    nome: "Orcalero Orcalà",
    tier: "C",
    img: "https://cdn.wikioasis.org/italianbrainrotwiki/thumb/e/ec/OrcaleroORCALA%21.webp/960px-OrcaleroORCALA%21.webp.png",
  },
  {
    id: "br_74",
    nome: "Vacca Saturno Saturnita",
    tier: "C",
    img: "https://cdn.wikioasis.org/italianbrainrotwiki/6/62/Saturno_Saturnita.png",
  },
].map((br) => {
  const h = hashStr(br.id);
  return {
    ...br,
    categoriaIT: CATEGORIE[br.tier].nomeIT,
    categoriaEN: CATEGORIE[br.tier].nomeEN,
    costo: CATEGORIE[br.tier].costo,
    colorInfo: CATEGORIE[br.tier],
    avatar: br.img
      ? br.img
      : `https://api.dicebear.com/7.x/bottts/svg?seed=${br.id}&backgroundColor=transparent`,
    stats: {
      altezza: 120 + (h % 100) + " cm",
      peso: 20 + (h % 80) + " kg",
      mossa: SECRET_MOVES[h % SECRET_MOVES.length],
    },
  };
});

// ==========================================
// 5. CONTESTI E GESTIONE STATO GLOBALE
// ==========================================
const ToastContext = createContext();
const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);
  const addToast = (message, type = "info") => {
    const id = Math.random().toString(36).substr(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(
      () => setToasts((prev) => prev.filter((t) => t.id !== id)),
      4000
    );
  };
  return (
    <ToastContext.Provider value={{ addToast }}>
      {children}
      <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`p-4 rounded-lg shadow-lg border flex items-center gap-3 transform transition-all duration-300 animate-slide-in-right ${
              t.type === "error"
                ? "bg-red-900/90 border-red-500 text-red-100"
                : t.type === "success"
                ? "bg-green-900/90 border-green-500 text-green-100"
                : "bg-[#12398f]/90 border-sky-500 text-sky-100"
            }`}
          >
            {t.type === "error" && <ShieldAlert size={20} />}
            {t.type === "success" && <CheckCircle2 size={20} />}
            {t.type === "info" && <AlertCircle size={20} />}
            <span className="font-semibold font-mono tracking-wide">
              {t.message}
            </span>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};
const useToast = () => useContext(ToastContext);

// ==========================================
// 6. COMPONENTI UI CONDIVISI E MENU
// ==========================================
const Button = ({
  children,
  onClick,
  variant = "primary",
  className = "",
  disabled = false,
}) => {
  const baseStyle =
    "relative font-mono font-bold uppercase tracking-wider py-3 px-6 rounded-md transition-all duration-200 flex items-center justify-center gap-2 overflow-hidden group disabled:opacity-50 disabled:cursor-not-allowed";
  const variants = {
    primary:
      "bg-[#3267db] text-white border-2 border-sky-300 hover:bg-[#4a7fe8] hover:shadow-[0_0_20px_rgba(56,189,248,0.6)]",
    secondary:
      "bg-[#12398f] text-sky-300 border-2 border-[#3267db] hover:border-orange-400 hover:bg-[#1f4fb3]",
    accent:
      "bg-[#fb7f49] text-[#061a45] border-2 border-orange-200 hover:bg-orange-400 hover:shadow-[0_0_20px_rgba(251,127,73,0.6)]",
    danger:
      "bg-red-900/80 text-red-200 border-2 border-red-500 hover:bg-red-800 hover:shadow-[0_0_20px_rgba(239,68,68,0.6)]",
  };
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`${baseStyle} ${variants[variant]} ${className}`}
    >
      <div className="absolute inset-0 w-full h-full bg-white/20 transform -skew-x-12 -translate-x-full group-hover:animate-shine"></div>
      <span className="relative z-10 flex items-center gap-2">{children}</span>
    </button>
  );
};

const Card = ({ children, className = "", glow = false, darkMode = true }) => (
  <div
    className={`${
      darkMode
        ? "bg-[#0b2b6e]/80 border-[#1f4fb3] text-white"
        : "bg-white/90 border-sky-300 text-[#0b2b6e] shadow-md"
    } border-2 rounded-xl p-6 backdrop-blur-sm ${
      glow ? "shadow-[0_0_30px_rgba(56,189,248,0.15)] border-sky-900/50" : ""
    } ${className}`}
  >
    {children}
  </div>
);

const Input = ({
  value,
  onChange,
  placeholder,
  type = "text",
  maxLength,
  darkMode = true,
}) => (
  <input
    type={type}
    value={value}
    onChange={onChange}
    placeholder={placeholder}
    maxLength={maxLength}
    className={`w-full ${
      darkMode
        ? "bg-[#061a45] border-[#1f4fb3] text-sky-100"
        : "bg-sky-100 border-sky-300 text-[#0b2b6e]"
    } border-2 font-mono p-3 rounded-md focus:outline-none focus:border-orange-400 transition-all uppercase`}
  />
);

const Modal = ({ isOpen, onClose, title, children, darkMode = true }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
      <div
        className={`${
          darkMode
            ? "bg-[#0b2b6e] border-sky-500 text-white"
            : "bg-white border-sky-600 text-[#0b2b6e]"
        } border-2 rounded-xl max-w-md w-full shadow-[0_0_40px_rgba(56,189,248,0.2)] animate-scale-up`}
      >
        <div
          className={`flex justify-between items-center p-4 border-b ${
            darkMode ? "border-[#12398f]" : "border-sky-200"
          }`}
        >
          <h2 className="text-xl font-mono font-bold text-sky-400 uppercase tracking-widest">
            {title}
          </h2>
          <button
            onClick={onClose}
            className="text-[#8db4f5] hover:text-red-400"
          >
            <X size={24} />
          </button>
        </div>
        <div className="p-6 overflow-y-auto max-h-[80vh]">{children}</div>
      </div>
    </div>
  );
};

// ==========================================
// 7. VIEW PRINCIPALI (Menu, Lobby, Market, Dashboard)
// ==========================================

const MainMenu = ({ setView, setRoomCodeModal, setJoinModal, t, darkMode }) => {
  const [splash, setSplash] = useState("");
  useEffect(() => {
    setSplash(SPLASH_TEXTS[Math.floor(Math.random() * SPLASH_TEXTS.length)]);
  }, []);

  return (
    <div className="flex flex-col items-center justify-center min-h-[75vh] gap-8 animate-fade-in w-full">
      <div className="text-center relative flex flex-col items-center justify-center w-full">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-sky-500 blur-[80px] opacity-20 rounded-full w-64 h-64 pointer-events-none"></div>

        <div className="relative inline-block">
          <img
            src={ASSETS.logo}
            alt="FantaBrainrot"
            draggable={false}
            className="relative z-10 w-72 md:w-[30rem] max-w-full h-auto select-none drop-shadow-[0_8px_20px_rgba(0,0,0,0.35)]"
          />
          {/* SPLASH TEXT MINECRAFT STYLE */}
          {splash && (
            <div className="absolute bottom-[-5px] right-[-10px] md:right-[-30px] font-bold text-xl md:text-2xl font-mono whitespace-nowrap z-20 minecraft-splash pointer-events-none">
              {splash}
            </div>
          )}
        </div>

        <p
          className={`mt-6 font-mono ${
            darkMode
              ? "text-sky-200 bg-[#0b2b6e]/50 border-sky-900/50"
              : "text-sky-800 bg-sky-100 border-sky-200"
          } tracking-widest text-sm md:text-lg uppercase inline-block px-6 py-2 rounded-full border z-10 text-center shadow-lg`}
        >
          Sbatter Studios presenta
        </p>
      </div>

      <Card
        className="w-full max-w-sm flex flex-col gap-4 mt-2"
        glow
        darkMode={darkMode}
      >
        <Button
          onClick={() => setRoomCodeModal(true)}
          variant="primary"
          className="w-full py-4 text-lg"
        >
          <Sparkles size={24} /> {t.createRoom}
        </Button>
        <Button
          onClick={() => setJoinModal(true)}
          variant="secondary"
          className="w-full py-4 text-lg"
        >
          <Users size={24} /> {t.joinRoom}
        </Button>
      </Card>
    </div>
  );
};

const RoomLobby = ({
  roomCode,
  teams,
  isHost,
  startGame,
  leaveRoom,
  t,
  darkMode,
}) => {
  return (
    <div className="max-w-4xl mx-auto mt-6 animate-fade-in">
      <div className="flex justify-between items-end mb-8">
        <div>
          <h2
            className={`text-3xl font-black ${
              darkMode ? "text-white" : "text-[#0b2b6e]"
            } italic tracking-wider uppercase`}
          >
            {t.lobbyTitle}
          </h2>
          <div className="flex items-center gap-3 mt-2">
            <span
              className={`${
                darkMode ? "text-[#8db4f5]" : "text-[#3267db]"
              } font-mono`}
            >
              {t.codeLabel}
            </span>
            <span className="bg-orange-500/10 text-orange-300 px-4 py-1 rounded font-mono text-xl tracking-[0.2em] border border-orange-400 shadow-[0_0_10px_rgba(251,127,73,0.3)]">
              {roomCode}
            </span>
          </div>
        </div>
        <Button
          onClick={leaveRoom}
          variant="danger"
          className="text-sm px-4 py-2"
        >
          <LogOut size={16} /> {t.leave}
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <Card glow className="h-[400px] flex flex-col" darkMode={darkMode}>
          <h3 className="text-xl font-mono text-sky-400 mb-4 border-b border-[#1f4fb3] pb-2 flex items-center gap-2">
            <Users /> {t.connectedPlayers} ({teams.length})
          </h3>
          <div className="flex-1 overflow-y-auto pr-2 space-y-3 custom-scrollbar">
            {teams.length === 0 ? (
              <div className="text-[#4a7fe8] text-center mt-10 font-mono">
                {t.waitingPlayers}
              </div>
            ) : (
              teams.map((tItem, i) => (
                <div
                  key={i}
                  className={`${
                    darkMode
                      ? "bg-[#12398f] border-[#3267db] text-white"
                      : "bg-sky-100 border-sky-300 text-[#0b2b6e]"
                  } p-3 rounded border flex justify-between items-center font-mono font-bold`}
                >
                  <span>{tItem.teamName}</span>
                  {tItem.userId === teams[0]?.userId && (
                    <span className="text-xs bg-orange-500/20 text-orange-400 px-2 py-1 rounded">
                      HOST
                    </span>
                  )}
                </div>
              ))
            )}
          </div>
        </Card>

        <Card
          className="flex flex-col justify-center items-center text-center p-8 gap-6"
          darkMode={darkMode}
        >
          <div className="w-24 h-24 bg-sky-900/30 rounded-full flex items-center justify-center border border-sky-500/50 mb-4">
            <Sword size={40} className="text-sky-400" />
          </div>
          <p
            className={`${
              darkMode ? "text-sky-300" : "text-[#3267db]"
            } font-mono text-sm`}
          >
            Attendi che tutti i giocatori entrino con il codice. Solo l'Host può
            avviare la sessione di Mercato.
          </p>
          {isHost ? (
            <Button
              onClick={startGame}
              variant="primary"
              className="w-full py-4 mt-4 text-lg"
            >
              <Play size={20} /> {t.startGame}
            </Button>
          ) : (
            <div
              className={`mt-4 px-6 py-4 ${
                darkMode
                  ? "bg-[#12398f] border-[#1f4fb3] text-sky-400"
                  : "bg-sky-100 border-sky-300 text-sky-600"
              } rounded-lg border font-mono animate-pulse`}
            >
              {t.waitingHost}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};

const Market = ({ userTeam, updateRoster, lang, t, darkMode, openProfile }) => {
  const { addToast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [filter, setFilter] = useState("ALL");

  const counts = userTeam.roster.reduce((acc, brId) => {
    const br = BRAINROT_DB.find((b) => b.id === brId);
    if (br) acc[br.tier] = (acc[br.tier] || 0) + 1;
    return acc;
  }, {});

  const handleBuy = async (brainrot) => {
    if (userTeam.roster.length >= 8) {
      addToast("Rosa piena! (Max 8)", "error");
      return;
    }
    if (userTeam.budget < brainrot.costo) {
      addToast(`Crediti insufficienti.`, "error");
      return;
    }
    if ((counts[brainrot.tier] || 0) >= CATEGORIE[brainrot.tier].max) {
      addToast(`Limite Tier raggiunto.`, "error");
      return;
    }
    if (userTeam.roster.includes(brainrot.id)) {
      addToast("Personaggio già posseduto!", "error");
      return;
    }

    const newRoster = [...userTeam.roster, brainrot.id];
    await updateRoster(
      newRoster,
      userTeam.budget - brainrot.costo,
      userTeam.lineup
    );
    addToast(`${brainrot.nome} acquistato!`, "success");
  };

  const handleSell = async (brainrot) => {
    const newRoster = userTeam.roster.filter((id) => id !== brainrot.id);
    const newLineup = (userTeam.lineup || [null, null, null, null, null]).map(
      (id) => (id === brainrot.id ? null : id)
    );
    await updateRoster(newRoster, userTeam.budget + brainrot.costo, newLineup);
    addToast(`${brainrot.nome} venduto.`, "info");
  };

  const filteredDB = BRAINROT_DB.filter(
    (br) =>
      br.nome.toLowerCase().includes(searchTerm.toLowerCase()) &&
      (filter === "ALL" || br.tier === filter)
  );

  return (
    <div className="max-w-6xl mx-auto mt-4 animate-fade-in md:h-[82vh] flex flex-col">
      <div
        className={`flex flex-col md:flex-row justify-between items-center gap-4 mb-4 ${
          darkMode
            ? "bg-[#0b2b6e]/80 border-[#1f4fb3]"
            : "bg-white/90 border-sky-300"
        } p-4 rounded-xl border backdrop-blur-md`}
      >
        <div>
          <h2 className="text-2xl font-black italic uppercase text-sky-400">
            {t.marketTitle}
          </h2>
          <p className="font-mono text-sm">{t.marketSubtitle}</p>
        </div>
        <div className="flex gap-6">
          <div className="text-center">
            <div className="font-mono text-xs uppercase">{t.budget}</div>
            <div className="text-2xl font-black text-orange-400 flex items-center gap-1">
              <Coins size={20} /> {userTeam.budget}
            </div>
          </div>
          <div className="text-center">
            <div className="font-mono text-xs uppercase">{t.inRoster}</div>
            <div className="text-2xl font-black text-sky-400">
              {userTeam.roster.length}/8
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
        {Object.entries(CATEGORIE).map(([tier, info]) => {
          const isFull = (counts[tier] || 0) >= info.max;
          return (
            <div
              key={tier}
              onClick={() => setFilter(filter === tier ? "ALL" : tier)}
              className={`p-3 rounded-lg border-2 cursor-pointer transition-all ${
                filter === tier
                  ? info.border +
                    " " +
                    (darkMode ? "bg-[#12398f]" : "bg-sky-100")
                  : darkMode
                  ? "border-[#12398f] bg-[#0b2b6e]"
                  : "border-sky-300 bg-white"
              } ${isFull ? "opacity-50" : ""}`}
            >
              <div className={`font-bold text-sm uppercase ${info.color}`}>
                {lang === "EN" ? info.nomeEN : info.nomeIT}
              </div>
              <div className="flex justify-between items-center mt-1 font-mono text-xs">
                <span
                  className={darkMode ? "text-[#8db4f5]" : "text-[#4a7fe8]"}
                >
                  Max: {info.max}
                </span>
                <span className={isFull ? "text-red-400 font-bold" : ""}>
                  {counts[tier] || 0}/{info.max}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      <Input
        placeholder={t.searchPlaceholder}
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        darkMode={darkMode}
      />

      <div
        className={`md:flex-1 md:min-h-0 md:overflow-y-auto custom-scrollbar rounded-xl border mt-4 ${
          darkMode
            ? "border-[#12398f] bg-[#061a45]"
            : "border-sky-300 bg-sky-50"
        } p-2`}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {filteredDB.map((br) => {
            const isOwned = userTeam.roster.includes(br.id);
            return (
              <div
                key={br.id}
                className={`p-4 rounded-lg border flex flex-col justify-between relative group ${
                  isOwned
                    ? "border-sky-500 shadow-[0_0_15px_rgba(56,189,248,0.2)]"
                    : darkMode
                    ? "border-[#12398f]"
                    : "border-sky-300"
                } ${darkMode ? "bg-[#0b2b6e]" : "bg-white"}`}
              >
                <button
                  onClick={() => openProfile(br)}
                  className="absolute top-3 right-3 text-sky-500 hover:text-sky-300 transition-colors z-10"
                >
                  <Info size={20} />
                </button>
                <div className="flex justify-between items-start mb-3 pr-8">
                  <div
                    className={`text-[10px] font-bold uppercase px-2 py-1 rounded border ${br.colorInfo.border} ${br.colorInfo.color}`}
                  >
                    {lang === "EN" ? br.categoriaEN : br.categoriaIT}
                  </div>
                </div>
                <div className="flex items-center gap-3 mb-4">
                  <img
                    src={br.avatar}
                    alt="avatar"
                    className="w-12 h-12 bg-[#12398f] rounded-full border border-[#1f4fb3] object-cover"
                  />
                  <div>
                    <h3
                      className={`font-bold ${
                        darkMode ? "text-white" : "text-[#0b2b6e]"
                      } text-lg leading-tight`}
                    >
                      {br.nome}
                    </h3>
                    <div className="flex items-center gap-1 font-mono font-bold text-orange-500 text-sm">
                      <Coins size={14} /> {br.costo}
                    </div>
                  </div>
                </div>
                {isOwned ? (
                  <Button
                    onClick={() => handleSell(br)}
                    variant="danger"
                    className="w-full text-xs py-2"
                  >
                    {t.sell} ({br.costo})
                  </Button>
                ) : (
                  <Button
                    onClick={() => handleBuy(br)}
                    variant="secondary"
                    disabled={userTeam.budget < br.costo}
                    className="w-full text-xs py-2 border-sky-900 text-sky-500"
                  >
                    {t.buy}
                  </Button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

const Dashboard = ({
  roomCode,
  teams,
  userTeam,
  isHost,
  simulateRound,
  updateRoster,
  lang,
  t,
  darkMode,
  openProfile,
  round = 0,
}) => {
  const [activeTab, setActiveTab] = useState("FORMAZIONE");
  const [slotToSelect, setSlotToSelect] = useState(null);
  const [historyBr, setHistoryBr] = useState(null);

  const myRosterFull = userTeam.roster.map((id) =>
    BRAINROT_DB.find((b) => b.id === id)
  );
  const sortedTeams = [...teams].sort((a, b) => b.totalScore - a.totalScore);
  const lineup = userTeam.lineup || [null, null, null, null, null];
  const injuries = userTeam.injuries || {};
  const ratings = userTeam.ratings || {};
  const isInjured = (id) => (injuries[id] || 0) > 0;
  const lastVoteOf = (id) => {
    const list = ratings[id] || [];
    for (let i = list.length - 1; i >= 0; i--) {
      if (typeof list[i].vote === "number") return list[i];
    }
    return null;
  };
  const injuredList = myRosterFull.filter((br) => br && isInjured(br.id));

  const handleSlotClick = (index) => {
    if (lineup[index] !== null) {
      const newLineup = [...lineup];
      newLineup[index] = null;
      updateRoster(userTeam.roster, userTeam.budget, newLineup);
    } else {
      setSlotToSelect(index);
    }
  };

  const assignToSlot = (brId) => {
    if (isInjured(brId)) return;
    const newLineup = [...lineup];
    newLineup[slotToSelect] = brId;
    updateRoster(userTeam.roster, userTeam.budget, newLineup);
    setSlotToSelect(null);
  };

  const FieldSlot = ({ index, positionClass }) => {
    const pId = lineup[index];
    const player = pId ? BRAINROT_DB.find((b) => b.id === pId) : null;
    return (
      <div
        onClick={() => handleSlotClick(index)}
        className={`absolute ${positionClass} transform -translate-x-1/2 -translate-y-1/2 flex flex-col items-center cursor-pointer group hover:scale-110 transition-transform z-10`}
      >
        <div
          className={`w-14 h-14 rounded-full border-2 ${
            player
              ? player.colorInfo.border + " bg-[#12398f]"
              : "border-dashed border-sky-500/50 bg-black/40"
          } flex items-center justify-center overflow-hidden shadow-[0_0_15px_rgba(0,0,0,0.5)]`}
        >
          {player ? (
            <img
              src={player.avatar}
              alt="avatar"
              className="w-full h-full object-cover"
            />
          ) : (
            <UserPlus size={20} className="text-sky-500/50" />
          )}
        </div>
        <span className="text-[10px] font-bold bg-black/80 px-2 py-0.5 rounded mt-1 text-white text-center w-24 truncate border border-[#1f4fb3] shadow-md">
          {player ? player.nome : "Vuoto"}
        </span>
      </div>
    );
  };

  return (
    <div className="max-w-6xl mx-auto mt-4 animate-fade-in flex flex-col lg:flex-row gap-6 lg:h-[82vh]">
      <div className="w-full lg:w-1/4 flex flex-col gap-4">
        <Card glow className="p-4" darkMode={darkMode}>
          <div className="text-center mb-6">
            <h2
              className={`text-2xl font-black uppercase ${
                darkMode ? "text-white" : "text-[#0b2b6e]"
              } truncate`}
            >
              {userTeam.teamName}
            </h2>
            <div className="text-sky-400 font-mono text-sm tracking-widest mt-1">
              {t.points}: {userTeam.totalScore.toFixed(1)}
            </div>
            <div className="text-orange-400 font-mono text-xs tracking-widest mt-1 uppercase">
              {t.round}: {round}
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <Button
              onClick={() => setActiveTab("FORMAZIONE")}
              variant={activeTab === "FORMAZIONE" ? "primary" : "secondary"}
              className="w-full text-sm py-3"
            >
              <Shield size={16} /> {t.lineup}
            </Button>
            <Button
              onClick={() => setActiveTab("ROSA")}
              variant={activeTab === "ROSA" ? "primary" : "secondary"}
              className="w-full text-sm py-3"
            >
              <Users size={16} /> {t.myRoster}
            </Button>
            <Button
              onClick={() => setActiveTab("CLASSIFICA")}
              variant={activeTab === "CLASSIFICA" ? "primary" : "secondary"}
              className="w-full text-sm py-3"
            >
              <Trophy size={16} /> {t.leaderboard}
            </Button>
          </div>
        </Card>
        {isHost && (
          <Card
            className="border-orange-500/50 bg-orange-500/10"
            darkMode={darkMode}
          >
            <h3 className="text-orange-400 font-mono text-sm font-bold uppercase mb-4 text-center">
              {t.adminPanel}
            </h3>
            <Button
              onClick={simulateRound}
              variant="accent"
              className="w-full py-4"
            >
              <Sparkles size={20} /> {t.simulateRound}
            </Button>
          </Card>
        )}
      </div>

      <Card
        className="w-full lg:w-3/4 flex-1 flex flex-col p-0 overflow-hidden min-h-[70vh] lg:min-h-0"
        darkMode={darkMode}
      >
        {/* TAB 1: FORMAZIONE */}
        {activeTab === "FORMAZIONE" && (
          <div className="p-6 h-full flex flex-col relative overflow-hidden bg-[#061a45]">
            <h2 className="text-2xl font-bold text-sky-400 mb-2 uppercase italic text-center z-10">
              {t.pitch} (5v5)
            </h2>
            <p className="text-[#8db4f5] text-xs font-mono text-center mb-4 z-10">
              I voti verranno calcolati SOLO per i 5 giocatori schierati in
              campo.
            </p>
            {injuredList.length > 0 && (
              <p className="text-red-300 text-xs font-mono text-center mb-4 z-10">
                🩹{" "}
                {injuredList
                  .map((br) => `${br.nome} (${injuries[br.id]})`)
                  .join(", ")}{" "}
                - {t.injuryHint}
              </p>
            )}

            <div
              className="flex-1 min-h-[440px] lg:min-h-[300px] relative w-full max-w-sm mx-auto bg-gradient-to-b from-emerald-700/40 to-teal-950/80 border-4 border-sky-500/50 rounded-lg overflow-hidden shadow-[0_0_30px_rgba(56,189,248,0.1)]"
              style={{
                backgroundImage:
                  "repeating-linear-gradient(0deg, transparent, transparent 40px, rgba(56,189,248,0.05) 40px, rgba(56,189,248,0.05) 80px)",
              }}
            >
              <div className="absolute top-1/2 left-0 w-full h-px bg-sky-500/30"></div>
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-24 h-24 border border-sky-500/30 rounded-full"></div>
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-16 border border-t-0 border-sky-500/30 rounded-b-lg"></div>
              <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-32 h-16 border border-b-0 border-sky-500/30 rounded-t-lg"></div>

              <FieldSlot index={0} positionClass="top-[15%] left-1/2" />
              <FieldSlot index={1} positionClass="top-[40%] left-1/2" />
              <FieldSlot index={2} positionClass="bottom-[35%] left-[25%]" />
              <FieldSlot index={3} positionClass="bottom-[35%] left-[75%]" />
              <FieldSlot index={4} positionClass="bottom-[10%] left-1/2" />
            </div>

            <div className="mt-6 pt-4 border-t border-[#12398f] z-10">
              <h3 className="text-[#8db4f5] font-mono text-sm mb-2">
                {t.bench}:
              </h3>
              <div className="flex gap-2 overflow-x-auto custom-scrollbar pb-2">
                {myRosterFull
                  .filter((br) => !lineup.includes(br.id))
                  .map((br, i) => (
                    <div
                      key={i}
                      onClick={() => openProfile(br)}
                      className="relative flex-shrink-0 cursor-pointer w-16 flex flex-col items-center"
                    >
                      {isInjured(br.id) && (
                        <span className="absolute -top-1 right-0 text-sm z-10">
                          🩹
                        </span>
                      )}
                      <img
                        src={br.avatar}
                        alt="av"
                        className={`w-12 h-12 rounded-full border-2 ${br.colorInfo.border} bg-[#0b2b6e] object-cover ${
                          isInjured(br.id) ? "opacity-50 grayscale" : ""
                        }`}
                      />
                      <span className="text-[9px] text-sky-300 truncate w-full text-center mt-1">
                        {br.nome}
                      </span>
                    </div>
                  ))}
                {myRosterFull.filter((br) => !lineup.includes(br.id)).length ===
                  0 && (
                  <span className="text-[#3267db] text-xs font-mono">
                    Nessun giocatore in panchina.
                  </span>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: ROSA */}
        {activeTab === "ROSA" && (
          <div className="p-6 h-full flex flex-col">
            <h2
              className={`text-2xl font-bold ${
                darkMode ? "text-white" : "text-[#0b2b6e]"
              } mb-6 uppercase italic`}
            >
              {t.myRoster}
            </h2>
            {myRosterFull.length === 0 ? (
              <div className="flex-1 flex items-center justify-center text-[#4a7fe8] font-mono flex-col gap-4">
                <Store size={48} className="opacity-50" />
                {t.noBrainrot}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 overflow-y-auto custom-scrollbar pr-2 pb-2">
                {myRosterFull.map((br, i) => {
                  const isStarter = lineup.includes(br.id);
                  const injured = isInjured(br.id);
                  const last = lastVoteOf(br.id);
                  return (
                    <div
                      key={i}
                      className={`p-4 rounded-xl border-2 ${
                        darkMode
                          ? "bg-[#0b2b6e]/50 text-white"
                          : "bg-sky-50 text-[#0b2b6e]"
                      } flex items-center gap-4 relative overflow-hidden ${
                        br.colorInfo.border
                      } ${br.colorInfo.glow}`}
                    >
                      <button
                        onClick={() => openProfile(br)}
                        className="absolute top-2 right-2 text-sky-500"
                      >
                        <Info size={18} />
                      </button>
                      <img
                        src={br.avatar}
                        alt="av"
                        className="w-16 h-16 rounded-full bg-[#12398f] border-2 border-[#3267db] object-cover"
                      />
                      <div>
                        <span
                          className={`text-[10px] font-bold uppercase tracking-wider ${br.colorInfo.color}`}
                        >
                          {lang === "EN" ? br.categoriaEN : br.categoriaIT}
                        </span>
                        <h3 className="font-bold text-lg leading-tight">
                          {br.nome}
                        </h3>
                        <span
                          className={`text-xs px-2 py-0.5 mt-1 rounded inline-block font-mono ${
                            isStarter
                              ? "bg-sky-900/50 text-sky-300 border border-sky-500"
                              : "bg-[#12398f] text-[#8db4f5]"
                          }`}
                        >
                          {isStarter ? t.starter : t.substitute}
                        </span>
                        {injured && (
                          <span className="ml-1 text-xs px-2 py-0.5 mt-1 rounded inline-block font-mono bg-red-900/50 text-red-300 border border-red-500">
                            🩹 {t.injuredFor(injuries[br.id])}
                          </span>
                        )}
                        <button
                          onClick={() => setHistoryBr(br)}
                          className="mt-2 flex items-center gap-2 text-xs font-mono px-2 py-1 rounded border border-orange-400/60 bg-orange-500/10 hover:bg-orange-500/20 transition-colors"
                        >
                          <span className="uppercase opacity-80">
                            {t.lastVote}:
                          </span>
                          <span
                            className={`font-black text-sm ${
                              last ? voteColor(last.vote) : "text-[#8db4f5]"
                            }`}
                          >
                            {last ? last.vote.toFixed(1) : "-"}
                          </span>
                          {last && (
                            <span className="opacity-60">
                              ({t.roundShort}
                              {last.round})
                            </span>
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: CLASSIFICA */}
        {activeTab === "CLASSIFICA" && (
          <div className="p-6 h-full flex flex-col">
            <h2 className="text-2xl font-bold text-orange-400 mb-6 uppercase italic flex items-center gap-3">
              <Trophy /> {t.leaderboard}
            </h2>
            <div className="flex-1 overflow-y-auto custom-scrollbar space-y-3">
              {sortedTeams.map((tItem, index) => (
                <div
                  key={tItem.userId}
                  className={`flex items-center p-4 rounded-lg border ${
                    tItem.userId === userTeam.userId
                      ? "bg-sky-900/20 border-sky-500"
                      : darkMode
                      ? "bg-[#12398f] border-[#1f4fb3]"
                      : "bg-sky-100 border-sky-300"
                  }`}
                >
                  <div className="w-10 text-2xl font-black text-[#4a7fe8] italic">
                    #{index + 1}
                  </div>
                  <div className="flex-1">
                    <div
                      className={`font-bold ${
                        darkMode ? "text-white" : "text-[#0b2b6e]"
                      } text-lg`}
                    >
                      {tItem.teamName}
                    </div>
                    <div className="text-xs text-[#8db4f5] font-mono">
                      Rosa: {tItem.roster.length}/8
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-orange-500 font-mono">
                      {tItem.totalScore.toFixed(1)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </Card>

      {/* MODALE SELEZIONE GIOCATORE */}
      <Modal
        isOpen={slotToSelect !== null}
        onClose={() => setSlotToSelect(null)}
        title={t.selectPlayer}
        darkMode={darkMode}
      >
        <div className="space-y-3">
          {myRosterFull.filter(
            (br) => !lineup.includes(br.id) && !isInjured(br.id)
          ).length === 0 && (
            <div className="text-center text-[#8db4f5] font-mono py-4">
              Nessun giocatore disponibile in panchina.
            </div>
          )}
          {myRosterFull
            .filter((br) => !lineup.includes(br.id) && !isInjured(br.id))
            .map((br) => (
              <div
                key={br.id}
                onClick={() => assignToSlot(br.id)}
                className="flex items-center gap-4 p-3 rounded-lg border border-[#1f4fb3] bg-[#12398f] cursor-pointer hover:border-sky-500 transition-colors"
              >
                <img
                  src={br.avatar}
                  alt="av"
                  className="w-10 h-10 rounded-full bg-[#0b2b6e] object-cover"
                />
                <div className="flex-1">
                  <div className="font-bold text-white">{br.nome}</div>
                  <div className={`text-[10px] ${br.colorInfo.color}`}>
                    {br.categoriaIT}
                  </div>
                </div>
                <UserPlus className="text-sky-400" size={20} />
              </div>
            ))}
        </div>
      </Modal>

      {/* MODALE STORICO VOTI */}
      <Modal
        isOpen={historyBr !== null}
        onClose={() => setHistoryBr(null)}
        title={t.voteHistory}
        darkMode={darkMode}
      >
        {historyBr &&
          (() => {
            const entries = [...(ratings[historyBr.id] || [])].reverse();
            const voted = entries.filter((e) => typeof e.vote === "number");
            const avg = voted.length
              ? voted.reduce((sum, e) => sum + e.vote, 0) / voted.length
              : null;
            return (
              <div className="flex flex-col gap-4">
                <div className="flex items-center gap-3">
                  <img
                    src={historyBr.avatar}
                    alt="av"
                    className={`w-14 h-14 rounded-full border-2 ${historyBr.colorInfo.border} bg-[#12398f] object-cover`}
                  />
                  <div className="flex-1">
                    <div className="font-black text-lg leading-tight">
                      {historyBr.nome}
                    </div>
                    <div
                      className={`text-[10px] font-bold uppercase ${historyBr.colorInfo.color}`}
                    >
                      {lang === "EN"
                        ? historyBr.categoriaEN
                        : historyBr.categoriaIT}
                    </div>
                  </div>
                  {avg !== null && (
                    <div className="text-right">
                      <div className="font-mono text-[10px] uppercase opacity-70">
                        {t.averageVote}
                      </div>
                      <div className={`text-2xl font-black ${voteColor(avg)}`}>
                        {avg.toFixed(1)}
                      </div>
                    </div>
                  )}
                </div>
                {entries.length === 0 ? (
                  <div className="text-center font-mono text-sm text-[#8db4f5] py-4">
                    {t.noVotes}
                  </div>
                ) : (
                  <div className="flex flex-col gap-2 max-h-72 overflow-y-auto custom-scrollbar pr-1">
                    {entries.map((e) => (
                      <div
                        key={e.round}
                        className={`flex justify-between items-center px-3 py-2 rounded-lg border font-mono text-sm ${
                          darkMode
                            ? "bg-[#061a45] border-[#1f4fb3]"
                            : "bg-sky-50 border-sky-300"
                        }`}
                      >
                        <span className="font-bold">
                          {t.round} {e.round}
                        </span>
                        {typeof e.vote === "number" ? (
                          <span
                            className={`text-lg font-black ${voteColor(e.vote)}`}
                          >
                            {e.vote.toFixed(1)}
                          </span>
                        ) : (
                          <span className="text-xs text-[#8db4f5]">
                            {e.status === "injured"
                              ? t.injuredNoVote
                              : t.benchNoVote}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })()}
      </Modal>
    </div>
  );
};

// Avvisa il giocatore (toast) quando un suo titolare si infortuna
const InjuryWatcher = ({ team }) => {
  const { addToast } = useToast();
  const seen = useRef(null);
  useEffect(() => {
    if (!team) return;
    const current = team.injuries || {};
    if (seen.current === null) {
      seen.current = { ...current };
      return;
    }
    Object.entries(current).forEach(([id, n]) => {
      if (!(id in seen.current)) {
        const br = BRAINROT_DB.find((b) => b.id === id);
        if (br)
          addToast(
            `🩹 ${br.nome} si è infortunato! Fuori ${n} ${
              n === 1 ? "giornata" : "giornate"
            }: schiera un panchinaro.`,
            "error"
          );
      }
    });
    seen.current = { ...current };
  }, [team]);
  return null;
};

// Musica: menu principale = Under the Floodlights, dentro una stanza = Game.mp3
const useBackgroundMusic = (view, muted) => {
  const menuRef = useRef(null);
  const gameRef = useRef(null);
  const latest = useRef({ view, muted });
  latest.current = { view, muted };

  const sync = useCallback(() => {
    const menu = menuRef.current;
    const game = gameRef.current;
    if (!menu || !game) return;
    const { view: v, muted: m } = latest.current;
    const inRoom = v !== "menu";
    const target = inRoom ? game : menu;
    const other = inRoom ? menu : game;
    if (!other.paused) other.pause();
    if (m) {
      if (!target.paused) target.pause();
      return;
    }
    if (target.paused) {
      const p = target.play();
      if (p && typeof p.catch === "function") p.catch(() => {});
    }
  }, []);

  useEffect(() => {
    const menu = new Audio(ASSETS.menuMusic);
    menu.loop = true;
    menu.volume = 0.5;
    const game = new Audio(ASSETS.gameMusic);
    game.loop = true;
    game.volume = 0.35;
    game.preload = "metadata";
    menuRef.current = menu;
    gameRef.current = game;
    sync();
    // I browser bloccano l'audio finché non c'è un'interazione: si riprova al primo tocco/click
    const unlock = () => sync();
    window.addEventListener("click", unlock);
    window.addEventListener("touchend", unlock);
    window.addEventListener("keydown", unlock);
    return () => {
      window.removeEventListener("click", unlock);
      window.removeEventListener("touchend", unlock);
      window.removeEventListener("keydown", unlock);
      menu.pause();
      game.pause();
      menuRef.current = null;
      gameRef.current = null;
    };
  }, [sync]);

  useEffect(() => {
    sync();
  }, [view, muted, sync]);
};

// ==========================================
// 8. APP PRINCIPALE E LOGICA CENTRALE
// ==========================================
export default function App() {
  const [user, setUser] = useState(null);
  const [view, setView] = useState("menu");
  const [roomCode, setRoomCode] = useState(null);
  const [roomData, setRoomData] = useState(null);
  const [teams, setTeams] = useState([]);

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [selectedProfile, setSelectedProfile] = useState(null);

  const [darkMode, setDarkMode] = useState(true);
  const [lang, setLang] = useState("IT");
  const t = TRANSLATIONS[lang];

  const [muted, setMuted] = useState(() => {
    try {
      return window.localStorage.getItem("fbr_muted") === "1";
    } catch (e) {
      return false;
    }
  });
  useEffect(() => {
    try {
      window.localStorage.setItem("fbr_muted", muted ? "1" : "0");
    } catch (e) {}
  }, [muted]);
  useBackgroundMusic(view, muted);

  const [teamNameInput, setTeamNameInput] = useState("");
  const [roomCodeInput, setRoomCodeInput] = useState("");

  useEffect(() => {
    signInAnonymously(auth).catch((err) => console.error(err));
    return onAuthStateChanged(auth, setUser);
  }, []);

  useEffect(() => {
    if (!user || !roomCode) return;
    const unsubRoom = onSnapshot(collection(db, "rooms"), (snap) => {
      const room = snap.docs.find((doc) => doc.id === roomCode);
      if (room) {
        setRoomData({ id: room.id, ...room.data() });
        if (room.data().status === "playing" && view === "lobby")
          setView("market");
      } else {
        setRoomCode(null);
        setView("menu");
      }
    });
    const unsubTeams = onSnapshot(collection(db, "teams"), (snap) => {
      setTeams(
        snap.docs
          .map((doc) => ({ id: doc.id, ...doc.data() }))
          .filter((team) => team.roomId === roomCode)
      );
    });
    return () => {
      unsubRoom();
      unsubTeams();
    };
  }, [user, roomCode, view]);

  const myTeam = useMemo(
    () => teams.find((team) => team.userId === user?.uid),
    [teams, user]
  );
  const isHost = useMemo(
    () => roomData?.hostId === user?.uid,
    [roomData, user]
  );

  const createRoom = async (e) => {
    e.preventDefault();
    if (!user || !teamNameInput.trim()) return;
    const code = Math.random().toString(36).substring(2, 8).toUpperCase();
    await setDoc(doc(db, "rooms", code), {
      hostId: user.uid,
      status: "lobby",
      createdAt: Date.now(),
    });
    await setDoc(doc(db, "teams", `${code}_${user.uid}`), {
      roomId: code,
      userId: user.uid,
      teamName: teamNameInput.toUpperCase(),
      budget: 500,
      roster: [],
      lineup: [null, null, null, null, null],
      totalScore: 0,
    });
    setRoomCode(code);
    setShowCreateModal(false);
    setTeamNameInput("");
    setView("lobby");
  };

  const joinRoom = async (e) => {
    e.preventDefault();
    if (!user || !teamNameInput.trim() || !roomCodeInput.trim()) return;
    const code = roomCodeInput.toUpperCase();
    await setDoc(doc(db, "teams", `${code}_${user.uid}`), {
      roomId: code,
      userId: user.uid,
      teamName: teamNameInput.toUpperCase(),
      budget: 500,
      roster: [],
      lineup: [null, null, null, null, null],
      totalScore: 0,
    });
    setRoomCode(code);
    setShowJoinModal(false);
    setTeamNameInput("");
    setRoomCodeInput("");
    setView("lobby");
  };

  const startGame = async () => {
    if (!isHost) return;
    await setDoc(doc(db, "rooms", roomCode), {
      ...roomData,
      status: "playing",
    });
    setView("market");
  };

  const updateRoster = async (newRoster, newBudget, newLineup) => {
    if (!myTeam) return;
    await setDoc(doc(db, "teams", myTeam.id), {
      ...myTeam,
      roster: newRoster,
      budget: newBudget,
      lineup: newLineup || myTeam.lineup,
    });
  };

  const leaveRoom = async () => {
    if (myTeam) await deleteDoc(doc(db, "teams", myTeam.id));
    setRoomCode(null);
    setView("menu");
  };

  const simulateRound = async () => {
    if (!isHost || !teams || !roomCode) return;
    const round = (roomData?.round || 0) + 1;
    const injuryStart = getInjuryStartRound(roomCode);
    // controllo infortuni: solo dopo la giornata di inizio, poi ogni INJURY.EVERY giornate
    const checkInjuries =
      round > injuryStart && (round - injuryStart - 1) % INJURY.EVERY === 0;
    const injuryReport = [];

    const updates = teams.map(async (team) => {
      const lineup = [...(team.lineup || [null, null, null, null, null])];
      const wasInjured = team.injuries || {};
      const injuries = { ...wasInjured };
      const ratings = { ...(team.ratings || {}) };
      let roundScore = 0;

      // 1) Voti: li ricevono solo i titolari sani. Panchina e infortunati: nessun voto.
      (team.roster || []).forEach((brId) => {
        const br = BRAINROT_DB.find((b) => b.id === brId);
        if (!br) return;
        const history = [...(ratings[brId] || [])];
        if ((wasInjured[brId] || 0) > 0) {
          history.push({ round, vote: null, status: "injured" });
        } else if (lineup.includes(brId)) {
          const vote = rollVote(br.tier);
          roundScore += vote;
          history.push({ round, vote, status: "starter" });
        } else {
          history.push({ round, vote: null, status: "bench" });
        }
        ratings[brId] = history;
      });

      // un infortunato non può restare in campo
      lineup.forEach((id, slot) => {
        if (id && (wasInjured[id] || 0) > 0) lineup[slot] = null;
      });

      // 2) Chi era già infortunato recupera una giornata
      Object.keys(injuries).forEach((id) => {
        injuries[id] -= 1;
        if (injuries[id] <= 0) delete injuries[id];
      });

      // 3) Possibile nuovo infortunio di un titolare (40%)
      if (checkInjuries && Math.random() < INJURY.CHANCE) {
        const candidates = lineup
          .map((id, slot) => ({ id, slot }))
          .filter(({ id }) => id && !injuries[id]);
        if (candidates.length > 0) {
          const pick = candidates[Math.floor(Math.random() * candidates.length)];
          const roundsOut = 1 + Math.floor(Math.random() * INJURY.MAX_ROUNDS_OUT);
          injuries[pick.id] = roundsOut;
          lineup[pick.slot] = null; // esce dal campo: va schierato un panchinaro
          const br = BRAINROT_DB.find((b) => b.id === pick.id);
          injuryReport.push(
            `${team.teamName}: ${br ? br.nome : pick.id} (${roundsOut} ${
              roundsOut === 1 ? "giornata" : "giornate"
            })`
          );
        }
      }

      return setDoc(doc(db, "teams", team.id), {
        ...team,
        totalScore: team.totalScore + roundScore,
        lineup,
        injuries,
        ratings,
      });
    });
    await Promise.all(updates);
    await setDoc(doc(db, "rooms", roomCode), { round }, { merge: true });

    alert(
      `Giornata ${round} simulata! I voti dei titolari sono stati calcolati.` +
        (injuryReport.length > 0
          ? `\n\n🩹 Infortuni:\n${injuryReport.join("\n")}`
          : "")
    );
  };

  return (
    <ToastProvider>
      <InjuryWatcher team={myTeam} />
      <div
        className={`min-h-screen ${
          darkMode
            ? "bg-gradient-to-br from-[#061a45] via-[#0b2b6e] to-[#0a4d96] text-sky-100"
            : "bg-gradient-to-br from-sky-100 via-sky-50 to-blue-100 text-[#0b2b6e]"
        } font-sans selection:bg-orange-400/40 overflow-x-hidden pt-20 pb-8 px-4`}
      >
        <div className="fixed inset-0 pointer-events-none z-0">
          <div
            className={`absolute top-1/4 left-1/4 w-96 h-96 ${
              darkMode ? "bg-sky-400/15" : "bg-sky-300/40"
            } rounded-full blur-[100px]`}
          ></div>
          <div
            className={`absolute bottom-1/4 right-1/4 w-96 h-96 ${
              darkMode ? "bg-orange-500/10" : "bg-orange-200/50"
            } rounded-full blur-[100px]`}
          ></div>
        </div>

        <div className="relative z-10 h-full">
          {/* TOP NAV */}
          <div
            className={`w-full p-4 flex justify-between items-center ${
              darkMode
                ? "bg-[#0b2b6e] border-orange-400/70 text-white"
                : "bg-white border-orange-300 text-[#0b2b6e]"
            } border-b-2 shadow-md fixed top-0 left-0 z-40`}
          >
            <img
              src={ASSETS.logo}
              alt="FantaBrainrot"
              draggable={false}
              className="h-9 w-auto select-none"
            />
            <div className="flex items-center gap-3">
              {roomCode && view !== "menu" && view !== "lobby" && (
                <div className="flex gap-2 mr-2">
                  <Button
                    onClick={() => setView("market")}
                    variant={view === "market" ? "primary" : "secondary"}
                    className="px-3 py-1 text-xs"
                  >
                    Mercato
                  </Button>
                  <Button
                    onClick={() => setView("dashboard")}
                    variant={view === "dashboard" ? "primary" : "secondary"}
                    className="px-3 py-1 text-xs"
                  >
                    Rosa / Squadra
                  </Button>
                  <Button
                    onClick={leaveRoom}
                    variant="danger"
                    className="px-3 py-1 text-xs"
                  >
                    Esci
                  </Button>
                </div>
              )}
              <button
                onClick={() => setMuted((m) => !m)}
                title={muted ? t.musicOff : t.musicOn}
                className={`p-2 rounded-lg border ${
                  darkMode
                    ? "bg-[#12398f] border-[#1f4fb3] text-sky-400"
                    : "bg-sky-100 border-sky-300 text-sky-600"
                } hover:bg-sky-900/30`}
              >
                {muted ? <VolumeX size={20} /> : <Volume2 size={20} />}
              </button>
              <button
                onClick={() => setShowSettingsModal(true)}
                className={`p-2 rounded-lg border ${
                  darkMode
                    ? "bg-[#12398f] border-[#1f4fb3] text-sky-400"
                    : "bg-sky-100 border-sky-300 text-sky-600"
                } hover:bg-sky-900/30`}
              >
                <Settings size={20} />
              </button>
            </div>
          </div>

          {!user && (
            <div className="flex items-center justify-center h-[75vh]">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-sky-400"></div>
            </div>
          )}

          {/* VISTE SCHERMATE PRINCIPALI */}
          {user && view === "menu" && (
            <MainMenu
              setView={setView}
              setRoomCodeModal={setShowCreateModal}
              setJoinModal={setShowJoinModal}
              t={t}
              darkMode={darkMode}
            />
          )}
          {user && view === "lobby" && (
            <RoomLobby
              roomCode={roomCode}
              teams={teams}
              isHost={isHost}
              startGame={startGame}
              leaveRoom={leaveRoom}
              t={t}
              darkMode={darkMode}
            />
          )}
          {user && view === "market" && myTeam && (
            <Market
              userTeam={myTeam}
              updateRoster={updateRoster}
              lang={lang}
              t={t}
              darkMode={darkMode}
              openProfile={setSelectedProfile}
            />
          )}
          {user && view === "dashboard" && myTeam && (
            <Dashboard
              roomCode={roomCode}
              teams={teams}
              userTeam={myTeam}
              isHost={isHost}
              round={roomData?.round || 0}
              simulateRound={simulateRound}
              updateRoster={updateRoster}
              lang={lang}
              t={t}
              darkMode={darkMode}
              openProfile={setSelectedProfile}
            />
          )}
        </div>

        {/* MODALI (Crea, Unisciti, Impostazioni) */}
        <Modal
          isOpen={showCreateModal}
          onClose={() => setShowCreateModal(false)}
          title={t.createRoom}
          darkMode={darkMode}
        >
          <form onSubmit={createRoom} className="flex flex-col gap-4">
            <Input
              value={teamNameInput}
              onChange={(e) => setTeamNameInput(e.target.value)}
              placeholder={t.teamNamePlaceholder}
              maxLength={20}
              darkMode={darkMode}
            />
            <Button type="submit" variant="primary">
              {t.generateAndEnter}
            </Button>
          </form>
        </Modal>

        <Modal
          isOpen={showJoinModal}
          onClose={() => setShowJoinModal(false)}
          title={t.joinRoom}
          darkMode={darkMode}
        >
          <form onSubmit={joinRoom} className="flex flex-col gap-4">
            <Input
              value={roomCodeInput}
              onChange={(e) => setRoomCodeInput(e.target.value.toUpperCase())}
              placeholder={t.roomCodePlaceholder}
              maxLength={8}
              darkMode={darkMode}
            />
            <Input
              value={teamNameInput}
              onChange={(e) => setTeamNameInput(e.target.value)}
              placeholder={t.teamNamePlaceholder}
              maxLength={20}
              darkMode={darkMode}
            />
            <Button type="submit" variant="primary">
              {t.enterLobby}
            </Button>
          </form>
        </Modal>

        <Modal
          isOpen={showSettingsModal}
          onClose={() => setShowSettingsModal(false)}
          title={t.settingsTitle}
          darkMode={darkMode}
        >
          <div className="flex flex-col gap-6">
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => setDarkMode(true)}
                className={`p-3 rounded-lg border font-mono text-sm font-bold flex items-center justify-center gap-2 ${
                  darkMode
                    ? "bg-sky-900/40 border-sky-400 text-sky-200"
                    : "bg-sky-100"
                }`}
              >
                <Moon size={16} /> Dark
              </button>
              <button
                onClick={() => setDarkMode(false)}
                className={`p-3 rounded-lg border font-mono text-sm font-bold flex items-center justify-center gap-2 ${
                  !darkMode
                    ? "bg-sky-100 border-sky-500 text-sky-800"
                    : "bg-[#12398f]"
                }`}
              >
                <Sun size={16} /> Light
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => setLang("IT")}
                className={`p-3 rounded-lg border font-mono text-sm font-bold flex items-center justify-center gap-2 ${
                  lang === "IT" ? "bg-sky-600 text-white" : "bg-[#12398f]"
                }`}
              >
                🇮🇹 IT
              </button>
              <button
                onClick={() => setLang("EN")}
                className={`p-3 rounded-lg border font-mono text-sm font-bold flex items-center justify-center gap-2 ${
                  lang === "EN" ? "bg-sky-600 text-white" : "bg-[#12398f]"
                }`}
              >
                🇬🇧 EN
              </button>
            </div>
            <Button
              onClick={() => setShowSettingsModal(false)}
              variant="primary"
              className="mt-2 w-full"
            >
              {t.close}
            </Button>
          </div>
        </Modal>

        {/* MODALE: PROFILO GIOCATORE (FIGURINA) */}
        <Modal
          isOpen={selectedProfile !== null}
          onClose={() => setSelectedProfile(null)}
          title={t.profile}
          darkMode={darkMode}
        >
          {selectedProfile && (
            <div className="flex flex-col items-center">
              <div
                className={`w-32 h-32 rounded-full border-4 ${selectedProfile.colorInfo.border} bg-[#12398f] overflow-hidden mb-4 shadow-[0_0_20px_rgba(0,0,0,0.5)]`}
              >
                <img
                  src={selectedProfile.avatar}
                  alt="avatar"
                  className="w-full h-full object-cover"
                />
              </div>
              <h2
                className={`text-2xl font-black ${
                  darkMode ? "text-white" : "text-[#0b2b6e]"
                } mb-1 text-center`}
              >
                {selectedProfile.nome}
              </h2>
              <div
                className={`text-xs font-bold uppercase tracking-wider px-3 py-1 rounded border ${selectedProfile.colorInfo.border} ${selectedProfile.colorInfo.color} mb-6`}
              >
                {lang === "EN"
                  ? selectedProfile.categoriaEN
                  : selectedProfile.categoriaIT}
              </div>

              <div
                className={`w-full p-4 rounded-lg border ${
                  darkMode
                    ? "bg-[#061a45] border-[#1f4fb3]"
                    : "bg-sky-50 border-sky-300"
                } flex flex-col gap-3 font-mono text-sm`}
              >
                <div className="flex justify-between border-b border-[#1f4fb3]/50 pb-2">
                  <span className="text-[#8db4f5]">{t.height}</span>
                  <span
                    className={`font-bold ${
                      darkMode ? "text-white" : "text-[#0b2b6e]"
                    }`}
                  >
                    {selectedProfile.stats.altezza}
                  </span>
                </div>
                <div className="flex justify-between border-b border-[#1f4fb3]/50 pb-2">
                  <span className="text-[#8db4f5]">{t.weight}</span>
                  <span
                    className={`font-bold ${
                      darkMode ? "text-white" : "text-[#0b2b6e]"
                    }`}
                  >
                    {selectedProfile.stats.peso}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#8db4f5]">{t.secretMove}</span>
                  <span className="font-bold text-orange-400 italic">
                    {selectedProfile.stats.mossa}
                  </span>
                </div>
              </div>
            </div>
          )}
        </Modal>
      </div>
    </ToastProvider>
  );
}

const styles = `
  @keyframes splash-bounce {
    0% { transform: scale(1) rotate(-6deg); }
    100% { transform: scale(1.1) rotate(-6deg); }
  }
  .minecraft-splash {
    color: #fb7f49;
    text-shadow: 2px 2px 0px #061a45;
    animation: splash-bounce 0.5s alternate infinite ease-in-out;
    transform: rotate(-6deg);
  }
  @keyframes shine { 100% { transform: skewX(-12deg) translateX(200%); } }
  .animate-shine { animation: shine 0.7s infinite; }
  @keyframes fade-in { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
  .animate-fade-in { animation: fade-in 0.4s ease-out forwards; }
  @keyframes scale-up { from { opacity: 0; transform: scale(0.95); } to { opacity: 1; transform: scale(1); } }
  .animate-scale-up { animation: scale-up 0.2s ease-out forwards; }
  @keyframes slide-in-right { from { opacity: 0; transform: translateX(100%); } to { opacity: 1; transform: translateX(0); } }
  .animate-slide-in-right { animation: slide-in-right 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards; }
  .custom-scrollbar::-webkit-scrollbar { width: 6px; }
  .custom-scrollbar::-webkit-scrollbar-track { background: rgba(0,0,0,0.1); border-radius: 4px; }
  .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(0,0,0,0.3); border-radius: 4px; }
  .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #fb7f49; }
`;
if (typeof document !== "undefined") {
  const styleSheet = document.createElement("style");
  styleSheet.innerText = styles;
  document.head.appendChild(styleSheet);
}
