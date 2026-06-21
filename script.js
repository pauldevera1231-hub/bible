document.addEventListener("DOMContentLoaded", () => {
    const searchInput = document.getElementById('searchInput');
    const searchBtn = document.getElementById('searchBtn');
    const bibleContent = document.getElementById('bibleContent');
    const loading = document.getElementById('loading');
    const zoomInBtn = document.getElementById('zoomIn');
    const zoomOutBtn = document.getElementById('zoomOut');
    const fullScreenBtn = document.getElementById('fullScreenBtn');
    const bookmarksList = document.getElementById('bookmarksList');

    // Theme Customizer Elements
    const themeModal = document.getElementById('themeModal');
    const openThemeModalBtn = document.getElementById('openThemeModal');
    const closeModalSpan = document.querySelector('.close-modal');
    const bgColorPicker = document.getElementById('bgColorPicker');
    const textColorPicker = document.getElementById('textColorPicker');
    const accentColorPicker = document.getElementById('accentColorPicker');
    const fontStyleSelect = document.getElementById('fontStyleSelect');
    const resetThemeBtn = document.getElementById('resetThemeBtn');

    let currentFontSize = 19; 
    let currentDisplayRef = "";
    let savedBookmarks = JSON.parse(localStorage.getItem('bibleBookmarks')) || [];

    // --- LIVE USER CUSTOMIZATION LOGIC ---
    const applyCustomTheme = (themeObj) => {
        document.documentElement.style.setProperty('--page-bg', themeObj.bg);
        document.documentElement.style.setProperty('--text-color', themeObj.text);
        document.documentElement.style.setProperty('--accent-color', themeObj.accent);
        document.documentElement.style.setProperty('--font-style', themeObj.font);
        
        // I-set ang value ng inputs sa modal para tugma
        bgColorPicker.value = themeObj.bg;
        textColorPicker.value = themeObj.text;
        accentColorPicker.value = themeObj.accent;
        fontStyleSelect.value = themeObj.font;
    };

    // Load active settings mula sa localStorage o gamitin ang default config
    let currentTheme = JSON.parse(localStorage.getItem('customBibleTheme')) || {
        bg: '#fbf6ef',
        text: '#2c251e',
        accent: '#8c2f1e',
        font: "'Georgia', serif"
    };
    applyCustomTheme(currentTheme);

    // I-save ang pagbabago tuwing may gagalawin sa color/font pickers
    const saveThemeSettings = () => {
        currentTheme = {
            bg: bgColorPicker.value,
            text: textColorPicker.value,
            accent: accentColorPicker.value,
            font: fontStyleSelect.value
        };
        localStorage.setItem('customBibleTheme', JSON.stringify(currentTheme));
        applyCustomTheme(currentTheme);
    };

    bgColorPicker.addEventListener('input', saveThemeSettings);
    textColorPicker.addEventListener('input', saveThemeSettings);
    accentColorPicker.addEventListener('input', saveThemeSettings);
    fontStyleSelect.addEventListener('change', saveThemeSettings);

    resetThemeBtn.addEventListener('click', () => {
        const defaultTheme = { bg: '#fbf6ef', text: '#2c251e', accent: '#8c2f1e', font: "'Georgia', serif" };
        localStorage.setItem('customBibleTheme', JSON.stringify(defaultTheme));
        applyCustomTheme(defaultTheme);
    });

    // Modal Triggers
    openThemeModalBtn.addEventListener('click', () => themeModal.style.display = 'block');
    closeModalSpan.addEventListener('click', () => themeModal.style.display = 'none');
    window.addEventListener('click', (e) => { if (e.target === themeModal) themeModal.style.display = 'none'; });

    // --- BIBLE DICTIONARIES & API LOGIC ---
    const translateToEnglish = (query) => {
        const bookMap = {
            'juan': 'John', 'genesis': 'Genesis', 'exodo': 'Exodus', 'levitico': 'Leviticus',
            'mga bilang': 'Numbers', 'deuteronomio': 'Deuteronomy', 'josue': 'Joshua',
            'mga hukom': 'Judges', 'rut': 'Ruth', 'samuel': 'Samuel', 'mga hari': 'Kings',
            'mga kasaysayan': 'Chronicles', 'ezra': 'Ezra', 'nehemias': 'Nehemiah',
            'ester': 'Esther', 'job': 'Job', 'mga awit': 'Psalms', 'mga kawikaan': 'Proverbs',
            'mga mangangaral': 'Ecclesiastes', 'awit ng mga awit': 'Song of Solomon',
            'isaias': 'Isaiah', 'jeremias': 'Jeremiah', 'mga panaghoy': 'Lamentations',
            'ezequiel': 'Ezekiel', 'daniel': 'Daniel', 'oseas': 'Hosea', 'joel': 'Joel',
            'amos': 'Amos', 'abdias': 'Obadiah', 'jonas': 'Jonah', 'micas': 'Micah',
            'nahum': 'Nahum', 'habacuc': 'Habakkuk', 'sofonias': 'Zephaniah', 'hagai': 'Haggai',
            'zacarias': 'Zechariah', 'malakias': 'Malachi', 'mateo': 'Matthew', 'marcos': 'Mark',
            'lucas': 'Luke', 'mga gawa': 'Acts', 'mga taga-roma': 'Romans', 'corinto': 'Corinthians',
            'galacia': 'Galatians', 'efeso': 'Ephesians', 'filipos': 'Philippians', 'colosas': 'Colossians',
            'tesalonica': 'Thessalonians', 'timoteo': 'Timothy', 'tito': 'Titus', 'filemon': 'Philemon',
            'mga hebreo': 'Hebrews', 'santiago': 'James', 'pedro': 'Peter', 'judas': 'Jude',
            'pahayag': 'Revelation'
        };
        let cleanQuery = query.toLowerCase().trim();
        for (const [tagalog, english] of Object.entries(bookMap)) {
            if (cleanQuery.startsWith(tagalog)) {
                return cleanQuery.replace(tagalog, english);
            }
        }
        return query; 
    };

    const translateToTagalogDisplay = (reference) => {
        const reverseMap = {
            'John': 'Juan', 'Genesis': 'Genesis', 'Exodus': 'Exodo', 'Leviticus': 'Levitico',
            'Numbers': 'Mga Bilang', 'Deuteronomy': 'Deuteronomio', 'Joshua': 'Josue',
            'Judges': 'Mga Hukom', 'Ruth': 'Rut', 'Samuel': 'Samuel', 'Kings': 'Mga Hari',
            'Chronicles': 'Mga Kasaysayan', 'Ezra': 'Ezra', 'Nehemiah': 'Nehemias',
            'Esther': 'Ester', 'Job': 'Job', 'Psalms': 'Mga Awit', 'Proverbs': 'Mga Kawikaan',
            'Ecclesiastes': 'Mga Mangangaral', 'Song of Solomon': 'Awit ng mga Awit',
            'Isaiah': 'Isaias', 'Jeremiah': 'Jeremias', 'Lamentations': 'Mga Panaghoy',
            'Ezekiel': 'Ezequiel', 'Daniel': 'Daniel', 'Hosea': 'Oseas', 'Joel': 'Joel',
            'Amos': 'Amos', 'Obadiah': 'Abdias', 'Jonah': 'Jonas', 'Micah': 'Micas',
            'Nahum': 'Nahum', 'Habakkuk': 'Habacuc', 'Zephaniah': 'Sofonias', 'Haggai': 'Hagai',
            'Zechariah': 'Zacarias', 'Malachi': 'Malakias', 'Matthew': 'Mateo', 'Mark': 'Marcos',
            'Luke': 'Lucas', 'Acts': 'Mga Gawa', 'Romans': 'Mga Taga-Roma', 'Corinthians': 'Corinto',
            'Galatians': 'Galacia', 'Ephesians': 'Efeso', 'Philippians': 'Filipos', 'Colossians': 'Colosas',
            'Thessalonians': 'Tesalonica', 'Timothy': 'Timoteo', 'Titus': 'Tito', 'Philemon': 'Filemon',
            'Hebrews': 'Mga Hebreo', 'James': 'Santiago', 'Peter': 'Pedro', 'Jude': 'Judas',
            'Revelation': 'Pahayag'
        };
        let modifiedRef = reference;
        for (const [english, tagalog] of Object.entries(reverseMap)) {
            if (modifiedRef.startsWith(english)) {
                return modifiedRef.replace(english, tagalog);
            }
        }
        return reference;
    };

    const updateBookmarksUI = () => {
        if (savedBookmarks.length === 0) {
            bookmarksList.innerHTML = '<li class="empty-msg">Walang nakalagay na palatandaan. I-click ang bersikulo para markahan.</li>';
            return;
        }
        bookmarksList.innerHTML = '';
        savedBookmarks.forEach((b, index) => {
            const li = document.createElement('li');
            li.className = 'bookmark-item';
            li.innerHTML = `<span>📌 <b>${b.ref}</b></span> <button class="remove-bookmark" data-index="${index}">✖</button>`;
            
            li.addEventListener('click', (e) => {
                if(!e.target.classList.contains('remove-bookmark')) {
                    searchInput.value = b.ref;
                    searchBible();
                }
            });
            bookmarksList.appendChild(li);
        });

        document.querySelectorAll('.remove-bookmark').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const idx = btn.getAttribute('data-index');
                savedBookmarks.splice(idx, 1);
                localStorage.setItem('bibleBookmarks', JSON.stringify(savedBookmarks));
                updateBookmarksUI();
            });
        });
    };

    const searchBible = async () => {
        const originalQuery = searchInput.value.trim();
        if (!originalQuery) return;

        loading.style.display = 'block';
        bibleContent.innerHTML = '';

        const apiQuery = translateToEnglish(originalQuery);

        try {
            const response = await fetch(`https://bible-api.com/${apiQuery}?version=mbb_tag`);
            const data = await response.json();
            loading.style.display = 'none';

            if (data.error || !data.verses || data.verses.length === 0) {
                bibleContent.innerHTML = `<p style="color:red; font-family: sans-serif; text-align:center;">Hindi nahanap. Pakisuri ang spelling.</p>`;
                return;
            }

            currentDisplayRef = translateToTagalogDisplay(data.reference);

            let versesHTML = "";
            data.verses.forEach((v) => {
                let cleanText = v.text.replace(/\n/g, ' ').trim();
                versesHTML += `<span class="clickable-verse" title="I-click para i-bookmark"><sup>${v.verse}</sup>${cleanText}</span> `;
            });

            bibleContent.innerHTML = `
                <div class="book-highlight">
                    <div class="book-reference">${currentDisplayRef}</div>
                    <div>${versesHTML}</div>
                </div>
            `;

            // Bookmark Event Trigger
            document.querySelectorAll('.clickable-verse').forEach(verseEl => {
                verseEl.addEventListener('click', () => {
                    const bookmarkRef = currentDisplayRef; 
                    if(!savedBookmarks.some(b => b.ref === bookmarkRef)) {
                        savedBookmarks.push({ ref: bookmarkRef });
                        localStorage.setItem('bibleBookmarks', JSON.stringify(savedBookmarks));
                        updateBookmarksUI();
                        alert(`Na-save ang ${bookmarkRef} sa iyong mga palatandaan!`);
                    } else {
                        alert('Nakalista na ito sa iyong mga palatandaan.');
                    }
                });
            });

        } catch (error) {
            loading.style.display = 'none';
            bibleContent.innerHTML = `<p style="color:red; font-family: sans-serif; text-align:center;">Error sa koneksyon.</p>`;
        }
    };

    // --- FONT ZOOM CONTROLS ---
    zoomInBtn.addEventListener('click', () => {
        if (currentFontSize < 36) { currentFontSize += 1; bibleContent.style.fontSize = `${currentFontSize}px`; }
    });
    zoomOutBtn.addEventListener('click', () => {
        if (currentFontSize > 15) { currentFontSize -= 1; bibleContent.style.fontSize = `${currentFontSize}px`; }
    });

    // --- FULLSCREEN CONTROLS ---
    fullScreenBtn.addEventListener('click', () => {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen();
            fullScreenBtn.textContent = "Exit 🔲";
        } else {
            document.exitFullscreen();
            fullScreenBtn.textContent = "🔲";
        }
    });

    searchBtn.addEventListener('click', searchBible);
    searchInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') searchBible(); });

    updateBookmarksUI();
});