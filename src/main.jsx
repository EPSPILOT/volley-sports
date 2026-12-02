import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Activity, BarChart3, CalendarDays, Camera, CheckCircle2, ChevronRight,
  CircleHelp, Clapperboard, Cloud, Eye, Film, Flag, Gauge, Home, MonitorPlay,
  Play, Radio, Settings, Shield, Signal, Square, Trophy, Users, Video,
  Volleyball, Wifi, X, Zap
} from "lucide-react";
import "./styles.css";

const initialMatch = {
  home: "CABV Bouarfa", away: "CODM Meknès", homeShort: "CABV", awayShort: "CODM",
  homeScore: 18, awayScore: 16, homeSets: 2, awaySets: 1, set: 4,
  competition: "Championnat National — Seniors Hommes", venue: "Salle couverte",
  status: "LIVE"
};

function App() {
  const [page, setPage] = useState("overview");
  const [match, setMatch] = useState(initialMatch);
  const [events, setEvents] = useState([
    { id: 1, team: "CABV", type: "Attack point", player: "#7", time: "Set 4 · 08:42" },
    { id: 2, team: "CODM", type: "Service error", player: "#11", time: "Set 4 · 08:19" },
    { id: 3, team: "CABV", type: "Block point", player: "#3", time: "Set 4 · 07:55" }
  ]);
  const [broadcast, setBroadcast] = useState(false);
  const [cameraReady, setCameraReady] = useState(false);
  const [cameraError, setCameraError] = useState("");
  const [streamUrl, setStreamUrl] = useState("");
  const [toast, setToast] = useState("");
  const videoRef = useRef(null);
  const cameraStream = useRef(null);

  const notify = (message) => {
    setToast(message);
    window.clearTimeout(notify.timer);
    notify.timer = window.setTimeout(() => setToast(""), 2600);
  };

  const addPoint = (team) => {
    setMatch(m => ({ ...m, [team === "home" ? "homeScore" : "awayScore"]: m[team === "home" ? "homeScore" : "awayScore"] + 1 }));
    const teamName = team === "home" ? match.homeShort : match.awayShort;
    setEvents(e => [{ id: Date.now(), team: teamName, type: "Point recorded", player: "—", time: `Set ${match.set} · Now` }, ...e]);
  };

  const undoPoint = () => {
    const last = events[0];
    if (!last || last.type !== "Point recorded") return notify("Aucune action récente à annuler.");
    setMatch(m => ({ ...m, [last.team === match.homeShort ? "homeScore" : "awayScore"]: Math.max(0, m[last.team === match.homeShort ? "homeScore" : "awayScore"] - 1) }));
    setEvents(e => e.slice(1));
    notify("Dernier point annulé.");
  };

  const startCamera = async () => {
    setCameraError("");
    try {
      const media = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      cameraStream.current = media;
      if (videoRef.current) videoRef.current.srcObject = media;
      setCameraReady(true);
    } catch {
      setCameraError("Caméra indisponible. Vérifiez les autorisations du navigateur et utilisez HTTPS ou localhost.");
    }
  };

  const stopCamera = () => {
    cameraStream.current?.getTracks().forEach(track => track.stop());
    cameraStream.current = null;
    setCameraReady(false);
  };

  useEffect(() => () => cameraStream.current?.getTracks().forEach(track => track.stop()), []);

  const nav = [
    ["overview", Home, "Vue d'ensemble"],
    ["matches", CalendarDays, "Match Center"],
    ["scouting", BarChart3, "VOLLEY STAT"],
    ["stream", Radio, "VOLLEY STREAM"],
    ["audience", MonitorPlay, "VOLLEY TV"]
  ];

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark"><Volleyball size={23}/></div>
          <div><strong>VOLLEY<span>SPORTS</span></strong><small>MANAGEMENT PLATFORM</small></div>
        </div>
        <div className="workspace-label">WORKSPACE</div>
        <nav>
          {nav.map(([id, Icon, label]) => (
            <button key={id} className={`nav-item ${page === id ? "active" : ""}`} onClick={() => setPage(id)}>
              <Icon size={18}/><span>{label}</span>{id === "stream" && <i className="nav-dot"/>}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="tenant-card">
            <div className="tenant-avatar">CB</div>
            <div><b>CABV Bouarfa</b><small>Club workspace</small></div>
            <ChevronRight size={15}/>
          </div>
          <button className="nav-item muted" onClick={() => notify("Paramètres — bientôt disponibles")}><Settings size={18}/>Paramètres</button>
          <div className="sidebar-foot"><Shield size={14}/> Secure club workspace</div>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div className="breadcrumb">Workspace <ChevronRight size={14}/> <b>{nav.find(n => n[0] === page)?.[2]}</b></div>
          <div className="top-actions"><span className="system-status"><i/> Systems operational</span><button className="icon-btn" onClick={() => notify("Centre d'aide — bientôt disponible")}><CircleHelp size={18}/></button><div className="user-avatar">AA</div></div>
        </header>

        <div className="content">
          {page === "overview" && <Overview match={match} setPage={setPage} />}
          {page === "matches" && <MatchCenter match={match} setPage={setPage} />}
          {page === "scouting" && <Scouting match={match} events={events} addPoint={addPoint} undoPoint={undoPoint} />}
          {page === "stream" && <Stream match={match} broadcast={broadcast} setBroadcast={setBroadcast} cameraReady={cameraReady} startCamera={startCamera} stopCamera={stopCamera} videoRef={videoRef} cameraError={cameraError} streamUrl={streamUrl} setStreamUrl={setStreamUrl} notify={notify} />}
          {page === "audience" && <Audience match={match} broadcast={broadcast} />}
        </div>
        <footer className="footer"><span>VOLLEY SPORTS <b>·</b> MVP 0.1.0</span><span>Human first. Data driven.</span></footer>
      </main>
      {toast && <div className="toast"><CheckCircle2 size={17}/>{toast}</div>}
    </div>
  );
}

function PageHeading({ eyebrow, title, description, action }) {
  return <div className="page-heading"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{description}</p></div>{action}</div>;
}

function LiveCard({ match, onClick }) {
  return <div className="live-card">
    <div className="live-card-top"><span className="live-pill"><i/> LIVE MATCH</span><span className="competition">{match.competition}</span></div>
    <div className="scoreline">
      <div className="team"><div className="team-crest crest-blue">CB</div><b>{match.home}</b><small>HOME</small></div>
      <div className="score-center"><div className="score">{match.homeScore}<em>:</em>{match.awayScore}</div><span>SET {match.set}</span><div className="sets">{match.homeSets} <small>SETS</small> {match.awaySets}</div></div>
      <div className="team"><div className="team-crest crest-orange">CM</div><b>{match.away}</b><small>AWAY</small></div>
    </div>
    <div className="live-card-bottom"><span><Signal size={14}/> Match in progress</span><button className="btn btn-light" onClick={onClick}>Open match <ChevronRight size={15}/></button></div>
  </div>;
}

function Overview({ match, setPage }) {
  return <>
    <PageHeading eyebrow="CLUB WORKSPACE / OVERVIEW" title="Vue d'ensemble" description="Suivez vos matchs, vos statistiques et votre activité de diffusion." action={<button className="btn btn-primary" onClick={() => setPage("matches")}><CalendarDays size={16}/> Match Center</button>}/>
    <div className="welcome-strip"><div><span className="welcome-label">WELCOME BACK</span><h2>Bonjour, CABV Bouarfa</h2><p>Votre espace club est prêt. Voici l'activité de votre équipe.</p></div><div className="welcome-icon"><Volleyball size={34}/></div></div>
    <div className="stats-grid">
      <Metric icon={CalendarDays} label="Matchs cette saison" value="18" change="+3 ce mois" />
      <Metric icon={Activity} label="Événements enregistrés" value="1,284" change="Toutes compétitions" />
      <Metric icon={Video} label="Diffusions" value="06" change="2 en préparation" />
      <Metric icon={Users} label="Joueurs actifs" value="14" change="Effectif senior" />
    </div>
    <div className="section-title"><div><h3>Match en cours</h3><p>Score synchronisé avec VOLLEY STAT</p></div><span className="subtle-link" onClick={() => setPage("matches")}>Tous les matchs <ChevronRight size={14}/></span></div>
    <LiveCard match={match} onClick={() => setPage("scouting")}/>
    <div className="two-col">
      <div className="panel"><div className="panel-head"><div><h3>Accès rapides</h3><p>Vos outils de travail</p></div></div><div className="quick-grid">
        <Quick icon={BarChart3} title="Saisie statistique" desc="Enregistrer les actions" click={() => setPage("scouting")}/>
        <Quick icon={Radio} title="Lancer un direct" desc="Configurer VOLLEY STREAM" click={() => setPage("stream")}/>
        <Quick icon={MonitorPlay} title="Espace public" desc="Aperçu VOLLEY TV" click={() => setPage("audience")}/>
        <Quick icon={Film} title="Archives vidéo" desc="Bientôt disponible" click={() => setPage("audience")}/>
      </div></div>
      <div className="panel"><div className="panel-head"><div><h3>Architecture plateforme</h3><p>Un seul match, des données partagées</p></div><Cloud size={19} className="muted-icon"/></div><div className="module-list"><Module name="VOLLEY STAT" desc="Score & statistiques" status="Connecté"/><Module name="VOLLEY STREAM" desc="Production & diffusion" status="MVP"/><Module name="VOLLEY TV" desc="Expérience spectateur" status="Aperçu"/><Module name="VOLLEY CLOUD" desc="Vidéo & distribution" status="À construire"/></div></div>
    </div>
  </>;
}

function Metric({ icon: Icon, label, value, change }) {
  return <div className="metric-card"><div className="metric-top"><span>{label}</span><Icon size={18}/></div><strong>{value}</strong><small>{change}</small></div>;
}
function Quick({ icon: Icon, title, desc, click }) {
  return <button className="quick-item" onClick={click}><div className="quick-icon"><Icon size={19}/></div><div><b>{title}</b><small>{desc}</small></div><ChevronRight size={16}/></button>;
}
function Module({ name, desc, status }) {
  return <div className="module-row"><div className="module-check"><CheckCircle2 size={16}/></div><div className="module-copy"><b>{name}</b><small>{desc}</small></div><span className={`module-status ${status === "À construire" ? "pending" : ""}`}>{status}</span></div>;
}

function MatchCenter({ match, setPage }) {
  return <>
    <PageHeading eyebrow="COMPETITIONS / MATCH CENTER" title="Match Center" description="Préparez et suivez les rencontres de votre club." action={<button className="btn btn-primary" onClick={() => setPage("scouting")}><Zap size={16}/> Ouvrir le live scoring</button>}/>
    <div className="filter-row"><button className="filter active">Tous les matchs</button><button className="filter">En direct</button><button className="filter">À venir</button><button className="filter">Terminés</button></div>
    <div className="match-list-card"><div className="match-list-header"><b>Championnat National — Seniors Hommes</b><span>SAISON 2026/2027</span></div><div className="match-list-row"><div className="match-date"><b>02</b><small>DÉC</small></div><div className="match-teams"><b>{match.home} <span>vs</span> {match.away}</b><small>{match.venue} · Match de championnat</small></div><span className="live-pill"><i/> LIVE</span><button className="btn btn-light" onClick={() => setPage("scouting")}>Suivre <ChevronRight size={14}/></button></div></div>
    <div className="empty-note"><CalendarDays size={21}/><b>Votre calendrier complet sera disponible dans la prochaine version.</b><span>La création de compétitions et la gestion multi-clubs sont prévues dans le socle SaaS.</span></div>
  </>;
}

function Scouting({ match, events, addPoint, undoPoint }) {
  return <>
    <PageHeading eyebrow="VOLLEY STAT / LIVE SCOUTING" title="Saisie statistique" description="Enregistrez les points en temps réel. Les changements alimentent le score partagé." action={<span className="live-pill"><i/> MATCH LIVE</span>}/>
    <LiveCard match={match} onClick={() => {}}/>
    <div className="scouting-layout">
      <div className="panel scoring-panel"><div className="panel-head"><div><h3>Point rapide</h3><p>Sélectionnez l'équipe qui marque</p></div><span className="keyboard-hint">LIVE INPUT</span></div>
        <div className="point-buttons"><button className="point-btn home" onClick={() => addPoint("home")}><span>{match.homeShort}</span><b>+1</b><small>Point domicile</small></button><button className="point-btn away" onClick={() => addPoint("away")}><span>{match.awayShort}</span><b>+1</b><small>Point extérieur</small></button></div>
        <div className="scoring-tools"><button className="btn btn-light" onClick={undoPoint}>↶ Annuler dernière action</button><span>Enregistrement local instantané</span></div>
        <div className="notice"><Shield size={16}/><span>Prototype : les actions sont conservées dans l'état de cette session. La sauvegarde serveur et la synchronisation multi-utilisateurs seront ajoutées au backend.</span></div>
      </div>
      <div className="panel event-panel"><div className="panel-head"><div><h3>Journal du match</h3><p>Dernières actions enregistrées</p></div><span className="event-count">{events.length} événements</span></div>
        <div className="event-list">{events.map(e => <div className="event-row" key={e.id}><div className="event-mark"><Activity size={15}/></div><div className="event-copy"><b>{e.team} · {e.type}</b><small>Joueur {e.player}</small></div><time>{e.time}</time></div>)}</div>
      </div>
    </div>
  </>;
}

function Stream({ match, broadcast, setBroadcast, cameraReady, startCamera, stopCamera, videoRef, cameraError, streamUrl, setStreamUrl, notify }) {
  return <>
    <PageHeading eyebrow="VOLLEY STREAM / PRODUCTION" title="Broadcast Studio" description="Préparez votre production et contrôlez la source vidéo du match." action={<span className={`status-chip ${broadcast ? "on" : ""}`}><i/>{broadcast ? "DIFFUSION ACTIVE (DÉMO)" : "STUDIO PRÊT"}</span>}/>
    <div className="stream-layout">
      <div className="panel preview-panel"><div className="panel-head"><div><h3>Live preview</h3><p>{match.home} vs {match.away}</p></div><span className="preview-tag"><Eye size={14}/> PREVIEW</span></div>
        <div className="video-preview">{cameraReady ? <video ref={videoRef} autoPlay muted playsInline/> : <div className="preview-placeholder"><div className="preview-logo"><Volleyball size={36}/></div><b>VOLLEY STREAM</b><span>Camera preview will appear here</span><button className="btn btn-outline" onClick={startCamera}><Camera size={15}/> Activer la caméra</button></div>}
          <div className="overlay-score"><span>{match.homeShort}</span><b>{match.homeScore} : {match.awayScore}</b><span>{match.awayShort}</span></div>
          {broadcast && <span className="preview-live"><i/> LIVE</span>}
        </div>
        {cameraError && <div className="error-note">{cameraError}</div>}
        <div className="preview-controls"><button className="btn btn-light" onClick={cameraReady ? stopCamera : startCamera}>{cameraReady ? <Square size={15}/> : <Camera size={15}/>} {cameraReady ? "Arrêter la caméra" : "Tester la caméra"}</button><button className={`btn ${broadcast ? "btn-danger" : "btn-primary"}`} onClick={() => { if (!broadcast && !cameraReady) return notify("Activez une caméra avant de démarrer la démonstration."); setBroadcast(!broadcast); notify(!broadcast ? "Mode démonstration activé." : "Démonstration arrêtée."); }}>{broadcast ? <Square size={15}/> : <Play size={15}/>} {broadcast ? "Stop demo" : "Start demo"}</button></div>
      </div>
      <div className="panel settings-panel"><div className="panel-head"><div><h3>Production settings</h3><p>Configuration de la diffusion</p></div><Settings size={18} className="muted-icon"/></div>
        <label className="field-label">MATCH</label><div className="select-like">{match.home} vs {match.away}<ChevronRight size={15}/></div>
        <label className="field-label">VIDEO SOURCE</label><div className="source-card"><Camera size={18}/><div><b>Browser camera</b><small>{cameraReady ? "Camera connected" : "Not connected"}</small></div><span className={cameraReady ? "source-ok" : "source-wait"}>{cameraReady ? "READY" : "WAITING"}</span></div>
        <label className="field-label">OUTPUT DESTINATION</label><div className="select-like">VOLLEY TV <span className="internal-tag">INTERNAL</span></div>
        <label className="field-label">PRIVATE STREAM KEY / FUTURE CLOUD INPUT</label><input className="text-input" value={streamUrl} onChange={e => setStreamUrl(e.target.value)} placeholder="Will be issued by VOLLEY CLOUD" disabled/>
        <div className="notice"><Wifi size={16}/><span>Cette version teste la caméra et l'interface de production. Elle ne transmet pas encore la vidéo aux spectateurs. Le serveur d'ingestion, l'encodage et le CDN restent à développer.</span></div>
        <div className="settings-footer"><span><Gauge size={15}/> 720p target · 30 FPS</span><span><Cloud size={15}/> Cloud setup pending</span></div>
      </div>
    </div>
    <div className="feature-row"><Feature icon={Clapperboard} title="Score overlay" desc="Score partagé depuis VOLLEY STAT"/><Feature icon={Film} title="Instant replay" desc="Buffer vidéo et relecture à développer"/><Feature icon={Cloud} title="Cloud delivery" desc="Diffusion adaptative à développer"/></div>
  </>;
}
function Feature({ icon: Icon, title, desc }) { return <div className="feature-card"><Icon size={19}/><div><b>{title}</b><small>{desc}</small></div></div>; }

function Audience({ match, broadcast }) {
  return <>
    <PageHeading eyebrow="VOLLEY TV / PUBLIC EXPERIENCE" title="VOLLEY TV" description="Aperçu de l'espace public où les supporters retrouveront les matchs." action={<span className="public-badge"><Eye size={14}/> PUBLIC VIEW</span>}/>
    <div className="audience-hero"><div><span className="welcome-label">THE HOME OF VOLLEYBALL</span><h2>Watch the game.<br/><em>Feel every point.</em></h2><p>Les matchs, les résultats et les temps forts de vos équipes, au même endroit.</p></div><div className="audience-hero-art"><Volleyball size={86}/><div className="orbit orbit-one"/><div className="orbit orbit-two"/></div></div>
    <div className="section-title"><div><h3>En direct maintenant</h3><p>Les rencontres disponibles sur VOLLEY TV</p></div><span className="live-pill"><i/> LIVE</span></div>
    <div className="viewer-match">
      <div className="viewer-video"><div className="viewer-video-placeholder"><Play size={31}/><span>{broadcast ? "Broadcast demo active — video delivery pending" : "Le lecteur vidéo apparaîtra ici"}</span></div><span className="viewer-live"><i/> LIVE</span></div>
      <div className="viewer-details"><span className="competition">{match.competition}</span><h3>{match.home} <span>vs</span> {match.away}</h3><div className="viewer-score"><b>{match.homeScore}</b><small>SET {match.set}</small><b>{match.awayScore}</b></div><div className="viewer-meta"><span><Signal size={14}/> {broadcast ? "Studio demo active" : "En attente du diffuseur"}</span><span><Users size={14}/> Public</span></div><button className="btn btn-primary full-btn" disabled><Play size={16}/> Regarder le direct — bientôt</button></div>
    </div>
    <div className="section-title"><div><h3>Explorer</h3><p>Contenus disponibles dans les prochaines versions</p></div></div>
    <div className="explore-grid"><Explore icon={CalendarDays} title="Calendrier" desc="Prochains matchs et compétitions"/><Explore icon={Trophy} title="Compétitions" desc="Classements et résultats"/><Explore icon={Film} title="Replay & highlights" desc="Retrouvez les meilleurs moments"/></div>
    <div className="notice"><Shield size={16}/><span>VOLLEY TV est ici une maquette fonctionnelle d'interface. Le lecteur public sera connecté au service vidéo VOLLEY CLOUD après la mise en place du serveur de diffusion.</span></div>
  </>;
}
function Explore({ icon: Icon, title, desc }) { return <div className="explore-card"><div><Icon size={20}/></div><b>{title}</b><small>{desc}</small></div>; }

createRoot(document.getElementById("root")).render(<App />);
