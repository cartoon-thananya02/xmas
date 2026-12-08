/**
 * Christmas Pixel World — Main Interactive Application
 * ---------------------------------------------------------------------------
 * Multi-step mobile-first Christmas adventure:
 *   Step 1: Welcome & Visitor Name
 *   Step 2: Christmas Object Collection (10 pixel-art objects + wishes)
 *   Step 3: Square 1:1 Drawing Canvas + PNG Export + Google Drive Upload
 *   Step 4: Magical Transition
 *   Step 5: Final Scene — Cartoon's Christmas Gift + Confetti + Keepsake
 */
(function () {
  "use strict";

  var CONFIG = window.CHRISTMAS_CONFIG || {};
  var SESSION_STORAGE_KEY = "christmas_pixel_world_state_v1";

  var PALETTE_COLORS = [
    { name: "Black", hex: "#182A43" },
    { name: "White", hex: "#FFFDF7" },
    { name: "Red", hex: "#D95D5D" },
    { name: "Green", hex: "#315B46" },
    { name: "Blue", hex: "#1E66C2" },
    { name: "Pink", hex: "#F5C8D5" },
    { name: "Yellow", hex: "#F4D58D" },
    { name: "Brown", hex: "#8B5A3C" },
    { name: "Purple", hex: "#8A63B8" }
  ];

  var CHRISTMAS_OBJECTS = [
    {
      id: "christmas_tree",
      nameEn: "Christmas Tree",
      nameKk: "Шырша",
      nameTh: "ต้นคริสต์มาส",
      wishEn: "May your life always be filled with happiness and beautiful moments.",
      wishKk: "Өмірің әрқашан бақыт пен әдемі сәттерге толы болсын.",
      wishTh: "ขอให้ชีวิตเธอเต็มไปด้วยความสุขและช่วงเวลาดีๆ เสมอ"
    },
    {
      id: "christmas_present",
      nameEn: "Christmas Present",
      nameKk: "Сыйлық",
      nameTh: "กล่องของขวัญ",
      wishEn: "May unexpected surprises bring you endless smiles.",
      wishKk: "Күтпеген тосынсыйлар саған шексіз күлкі сыйласын.",
      wishTh: "ขอให้เซอร์ไพรส์ดีๆ นำรอยยิ้มมาให้เธอไม่รู้จบ"
    },
    {
      id: "golden_star",
      nameEn: "Golden Star",
      nameKk: "Алтын жұлдыз",
      nameTh: "ดาวสีทอง",
      wishEn: "May your dreams shine brighter every day.",
      wishKk: "Армандарың күн сайын жарқырай берсін.",
      wishTh: "ขอให้ความฝันของเธอส่องประกายขึ้นทุกวันนะ"
    },
    {
      id: "snowflake",
      nameEn: "Snowflake",
      nameKk: "Қар түйіршігі",
      nameTh: "เกล็ดหิมะ",
      wishEn: "May your heart always find peace and comfort.",
      wishKk: "Жүрегің әрқашан тыныштық пен жайлылық тапсын.",
      wishTh: "ขอให้หัวใจของเธอพบความสงบและอบอุ่นใจเสมอ"
    },
    {
      id: "candy_cane",
      nameEn: "Candy Cane",
      nameKk: "Тәтті кәмпит",
      nameTh: "แคนดี้เคน",
      wishEn: "May your days be sweet and full of laughter.",
      wishKk: "Күндерің тәтті әрі күлкіге толы болсын.",
      wishTh: "ขอให้ทุกวันของเธอหวานละมุนและมีเสียงหัวเราะ"
    },
    {
      id: "teddy_bear",
      nameEn: "Teddy Bear",
      nameKk: "Қонжық",
      nameTh: "ตุ๊กตาหมี",
      wishEn: "May you always feel loved, safe, and appreciated.",
      wishKk: "Өзіңді әрқашан сүйікті, қауіпсіз және бағалы сезін.",
      wishTh: "ขอให้เธอรู้สึกถึงความรัก ความปลอดภัย และมีคุณค่าเสมอ"
    },
    {
      id: "christmas_bell",
      nameEn: "Christmas Bell",
      nameKk: "Қоңырау",
      nameTh: "กระดิ่งคริสต์มาส",
      wishEn: "May wonderful news and opportunities come your way.",
      wishKk: "Жақсы жаңалықтар мен мүмкіндіктер жолыңда кездессін.",
      wishTh: "ขอให้ข่าวดีและโอกาสดีๆ เข้ามาหาเธอนะ"
    },
    {
      id: "christmas_candle",
      nameEn: "Christmas Candle",
      nameKk: "Шам",
      nameTh: "เทียนคริสต์มาส",
      wishEn: "May you always find light, even on difficult days.",
      wishKk: "Қиын күндерде де әрдайым жарық жол таба біл.",
      wishTh: "ขอให้เธอเจอแสงสว่างเสมอ แม้ในวันที่ยากลำบาก"
    },
    {
      id: "christmas_stocking",
      nameEn: "Christmas Stocking",
      nameKk: "Шұлық",
      nameTh: "ถุงเท้าคริสต์มาส",
      wishEn: "May little blessings find their way to you.",
      wishKk: "Кішкентай бақыттар өзіңді тауып келсін.",
      wishTh: "ขอให้พรเล็กๆ น้อยๆ เดินทางมาหาเธอนะ"
    },
    {
      id: "reindeer",
      nameEn: "Reindeer",
      nameKk: "Бұғы",
      nameTh: "กวางเรนเดียร์",
      wishEn: "May every journey take you somewhere beautiful.",
      wishKk: "Әрбір сапарың сені әдемі жерлерге жетелесін.",
      wishTh: "ขอให้ทุกการเดินทางพาเธอไปเจอสิ่งที่สวยงาม"
    }
  ];

  function createDefaultState() {
    return {
      visitorId: "vis_" + generateClientId(),
      visitorName: "",
      currentStep: 1,
      maxReachedStep: 1,
      selectedObjectIds: [],
      lastFocusedObjectId: null,
      bgMode: "cream",
      drawingDataUrl: "",
      hasDrawn: false,
      emptyConfirmed: false,
      drawingSaved: false,
      drawingFileId: "",
      drawingUrl: "",
      submissionDone: false,
      submissionId: "",
      giftOpened: false,
      soundEnabled: true
    };
  }

  function generateClientId() {
    if (window.crypto && window.crypto.randomUUID) {
      return window.crypto.randomUUID().replace(/-/g, "").slice(0, 16);
    }
    return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-6);
  }

  var state = loadSessionState();

  // Drawing canvas engine state
  var drawCanvas = null;
  var drawCtx = null;
  var previewCanvas = null;
  var previewCtx = null;
  var isDrawing = false;
  var activePointerId = null;
  var lastPoint = null;
  var activeTool = "pencil";
  var activeColor = "#D95D5D";
  var activeBrushSize = 8;
  var undoStack = [];
  var redoStack = [];
  var MAX_HISTORY = 30;
  var audioCtx = null;

  /* ==================== INIT ==================== */
  document.addEventListener("DOMContentLoaded", function () {
    initLightsGarland();
    initSnowfall();
    populateSceneArt();
    initProgressNavigation();
    initStep1();
    initStep2();
    initStep3Canvas();
    initStep4();
    initStep5FinalScene();
    initSoundToggle();

    restoreUiFromState();
  });

  function loadSessionState() {
    try {
      var raw = sessionStorage.getItem(SESSION_STORAGE_KEY);
      if (!raw) return createDefaultState();
      var parsed = JSON.parse(raw);
      return Object.assign(createDefaultState(), parsed);
    } catch (e) {
      return createDefaultState();
    }
  }

  function persistState() {
    try {
      sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      // Ignore storage quota errors cleanly
    }
  }

  /* ==================== SCENE DECORATIONS & AUDIO ==================== */
  function initLightsGarland() {
    var garland = document.getElementById("lights-garland");
    if (!garland) return;
    var classes = ["bulb-red", "bulb-gold", "bulb-ice", "bulb-pink"];
    var count = 18;
    var html = [];
    for (var i = 0; i < count; i++) {
      html.push('<span class="bulb ' + classes[i % classes.length] + '"></span>');
    }
    garland.innerHTML = html.join("");
  }

  function initSnowfall() {
    var canvas = document.getElementById("snow-canvas");
    if (!canvas) return;
    var ctx = canvas.getContext("2d");
    var flakes = [];
    var FLAKES_COUNT = 46;

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener("resize", resize);

    for (var i = 0; i < FLAKES_COUNT; i++) {
      flakes.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        size: Math.random() < 0.55 ? 3 : 5,
        speedY: 0.45 + Math.random() * 0.9,
        drift: (Math.random() - 0.5) * 0.4,
        alpha: 0.45 + Math.random() * 0.5
      });
    }

    function tick() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (var j = 0; j < flakes.length; j++) {
        var f = flakes[j];
        f.y += f.speedY;
        f.x += f.drift;
        if (f.y > canvas.height + 6) {
          f.y = -6;
          f.x = Math.random() * canvas.width;
        }
        if (f.x < -6) f.x = canvas.width + 4;
        if (f.x > canvas.width + 6) f.x = -4;

        ctx.fillStyle = "rgba(255, 253, 247, " + f.alpha.toFixed(2) + ")";
        ctx.fillRect(Math.round(f.x), Math.round(f.y), f.size, f.size);
      }
      window.requestAnimationFrame(tick);
    }
    window.requestAnimationFrame(tick);
  }

  function populateSceneArt() {
    setHtml("welcome-house-left", window.ChristmasArt.getSceneSpriteSvg("house", "Cozy snowy cottage"));
    setHtml("welcome-house-right", window.ChristmasArt.getSceneSpriteSvg("house", "Cozy snowy cottage"));
    setHtml("welcome-tree", window.ChristmasArt.getObjectSpriteSvg("christmas_tree", "Christmas tree"));
    setHtml("welcome-snowman", window.ChristmasArt.getSceneSpriteSvg("snowman", "Pixel snowman"));
    setHtml("welcome-present-1", window.ChristmasArt.getObjectSpriteSvg("christmas_present", "Wrapped present"));
    setHtml("welcome-present-2", window.ChristmasArt.getObjectSpriteSvg("christmas_present", "Wrapped present"));

    setHtml("transition-gift-preview", window.ChristmasArt.getSceneSpriteSvg("gift_closed", "Wrapped Christmas gift"));

    setHtml("final-tree-slot", window.ChristmasArt.getObjectSpriteSvg("christmas_tree", "Large Christmas tree"));
    setHtml("final-house-slot", window.ChristmasArt.getSceneSpriteSvg("house", "Snowy village cottage"));
    setHtml("final-snowman-slot", window.ChristmasArt.getSceneSpriteSvg("snowman", "Pixel snowman"));
    setHtml("final-decor-p1", window.ChristmasArt.getObjectSpriteSvg("christmas_present", "Christmas present"));
    setHtml("final-decor-p2", window.ChristmasArt.getObjectSpriteSvg("christmas_present", "Christmas present"));
    setHtml("cartoon-sprite-slot", window.ChristmasArt.getSceneSpriteSvg("cartoon", "Cartoon holding a Christmas gift"));
    setHtml("giant-gift-sprite", window.ChristmasArt.getSceneSpriteSvg("gift_closed", "Tap to open present"));
  }

  function initSoundToggle() {
    var btn = document.getElementById("sound-toggle-btn");
    var icon = document.getElementById("sound-icon");
    function renderBtn() {
      icon.textContent = state.soundEnabled ? "♪ ON" : "♪ OFF";
      btn.setAttribute("aria-pressed", state.soundEnabled ? "true" : "false");
    }
    renderBtn();
    btn.addEventListener("click", function () {
      state.soundEnabled = !state.soundEnabled;
      persistState();
      renderBtn();
      if (state.soundEnabled) playChime([523.25, 659.25]);
    });
  }

  function playChime(freqs) {
    if (!state.soundEnabled) return;
    try {
      var AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      if (!audioCtx) audioCtx = new AudioCtx();
      if (audioCtx.state === "suspended") audioCtx.resume();

      var start = audioCtx.currentTime;
      freqs.forEach(function (freq, idx) {
        var osc = audioCtx.createOscillator();
        var gain = audioCtx.createGain();
        osc.type = "square";
        osc.frequency.setValueAtTime(freq, start + idx * 0.08);
        gain.gain.setValueAtTime(0.04, start + idx * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.001, start + idx * 0.08 + 0.14);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(start + idx * 0.08);
        osc.stop(start + idx * 0.08 + 0.15);
      });
    } catch (e) {
      // Audio playback is strictly optional
    }
  }

  /* ==================== TOASTS & API CLIENT ==================== */
  function showToast(message, type) {
    var container = document.getElementById("toast-container");
    if (!container) return;
    var el = document.createElement("div");
    el.className = "toast is-" + (type || "info");
    el.textContent = message;
    container.appendChild(el);
    window.setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, 4200);
  }

  function isBackendConfigured() {
    return Boolean(CONFIG.APPS_SCRIPT_URL && String(CONFIG.APPS_SCRIPT_URL).trim());
  }

  function apiPost(payload) {
    var url = String(CONFIG.APPS_SCRIPT_URL || "").trim();
    if (!url) {
      return Promise.reject(new Error("BACKEND_NOT_CONFIGURED"));
    }

    var controller = new AbortController();
    var timer = window.setTimeout(function () {
      controller.abort();
    }, CONFIG.REQUEST_TIMEOUT_MS || 25000);

    return fetch(url, {
      method: "POST",
      // text/plain avoids CORS preflight OPTIONS requests on Google Apps Script Web Apps
      headers: {
        "Content-Type": "text/plain;charset=utf-8"
      },
      body: JSON.stringify(payload),
      signal: controller.signal
    })
      .then(function (res) {
        window.clearTimeout(timer);
        if (!res.ok) {
          throw new Error("HTTP_" + res.status);
        }
        return res.json();
      })
      .then(function (data) {
        if (!data || data.success !== true) {
          var msg = (data && data.message) ? data.message : "Backend request failed.";
          var err = new Error(msg);
          err.code = data && data.error ? data.error : "API_ERROR";
          throw err;
        }
        return data;
      })
      .catch(function (err) {
        window.clearTimeout(timer);
        throw err;
      });
  }

  /* ==================== STEP NAVIGATION ==================== */
  function initProgressNavigation() {
    var buttons = document.querySelectorAll(".progress-step");
    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var target = Number(btn.getAttribute("data-step"));
        if (target <= state.maxReachedStep) {
          goToStep(target);
        }
      });
    });
  }

  function goToStep(stepNum) {
    state.currentStep = stepNum;
    if (stepNum > state.maxReachedStep) {
      state.maxReachedStep = stepNum;
    }
    persistState();

    for (var s = 1; s <= 5; s++) {
      var panel = document.getElementById("step-" + s);
      if (!panel) continue;
      var active = s === stepNum;
      panel.hidden = !active;
      panel.classList.toggle("is-active", active);
    }

    // Update top progress indicator (step 4 & 5 both map to FINAL GIFT tab)
    var navStep = stepNum >= 4 ? 4 : stepNum;
    document.querySelectorAll(".progress-step").forEach(function (btn) {
      var btnStep = Number(btn.getAttribute("data-step"));
      btn.classList.toggle("is-active", btnStep === navStep);
      btn.classList.toggle("is-done", btnStep < navStep || (btnStep <= state.maxReachedStep && btnStep !== navStep));
      btn.disabled = btnStep > state.maxReachedStep;
    });

    if (stepNum === 2) refreshStep2Header();
    if (stepNum === 3) refreshStep3ChosenObjects();
    if (stepNum === 4) refreshStep4Summary();
    if (stepNum === 5) prepareFinalScene();

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  /* ==================== STEP 1: CHRISTMAS WELCOME ==================== */
  function initStep1() {
    var form = document.getElementById("name-form");
    var input = document.getElementById("visitor-name-input");
    var errorBox = document.getElementById("name-error");
    var submitBtn = document.getElementById("step1-submit-btn");

    input.value = state.visitorName || "";
    input.addEventListener("input", function () {
      errorBox.classList.add("hidden");
    });

    form.addEventListener("submit", function (evt) {
      evt.preventDefault();
      var trimmed = input.value.trim();
      if (!trimmed) {
        errorBox.classList.remove("hidden");
        input.focus();
        playChime([240, 200]);
        return;
      }

      state.visitorName = trimmed;
      persistState();
      playChime([523.25, 659.25, 783.99]);

      if (!isBackendConfigured()) {
        showToast("Local preview mode: connect Apps Script URL in config.js to save to Google Sheets.", "info");
        goToStep(2);
        return;
      }

      submitBtn.disabled = true;
      apiPost({
        action: "saveVisitor",
        visitor_id: state.visitorId,
        visitor_name: state.visitorName,
        session_status: "active"
      })
        .then(function (res) {
          if (res.visitor_id) state.visitorId = res.visitor_id;
          persistState();
          showToast("Welcome saved, " + state.visitorName + "! ♡", "success");
          goToStep(2);
        })
        .catch(function (err) {
          showToast("Could not reach Google Sheets (" + err.message + "). Continuing locally so you don't lose progress.", "error");
          goToStep(2);
        })
        .finally(function () {
          submitBtn.disabled = false;
        });
    });
  }

  /* ==================== STEP 2: OBJECT COLLECTION ==================== */
  function initStep2() {
    var grid = document.getElementById("objects-grid");
    var backBtn = document.getElementById("step2-back-btn");
    var nextBtn = document.getElementById("step2-next-btn");
    var errorBox = document.getElementById("objects-error");

    grid.innerHTML = CHRISTMAS_OBJECTS.map(function (obj) {
      var svg = window.ChristmasArt.getObjectSpriteSvg(obj.id, obj.nameEn);
      return (
        '<button type="button" class="object-card" data-object-id="' + obj.id + '" aria-pressed="false">' +
          '<span class="object-check">✓</span>' +
          '<div class="object-sprite-box">' + svg + '</div>' +
          '<span class="object-name-en">' + escapeHtml(obj.nameEn) + '</span>' +
          '<span class="object-name-sub">' + escapeHtml(obj.nameKk) + ' • ' + escapeHtml(obj.nameTh) + '</span>' +
        '</button>'
      );
    }).join("");

    grid.querySelectorAll(".object-card").forEach(function (card) {
      card.addEventListener("click", function () {
        var id = card.getAttribute("data-object-id");
        toggleObjectSelection(id);
        errorBox.classList.add("hidden");
      });
    });

    backBtn.addEventListener("click", function () {
      goToStep(1);
    });

    nextBtn.addEventListener("click", function () {
      if (state.selectedObjectIds.length === 0) {
        errorBox.classList.remove("hidden");
        playChime([240, 200]);
        return;
      }

      playChime([587.33, 783.99]);

      if (!isBackendConfigured()) {
        goToStep(3);
        return;
      }

      nextBtn.disabled = true;
      var payloadObjects = getSelectedObjects().map(function (obj) {
        return {
          object_id: obj.id,
          object_name: obj.nameEn,
          blessing_text: obj.wishEn
        };
      });

      apiPost({
        action: "saveSelectedObjects",
        visitor_id: state.visitorId,
        objects: payloadObjects
      })
        .then(function () {
          showToast("Saved your " + payloadObjects.length + " Christmas magic choices!", "success");
          goToStep(3);
        })
        .catch(function (err) {
          showToast("Could not sync selections (" + err.message + "). You can still continue.", "error");
          goToStep(3);
        })
        .finally(function () {
          nextBtn.disabled = false;
        });
    });

    renderObjectSelections();
  }

  function refreshStep2Header() {
    var name = state.visitorName || "Friend";
    document.getElementById("personal-greeting-en").textContent =
      "Hey, " + name + "! I'm happy you're here ♡";
    document.getElementById("personal-greeting-kk").textContent =
      "Сәлем, " + name + "! Келгеніңе қуаныштымын ♡";
    document.getElementById("personal-greeting-th").textContent =
      "เฮ้ " + name + "! ดีใจจังที่เธอมาที่นี่ ♡";
  }

  function toggleObjectSelection(id) {
    var idx = state.selectedObjectIds.indexOf(id);
    if (idx >= 0) {
      state.selectedObjectIds.splice(idx, 1);
      if (state.lastFocusedObjectId === id) {
        state.lastFocusedObjectId = state.selectedObjectIds[state.selectedObjectIds.length - 1] || null;
      }
      playChime([440]);
    } else {
      state.selectedObjectIds.push(id);
      state.lastFocusedObjectId = id;
      playChime([659.25, 880]);
    }
    persistState();
    renderObjectSelections();
  }

  function renderObjectSelections() {
    var count = state.selectedObjectIds.length;
    document.getElementById("selected-count-num").textContent = String(count);
    document.getElementById("selected-count-kk").textContent = String(count);
    document.getElementById("selected-count-th").textContent = String(count);

    document.querySelectorAll("#objects-grid .object-card").forEach(function (card) {
      var id = card.getAttribute("data-object-id");
      var selected = state.selectedObjectIds.indexOf(id) >= 0;
      card.classList.toggle("is-selected", selected);
      card.setAttribute("aria-pressed", selected ? "true" : "false");
    });

    var blessingBox = document.getElementById("active-blessing-box");
    var activeId = state.lastFocusedObjectId || state.selectedObjectIds[state.selectedObjectIds.length - 1];
    var obj = CHRISTMAS_OBJECTS.find(function (item) { return item.id === activeId; });
    if (!obj) {
      blessingBox.classList.add("hidden");
      return;
    }

    blessingBox.classList.remove("hidden");
    document.getElementById("blessing-object-title").textContent = "✦ " + obj.nameEn + " Blessing ✦";
    document.getElementById("blessing-en").textContent = obj.wishEn;
    document.getElementById("blessing-kk").textContent = obj.wishKk;
    document.getElementById("blessing-th").textContent = obj.wishTh;
  }

  function getSelectedObjects() {
    return CHRISTMAS_OBJECTS.filter(function (obj) {
      return state.selectedObjectIds.indexOf(obj.id) >= 0;
    });
  }

  /* ==================== STEP 3: DRAWING STUDIO ==================== */
  function initStep3Canvas() {
    drawCanvas = document.getElementById("draw-canvas");
    drawCtx = drawCanvas.getContext("2d", { willReadFrequently: true });
    previewCanvas = document.getElementById("preview-canvas");
    previewCtx = previewCanvas.getContext("2d");

    // Color palette swatches
    var paletteEl = document.getElementById("color-palette");
    paletteEl.innerHTML = PALETTE_COLORS.map(function (c) {
      var selectedClass = c.hex === activeColor ? " is-selected" : "";
      return (
        '<button type="button" class="color-swatch' + selectedClass + '" ' +
        'data-color="' + c.hex + '" ' +
        'style="background:' + c.hex + ';" ' +
        'aria-label="Color ' + c.name + '"></button>'
      );
    }).join("");

    paletteEl.querySelectorAll(".color-swatch").forEach(function (btn) {
      btn.addEventListener("click", function () {
        selectColor(btn.getAttribute("data-color"));
      });
    });

    var customPicker = document.getElementById("custom-color-picker");
    customPicker.addEventListener("input", function () {
      selectColor(customPicker.value);
    });

    // Tools
    document.getElementById("tool-pencil").addEventListener("click", function () { selectTool("pencil"); });
    document.getElementById("tool-eraser").addEventListener("click", function () { selectTool("eraser"); });

    // Brush sizes
    document.querySelectorAll("#brush-sizes .size-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        activeBrushSize = Number(btn.getAttribute("data-size"));
        document.querySelectorAll("#brush-sizes .size-btn").forEach(function (b) {
          b.classList.toggle("is-selected", b === btn);
        });
      });
    });

    // Background mode toggle
    document.getElementById("bg-cream-btn").addEventListener("click", function () { setBgMode("cream"); });
    document.getElementById("bg-transparent-btn").addEventListener("click", function () { setBgMode("transparent"); });

    // History actions
    document.getElementById("undo-btn").addEventListener("click", undoStroke);
    document.getElementById("redo-btn").addEventListener("click", redoStroke);
    document.getElementById("clear-canvas-btn").addEventListener("click", clearCanvas);

    // Save & Retry
    document.getElementById("save-drawing-btn").addEventListener("click", function () {
      uploadDrawingToBackend().catch(function () {});
    });
    document.getElementById("retry-save-btn").addEventListener("click", function () {
      uploadDrawingToBackend().catch(function () {});
    });

    // Empty confirmation checkbox
    var emptyCheckbox = document.getElementById("confirm-empty-checkbox");
    emptyCheckbox.checked = state.emptyConfirmed;
    emptyCheckbox.addEventListener("change", function () {
      state.emptyConfirmed = emptyCheckbox.checked;
      persistState();
    });

    // Pointer Events drawing (mouse + mobile touch + pen)
    drawCanvas.addEventListener("pointerdown", handlePointerDown);
    drawCanvas.addEventListener("pointermove", handlePointerMove);
    drawCanvas.addEventListener("pointerup", handlePointerUp);
    drawCanvas.addEventListener("pointercancel", handlePointerUp);

    // Prevent accidental scroll on touch devices inside canvas
    drawCanvas.addEventListener("touchstart", function (e) { e.preventDefault(); }, { passive: false });
    drawCanvas.addEventListener("touchmove", function (e) { e.preventDefault(); }, { passive: false });

    // Step navigation
    document.getElementById("step3-back-btn").addEventListener("click", function () {
      goToStep(2);
    });

    document.getElementById("step3-next-btn").addEventListener("click", handleStep3Continue);

    // Initialize clean history or restore saved session drawing
    applyBgModeVisuals();
    if (state.drawingDataUrl) {
      restoreCanvasFromDataUrl(state.drawingDataUrl, function () {
        pushHistorySnapshot();
        updatePreviewCanvas();
        updateHistoryButtons();
      });
    } else {
      pushHistorySnapshot();
      updatePreviewCanvas();
      updateHistoryButtons();
    }
    updateSaveStatusUI();
  }

  function refreshStep3ChosenObjects() {
    var container = document.getElementById("step3-chosen-chips");
    var items = getSelectedObjects();
    container.innerHTML = items.map(function (obj) {
      return (
        '<span class="chosen-chip">' +
          window.ChristmasArt.getObjectSpriteSvg(obj.id, obj.nameEn) +
          '<span>' + escapeHtml(obj.nameEn) + '</span>' +
        '</span>'
      );
    }).join("");
  }

  function selectTool(tool) {
    activeTool = tool;
    document.getElementById("tool-pencil").classList.toggle("is-selected", tool === "pencil");
    document.getElementById("tool-eraser").classList.toggle("is-selected", tool === "eraser");
  }

  function selectColor(hex) {
    activeColor = hex;
    selectTool("pencil");
    document.querySelectorAll("#color-palette .color-swatch").forEach(function (b) {
      b.classList.toggle("is-selected", b.getAttribute("data-color").toLowerCase() === hex.toLowerCase());
    });
    document.getElementById("custom-color-picker").value = hex;
  }

  function setBgMode(mode) {
    state.bgMode = mode;
    if (state.drawingSaved) {
      state.drawingSaved = false;
    }
    persistState();
    applyBgModeVisuals();
    updatePreviewCanvas();
    updateSaveStatusUI();
  }

  function applyBgModeVisuals() {
    var isCream = state.bgMode !== "transparent";
    document.getElementById("bg-cream-btn").classList.toggle("is-selected", isCream);
    document.getElementById("bg-transparent-btn").classList.toggle("is-selected", !isCream);

    var frame = document.getElementById("canvas-frame");
    var previewFrame = document.getElementById("preview-frame");
    frame.classList.toggle("is-cream", isCream);
    frame.classList.toggle("is-transparent", !isCream);
    previewFrame.classList.toggle("is-cream", isCream);
    previewFrame.classList.toggle("is-transparent", !isCream);
  }

  function getCanvasCoords(evt) {
    var rect = drawCanvas.getBoundingClientRect();
    return {
      x: (evt.clientX - rect.left) * (drawCanvas.width / rect.width),
      y: (evt.clientY - rect.top) * (drawCanvas.height / rect.height)
    };
  }

  function handlePointerDown(evt) {
    evt.preventDefault();
    if (isDrawing) return;
    isDrawing = true;
    activePointerId = evt.pointerId;
    if (drawCanvas.setPointerCapture) {
      try { drawCanvas.setPointerCapture(evt.pointerId); } catch (e) {}
    }

    lastPoint = getCanvasCoords(evt);
    drawStrokeSegment(lastPoint, lastPoint);
    markCanvasModified();
  }

  function handlePointerMove(evt) {
    if (!isDrawing || evt.pointerId !== activePointerId) return;
    evt.preventDefault();
    var nextPoint = getCanvasCoords(evt);
    drawStrokeSegment(lastPoint, nextPoint);
    lastPoint = nextPoint;
    updatePreviewCanvas();
  }

  function handlePointerUp(evt) {
    if (!isDrawing || evt.pointerId !== activePointerId) return;
    evt.preventDefault();
    isDrawing = false;
    activePointerId = null;
    lastPoint = null;
    pushHistorySnapshot();
    syncCanvasStateFlags();
  }

  function drawStrokeSegment(p1, p2) {
    drawCtx.save();
    drawCtx.lineCap = "round";
    drawCtx.lineJoin = "round";
    drawCtx.lineWidth = activeBrushSize;

    if (activeTool === "eraser") {
      drawCtx.globalCompositeOperation = "destination-out";
      drawCtx.strokeStyle = "rgba(0,0,0,1)";
    } else {
      drawCtx.globalCompositeOperation = "source-over";
      drawCtx.strokeStyle = activeColor;
    }

    drawCtx.beginPath();
    drawCtx.moveTo(p1.x, p1.y);
    drawCtx.lineTo(p2.x, p2.y);
    drawCtx.stroke();
    drawCtx.restore();
  }

  function pushHistorySnapshot() {
    var snapshot = drawCtx.getImageData(0, 0, drawCanvas.width, drawCanvas.height);
    undoStack.push(snapshot);
    if (undoStack.length > MAX_HISTORY) {
      undoStack.shift();
    }
    redoStack = [];
    updateHistoryButtons();
  }

  function undoStroke() {
    if (undoStack.length <= 1) return;
    var current = undoStack.pop();
    redoStack.push(current);
    var prev = undoStack[undoStack.length - 1];
    drawCtx.putImageData(prev, 0, 0);
    markCanvasModified();
    syncCanvasStateFlags();
    updateHistoryButtons();
  }

  function redoStroke() {
    if (redoStack.length === 0) return;
    var next = redoStack.pop();
    undoStack.push(next);
    drawCtx.putImageData(next, 0, 0);
    markCanvasModified();
    syncCanvasStateFlags();
    updateHistoryButtons();
  }

  function clearCanvas() {
    drawCtx.clearRect(0, 0, drawCanvas.width, drawCanvas.height);
    pushHistorySnapshot();
    state.hasDrawn = false;
    state.drawingSaved = false;
    state.drawingFileId = "";
    state.drawingUrl = "";
    state.drawingDataUrl = "";
    persistState();
    updatePreviewCanvas();
    updateHistoryButtons();
    updateSaveStatusUI();
  }

  function updateHistoryButtons() {
    document.getElementById("undo-btn").disabled = undoStack.length <= 1;
    document.getElementById("redo-btn").disabled = redoStack.length === 0;
  }

  function canvasHasInk() {
    var img = drawCtx.getImageData(0, 0, drawCanvas.width, drawCanvas.height).data;
    for (var i = 3; i < img.length; i += 4) {
      if (img[i] > 0) return true;
    }
    return false;
  }

  function markCanvasModified() {
    state.drawingSaved = false;
    state.emptyConfirmed = false;
    document.getElementById("confirm-empty-checkbox").checked = false;
    document.getElementById("empty-canvas-confirm").classList.add("hidden");
  }

  function syncCanvasStateFlags() {
    state.hasDrawn = canvasHasInk();
    state.drawingDataUrl = exportCompositeDataUrl();
    persistState();
    updatePreviewCanvas();
    updateSaveStatusUI();
  }

  function restoreCanvasFromDataUrl(dataUrl, done) {
    var img = new Image();
    img.onload = function () {
      drawCtx.clearRect(0, 0, drawCanvas.width, drawCanvas.height);
      drawCtx.drawImage(img, 0, 0, drawCanvas.width, drawCanvas.height);
      if (done) done();
    };
    img.onerror = function () {
      if (done) done();
    };
    img.src = dataUrl;
  }

  function updatePreviewCanvas() {
    if (!previewCtx) return;
    previewCtx.clearRect(0, 0, previewCanvas.width, previewCanvas.height);
    if (state.bgMode === "cream") {
      previewCtx.fillStyle = "#FFFDF7";
      previewCtx.fillRect(0, 0, previewCanvas.width, previewCanvas.height);
    }
    previewCtx.drawImage(drawCanvas, 0, 0, previewCanvas.width, previewCanvas.height);
  }

  function createExportCanvas() {
    var off = document.createElement("canvas");
    off.width = drawCanvas.width;
    off.height = drawCanvas.height;
    var ctx = off.getContext("2d");
    if (state.bgMode === "cream") {
      ctx.fillStyle = "#FFFDF7";
      ctx.fillRect(0, 0, off.width, off.height);
    }
    ctx.drawImage(drawCanvas, 0, 0);
    return off;
  }

  function exportCompositeDataUrl() {
    return createExportCanvas().toDataURL("image/png");
  }

  function exportCanvasPngBlob() {
    var off = createExportCanvas();
    return new Promise(function (resolve, reject) {
      off.toBlob(function (blob) {
        if (!blob) {
          reject(new Error("Could not generate PNG image."));
          return;
        }
        resolve(blob);
      }, "image/png");
    });
  }

  function blobToBase64(blob) {
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onloadend = function () {
        resolve(String(reader.result || ""));
      };
      reader.onerror = function () {
        reject(new Error("Failed to read PNG blob."));
      };
      reader.readAsDataURL(blob);
    });
  }

  function updateSaveStatusUI(mode, customError) {
    var box = document.getElementById("drawing-save-status");
    var en = document.getElementById("save-status-en");
    var kk = document.getElementById("save-status-kk");
    var th = document.getElementById("save-status-th");
    var linkWrap = document.getElementById("saved-drive-link-wrap");
    var driveLink = document.getElementById("saved-drive-link");
    var retryBtn = document.getElementById("retry-save-btn");

    box.className = "save-status-box";
    retryBtn.classList.add("hidden");

    if (mode === "saving") {
      box.classList.add("status-saving");
      en.textContent = "Uploading PNG to Google Drive...";
      kk.textContent = "Сурет Google Drive-қа жүктелуде...";
      th.textContent = "กำลังอัปโหลดรูปไปยัง Google Drive...";
      linkWrap.classList.add("hidden");
      return;
    }

    if (mode === "error") {
      box.classList.add("status-error");
      en.textContent = customError || "Upload failed. Your drawing is safe — please retry!";
      kk.textContent = "Жүктеу сәтсіз болды. Суретің сақталды — қайта көріңіз!";
      th.textContent = "อัปโหลดไม่สำเร็จ รูปของเธอยังอยู่ครบ ลองกดใหม่อีกครั้งนะ!";
      linkWrap.classList.add("hidden");
      retryBtn.classList.remove("hidden");
      return;
    }

    if (state.drawingSaved && state.drawingFileId && state.drawingUrl) {
      box.classList.add("status-saved");
      en.textContent = "Saved to Google Drive! You can still redraw or continue.";
      kk.textContent = "Google Drive-қа сақталды! Қаласаң қайта сал немесе жалғастыр.";
      th.textContent = "บันทึกขึ้น Google Drive แล้ว! วาดใหม่หรือไปต่อได้เลยนะ";
      driveLink.href = state.drawingUrl;
      linkWrap.classList.remove("hidden");
      return;
    }

    box.classList.add("status-idle");
    en.textContent = "Not uploaded yet. Draw and click Save!";
    kk.textContent = "Әлі сақталмады. Сурет салып, Сақтау бас!";
    th.textContent = "ยังไม่ได้อัปโหลด วาดแล้วกดบันทึกเลย!";
    linkWrap.classList.add("hidden");
  }

  function uploadDrawingToBackend() {
    if (!state.hasDrawn && !state.emptyConfirmed) {
      document.getElementById("empty-canvas-confirm").classList.remove("hidden");
      showToast("Draw something first or confirm a blank canvas.", "info");
      return Promise.reject(new Error("EMPTY_CANVAS"));
    }

    var saveBtn = document.getElementById("save-drawing-btn");
    saveBtn.disabled = true;
    updateSaveStatusUI("saving");

    return exportCanvasPngBlob()
      .then(function (blob) {
        var maxBytes = CONFIG.MAX_IMAGE_BYTES || 2 * 1024 * 1024;
        if (blob.size > maxBytes) {
          throw new Error("PNG image exceeds 2 MB limit.");
        }
        state.drawingDataUrl = exportCompositeDataUrl();
        persistState();
        return blobToBase64(blob);
      })
      .then(function (dataUrl) {
        if (!isBackendConfigured()) {
          throw new Error("Apps Script URL is not configured in config.js yet (cannot upload to Google Drive).");
        }
        var safeName = "christmas-" + state.visitorId + "-" + Date.now() + ".png";
        return apiPost({
          action: "saveDrawing",
          visitor_id: state.visitorId,
          file_name: safeName,
          mime_type: "image/png",
          image_base64: dataUrl
        });
      })
      .then(function (res) {
        state.drawingSaved = true;
        state.drawingFileId = res.drive_file_id;
        state.drawingUrl = res.image_url;
        persistState();
        updateSaveStatusUI();
        playChime([523.25, 659.25, 783.99, 1046.5]);
        showToast("Drawing saved to Google Drive & Google Sheets! ♡", "success");
        return res;
      })
      .catch(function (err) {
        state.drawingSaved = false;
        persistState();
        updateSaveStatusUI("error", err.message);
        showToast(err.message, "error");
        throw err;
      })
      .finally(function () {
        saveBtn.disabled = false;
      });
  }

  function handleStep3Continue() {
    var hasInk = canvasHasInk();
    state.hasDrawn = hasInk;
    if (!hasInk && !state.emptyConfirmed) {
      document.getElementById("empty-canvas-confirm").classList.remove("hidden");
      playChime([240, 200]);
      return;
    }

    state.drawingDataUrl = exportCompositeDataUrl();
    persistState();

    // If drawing already uploaded and unchanged, proceed immediately
    if (state.drawingSaved && state.drawingFileId) {
      playChime([587.33, 783.99]);
      goToStep(4);
      return;
    }

    // If backend isn't configured yet, inform user clearly (never fake Drive save)
    if (!isBackendConfigured()) {
      updateSaveStatusUI("error", "Backend not connected in config.js — previewing locally without Drive save.");
      showToast("Previewing locally. Connect Apps Script in config.js to save drawings to Drive.", "info");
      goToStep(4);
      return;
    }

    // Upload drawing to Google Drive before proceeding
    var nextBtn = document.getElementById("step3-next-btn");
    nextBtn.disabled = true;
    uploadDrawingToBackend()
      .then(function () {
        goToStep(4);
      })
      .catch(function () {
        // Error UI & Retry button already shown; user keeps drawing intact
      })
      .finally(function () {
        nextBtn.disabled = false;
      });
  }

  /* ==================== STEP 4: TRANSITION ==================== */
  function initStep4() {
    document.getElementById("step4-back-btn").addEventListener("click", function () {
      goToStep(3);
    });

    document.getElementById("open-final-scene-btn").addEventListener("click", function () {
      var btn = document.getElementById("open-final-scene-btn");
      playChime([523.25, 659.25, 783.99, 1046.5]);

      if (!isBackendConfigured() || state.submissionDone) {
        goToStep(5);
        return;
      }

      if (!state.drawingSaved || !state.drawingFileId) {
        showToast("Please save your drawing to Google Drive first before completing submission.", "error");
        goToStep(3);
        return;
      }

      btn.disabled = true;
      var selectedPayload = getSelectedObjects().map(function (obj) {
        return {
          object_id: obj.id,
          object_name: obj.nameEn,
          blessing_text: obj.wishEn
        };
      });

      apiPost({
        action: "saveSubmission",
        visitor_id: state.visitorId,
        visitor_name: state.visitorName,
        selected_objects: selectedPayload,
        drawing_file_id: state.drawingFileId,
        drawing_url: state.drawingUrl
      })
        .then(function (res) {
          state.submissionDone = true;
          state.submissionId = res.submission_id || "";
          persistState();
          showToast("Your Christmas gift memory has been saved! ♡", "success");
          goToStep(5);
        })
        .catch(function (err) {
          showToast("Submission sync failed (" + err.message + "). Please retry.", "error");
        })
        .finally(function () {
          btn.disabled = false;
        });
    });
  }

  function refreshStep4Summary() {
    var badges = document.getElementById("step4-summary-badges");
    var items = getSelectedObjects();
    badges.innerHTML = items.map(function (obj) {
      return (
        '<span class="chosen-chip">' +
          window.ChristmasArt.getObjectSpriteSvg(obj.id, obj.nameEn) +
          '<span>' + escapeHtml(obj.nameEn) + '</span>' +
        '</span>'
      );
    }).join("");
  }

  /* ==================== STEP 5: FINAL SCENE — CARTOON'S GIFT ==================== */
  function initStep5FinalScene() {
    var giftBtn = document.getElementById("giant-gift-btn");
    giftBtn.addEventListener("click", openGiantPresent);

    document.getElementById("replay-btn").addEventListener("click", function () {
      state = createDefaultState();
      persistState();
      if (drawCtx) {
        drawCtx.clearRect(0, 0, drawCanvas.width, drawCanvas.height);
        undoStack = [];
        redoStack = [];
        pushHistorySnapshot();
        updatePreviewCanvas();
        updateHistoryButtons();
      }
      document.getElementById("visitor-name-input").value = "";
      document.getElementById("confirm-empty-checkbox").checked = false;
      document.getElementById("empty-canvas-confirm").classList.add("hidden");
      document.getElementById("revealed-gift-content").classList.add("hidden");
      document.getElementById("giant-gift-btn").classList.remove("is-opened");
      setHtml("giant-gift-sprite", window.ChristmasArt.getSceneSpriteSvg("gift_closed", "Tap to open present"));
      renderObjectSelections();
      updateSaveStatusUI();
      goToStep(1);
    });
  }

  function prepareFinalScene() {
    var name = state.visitorName || "Friend";
    document.getElementById("final-greeting-en").textContent = "Merry Christmas, " + name + "! ♡";
    document.getElementById("final-greeting-kk").textContent = "Рождество құтты болсын, " + name + "! ♡";
    document.getElementById("final-greeting-th").textContent = "สุขสันต์วันคริสต์มาสนะ " + name + "! ♡";

    // Trigger Cartoon's entrance animation
    var cartoonStage = document.getElementById("cartoon-stage");
    cartoonStage.classList.remove("is-entering");
    void cartoonStage.offsetWidth; // Force reflow to restart animation
    cartoonStage.classList.add("is-entering");

    // Keepsake objects & drawing
    var listEl = document.getElementById("final-objects-list");
    listEl.innerHTML = getSelectedObjects().map(function (obj) {
      return (
        '<div class="final-obj-item">' +
          window.ChristmasArt.getObjectSpriteSvg(obj.id, obj.nameEn) +
          '<div><strong>' + escapeHtml(obj.nameEn) + '</strong><br><small>' + escapeHtml(obj.wishEn) + '</small></div>' +
        '</div>'
      );
    }).join("");

    var drawWrap = document.getElementById("final-drawing-wrap");
    if (state.drawingDataUrl) {
      var driveMarkup = state.drawingUrl
        ? '<a href="' + escapeHtml(state.drawingUrl) + '" target="_blank" rel="noopener noreferrer" class="drive-link">Open PNG in Google Drive ↗</a>'
        : '<small class="t-kk">Local preview (not uploaded to Drive)</small>';
      drawWrap.innerHTML =
        '<img src="' + state.drawingDataUrl + '" alt="Your Christmas drawing" class="final-drawing-img" />' +
        driveMarkup;
    } else {
      drawWrap.innerHTML = '<small class="t-kk">Blank Christmas canvas ♡</small>';
    }

    if (state.giftOpened) {
      showOpenedGiftUI(false);
    } else {
      document.getElementById("revealed-gift-content").classList.add("hidden");
      document.getElementById("giant-gift-btn").classList.remove("is-opened");
      setHtml("giant-gift-sprite", window.ChristmasArt.getSceneSpriteSvg("gift_closed", "Tap to open present"));
    }
  }

  function openGiantPresent() {
    if (state.giftOpened) return;
    state.giftOpened = true;
    persistState();
    playChime([523.25, 659.25, 783.99, 1046.5, 1318.5]);
    showOpenedGiftUI(true);
  }

  function showOpenedGiftUI(withConfetti) {
    var giftBtn = document.getElementById("giant-gift-btn");
    giftBtn.classList.add("is-opened");
    setHtml("giant-gift-sprite", window.ChristmasArt.getSceneSpriteSvg("gift_open", "Opened Christmas present"));
    document.getElementById("revealed-gift-content").classList.remove("hidden");
    if (withConfetti) launchPixelConfetti();
  }

  function launchPixelConfetti() {
    var layer = document.getElementById("confetti-layer");
    if (!layer) return;
    layer.innerHTML = "";
    var colors = ["#D95D5D", "#315B46", "#F4D58D", "#F5C8D5", "#B9DDF5", "#FFFDF7"];
    for (var i = 0; i < 42; i++) {
      var piece = document.createElement("span");
      piece.className = "confetti-piece";
      piece.style.left = Math.random() * 100 + "vw";
      piece.style.background = colors[i % colors.length];
      piece.style.animationDelay = (Math.random() * 0.45).toFixed(2) + "s";
      piece.style.width = (Math.random() < 0.5 ? 8 : 12) + "px";
      piece.style.height = piece.style.width;
      layer.appendChild(piece);
    }
    window.setTimeout(function () {
      layer.innerHTML = "";
    }, 3400);
  }

  function restoreUiFromState() {
    if (state.currentStep > 1 && !state.visitorName) {
      state.currentStep = 1;
      state.maxReachedStep = 1;
    }
    if (state.currentStep > 2 && state.selectedObjectIds.length === 0) {
      state.currentStep = 2;
      state.maxReachedStep = 2;
    }
    goToStep(state.currentStep || 1);
  }

  /* ==================== UTILS ==================== */
  function setHtml(id, html) {
    var el = document.getElementById(id);
    if (el) el.innerHTML = html;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }
})();
