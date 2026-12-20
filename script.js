/* ==========================================================
   Can i read your mind? — Limitless Studio present
   Simple algorithm to guess the number
   Layout and Orbs thanks to Claude.ai for help me
   ========================================================== */

(function () {
  "use strict";

  var screens = {
    home: document.getElementById("screen-home"),
    quiz: document.getElementById("screen-quiz"),
    result: document.getElementById("screen-result"),
  };

  var quizIntro = document.getElementById("quiz-intro");
  var quizContent = document.getElementById("quiz-content");
  var numberEl = document.getElementById("result-number");
  var messageEl = document.getElementById("result-message");
  var CARD_TITLE = "Apakah angka pilihan kamu ada di kartu ini?";

  var CARDS = [
    [
      1, 3, 5, 7, 9, 11, 13, 15, 17, 19, 21, 23, 25, 27, 29, 31, 33, 35, 37, 39,
      41, 43, 45, 47, 49, 51, 53, 55, 57, 59, 61, 63,
    ],
    [
      2, 3, 6, 7, 10, 11, 14, 15, 18, 19, 22, 23, 26, 27, 30, 31, 34, 35, 38,
      39, 42, 43, 46, 47, 50, 51, 54, 55, 58, 59, 62, 63,
    ],
    [
      4, 5, 6, 7, 12, 13, 14, 15, 20, 21, 22, 23, 28, 29, 30, 31, 36, 37, 38,
      39, 44, 45, 46, 47, 52, 53, 54, 55, 60, 61, 62, 63,
    ],
    [
      8, 9, 10, 11, 12, 13, 14, 15, 24, 25, 26, 27, 28, 29, 30, 31, 40, 41, 42,
      43, 44, 45, 46, 47, 56, 57, 58, 59, 60, 61, 62, 63,
    ],
    [
      16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 48, 49,
      50, 51, 52, 53, 54, 55, 56, 57, 58, 59, 60, 61, 62, 63,
    ],
    [
      32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49,
      50, 51, 52, 53, 54, 55, 56, 57, 58, 59, 60, 61, 62, 63,
    ],
  ];

  var step = 0;
  var answers = [];

  function show(name) {
    Object.keys(screens).forEach(function (key) {
      var el = screens[key];
      var active = key === name;
      el.hidden = !active;
      el.classList.toggle("is-active", active);
    });

    window.scrollTo(0, 0);
    var target = screens[name].querySelector("h1, h2, button, [tabindex]");
    if (target) {
      if (
        !target.hasAttribute("tabindex") &&
        !/^(BUTTON|A|INPUT)$/.test(target.tagName)
      ) {
        target.setAttribute("tabindex", "-1");
      }
      target.focus({ preventScroll: true });
    }
  }

  document.addEventListener("click", function (e) {
    var btn = e.target.closest("[data-go]");
    if (!btn) return;
    var dest = btn.getAttribute("data-go");

    if (dest === "quiz") Quiz.start();
    else if (dest === "begin") Quiz.begin();
    else if (dest === "home") Quiz.restart();
    else if (screens[dest]) show(dest);
  });

  function renderStep() {
    var numbers = CARDS[step]
      .map(function (n) {
        return "<li>" + n + "</li>";
      })
      .join("");

    quizContent.innerHTML =
      '<div class="quiz-step">' +
      '<p class="quiz-progress">Kartu ' +
      (step + 1) +
      " dari " +
      CARDS.length +
      "</p>" +
      '<h2 class="title title--step" tabindex="-1">' +
      CARD_TITLE +
      "</h2>" +
      '<ul class="quiz-card" aria-label="Angka pada kartu ' +
      (step + 1) +
      '">' +
      numbers +
      "</ul>" +
      '<div class="quiz-actions">' +
      '<button type="button" class="btn btn--primary" data-answer="yes">Ada</button>' +
      '<button type="button" class="btn btn--ghost" data-answer="no">Tidak</button>' +
      "</div>" +
      "</div>";

    var heading = quizContent.querySelector("h2");
    if (heading) heading.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }

  function computeNumber(list) {
    return list.reduce(function (sum, cardNo) {
      return sum + Math.pow(2, cardNo - 1);
    }, 0);
  }

  quizContent.addEventListener("click", function (e) {
    var btn = e.target.closest("[data-answer]");
    if (!btn) return;

    if (btn.getAttribute("data-answer") === "yes") {
      answers.push(step + 1); // simpan nomor kartu
    }

    step++;
    if (step < CARDS.length) {
      renderStep();
      return;
    }

    var guess = computeNumber(answers);
    if (guess === 0) {
      Quiz.finish({
        number: 0,
        message:
          "Angkamu tidak ada di kartu mana pun. Coba lagi dan pilih angka 1 sampai 63.",
      });
    } else {
      Quiz.finish({
        number: guess,
        message: "Kamu memikirkan angka " + guess + ", benar kan?",
      });
    }
  });

  var revealTimer = null;
  var revealDelay = null;

  function stopReveal() {
    clearInterval(revealTimer);
    clearTimeout(revealDelay);
    numberEl.classList.remove("is-thinking", "is-revealed");
    numberEl.removeAttribute("aria-hidden");
  }

  function randomDigits() {
    return (
      String(Math.floor(Math.random() * 10)) +
      String(Math.floor(Math.random() * 10))
    );
  }

  function reveal(finalNumber, doneMessage) {
    stopReveal();

    var reduceMotion =
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduceMotion) {
      numberEl.textContent = finalNumber;
      if (doneMessage) messageEl.textContent = doneMessage;
      return;
    }

    numberEl.classList.add("is-thinking");
    numberEl.setAttribute("aria-hidden", "true");
    numberEl.textContent = randomDigits();
    messageEl.textContent = "Sedang membaca pikiranmu...";

    revealTimer = setInterval(function () {
      numberEl.textContent = randomDigits();
    }, 70);

    revealDelay = setTimeout(function () {
      clearInterval(revealTimer);
      numberEl.classList.remove("is-thinking");
      numberEl.removeAttribute("aria-hidden");
      numberEl.textContent = finalNumber;
      numberEl.classList.add("is-revealed");
      if (doneMessage) messageEl.textContent = doneMessage;
    }, 2200);
  }

  var Quiz = {
    start: function () {
      step = 0;
      answers = [];
      quizContent.innerHTML = "";
      quizContent.hidden = true;
      quizIntro.hidden = false;
      show("quiz");
    },

    begin: function () {
      step = 0;
      answers = [];
      quizIntro.hidden = true;
      quizContent.hidden = false;
      renderStep();
    },

    getAnswers: function () {
      return answers.slice();
    },

    finish: function (data) {
      data = data || {};
      show("result");

      if (data.number !== undefined) {
        reveal(data.number, data.message);
      } else if (data.message) {
        messageEl.textContent = data.message;
      }
    },

    restart: function () {
      step = 0;
      answers = [];
      stopReveal();
      quizContent.innerHTML = "";
      numberEl.textContent = "?";
      messageEl.textContent = "Hasil quiz akan muncul di sini.";
      show("home");
    },
  };

  window.Quiz = Quiz;

  function buildRing(id, digits) {
    var ring = document.getElementById(id);
    if (!ring) return;
    digits.forEach(function (d, i) {
      var span = document.createElement("span");
      span.className = "orb__digit";
      span.style.setProperty("--a", (360 / digits.length) * i + "deg");
      span.textContent = d;
      ring.appendChild(span);
    });
  }

  buildRing("ring-outer", ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"]);
  buildRing("ring-inner", ["7", "3", "9", "1", "5", "0"]);
})();
