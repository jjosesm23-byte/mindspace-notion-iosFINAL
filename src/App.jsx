import { useEffect, useMemo, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";

/**
 * MindSpace — storyboard interactivo estilo iPhone con UI similar a Notion.
 * Cambios pedidos:
 * - Quitar Bases de datos
 * - Wiki completamente interactiva (temas, subpáginas)
 * - Nuevo apartado Horario para agregar clases
 */
export default function MindSpaceNotionIOS() {
  const [screen, setScreen] = useState("home");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activePageId, setActivePageId] = useState("inicio");

  // --------- Páginas (similar a Notion) ---------
  const pages = [
    { id: "inicio", title: "Inicio", icon: "🏠", type: "page" },
    { id: "notas", title: "Notas", icon: "📝", type: "page" },
    { id: "tareas", title: "Tareas", icon: "✅", type: "db" },
    { id: "wiki", title: "Wiki", icon: "📚", type: "page" },
    { id: "horario", title: "Horario", icon: "🗓️", type: "page" },
    { id: "bienestar", title: "Bienestar", icon: "💙", type: "page" },
    { id: "ajustes", title: "Ajustes", icon: "⚙️", type: "page" },
  ];

  // --------- Notas como páginas ---------
  const [notes, setNotes] = useState([
    { id: 1, title: "Clase de Mercado de Capitales", body: "Resumen de la sesión 5…" },
    { id: 2, title: "Idea proyecto", body: "App de organización con foco en bienestar." },
  ]);
  const [noteTitle, setNoteTitle] = useState("");
  const [noteBody, setNoteBody] = useState("");
  const addNote = () => {
    if (!noteTitle.trim() && !noteBody.trim()) return;
    setNotes((n) => [
      { id: Date.now(), title: noteTitle.trim() || "Sin título", body: noteBody.trim() },
      ...n,
    ]);
    setNoteTitle("");
    setNoteBody("");
  };
  const deleteNote = (id) => setNotes((n) => n.filter((x) => x.id !== id));

  // --------- Tareas como base de datos (tabla) ---------
  const [tasks, setTasks] = useState([
    { id: 1, text: "Leer capítulo 3", done: false, due: "Hoy", course: "Economía" },
    { id: 2, text: "Entregar trabajo de sostenibilidad", done: true, due: "Vie", course: "Sostenibilidad" },
  ]);
  const [taskText, setTaskText] = useState("");
  const [taskDue, setTaskDue] = useState("Esta semana");
  const [taskCourse, setTaskCourse] = useState("General");
  const addTask = () => {
    if (!taskText.trim()) return;
    setTasks((t) => [
      { id: Date.now(), text: taskText.trim(), done: false, due: taskDue, course: taskCourse },
      ...t,
    ]);
    setTaskText("");
  };
  const toggleTask = (id) => setTasks((t) => t.map((x) => (x.id === id ? { ...x, done: !x.done } : x)));
  const deleteTask = (id) => setTasks((t) => t.filter((x) => x.id !== id));

  const pendingCount = tasks.filter((t) => !t.done).length;

  // --------- Wiki interactiva ---------
  // Estructura: temas (tipo “materias” o “carpetas”) con páginas dentro.
  const [wikiTopics, setWikiTopics] = useState([
    {
      id: 1,
      title: "Economía I",
      icon: "📈",
      pages: [
        { id: 11, title: "Oferta y demanda", body: "Definiciones, gráficas, ejemplos." },
        { id: 12, title: "Elasticidades", body: "Precio, ingreso, cruzada." },
      ],
    },
    {
      id: 2,
      title: "Bioética",
      icon: "🧬",
      pages: [
        { id: 21, title: "Principios", body: "Autonomía, beneficencia, no maleficencia." },
      ],
    },
  ]);
  const [wikiView, setWikiView] = useState({ mode: "topics", topicId: null });
  const [newTopicTitle, setNewTopicTitle] = useState("");
  const [newTopicIcon, setNewTopicIcon] = useState("📚");
  const [newWikiPageTitle, setNewWikiPageTitle] = useState("");
  const [newWikiPageBody, setNewWikiPageBody] = useState("");

  const addWikiTopic = () => {
    if (!newTopicTitle.trim()) return;
    const topic = { id: Date.now(), title: newTopicTitle.trim(), icon: newTopicIcon, pages: [] };
    setWikiTopics((w) => [topic, ...w]);
    setNewTopicTitle("");
    setNewTopicIcon("📚");
  };
  const deleteWikiTopic = (id) => {
    setWikiTopics((w) => w.filter((t) => t.id !== id));
    if (wikiView.topicId === id) setWikiView({ mode: "topics", topicId: null });
  };
  const addWikiPage = (topicId) => {
    if (!newWikiPageTitle.trim() && !newWikiPageBody.trim()) return;
    setWikiTopics((w) =>
      w.map((t) =>
        t.id === topicId
          ? {
              ...t,
              pages: [
                { id: Date.now(), title: newWikiPageTitle.trim() || "Sin título", body: newWikiPageBody.trim() },
                ...t.pages,
              ],
            }
          : t
      )
    );
    setNewWikiPageTitle("");
    setNewWikiPageBody("");
  };
  const deleteWikiPage = (topicId, pageId) => {
    setWikiTopics((w) =>
      w.map((t) => (t.id === topicId ? { ...t, pages: t.pages.filter((p) => p.id !== pageId) } : t))
    );
  };

  // --------- Horario (agenda de clases) ---------
  const days = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
  const [schedule, setSchedule] = useState([
    { id: 1, day: "Lunes", start: "08:00", end: "10:00", course: "Economía I", location: "Ed. A 203" },
    { id: 2, day: "Miércoles", start: "14:00", end: "16:00", course: "Bioética", location: "Ed. C 101" },
  ]);
  const [schDay, setSchDay] = useState("Lunes");
  const [schStart, setSchStart] = useState("08:00");
  const [schEnd, setSchEnd] = useState("10:00");
  const [schCourse, setSchCourse] = useState("");
  const [schLoc, setSchLoc] = useState("");

  const addClass = () => {
    if (!schCourse.trim()) return;
    setSchedule((s) => [
      { id: Date.now(), day: schDay, start: schStart, end: schEnd, course: schCourse.trim(), location: schLoc.trim() },
      ...s,
    ]);
    setSchCourse("");
    setSchLoc("");
  };
  const deleteClass = (id) => setSchedule((s) => s.filter((c) => c.id !== id));

  const scheduleByDay = useMemo(() => {
    const groups = Object.fromEntries(days.map((d) => [d, []]));
    schedule.forEach((c) => groups[c.day]?.push(c));
    days.forEach((d) => groups[d].sort((a, b) => a.start.localeCompare(b.start)));
    return groups;
  }, [schedule]);

  // --------- Bienestar ---------
  const [wellTab, setWellTab] = useState("menu");
  const [moods, setMoods] = useState([
    { id: 1, mood: "🙂", label: "Bien", note: "Dormí mejor.", ts: "Ayer" },
  ]);
  const [moodPick, setMoodPick] = useState("🙂");
  const [moodNote, setMoodNote] = useState("");
  const addMood = () => {
    setMoods((m) => [
      { id: Date.now(), mood: moodPick, label: moodLabel(moodPick), note: moodNote.trim(), ts: "Hoy" },
      ...m,
    ]);
    setMoodNote("");
    setWellTab("mood");
  };

  const [breathRunning, setBreathRunning] = useState(false);
  const [breathPhase, setBreathPhase] = useState("Inhala");
  const [breathSec, setBreathSec] = useState(60);
  useEffect(() => {
    if (!breathRunning) return;
    let sec = 60;
    let phase = "Inhala";
    setBreathSec(sec);
    setBreathPhase(phase);
    const interval = setInterval(() => {
      sec -= 1;
      if (sec % 8 === 4) phase = "Exhala";
      if (sec % 8 === 0) phase = "Inhala";
      setBreathSec(sec);
      setBreathPhase(phase);
      if (sec <= 0) {
        clearInterval(interval);
        setBreathRunning(false);
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [breathRunning]);

  const [journals, setJournals] = useState([
    { id: 1, text: "Hoy avancé en el proyecto y me sentí tranquilo.", ts: "Hace 2 días" },
  ]);
  const [journalText, setJournalText] = useState("");
  const addJournal = () => {
    if (!journalText.trim()) return;
    setJournals((j) => [{ id: Date.now(), text: journalText.trim(), ts: "Hoy" }, ...j]);
    setJournalText("");
  };

  // -------- UI iPhone ---------
  const IOSFrame = ({ children }) => (
    <div className="w-[390px] h-[780px] bg-[#0B0B0C] rounded-[45px] shadow-2xl border-[10px] border-black mx-auto overflow-hidden relative">
      <div className="absolute top-3 left-1/2 -translate-x-1/2 w-32 h-8 bg-black rounded-3xl" />
      <div className="absolute top-2 left-0 right-0 px-6 pt-2 flex justify-between text-[11px] text-white/90 pointer-events-none">
        <span>11:22</span>
        <span>5G ▪︎▮▮▮ 87%</span>
      </div>
      <div className="mt-10 h-full bg-[#F6F5F2]">{children}</div>
    </div>
  );

  // -------- Layout Notion-like ---------
  function AppShell({ children }) {
    return (
      <div className="relative w-full h-full">
        {/* Top bar */}
        <div className="h-12 px-3 flex items-center justify-between bg-[#F6F5F2] border-b border-black/5">
          <button
            className="px-2 py-1 rounded-lg bg-black/5 active:scale-95"
            onClick={() => setSidebarOpen((v) => !v)}
            aria-label="Abrir menú"
          >
            ☰
          </button>
          <div className="text-sm font-semibold text-black/80">MindSpace</div>
          <div className="flex items-center gap-2 text-sm">
            <button className="px-2 py-1 rounded-lg bg-black/5">🔍</button>
            <button className="px-2 py-1 rounded-lg bg-black/5">✨</button>
          </div>
        </div>

        {/* Sidebar overlay */}
        <AnimatePresence>
          {sidebarOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/20 z-10"
              onClick={() => setSidebarOpen(false)}
            />
          )}
        </AnimatePresence>

        {/* Sidebar */}
        <AnimatePresence>
          {sidebarOpen && (
            <motion.aside
              initial={{ x: -260 }}
              animate={{ x: 0 }}
              exit={{ x: -260 }}
              transition={{ type: "spring", stiffness: 260, damping: 24 }}
              className="absolute z-20 top-12 left-0 bottom-0 w-[260px] bg-[#FBFAF7] border-r border-black/5 p-2 overflow-y-auto"
            >
              <div className="px-2 py-2 text-xs text-gray-500">ESPACIO PERSONAL</div>
              {pages.map((p) => (
                <SidebarItem
                  key={p.id}
                  icon={p.icon}
                  title={p.title}
                  active={activePageId === p.id}
                  onClick={() => {
                    setActivePageId(p.id);
                    setSidebarOpen(false);
                    setScreen("app");
                  }}
                />
              ))}
              <div className="mt-3 px-2">
                <Button
                  variant="secondary"
                  className="w-full rounded-xl"
                  onClick={() => {
                    setActivePageId("notas");
                    setSidebarOpen(false);
                    setScreen("app");
                  }}
                >
                  + Nueva página
                </Button>
              </div>
            </motion.aside>
          )}
        </AnimatePresence>

        {/* Content */}
        <div className="h-[calc(100%-48px)] overflow-y-auto p-3 pb-14">{children}</div>

        {/* Bottom nav mini (Notion iOS style) */}
        <div className="absolute bottom-0 left-0 right-0 h-12 bg-[#FBFAF7] border-t border-black/5 flex justify-around items-center text-xs">
          <BottomIcon label="Home" icon="🏠" active={activePageId === "inicio"} onClick={() => setActivePageId("inicio")} />
          <BottomIcon label="Notas" icon="📝" active={activePageId === "notas"} onClick={() => setActivePageId("notas")} />
          <BottomIcon label="Tareas" icon="✅" active={activePageId === "tareas"} onClick={() => setActivePageId("tareas")} />
          <BottomIcon label="Wiki" icon="📚" active={activePageId === "wiki"} onClick={() => setActivePageId("wiki")} />
          <BottomIcon label="Más" icon="⋯" active={activePageId === "horario" || activePageId === "bienestar" || activePageId === "ajustes"} onClick={() => setSidebarOpen(true)} />
        </div>
      </div>
    );
  }

  // --------- Pantallas ---------
  const screens = {
    home: (
      <div className="p-4">
        <div className="mt-6 text-center">
          <div className="text-4xl">🧠</div>
          <h1 className="text-2xl font-bold mt-3">MindSpace</h1>
          <p className="text-sm text-gray-600 mt-2">Tu Notion universitario con foco en bienestar.</p>
        </div>

        <Card className="mt-6 rounded-2xl border-0 shadow-sm bg-white">
          <CardContent className="p-4 space-y-3">
            <FeatureRow icon="📝" text="Notas y páginas por materia" />
            <FeatureRow icon="✅" text="Tareas tipo base de datos" />
            <FeatureRow icon="📚" text="Wiki interactiva para estudiar" />
            <FeatureRow icon="🗓️" text="Horario de clases" />
            <FeatureRow icon="💙" text="Herramientas anti-estrés" />
          </CardContent>
        </Card>

        <div className="mt-4 space-y-2">
          <Button className="w-full rounded-2xl" onClick={() => setScreen("app")}>Entrar</Button>
          <Button variant="secondary" className="w-full rounded-2xl" onClick={() => setScreen("app")}>Entrar sin cuenta</Button>
        </div>
      </div>
    ),

    app: (
      <AppShell>
        <AnimatePresence mode="wait">
          <motion.div
            key={activePageId}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.16 }}
          >
            {activePageId === "inicio" && <InicioPage />}
            {activePageId === "notas" && <NotasPage />}
            {activePageId === "tareas" && <TareasDB />}
            {activePageId === "wiki" && <WikiPage />}
            {activePageId === "horario" && <HorarioPage />}
            {activePageId === "bienestar" && <BienestarPage />}
            {activePageId === "ajustes" && <AjustesPage />}
          </motion.div>
        </AnimatePresence>
      </AppShell>
    ),
  };

  // --------- Páginas internas ---------
  function PageHeader({ icon, title, subtitle, actions }) {
    return (
      <div className="mb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="text-2xl">{icon}</div>
            <h2 className="text-xl font-bold text-black/90">{title}</h2>
          </div>
          <div className="flex items-center gap-2">{actions}</div>
        </div>
        {subtitle && <p className="text-sm text-gray-500 mt-1">{subtitle}</p>}
      </div>
    );
  }

  function Block({ children }) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-black/5 p-3 mb-2">
        {children}
      </div>
    );
  }

  function InicioPage() {
    return (
      <div>
        <PageHeader icon="🏠" title="Inicio" subtitle="Tu panel de la semana" />

        <Block>
          <div className="text-sm font-semibold">Pendientes</div>
          <div className="text-sm text-gray-600 mt-1">Tienes {pendingCount} tareas por hacer.</div>
          <div className="mt-2 space-y-1">
            {tasks.filter((t) => !t.done).slice(0, 4).map((t) => (
              <div key={t.id} className="flex items-center justify-between bg-[#F6F5F2] rounded-lg px-2 py-1">
                <div className="text-sm">• {t.text}</div>
                <div className="text-xs text-gray-500">{t.due}</div>
              </div>
            ))}
            {pendingCount === 0 && <div className="text-sm text-gray-500">No tienes pendientes 🎉</div>}
          </div>
          <div className="mt-2">
            <Button size="sm" className="rounded-lg" onClick={() => setActivePageId("tareas")}>Ver base de tareas</Button>
          </div>
        </Block>

        <Block>
          <div className="text-sm font-semibold">Accesos rápidos</div>
          <div className="grid grid-cols-2 gap-2 mt-2">
            <MiniCard icon="📝" title="Nueva nota" onClick={() => setActivePageId("notas")} />
            <MiniCard icon="✅" title="Nueva tarea" onClick={() => setActivePageId("tareas")} />
            <MiniCard icon="📚" title="Wiki" onClick={() => setActivePageId("wiki")} />
            <MiniCard icon="🗓️" title="Horario" onClick={() => setActivePageId("horario")} />
          </div>
        </Block>

        <Block>
          <div className="text-sm font-semibold">Próxima clase</div>
          {schedule.length ? (
            <div className="mt-2 bg-[#F6F5F2] rounded-lg p-2 text-sm">
              <div className="font-medium">{scheduleByDay[days[0]]?.[0]?.course || schedule[0].course}</div>
              <div className="text-xs text-gray-600">{schedule[0].day} · {schedule[0].start}-{schedule[0].end} · {schedule[0].location}</div>
            </div>
          ) : (
            <div className="text-sm text-gray-500 mt-1">Agrega tu horario para ver tu próxima clase.</div>
          )}
          <div className="mt-2">
            <Button size="sm" variant="secondary" className="rounded-lg" onClick={() => setActivePageId("horario")}>Ir al horario</Button>
          </div>
        </Block>

        <Block>
          <div className="text-sm font-semibold">Notas recientes</div>
          <div className="mt-2 space-y-1">
            {notes.slice(0, 3).map((n) => (
              <button key={n.id} className="w-full text-left bg-[#F6F5F2] rounded-lg px-2 py-2" onClick={() => setActivePageId("notas")}> 
                <div className="text-sm font-medium">{n.title}</div>
                <div className="text-xs text-gray-500 line-clamp-1">{n.body}</div>
              </button>
            ))}
            {notes.length === 0 && <div className="text-sm text-gray-500">Aún no tienes notas.</div>}
          </div>
        </Block>
      </div>
    );
  }

  function NotasPage() {
    return (
      <div>
        <PageHeader
          icon="📝"
          title="Notas"
          subtitle="Páginas rápidas estilo Notion"
          actions={<Button size="sm" className="rounded-lg" onClick={addNote}>+ Agregar</Button>}
        />

        <Block>
          <input
            className="w-full bg-[#FBFAF7] rounded-lg p-2 text-sm border border-black/10 focus:outline-none"
            placeholder="Título"
            value={noteTitle}
            onChange={(e) => setNoteTitle(e.target.value)}
          />
          <textarea
            className="w-full mt-2 bg-[#FBFAF7] rounded-lg p-2 text-sm border border-black/10 focus:outline-none min-h-[90px]"
            placeholder="Escribe tu nota en bloques…"
            value={noteBody}
            onChange={(e) => setNoteBody(e.target.value)}
          />
          <div className="text-[11px] text-gray-500 mt-1">Tip: usa listas, títulos, o lo que necesites.</div>
        </Block>

        <div className="text-xs text-gray-500 mb-2">PÁGINAS</div>
        {notes.map((n) => (
          <Block key={n.id}>
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="font-semibold text-sm">{n.title}</div>
                <div className="text-sm text-gray-700 whitespace-pre-wrap mt-1">{n.body || "(vacía)"}</div>
              </div>
              <button className="text-gray-400 hover:text-gray-700 text-lg leading-none" onClick={() => deleteNote(n.id)}>×</button>
            </div>
          </Block>
        ))}
        {notes.length === 0 && <div className="text-sm text-gray-500 text-center mt-8">Aún no tienes páginas.</div>}
      </div>
    );
  }

  function TareasDB() {
    return (
      <div>
        <PageHeader
          icon="✅"
          title="Tareas"
          subtitle="Base de datos"
          actions={<Button size="sm" className="rounded-lg" onClick={addTask}>+ Nueva</Button>}
        />

        <Block>
          <div className="grid grid-cols-3 gap-2">
            <input
              className="col-span-3 bg-[#FBFAF7] rounded-lg p-2 text-sm border border-black/10 focus:outline-none"
              placeholder="Nueva tarea"
              value={taskText}
              onChange={(e) => setTaskText(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addTask()}
            />
            <select className="bg-[#FBFAF7] rounded-lg p-2 text-sm border border-black/10" value={taskCourse} onChange={(e) => setTaskCourse(e.target.value)}>
              <option>General</option>
              <option>Economía</option>
              <option>Sostenibilidad</option>
              <option>Ingeniería</option>
            </select>
            <select className="bg-[#FBFAF7] rounded-lg p-2 text-sm border border-black/10" value={taskDue} onChange={(e) => setTaskDue(e.target.value)}>
              <option>Hoy</option><option>Mañana</option><option>Esta semana</option><option>Este mes</option>
            </select>
            <Button className="rounded-lg" onClick={addTask}>Agregar</Button>
          </div>
        </Block>

        <div className="overflow-x-auto">
          <div className="min-w-full text-sm">
            <div className="grid grid-cols-12 gap-0 bg-[#EFEDE7] rounded-xl px-2 py-2 text-[11px] font-semibold text-gray-700 border border-black/5">
              <div className="col-span-1">Done</div>
              <div className="col-span-6">Nombre</div>
              <div className="col-span-3">Materia</div>
              <div className="col-span-2">Fecha</div>
            </div>

            <div className="mt-1 space-y-1">
              {tasks.map((t) => (
                <div key={t.id} className="grid grid-cols-12 items-center bg-white rounded-xl px-2 py-2 border border-black/5 shadow-sm">
                  <div className="col-span-1">
                    <button onClick={() => toggleTask(t.id)} className={`w-5 h-5 rounded-md border flex items-center justify-center ${t.done ? "bg-black text-white border-black" : "bg-white border-gray-300"}`}>
                      {t.done ? "✓" : ""}
                    </button>
                  </div>
                  <div className={`col-span-6 ${t.done ? "line-through text-gray-400" : "text-gray-900"}`}>{t.text}</div>
                  <div className="col-span-3">
                    <span className="text-[11px] bg-[#F6F5F2] px-2 py-1 rounded-full border border-black/5">{t.course}</span>
                  </div>
                  <div className="col-span-1 text-gray-600 text-xs">{t.due}</div>
                  <div className="col-span-1 text-right">
                    <button onClick={() => deleteTask(t.id)} className="text-gray-400 hover:text-gray-700">×</button>
                  </div>
                </div>
              ))}
              {tasks.length === 0 && <div className="text-sm text-gray-500 text-center mt-6">No hay tareas.</div>}
            </div>
          </div>
        </div>
      </div>
    );
  }

  function WikiPage() {
    const currentTopic = wikiTopics.find((t) => t.id === wikiView.topicId);

    // Vista 1: lista de temas
    if (wikiView.mode === "topics") {
      return (
        <div>
          <PageHeader
            icon="📚"
            title="Wiki"
            subtitle="Organiza conceptos por materia o tema"
            actions={<Button size="sm" className="rounded-lg" onClick={addWikiTopic}>+ Tema</Button>}
          />

          <Block>
            <div className="text-sm font-semibold mb-2">Nuevo tema</div>
            <div className="flex gap-2">
              <input
                className="flex-1 bg-[#FBFAF7] rounded-lg p-2 text-sm border border-black/10 focus:outline-none"
                placeholder="Ej: Neurociencia / Cálculo / Historia"
                value={newTopicTitle}
                onChange={(e) => setNewTopicTitle(e.target.value)}
              />
              <select
                className="bg-[#FBFAF7] rounded-lg p-2 text-sm border border-black/10"
                value={newTopicIcon}
                onChange={(e) => setNewTopicIcon(e.target.value)}
              >
                <option>📚</option><option>📈</option><option>🧬</option><option>🧠</option><option>🧪</option><option>📘</option>
              </select>
            </div>
            <div className="text-[11px] text-gray-500 mt-1">Crea temas como en Notion y guarda páginas dentro.</div>
          </Block>

          <div className="text-xs text-gray-500 mb-2">TEMAS</div>
          {wikiTopics.map((t) => (
            <Block key={t.id}>
              <div className="flex items-center justify-between">
                <button
                  className="flex items-center gap-2 text-left"
                  onClick={() => setWikiView({ mode: "topic", topicId: t.id })}
                >
                  <span className="text-xl">{t.icon}</span>
                  <div>
                    <div className="text-sm font-semibold">{t.title}</div>
                    <div className="text-xs text-gray-500">{t.pages.length} páginas</div>
                  </div>
                </button>
                <button className="text-gray-400 hover:text-gray-700 text-lg" onClick={() => deleteWikiTopic(t.id)}>×</button>
              </div>
            </Block>
          ))}
          {wikiTopics.length === 0 && <div className="text-sm text-gray-500 text-center mt-8">Crea tu primer tema.</div>}
        </div>
      );
    }

    // Vista 2: dentro de un tema
    if (wikiView.mode === "topic" && currentTopic) {
      return (
        <div>
          <PageHeader
            icon={currentTopic.icon}
            title={currentTopic.title}
            subtitle="Páginas dentro del tema"
            actions={
              <div className="flex gap-2">
                <Button size="sm" variant="secondary" className="rounded-lg" onClick={() => setWikiView({ mode: "topics", topicId: null })}>← Temas</Button>
                <Button size="sm" className="rounded-lg" onClick={() => addWikiPage(currentTopic.id)}>+ Página</Button>
              </div>
            }
          />

          <Block>
            <div className="text-sm font-semibold mb-2">Nueva página</div>
            <input
              className="w-full bg-[#FBFAF7] rounded-lg p-2 text-sm border border-black/10 focus:outline-none"
              placeholder="Título (ej: Teoría, Resumen, Glosario)"
              value={newWikiPageTitle}
              onChange={(e) => setNewWikiPageTitle(e.target.value)}
            />
            <textarea
              className="w-full mt-2 bg-[#FBFAF7] rounded-lg p-2 text-sm border border-black/10 focus:outline-none min-h-[90px]"
              placeholder="Escribe contenido…"
              value={newWikiPageBody}
              onChange={(e) => setNewWikiPageBody(e.target.value)}
            />
          </Block>

          <div className="text-xs text-gray-500 mb-2">PÁGINAS</div>
          {currentTopic.pages.map((p) => (
            <Block key={p.id}>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="font-semibold text-sm">{p.title}</div>
                  <div className="text-sm text-gray-700 whitespace-pre-wrap mt-1">{p.body || "(vacía)"}</div>
                </div>
                <button className="text-gray-400 hover:text-gray-700 text-lg leading-none" onClick={() => deleteWikiPage(currentTopic.id, p.id)}>×</button>
              </div>
            </Block>
          ))}
          {currentTopic.pages.length === 0 && <div className="text-sm text-gray-500 text-center mt-8">Aún no hay páginas en este tema.</div>}
        </div>
      );
    }

    return null;
  }

  function HorarioPage() {
    return (
      <div>
        <PageHeader
          icon="🗓️"
          title="Horario"
          subtitle="Agrega tu horario de clases"
          actions={<Button size="sm" className="rounded-lg" onClick={addClass}>+ Clase</Button>}
        />

        <Block>
          <div className="text-sm font-semibold mb-2">Nueva clase</div>
          <div className="grid grid-cols-2 gap-2">
            <select className="bg-[#FBFAF7] rounded-lg p-2 text-sm border border-black/10" value={schDay} onChange={(e) => setSchDay(e.target.value)}>
              {days.map((d) => <option key={d}>{d}</option>)}
            </select>
            <input className="bg-[#FBFAF7] rounded-lg p-2 text-sm border border-black/10" placeholder="Materia" value={schCourse} onChange={(e) => setSchCourse(e.target.value)} />
            <input type="time" className="bg-[#FBFAF7] rounded-lg p-2 text-sm border border-black/10" value={schStart} onChange={(e) => setSchStart(e.target.value)} />
            <input type="time" className="bg-[#FBFAF7] rounded-lg p-2 text-sm border border-black/10" value={schEnd} onChange={(e) => setSchEnd(e.target.value)} />
            <input className="col-span-2 bg-[#FBFAF7] rounded-lg p-2 text-sm border border-black/10" placeholder="Salón / Lugar (opcional)" value={schLoc} onChange={(e) => setSchLoc(e.target.value)} />
          </div>
          <div className="text-[11px] text-gray-500 mt-1">Toca “+ Clase” para guardarla.</div>
        </Block>

        <div className="text-xs text-gray-500 mb-2">SEMANA</div>
        {days.map((d) => (
          <Block key={d}>
            <div className="text-sm font-semibold mb-2">{d}</div>
            <div className="space-y-1">
              {scheduleByDay[d].map((c) => (
                <div key={c.id} className="flex items-center justify-between bg-[#F6F5F2] rounded-lg px-2 py-2">
                  <div>
                    <div className="text-sm font-medium">{c.course}</div>
                    <div className="text-xs text-gray-600">{c.start}–{c.end} {c.location ? `· ${c.location}` : ""}</div>
                  </div>
                  <button className="text-gray-400 hover:text-gray-700 text-lg" onClick={() => deleteClass(c.id)}>×</button>
                </div>
              ))}
              {scheduleByDay[d].length === 0 && <div className="text-sm text-gray-500">Sin clases.</div>}
            </div>
          </Block>
        ))}
      </div>
    );
  }

  function BienestarPage() {
    return (
      <div>
        <PageHeader icon="💙" title="Bienestar" subtitle="Bloques para cuidarte" />

        {wellTab === "menu" && (
          <div className="space-y-2">
            <NotionButtonRow title="Estado de ánimo" desc="Check-in diario" icon="🙂" onClick={() => setWellTab("mood")} />
            <NotionButtonRow title="Respiración 1 min" desc="Baja el estrés" icon="🌬️" onClick={() => setWellTab("breath")} />
            <NotionButtonRow title="Diario rápido" desc="Desahógate" icon="📝" onClick={() => setWellTab("journal")} />
            <NotionButtonRow title="Recursos" desc="Ayuda & tips" icon="🧠" onClick={() => setWellTab("resources")} />
          </div>
        )}

        {wellTab !== "menu" && (
          <Button variant="secondary" className="w-full rounded-lg mb-2" onClick={() => setWellTab("menu")}>← Volver al menú</Button>
        )}

        {wellTab === "mood" && (
          <>
            <Block>
              <div className="text-sm font-semibold">¿Cómo estás hoy?</div>
              <div className="flex gap-2 mt-2">
                {"😣😕😐🙂😄".split("").map((m) => (
                  <button key={m} className={`text-2xl w-12 h-12 rounded-xl ${moodPick === m ? "bg-black/10" : "bg-[#FBFAF7]"}`} onClick={() => setMoodPick(m)}>{m}</button>
                ))}
              </div>
              <textarea
                className="w-full mt-2 bg-[#FBFAF7] rounded-lg p-2 text-sm border border-black/10 focus:outline-none min-h-[70px]"
                placeholder="¿Quieres dejar una nota? (opcional)"
                value={moodNote}
                onChange={(e) => setMoodNote(e.target.value)}
              />
              <Button className="w-full rounded-lg mt-2" onClick={addMood}>Guardar</Button>
            </Block>

            <div className="text-xs text-gray-500 mb-2">REGISTRO</div>
            {moods.map((x) => (
              <Block key={x.id}>
                <div className="flex items-start gap-3">
                  <div className="text-2xl">{x.mood}</div>
                  <div className="flex-1">
                    <div className="text-sm font-semibold">{x.label} · <span className="text-gray-500 font-normal">{x.ts}</span></div>
                    {x.note && <div className="text-sm text-gray-700 mt-1">{x.note}</div>}
                  </div>
                </div>
              </Block>
            ))}
          </>
        )}

        {wellTab === "breath" && (
          <Block>
            <div className="text-center">
              <div className="text-sm text-gray-600">Respiración guiada (1 minuto)</div>
              <div className={`mx-auto mt-3 w-40 h-40 rounded-full flex items-center justify-center text-2xl font-semibold bg-[#FBFAF7] shadow-inner ${breathRunning ? "animate-pulse" : ""}`}>
                {breathRunning ? breathPhase : "Listo"}
              </div>
              <div className="text-lg font-bold mt-2">{breathRunning ? breathSec : 60}s</div>
              {!breathRunning ? (
                <Button className="w-full rounded-lg mt-2" onClick={() => setBreathRunning(true)}>Iniciar</Button>
              ) : (
                <Button variant="secondary" className="w-full rounded-lg mt-2" onClick={() => setBreathRunning(false)}>Detener</Button>
              )}
            </div>
          </Block>
        )}

        {wellTab === "journal" && (
          <>
            <Block>
              <textarea
                className="w-full bg-[#FBFAF7] rounded-lg p-2 text-sm border border-black/10 focus:outline-none min-h-[90px]"
                placeholder="Escribe cómo te sientes o qué pasó hoy..."
                value={journalText}
                onChange={(e) => setJournalText(e.target.value)}
              />
              <Button className="w-full rounded-lg mt-2" onClick={addJournal}>Guardar</Button>
            </Block>

            <div className="text-xs text-gray-500 mb-2">ENTRADAS</div>
            {journals.map((j) => (
              <Block key={j.id}>
                <div className="text-xs text-gray-500 mb-1">{j.ts}</div>
                <div className="text-sm text-gray-800 whitespace-pre-wrap">{j.text}</div>
              </Block>
            ))}
          </>
        )}

        {wellTab === "resources" && (
          <>
            <Block><div className="text-sm font-semibold">Si te sientes saturado</div><div className="text-sm text-gray-700 mt-1">Divide una tarea grande en 3 micro-pasos. Empieza por el más fácil.</div></Block>
            <Block><div className="text-sm font-semibold">Antes de un parcial</div><div className="text-sm text-gray-700 mt-1">Haz 10 minutos de repaso activo y 2 minutos de respiración.</div></Block>
            <Block><div className="text-sm font-semibold">Dormir mejor</div><div className="text-sm text-gray-700 mt-1">Evita pantallas 30 min antes y deja una nota con lo que harás mañana.</div></Block>
            <Block><div className="text-sm font-semibold">¿Necesitas ayuda?</div><div className="text-sm text-gray-700 mt-1">Habla con un amigo, tutor o bienestar universitario. No estás solo.</div></Block>
          </>
        )}
      </div>
    );
  }

  function AjustesPage() {
    return (
      <div>
        <PageHeader icon="⚙️" title="Ajustes" subtitle="Personaliza tu espacio" />
        <Block>
          <SettingRow title="Tema" value="Claro" />
          <SettingRow title="Notificaciones" value="Inteligentes" />
          <SettingRow title="Privacidad" value="Notas privadas" />
          <SettingRow title="Sincronización" value="iCloud / Drive" />
        </Block>
      </div>
    );
  }

  return <IOSFrame>{screens[screen]}</IOSFrame>;
}

// -------- UI pieces --------
function SidebarItem({ icon, title, active, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-2 px-2 py-2 rounded-lg text-sm ${active ? "bg-black/5" : "hover:bg-black/5"}`}
    >
      <span className="text-lg">{icon}</span>
      <span className="flex-1 text-left">{title}</span>
    </button>
  );
}

function BottomIcon({ icon, label, active, onClick }) {
  return (
    <button onClick={onClick} className={`flex flex-col items-center justify-center gap-0.5 ${active ? "text-black" : "text-gray-500"}`}>
      <div className="text-lg leading-none">{icon}</div>
      <div className="text-[10px]">{label}</div>
      {active && <div className="w-1 h-1 rounded-full bg-black" />}
    </button>
  );
}

function FeatureRow({ icon, text }) {
  return (
    <div className="flex items-center gap-2 text-sm">
      <div className="text-lg">{icon}</div>
      <div>{text}</div>
    </div>
  );
}

function MiniCard({ icon, title, onClick }) {
  return (
    <button onClick={onClick} className="bg-[#FBFAF7] rounded-lg p-3 text-left shadow-sm border border-black/5 active:scale-[0.98] transition">
      <div className="text-xl">{icon}</div>
      <div className="text-sm font-semibold mt-1">{title}</div>
    </button>
  );
}

function NotionButtonRow({ icon, title, desc, onClick }) {
  return (
    <button onClick={onClick} className="w-full bg-white rounded-xl p-3 flex items-center gap-3 shadow-sm border border-black/5 active:scale-[0.99] transition">
      <div className="text-xl">{icon}</div>
      <div className="text-left flex-1">
        <div className="text-sm font-semibold">{title}</div>
        <div className="text-xs text-gray-500">{desc}</div>
      </div>
      <div className="text-gray-400">›</div>
    </button>
  );
}

function SettingRow({ title, value }) {
  return (
    <div className="flex items-center justify-between py-2 border-b border-black/5 last:border-b-0">
      <div className="text-sm">{title}</div>
      <div className="text-sm text-gray-600">{value}</div>
    </div>
  );
}

function moodLabel(mood) {
  switch (mood) {
    case "😣": return "Muy mal";
    case "😕": return "Bajito";
    case "😐": return "Normal";
    case "🙂": return "Bien";
    case "😄": return "Muy bien";
    default: return "";
  }
}