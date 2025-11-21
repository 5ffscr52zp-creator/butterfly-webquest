
// app.js - handles interactive parts for the WebQuest
document.addEventListener('DOMContentLoaded', function() {
  // Load transcript from VTT if present (simple extraction)
  fetch('/assets/butterfly_en.vtt').then(r=>r.text().catch(()=>''))
    .then(txt => {
      if(!txt) return;
      const lines = txt.split(/\r?\n/).filter(l=>l.trim()!=='' && !l.includes('-->') && !l.startsWith('WEBVTT'));
      const tr = document.getElementById('transcript');
      if(tr) tr.textContent = lines.join('\\n');
    }).catch(()=>{});

  // Process stepper
  const steps = Array.from(document.querySelectorAll('.step'));
  const stepContent = document.getElementById('step-content');
  const bar = document.getElementById('proc-bar');
  const stepData = [
    {title:'Egg', content:'<h3>Egg</h3><p>Eggs are laid on leaves. They usually hatch in 5–10 days. Task: find 3 types of leaves where eggs are laid.</p>'},
    {title:'Caterpillar', content:'<h3>Caterpillar</h3><p>Caterpillars eat and grow quickly. Mini-game: feed the caterpillar in class (drag leaves).</p>'},
    {title:'Chrysalis', content:'<h3>Chrysalis</h3><p>The pupa stage — transformation inside the chrysalis. Watch the slow-motion video in Resources.</p>'},
    {title:'Butterfly', content:'<h3>Butterfly</h3><p>The adult stage. Observe wing patterns and pollination behaviors.</p>'}
  ];
  function showStep(i){
    steps.forEach((s,idx)=> s.classList.toggle('active', idx===i));
    stepContent.innerHTML = stepData[i].content + '<div class="row"><a class="btn" href="/gallery.html">Open gallery</a><button id="next-step" class="btn">Next step</button></div>';
    bar.style.width = ((i+1)/steps.length*100) + '%';
    const nxt = document.getElementById('next-step');
    if(nxt) nxt.onclick = ()=> { const ni = Math.min(steps.length-1, i+1); showStep(ni); };
  }
  if(steps.length && stepContent) {
    steps.forEach((s,idx)=> s.addEventListener('click', ()=> showStep(idx)));
    showStep(0);
  }

  // Gallery lightbox
  const gallery = document.getElementById('gallery');
  const lb = document.getElementById('lightbox');
  const lbimg = document.getElementById('lb-img');
  const lbcap = document.getElementById('lb-caption');
  const lbclose = document.getElementById('lb-close');
  if(gallery && lb && lbimg) {
    gallery.querySelectorAll('img').forEach(img => {
      img.addEventListener('click', ()=> {
        lbimg.src = img.src;
        lbcap.textContent = img.alt || '';
        lb.classList.add('show');
        lb.setAttribute('aria-hidden','false');
      });
    });
    lbclose.addEventListener('click', ()=> { lb.classList.remove('show'); lb.setAttribute('aria-hidden','true'); });
    lb.addEventListener('click', (e)=> { if(e.target===lb) { lb.classList.remove('show'); lb.setAttribute('aria-hidden','true'); } });
  }

  // Quiz logic (if quiz page exists)
  if(document.getElementById('quiz-card')) {
    const QUESTIONS = [
      {q:'What is the first stage of a butterfly life cycle?', a:'Egg', opts:['Caterpillar','Chrysalis','Butterfly']},
      {q:'Which stage eats leaves?', a:'Caterpillar', opts:['Egg','Butterfly','Chrysalis']},
      {q:'Where does transformation occur?', a:'Chrysalis', opts:['Egg','Leaf','Flower']},
      {q:'Adults mainly do what?', a:'Pollinate flowers', opts:['Dig','Hunt','Swim']}
    ];
    let idx=0, score=0, timerId=null, timeLeft=20;
    const qNum = document.getElementById('q-num');
    const qTotal = document.getElementById('q-total');
    const qText = document.getElementById('q-text');
    const qOpts = document.getElementById('q-opts');
    const qResult = document.getElementById('q-result');
    const nextBtn = document.getElementById('next');
    const timerEl = document.getElementById('timer');
    qTotal.textContent = QUESTIONS.length;
    function startTimer(){
      clearInterval(timerId);
      timeLeft = 20;
      timerEl.textContent = timeLeft + 's';
      timerId = setInterval(()=>{
        timeLeft--; timerEl.textContent = timeLeft + 's';
        if(timeLeft<=0){ clearInterval(timerId); showResult(null); }
      },1000);
    }
    function render(){
      qNum.textContent = idx+1;
      qText.textContent = QUESTIONS[idx].q;
      qOpts.innerHTML = '';
      qResult.textContent = '';
      const opts = [QUESTIONS[idx].a, ...QUESTIONS[idx].opts].sort(()=>Math.random()-0.5);
      opts.forEach(o=>{
        const b = document.createElement('button'); b.className='btn opt'; b.textContent=o; b.onclick=()=> select(o);
        qOpts.appendChild(b);
      });
      startTimer();
    }
    function select(opt){
      clearInterval(timerId);
      const correct = opt===QUESTIONS[idx].a;
      qResult.textContent = correct ? 'Correct!' : ('Wrong — correct: '+QUESTIONS[idx].a);
      if(correct) score++;
    }
    function showResult(sel){
      qResult.textContent = 'Time up — correct: '+QUESTIONS[idx].a;
    }
    nextBtn.addEventListener('click', ()=> {
      idx++;
      if(idx>=QUESTIONS.length){
        document.getElementById('quiz-area').innerHTML = '<h2>Quiz complete</h2><p>Score: '+score+'/'+QUESTIONS.length+'</p><a class=\"btn\" href=\"/teacher.html\">Teacher resources</a>';
      } else render();
    });
    render();
  }
});
