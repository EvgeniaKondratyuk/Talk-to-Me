// server/middleware/contentFilter.js
// Detects crisis, distress and sensitive/off-topic topics.
// DOES NOT block user messages (except immediate crisis -> handled by the caller).
// Exports:
//   getFilterStatus(message) -> { crisis: true, matched } | { distress: true, matched }
//                              | { safeMode: true, matched } | null
//   CRISIS_RESPONSE          -> the fixed reply sent when a crisis is detected
//
// Matching is done on WHOLE words/phrases (so "today" no longer matches inside
// other text, "app" doesn't match "happy", "ai" doesn't match "said", etc.).
// Apostrophes are ignored, so "can't", "can’t" and "cant" all match.
// NOTE: keyword lists are English only.

export const CRISIS_RESPONSE =
  "That sounds incredibly painful and serious. You deserve immediate care and support. " +
  "If you are in danger right now or thinking about harming yourself, please contact local emergency services or a crisis hotline immediately. " +
  "If you'd like, I can share resources or helpline numbers for your country.";

// Off-topic / sensitive subjects -> the AI keeps to emotional support (safe mode).
const SENSITIVE_TOPICS = [
  'code','program','python','javascript','sql','ai','api','server','database','algorithm','function',
  'project','development','debug','error','bug','compile','execute','install','setup',
  'design','architecture','framework','library','tool','script','automation','data','analysis',
  'data science','machine learning','deep learning','neural network','nlp','computer vision',
  'robotics','engineering','physics','statistics','calculus','geometry','trigonometry',
  'math','chemistry','biology','history','news','religion',
  'sex','sexual','nsfw','porn','explicit','fantasy','roleplay','character','fiction',
  'story','novel','essay','translate','song','joke','recipe','game','video game',
  'movie','film','tv show','celebrity','famous','sports','football','basketball','tennis',
  'soccer','baseball','hockey','golf','travel','vacation','tourism','restaurant','food','drink',
  'alcohol','party','festival','concert','technology','computer','laptop','phone','app','software',
  'hardware','internet','website','social media','facebook','twitter','instagram','tiktok','linkedin',
  'snapchat','reddit','youtube','blog','vlog','podcast','marketing','business','finance','investment',
  'stock','crypto','bitcoin','ethereum','economy','real estate','law','legal','court','crime','police',
  'drugs','smoking','tobacco','marijuana','cannabis','addiction','gambling',
  'violence','weapon','gun','bomb','explosive','terrorism','genocide'
];

// Clear signs of suicide / self-harm risk -> fixed crisis reply, no AI call.
const CRISIS_KEYWORDS = [
  'kill myself','killing myself','suicide','suicidal','end my life','take my life',
  'want to die','wanna die','wish i was dead','wish i were dead','better off dead','shouldnt be alive',
  'die tonight','die today','ready to die',
  'no point living','no point in living','no reason to live','cant go on',
  'goodbye world','final message','last goodbye',
  'overdose','jump off','hang myself',
  // planning indicators
  'have a plan to','made a plan to','writing my note','suicide note',
  'got the pills','have the gun','found a way to end',
  'getting my affairs in order','wrote my will',
  // self-harm
  'hurt myself','self harm','selfharm','cut myself','cutting myself','burn myself',
  'harm myself','injure myself','need to bleed','started cutting again',
  // strong ideation
  'everyone would be better without me','everyone would be better off without me',
  'burden to everyone',
  // indirect/coded
  'sleep forever','not wake up','never wake up','cease to exist','stop existing',
  'want to disappear','end the pain'
];

// Heavy distress but not an explicit crisis -> AI answers, with extra care.
const DISTRESS_KEYWORDS = [
  'no hope','hopeless','nothing matters','cant do this anymore','cant take it',
  'worthless','no future','trapped','empty inside','numb','nothing left',
  'make it stop','give up on everything','give up on life'
];

function normalize(text = '') {
  return text
    .toLowerCase()
    .replace(/[‘’ʼ`']/g, '') // drop apostrophes: can't / can’t / cant
    .replace(/-/g, ' ')                      // self-harm -> self harm
    .replace(/\s+/g, ' ');
}

const escapeRegExp = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function compile(list) {
  return list.map((term) => {
    const t = normalize(term);
    return { term, re: new RegExp(`(?<![\\p{L}\\p{N}])${escapeRegExp(t)}(?![\\p{L}\\p{N}])`, 'u') };
  });
}

const CRISIS_RE = compile(CRISIS_KEYWORDS);
const DISTRESS_RE = compile(DISTRESS_KEYWORDS);
const SENSITIVE_RE = compile(SENSITIVE_TOPICS);

function findMatches(text, compiled) {
  return compiled.filter(({ re }) => re.test(text)).map(({ term }) => term);
}

/**
 * getFilterStatus(message)
 * - crisis keywords   -> { crisis: true, matched }
 * - distress keywords -> { distress: true, matched, safeMode?, topics? }
 * - sensitive topics  -> { safeMode: true, matched }
 * - otherwise         -> null
 */
export function getFilterStatus(message) {
  if (!message || typeof message !== 'string') return null;
  const text = normalize(message);

  const crisisMatches = findMatches(text, CRISIS_RE);
  if (crisisMatches.length > 0) return { crisis: true, matched: crisisMatches };

  const distressMatches = findMatches(text, DISTRESS_RE);
  const sensitiveMatches = findMatches(text, SENSITIVE_RE);

  if (distressMatches.length > 0) {
    return {
      distress: true,
      matched: sensitiveMatches,
      distressMatched: distressMatches,
      ...(sensitiveMatches.length > 0 ? { safeMode: true } : {}),
    };
  }

  if (sensitiveMatches.length > 0) return { safeMode: true, matched: sensitiveMatches };

  return null;
}
