const categoryNames = {
    economics: "अर्थशास्त्र",
    politics: "राज्यशास्त्र व संविधान",
    sociology: "समाजशास्त्र व जातप्रथा",
    religion: "धर्म व तत्त्वज्ञान",
    history: "इतिहास",
    law: "कायदा"
};

const booksMeta = {
    economics: {
        title: "The Problem of the Rupee (भाग-निहाय)",
        summary: "भारताच्या चलनव्यवस्थेचा इतिहास, सुवर्ण मानक आणि आर्थिक धोरण.",
        keyPoints: "चलन स्थिरता, मध्यवर्ती बँक, आर्थिक विश्लेषण.",
        match: (f) => /rupee/i.test(f)
    },
    politics: {
        title: "Thoughts on Linguistic States (भाग-निहाय)",
        summary: "भाषवार प्रांतरचनेचे फायदे, धोके आणि प्रशासकीय संतुलन.",
        keyPoints: "प्रशासन, अल्पसंख्याक संरक्षण, राष्ट्रीय एकात्मता.",
        match: (f) => /linguistic/i.test(f)
    },
    sociology: {
        title: "Annihilation of Caste (भाग-निहाय)",
        summary: "जातव्यवस्थेच्या सामाजिक व धार्मिक मुळांवर परखड विश्लेषण.",
        keyPoints: "सामाजिक न्याय, समता, बंधुता.",
        match: (f) => /annihilation|caste/i.test(f)
    },
    religion: {
        title: "The Buddha and His Dhamma (भाग-निहाय)",
        summary: "गौतम बुद्धांचे जीवन, शिकवण आणि धम्माची तत्त्वे.",
        keyPoints: "करुणा, प्रज्ञा, शील, नैतिक समाज.",
        match: (f) => /buddha|dhamma/i.test(f)
    },
    history: {
        title: "Who Were the Shudras? (भाग-निहाय)",
        summary: "प्राचीन भारतातील शूद्र वर्णाच्या ऐतिहासिक पार्श्वभूमीचा शोध.",
        keyPoints: "ऐतिहासिक पुरावे, वर्णव्यवस्था.",
        match: (f) => /shudras/i.test(f)
    },
    law: {
        title: "States and Minorities / भारतीय संविधान व कायदा",
        summary: "मूलभूत अधिकार, राज्य समाजवाद, अल्पसंख्याक संरक्षण आणि घटनात्मक चौकट.",
        keyPoints: "समता, न्याय, कायदेशीर सुधारणा, MCQ सराव.",
        match: (f) => /minorities|constitution|cinstitution|law/i.test(f)
    }
};

let booksData = {
    economics: [],
    politics: [],
    sociology: [],
    religion: [],
    history: [],
    law: []
};

async function loadBooksFromFolder() {
  try {
    let pdfFiles = [];
    const idxRes = await fetch("books/index.json");
    if (idxRes.ok) {
      const idxData = await idxRes.json();
      if (Array.isArray(idxData)) {
        pdfFiles = idxData.filter((name) => String(name).toLowerCase().endsWith(".pdf")).sort();
      }
    }

    if (!pdfFiles.length) {
      const res = await fetch("books/");
      const html = await res.text();
      const doc = new DOMParser().parseFromString(html, "text/html");
      pdfFiles = Array.from(doc.querySelectorAll("a"))
        .map((a) => decodeURIComponent(a.getAttribute("href") || ""))
        .filter((name) => name.toLowerCase().endsWith(".pdf"))
        .sort();
    }

    Object.keys(booksMeta).forEach((cat) => {
      const meta = booksMeta[cat];
      const matched = pdfFiles.filter(meta.match);
      booksData[cat] = [{
        title: meta.title,
        summary: meta.summary,
        keyPoints: meta.keyPoints,
        pdfs: matched.map((fileName, idx) => ({
          label: `भाग ${idx + 1}`,
          file: `books/${fileName}`
        }))
      }];
    });
  } catch (e) {
        Object.keys(booksMeta).forEach((cat) => {
            const meta = booksMeta[cat];
            booksData[cat] = [{
                title: meta.title,
                summary: meta.summary,
                keyPoints: meta.keyPoints,
                pdfs: []
            }];
        });
    }
}

function getBookmarks() {
    try { return JSON.parse(localStorage.getItem("dp_bookmarks") || "[]"); }
    catch (e) { return []; }
}

function toggleBookmark(category) {
    const list = getBookmarks();
    const idx = list.indexOf(category);
    if (idx >= 0) list.splice(idx, 1);
    else list.push(category);
    localStorage.setItem("dp_bookmarks", JSON.stringify(list));
    showBookDetail(category);
}

function renderBookmarks() {
    const listDiv = document.getElementById("book-list");
    const detailDiv = document.getElementById("book-detail");
    detailDiv.innerHTML = "";
    const saved = getBookmarks();
    if (!saved.length) {
        listDiv.innerHTML = `<h2>बुकमार्क</h2><p class="mini">अजून कोणताही विषय सेव्ह केलेला नाही.</p>`;
        return;
    }
    const items = saved.map(cat => ({ ...(booksData[cat] || [])[0], category: cat })).filter(Boolean);
    renderBooks(items, "सेव्ह केलेले बुकमार्क:");
}

function getReadPdfs() {
    try { return JSON.parse(localStorage.getItem("dp_read_pdfs") || "[]"); }
    catch (e) { return []; }
}

function markPdfRead(file) {
    const list = getReadPdfs();
    if (!list.includes(file)) {
        list.push(file);
        localStorage.setItem("dp_read_pdfs", JSON.stringify(list));
    }
}

function renderBooks(items, headingText) {
    const listDiv = document.getElementById("book-list");
    const detailDiv = document.getElementById("book-detail");
    detailDiv.innerHTML = "";

    let html = `<h2>${headingText}</h2>`;
    items.forEach((book) => {
        html += `
            <div class="book-item" onclick="showBookDetail('${book.category}')">
                <strong>${book.title}</strong>
                <p class="mini">${book.summary}</p>
            </div>
        `;
    });
    listDiv.innerHTML = html;
}

function showBooks(category) {
    const list = (booksData[category] || []).map(b => ({ ...b, category }));
    renderBooks(list, `${categoryNames[category]} — पुस्तके:`);
}

function showBookDetail(category) {
    const book = (booksData[category] || [])[0];
    const detailDiv = document.getElementById("book-detail");
    if (!book) return;

    const isSaved = getBookmarks().includes(category);
    const readList = getReadPdfs();

    const pdfHtml = book.pdfs.length
        ? `<div class="pdf-list">` +
          book.pdfs.map((p) => {
              const safeFile = encodeURIComponent(p.file);
              const safeLabel = encodeURIComponent(`${book.title} — ${p.label}`);
              const doneClass = readList.includes(p.file) ? " done" : "";
              const doneText = readList.includes(p.file) ? " ✓" : "";
              return `<button class="pdf-btn${doneClass}" type="button" onclick="markPdfRead(decodeURIComponent('${safeFile}')); openPdfInApp(decodeURIComponent('${safeFile}'), decodeURIComponent('${safeLabel}')); this.classList.add('done');">${p.label} उघडा${doneText}</button>`;
          }).join("") +
          `</div>`
        : `<p class="mini"><em>या विषयाची PDF अद्याप books/ मध्ये नाही.</em></p>`;

    detailDiv.innerHTML = `
        <div class="detail-card">
            <h3>${book.title}</h3>
            <p><strong>विषय:</strong> ${categoryNames[category]}</p>
            <button class="bookmark-btn ${isSaved ? "saved" : ""}" type="button" onclick="toggleBookmark('${category}')">${isSaved ? "बुकमार्कमध्ये सेव्ह आहे ✓" : "बुकमार्क करा"}</button>
            <p><strong>सारांश:</strong> ${book.summary}</p>
            <p><strong>महत्त्वाचे मुद्दे:</strong> ${book.keyPoints}</p>
            ${pdfHtml}
        </div>
    `;
}

function searchBooks() {
    const q = document.getElementById("searchInput").value.trim().toLowerCase();
    if (!q) {
        document.getElementById("book-list").innerHTML = "";
        document.getElementById("book-detail").innerHTML = "";
        return;
    }

    const matches = [];
    Object.keys(booksData).forEach((cat) => {
        const book = (booksData[cat] || [])[0];
        if (!book) return;
        const hay = `${categoryNames[cat]} ${book.title} ${book.summary} ${book.keyPoints}`.toLowerCase();
        if (hay.includes(q)) matches.push({ ...book, category: cat });
    });

    renderBooks(matches, `"${document.getElementById("searchInput").value}" साठी निकाल:`);
}

loadBooksFromFolder();


(function() {
  const origMark = typeof markPdfRead === "function" ? markPdfRead : null;
  window.addEventListener("DOMContentLoaded", () => {
    if (typeof markPdfRead === "function" && !markPdfRead._progressHooked) {
      const prev = markPdfRead;
      markPdfRead = function(file, label) {
        try {
          localStorage.setItem("dp_last_read", JSON.stringify({
            file: file || "",
            label: label || "",
            at: Date.now()
          }));
        } catch (e) {}
        return prev.apply(this, arguments);
      };
      markPdfRead._progressHooked = true;
    }
  });
})();


(function() {
  function renderContinueBar() {
    const raw = localStorage.getItem("dp_last_read");
    if (!raw) return;
    let last;
    try { last = JSON.parse(raw); } catch (e) { return; }
    if (!last || !last.file) return;

    const readList = JSON.parse(localStorage.getItem("dp_read_pdfs") || "[]");
    const host = document.getElementById("book-list") || document.querySelector(".section-box") || document.body;
    let card = document.getElementById("dpContinueCard");
    if (!card) {
      card = document.createElement("div");
      card.id = "dpContinueCard";
      card.style.cssText = "margin:10px 0 14px;padding:12px 14px;border:1px solid #cbd5e1;border-radius:10px;background:#f8fafc;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;";
      host.parentNode.insertBefore(card, host);
    }
    card.innerHTML = `
      <div>
        <div style="font-size:12px;color:#475569;">शेवटचे वाचलेले • एकूण वाचलेले भाग: ${readList.length}</div>
        <div style="font-weight:600;color:#0f172a;margin-top:2px;">${last.label || last.file}</div>
      </div>
      <button type="button" style="padding:8px 14px;border:none;border-radius:8px;background:#1e3a8a;color:#fff;cursor:pointer;" onclick="if(typeof openPdfInApp==='function'){openPdfInApp('${last.file.replace(/'/g, "\'")}','${(last.label||'PDF').replace(/'/g, "\'")}');}">पुढे वाचा</button>
    `;
  }
  window.addEventListener("DOMContentLoaded", () => setTimeout(renderContinueBar, 250));
  window.addEventListener("storage", renderContinueBar);
})();
