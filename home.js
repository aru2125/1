// home.js - handles gallery uploads, messages, music favorites and import/export
const STORAGE_KEY = 'kindness_diary_db_v1';

function loadDB(){
  const raw = localStorage.getItem(STORAGE_KEY) || null;
  if(raw) return JSON.parse(raw);
  // default structure
  const db = {images: [], messages: [], music: [], entries: {nahi:[], aru:[]}};
  localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  return db;
}
function saveDB(db){ localStorage.setItem(STORAGE_KEY, JSON.stringify(db)); }

let db = loadDB();

// images prepared for display in the modal (reverse order so newest first)
let displayImages = [];
let modalImageIndex = 0;

// gallery upload
const imgUpload = document.getElementById('imgUpload');
const gallery = document.getElementById('gallery');
const prevGallery = document.getElementById('prevGallery');
const nextGallery = document.getElementById('nextGallery');
const openGalleryBtn = document.getElementById('openGalleryBtn');
const openMusicBtn = document.getElementById('openMusicBtn');
const musicUpload = document.getElementById('musicUpload');
if(openGalleryBtn) openGalleryBtn.addEventListener('click', ()=> imgUpload.click());
// openMusicBtn now opens a choice modal (link or file)
if(openMusicBtn) openMusicBtn.addEventListener('click', ()=> openMusicChoiceModal());

// music choice modal elements (choose link or local file)
const musicChoiceModal = document.getElementById('musicChoiceModal');
const closeMusicChoice = document.getElementById('closeMusicChoice');
const musicFileBtn = document.getElementById('musicFileBtn');
const musicLinkBtn = document.getElementById('musicLinkBtn');
const musicLinkArea = document.getElementById('musicLinkArea');
const musicLinkInput = document.getElementById('musicLinkInput');
const addMusicLink = document.getElementById('addMusicLink');

function openMusicChoiceModal(){ if(musicChoiceModal) { musicChoiceModal.classList.remove('hidden'); if(musicLinkArea) musicLinkArea.style.display='none'; } }
function closeMusicChoiceModal(){ if(musicChoiceModal) musicChoiceModal.classList.add('hidden'); }
if(closeMusicChoice) closeMusicChoice.addEventListener('click', ()=> closeMusicChoiceModal());
if(musicFileBtn) musicFileBtn.addEventListener('click', ()=> { closeMusicChoiceModal(); if(musicUpload) musicUpload.click(); });
if(musicLinkBtn) musicLinkBtn.addEventListener('click', ()=> { if(musicLinkArea) musicLinkArea.style.display = 'block'; });
if(addMusicLink) addMusicLink.addEventListener('click', ()=>{
  const url = (musicLinkInput && musicLinkInput.value || '').trim();
  if(!url) return alert('Paste a link first.');
  const item = {url, time: new Date().toISOString()};
  const yt = parseYouTube(url);
  if(yt){ item.type='youtube'; item.embed = 'https://www.youtube.com/embed/'+yt; item.title = 'YouTube video'; }
  else { item.type='audio'; item.title='Audio link'; }
  db.music.push(item);
  saveDB(db);
  if(musicLinkInput) musicLinkInput.value='';
  closeMusicChoiceModal();
  appendMusic(item);
});

// Nahi note modal and Book (read) modal elements
const nahiBtn = document.getElementById('nahiBtn');
const readBtn = document.getElementById('readBtn');
const nahiModal = document.getElementById('nahiModal');
const closeNahi = document.getElementById('closeNahi');
const saveNahiNote = document.getElementById('saveNahiNote');
const nahiTitle = document.getElementById('nahiTitle');
const nahiContent = document.getElementById('nahiContent');

// Aru modal elements
const aruBtn = document.getElementById('aruBtn');
const aruModal = document.getElementById('aruModal');
const closeAru = document.getElementById('closeAru');
const saveAruNote = document.getElementById('saveAruNote');
const aruTitle = document.getElementById('aruTitle');
const aruContent = document.getElementById('aruContent');

const bookModal = document.getElementById('bookModal');
const bookPages = document.getElementById('bookPages');
const closeBook = document.getElementById('closeBook');
const prevPage = document.getElementById('prevPage');
const nextPage = document.getElementById('nextPage');
let currentPageIndex = 0;

function openNahiModal(){ if(nahiModal) nahiModal.classList.remove('hidden'); }
function closeNahiModal(){ if(nahiModal) nahiModal.classList.add('hidden'); }

if(nahiBtn) nahiBtn.addEventListener('click', ()=> openNahiModal());
if(closeNahi) closeNahi.addEventListener('click', ()=> closeNahiModal());

if(aruBtn) aruBtn.addEventListener('click', ()=> { if(aruModal) aruModal.classList.remove('hidden'); });
if(closeAru) closeAru.addEventListener('click', ()=> { if(aruModal) aruModal.classList.add('hidden'); });

saveNahiNote && saveNahiNote.addEventListener('click', ()=>{
  const title = (nahiTitle && nahiTitle.value) ? nahiTitle.value.trim() : '';
  const content = (nahiContent && nahiContent.value) ? nahiContent.value.trim() : '';
  if(!content) return alert('Write a note first.');
  db.entries = db.entries || {nahi:[], aru:[]};
  db.entries.nahi = db.entries.nahi || [];
  const entry = {author:'nahi', title, content, time: new Date().toISOString()};
  db.entries.nahi.push(entry);
  saveDB(db);
  if(nahiTitle) nahiTitle.value='';
  if(nahiContent) nahiContent.value='';
  closeNahiModal();
  alert('Saved note as Nahi.');
});

// Save Aru note
saveAruNote && saveAruNote.addEventListener('click', ()=>{
  const title = (aruTitle && aruTitle.value) ? aruTitle.value.trim() : '';
  const content = (aruContent && aruContent.value) ? aruContent.value.trim() : '';
  if(!content) return alert('Write a note first.');
  db.entries = db.entries || {nahi:[], aru:[]};
  db.entries.aru = db.entries.aru || [];
  const entry = {author:'aru', title, content, time: new Date().toISOString()};
  db.entries.aru.push(entry);
  saveDB(db);
  if(aruTitle) aruTitle.value='';
  if(aruContent) aruContent.value='';
  if(aruModal) aruModal.classList.add('hidden');
  alert('Saved note as Aru.');
});

// Book rendering and navigation
function renderBookPages(){
  if(!bookPages) return;
  bookPages.innerHTML = '';
  const all = [];
  ['nahi','aru'].forEach(u=>{
    (db.entries && db.entries[u] || []).forEach(e=> all.push({owner:u, ...e}));
  });
  all.sort((a,b)=> new Date(b.time) - new Date(a.time));
  if(all.length===0){ bookPages.innerHTML = '<div class="page">No entries.</div>'; return; }
  all.forEach(e=>{
    const p = document.createElement('div');
    p.className = 'page';
    p.innerHTML = `<h3>${e.title || '(No title)'}</h3><small>by ${e.author} — ${new Date(e.time).toLocaleString()}</small><p>${e.content || ''}</p>`;
    bookPages.appendChild(p);
  });
  currentPageIndex = 0;
}

function openBook(){ renderBookPages(); if(bookModal) bookModal.classList.remove('hidden'); scrollToPage(0); }
function closeBookModal(){ if(bookModal) bookModal.classList.add('hidden'); }

function scrollToPage(i){
  const pages = bookPages && Array.from(bookPages.children || []);
  if(!pages || pages.length===0) return;
  currentPageIndex = Math.max(0, Math.min(i, pages.length-1));
  pages[currentPageIndex].scrollIntoView({behavior:'smooth', inline:'center'});
}

if(readBtn) readBtn.addEventListener('click', ()=> openBook());
if(closeBook) closeBook.addEventListener('click', ()=> closeBookModal());
if(prevPage) prevPage.addEventListener('click', ()=> scrollToPage(currentPageIndex-1));
if(nextPage) nextPage.addEventListener('click', ()=> scrollToPage(currentPageIndex+1));
function renderGallery(){
  gallery.innerHTML = '';
  // reverse so newest images appear first and are indexable
  displayImages = (db.images || []).slice().reverse();
  displayImages.forEach((img, idx) => {
    const wrap = document.createElement('div');
    wrap.className = 'gallery-item';
    const el = document.createElement('img');
    el.src = img.data;
    el.alt = img.caption || 'memory';
    el.title = img.caption || '';
    el.loading = 'lazy';
    el.style.objectFit = 'cover';
    el.className = 'gallery-img';
    // store index so we can reference images reliably
    el.dataset.index = idx;
    // open image viewer on click by index (so modal navigation works)
    el.addEventListener('click', ()=> openImageModal(idx));

    // delete button overlay
    const del = document.createElement('button');
    del.className = 'gallery-del';
    del.title = 'Remove image';
    del.innerText = '✕';
    del.addEventListener('click', (ev)=>{
      ev.stopPropagation();
      // remove image by its display index
      deleteImageByDisplayIndex(idx);
    });

    wrap.appendChild(el);
    wrap.appendChild(del);
    gallery.appendChild(wrap);
  });
  // after rendering, set up observer to track visible image
  setupGalleryObserver();
  // ensure index starts at 0 and align to first image
  currentGalleryIndex = 0;
  scrollGalleryTo(0);
}

function deleteImageByDisplayIndex(displayIdx){
  if(!Array.isArray(displayImages)) return;
  const n = displayImages.length;
  if(displayIdx < 0 || displayIdx >= n) return;
  // map display index (reversed array) back to db.images index
  const originalIdx = (db.images || []).length - 1 - displayIdx;
  if(originalIdx < 0 || originalIdx >= (db.images||[]).length) return;
  // remove
  db.images.splice(originalIdx, 1);
  saveDB(db);
  // re-render gallery and images array
  renderGallery();
  // if modal was open, adjust or close
  if(imageModal && !imageModal.classList.contains('hidden')){
    if((db.images||[]).length === 0) closeImageModal();
    else showModalImage(displayIdx); // show next (wrapped)
  }
}
imgUpload.addEventListener('change', (e)=>{
  // Read selected files as data URLs and save successful reads to localStorage
  (async ()=>{
    const files = Array.from(e.target.files || []);
    if(files.length === 0) return;
    const readers = files.map(file => new Promise(resolve => {
      const r = new FileReader();
      r.onload = () => resolve({status:'fulfilled', value:{data: r.result, name: file.name, caption: file.name}});
      r.onerror = () => resolve({status:'rejected', reason: file.name});
      try{ r.readAsDataURL(file); }catch(err){ resolve({status:'rejected', reason: file.name}); }
    }));
    const results = await Promise.all(readers);
    const successes = results.filter(x=> x && x.status === 'fulfilled').map(x=> x.value);
    const fails = results.filter(x=> x && x.status === 'rejected').map(x=> x.reason);
    successes.forEach(img => db.images.push(img));
    if(successes.length){ saveDB(db); renderGallery(); }
    if(fails.length){ alert(`${successes.length} files added, ${fails.length} failed to read: ${fails.join(', ')}`); }
    imgUpload.value = '';
  })();
});
renderGallery();

// Fallback: attach delegated click handler in case individual listeners fail
if(gallery){
  gallery.addEventListener('click', (e)=>{
    const img = e.target.closest && e.target.closest('img.gallery-img');
    if(!img) return;
    const idx = Number(img.dataset.index);
    if(!Number.isNaN(idx)) openImageModal(idx);
  });
}

// gallery observer to keep track of current visible image (for Prev/Next)
let galleryObserver = null;
let currentGalleryIndex = 0;
function setupGalleryObserver(){
  if(galleryObserver){ galleryObserver.disconnect(); galleryObserver = null; }
  const options = { root: gallery, threshold: 0.5 };
  galleryObserver = new IntersectionObserver((entries)=>{
    entries.forEach(en=>{
      if(en.isIntersecting){
        // use data-index attribute if present to set the current index
        const idxAttr = en.target.dataset && en.target.dataset.index;
        if(typeof idxAttr !== 'undefined'){
          currentGalleryIndex = Number(idxAttr);
        } else {
          const children = Array.from(gallery.children || []);
          const idx = children.indexOf(en.target);
          if(idx !== -1) currentGalleryIndex = idx;
        }
      }
    });
  }, options);
  Array.from(gallery.children || []).forEach(child=> galleryObserver.observe(child));
}

function scrollGalleryTo(i){
  const children = Array.from(gallery.children || []);
  if(children.length===0) return;
  const idx = Math.max(0, Math.min(i, children.length-1));
  currentGalleryIndex = idx;
  // calculate top so the image is centered in the gallery viewport
  const el = children[idx];
  const top = el.offsetTop - Math.max(0, (gallery.clientHeight - el.clientHeight) / 2);
  try{ gallery.scrollTo({ top, behavior: 'smooth' }); }catch(e){ gallery.scrollTop = top; }
}

if(prevGallery) prevGallery.addEventListener('click', ()=> {
  scrollGalleryTo(currentGalleryIndex-1);
  if(imageModal && !imageModal.classList.contains('hidden')) showModalImage(modalImageIndex-1);
});
if(nextGallery) nextGallery.addEventListener('click', ()=> {
  scrollGalleryTo(currentGalleryIndex+1);
  if(imageModal && !imageModal.classList.contains('hidden')) showModalImage(modalImageIndex+1);
});

// handle local audio file uploads (mp3, etc.) triggered by the hidden input in the page
if(musicUpload){
  musicUpload.addEventListener('change', (e)=>{
    const files = Array.from(e.target.files || []);
    files.forEach(file=>{
      const reader = new FileReader();
      reader.onload = ()=>{
        const item = {data: reader.result, name: file.name, title: file.name, type: 'audio-file', time: new Date().toISOString()};
        db.music.push(item);
        saveDB(db);
        appendMusic(item);
      };
      reader.readAsDataURL(file);
    });
    musicUpload.value = '';
  });
}

// messages
const sendBtn = document.getElementById('sendMsg');
const fromSelect = document.getElementById('fromSelect');
const toSelect = document.getElementById('toSelect');
const msgText = document.getElementById('msgText');
const messagesList = document.getElementById('messagesList');

function renderMessages(){
  messagesList.innerHTML = '';
  db.messages.slice().reverse().forEach(m=>{
    const d = document.createElement('div');
    d.className = 'message';
    d.innerHTML = `<strong>${m.from} → ${m.to}</strong><p>${m.text}</p><small>${new Date(m.time).toLocaleString()}</small>`;
    messagesList.appendChild(d);
  });
}
sendBtn.addEventListener('click', ()=>{
  const text = msgText.value.trim();
  if(!text) return alert('Write a message first.');
  const m = {from: fromSelect.value, to: toSelect.value, text, time: new Date().toISOString()};
  db.messages.push(m);
  saveDB(db);
  msgText.value = '';
  renderMessages();
});
renderMessages();

// music
const musicInput = document.getElementById('musicInput');
const addMusic = document.getElementById('addMusic');
const musicList = document.getElementById('musicList');

function createMusicElement(item, idx){
  const wrap = document.createElement('div');
  wrap.className = 'music-item';
  const title = document.createElement('div');
  title.innerHTML = `<strong>${item.title||item.url}</strong>`;
  const playBtn = document.createElement('button');
  playBtn.textContent = 'Play';
  playBtn.onclick = ()=>{
    // stop others
    document.querySelectorAll('iframe.playing, audio.playing').forEach(el=>{
      if(el.tagName==='IFRAME'){ el.classList.remove('playing'); el.style.display='none'; }
      else { try{ el.pause(); }catch(e){} el.classList.remove('playing'); }
    });
    // embed or audio toggle
    if(item.type==='youtube'){
      let iframe = wrap.querySelector('iframe');
      if(!iframe){
        iframe = document.createElement('iframe');
        iframe.width = '320'; iframe.height='180';
        iframe.src = item.embed;
        iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
        iframe.allowFullscreen = true;
        wrap.appendChild(iframe);
      }
      if(iframe.style.display==='none' || !iframe.style.display){ iframe.style.display='block'; playBtn.textContent='Pause'; iframe.classList.add('playing'); }
      else { iframe.style.display='none'; playBtn.textContent='Play'; iframe.classList.remove('playing'); }
    } else {
      let audio = wrap.querySelector('audio');
      if(!audio){
        audio = document.createElement('audio');
        audio.controls = true;
        audio.src = item.type === 'audio-file' ? item.data : item.url;
        wrap.appendChild(audio);
      }
      if(audio.paused){ audio.play().catch(()=>{}); playBtn.textContent='Pause'; audio.classList.add('playing'); }
      else { audio.pause(); playBtn.textContent='Play'; audio.classList.remove('playing'); }
    }
  };
  
  // create audio element for audio items so scroll autoplay can work
  if(item.type && item.type !== 'youtube'){
    const audioEl = document.createElement('audio');
    audioEl.controls = true;
    audioEl.src = item.type === 'audio-file' ? item.data : item.url;
    audioEl.style.width = '100%';
    // don't autoplay here; IntersectionObserver will handle playing when visible
    wrap.appendChild(audioEl);
  }
  const del = document.createElement('button');
  del.textContent = 'Remove';
  del.className = 'muted';
  del.onclick = ()=>{
    // find current index of this item (by time + name/url)
    const findIdx = db.music.findIndex(m => (m.time === item.time) || (m.name && item.name && m.name === item.name) || (m.url && item.url && m.url === item.url));
    if(findIdx !== -1){
      // pause any audio inside before removing
      const audio = wrap.querySelector('audio'); if(audio){ try{ audio.pause(); }catch(e){} }
      db.music.splice(findIdx,1);
      saveDB(db);
      // remove DOM element
      if(wrap && wrap.parentNode) wrap.parentNode.removeChild(wrap);
      // disconnect observer for this element
      try{ if(musicObserver) musicObserver.unobserve(wrap); }catch(e){}
    }
  };
  wrap.appendChild(title);
  wrap.appendChild(playBtn);
  wrap.appendChild(del);
  return wrap;
}

function renderMusic(){
  musicList.innerHTML = '';
  db.music.forEach((m, i)=>{
    const el = createMusicElement(m,i);
    musicList.appendChild(el);
  });
  // after rendering, set up intersection observer to autoplay centered audio
  setupMusicObserver();
}

// append a single music item to the list (does not re-render entire list)
function appendMusic(item){
  const idx = db.music.length - 1;
  const el = createMusicElement(item, idx);
  musicList.appendChild(el);
  // observe new element for autoplay
  try{ if(musicObserver) musicObserver.observe(el); else setupMusicObserver(); }catch(e){}
}
addMusic.addEventListener('click', ()=>{
  const url = musicInput.value.trim();
  if(!url) return;
  const item = {url, time: new Date().toISOString()};
  // detect YouTube
  const yt = parseYouTube(url);
  if(yt){ item.type='youtube'; item.embed = 'https://www.youtube.com/embed/'+yt; item.title = 'YouTube video'; }
  else { item.type='audio'; item.title='Audio link'; }
  db.music.push(item);
  saveDB(db);
  musicInput.value='';
  appendMusic(item);
});
function parseYouTube(u){
  try{
    const m = u.match(/(?:v=|\/embed\/|youtu\.be\/)([\w-]{11})/);
    return m? m[1]: null;
  }catch(e){return null;}
}
renderMusic();

// IntersectionObserver to autoplay music when a music-item is centered in view
let musicObserver = null;
function setupMusicObserver(){
  if(musicObserver){ musicObserver.disconnect(); musicObserver = null; }
  const options = { root: musicList, threshold: [0.5, 0.75] };
  musicObserver = new IntersectionObserver((entries)=>{
    entries.forEach(en=>{
      const el = en.target;
      const audio = el.querySelector('audio');
      const isYoutube = !!el.querySelector('iframe');
      if(en.intersectionRatio >= 0.6){
        // pause other audios
        document.querySelectorAll('#musicList audio').forEach(a=>{ if(a!==audio){ try{ a.pause(); }catch(e){} a.classList.remove('playing'); }});
        if(audio && !isYoutube){ audio.play().catch(()=>{}); audio.classList.add('playing'); }
      } else {
        if(audio){ try{ audio.pause(); }catch(e){} audio.classList.remove('playing'); }
      }
    });
  }, options);
  Array.from(musicList.children || []).forEach(child=> musicObserver.observe(child));
}

// Image modal handlers and navigation
const imageModal = document.getElementById('imageModal');
const imageModalImg = document.getElementById('imageModalImg');
const imageCaption = document.getElementById('imageCaption');
const closeImage = document.getElementById('closeImage');
const imagePrev = document.getElementById('imagePrev');
const imageNext = document.getElementById('imageNext');

function showModalImage(i){
  if(!imageModal || !imageModalImg) return;
  if(!displayImages || displayImages.length===0) return;
  // wrap around so Prev/Next cycles through images
  const n = displayImages.length;
  if(n === 0) return;
  // allow negative and oversized indices by wrapping
  modalImageIndex = ((i % n) + n) % n;
  const img = displayImages[modalImageIndex];
  if(!img) return;
  imageModalImg.src = img.data;
  imageModalImg.alt = img.caption || img.name || '';
  if(imageCaption) imageCaption.textContent = img.caption || img.name || '';
  imageModal.classList.remove('hidden');
}

function openImageModal(index){
  showModalImage(index);
}

function closeImageModal(){ if(imageModal) imageModal.classList.add('hidden'); }
if(closeImage) closeImage.addEventListener('click', ()=> closeImageModal());

if(imagePrev) imagePrev.addEventListener('click', ()=> showModalImage(modalImageIndex-1));
if(imageNext) imageNext.addEventListener('click', ()=> showModalImage(modalImageIndex+1));

// keyboard navigation for modal: Esc to close, arrows to navigate
document.addEventListener('keydown', (e)=>{
  if(!imageModal || imageModal.classList.contains('hidden')) return;
  if(e.key === 'Escape') return closeImageModal();
  if(e.key === 'ArrowLeft') return showModalImage(modalImageIndex-1);
  if(e.key === 'ArrowRight') return showModalImage(modalImageIndex+1);
});
