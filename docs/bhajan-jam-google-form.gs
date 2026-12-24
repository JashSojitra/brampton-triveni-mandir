/**
 * Bhajan Jam registration form → Kit "Bhajan Jam alerts" list.
 *
 * When someone submits the Google registration form and says yes to updates,
 * this adds them to Kit. Kit then sends its usual "confirm your subscription" email.
 *
 * Set up (once per registration form, about 3 minutes):
 *  1. Open the Google Form in edit mode → ⋮ menu (top right) → Apps Script.
 *  2. Delete what's there, paste this whole file, click Save.
 *  3. Left sidebar → Triggers (alarm clock) → Add Trigger:
 *       function: onRegistration · event source: From form · event type: On form submit → Save.
 *  4. Google asks you to allow it. Choose the mandir account and allow.
 *
 * The form needs an email question (or "Collect email addresses" turned on), and ideally
 * a question like "Would you like to get notified about future Bhajan Jams?".
 * If there's no such question, everyone who registers is added.
 */

const KIT_FORM_ID = "10377067"; // Kit form "Bhajan Jam alerts"

function onRegistration(e) {
  const answers = {};
  e.response.getItemResponses().forEach((r) => {
    answers[r.getItem().getTitle().toLowerCase()] = String(r.getResponse());
  });

  const find = (words) => {
    const key = Object.keys(answers).find((k) => words.some((w) => k.includes(w)));
    return key ? answers[key].trim() : "";
  };

  const email = (e.response.getRespondentEmail() || find(["email", "e-mail"])).toLowerCase();
  const name = find(["first name", "name"]).split(" ")[0];
  const optIn = find(["notif", "update", "future", "alert"]);

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return;
  if (optIn && !/^(yes|y|sure|ok)/i.test(optIn)) return; // they said no

  UrlFetchApp.fetch("https://app.kit.com/forms/" + KIT_FORM_ID + "/subscriptions", {
    method: "post",
    payload: { email_address: email, first_name: name },
    muteHttpExceptions: true,
  });
}
