'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, Check, ChevronDown, ChevronRight, Headphones, House, Leaf, LockKeyhole, Menu, Play, RotateCcw, Sprout, Volume2, X } from 'lucide-react';
import { aytham, consonants, families, lessons, levels, vowels, type Lesson } from './curriculum';
import audioPhrases from './audio.json';

const storageKey = 'tamil-garden.completed.v1';
type View = 'path' | 'chart' | 'lesson';
const audioIndex = new Map(audioPhrases.map((phrase, index) => [phrase, index]));

export default function Home() {
  const [view, setView] = useState<View>('path');
  const [complete, setComplete] = useState<string[]>([]);
  const [lesson, setLesson] = useState(lessons[0]);
  const [lessonRun, setLessonRun] = useState(0);
  const [expanded, setExpanded] = useState<number | null>(null);
  const [chart, setChart] = useState(0);
  const [menu, setMenu] = useState(false);
  const [audioError, setAudioError] = useState('');
  const [ready, setReady] = useState(false);
  const player = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(storageKey) ?? '[]');
      if (Array.isArray(saved)) setComplete(lessons.filter(item => saved.includes(item.id)).map(item => item.id));
    } catch { /* A new learning path is safe when stored progress is unreadable. */ }
    setReady(true);
    return () => player.current?.pause();
  }, []);

  const next = lessons.find(item => !complete.includes(item.id));
  const percent = Math.round(complete.length * 100 / lessons.length);

  function navigate(target: View) {
    player.current?.pause();
    player.current = null;
    setView(target);
    setMenu(false);
    setAudioError('');
    window.scrollTo(0, 0);
  }

  function open(item: Lesson) {
    setLesson(item);
    setLessonRun(run => run + 1);
    navigate('lesson');
  }

  function finish(item: Lesson) {
    const updated = Array.from(new Set([...complete, item.id]));
    setComplete(updated);
    try { localStorage.setItem(storageKey, JSON.stringify(updated)); } catch { /* Progress can still be used in this tab. */ }
  }

  async function play(tamil: string) {
    player.current?.pause();
    setAudioError('');
    const index = audioIndex.get(tamil);
    if (index === undefined) return;
    const clip = new Audio('/audio/' + index + '.mp3');
    player.current = clip;
    try { await clip.play(); }
    catch {
      if (player.current === clip) setAudioError('Audio couldn’t play. Tap the speaker to try again.');
    }
  }

  return (
    <div className="app">
      <aside className={'sidebar ' + (menu ? 'show-menu' : '')}>
        <button className="brand" onClick={() => navigate('path')}>
          <span className="brand-icon"><Sprout size={25}/></span>
          <span>Tamil Garden<small lang="ta">தமிழ்த் தோட்டம்</small></span>
        </button>
        <nav aria-label="Main">
          <button className={view !== 'chart' ? 'nav selected' : 'nav'} onClick={() => navigate('path')}><House size={19}/> Learning path</button>
          <button className={view === 'chart' ? 'nav selected' : 'nav'} onClick={() => navigate('chart')}><BookOpen size={19}/> Letter chart</button>
        </nav>
        <div className="progress-card">
          <div><span className="progress-icon"><Leaf size={17}/></span><strong>Your progress</strong><b>{percent}%</b></div>
          <div className="progress-track" role="progressbar" aria-label="Course progress" aria-valuenow={percent}><span style={{width:percent + '%'}}/></div>
          <small>{complete.length} of {lessons.length} lessons complete</small>
        </div>
      </aside>
      <div className="workspace">
        <header className="topbar">
          <button className="mobile only-icon" aria-label={menu ? 'Close menu' : 'Open menu'} aria-expanded={menu} onClick={() => setMenu(!menu)}>{menu ? <X/> : <Menu/>}</button>
          <strong>{view === 'chart' ? 'Letter chart' : 'Learning path'}</strong>
          <span className="language"><span lang="ta">அ</span> Tamil</span>
        </header>
        <main>
          {view === 'path' && <>
            <section className="hero">
              <div className="hero-copy">
                <div className="hero-tag"><Sprout size={16}/> TAMIL FOR BEGINNERS</div>
                <h1>Grow your Tamil<span>.</span></h1>
                <p>From your first <span lang="ta">அ</span> to reading words and <span lang="ta">ஆத்திச்சூடி</span>, one small lesson at a time.</p>
                <button className="primary" disabled={!ready} onClick={() => open(next ?? lessons[0])}><Play size={16} fill="currentColor"/>{!next ? 'Review lessons' : complete.length ? 'Continue learning' : 'Start learning'}<ArrowRight size={17}/></button>
              </div>
              <div className="hero-art"><img src="/garden.webp" alt="A smiling terracotta pot with green seedlings and a butterfly"/></div>
            </section>
            <section className="path-section" aria-labelledby="path-title">
              <div className="section-head"><div><h2 id="path-title">Your learning path</h2><p>Start with letters, then read your first Tamil words and verses.</p></div><span>5 levels</span></div>
              <div className="levels">
                {levels.map((level, index) => {
                  const items = lessons.filter(item => item.level === index);
                  const count = items.filter(item => complete.includes(item.id)).length;
                  const available = index === 0 || lessons.filter(item => item.level < index).every(item => complete.includes(item.id));
                  const isOpen = expanded === index;
                  return <article key={level.title} className={'level ' + level.theme + (available ? ' available' : '')}>
                    <button className="level-main" aria-expanded={isOpen} onClick={() => setExpanded(isOpen ? null : index)}>
                      <span className="level-letter" lang="ta">{level.symbol}</span>
                      <span className="level-copy"><small>LEVEL {index + 1}</small><strong>{level.title} <span lang="ta">{level.tamil}</span></strong><span>{level.caption}</span></span>
                      <span className="level-status">{count === items.length ? <Check size={18}/> : available ? <ChevronDown size={19}/> : <LockKeyhole size={17}/>}</span>
                    </button>
                    {isOpen && <div className="level-detail">
                      {!available && <p>Finish level {index} to unlock these lessons.</p>}
                      {items.map(item => {
                        const done = complete.includes(item.id);
                        return <button key={item.id} disabled={!done && item.id !== next?.id} onClick={() => open(item)}>
                          {done ? <Check size={16}/> : item.id === next?.id ? <Play size={15}/> : <LockKeyhole size={15}/>}
                          <span>{item.title}</span><ChevronRight size={16}/>
                        </button>;
                      })}
                    </div>}
                  </article>;
                })}
              </div>
            </section>
          </>}
          {view === 'chart' && <section className="chart">
            <div className="section-head"><div><h1>Letter chart</h1><p>Tap any letter to hear it.</p></div><Headphones size={25}/></div>
            <div className="tabs" aria-label="Letter group">{levels.slice(0,3).map((level, i) => <button key={level.title} aria-pressed={chart === i} onClick={() => setChart(i)}>{level.title}</button>)}</div>
            {audioError && <p role="status" className="notice">{audioError}</p>}
            {(chart === 2 ? families : [chart === 0 ? vowels : [...consonants, aytham]]).map((row, i) => <div className="chart-row" key={i}>
              {chart === 2 && <h2 lang="ta">{consonants[i].tamil} <small>family</small></h2>}
              <div className="chart-grid">{row.map(card => <button key={card.tamil} aria-label={'Hear ' + card.tamil} onClick={() => play(card.tamil)}><span lang="ta">{card.tamil}</span><small>{card.hint}</small></button>)}</div>
            </div>)}
          </section>}
          {view === 'lesson' && <LessonPlayer key={lesson.id + lessonRun} lesson={lesson} play={play} audioError={audioError} leave={() => navigate('path')} finish={() => finish(lesson)} advance={() => {
            const following = lessons[lessons.indexOf(lesson) + 1];
            if (following && (complete.includes(following.id) || next?.id === following.id)) open(following);
            else navigate('path');
          }}/>}
        </main>
      </div>
    </div>
  );
}

function LessonPlayer({lesson, play, audioError, leave, finish, advance}: {
  lesson: Lesson; play: (text: string) => void; audioError: string; leave: () => void; finish: () => void; advance: () => void;
}) {
  const [step, setStep] = useState(0);
  const [phase, setPhase] = useState<'learn' | 'check' | 'done'>('learn');
  const [answer, setAnswer] = useState<string | null>(null);
  const [tiles, setTiles] = useState<number[]>([]);
  const [trace, setTrace] = useState(false);
  const [pictureMatch, setPictureMatch] = useState<string | null>(null);
  const count = lesson.cards.length;
  const card = lesson.cards[step];
  const level = levels[lesson.level];
  const word = lesson.level === 3;
  const verse = lesson.level === 4;
  const combo = lesson.level === 2;
  const choices = Array.from(new Set([card, ...lesson.cards, ...lessons.filter(item => item.level === lesson.level).flatMap(item => item.cards)].map(item => item.tamil))).slice(0, 4).sort((a,b) => a.localeCompare(b, 'ta'));
  const scenes = lesson.cards.flatMap(item => item.context ? [item.context] : []).sort();
  const matching = word && pictureMatch !== card.tamil;
  const wordTiles = word ? [...(card.parts ?? [])].reverse().concat('அ') : [];
  const correct = verse ? card.context : card.tamil;
  const isCorrect = answer === correct;
  const fill = phase === 'done' ? 100 : Math.round(((phase === 'check' ? count : 0) + step) * 100 / (2 * count));

  function nextStep() {
    setAnswer(null);
    setTiles([]);
    setPictureMatch(null);
    setTrace(false);
    if (step < count - 1) setStep(step + 1);
    else if (phase === 'learn') {
      setStep(0);
      setPhase('check');
    } else {
      finish();
      setPhase('done');
    }
  }

  return <section className={'lesson ' + level.theme}>
    <button className="back" onClick={leave}><ArrowLeft size={18}/> Learning path</button>
    <div className="lesson-top"><div><small>LEVEL {lesson.level + 1} · {level.title}</small><h1>{lesson.title}</h1></div><span>{phase === 'done' ? 'Complete' : phase === 'learn' ? 'Learn' : 'Check'} {phase !== 'done' && (step + 1) + '/' + count}</span></div>
    <div className="progress-track" role="progressbar" aria-label="Lesson progress" aria-valuenow={fill}><span style={{width:fill + '%'}}/></div>
    {audioError && <p className="notice" role="status">{audioError}</p>}
    <div className="activity">
      {phase === 'learn' && <>
        <h2>{verse ? 'Listen and repeat' : 'Tap to listen'}</h2>
        {card.picture && <span className="picture" aria-label={card.hint} role="img">{card.picture}</span>}
        {combo && <div className="formula" lang="ta">{card.parts?.join(' + ')} =</div>}
        <button className={'sound-card ' + (verse ? 'verse' : '')} onClick={() => play(card.tamil)}><span lang="ta">{card.tamil}</span><Volume2 size={22}/></button>
        <p className="hint">{card.hint}</p>
        {card.context && <p>{card.context}</p>}
        {card.example && <p className="letter-example">Spot <strong lang="ta">{card.tamil}</strong> in <span lang="ta"><strong>{card.tamil}</strong>{card.example.word.slice(card.tamil.length)}</span> ({card.example.meaning.toLowerCase()}).</p>}
        {lesson.level < 3 && <button className="quiet" aria-pressed={trace} onClick={() => setTrace(!trace)}>{trace ? 'Hide tracing' : 'Trace the letter'}</button>}
        {trace && <Trace key={card.tamil} letter={card.tamil}/>}
        <button className="primary lesson-action" onClick={nextStep}>{step === count - 1 ? 'Start the check' : 'Next'}<ArrowRight size={17}/></button>
      </>}
      {phase === 'check' && <>
        <h2>{word ? matching ? 'Match the word to a picture' : 'Build the Tamil word' : verse ? 'Which scene fits this line?' : combo ? 'Build the letter' : 'Find the matching letter'}</h2>
        {matching ? <p lang="ta" className="verse-prompt">{card.tamil}</p> : word ? <><span className="picture" role="img" aria-label={card.hint}>{card.picture}</span><p>{card.hint}</p></> : verse ? <p lang="ta" className="verse-prompt">{card.tamil}</p> : combo ? <p className="formula" lang="ta">{card.parts?.join(' + ')} = ?</p> : <p className="hint">{card.hint}</p>}
        <button className="quiet" onClick={() => play(card.tamil)}><Volume2 size={18}/> Listen</button>
        {matching ? <div className="answers">{lesson.cards.map(item => <button key={item.tamil} data-feedback={pictureMatch === item.tamil ? 'wrong' : undefined} aria-label={item.hint} onClick={() => setPictureMatch(item.tamil)}>{item.picture}</button>)}</div> : word ? <>
          <div className="word-entry" lang="ta" aria-live="polite">{tiles.map(i => wordTiles[i]).join('') || '…'}</div>
          <div className="answers">{wordTiles.map((tile, i) => <button lang="ta" disabled={tiles.includes(i) || isCorrect} key={i} onClick={() => {setTiles([...tiles, i]); setAnswer(null);}}>{tile}</button>)}</div>
          <div className="word-controls"><button className="quiet" disabled={!tiles.length || isCorrect} onClick={() => {setTiles(tiles.slice(0,-1)); setAnswer(null);}}>Undo tile</button><button className="quiet" disabled={!tiles.length || isCorrect} onClick={() => setAnswer(tiles.map(i => wordTiles[i]).join(''))}>Check word</button></div>
        </> : <div className={'answers ' + (verse ? 'meanings' : '')}>{(verse ? scenes : choices).map(option => <button key={option} lang={verse ? 'en' : 'ta'} disabled={isCorrect} data-feedback={answer === option ? isCorrect ? 'correct' : 'wrong' : undefined} onClick={() => setAnswer(option)}>{option}</button>)}</div>}
        <p className="feedback" role="status">{matching ? pictureMatch && 'Try another picture.' : answer === null ? '' : isCorrect ? 'That’s right!' : 'Try again!'}</p>
        {!matching && <button className="primary lesson-action" disabled={!isCorrect} onClick={nextStep}>{step === count - 1 ? 'Finish lesson' : 'Next question'}<ArrowRight size={17}/></button>}
      </>}
      {phase === 'done' && <>
        <span className="done-icon"><Sprout size={52}/></span>
        <h2>Lesson complete!</h2>
        <p>You finished {lesson.title}.</p>
        <button className="primary lesson-action" onClick={advance}>Continue<ArrowRight size={17}/></button>
      </>}
    </div>
  </section>;
}

function Trace({letter}: {letter: string}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  return <div className="trace-wrap">
    <div className="trace"><span aria-hidden="true" lang="ta">{letter}</span>
      <canvas ref={canvas} width={240} height={150} aria-label={'Freehand tracing area for ' + letter}
        onPointerDown={event => {
          const surface = event.currentTarget;
          surface.setPointerCapture(event.pointerId);
          const context = surface.getContext('2d');
          if (!context) return;
          context.beginPath();
          context.moveTo(event.nativeEvent.offsetX, event.nativeEvent.offsetY);
        }}
        onPointerMove={event => {
          const surface = event.currentTarget;
          if (!surface.hasPointerCapture(event.pointerId)) return;
          const context = surface.getContext('2d');
          if (!context) return;
          context.lineWidth = 5;
          context.lineCap = 'round';
          context.strokeStyle = '#20664a';
          context.lineTo(event.nativeEvent.offsetX, event.nativeEvent.offsetY);
          context.stroke();
        }}
      />
    </div>
    <button className="quiet" onClick={() => canvas.current?.getContext('2d')?.clearRect(0,0,240,150)}><RotateCcw size={15}/> Clear tracing</button>
  </div>;
}
