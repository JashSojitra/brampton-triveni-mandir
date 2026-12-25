/**
 * Bhajan Jam RSVP forms → Kit "Bhajan Jam alerts" list. One script for every form, now and later.
 *
 * Every 15 minutes it looks at all Google Forms in this account with "Bhajan" in the title,
 * and anyone who answered "Yes" to the notifications question is added to Kit
 * (Kit sends them its usual "confirm your subscription" email).
 *
 * For each new Bhajan Jam: open the form "TEMPLATE – Bhajan Jam RSVP", ⋮ → Make a copy,
 * keep "Bhajan" in the new title, change the date and details. Nothing else to set up.
 *
 * Lives in the mandir's Google account (info@trivenimandir.ca). Run setup() once.
 */

const KIT_FORM_ID = "10377067"; // Kit form "Bhajan Jam alerts"
const TEMPLATE_TITLE = "TEMPLATE – Bhajan Jam RSVP (make a copy for each jam)";

/** Run once: builds the template form, starts the 15-minute check, and skips responses that came in before today. */
function setup() {
  const props = PropertiesService.getScriptProperties();
  let templateId = props.getProperty("templateId");
  if (!templateId) {
    templateId = createTemplate_().getId();
    props.setProperty("templateId", templateId);
  }
  // Forms that already exist: only responses from now on (their past sign-ups were imported already).
  const now = String(Date.now());
  bhajanForms_().forEach((id) => {
    if (!props.getProperty("seen_" + id)) props.setProperty("seen_" + id, now);
  });
  ScriptApp.getProjectTriggers().forEach((t) => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger("checkForms").timeBased().everyMinutes(15).create();
  Logger.log("Template form: " + FormApp.openById(templateId).getEditUrl());
}

/** Runs every 15 minutes. */
function checkForms() {
  const props = PropertiesService.getScriptProperties();
  const templateId = props.getProperty("templateId");
  bhajanForms_().forEach((id) => {
    if (id === templateId) return;
    let form;
    try { form = FormApp.openById(id); } catch (e) { return; } // no edit access
    const since = Number(props.getProperty("seen_" + id) || 0); // 0 = a new form: take all its responses
    let latest = since;
    form.getResponses(since ? new Date(since) : undefined).forEach((r) => {
      const t = r.getTimestamp().getTime();
      if (t <= since) return;
      addToKit_(r);
      latest = Math.max(latest, t);
    });
    props.setProperty("seen_" + id, String(latest || Date.now()));
  });
}

function bhajanForms_() {
  const ids = [];
  const files = DriveApp.searchFiles('mimeType = "application/vnd.google-apps.form" and title contains "Bhajan" and trashed = false');
  while (files.hasNext()) ids.push(files.next().getId());
  return ids;
}

function addToKit_(response) {
  const answers = {};
  response.getItemResponses().forEach((r) => {
    answers[r.getItem().getTitle().toLowerCase()] = String(r.getResponse());
  });
  const find = (words) => {
    const keys = Object.keys(answers);
    const key = keys.find((k) => words.includes(k)) ?? keys.find((k) => words.some((w) => k.includes(w)));
    return key === undefined ? null : answers[key].trim();
  };
  const optIn = find(["notif", "updates", "upcoming bhajan"]);
  if (!optIn || !/^yes/i.test(optIn)) return; // only people who said yes
  const email = (response.getRespondentEmail() || find(["email", "e-mail"]) || "").toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return;
  const name = (find(["name"]) || "").split(/\s+/)[0];
  UrlFetchApp.fetch("https://app.kit.com/forms/" + KIT_FORM_ID + "/subscriptions", {
    method: "post",
    payload: { email_address: email, first_name: name },
    muteHttpExceptions: true,
  });
}

function createTemplate_() {
  const form = FormApp.create(TEMPLATE_TITLE);
  form.setDescription("RSVP Form");
  form.addTextItem().setTitle("Name").setRequired(true);
  form.addTextItem().setTitle("Number of people attending").setRequired(true)
    .setValidation(FormApp.createTextValidation().requireWholeNumber().setHelpText("Enter a number, like 2").build());
  form.addTextItem().setTitle("Email").setRequired(true)
    .setValidation(FormApp.createTextValidation().requireTextIsEmail().setHelpText("Enter an email like name@example.com").build());
  form.addMultipleChoiceItem().setTitle("Would you like to be notified about upcoming Bhajan Jams via email?")
    .setChoiceValues(["Yes", "No"]).setRequired(true);
  return form;
}
