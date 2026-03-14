const express = require('express');
const dns = require('dns');
const { promisify } = require('util');
const validator = require('validator');

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3464;
const resolveMx = promisify(dns.resolveMx);

// Disposable email domains (top ~500 most common)
const DISPOSABLE_DOMAINS = new Set([
  'mailinator.com', 'guerrillamail.com', 'guerrillamailblock.com', 'tempmail.com',
  'temp-mail.org', 'throwaway.email', 'yopmail.com', 'sharklasers.com',
  'guerrillamail.de', 'guerrillamail.net', 'guerrillamail.org', 'grr.la',
  'discard.email', 'discardmail.com', 'dispostable.com', 'fakeinbox.com',
  'fakeinformation.com', 'mailcatch.com', 'maildrop.cc', 'mailexpire.com',
  'mailnesia.com', 'mailnull.com', 'mailsac.com', 'mailshell.com',
  'mailsiphon.com', 'mailzilla.com', 'meltmail.com', 'mohmal.com',
  'nomail.xl.cx', 'nospam.ze.tc', 'owlpic.com', 'pokemail.net',
  'privacy.net', 'putthisinyouremail.com', 'quickinbox.com', 'rcpt.at',
  'reallymymail.com', 'rppkn.com', 'rtrtr.com', 'safetymail.info',
  'scatmail.com', 'schafmail.de', 'selfdestructingmail.com', 'slopsbox.com',
  'soodonims.com', 'spam.la', 'spam4.me', 'spamavert.com',
  'spambob.com', 'spambob.net', 'spambob.org', 'spambox.us',
  'spamcannon.com', 'spamcannon.net', 'spamcero.com', 'spamcorptastic.com',
  'spamcowboy.com', 'spamcowboy.net', 'spamcowboy.org', 'spamday.com',
  'spamex.com', 'spamfighter.cf', 'spamfighter.ga', 'spamfighter.gq',
  'spamfighter.ml', 'spamfighter.tk', 'spamfree.eu', 'spamfree24.com',
  'spamfree24.de', 'spamfree24.eu', 'spamfree24.info', 'spamfree24.net',
  'spamfree24.org', 'spamgourmet.com', 'spamgourmet.net', 'spamgourmet.org',
  'spamhole.com', 'spamify.com', 'spaminator.de', 'spamkill.info',
  'spaml.com', 'spaml.de', 'spamlot.net', 'spammotel.com',
  'spamobox.com', 'spamoff.de', 'spamsalad.in', 'spamslicer.com',
  'spamspot.com', 'spamstack.net', 'spamthis.co.uk', 'spamthisplease.com',
  'spamtrail.com', 'spamtroll.net', 'spamwc.cf', 'spamwc.ga',
  'spamwc.gq', 'spamwc.ml', 'spamwc.tk', 'speed.1s.fr',
  'spoofmail.de', 'stuffmail.de', 'super-auswahl.de', 'supergreatmail.com',
  'supermailer.jp', 'superrito.com', 'superstachel.de', 'suremail.info',
  'talkinator.com', 'teewars.org', 'teleworm.com', 'teleworm.us',
  'temp-mail.com', 'temp-mail.de', 'temp-mail.ru', 'temp-mails.com',
  'tempail.com', 'tempalias.com', 'tempe-mail.com', 'tempemail.biz',
  'tempemail.co.za', 'tempemail.com', 'tempemail.de', 'tempemail.net',
  'tempemail.org', 'tempemails.io', 'tempinbox.co.uk', 'tempinbox.com',
  'tempmail.co', 'tempmail.com', 'tempmail.de', 'tempmail.eu',
  'tempmail.it', 'tempmail.pp.ua', 'tempmail.us', 'tempmail2.com',
  'tempmaildemo.com', 'tempmailer.com', 'tempmailer.de', 'tempomail.fr',
  'temporarily.de', 'temporarioemail.com.br', 'temporaryemail.net',
  'temporaryemail.us', 'temporaryforwarding.com', 'temporaryinbox.com',
  'temporarymailaddress.com', 'tempsky.com', 'tempthe.net', 'tempymail.com',
  'tfwno.gf', 'thanksnospam.info', 'thankyou2010.com', 'thecloudindex.com',
  'thisisnotmyrealemail.com', 'thismail.net', 'thismail.ru', 'throam.com',
  'throwam.com', 'throwawayemail.com', 'throwawaymail.com', 'tilien.com',
  'tittbit.in', 'tizi.com', 'tmail.com', 'tmail.org',
  'tmail.ws', 'tmailinator.com', 'tmpmail.net', 'tmpmail.org',
  'toddsbighug.com', 'tokenmail.de', 'toomail.biz', 'top101.de',
  'top1mail.ru', 'top1post.ru', 'topmailfiles.com', 'topmailing.com',
  'topofertasdehoy.com', 'tormail.org', 'tradermail.info', 'trash-amil.com',
  'trash-mail.at', 'trash-mail.com', 'trash-mail.de', 'trash-me.com',
  'trash2009.com', 'trash4.me', 'trashcanmail.com', 'trashdevil.com',
  'trashemail.de', 'trashmail.at', 'trashmail.com', 'trashmail.de',
  'trashmail.me', 'trashmail.net', 'trashmail.org', 'trashmail.ws',
  'trashmailer.com', 'trashymail.com', 'trashymail.net', 'trayna.com',
  'trialmail.de', 'trickmail.net', 'trillianpro.com', 'tryalert.com',
  'turual.com', 'twinmail.de', 'twoweirdtricks.com', 'typworkmail.com',
  'uggsrock.com', 'umail.net', 'undo.it', 'unids.com',
  'unimark.org', 'unit7lahaina.com', 'unmail.ru', 'upliftnow.com',
  'uplipht.com', 'uroid.com', 'us.af', 'usako.net',
  'uwork4.us', 'valemail.net', 'valhalladev.com', 'venompen.com',
  'verdejo.com', 'veryrealemail.com', 'vidchart.com', 'viditag.com',
  'viewcastmedia.com', 'viewcastmedia.net', 'viewcastmedia.org',
  'vinbazar.com', 'viroleni.com', 'vipmail.name', 'vipmail.pw',
  'vipsohu.net', 'viralplays.com', 'visal168.com', 'visal007.tk',
  'vistomail.com', 'vomoto.com', 'votiputox.org', 'vpn.st',
  'vubby.com', 'w3internet.com', 'wakingupesther.com', 'walala.org',
  'walkmail.net', 'walkmail.ru', 'wantedmail.com', 'wants.dicksinhisan.us',
  'wants.dicksinmyan.us', 'wasteland.rfc822.org', 'watchfull.net',
  'watchfull.org', 'waterisgone.com', 'webemail.me', 'webm4il.info',
  'webtrip.ch', 'webuser.in', 'wee.my', 'wefjo.grn.cc',
  'wetrainbayarea.com', 'wetrainbayarea.org', 'wh4f.org',
  'whyspam.me', 'wickmail.net', 'wilemail.com', 'willhackforfood.biz',
  'willselfdestruct.com', 'wimsg.com', 'winemaven.info', 'wishes20.com',
  'wisteme.com', 'with-u.us', 'wmail.cf', 'wmail.club',
  'wokcy.com', 'wolfmail.org', 'wolfsmail.tk', 'wollan.info',
  'worse-than.tv', 'writeme.us', 'wronghead.com', 'wuzup.net',
  'wuzupmail.net', 'wwwnew.eu', 'xagloo.com', 'xemaps.com',
  'xents.com', 'xmaily.com', 'xoxox.cc', 'xrho.com',
  'xww.ro', 'xyzfree.net', 'yapped.net', 'yeah.net',
  'yedi.org', 'yep.it', 'yogamaven.com', 'yomail.info',
  'yopmail.com', 'yopmail.fr', 'yopmail.net', 'yopmail.org',
  'yopmail.pp.ua', 'youmail.ga', 'youmailr.com', 'yourdomain.com',
  'yourewronghereswhy.com', 'yourlms.biz', 'yoursexyfantasies.com',
  'yourtube.net', 'yuurok.com', 'z1p.biz', 'za.com',
  'zebins.com', 'zebins.eu', 'zehnminuten.de', 'zehnminutenmail.de',
  'zetmail.com', 'zippymail.info', 'zoemail.com', 'zoemail.net',
  'zoemail.org', 'zombie-hive.com', 'zomg.info', 'zxcv.com',
  'zxcvbnm.com', 'zzz.com', '10minutemail.com', '20minutemail.com',
  '2prong.com', '30minutemail.com', '33mail.com', '3d-painting.com',
  '4warding.com', '4warding.net', '4warding.org', '5mail.cf',
  '60minutemail.com', '675hosting.com', '675hosting.net', '675hosting.org',
  '6ip.us', '6mail.cf', '6paq.com', '7mail.ga',
  '7tags.com', '99experts.com', '9ox.net', 'binkmail.com',
  'bio-muesli.net', 'bobmail.info', 'bodhi.lawlita.com', 'bofthew.com',
  'bootybay.de', 'boun.cr', 'bouncr.com', 'boxformail.in',
  'boxtemp.com.br', 'breakthru.com.br', 'brefmail.com', 'brennendesreich.de',
  'broadbandninja.com', 'bsnow.net', 'bspamfree.org', 'bu.mintemail.com',
  'buffemail.com', 'bugmenot.com', 'bumpymail.com', 'bund.us',
  'bundes-li.ga', 'burnthespam.info', 'burstmail.info', 'buyusedlibrarybooks.org',
  'buymoreplays.com', 'candymail.de', 'casualdx.com', 'ce.mintemail.com',
  'cellurl.com', 'centermail.com', 'centermail.net', 'chammy.info',
  'cheatmail.de', 'childsavetrust.com', 'chogmail.com', 'choicemail1.com',
  'chong-mail.com', 'chong-mail.net', 'chong-mail.org', 'clixser.com',
  'cmail.net', 'cmail.org', 'cmail.club', 'cmail.com',
  'coldemail.info', 'consumerriot.com', 'cool.fr.nf', 'correo.blogos.net',
  'cosmorph.com', 'courriel.fr.nf', 'courrieltemporaire.com', 'cr97mt49.com',
  'crazymailing.com', 'crocmail.com', 'crowd-mail.com', 'crtb.com',
  'cubiclink.com', 'curryworld.de', 'cust.in', 'cuvox.de',
  'dacoolest.com', 'daintly.com', 'dandikmail.com', 'dayrep.com',
  'dbunker.com', 'dcemail.com', 'deadaddress.com', 'deadspam.com',
  'despam.it', 'despammed.com', 'devnullmail.com', 'dfgh.net',
  'digitalsanctuary.com', 'dingbone.com', 'discard.email', 'discardmail.com',
  'discardmail.de', 'disposable-email.ml', 'disposableaddress.com',
  'disposableemailaddresses.com', 'disposableinbox.com', 'disposablemails.com',
  'dispose.it', 'disposeamail.com', 'disposemail.com', 'dispostable.com',
  'dm.w3internet.co.uk', 'dodgeit.com', 'dodgit.com', 'dodgit.org',
  'domainbump.com', 'domforfb1.tk', 'domforfb18.tk', 'domforfb2.tk',
  'domforfb3.tk', 'domforfb4.tk', 'domforfb5.tk', 'domforfb6.tk',
  'domforfb7.tk', 'domforfb8.tk', 'domforfb9.tk', 'domozmail.com',
  'dontreg.com', 'dontsendmespam.de', 'dotmsg.com', 'drdrb.net',
  'dump-email.info', 'dumpandjunk.com', 'dumpyemail.com', 'duskmail.com',
  'e-mail.com', 'e-mail.org', 'e4ward.com', 'easytrashmail.com',
  'einrot.com', 'einrot.de', 'eintagsmail.de', 'email60.com',
  'emaildienst.de', 'emailigo.de', 'emailinfive.com', 'emailisvalid.com',
  'emailmiser.com', 'emailsensei.com', 'emailtemporario.com.br',
  'emailtemporar.ro', 'emailtemporario.com', 'emailthe.net',
  'emailto.de', 'emailwarden.com', 'emailx.at.hm', 'emailxfer.com',
  'emailz.ga', 'emailz.gq', 'emeil.in', 'emeil.ir',
  'emeraldwebmail.com', 'emkei.cz', 'eml.pp.ua', 'emlhub.com',
  'emlpro.com', 'emltmp.com', 'ephemail.net', 'ero-tube.org',
  'etranmail.com', 'evopo.com', 'evyush.com', 'exitstageleft.net',
  'explodemail.com', 'express.net.ua', 'eyepaste.com', 'facebook-email.cf',
  'facebook-email.ga', 'facebook-email.gq', 'facebook-email.ml',
  'facebook-email.tk', 'facebookmail.gq', 'facebookmail.ml',
  'fakemail.cf', 'fakemail.ga', 'fakemail.gq', 'fakemail.ml',
  'fakemail.tk', 'fakemail.fr', 'fakemailgenerator.com', 'fakemailz.com',
  'fammix.com', 'fansworldwide.de', 'fantasymail.de', 'fast-mail.fr',
  'fastacura.com', 'fastchevy.com', 'fastchrysler.com', 'fastkawasaki.com',
  'fastmazda.com', 'fastmitsubishi.com', 'fastnissan.com', 'fastsubaru.com',
  'fastsuzuki.com', 'fasttoyota.com', 'fastyamaha.com', 'fatflap.com',
  'fdfdsfds.com', 'fightallspam.com', 'filzmail.com', 'fingermouse.org',
  'fixmail.tk', 'fizmail.com', 'fleckens.hu', 'flurred.com',
  'fly-ts.de', 'flyinggeek.net', 'flyspam.com', 'footard.com',
  'forgetmail.com', 'fr33mail.info', 'frapmail.com', 'free-email.cf',
  'free-email.ga', 'freebabysittercam.com', 'freeblackbootytube.com',
  'freemail.ms', 'freemails.cf', 'freemails.ga', 'freemails.ml',
  'freemeil.besaba.com', 'freemommyvids.com', 'freeschoolgirlvids.com',
  'freemailzone.com', 'freepsd.net', 'freesistercam.com',
  'freeteenbums.com', 'friendlymail.co.uk', 'front14.org', 'ftp.sh',
  'ftpinc.ca', 'fuckedupload.com', 'fuckingduh.com', 'fudgerub.com',
  'fyii.de', 'g.hmail.us', 'garage46.com', 'garbagemail.org',
  'garliclife.com', 'garrifulio.mailexpire.com', 'gawab.com', 'geekforex.com',
  'geldwaschmaschine.de', 'gelitik.in', 'get-mail.cf', 'get-mail.ga',
  'get-mail.ml', 'get-mail.tk', 'get1mail.com', 'get2mail.fr',
  'getairmail.cf', 'getairmail.com', 'getairmail.ga', 'getairmail.gq',
  'getairmail.ml', 'getairmail.tk', 'getmails.com', 'getnada.com',
  'getnowtoday.cf', 'getonemail.com', 'getonemail.net', 'ghosttexter.de',
  'giacmosu.com', 'girlsundertheinfluence.com', 'gishpuppy.com', 'glucosegrin.com',
  'gmal.com', 'gmail.com.co', 'gmial.com', 'go2usa.info',
  'goat.si', 'goemailgo.com', 'gorillaswithdirtyarmpits.com',
  'gotmail.com', 'gotmail.net', 'gotmail.org', 'gotti.otherinbox.com',
  'gowikibooks.com', 'gowikicampus.com', 'gowikicars.com', 'gowikifilms.com',
  'gowikigames.com', 'gowikimusic.com', 'gowikinetwork.com', 'gowikitravel.com',
  'gowikitv.com', 'grandmamail.com', 'grandmasmail.com', 'great-host.in',
  'greensloth.com', 'grr.la', 'gsrv.co.uk', 'guerillamail.biz',
  'guerillamail.com', 'guerillamail.de', 'guerillamail.net', 'guerillamail.org',
  'guerrillamail.biz', 'guerrillamail.com', 'guerrillamail.de', 'guerrillamail.net',
  'guerrillamail.org', 'guerrillamailblock.com', 'gustr.com', 'h.mintemail.com',
  'h8s.org', 'habitue.net', 'hackersquad.tk', 'haltospam.com',
  'harakirimail.com', 'hartbot.de', 'hatespam.org', 'haqed.com',
  'hazelnut480.co.cc', 'hccmail.win', 'herp.in', 'hidemail.de',
  'hidzz.com', 'hmamail.com', 'hochsitze.com', 'hooohush.com',
  'hostlaba.com', 'hot-mail.cf', 'hot-mail.ga', 'hot-mail.gq',
  'hot-mail.ml', 'hot-mail.tk', 'hotpop.com', 'hulapla.de',
  'humn.ws.gy', 'hushmail.com', 'ieatspam.eu', 'ieatspam.info',
  'ieh-mail.de', 'ihateyoualot.info', 'iheartspam.org', 'ikbenspamvrij.nl',
  'imails.info', 'imgof.com', 'imgv.de', 'imstations.com',
  'inbax.tk', 'inbox.com', 'inbox.si', 'inbox2.info',
  'inboxalias.com', 'inboxclean.com', 'inboxclean.org', 'inboxdesign.me',
  'inboxkitten.com', 'inboxproxy.com', 'incognitomail.com', 'incognitomail.de',
  'incognitomail.org', 'infocom.zp.ua', 'inoutmail.de', 'inoutmail.eu',
  'inoutmail.info', 'inoutmail.net', 'insorg-mail.info', 'instant-mail.de',
  'instantemailaddress.com', 'instantmail.fr', 'internet-mail.org',
  'internettmails.com', 'iozak.com', 'ipoo.org', 'irish2me.com',
  'iroid.com', 'ironiebehindert.de', 'is.af', 'iwi.net',
  'j-p.us', 'jdmadventures.com', 'jeanvaljean.com', 'jellyrolls.com',
  'jet-renovation.com', 'jetable.com', 'jetable.de', 'jetable.fr.nf',
  'jetable.net', 'jetable.org', 'jnxjn.com', 'jourrapide.com',
  'jpco.org', 'jsrsolutions.com', 'jungkamushukum.com', 'junk.to',
  'junk1e.com', 'junkmail.com', 'junkmail.gq', 'justemail.net',
]);

// Free email providers
const FREE_PROVIDERS = new Set([
  'gmail.com', 'yahoo.com', 'yahoo.co.uk', 'hotmail.com', 'outlook.com',
  'aol.com', 'icloud.com', 'mail.com', 'protonmail.com', 'proton.me',
  'yandex.com', 'zoho.com', 'gmx.com', 'gmx.net', 'fastmail.com',
  'tutanota.com', 'tuta.com', 'live.com', 'msn.com', 'me.com',
  'qq.com', '163.com', '126.com', 'sina.com', 'naver.com',
  'rediffmail.com', 'mail.ru', 'inbox.com', 'seznam.cz',
  'tiscali.it', 'web.de', 't-online.de', 'libero.it',
  'free.fr', 'wanadoo.fr', 'orange.fr', 'laposte.net',
  'yeah.net', 'sina.cn', 'rambler.ru', 'list.ru',
  'bk.ru', 'mail.bg', 'abv.bg', 'wp.pl', 'o2.pl',
  'interia.pl', 'op.pl', 'onet.pl', 'poczta.onet.pl',
]);

// Common domain typos
const DOMAIN_CORRECTIONS = {
  'gmial.com': 'gmail.com',
  'gmai.com': 'gmail.com',
  'gmil.com': 'gmail.com',
  'gmal.com': 'gmail.com',
  'gnail.com': 'gmail.com',
  'gmail.co': 'gmail.com',
  'gmail.con': 'gmail.com',
  'gamil.com': 'gmail.com',
  'gmail.cm': 'gmail.com',
  'gmsil.com': 'gmail.com',
  'gmaol.com': 'gmail.com',
  'yaho.com': 'yahoo.com',
  'yahooo.com': 'yahoo.com',
  'yahoo.co': 'yahoo.com',
  'yshoo.com': 'yahoo.com',
  'yagoo.com': 'yahoo.com',
  'hotmal.com': 'hotmail.com',
  'hotmial.com': 'hotmail.com',
  'hotmail.co': 'hotmail.com',
  'hotmai.com': 'hotmail.com',
  'hotmail.con': 'hotmail.com',
  'outlok.com': 'outlook.com',
  'outloo.com': 'outlook.com',
  'outlook.co': 'outlook.com',
  'outlook.con': 'outlook.com',
  'icoud.com': 'icloud.com',
  'icoud.co': 'icloud.com',
  'protonmal.com': 'protonmail.com',
  'protonmai.com': 'protonmail.com',
};

const EMAIL_REGEX = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;

async function checkMx(domain) {
  try {
    const records = await resolveMx(domain);
    records.sort((a, b) => a.priority - b.priority);
    return { valid: true, records: records.map(r => r.exchange) };
  } catch (err) {
    return { valid: false, records: [] };
  }
}

async function validateEmail(email, checkMxFlag = true) {
  const result = {
    email,
    valid_format: false,
    valid_mx: null,
    is_disposable: false,
    is_free_provider: false,
    risk_score: 1.0,
    risk_level: 'high',
    details: {
      domain: null,
      mx_records: [],
      suggestion: null,
    },
  };

  // Basic trim
  email = email.trim().toLowerCase();

  // Format validation
  result.valid_format = EMAIL_REGEX.test(email) && validator.isEmail(email);
  if (!result.valid_format) {
    result.risk_score = 1.0;
    result.risk_level = 'high';
    return result;
  }

  const domain = email.split('@')[1];
  result.details.domain = domain;

  // Check for typos
  if (DOMAIN_CORRECTIONS[domain]) {
    result.details.suggestion = email.replace(domain, DOMAIN_CORRECTIONS[domain]);
  }

  // Disposable check
  result.is_disposable = DISPOSABLE_DOMAINS.has(domain);

  // Free provider check
  result.is_free_provider = FREE_PROVIDERS.has(domain);

  // MX check
  if (checkMxFlag) {
    const mx = await checkMx(domain);
    result.valid_mx = mx.valid;
    result.details.mx_records = mx.records;
  }

  // Risk scoring
  if (result.is_disposable) {
    result.risk_score = 0.9;
    result.risk_level = 'high';
  } else if (result.valid_mx === false) {
    result.risk_score = 0.8;
    result.risk_level = 'high';
  } else if (result.is_free_provider) {
    result.risk_score = 0.3;
    result.risk_level = 'low';
  } else if (result.valid_mx === true) {
    result.risk_score = 0.1;
    result.risk_level = 'low';
  } else {
    // MX not checked
    result.risk_score = result.is_free_provider ? 0.3 : 0.2;
    result.risk_level = 'low';
  }

  return result;
}

// Routes
app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'email-validation-api', version: '1.0.0' });
});

app.post('/validate', async (req, res) => {
  try {
    const { email, check_mx = true } = req.body;
    if (!email) {
      return res.status(400).json({ error: 'email field is required' });
    }
    const result = await validateEmail(email, check_mx);
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/validate/batch', async (req, res) => {
  try {
    const { emails } = req.body;
    if (!emails || !Array.isArray(emails)) {
      return res.status(400).json({ error: 'emails array is required' });
    }
    if (emails.length > 100) {
      return res.status(400).json({ error: 'Maximum 100 emails per batch' });
    }
    const results = await Promise.all(emails.map(e => validateEmail(e, true)));
    res.json(results);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`Email Validation API running on port ${PORT}`);
});
