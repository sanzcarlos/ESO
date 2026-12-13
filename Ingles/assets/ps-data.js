"use strict";

/* 100 ejercicios de Present perfect y Past simple (1º ESO), al estilo del "Test yourself" de la Unit 4.
   - judge:  ¿es correcta la frase? Si no, se corrige (fixes[0] es la corrección modelo; el resto, variantes válidas).
   - choose: elegir la forma correcta (___ marca el hueco).
   - fill:   escribir la forma correcta del verbo entre paréntesis (___ marca el hueco). */

window.QUIZ_CFG = {
  historyKey: "eso-ingles-ps-history",
  slug: "present-perfect-past-simple",
  perfectMsg: "¡Perfecto! Distingues muy bien el present perfect y el past simple."
};

window.PP_TYPES = {
  judge: "¿Correcta o no? Corrígela",
  choose: "Elegir la forma correcta",
  fill: "Completar con el verbo"
};

window.PP_SECONDS = { judge: 40, choose: 20, fill: 30 };

(() => {
  const list = [];
  const bad = (topic, q, ...fixes) => list.push({ type: "judge", topic, q, correct: false, fixes });
  const good = (topic, q) => list.push({ type: "judge", topic, q, correct: true, fixes: [] });
  const c = (topic, q, options, answer) => list.push({ type: "choose", topic, q, options, answer });
  const f = (topic, q, ...answers) => list.push({ type: "fill", topic, q, answers });

  /* ---- Corregir: present perfect con un momento concreto del pasado (debe ser past simple) ---- */
  bad("momento concreto", "Anne has been to Brazil last year.", "Anne went to Brazil last year.", "Anne was in Brazil last year.");
  bad("momento concreto", "Have you seen Anna last week?", "Did you see Anna last week?");
  bad("momento concreto", "I have visited my grandparents yesterday.", "I visited my grandparents yesterday.");
  bad("momento concreto", "She has bought a new phone two days ago.", "She bought a new phone two days ago.");
  bad("momento concreto", "We have played tennis last Saturday.", "We played tennis last Saturday.");
  bad("momento concreto", "They have gone to the cinema yesterday.", "They went to the cinema yesterday.");
  bad("momento concreto", "Have you finished your homework yesterday?", "Did you finish your homework yesterday?");
  bad("momento concreto", "He has broken his arm last month.", "He broke his arm last month.");
  bad("momento concreto", "My brother has won a prize in 2019.", "My brother won a prize in 2019.");
  bad("momento concreto", "She has met him in 2020.", "She met him in 2020.");
  bad("momento concreto", "When has she arrived?", "When did she arrive?");
  bad("momento concreto", "What time have you got up yesterday?", "What time did you get up yesterday?");
  bad("momento concreto", "We have seen that film last night.", "We saw that film last night.");
  bad("momento concreto", "My dad has driven to work yesterday.", "My dad drove to work yesterday.");

  /* ---- Corregir: forma del verbo / auxiliar ---- */
  bad("participio", "I have never went to London.", "I have never been to London.", "I have never gone to London.");
  bad("participio", "Have you ever ate sushi?", "Have you ever eaten sushi?");
  bad("participio", "She has wrote an email.", "She has written an email.");
  bad("participio", "I have went to the shop.", "I have gone to the shop.", "I went to the shop.");
  bad("participio", "I haven't see her yet.", "I haven't seen her yet.");
  bad("participio", "She has already did her homework.", "She has already done her homework.");
  bad("participio", "Have you already eat lunch?", "Have you already eaten lunch?");
  bad("have / has", "He have lived here for five years.", "He has lived here for five years.");
  bad("have / has", "I has lost my keys.", "I have lost my keys.");
  bad("have / has", "They has finished the project.", "They have finished the project.");
  bad("past simple", "We didn't saw the match yesterday.", "We didn't see the match yesterday.");
  bad("past simple", "Did you went to school yesterday?", "Did you go to school yesterday?");
  bad("past simple", "They didn't finished the test.", "They didn't finish the test.");
  bad("past simple", "Did she has a good time last night?", "Did she have a good time last night?");

  /* ---- Corregir: for / since ---- */
  bad("for / since", "We have lived here since five years.", "We have lived here for five years.");
  bad("for / since", "He lived in Madrid since 2018.", "He has lived in Madrid since 2018.");

  /* ---- Correctas ---- */
  good("past simple", "Did you speak to the teacher yesterday?");
  good("present perfect", "Have you ever ridden a horse?");
  good("present perfect", "I've read this book three times.");
  good("present perfect", "My brother's 18. He has been to Dublin three times.");
  good("past simple", "She lost her phone yesterday.");
  good("present perfect", "We have lived here for ten years.");
  good("past simple", "They went to Italy last summer.");
  good("present perfect", "I haven't seen my cousins since July.");
  good("past simple", "He broke his leg two years ago.");
  good("present perfect", "Have you ever been to Scotland?");
  good("past simple", "Did you watch TV last night?");
  good("present perfect", "She has just finished her homework.");
  good("past simple", "I had a great holiday last year.");
  good("present perfect", "He has never eaten Indian food.");
  good("past simple", "We visited the museum on Sunday.");
  good("present perfect", "Has your sister tidied her room yet?");
  good("past simple", "My parents bought a house in 2015.");
  good("present perfect", "Tom has had that bike for two years.");
  good("past simple", "Did they win the match last week?");
  good("present perfect", "I have already done my homework.");

  /* ---- Elegir ---- */
  c("momento concreto", "I ___ to the dentist last week.", ["went", "have been"], "went");
  c("momento concreto", "We ___ a great film yesterday.", ["watched", "have watched"], "watched");
  c("momento concreto", "She ___ her phone on Monday.", ["lost", "has lost"], "lost");
  c("momento concreto", "My uncle ___ to Mexico in 2018.", ["travelled", "has travelled"], "travelled");
  c("momento concreto", "When ___ you buy that jacket?", ["did", "have"], "did");
  c("momento concreto", "They ___ the match two days ago.", ["won", "have won"], "won");
  c("momento concreto", "He ___ his arm last month.", ["broke", "has broken"], "broke");
  c("momento concreto", "___ you speak to Sara last night?", ["Did", "Have"], "Did");

  c("experiencia", "I ___ my leg twice.", ["have broken", "broke"], "have broken");
  c("experiencia", "She ___ never ___ a horse.", ["has / ridden", "did / ride"], "has / ridden");
  c("experiencia", "___ you ever ___ in a film?", ["Have / appeared", "Did / appear"], "Have / appeared");
  c("experiencia", "We ___ to Scotland three times.", ["have been", "went"], "have been");
  c("experiencia", "He ___ that book twice.", ["has read", "read yesterday"], "has read");
  c("experiencia", "I ___ never ___ a famous person.", ["have / met", "did / meet"], "have / met");

  c("hasta ahora", "Helen ___ a doctor for ten years.", ["has been", "was"], "has been");
  c("hasta ahora", "We ___ friends since we were kids.", ["have been", "were"], "have been");
  c("hasta ahora", "I ___ this phone since January.", ["have had", "had"], "have had");
  c("hasta ahora", "She ___ here for three years.", ["has lived", "lived"], "has lived");

  c("resultado ahora", "She ___ her textbook. She can't study.", ["has lost", "lost last week"], "has lost");
  c("resultado ahora", "Oh no! I ___ my keys!", ["have lost", "lost yesterday"], "have lost");
  c("resultado ahora", "He ___ his leg, so he can't play.", ["has broken", "broke last year"], "has broken");

  c("pasado o presente", "I ___ the book last year.", ["read", "have read"], "read");
  c("pasado o presente", "She ___ just ___ the room.", ["has / cleaned", "did / clean"], "has / cleaned");
  c("pasado o presente", "My parents ___ married in 1998.", ["got", "have got"], "got");
  c("pasado o presente", "___ you ever ___ Indian food?", ["Have / eaten", "Did / eaten"], "Have / eaten");
  c("pasado o presente", "We ___ at home last night.", ["stayed", "have stayed"], "stayed");
  c("pasado o presente", "She ___ already ___ her homework.", ["has / done", "did / done"], "has / done");
  c("pasado o presente", "I ___ him this morning, and I haven't seen him since.", ["saw", "have seen"], "saw");
  c("pasado o presente", "How long ___ you ___ your guitar?", ["have / had", "did / had"], "have / had");

  /* ---- Completar ---- */
  f("past simple", "I ___ (see) that film last night.", "saw");
  f("past simple", "We ___ (go) to the beach last Sunday.", "went");
  f("past simple", "She ___ (not / eat) breakfast yesterday.", "didn't eat", "did not eat");
  f("past simple", "They ___ (visit) their grandma last weekend.", "visited");
  f("past simple", "My sister ___ (win) a prize in 2020.", "won");
  f("past simple", "She ___ (lose) her keys yesterday.", "lost");
  f("past simple", "He ___ (buy) a new bike two days ago.", "bought");
  f("past simple", "They ___ (arrive) at nine o'clock yesterday.", "arrived");
  f("past simple", "My brother ___ (break) his arm last year.", "broke");
  f("past simple", "We ___ (not / play) football last Friday.", "didn't play", "did not play");
  f("past simple", "She ___ (take) the photos on holiday last summer.", "took");
  f("past simple", "Did she ___ (have) a good time at the party?", "have");
  f("past simple", "Did you ___ (watch) the match last night?", "watch");

  f("present perfect", "He ___ (live) in Madrid since 2018.", "has lived", "'s lived");
  f("present perfect", "I ___ (never / be) to Scotland.", "have never been", "'ve never been");
  f("present perfect", "We ___ (know) each other for three years.", "have known", "'ve known");
  f("present perfect", "Have you ever ___ (ride) a horse?", "ridden");
  f("present perfect", "I ___ (not / see) Tom since Monday.", "haven't seen", "have not seen");
  f("present perfect", "It ___ (rain) all week.", "has rained", "'s rained");
  f("present perfect", "I ___ (write) three emails today.", "have written", "'ve written");
  f("present perfect", "She ___ (not / finish) her homework yet.", "hasn't finished", "has not finished");

  list.forEach((ex, i) => { ex.id = `ps${String(i + 1).padStart(3, "0")}`; });
  window.PP_EXERCISES = list;
})();
