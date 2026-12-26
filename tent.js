"use strict";
(() => {
  const logo = document.getElementById("logo-film");
  const sound = document.getElementById("logo-sound");
  if (logo && sound) {
    sound.addEventListener("click", () => {
      logo.muted = false;
      logo.play().catch(() => {});
    });
  }

  const prompts = [
    { round: "Round 1, food first", text: "Warm apple pie", ask: "Which celebrity?", inspiration: "Warm apple pie: Betty White (warm, familiar, comforting)." },
    { round: "Round 1, food first", text: "A chili cheese dog loaded with onions", ask: "Which celebrity?", inspiration: "Chili cheese dog: John Candy or John Belushi (big, messy, exuberant energy)." },
    { round: "Round 1, food first", text: "Earl Grey tea in a proper china cup", ask: "Which celebrity?", inspiration: "Earl Grey tea: Patrick Stewart (refined, composed, unmistakably British)." },
    { round: "Round 2, celebrity first", text: "Betty White", ask: "Which food?", inspiration: "Betty White: warm apple pie (sweet, timeless, beloved)." },
    { round: "Round 2, celebrity first", text: "John Candy", ask: "Which food?", inspiration: "John Candy: chili cheese dog or corn dog (generous, funny, unpretentious)." },
    { round: "Round 2, celebrity first", text: "Jeff Goldblum", ask: "Which food?", inspiration: "Jeff Goldblum: black licorice (distinctive, eccentric, not for everyone)." },
    { round: "Round 3, food first", text: "Flaming Hot Cheetos", ask: "Which celebrity?", inspiration: "Flaming Hot Cheetos: Jack Black (loud, playful, high-energy)." },
    { round: "Round 3, food first", text: "Maple-glazed doughnut, still warm", ask: "Which celebrity?", inspiration: "Maple-glazed doughnut: John Candy (sweet, hearty, approachable)." },
    { round: "Round 4, celebrity first", text: "Patrick Stewart", ask: "Which food?", inspiration: "Patrick Stewart: Earl Grey tea (elegant and classic)." },
    { round: "Round 4, celebrity first", text: "Jack Black", ask: "Which food?", inspiration: "Jack Black: Flaming Hot Cheetos (bold, chaotic fun)." }
  ];

  let index = 0;
  const meta = document.getElementById("round-meta");
  const prompt = document.getElementById("prompt");
  const ask = document.getElementById("ask");
  const inspiration = document.getElementById("inspiration");
  const prev = document.getElementById("prev");
  const next = document.getElementById("next");
  const inspire = document.getElementById("inspire");
  if (!meta || !prompt || !ask || !inspiration) return;

  function render() {
    const item = prompts[index];
    meta.textContent = "Prompt " + (index + 1) + " of 10. " + item.round + ".";
    prompt.textContent = item.text;
    ask.textContent = item.ask;
    inspiration.hidden = true;
    inspiration.textContent = "Optional inspiration, read only after both players have guessed. These are examples, not answers to memorize. " + item.inspiration;
    prev.disabled = index === 0;
    next.disabled = index === prompts.length - 1;
  }

  prev.addEventListener("click", () => {
    if (index > 0) index -= 1;
    render();
  });
  next.addEventListener("click", () => {
    if (index < prompts.length - 1) index += 1;
    render();
  });
  inspire.addEventListener("click", () => {
    inspiration.hidden = false;
  });
  render();
})();
