// Kliyan Supabase la chaje sèlman lè moun nan kòmanse ekri (pa nan premye chajman paj la)
let supabasePromise = null;
const getSupabase = () => {
    if (!supabasePromise) {
        supabasePromise = import('./supabase-client.js?v=20261205')
            .then(m => m.supabase)
            .catch(err => {
                supabasePromise = null;
                throw err;
            });
    }
    return supabasePromise;
};

const SEND_TIMEOUT_MS = 15000;
// Ti timb ki resevwa so lapòs la nan banè siksè a (ranplase emoji 💌 a)
const MINI_STAMP_SVG = `<svg class="mini-stamp" viewBox="0 0 34 40" aria-hidden="true">
  <rect x="1" y="1" width="32" height="38" rx="2" fill="#ffffff" stroke="#f43f5e" stroke-width="1.6" stroke-dasharray="3 2"/>
  <rect x="5" y="5" width="24" height="30" fill="#fff1f2" stroke="rgba(244,63,94,0.3)" stroke-width="0.8"/>
  <path d="M17 26.5l-1.1-1C11.9 21.9 9.5 19.7 9.5 17c0-2.2 1.7-3.9 3.9-3.9 1.3 0 2.5.6 3.6 1.5 1.1-.9 2.3-1.5 3.6-1.5 2.2 0 3.9 1.7 3.9 3.9 0 2.7-2.4 4.9-6.4 8.5L17 26.5z" fill="#f43f5e"/>
  <g class="postmark" fill="none" stroke="#be123c" stroke-width="1.3" stroke-linecap="round">
    <path d="M12 9 Q19 4 26 9 T40 9"/>
    <path d="M12 14 Q19 9 26 14 T40 14"/>
    <path d="M12 19 Q19 14 26 19 T40 19"/>
  </g>
</svg>`;
const SUCCESS_HTML = `${MINI_STAMP_SVG}<span><b>Biyè a ale !</b> Dedikas ou a byen glise nan bwat sekrè a ak anpil lanmou.</span>`;

document.addEventListener('DOMContentLoaded', () => {
    // Eleman nan fòmilè a
    const messageEl = document.getElementById('message');
    const messageErrorEl = document.getElementById('messageError');
    const nameEl = document.getElementById('name');
    const recipientEl = document.getElementById('recipient');
    const shareBtn = document.getElementById('shareBtn');
    const loader = document.getElementById('loader');
    const btnText = document.getElementById('btnText');
    const successMsg = document.getElementById('successMsg');
    const sendError = document.getElementById('sendError');
    const sendErrorTitle = document.getElementById('sendErrorTitle');
    const sendErrorText = document.getElementById('sendErrorText');
    const sendRetryBtn = document.getElementById('sendRetryBtn');
    const charCounter = document.getElementById('charCounter');
    const anonymityRadios = document.querySelectorAll('input[name="anonymity"]');
    const nameInputWrapper = document.getElementById('nameInputWrapper');

    const defaultBtnLabel = btnText ? btnText.textContent : 'Voye Biyè a';
    let isSending = false;
    let successTimer = null;

    // Jwenn opsyon anonima a
    const getAnonymityMode = () => {
        const checked = document.querySelector('input[name="anonymity"]:checked');
        return checked ? checked.value : 'anonymous';
    };

    // Chan non an rete deyò lòd tab la lè li kache
    const setNameFieldVisible = (visible) => {
        if (!nameInputWrapper) return;
        nameInputWrapper.classList.toggle('hidden', !visible);
        nameInputWrapper.toggleAttribute('inert', !visible);
        nameInputWrapper.setAttribute('aria-hidden', String(!visible));
    };
    setNameFieldVisible(getAnonymityMode() === 'identified');

    // Chanje ant anonim ak non revele
    anonymityRadios.forEach(radio => {
        radio.addEventListener('change', () => {
            if (radio.value === 'identified') {
                setNameFieldVisible(true);
                if (nameEl) nameEl.focus();
            } else {
                setNameFieldVisible(false);
                if (nameEl) nameEl.value = '';
            }
        });
    });

    // Erè sou chan mesaj la
    const showMessageError = () => {
        if (!messageEl) return;
        messageEl.setAttribute('aria-invalid', 'true');
        messageEl.setAttribute('aria-describedby', 'messageError charCounter');
        if (messageErrorEl) messageErrorEl.hidden = false;
    };

    const clearMessageError = () => {
        if (!messageEl) return;
        messageEl.removeAttribute('aria-invalid');
        messageEl.setAttribute('aria-describedby', 'charCounter');
        if (messageErrorEl) messageErrorEl.hidden = true;
    };

    // Banè erè voye a
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const wait = (ms) => new Promise(resolve => setTimeout(resolve, ms));
    const successSlot = document.getElementById('successSlot');
    const errorSlot = document.getElementById('errorSlot');
    const scrollBehavior = () => (reducedMotion.matches ? 'auto' : 'smooth');

    const hideSendError = () => {
        if (errorSlot) errorSlot.classList.remove('is-open');
    };

    const showSendError = ({ title, text }) => {
        if (!sendError) {
            alert(`${title} ${text}`);
            return;
        }
        sendErrorTitle.textContent = title;
        sendErrorText.textContent = text;
        if (errorSlot) {
            errorSlot.classList.remove('is-open');
            void errorSlot.offsetWidth;
            errorSlot.classList.add('is-open');
        }
        setTimeout(() => errorSlot && errorSlot.scrollIntoView({ behavior: scrollBehavior(), block: 'nearest' }), 120);
    };

    // Tradui erè teknik yo an mesaj klè pou moun nan
    const describeError = (error) => {
        if (!navigator.onLine) {
            return {
                title: 'Ou pa gen entènèt kounye a.',
                text: 'Biyè ou a toujou sou fèy la. Rekonekte w epi eseye voye l ankò.'
            };
        }
        if (error && error.name === 'TimeoutError') {
            return {
                title: 'Koneksyon an twò lan.',
                text: 'Sèvè a pa reponn a tan. Biyè ou a toujou la, eseye voye l ankò nan yon ti moman.'
            };
        }
        const status = error && Number(error.status);
        const code = error && error.code;
        if (code === '23514' || code === '22001' || status === 400) {
            return {
                title: 'Gen yon bagay ki pa bon nan biyè a.',
                text: 'Verifye mesaj la pa depase 500 lèt, siyati a 35 lèt, epi non moun nan 60 lèt.'
            };
        }
        if (status === 429) {
            return {
                title: 'Twòp biyè an menm tan.',
                text: 'Tann yon minit epi eseye voye l ankò.'
            };
        }
        if (error instanceof TypeError || status === 0) {
            return {
                title: 'Nou pa rive kontakte bwat sekrè a.',
                text: 'Verifye koneksyon entènèt ou. Biyè ou a toujou sou fèy la.'
            };
        }
        return {
            title: 'Biyè a pa rive pati.',
            text: 'Yon erè pase bò kote sèvè a. Biyè ou a toujou sou fèy la, eseye voye l ankò.'
        };
    };

    // Kontè karaktè pou mesaj la
    if (messageEl && charCounter) {
        const updateCharCount = () => {
            const length = messageEl.value.length;
            charCounter.textContent = `${length} / 500 lèt`;
            charCounter.classList.toggle('limit-warning', length >= 480);
            if (messageEl.value.trim()) clearMessageError();
        };

        messageEl.addEventListener('input', updateCharCount);
        updateCharCount();
    }

    const showSuccess = () => {
        if (!successMsg || !successSlot) return;
        clearTimeout(successTimer);
        successSlot.classList.remove('is-open');
        void successSlot.offsetWidth;
        successSlot.classList.add('is-open');
        // Kontni an mete apre plas la louvri pou lektè ekran yo anonse l
        requestAnimationFrame(() => { successMsg.innerHTML = SUCCESS_HTML; });
        setTimeout(() => successSlot.scrollIntoView({ behavior: scrollBehavior(), block: 'nearest' }), 120);
        successTimer = setTimeout(async () => {
            successSlot.classList.remove('is-open');
            await wait(220);
            if (!successSlot.classList.contains('is-open')) successMsg.textContent = '';
        }, 6000);
    };

    // Lank la monte epi disparèt anvan fèy la netwaye (moman « Biyè a ale » kontinye nan banè a)
    const recipientWrap = recipientEl ? recipientEl.closest('.recipient-line-wrap') : null;

    const playPostedMoment = async () => {
        const liftTargets = [messageEl, recipientWrap].filter(Boolean);
        liftTargets.forEach(el => el.classList.add('is-posting'));
        await wait(reducedMotion.matches ? 200 : 320);
        liftTargets.forEach(el => el.classList.remove('is-posting'));
    };

    const resetForm = () => {
        messageEl.value = '';
        if (recipientEl) recipientEl.value = '';
        if (nameEl) nameEl.value = '';
        messageEl.dispatchEvent(new Event('input'));

        const anonRadio = document.querySelector('input[name="anonymity"][value="anonymous"]');
        if (anonRadio) {
            anonRadio.checked = true;
            setNameFieldVisible(false);
        }
    };

    // Voye dedikas la nan Supabase (san kont itilizatè, 100% anonim)
    const sendToSupabase = async (text) => {
        const isAnon = getAnonymityMode() === 'anonymous';
        const senderName = (!isAnon && nameEl && nameEl.value.trim())
            ? nameEl.value.trim().slice(0, 35)
            : 'Anonim';
        const recipientName = (recipientEl && recipientEl.value.trim())
            ? recipientEl.value.trim().slice(0, 60)
            : 'Yon moun espesyal';

        // Anile demand lan si sèvè a pa reponn a tan, pou evite yon doub biyè
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), SEND_TIMEOUT_MS);
        let error;
        try {
            const supabase = await getSupabase();
            ({ error } = await supabase
                .from('messages')
                .insert({
                    text,
                    name: senderName,
                    recipient: recipientName,
                    is_anonymous: isAnon
                })
                .abortSignal(controller.signal));
        } finally {
            clearTimeout(timer);
        }

        if (controller.signal.aborted) {
            const timeoutError = new Error('Request timed out');
            timeoutError.name = 'TimeoutError';
            throw timeoutError;
        }
        if (error) throw error;
    };

    const setSending = (sending) => {
        isSending = sending;
        if (!shareBtn) return;
        shareBtn.disabled = sending;
        shareBtn.setAttribute('aria-busy', String(sending));
        if (loader) loader.style.display = sending ? 'inline-block' : 'none';
        if (btnText) btnText.textContent = sending ? 'N ap voye l vit vit...' : defaultBtnLabel;
    };

    const handleSend = async () => {
        if (isSending) return;
        const text = messageEl ? messageEl.value.trim() : '';

        if (!text) {
            showMessageError();
            if (messageEl) {
                messageEl.focus();
                messageEl.classList.add('shake-field');
                setTimeout(() => messageEl.classList.remove('shake-field'), 500);
            }
            return;
        }

        hideSendError();
        setSending(true);

        try {
            await sendToSupabase(text);
            // Fèy la pliye nan yon anvlòp sele (GSAP) ; fòmilè a vide pandan fèy la kache
            const motion = window.sheetMotion;
            if (motion && motion.canAnimate()) {
                await motion.playSend({ onHidden: resetForm });
            } else {
                await playPostedMoment();
                resetForm();
            }
            showSuccess();
        } catch (error) {
            console.error('Erè pandan ekriti nan Supabase :', error);
            if (window.sheetMotion) window.sheetMotion.playError();
            showSendError(describeError(error));
        } finally {
            setSending(false);
        }
    };

    // Prechaje kliyan an dès premye entèraksyon ak fòmilè a
    const form = document.getElementById('dedicationForm');
    if (form) {
        const warmUp = () => { getSupabase().catch(() => {}); };
        form.addEventListener('focusin', warmUp, { once: true });
        form.addEventListener('pointerdown', warmUp, { once: true });
    }

    if (shareBtn) {
        shareBtn.addEventListener('click', (e) => {
            e.preventDefault();
            handleSend();
        });
    }

    if (sendRetryBtn) {
        sendRetryBtn.addEventListener('click', () => {
            hideSendError();
            handleSend();
        });
    }
});
