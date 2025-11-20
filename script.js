// script.js (connects UI with parser)
const inputArea = document.getElementById('inputArea');
const outputArea = document.getElementById('outputArea');
const jsonToToonBtn = document.getElementById('jsonToToonBtn');
const toonToJsonBtn = document.getElementById('toonToJsonBtn');
const downloadBtn = document.getElementById('downloadBtn');
const clearBtn = document.getElementById('clearBtn');

const dropZone = document.getElementById('dropZone');
const fileInput = document.getElementById('fileInput');

dropZone.addEventListener('click', () => fileInput.click());
dropZone.addEventListener('dragover', (e) => { e.preventDefault(); dropZone.style.background = '#eef6ff'; });
dropZone.addEventListener('dragleave', () => { dropZone.style.background = ''; });
dropZone.addEventListener('drop', (e) => {
  e.preventDefault();
  dropZone.style.background = '';
  const f = e.dataTransfer.files[0];
  if (f) readFileToInput(f);
});
fileInput.addEventListener('change', (e) => {
  const f = e.target.files[0];
  if (f) readFileToInput(f);
});

function readFileToInput(file) {
  const reader = new FileReader();
  reader.onload = () => { inputArea.value = reader.result; };
  reader.readAsText(file);
}

// JSON -> TOON
jsonToToonBtn.addEventListener('click', () => {
  const txt = inputArea.value.trim();
  if (!txt) { alert('Paste or drop JSON first'); return; }
  try {
    const out = window.jsonToToon(txt);
    outputArea.value = out;
  } catch (err) {
    alert('Error converting JSON → TOON: ' + err.message);
  }
});

// TOON -> JSON
toonToJsonBtn.addEventListener('click', () => {
  const txt = inputArea.value.trim();
  if (!txt) { alert('Paste or drop TOON first'); return; }
  try {
    const obj = window.toonToJson(txt);
    // pretty print JSON
    outputArea.value = JSON.stringify(obj, null, 2);
  } catch (err) {
    alert('Error converting TOON → JSON: ' + err.message);
  }
});

downloadBtn.addEventListener('click', () => {
  const data = outputArea.value;
  if (!data) { alert('Nothing to download'); return; }
  const blob = new Blob([data], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'output.txt';
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
});

clearBtn.addEventListener('click', () => {
  inputArea.value = '';
  outputArea.value = '';
});
