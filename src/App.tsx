
import { useMemo, useState } from 'react'
import {
  BookOpen, ClipboardCheck, Truck, ChartNoAxesColumnIncreasing,
  RotateCcw, CheckCircle2, XCircle, ChevronRight, Menu, X,
  GraduationCap, Timer, Target, Home
} from 'lucide-react'
import { questions, type Question } from './questions'

type Screen = 'home' | 'study' | 'exam' | 'progress'
type Filter = 'Todos' | 'Permiso C' | 'CAP Mercancías'
type ExamType = Exclude<Filter, 'Todos'>

const savedKey = 'cap-permiso-c-pro-progress-v1'

function readProgress() {
  try {
    return JSON.parse(
      localStorage.getItem(savedKey) || '{"answered":{},"sessions":0}'
    ) as {
      answered: Record<string, { correct: boolean; count: number }>
      sessions: number
    }
  } catch {
    return { answered: {}, sessions: 0 }
  }
}

function shuffleQuestions(list: Question[]) {
  const shuffled = [...list]

  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
  }

  return shuffled
}

export default function App() {
  const [screen, setScreen] = useState<Screen>('home')
  const [filter, setFilter] = useState<Filter>('Todos')
  const [topic, setTopic] = useState('Todos los temas')
  const [progress, setProgress] = useState(readProgress)
  const [quiz, setQuiz] = useState<Question[]>([])
  const [index, setIndex] = useState(0)
  const [choice, setChoice] = useState<number | null>(null)
  const [revealed, setRevealed] = useState(false)
  const [finished, setFinished] = useState(false)
  const [answers, setAnswers] = useState<boolean[]>([])
  const [menuOpen, setMenuOpen] = useState(false)

  const filtered = useMemo(
    () =>
      questions.filter(
        q =>
          (filter === 'Todos' || q.exam === filter) &&
          (topic === 'Todos los temas' || q.topic === topic)
      ),
    [filter, topic]
  )

  const topics = [
    ...new Set(
      questions
        .filter(q => filter === 'Todos' || q.exam === filter)
        .map(q => q.topic)
    )
  ]

  const totalAnswered = Object.values(progress.answered).reduce(
    (s, v) => s + v.count,
    0
  )

  const totalCorrect = Object.values(progress.answered).reduce(
    (s, v) => s + (v.correct ? v.count : 0),
    0
  )

  const accuracy = totalAnswered
    ? Math.round((totalCorrect / totalAnswered) * 100)
    : 0

  function updateProgress(q: Question, correct: boolean) {
    const next = {
      ...progress,
      answered: { ...progress.answered }
    }

    const old = next.answered[q.id]

    next.answered[q.id] = {
      correct,
      count: (old?.count || 0) + 1
    }

    setProgress(next)
    localStorage.setItem(savedKey, JSON.stringify(next))
  }

  function start(mode: 'study' | 'exam', exam?: ExamType) {
    let list: Question[]

    if (mode === 'exam') {
      if (!exam) {
        setQuiz([])
        setFilter('Todos')
        setFinished(false)
        setScreen('exam')
        return
      }

      list = questions.filter(q => q.exam === exam)

      if (list.length < 50) {
        alert(
          `Este examen solo tiene ${list.length} preguntas disponibles. Se necesitan 50 para iniciar el simulacro.`
        )
        return
      }

      list = shuffleQuestions(list).slice(0, 50)
      setFilter(exam)
    } else {
      list = shuffleQuestions(filtered)
    }

    setQuiz(list)
    setIndex(0)
    setChoice(null)
    setRevealed(false)
    setFinished(false)
    setAnswers([])
    setScreen(mode)
  }

  function answer() {
    if (choice === null || revealed) return

    const correct = choice === quiz[index].correct

    setAnswers(a => [...a, correct])
    updateProgress(quiz[index], correct)
    setRevealed(true)
  }

  function next() {
    if (index + 1 >= quiz.length) {
      setFinished(true)

      if (screen === 'exam') {
        const nextP = {
          ...progress,
          sessions: progress.sessions + 1
        }

        setProgress(nextP)
        localStorage.setItem(savedKey, JSON.stringify(nextP))
      }
    } else {
      setIndex(i => i + 1)
      setChoice(null)
      setRevealed(false)
    }
  }

  function resetProgress() {
    if (
      confirm(
        '¿Seguro que quieres borrar todo tu progreso en este dispositivo?'
      )
    ) {
      const empty = { answered: {}, sessions: 0 }
      setProgress(empty)
      localStorage.setItem(savedKey, JSON.stringify(empty))
    }
  }

  const nav = (s: Screen) => {
    setScreen(s)
    setMenuOpen(false)
    setFinished(false)
  }

  const current = quiz[index]
  const score = answers.filter(Boolean).length

  return (
    <div className="app-shell">
      <aside className={`sidebar ${menuOpen ? 'open' : ''}`}>
        <div className="brand">
          <div className="brand-mark"><Truck size={25} /></div>
          <div>
            <b>CAP & PERMISO</b>
            <span>PRO · ALICANTE</span>
          </div>
          <button className="mobile-close" onClick={() => setMenuOpen(false)}>
            <X />
          </button>
        </div>

        <div className="side-label">MENÚ PRINCIPAL</div>

        <button
          className={screen === 'home' ? 'nav-item active' : 'nav-item'}
          onClick={() => nav('home')}
        >
          <Home size={18} /> Inicio
        </button>

        <button
          className={screen === 'study' ? 'nav-item active' : 'nav-item'}
          onClick={() => nav('study')}
        >
          <BookOpen size={18} /> Modo estudio
        </button>

        <button
          className={screen === 'exam' ? 'nav-item active' : 'nav-item'}
          onClick={() => start('exam')}
        >
          <ClipboardCheck size={18} /> Simulacro
        </button>

        <button
          className={screen === 'progress' ? 'nav-item active' : 'nav-item'}
          onClick={() => nav('progress')}
        >
          <ChartNoAxesColumnIncreasing size={18} /> Mi progreso
        </button>

        <div className="side-bottom">
          <div className="mini-truck">
            <Truck size={22} />
            <div>
              <b>Tu objetivo</b>
              <span>Prepararte y aprobar</span>
            </div>
          </div>
          <small>Versión inicial · 0.1.0</small>
        </div>
      </aside>

      {menuOpen && (
        <div className="scrim" onClick={() => setMenuOpen(false)} />
      )}

      <main className="main">
        <header className="topbar">
          <button className="hamburger" onClick={() => setMenuOpen(true)}>
            <Menu />
          </button>
          <div className="breadcrumb">
            CAP & PERMISO C PRO <span>/</span>{' '}
            {screen === 'home'
              ? 'Inicio'
              : screen === 'study'
                ? 'Modo estudio'
                : screen === 'exam'
                  ? 'Simulacro'
                  : 'Mi progreso'}
          </div>
          <div className="top-right">
            <span className="online-dot" />
            Progreso guardado en este dispositivo
          </div>
        </header>

        <div className="content">
          {screen === 'home' && (
            <>
              <section className="hero">
                <div className="hero-copy">
                  <div className="eyebrow">
                    <span /> TU PREPARACIÓN EMPIEZA AQUÍ
                  </div>
                  <h1>
                    Conduce hacia<br /><em>tu aprobado.</em>
                  </h1>
                  <p>
                    Entrena para el Permiso C y el CAP Mercancías con preguntas,
                    explicaciones y simulacros.
                  </p>
                  <div className="hero-actions">
                    <button
                      className="primary"
                      onClick={() => {
                        setFilter('Todos')
                        setTopic('Todos los temas')
                        start('study')
                      }}
                    >
                      <BookOpen size={18} /> Empezar a estudiar
                    </button>
                    <button
                      className="secondary light"
                      onClick={() => start('exam')}
                    >
                      <ClipboardCheck size={18} /> Hacer simulacro
                    </button>
                  </div>
                  <div className="hero-note">
                    Banco de práctica · 100 preguntas originales
                  </div>
                </div>

                <div className="hero-art">
                  <div className="road-lines" />
                  <div className="hero-circle">
                    <Truck size={112} strokeWidth={1.2} />
                  </div>
                  <div className="hero-tag">
                    <Target size={17} /> OBJETIVO: APROBADO
                  </div>
                </div>
              </section>

              <div className="section-heading">
                <div>
                  <span className="eyebrow dark">TU PANEL</span>
                  <h2>Resumen de aprendizaje</h2>
                </div>
                <span className="muted">Datos guardados en este dispositivo</span>
              </div>

              <div className="stats-grid">
                <Stat
                  icon={<BookOpen />}
                  label="Preguntas practicadas"
                  value={String(totalAnswered)}
                  note="Respuestas registradas"
                />
                <Stat
                  icon={<Target />}
                  label="Precisión"
                  value={`${accuracy}%`}
                  note="Aciertos acumulados"
                />
                <Stat
                  icon={<ClipboardCheck />}
                  label="Simulacros"
                  value={String(progress.sessions)}
                  note="Simulacros finalizados"
                />
              </div>

              <div className="section-heading">
                <div>
                  <span className="eyebrow dark">ELIGE TU RUTA</span>
                  <h2>¿Qué quieres preparar hoy?</h2>
                </div>
              </div>

              <div className="route-grid">
                <RouteCard
                  icon={<Truck />}
                  title="Permiso C"
                  desc="Vehículos pesados, seguridad, mecánica, circulación y masas."
                  onClick={() => {
                    setFilter('Permiso C')
                    setTopic('Todos los temas')
                    nav('study')
                  }}
                />
                <RouteCard
                  icon={<GraduationCap />}
                  title="CAP Mercancías"
                  desc="Tacógrafo, tiempos, carga, documentación y conducción profesional."
                  onClick={() => {
                    setFilter('CAP Mercancías')
                    setTopic('Todos los temas')
                    nav('study')
                  }}
                />
              </div>

              <div className="notice">
                <div className="notice-icon">i</div>
                <div>
                  <b>Importante sobre las preguntas</b>
                  <p>
                    Esta versión incluye preguntas originales de práctica.
                    No son preguntas oficiales de DGT/AEOL ni estadísticas
                    verificadas de frecuencia. Comprueba siempre la normativa
                    vigente.
                  </p>
                </div>
              </div>
            </>
          )}

          {screen === 'study' && (
            <>
              <PageTitle
                eyebrow="APRENDE A TU RITMO"
                title="Modo estudio"
                subtitle="Responde, comprueba la solución y aprende con la explicación."
              />

              <div className="filter-row">
                <label>
                  Examen
                  <select
                    value={filter}
                    onChange={e => {
                      setFilter(e.target.value as Filter)
                      setTopic('Todos los temas')
                    }}
                  >
                    <option>Todos</option>
                    <option>Permiso C</option>
                    <option>CAP Mercancías</option>
                  </select>
                </label>

                <label>
                  Tema
                  <select
                    value={topic}
                    onChange={e => setTopic(e.target.value)}
                  >
                    <option>Todos los temas</option>
                    {topics.map(t => <option key={t}>{t}</option>)}
                  </select>
                </label>

                <button className="primary" onClick={() => start('study')}>
                  Practicar {filtered.length} preguntas <ChevronRight size={17} />
                </button>
              </div>

              <div className="study-intro">
                <div className="study-icon"><BookOpen /></div>
                <div>
                  <b>{filtered.length} preguntas disponibles</b>
                  <p>Banco de práctica. Las preguntas se mostrarán en orden aleatorio.</p>
                </div>
              </div>

              {quiz.length > 0 && !finished && current && (
                <QuizCard
                  q={current}
                  index={index}
                  total={quiz.length}
                  choice={choice}
                  setChoice={setChoice}
                  revealed={revealed}
                  onAnswer={answer}
                  onNext={next}
                />
              )}
            </>
          )}

          {screen === 'exam' && (
            <>
              <PageTitle
                eyebrow="PONTE A PRUEBA"
                title="Simulacro"
                subtitle="Elige el examen que quieres realizar. Cada simulacro contiene 50 preguntas diferentes del banco correspondiente."
              />

              {quiz.length === 0 && !finished && (
                <div className="route-grid exam-choice-grid">
                  <RouteCard
                    icon={<Truck />}
                    title="Permiso C"
                    desc="50 preguntas aleatorias exclusivas del Permiso C."
                    onClick={() => start('exam', 'Permiso C')}
                  />
                  <RouteCard
                    icon={<GraduationCap />}
                    title="CAP Mercancías"
                    desc="50 preguntas aleatorias exclusivas del CAP Mercancías."
                    onClick={() => start('exam', 'CAP Mercancías')}
                  />
                </div>
              )}

              {quiz.length > 0 && !finished && current && (
                <>
                  <div className="exam-banner">
                    <Timer size={23} />
                    <div>
                      <b>Simulacro de {filter}</b>
                      <span>
                        50 preguntas · Sin repetición · Corrección al responder
                      </span>
                    </div>
                    <button className="secondary" onClick={() => start('exam')}>
                      Cambiar examen
                    </button>
                  </div>

                  <QuizCard
                    q={current}
                    index={index}
                    total={quiz.length}
                    choice={choice}
                    setChoice={setChoice}
                    revealed={revealed}
                    onAnswer={answer}
                    onNext={next}
                  />
                </>
              )}
            </>
          )}

          {finished && (
            <div className="result-card">
              <div className="result-icon"><CheckCircle2 size={38} /></div>
              <span className="eyebrow dark">SESIÓN COMPLETADA</span>
              <h2>{score} de {quiz.length} respuestas correctas</h2>
              <div className="score-track">
                <span
                  style={{
                    width: `${quiz.length ? (score / quiz.length) * 100 : 0}%`
                  }}
                />
              </div>
              <p>
                {Math.round((score / Math.max(1, quiz.length)) * 100)}%
                {' '}de aciertos en esta sesión. Repasa los temas en los que has fallado.
              </p>
              <div className="result-actions">
                <button
                  className="primary"
                  onClick={() =>
                    start(
                      screen === 'exam' ? 'exam' : 'study',
                      screen === 'exam' ? filter as ExamType : undefined
                    )
                  }
                >
                  Repetir <RotateCcw size={17} />
                </button>
                <button className="secondary" onClick={() => nav('home')}>
                  Volver al inicio
                </button>
              </div>
            </div>
          )}

          {screen === 'progress' && (
            <>
              <PageTitle
                eyebrow="TU EVOLUCIÓN"
                title="Mi progreso"
                subtitle="Tus respuestas se guardan localmente en este dispositivo."
              />

              <div className="stats-grid">
                <Stat
                  icon={<BookOpen />}
                  label="Respuestas"
                  value={String(totalAnswered)}
                  note="Total acumulado"
                />
                <Stat
                  icon={<Target />}
                  label="Precisión"
                  value={`${accuracy}%`}
                  note="Aciertos acumulados"
                />
                <Stat
                  icon={<ClipboardCheck />}
                  label="Simulacros"
                  value={String(progress.sessions)}
                  note="Finalizados"
                />
              </div>

              <div className="progress-panel">
                <div className="panel-title">
                  <h3>Estado por pregunta</h3>
                  <span>{questions.length} en el banco</span>
                </div>

                {questions.map(q => {
                  const p = progress.answered[q.id]

                  return (
                    <div className="progress-row" key={q.id}>
                      <div>
                        <b>{q.topic}</b>
                        <span>{q.exam} · {q.id.toUpperCase()}</span>
                      </div>
                      <span
                        className={
                          p
                            ? p.correct
                              ? 'status-good'
                              : 'status-bad'
                            : 'status-new'
                        }
                      >
                        {p
                          ? p.correct
                            ? 'Último intento: acierto'
                            : 'Último intento: error'
                          : 'Sin practicar'}
                      </span>
                    </div>
                  )
                })}

                <button className="text-button" onClick={resetProgress}>
                  Borrar mi progreso
                </button>
              </div>
            </>
          )}
        </div>

        <footer>
          CAP & PERMISO C PRO
          <span>Herramienta de estudio independiente · No afiliada a DGT ni AEOL</span>
        </footer>
      </main>
    </div>
  )
}

function Stat({
  icon,
  label,
  value,
  note
}: {
  icon: React.ReactNode
  label: string
  value: string
  note: string
}) {
  return (
    <div className="stat-card">
      <div className="stat-top">
        <div className="stat-icon">{icon}</div>
        <span>{label}</span>
      </div>
      <strong>{value}</strong>
      <small>{note}</small>
    </div>
  )
}

function RouteCard({
  icon,
  title,
  desc,
  onClick
}: {
  icon: React.ReactNode
  title: string
  desc: string
  onClick: () => void
}) {
  return (
    <button className="route-card" onClick={onClick}>
      <div className="route-icon">{icon}</div>
      <div>
        <h3>{title}</h3>
        <p>{desc}</p>
        <span>Empezar a practicar <ChevronRight size={15} /></span>
      </div>
    </button>
  )
}

function PageTitle({
  eyebrow,
  title,
  subtitle
}: {
  eyebrow: string
  title: string
  subtitle: string
}) {
  return (
    <div className="page-title">
      <span className="eyebrow dark">{eyebrow}</span>
      <h1>{title}</h1>
      <p>{subtitle}</p>
    </div>
  )
}

function QuizCard({
  q,
  index,
  total,
  choice,
  setChoice,
  revealed,
  onAnswer,
  onNext
}: {
  q: Question
  index: number
  total: number
  choice: number | null
  setChoice: (v: number) => void
  revealed: boolean
  onAnswer: () => void
  onNext: () => void
}) {
  return (
    <div className="quiz-card">
      <div className="quiz-meta">
        <span>{q.exam}</span>
        <span>{q.topic}</span>
        <b>Pregunta {index + 1} / {total}</b>
      </div>

      <div className="quiz-progress">
        <span style={{ width: `${((index + 1) / total) * 100}%` }} />
      </div>

      <h2>{q.question}</h2>

      <div className="options">
        {q.options.map((o, i) => (
          <button
            key={i}
            disabled={revealed}
            className={`option ${choice === i ? 'selected' : ''} ${
              revealed && i === q.correct ? 'correct' : ''
            } ${
              revealed && choice === i && i !== q.correct ? 'wrong' : ''
            }`}
            onClick={() => setChoice(i)}
          >
            <span className="option-letter">
              {String.fromCharCode(65 + i)}
            </span>
            {o}
            {revealed && i === q.correct && (
              <CheckCircle2 className="option-state" />
            )}
            {revealed && choice === i && i !== q.correct && (
              <XCircle className="option-state" />
            )}
          </button>
        ))}
      </div>

      {revealed && (
        <div className="explanation">
          <b>{choice === q.correct ? '¡Correcto!' : 'Respuesta incorrecta'}</b>
          <p>{q.explanation}</p>
          <small>{q.sourceType} · Nivel {q.level}</small>
        </div>
      )}

      <div className="quiz-footer">
        <span>
          {revealed ? 'Respuesta registrada' : 'Selecciona una respuesta'}
        </span>
        {!revealed ? (
          <button
            className="primary"
            disabled={choice === null}
            onClick={onAnswer}
          >
            Comprobar respuesta
          </button>
        ) : (
          <button className="primary" onClick={onNext}>
            {index + 1 === total ? 'Ver resultado' : 'Siguiente pregunta'}
            <ChevronRight size={17} />
          </button>
        )}
      </div>
    </div>
  )
}
