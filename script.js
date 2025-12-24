let db = JSON.parse(localStorage.getItem('distinctive_db')) || [];

function toggleTheme() { document.body.classList.toggle('dark-mode'); }

// نظام التلوين المطور (يدعم التنوين والشدة والمد)
function colorizeText() {
    const text = document.getElementById('inputText').value;
    const style = document.getElementById('coloringStyle').value;
    const charColor = document.getElementById('charColor').value;
    const mColor = document.getElementById('mad').value;
    const fSize = document.getElementById('fontSizeRange').value;
    const fFamily = document.getElementById('fontFamily').value;

    const colors = {
        '\u064E': document.getElementById('fatha').value, // فتحة
        '\u064F': document.getElementById('damma').value, // ضمة
        '\u0650': document.getElementById('kasra').value, // كسرة
        '\u0652': document.getElementById('sukun').value, // سكون
        '\u064B': document.getElementById('tanwin').value, // تنوين فتح
        '\u064C': document.getElementById('tanwin').value, // تنوين ضم
        '\u064D': document.getElementById('tanwin').value, // تنوين كسر
        '\u0651': "#000000" // الشدة
    };

    let html = "";
    const chars = Array.from(text);

    for (let i = 0; i < chars.length; i++) {
        let char = chars[i];
        let next = chars[i+1];

        // تجاوز الحركات إذا جاءت في دورة الحرف
        if (colors[char]) continue; 

        // معالجة الحرف متبوعاً بحركة (أو شدة ثم حركة)
        if (next && (colors[next] || next === '\u0651')) {
            let vCol = colors[next] || colors[chars[i+2]] || charColor;
            if (style === 'full') {
                html += `<span style="color:${vCol}">${char}${next}</span>`;
            } else {
                html += `<span style="color:${charColor}">${char}</span><span style="color:${vCol}">${next}</span>`;
            }
            i++; 
        } else if (['ا','و','ي','ى'].includes(char)) {
            html += `<span style="color:${mColor}">${char}</span>`;
        } else {
            html += `<span style="color:${charColor}">${char}</span>`;
        }
    }

    const res = document.getElementById('result');
    res.innerHTML = html;
    res.style.fontSize = fSize + 'px';
    res.style.fontFamily = fFamily;
    document.getElementById('printArea').innerHTML = html;
}

// استخراج النص من الصورة
async function processImage() {
    const file = document.getElementById('imageInput').files[0];
    if(!file) return;
    document.getElementById('ocrStatus').style.display = 'block';
    try {
        const worker = await Tesseract.createWorker('ara');
        const ret = await worker.recognize(file);
        document.getElementById('inputText').value = ret.data.text;
        await worker.terminate();
        colorizeText();
    } catch(e) { alert("خطأ في قراءة الصورة"); }
    document.getElementById('ocrStatus').style.display = 'none';
}

// النطق الصوتي
function speakText() {
    const text = document.getElementById('inputText').value;
    if (!text) return alert("اكتب نصاً أولاً");
    window.speechSynthesis.cancel();
    const ut = new SpeechSynthesisUtterance(text);
    ut.lang = 'ar-SA';
    ut.rate = 0.8;
    const btn = document.getElementById('speakBtn');
    ut.onstart = () => btn.classList.add('speaking');
    ut.onend = () => btn.classList.remove('speaking');
    window.speechSynthesis.speak(ut);
}

// المشاركة
function shareWhatsApp() { window.open(`https://wa.me/?text=${encodeURIComponent(document.getElementById('inputText').value)}`); }
function shareTelegram() { window.open(`https://t.me/share/url?url=${encodeURIComponent(document.getElementById('inputText').value)}`); }
function shareGeneric() { if (navigator.share) { navigator.share({ text: document.getElementById('inputText').value }); } else { alert("المشاركة غير مدعومة في متصفحك"); } }

// صفحة مستقلة
function openInNewWindow() {
    const content = document.getElementById('result').innerHTML;
    const fFamily = document.getElementById('fontFamily').value;
    const win = window.open('', '_blank');
    win.document.write(`
        <html dir="rtl"><head><title>عرض النص</title>
        <style>body{font-family:${fFamily}; padding:50px; text-align:right; font-size:50px; line-height:2;}</style>
        </head><body onload="window.print()">${content}</body></html>
    `);
}

// الأرشيف
function saveToApp() {
    const txt = document.getElementById('inputText').value;
    if(!txt) return;
    db.push({ text: txt, date: new Date().toLocaleString() });
    localStorage.setItem('distinctive_db', JSON.stringify(db));
    renderArchive();
    alert("تم الحفظ بنجاح");
}

function renderArchive() {
    const list = document.getElementById('archiveList');
    if(!list) return;
    list.innerHTML = db.map((item, idx) => `
        <div class="archive-item">
            <span>${item.text.substring(0,30)}...</span>
            <div>
                <button onclick="loadText(${idx})" style="background:#5a67d8; color:white; border:none; padding:5px 10px; border-radius:5px; cursor:pointer;">فتح</button>
                <button onclick="deleteItem(${idx})" style="background:red; color:white; border:none; padding:5px 10px; border-radius:5px; cursor:pointer;">حذف</button>
            </div>
        </div>
    `).reverse().join('');
}

function loadText(idx) { document.getElementById('inputText').value = db[idx].text; colorizeText(); }
function deleteItem(idx) { if(confirm("حذف؟")) { db.splice(idx, 1); localStorage.setItem('distinctive_db', JSON.stringify(db)); renderArchive(); } }

window.onload = renderArchive;