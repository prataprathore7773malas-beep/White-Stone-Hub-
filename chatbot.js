/*==================================================
        HARSH STONE HUB - CHATBOT
  Knowledge base lives in BOT_CONFIG below.
  Edit answers there to "train" the bot.
==================================================*/

const BOT_CONFIG = {

    business: {
        name: "Harsh Stone Hub",
        phone: "+91 9928290455",
        whatsapp: "919928290455",
        email: "info@harshstonehub.com",
        location: "Kishangarh, Rajasthan",
        hours: "Monday to Saturday, 9:00 AM - 7:00 PM"
    },

    /* ---------- ANSWERS ----------
       Each rule: keywords = words/phrases to match (lowercase),
       reply = what the bot says back.
       Add your own rules at the top of this list.
    ------------------------------------- */
    rules: [
        {
            keywords: ["price", "rate", "cost", "how much", "kitna", "kitne", "per sq"],
            reply: "Prices depend on the stone, thickness and quantity. Tell me which stone you are interested in and the approximate square feet, and our team will share a quote on WhatsApp."
        },
        {
            keywords: ["makrana"],
            reply: "Makrana White Marble - premium natural white marble with timeless elegance. A classic choice for flooring and temples. Ask for the current rate per sq.ft."
        },
        {
            keywords: ["italian"],
            reply: "Italian White Marble - imported luxury marble with premium finishing, great for living rooms and staircases."
        },
        {
            keywords: ["carrara"],
            reply: "White Carrara Marble - classic Italian marble for elegant interiors, loved for its soft grey veining."
        },
        {
            keywords: ["onyx"],
            reply: "We stock Pink Onyx and Yellow Onyx - translucent natural stones ideal for backlit walls, tabletops and designer features."
        },
        {
            keywords: ["black galaxy", "galaxy"],
            reply: "Black Galaxy Granite - elegant black granite with golden speckles. Very popular for kitchen countertops."
        },
        {
            keywords: ["granite"],
            reply: "Our granite range includes Black Galaxy, Kashmir White, Viscon White, Rajasthan Black, Gold Granite, Tan Brown and Imperial Red. Best for countertops, stairs and flooring."
        },
        {
            keywords: ["marble"],
            reply: "We deal in Makrana White, Italian White, White Carrara, plus imported and Indian marble varieties. Which one are you looking for?"
        },
        {
            keywords: ["quartz"],
            reply: "Yes, we supply quartz slabs as well. Share your requirement and we will send options."
        },
        {
            keywords: ["sample", "visit", "showroom", "shop", "address", "location", "where are you"],
            reply: "Our showroom is in Kishangarh, Rajasthan - India's marble hub. You are welcome to visit Monday to Saturday, 9 AM to 7 PM. Call +91 9928290455 before coming and we will keep samples ready."
        },
        {
            keywords: ["delivery", "shipping", "transport", "courier", "outside", "pan india"],
            reply: "We deliver pan-India through trusted transporters. Freight depends on weight and destination - share your city and we will estimate it."
        },
        {
            keywords: ["order", "how to buy", "purchase", "book"],
            reply: "Simple: pick your stone, confirm quantity and finish, we share a quote, and once confirmed we dispatch. Start by sharing your requirement here or on WhatsApp."
        },
        {
            keywords: ["bulk", "project", "builder", "architect", "dealer", "wholesale"],
            reply: "We work with builders, architects and dealers on bulk and project orders with special pricing. Share your project size and timeline."
        },
        {
            keywords: ["timing", "open", "hours", "closed", "sunday"],
            reply: "We are open Monday to Saturday, 9:00 AM - 7:00 PM. Sundays by appointment only."
        },
        {
            keywords: ["contact", "phone", "number", "call", "whatsapp", "email", "mail"],
            reply: "You can reach us at +91 9928290455 (call/WhatsApp) or info@harshstonehub.com."
        },
        {
            keywords: ["hi", "hello", "hey", "namaste", "hii"],
            reply: "Hello! Welcome to Harsh Stone Hub 🪨 How can I help - marble, granite, onyx or a price quote?"
        },
        {
            keywords: ["thanks", "thank you", "ok", "okay", "great"],
            reply: "Happy to help! If you want a quote, just drop your name and phone number here or tap the WhatsApp button."
        }
    ],

    fallback: "I have noted that. For exact details our team will reply - you can also reach us directly at +91 9928290455. Would you like to share your name and phone number?",

    greeting: "Hi 👋 Welcome to Harsh Stone Hub. Ask me about marble, granite, onyx, prices, delivery or visiting our Kishangarh showroom.",

    quickReplies: ["Price list", "Marble varieties", "Granite varieties", "Delivery", "Showroom location"]
};

(function () {

    const cfg = BOT_CONFIG;
    const biz = cfg.business;

    /* ---------- BUILD UI ---------- */
    const launcher = document.createElement("button");
    launcher.className = "hsh-chat-launcher";
    launcher.setAttribute("aria-label", "Open chat");
    launcher.innerHTML = '<i class="fas fa-comments"></i><span class="hsh-badge"></span>';

    const panel = document.createElement("div");
    panel.className = "hsh-chat";
    panel.innerHTML = `
        <div class="hsh-chat-head">
            <div class="hsh-avatar"><i class="fas fa-gem"></i></div>
            <div>
                <h4>${biz.name}</h4>
                <span>Usually replies instantly</span>
            </div>
            <button class="hsh-chat-close" aria-label="Close chat"><i class="fas fa-xmark"></i></button>
        </div>
        <div class="hsh-chat-body" id="hshBody"></div>
        <div class="hsh-quick" id="hshQuick"></div>
        <div class="hsh-chat-input">
            <input type="text" id="hshInput" placeholder="Type your enquiry..." autocomplete="off">
            <button id="hshSend" aria-label="Send"><i class="fas fa-paper-plane"></i></button>
        </div>
        <div class="hsh-chat-foot">Ask about stone, prices & delivery</div>
    `;

    document.body.appendChild(launcher);
    document.body.appendChild(panel);

    const body = panel.querySelector("#hshBody");
    const input = panel.querySelector("#hshInput");
    const sendBtn = panel.querySelector("#hshSend");
    const quick = panel.querySelector("#hshQuick");

    /* ---------- STATE (remembered between visits) ---------- */
    const STORE_KEY = "hsh_chat_history_v1";
    let history = [];
    try { history = JSON.parse(localStorage.getItem(STORE_KEY)) || []; } catch (e) { history = []; }

    function saveHistory() {
        try { localStorage.setItem(STORE_KEY, JSON.stringify(history.slice(-60))); } catch (e) {}
    }

    function addMessage(text, who) {
        const el = document.createElement("div");
        el.className = "hsh-msg " + (who === "user" ? "hsh-msg-user" : "hsh-msg-bot");
        el.textContent = text;
        body.appendChild(el);
        body.scrollTop = body.scrollHeight;
        history.push({ text: text, who: who, at: Date.now() });
        saveHistory();
    }

    function renderHistory() {
        body.innerHTML = "";
        if (!history.length) {
            addMessage(cfg.greeting, "bot");
        } else {
            history.forEach(function (m) {
                const el = document.createElement("div");
                el.className = "hsh-msg " + (m.who === "user" ? "hsh-msg-user" : "hsh-msg-bot");
                el.textContent = m.text;
                body.appendChild(el);
            });
            body.scrollTop = body.scrollHeight;
        }
    }

    /* ---------- BRAIN ---------- */
    function replyFor(text) {
        const q = text.toLowerCase().trim();

        // name / phone capture -> WhatsApp handoff
        const phoneMatch = q.match(/(\d[\d\s-]{8,})/);
        if (phoneMatch) {
            return "Got it, thank you 🙏 Our team will reach out to you on " + phoneMatch[0].trim() +
                   ". For a faster response tap the WhatsApp button at the bottom right.";
        }

        let best = null, bestScore = 0;
        cfg.rules.forEach(function (rule) {
            let score = 0;
            rule.keywords.forEach(function (k) {
                if (q.indexOf(k) !== -1) score += k.length;
            });
            if (score > bestScore) { bestScore = score; best = rule; }
        });

        if (best) return best.reply;
        return cfg.fallback;
    }

    function handleSend() {
        const text = input.value.trim();
        if (!text) return;
        addMessage(text, "user");
        input.value = "";
        setTimeout(function () {
            addMessage(replyFor(text), "bot");
        }, 420);
    }

    /* ---------- EVENTS ---------- */
    launcher.addEventListener("click", function () {
        panel.classList.add("hsh-open");
        launcher.style.display = "none";
        const badge = launcher.querySelector(".hsh-badge");
        if (badge) badge.remove();
        input.focus();
    });

    panel.querySelector(".hsh-chat-close").addEventListener("click", function () {
        panel.classList.remove("hsh-open");
        launcher.style.display = "flex";
    });

    sendBtn.addEventListener("click", handleSend);
    input.addEventListener("keydown", function (e) {
        if (e.key === "Enter") handleSend();
    });

    cfg.quickReplies.forEach(function (label) {
        const b = document.createElement("button");
        b.type = "button";
        b.textContent = label;
        b.addEventListener("click", function () {
            input.value = label;
            handleSend();
        });
        quick.appendChild(b);
    });

    renderHistory();
})();
