// diary.js - handles creating, editing, deleting entries and book view
const STORAGE_KEY = 'kindness_diary_db_v1';
function loadDB(){ return JSON.parse(localStorage.getItem(STORAGE_KEY) || JSON.stringify({images: [], messages: [], music: [], entries:{nahi:[], aru:[]}})); }
function saveDB(db){ localStorage.setItem(STORAGE_KEY, JSON.stringify(db)); }

let db = loadDB();

function qs(q){ return document.querySelector(q); }
function qsa(q){ return Array.from(document.querySelectorAll(q)); }

const params = new URLSearchParams(location.search);
const user = params.get('user') || 'nahi';

const ownerTitle = qs('#ownerTitle');
const authorSelect = qs('#authorSelect');
const titleInput = qs('#titleInput');
const contentInput = qs('#contentInput');
const entriesList = qs('#entriesList');
const newEntryBtn = qs('#newEntry');
const saveEntryBtn = qs('#saveEntry');
const deleteEntryBtn = qs('#deleteEntry');
const entryTitle = qs('#entryTitle');
const readBookBtn = qs('#readBook');

ownerTitle.textContent = user.toUpperCase() + " — Diary";
authorSelect.value = user; // default author when visiting own diary

let currentId = null;

function renderEntries(){
  entriesList.innerHTML = '';
  const list = db.entries[user] || [];
  list.slice().reverse().forEach((e, idx)=>{
    const div = document.createElement('div');
    div.className = 'entry-item';
    div.textContent = e.title || ('Entry ' + (list.length-idx));
    div.onclick = ()=>{
      loadEntry(list.length-1-idx);
    };
    entriesList.appendChild(div);
  });
}
function loadEntry(i){
  const list = db.entries[user] || [];
  const e = list[i];
  if(!e) return;
  currentId = i;
  authorSelect.value = e.author || user;
  titleInput.value = e.title || '';
  contentInput.value = e.content || '';
  entryTitle.textContent = 'Editing — ' + (e.title || 'Untitled');
}
newEntryBtn.addEventListener('click', ()=>{
  currentId = null;
  authorSelect.value = user;
  titleInput.value = '';
  contentInput.value = '';
  entryTitle.textContent = 'New Entry';
});
saveEntryBtn.addEventListener('click', ()=>{
  const entry = {author: authorSelect.value, title: titleInput.value.trim(), content: contentInput.value.trim(), time: new Date().toISOString()};
  db.entries[user] = db.entries[user] || [];
  if(currentId === null){
    db.entries[user].push(entry);
  } else {
    db.entries[user][currentId] = entry;
  }
  saveDB(db);
  renderEntries();
  alert('Saved.');
});
deleteEntryBtn.addEventListener('click', ()=>{
  if(currentId === null) return alert('No entry selected.');
  db.entries[user].splice(currentId,1);
  saveDB(db); currentId=null; renderEntries();
});
renderEntries();

// Book modal
const bookModal = qs('#bookModal');
const bookPages = qs('#bookPages');
const closeBook = qs('#closeBook');

readBookBtn.addEventListener('click', ()=>{
  openBook();
});
closeBook.addEventListener('click', ()=> bookModal.classList.add('hidden'));

function openBook(){
  bookPages.innerHTML = '';
  // combine both diaries sorted by time
  const all = [];
  ['nahi','aru'].forEach(u=>{
    (db.entries[u] || []).forEach(e=>{
      all.push({owner:u, ...e});
    });
  });
  all.sort((a,b)=> new Date(b.time) - new Date(a.time));
  if(all.length===0) return alert('No entries to read.');
  all.forEach(e=>{
    const p = document.createElement('div');
    p.className = 'page';
    p.innerHTML = `<h3>${e.title || '(No title)'}</h3><small>by ${e.author} — ${new Date(e.time).toLocaleString()}</small><p>${e.content || ''}</p>`;
    bookPages.appendChild(p);
  });
  bookModal.classList.remove('hidden');
}
