"use strict";

/* 100 ejercicios de vocabulario (1º ESO), al estilo del "Vocabulary test" de la Unit 4.
   - vowels:   completar las partes del cuerpo con las vocales que faltan (cada _ es un grupo de vocales).
   - health:   completar la frase con una palabra del recuadro (problemas de salud).
   - compound: completar el sustantivo compuesto (___ marca la palabra que falta). */

window.QUIZ_CFG = {
  historyKey: "eso-ingles-vx-history",
  slug: "vocabulary-exercises",
  perfectMsg: "¡Perfecto! Dominas el vocabulario de cuerpo y salud."
};

window.PP_TYPES = {
  vowels: "Partes del cuerpo (vocales)",
  health: "Problemas de salud",
  compound: "Sustantivos compuestos"
};

window.PP_SECONDS = { vowels: 20, health: 30, compound: 20 };

(() => {
  const list = [];

  /* ---- Partes del cuerpo: se quitan los grupos de vocales ---- */
  const BODY = [
    "ankle", "elbow", "shoulder", "stomach", "forehead", "throat", "thumb", "wrist", "thigh", "finger",
    "mouth", "cheek", "chest", "chin", "knee", "heel", "jaw", "hip", "calf", "back",
    "hand", "head", "foot", "neck", "nose", "face", "leg", "arm", "toe", "ear"
  ];
  for (const word of BODY) {
    const groups = word.match(/[aeiou]+/g);
    const q = word.replace(/[aeiou]+/g, "_");
    list.push({
      type: "vowels", topic: "Parts of the body", q,
      answers: [word, groups.join(""), groups.join(" "), groups.join(",")]
    });
  }

  /* ---- Problemas de salud: recuadro con 7 palabras ---- */
  const POOL = ["ache", "bruise", "broken", "cold", "cough", "cut", "flu", "headache", "hurt", "injured",
    "pain", "scratch", "sore", "sprain", "sprained", "swollen", "temperature", "virus"];
  let n = 0;
  /* Palabras que pueden confundirse entre sí: nunca van juntas en un recuadro */
  const GROUPS = [
    ["ache", "pain", "hurt", "headache", "sore", "injured"],
    ["cold", "flu", "virus", "cough", "temperature"],
    ["bruise", "cut", "scratch", "sprain", "sprained", "broken", "swollen", "injured"],
    ["sore", "swollen", "sprained", "broken", "injured"]
  ];
  const hp = (q, ...answers) => {
    const clash = new Set(GROUPS.filter((g) => answers.some((a) => g.includes(a))).flat());
    const bank = [answers[0]];
    for (let k = 0; k < POOL.length * 2 && bank.length < 7; k++) {
      const w = POOL[(n * 5 + 3 + k) % POOL.length];
      if (!clash.has(w) && !bank.includes(w)) bank.push(w);
    }
    n++;
    list.push({ type: "health", topic: "Health problems", q, answers, bank: bank.sort() });
  };

  hp("It's winter and I've got a runny nose. I think I've got a ___.", "cold");
  hp("My little sister coughs all night. She has a bad ___.", "cough");
  hp("My legs feel very ___ after the football match. I can hardly walk.", "sore");
  hp("He fell off his bike and has a deep ___ on his knee. It's bleeding.", "cut");
  hp("The doctor says it's a ___, so you don't need antibiotics. Just rest.", "virus");
  hp("I've got a ___ because I stared at the screen for hours.", "headache");
  hp("I twisted my wrist playing tennis. The doctor says it's ___.", "sprained");
  hp("He fell from the tree and his arm is ___. He needs a plaster cast.", "broken");
  hp("I have a lot of ___ in my back. I can't move.", "pain");
  hp("Where does it ___? — My foot.", "hurt", "ache");
  hp("She has a high ___ and she feels hot and tired.", "temperature");
  hp("The cat made a small ___ on my hand. It isn't deep.", "scratch");
  hp("I'm hot, cold and tired, and everything aches. I think I've got the ___.", "flu");
  hp("I hit my knee on the table. Now it's purple. It's a ___.", "bruise");
  hp("After the accident, the driver was badly ___.", "injured", "hurt");
  hp("I have a dull ___ in my shoulder after swimming.", "ache", "pain");
  hp("Her face is ___ because of the bee sting.", "swollen");
  hp("Everyone in my class has got the ___ this week. We all have a fever.", "flu");
  hp("I've got a sore throat and a runny nose. It's only a ___, not the flu.", "cold");
  hp("The doctor says it isn't broken, just a bad ___.", "sprain");
  hp("My brother fell off his skateboard and his wrist is ___. He needs an X-ray.", "broken");
  hp("I can't sleep because of my ___. Sorry for coughing!", "cough");
  hp("Drink hot tea if you have a ___ throat.", "sore");
  hp("You have a high ___. Your forehead is very hot.", "temperature");
  hp("The nurse cleaned the ___ on my arm and put a plaster on it.", "cut");
  hp("I have a terrible ___. Can I have an aspirin?", "headache");
  hp("Does your foot ___ when you walk?", "hurt", "ache");
  hp("She has a ___ on her arm: it's black and blue.", "bruise");
  hp("The dog gave me a small ___ on my leg. It's not deep.", "scratch");
  hp("There is a lot of ___ in my knee when I run.", "pain");
  hp("Wash your hands: it's a ___ that spreads very easily.", "virus");
  hp("My ankle is red and ___ after the fall.", "swollen");
  hp("The skier was badly ___ and went to hospital.", "injured", "hurt");
  hp("His nose is red and he's sneezing. He's got a ___.", "cold");
  hp("I have a dull ___ in my back after sitting all day.", "ache", "pain");

  /* ---- Sustantivos compuestos ---- */
  const cn = (_group, q, ...answers) => list.push({ type: "compound", topic: "Compound nouns", q, answers });

  cn("wheelchair", "If you can't walk, we'll find you a wheel___.", "chair");
  cn("wheelchair", "My grandfather can't walk, so he uses a ___chair.", "wheel");
  cn("wheelchair", "He broke his leg and came to school in a wheel___.", "chair");
  cn("wheelchair", "The hospital has special doors for people in a ___chair.", "wheel");

  cn("first-aid kit", "Somebody has had an accident. Where's the first-aid ___?", "kit");
  cn("first-aid kit", "We always take a first-___ kit on school trips.", "aid");
  cn("first-aid kit", "There are plasters and bandages in the first-aid ___.", "kit");
  cn("first-aid kit", "Is there a ___-aid kit in the car?", "first");

  cn("food poisoning", "She ate something bad and now she's got food ___.", "poisoning");
  cn("food poisoning", "Don't eat that old chicken. You could get ___ poisoning.", "food");
  cn("food poisoning", "Fish left in the sun can cause food ___.", "poisoning");
  cn("food poisoning", "He was sick all night. The doctor says it's ___ poisoning.", "food");

  cn("painkiller", "Take a pain___ if your back hurts.", "killer");
  cn("painkiller", "I've got a headache. Have you got a ___killer?", "pain");
  cn("painkiller", "The pharmacist gave me a pain___ for my toothache.", "killer");
  cn("painkiller", "Take a ___killer and you'll feel better soon.", "pain");

  cn("sunburn", "Don't stay on the beach for a long time. You could get sun___.", "burn");
  cn("sunburn", "Put on sun cream or you'll get ___burn.", "sun");
  cn("sunburn", "My shoulders are red and sore. It's sun___.", "burn");
  cn("sunburn", "Her nose is red because of ___burn.", "sun");

  cn("health centre", "My neighbour is a doctor at the ___ centre down the road.", "health");
  cn("health centre", "We went to the health ___ to see the nurse.", "centre", "center");
  cn("health centre", "The health ___ is open from nine to six.", "centre", "center");
  cn("health centre", "My mum works at the ___ centre. She is a nurse.", "health");

  cn("heart disease", "No exercise can cause heart ___.", "disease");
  cn("heart disease", "Eating too much fat can cause ___ disease.", "heart");
  cn("heart disease", "Many older people have heart ___.", "disease");

  cn("nosebleed", "I've got a nose___. I need a tissue.", "bleed");
  cn("nosebleed", "He had a ___bleed after the ball hit his face.", "nose");
  cn("nosebleed", "Lean forward if you have a nose___.", "bleed");

  cn("waiting room", "Please sit in the waiting ___ until the doctor calls you.", "room");
  cn("waiting room", "There were a lot of people in the ___ room.", "waiting");
  cn("waiting room", "The doctor's ___ room has magazines and a TV.", "waiting");

  cn("black eye", "The ball hit me in the face and now I have a black ___.", "eye");
  cn("black eye", "He got a ___ eye after the fight.", "black");

  list.forEach((ex, i) => { ex.id = `vx${String(i + 1).padStart(3, "0")}`; });
  window.PP_EXERCISES = list;
})();
