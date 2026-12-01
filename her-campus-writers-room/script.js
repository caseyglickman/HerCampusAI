const phaseSelect = document.getElementById("draft-phase");
const phaseHint = document.getElementById("phase-hint");
const draftInput = document.getElementById("draft-text");
const titleInput = document.getElementById("story-title");
const wordCount = document.getElementById("word-count");
const reviewButton = document.getElementById("review-button");
const feedbackSection = document.getElementById("feedback-section");
const feedbackGrid = document.getElementById("feedback-grid");
const feedbackSummary = document.getElementById("feedback-summary");

const phaseHints = {
  1: "Big-picture reporting feedback",
  2: "Structure, clarity and storytelling",
  3: "Final checks before your editor"
};

phaseSelect.addEventListener("change", () => {
  phaseHint.textContent = phaseHints[phaseSelect.value];
});

draftInput.addEventListener("input", updateWordCount);

function updateWordCount() {
  const words = draftInput.value.trim().match(/\S+/g) || [];
  wordCount.textContent = `${words.length} ${words.length === 1 ? "word" : "words"}`;
}

document.getElementById("clear-button").addEventListener("click", () => {
  draftInput.value = "";
  titleInput.value = "";
  updateWordCount();
  draftInput.focus();
});

document.getElementById("back-button").addEventListener("click", () => {
  document.querySelector(".workspace").scrollIntoView({ behavior: "smooth" });
  draftInput.focus();
});

reviewButton.addEventListener("click", () => {
  const draft = draftInput.value.trim();
  if (!draft) {
    draftInput.focus();
    draftInput.setCustomValidity("Paste your draft here before requesting feedback.");
    draftInput.reportValidity();
    draftInput.addEventListener("input", () => draftInput.setCustomValidity(""), { once: true });
    return;
  }

  reviewButton.disabled = true;
  reviewButton.querySelector("span:first-child").textContent = "Reviewing your draft...";
  // This short delay makes the prototype feel like an editing workflow.
  window.setTimeout(() => {
    const phase = Number(phaseSelect.value);
    const title = titleInput.value.trim();
    const wordTotal = (draft.match(/\S+/g) || []).length;
    const cards = buildFeedback(phase, draft);

    feedbackSummary.textContent =
      `${title ? `For “${title}” · ` : ""}${wordTotal} words · ${phase === 1 ? "Rough draft" : phase === 2 ? "Second draft" : "Final draft"} review. These are illustrative demo prompts, not AI-generated reporting judgments.`;

    feedbackGrid.innerHTML = cards.map(card => `
      <article class="feedback-card">
        <span class="card-kicker">${escapeHtml(card.kicker)}</span>
        <h3>${escapeHtml(card.heading)}</h3>
        <p>${escapeHtml(card.description)}</p>
        <ul>${card.questions.map(q => `<li>${escapeHtml(q)}</li>`).join("")}</ul>
      </article>
    `).join("");

    feedbackSection.hidden = false;
    reviewButton.disabled = false;
    reviewButton.querySelector("span:first-child").textContent = "Get editorial feedback";
    feedbackSection.scrollIntoView({ behavior: "smooth", block: "start" });
  }, 550);
});

function buildFeedback(phase, draft) {
  const lower = draft.toLowerCase();
  const hasNumbers = /\d|%|\$/.test(draft);
  const hasQuotes = /["“”]/.test(draft);
  const hasAttribution = /\b(according to|said|says|told|spokesperson|professor|research)\b/i.test(draft);
  const hasNutGrafCue = /\b(why|because|impact|means|matters|however)\b/i.test(draft);

  if (phase === 1) {
    return [
      {
        kicker: "Reporting opportunity",
        heading: "Add context, not just background.",
        description: "A reader may need more information to understand how this issue developed and why it matters now.",
        questions: [
          "What is the history behind this issue? Is there a policy, event or local decision that helps explain the current situation?",
          "What reliable data could show the scale of the issue or how it has changed over time?",
          hasNumbers ? "You include numbers. Where do they come from, what period do they cover and what do they actually measure?" : "Could public data, a study or a records request help quantify the issue?",
          "What context would a reader unfamiliar with this campus or community need?"
        ]
      },
      {
        kicker: "Sources and perspectives",
        heading: "Who else should be part of this story?",
        description: "Strong reporting makes room for people affected by an issue, people with relevant expertise and those responsible for decisions.",
        questions: [
          hasQuotes ? "Do your quoted sources represent different experiences or mostly reinforce one perspective?" : "Whose first-hand experience could help readers understand this issue?",
          "Have you spoken with someone directly affected, not only people who speak about the issue professionally?",
          "Who has the authority to explain or respond to the decisions in your story?",
          "What perspective might challenge the assumptions in your current framing?"
        ]
      },
      {
        kicker: "Evidence check",
        heading: "Separate what you know from what you still need to verify.",
        description: "Look for statements that need documentation, attribution or another source before publication.",
        questions: [
          hasAttribution ? "Are the key claims attributed clearly, and have important claims been independently corroborated?" : "Which factual claims need a named source, document or dataset?",
          "What primary documents, public records or original research could strengthen the story?",
          "Are you making a causal claim when your reporting only establishes a connection?",
          "What is the most important unanswered question a reader would still have?"
        ]
      },
      {
        kicker: "Story focus",
        heading: "Make the central question sharper.",
        description: "Before adding more material, make sure each reporting step serves the story you are trying to tell.",
        questions: [
          "Can you summarize the story's central question in one sentence?",
          "What is new, surprising or especially consequential about this story right now?",
          "Which details are essential to the reader's understanding, and which might distract?",
          "What would you need to learn to feel confident that the story is ready for an editor?"
        ]
      }
    ];
  }

  if (phase === 2) {
    return [
      {
        kicker: "Structure",
        heading: "Does the story unfold in the right order?",
        description: "Think about what readers need to know first, what can wait and where the story changes direction.",
        questions: [
          "Does the opening establish the most compelling news or human stakes?",
          "Does each section build on the information before it?",
          "Is there a paragraph that repeats an earlier point or interrupts the story's momentum?",
          "Would moving a key explanation or source higher help readers follow the story?"
        ]
      },
      {
        kicker: "Clarity and detail",
        heading: "Where might readers need more explanation?",
        description: "A second draft is a good time to identify gaps that were easy to miss while reporting.",
        questions: [
          "Are specialized terms, policies or processes explained in plain language?",
          "Where would a concrete example, scene or specific detail make an abstract point easier to understand?",
          hasNutGrafCue ? "Does the story clearly explain why this issue matters beyond the people quoted?" : "Is there a clear paragraph explaining why this story matters to readers?",
          "What information might a reader unfamiliar with the subject misunderstand?"
        ]
      },
      {
        kicker: "Reporting depth",
        heading: "Have you followed the important leads?",
        description: "Use the second draft to identify where the reporting needs one more call, document or follow-up.",
        questions: [
          "Which important statement relies on only one source?",
          "Did an interview raise a question that you have not yet followed up on?",
          "Have you given people or institutions criticized in the story a meaningful opportunity to respond?",
          "What evidence supports the most consequential claims?"
        ]
      },
      {
        kicker: "Voice and balance",
        heading: "Does the story let the evidence lead?",
        description: "A strong point of view comes from clear reporting and fair representation, not assumptions.",
        questions: [
          "Are you distinguishing a source's opinion from independently established facts?",
          "Does the story represent meaningful differences in experience or expertise?",
          "Are any descriptions or transitions unintentionally loaded or judgmental?",
          "Does the ending leave readers with a useful takeaway rather than simply repeating the opening?"
        ]
      }
    ];
  }

  return [
    {
      kicker: "Accuracy",
      heading: "Can every important detail be defended?",
      description: "Before publication, check names, titles, dates, figures, quotations and the documents behind key claims.",
      questions: [
        "Have you verified the spelling and current titles of every person and organization?",
        "Do statistics include a clear source, timeframe and explanation of what is being counted?",
        "Have quotations been checked against recordings, notes or transcripts?",
        "Are links, study titles and document references accurate and accessible?"
      ]
    },
    {
      kicker: "Fairness",
      heading: "Have you represented sources responsibly?",
      description: "A final read should catch missing responses, unclear attribution and claims that go beyond the evidence.",
      questions: [
        "Have subjects of criticism had a fair opportunity to respond?",
        "Is it clear who is making each claim and what evidence supports it?",
        "Have you included relevant context that could materially change how a reader interprets the story?",
        "Does the story avoid implying more certainty than your reporting supports?"
      ]
    },
    {
      kicker: "Readability",
      heading: "Can readers follow every paragraph?",
      description: "Read the story as someone encountering the subject for the first time.",
      questions: [
        "Are acronyms and technical terms explained on first reference?",
        "Are transitions clear, and does every paragraph have a reason to be there?",
        "Are there sentences that are too long, vague or repetitive?",
        "Does the headline accurately reflect what the story establishes?"
      ]
    },
    {
      kicker: "Final editor check",
      heading: "What still needs a human decision?",
      description: "Some questions require your editor, your reporting notes or a fresh conversation — not an automated tool.",
      questions: [
        "Is there any unresolved fact, legal concern or sensitive detail that should be discussed with an editor?",
        "Are you comfortable explaining how you reported and verified the story's central claims?",
        "Does the story meet your publication's current style and sourcing requirements?",
        "What is the one remaining change that would most improve the reader's understanding?"
      ]
    }
  ];
}

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, character => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);
}
