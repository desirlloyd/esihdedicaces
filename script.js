import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.13.1/firebase-app.js';
import { getDatabase, ref, push } from 'https://www.gstatic.com/firebasejs/10.13.1/firebase-database.js';
import { getAuth, signInWithPopup, GoogleAuthProvider, onAuthStateChanged } from 'https://www.gstatic.com/firebasejs/10.13.1/firebase-auth.js';

// Konfigirasyon Firebase
const firebaseConfig = {
    apiKey: "AIzaSyAJbmjvW5cHR_lMu4RKHPnl9IRYKI3oPtI",
    authDomain: "dedicaces-anonymes-esih.firebaseapp.com",
    projectId: "dedicaces-anonymes-esih",
    storageBucket: "dedicaces-anonymes-esih.firebasestorage.app",
    messagingSenderId: "715611579183",
    appId: "1:715611579183:web:126cc0b8d50f95dbe0b7da",
    measurementId: "G-5Z0H4K9PR1"
};

// Inisyalizasyon sèvis yo
const app = initializeApp(firebaseConfig);
const db = getDatabase(app);
const auth = getAuth(app);
const provider = new GoogleAuthProvider();

// Fòse chwa kont Google pou evite erè sesyon
provider.setCustomParameters({ prompt: 'select_account' });

let currentUser = null;

document.addEventListener('DOMContentLoaded', () => {
    // Eleman nan fòmilè a
    const messageEl = document.getElementById('message');
    const nameEl = document.getElementById('name');
    const recipientEl = document.getElementById('recipient');
    const shareBtn = document.getElementById('shareBtn');
    const loader = document.getElementById('loader');
    const btnText = document.getElementById('btnText');
    const successMsg = document.getElementById('successMsg');
    const charCounter = document.getElementById('charCounter');
    const anonymityRadios = document.querySelectorAll('input[name="anonymity"]');
    const nameInputWrapper = document.getElementById('nameInputWrapper');

    const defaultBtnLabel = btnText ? btnText.textContent : 'Voye Biyè a 💌';

    // Jwenn kategori ki chwazi a
    const getSelectedCategory = () => {
        const checked = document.querySelector('input[name="category"]:checked');
        return checked ? checked.value : 'Kout Foud';
    };

    // Jwenn opsyon anonima a
    const getAnonymityMode = () => {
        const checked = document.querySelector('input[name="anonymity"]:checked');
        return checked ? checked.value : 'anonymous';
    };

    // Chanje ant anonim ak non revele
    if (anonymityRadios.length > 0 && nameInputWrapper) {
        anonymityRadios.forEach(radio => {
            radio.addEventListener('change', () => {
                if (radio.value === 'identified') {
                    nameInputWrapper.classList.remove('hidden');
                    if (nameEl) nameEl.focus();
                } else {
                    nameInputWrapper.classList.add('hidden');
                    if (nameEl) nameEl.value = '';
                }
            });
        });
    }

    // Kontè karaktè pou mesaj la
    if (messageEl && charCounter) {
        const updateCharCount = () => {
            const length = messageEl.value.length;
            charCounter.textContent = `${length} / 500 lèt`;
            if (length >= 480) {
                charCounter.classList.add('limit-warning');
            } else {
                charCounter.classList.remove('limit-warning');
            }
        };

        messageEl.addEventListener('input', updateCharCount);
        updateCharCount();
    }

    // Ti ide rapid (ti post-it yo)
    const promptChips = document.querySelectorAll('.prompt-snippet-btn');
    promptChips.forEach(chip => {
        chip.addEventListener('click', () => {
            const insertText = chip.getAttribute('data-insert');
            if (messageEl && insertText) {
                if (!messageEl.value.trim()) {
                    messageEl.value = insertText;
                } else {
                    messageEl.value = messageEl.value.trim() + ' ' + insertText;
                }
                messageEl.dispatchEvent(new Event('input'));
                messageEl.focus();
            }
        });
    });

    // Swiv si itilizatè a konekte ak Google
    onAuthStateChanged(auth, (user) => {
        currentUser = user;
    });

    // Voye done yo nan Firebase Realtime Database
    const sendToFirebase = async (user, text) => {
        const isAnon = getAnonymityMode() === 'anonymous';
        const senderName = (!isAnon && nameEl && nameEl.value.trim()) 
            ? nameEl.value.trim() 
            : 'Anonim';
        const recipientName = (recipientEl && recipientEl.value.trim()) 
            ? recipientEl.value.trim() 
            : 'Yon moun espesyal';
        const category = getSelectedCategory();

        try {
            await push(ref(db, 'messages'), {  
                text: text,
                name: senderName,
                recipient: recipientName,
                category: category,
                isAnonymous: isAnon,
                timestamp: Date.now(),
                realName: user.displayName || 'Etidyan ESIH',
                realEmail: user.email || 'pa presize'
            });

            // Afiche bèl mesaj siksè
            if (successMsg) {
                successMsg.classList.add('visible');
                successMsg.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                setTimeout(() => { 
                    successMsg.classList.remove('visible'); 
                }, 6000);
            }
            
            // Netwaye fòmilè a
            messageEl.value = '';
            if (recipientEl) recipientEl.value = '';
            if (nameEl) nameEl.value = '';
            messageEl.dispatchEvent(new Event('input'));

            // Remete opsyon anonim pa defo
            const anonRadio = document.querySelector('input[name="anonymity"][value="anonymous"]');
            if (anonRadio) {
                anonRadio.checked = true;
                if (nameInputWrapper) nameInputWrapper.classList.add('hidden');
            }

        } catch (error) {
            console.error("Erè pandan ekriti nan Firebase :", error);
            throw error; 
        }
    };

    // Lè itilizatè a klike sou bouton voye a
    if (shareBtn) {
        shareBtn.addEventListener('click', async (e) => {
            e.preventDefault();
            const text = messageEl ? messageEl.value.trim() : '';
            
            if (!text) {
                if (messageEl) {
                    messageEl.focus();
                    messageEl.classList.add('shake-field');
                    setTimeout(() => messageEl.classList.remove('shake-field'), 500);
                }
                return;
            }

            // Eta chajman
            shareBtn.disabled = true;
            if (loader) loader.style.display = 'inline-block';
            if (btnText) btnText.textContent = 'N ap voye l vit vit... 📮';

            try {
                let user = currentUser;

                // Si itilizatè a poko konekte, louvri ti fenèt Google la
                if (!user) {
                    const result = await signInWithPopup(auth, provider);
                    user = result.user;
                }

                // Voye lèt la
                await sendToFirebase(user, text);

            } catch (error) {
                console.error("Detay erè a :", error.code, error.message);
                
                if (error.code === 'auth/unauthorized-domain') {
                    alert("Erè : Domèn sa a pa otorize nan Firebase Auth.");
                } else if (error.code === 'auth/popup-closed-by-user') {
                    console.log("Koneksyon Google la anile pa etidyan an.");
                } else {
                    alert("Gen yon ti pwoblèm ki pase pandan n ap voye lèt la. Tanpri verifye koneksyon entènèt ou.");
                }
            } finally {
                shareBtn.disabled = false;
                if (loader) loader.style.display = 'none';
                if (btnText) btnText.textContent = defaultBtnLabel; 
            }
        });
    }
});
