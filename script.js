import { supabase } from './supabase-client.js';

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

    // Voye dedikas la nan Supabase (san kont itilizatè, 100% anonim)
    const sendToSupabase = async (text) => {
        const isAnon = getAnonymityMode() === 'anonymous';
        const senderName = (!isAnon && nameEl && nameEl.value.trim())
            ? nameEl.value.trim()
            : 'Anonim';
        const recipientName = (recipientEl && recipientEl.value.trim())
            ? recipientEl.value.trim()
            : 'Yon moun espesyal';
        const category = getSelectedCategory();

        const { error } = await supabase
            .from('messages')
            .insert({
                text,
                name: senderName,
                recipient: recipientName,
                category,
                is_anonymous: isAnon
            });

        if (error) {
            console.error('Erè pandan ekriti nan Supabase :', error);
            throw error;
        }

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
                await sendToSupabase(text);
            } catch (error) {
                console.error('Detay erè a :', error.code || '', error.message || error);
                alert("Gen yon ti pwoblèm ki pase pandan n ap voye lèt la. Tanpri verifye koneksyon entènèt ou.");
            } finally {
                shareBtn.disabled = false;
                if (loader) loader.style.display = 'none';
                if (btnText) btnText.textContent = defaultBtnLabel;
            }
        });
    }
});
