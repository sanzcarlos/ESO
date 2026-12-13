"use strict";

/* 100 ejercicios de Present perfect (1º ESO), al estilo del "Test yourself" de la Unit 4.
   - choose: elegir la alternativa correcta (___ marca el hueco).
   - fill:   escribir la forma correcta del verbo entre paréntesis (___ marca el hueco).
   - write:  frase con already / yet / just a partir de una lista de tareas (✓ hecho, ✗ no hecho, ✓ + hace poco). */

window.PP_TYPES = {
  choose: "Elegir la opción correcta",
  fill: "Completar con el verbo",
  write: "Escribir con already / yet / just"
};

window.PP_SECONDS = { choose: 20, fill: 30, write: 60 };

(() => {
  const list = [];
  const c = (topic, q, options, answer) => list.push({ type: "choose", topic, q, options, answer });
  const f = (topic, q, ...answers) => list.push({ type: "fill", topic, q, answers });
  const w = (who, pron, aux, pp, rest, status, task, when) =>
    list.push({ type: "write", topic: "already / yet / just", who, pron, aux, pp, rest, status, task, when });

  /* ---- Elegir: has / have ---- */
  c("has / have", "___ you and Jack started the project?", ["Has", "Have"], "Have");
  c("has / have", "___ your sister finished her homework?", ["Has", "Have"], "Has");
  c("has / have", "My parents ___ never visited London.", ["has", "have"], "have");
  c("has / have", "She ___ lost her textbook.", ["has", "have"], "has");
  c("has / have", "___ they ever seen a whale?", ["Has", "Have"], "Have");
  c("has / have", "The teacher ___ already given us the test.", ["has", "have"], "has");
  c("has / have", "We ___ lived here for ten years.", ["has", "have"], "have");
  c("has / have", "___ Tom ever played the guitar?", ["Has", "Have"], "Has");

  /* ---- Elegir: participio ---- */
  c("participio", "Matt and I have ___ a lot of photos.", ["took", "taken"], "taken");
  c("participio", "She has ___ the window.", ["broke", "broken"], "broken");
  c("participio", "Have you ___ the new film?", ["saw", "seen"], "seen");
  c("participio", "He has ___ his homework.", ["did", "done"], "done");
  c("participio", "They have ___ to Italy twice.", ["went", "been"], "been");
  c("participio", "I have ___ a letter to my friend.", ["wrote", "written", "write"], "written");
  c("participio", "She has ___ her breakfast.", ["ate", "eaten", "eat"], "eaten");
  c("participio", "We have ___ the answer.", ["knew", "known"], "known");
  c("participio", "My dad has ___ the car.", ["drove", "driven"], "driven");
  c("participio", "She has ___ to the teacher.", ["spoke", "spoken"], "spoken");

  /* ---- Elegir: ever / never ---- */
  c("ever / never", "Have you ___ been to Scotland?", ["ever", "never"], "ever");
  c("ever / never", "I have ___ met a famous person.", ["ever", "never"], "never");
  c("ever / never", "Nobody has ___ lived on Mars.", ["ever", "never"], "ever");
  c("ever / never", "She has ___ eaten sushi. She doesn't like fish.", ["ever", "never"], "never");
  c("ever / never", "Have you ___ appeared in a film?", ["ever", "never"], "ever");
  c("ever / never", "My friend and I have ___ been to Scotland. We want to go!", ["ever", "never"], "never");
  c("ever / never", "Has your brother ___ ridden a horse?", ["ever", "never"], "ever");
  c("ever / never", "We have ___ seen snow. It doesn't snow where we live.", ["ever", "never"], "never");
  c("ever / never", "Have you ___ Indian food?", ["ever eaten", "eaten ever"], "ever eaten");
  c("ever / never", "She has ___ a horse.", ["never ridden", "ridden never"], "never ridden");

  /* ---- Elegir: for / since ---- */
  c("for / since", "They've been friends ___ they were kids.", ["for", "since"], "since");
  c("for / since", "We haven't had an English test ___ weeks.", ["for", "since"], "for");
  c("for / since", "I've had this phone ___ January.", ["for", "since"], "since");
  c("for / since", "She has lived here ___ five years.", ["for", "since"], "for");
  c("for / since", "He has been ill ___ Monday.", ["for", "since"], "since");
  c("for / since", "We have known each other ___ a long time.", ["for", "since"], "for");
  c("for / since", "I haven't seen him ___ last summer.", ["for", "since"], "since");
  c("for / since", "They have played tennis ___ two hours.", ["for", "since"], "for");
  c("for / since", "My uncle has worked here ___ 2015.", ["for", "since"], "since");
  c("for / since", "Helen has been a doctor ___ ten years.", ["for", "since"], "for");

  /* ---- Elegir: How long ---- */
  c("How long", "How ___ have you known Sam?", ["long", "much"], "long");
  c("How long", "How long ___ you had those glasses?", ["has", "have"], "have");
  c("How long", "How long has she ___ her bike?", ["had", "have"], "had");
  c("How long", "A: How long have you had your dog? B: I've had him ___ three months.", ["for", "since"], "for");

  /* ---- Elegir: already / yet / just ---- */
  c("already / yet / just", "I haven't had dinner ___.", ["yet", "already"], "yet");
  c("already / yet / just", "I don't have any homework. I've ___ done it.", ["already", "yet"], "already");
  c("already / yet / just", "We've ___ had lunch. We finished two minutes ago.", ["just", "yet"], "just");
  c("already / yet / just", "Have you tidied your bedroom ___?", ["yet", "already"], "yet");
  c("already / yet / just", "She has ___ left. She went out a minute ago.", ["just", "yet"], "just");
  c("already / yet / just", "He has ___ finished the project. He did it last week.", ["already", "yet"], "already");
  c("already / yet / just", "They haven't arrived ___.", ["just", "yet"], "yet");
  c("already / yet / just", "It's 9 a.m. and I've ___ eaten three biscuits!", ["already", "yet"], "already");

  /* ---- Completar: participio ---- */
  f("participio", "She has ___ (see) the doctor.", "seen");
  f("participio", "Have you ___ (be) to the hospital?", "been");
  f("participio", "I've ___ (break) my leg twice.", "broken");
  f("participio", "He hasn't ___ (eat) dinner yet.", "eaten");
  f("participio", "We have ___ (live) here since 2020.", "lived");
  f("participio", "My sister has ___ (lose) her textbook.", "lost");
  f("participio", "They haven't ___ (do) their homework.", "done");
  f("participio", "Have you ever ___ (write) a poem?", "written");
  f("participio", "She has just ___ (take) her medicine.", "taken");
  f("participio", "I have never ___ (ride) a horse.", "ridden");

  /* ---- Completar: have / has + participio ---- */
  f("have / has + participio", "She ___ (not / see) the doctor yet.", "hasn't seen", "has not seen");
  f("have / has + participio", "We ___ (buy) the tickets already.", "have bought", "'ve bought");
  f("have / has + participio", "He ___ (live) in Madrid for six years.", "has lived", "'s lived");
  f("have / has + participio", "I ___ (never / be) to Paris.", "have never been", "'ve never been");
  f("have / has + participio", "They ___ (not / finish) the exercise yet.", "haven't finished", "have not finished");
  f("have / has + participio", "She ___ (just / call) me.", "has just called", "'s just called");
  f("have / has + participio", "My cousin ___ (win) a prize.", "has won", "'s won");
  f("have / has + participio", "I ___ (know) Paula since 2019.", "have known", "'ve known");
  f("have / has + participio", "It ___ (rain) all week.", "has rained", "'s rained");
  f("have / has + participio", "We ___ (not / see) our cousins since July.", "haven't seen", "have not seen");

  /* ---- Escribir: already / yet / just ----
     w(quién, pronombre, have/has, participio, resto de la frase, estado, tarea, "cuándo") */
  w("Tom", "he", "has", "done", "the homework", "already", "do the homework");
  w("Tom", "he", "has", "tidied", "his room", "yet", "tidy his room");
  w("Tom", "he", "has", "fed", "the dog", "just", "feed the dog", "a minute ago");
  w("Tom", "he", "has", "cleaned", "the bathroom", "yet", "clean the bathroom");
  w("Tom", "he", "has", "written", "an email", "just", "write an email", "three minutes ago");
  w("Tom", "he", "has", "packed", "the suitcase", "already", "pack the suitcase");

  w("Emma and Sara", "they", "have", "bought", "the tickets", "already", "buy the tickets");
  w("Emma and Sara", "they", "have", "booked", "a table", "yet", "book a table");
  w("Emma and Sara", "they", "have", "phoned", "their grandma", "just", "phone their grandma", "two minutes ago");
  w("Emma and Sara", "they", "have", "painted", "the fence", "yet", "paint the fence");
  w("Emma and Sara", "they", "have", "finished", "the project", "already", "finish the project");
  w("Emma and Sara", "they", "have", "made", "a cake", "just", "make a cake", "a moment ago");

  w("I", "I", "have", "read", "the book", "already", "read the book");
  w("I", "I", "have", "seen", "the new film", "yet", "see the new film");
  w("I", "I", "have", "eaten", "breakfast", "just", "eat breakfast", "five minutes ago");
  w("I", "I", "have", "written", "the invitations", "yet", "write the invitations");

  w("We", "we", "have", "visited", "the museum", "already", "visit the museum");
  w("We", "we", "have", "taken", "the photos", "just", "take the photos", "a minute ago");
  w("We", "we", "have", "met", "the guide", "yet", "meet the guide");
  w("We", "we", "have", "had", "lunch", "already", "have lunch");

  w("Mum", "she", "has", "cooked", "dinner", "just", "cook dinner", "two minutes ago");
  w("Mum", "she", "has", "driven", "to the shop", "yet", "drive to the shop");
  w("Mum", "she", "has", "paid", "the bills", "already", "pay the bills");
  w("Mum", "she", "has", "watered", "the plants", "yet", "water the plants");

  w("The teacher", "she", "has", "corrected", "the exams", "already", "correct the exams");
  w("The teacher", "she", "has", "opened", "the window", "just", "open the window", "a minute ago");
  w("The teacher", "she", "has", "spoken", "to the parents", "yet", "speak to the parents");

  w("My brother", "he", "has", "lost", "his keys", "just", "lose his keys", "two minutes ago");
  w("My brother", "he", "has", "ridden", "the new bike", "yet", "ride the new bike");
  w("My brother", "he", "has", "run", "ten kilometres", "already", "run ten kilometres");

  list.forEach((ex, i) => { ex.id = `pp${String(i + 1).padStart(3, "0")}`; });
  window.PP_EXERCISES = list;
})();
