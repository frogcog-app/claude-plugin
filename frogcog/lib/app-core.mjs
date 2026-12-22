/* FrogCog binder: the app's own code.
 *
 * GENERATED. Do not edit. These are the same functions the FrogCog app runs (frogcog.app), taken as they are, so the
 * binder and the app work out the same dates, read the same backups and write the same calendar file.
 * Nothing in this file reads or writes a file, opens a web page or uses the network.
 */
/* eslint-disable */
const APP_NAME = 'FrogCog';
const APP_SLUG = 'frogcog';
const WEBSITE_URL = 'https://frogcog.com';
const WEBSITE_NAME = WEBSITE_URL.replace('https://', '');
function madeWith(appName, when){ return 'Made with '+(appName||APP_NAME)+' ('+WEBSITE_NAME+')'+(when ? ' on '+when : ''); }
function madeWithHtml(appName, when){ return esc(madeWith(appName, when)).replace('('+WEBSITE_NAME+')', '(<a href="'+WEBSITE_URL+'" style="color:inherit">'+WEBSITE_NAME+'</a>)'); }
function exportFilename(kind, isoDate){
  if(kind==='reminders') return APP_SLUG+'-reminders.ics';
  return APP_SLUG+'-'+(kind==='backup-encrypted'?'backup-encrypted':'backup')+'-'+isoDate+'.json';
}
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2,7);
const esc = s => (s==null?'':String(s)).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safeHttpsUrl = u => /^https:\/\//i.test(u||'') ? u : '';
const isImageDataUrl = v => typeof v==='string' && /^data:image\/(png|jpe?g|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(v);
const safeCurrency = c => (typeof c==='string' && /^[\p{L}\p{Sc}.]{1,6}$/u.test(c)) ? c : '';
function safeFileName(name, fallback){
  const s = String(name==null ? '' : name).replace(/[\u0000-\u001f\u007f]/g, '').replace(/[\\/:*?"<>|]/g, '_').replace(/^[\s.]+/, '').replace(/[\s.]+$/, '').slice(0, 120);
  return s || fallback || 'File';
}
const telHref = phone => {
  let s = String(phone==null?'':phone).trim();
  const plus = s.startsWith('+') ? '+' : '';
  const m = s.match(/^([^0-9]*[0-9][^a-z#]*)/i);
  if(m) s = m[1];
  const digits = s.replace(/\D/g,'');
  return digits ? 'tel:'+plus+digits : '';
};
function upkeepReminder(item, preset, todayIso, id, firstDue){
  return { id, title:preset.title, product:[item.name, item.location].filter(Boolean).join(' \u00b7 '), spec:preset.spec || '', type:preset.key,
    interval:preset.interval, lastDone:'', nextDue:firstDue || iso(addMonths(parse(todayIso || iso(today0())), preset.interval)), itemId:item.id };
}
const US_STATES = {AL:'alabama',AK:'alaska',AZ:'arizona',AR:'arkansas',CA:'california',CO:'colorado',CT:'connecticut',DE:'delaware',
  DC:'district of columbia',FL:'florida',GA:'georgia',HI:'hawaii',ID:'idaho',IL:'illinois',IN:'indiana',IA:'iowa',KS:'kansas',
  KY:'kentucky',LA:'louisiana',ME:'maine',MD:'maryland',MA:'massachusetts',MI:'michigan',MN:'minnesota',MS:'mississippi',
  MO:'missouri',MT:'montana',NE:'nebraska',NV:'nevada',NH:'new hampshire',NJ:'new jersey',NM:'new mexico',NY:'new york',
  NC:'north carolina',ND:'north dakota',OH:'ohio',OK:'oklahoma',OR:'oregon',PA:'pennsylvania',RI:'rhode island',SC:'south carolina',
  SD:'south dakota',TN:'tennessee',TX:'texas',UT:'utah',VT:'vermont',VA:'virginia',WA:'washington',WV:'west virginia',
  WI:'wisconsin',WY:'wyoming'};
const REG_WAIVED_SINCE = {FL:'2024-07-01', GA:'2026-01-01'};
function usStateCode(s){
  const t = String(s || '').trim().replace(/\./g, '');
  if(/^[A-Za-z]{2}$/.test(t) && US_STATES[t.toUpperCase()]) return t.toUpperCase();
  const name = t.toLowerCase().replace(/\s+/g, ' ');
  return Object.keys(US_STATES).find(k => US_STATES[k] === name) || '';
}
function registrationDeadline(w, rule, todayIso, state){
  if(!w || !rule || !(rule.days > 0)) return null;
  const st = usStateCode(state);
  const fromInstall = rule.from === 'install' && !!parse(w.installed);
  const start = parse(fromInstall ? w.installed : w.purchased);
  const since = REG_WAIVED_SINCE[st];
  if(st && (rule.notIn || []).includes(st) && (!since || (start && start >= parse(since)))) return { notRequired: true, state: st, gives: rule.gives || '' };
  const t0 = parse(todayIso || iso(today0()));
  if(!start || !t0) return null;
  const date = iso(addDays(start, rule.days));
  return { date, daysLeft: Math.round((parse(date) - t0) / 86400000), gives: rule.gives || '', from: rule.from || 'purchase',
    counted: fromInstall ? 'install' : 'purchase' };
}
function consumableQuery(m, presets, item){
  const p=(presets||[]).find(x=>x.key===(m&&m.type));
  let q=(p&&p.buy)||'';
  if(!q) return '';
  const size=(m.spec||'').match(/\b\d{1,2}\s*[x\u00d7]\s*\d{1,2}(\s*[x\u00d7]\s*\d{1,2})?\b/);
  if(size && /filter/i.test(q)) q+=' '+size[0].replace(/\u00d7/g,'x').replace(/\s+/g,'');
  else if(p.byModel && item){
    const man=String(item.manufacturer||'').replace(/[\s,]+(GmbH|AG|Ltd\.?|Limited|Inc\.?|LLC|Corp\.?|Corporation|plc|S\.?p\.?A\.?|B\.?V\.?)$/i,'').trim();
    const mod=String(item.model||'').trim().replace(/\s*\/\s*\d{1,3}$/,'');
    const modOk=mod.replace(/[^a-z0-9]/gi,'').length>=3;
    const fit=[man && !(modOk && mod.toLowerCase().startsWith(man.toLowerCase())) ? man : '', modOk ? mod : ''].filter(Boolean).join(' ');
    if(fit) q+=' '+fit;
  }
  return q;
}
function amazonSearchUrl(query, region, tag){
  if(!query) return '';
  const host = region==='GB' ? 'www.amazon.co.uk' : 'www.amazon.com';
  return 'https://'+host+'/s?k='+encodeURIComponent(query)+(tag ? '&tag='+encodeURIComponent(tag) : '');
}
const PARTS_SHOPS = {
  US:{ name:'Sears PartsDirect', search:'https://www.searspartsdirect.com/search?q=', namesPart:false },
  GB:{ name:'eSpares', search:'https://www.espares.co.uk/search.pl?query=', namesPart:true },
};
function partsSearch(item, region, part){
  if(!item || isContentsItem(item)) return null;
  const model=String(item.model||'').trim().replace(/\s+/g,' ');
  if(model.replace(/[^a-z0-9]/gi,'').length<3) return null;
  const shop=PARTS_SHOPS[region==='GB'?'GB':'US'];
  const q = part && shop.namesPart ? model+' '+part : model;
  return { shop:shop.name, model, url:shop.search+encodeURIComponent(q), pickModel:!!part && !shop.namesPart };
}
function buyTarget(m, presets, item, region){
  const p=(presets||[]).find(x=>x.key===(m&&m.type));
  const label=consumableLabel(m, presets);
  if(p && p.byModel && p.partsShop!==false){ const s=partsSearch(item, region, label); if(s) return Object.assign({kind:'parts', label}, s); }
  const query=consumableQuery(m, presets, item);
  return query ? {kind:'amazon', label, query} : null;
}
const REPAIR_KINDS = ['washer dryer','washing machine','tumble dryer','fridge freezer','range hood','cooker hood',
  'extractor hood','water heater','garbage disposal','air conditioner','heat pump','ice maker','dishwasher','dryer',
  'washer','refrigerator','fridge','freezer','oven','range','cooker','stove','hob','cooktop','microwave','boiler',
  'furnace','dehumidifier','humidifier','vacuum'];
function repairGuideQuery(item, problem){
  if(!item) return '';
  const brand=String(item.manufacturer||'').trim().replace(/[\s,]+(GmbH|AG|Ltd\.?|Limited|Inc\.?|LLC|Corp\.?|Corporation|plc)$/i,'');
  const name=String(item.name||'').trim();
  const kind=REPAIR_KINDS.find(k=>hasWordOrPlural(name, k));
  const rest=brand ? name.replace(new RegExp('^'+brand.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'\\b\\s*','i'),'') : name;
  return [brand, kind||rest, String(problem||'').trim()].filter(Boolean).join(' ').replace(/\s+/g,' ').slice(0,120).trim();
}
function ifixitSearchUrl(query){ return query ? 'https://www.ifixit.com/Search?query='+encodeURIComponent(query) : ''; }
function consumableLabel(m, presets){ const q=consumableQuery(m, presets).toLowerCase(); return /filter/.test(q)?'filter':/brush/.test(q)?'brush':/descal/.test(q)?'descaler':/cleaner/.test(q)?'cleaner':(/batter|aa|9v|cr\d/.test(q)?'battery':'replacement'); }
function addressLabels(region){
  return region === 'GB' ? {region:'County', zip:'Postcode'} : {region:'State', zip:'ZIP code'};
}
const today0 = () => { const d=new Date(); d.setHours(0,0,0,0); return d; };
const iso = d => { const x=new Date(d); const m=String(x.getMonth()+1).padStart(2,'0'); const dd=String(x.getDate()).padStart(2,'0'); return x.getFullYear()+'-'+m+'-'+dd; };
const parse = s => s ? new Date(s+'T00:00:00') : null;
const addMonths = (d,n) => { const x=new Date(d), day=x.getDate(); x.setDate(1); x.setMonth(x.getMonth()+n); x.setDate(Math.min(day, new Date(x.getFullYear(), x.getMonth()+1, 0).getDate())); return x; };
const addYears = (d,n) => addMonths(d, 12*n);
const addDays = (d,n) => { const x=new Date(d); x.setDate(x.getDate()+n); return x; };
const daysFromToday = s => { const d=parse(s); return d? Math.round((d-today0())/86400000) : null; };
function warrantyStatus(expiry){
  const days = daysFromToday(expiry);
  if(days===null) return {key:'none', label:'No expiry'};
  if(days<0)  return {key:'expired', label:'Expired', days};
  if(days<=60) return {key:'soon', label:'Expiring soon', days};
  return {key:'active', label:'Active', days};
}
function daysWord(days){
  if(days===null||days===undefined) return '';
  const n = (k, word) => k+' '+word+(k===1?'':'s');
  if(days<0) return n(Math.abs(days),'day')+' ago';
  if(days===0) return 'today';
  if(days<31) return n(days,'day')+' left';
  if(days<365) return n(Math.round(days/30),'month')+' left';
  return (days/365).toFixed(days<730?1:0)+' yr left';
}
function commissionNote(hasDeals){
  return (hasDeals
    ? 'We may earn a commission if you buy through these links \u2014 it never changes your price.'
    : 'No affiliate deals are signed yet, so these links don\u2019t earn us a commission \u2014 you\u2019re going straight to the provider\u2019s own site.')
    + ' We supply the data and you choose: a listing isn\u2019t a recommendation, and this isn\u2019t every provider. Ratings are the providers\u2019 own public scores; check them before buying.';
}
function planStatus(w){
  const c = w.plan;
  if(c && c.state==='purchased' && !planInForce(w)) return {key:'ended', label:'Protection plan ended'+(c.provider?(' \u00b7 '+c.provider):''), cls:'creg need'};
  if(c && c.state==='purchased') return {key:'purchased', label:'\ud83d\udee1\ufe0f Protected'+(c.provider?(' \u00b7 '+c.provider):''), cls:'creg done'};
  if(c && c.state==='referred')  return {key:'referred',  label:'Protection plan started \u2014 confirm if bought', cls:'creg need'};
  return {key:'need', label:'Compare protection plans \u2192', cls:'creg'};
}
function homePlanStatus(homePlan){
  const c = homePlan;
  if(c && c.state==='purchased' && !planInForce({plan:c})) return {key:'ended', label:'Whole-home plan ended'+(c.provider?(' \u00b7 '+c.provider):''), cls:'creg need'};
  if(c && c.state==='purchased') return {key:'purchased', label:'\ud83d\udee1\ufe0f Whole-home protection active'+(c.provider?(' \u00b7 '+c.provider):''), cls:'creg done'};
  if(c && c.state==='referred')  return {key:'referred', label:'Protection plan started \u2014 confirm if bought', cls:'creg need'};
  return {key:'need', label:'', cls:'creg'};
}
const _daysBetween = (dateIso, todayIso) => {
  const d = parse(dateIso); if(!d || isNaN(d)) return null;
  return Math.round((d - (todayIso ? parse(todayIso) : today0())) / 86400000);
};
function planDaysLeft(w, todayIso){
  const c = w && w.plan;
  return (c && c.state==='purchased') ? _daysBetween(c.ends, todayIso) : null;
}
function planInForce(w, todayIso){
  const c = w && w.plan;
  if(!c || c.state!=='purchased') return false;
  const d = planDaysLeft(w, todayIso);
  return d===null || d>=0;
}
function planCovers(w, todayIso){
  if(!planInForce(w, todayIso)) return false;
  const d = planDaysLeft(w, todayIso), maker = _daysBetween(w.expiry, todayIso);
  if(maker===null) return true;
  return d===null ? maker<=60 : d>=maker;
}
function planEndingSoon(w, todayIso){
  const d = planDaysLeft(w, todayIso);
  return d!==null && d<=60 && planCovers(w, todayIso);
}
function planFromForm(existing, f, todayIso){
  const v = k => String((f && f[k]) == null ? '' : f[k]).trim();
  const provider = v('provider').slice(0,80), ends = v('ends'), ref = v('ref').slice(0,60), phone = v('phone').slice(0,40);
  const held = !!existing && existing.state==='purchased';
  if(!provider){
    if(ends || ref || phone) return {error:'Add who the plan is with, or clear the other plan fields.'};
    return {plan: held ? null : (existing || null)};
  }
  if(ends && (!/^\d{4}-\d{2}-\d{2}$/.test(ends) || _daysBetween(ends, todayIso)===null)) return {error:'That plan end date could not be read.'};
  const same = !!existing && String(existing.provider||'').trim().toLowerCase()===provider.toLowerCase();
  const plan = same ? Object.assign({}, existing) : {own:true, at:todayIso};
  plan.state = 'purchased'; plan.provider = provider;
  if(!plan.confirmedAt) plan.confirmedAt = todayIso;
  [['ends',ends],['ref',ref],['phone',phone]].forEach(([k,val])=>{ if(val) plan[k]=val; else delete plan[k]; });
  return {plan};
}
const NO_PROVIDER_CATEGORIES = ['Auto'];
function planDismissed(w){
  const d=w.decision;
  return !!d && d.type==='dismiss' && d.expiry===(w.expiry||'');
}
function planEligible(w){
  if(NO_PROVIDER_CATEGORIES.includes(w.category)) return false;
  if(isContentsItem(w)) return false;
  const k=warrantyStatus(w.expiry).key; return k==='expired'||k==='soon'||k==='none'||!!w.plan;
}
function planUrgency(w){
  if(planCovers(w)) return planEndingSoon(w) ? 1 : 4;
  const s=warrantyStatus(w.expiry).key; return s==='expired'?0:s==='soon'?1:s==='none'?2:3;
}
function displayStatus(w){
  const st = warrantyStatus(w.expiry);
  if(planCovers(w)){
    const d = planDaysLeft(w);
    if(d===null) return {key:'active', label:'Protected', via:'plan'};
    return {key: d<=60?'soon':'active', label: d<=60?'Plan ending soon':'Protected', days:d, via:'plan'};
  }
  if(w.noWarranty && st.key==='none') return {key:'unprotected', label:'No warranty'};
  if(isContentsItem(w) && st.key==='none') return {key:'none', label:'In your inventory'};
  if(st.key==='expired' && planDismissed(w)) return {key:'unprotected', label:'Not protected', days:st.days};
  return st;
}
function coveredValue(items, region){
  const by = {}; let plan = false;
  (items||[]).forEach(w => {
    const st = displayStatus(w);
    if((st.key==='active' || st.key==='soon') && w.price!=null){
      const c = safeCurrency(w.currency) || defaultCurrency(region);
      by[c] = (by[c]||0) + w.price;
      if(st.via==='plan') plan = true;
    }
  });
  return {by, plan};
}
function regionName(region){ return region === 'GB' ? 'UK' : 'US'; }
function defaultCurrency(region){ return region === 'GB' ? '\u00a3' : '$'; }
function manualSearchUrl(manufacturer, model, name, topic){
  const man = (manufacturer||'').trim(), mod = (model||'').trim(), t = (topic||'').trim();
  let type = (name||'').trim();
  if(man && type){
    const re = new RegExp('^'+man.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'\\s+','i');
    type = type.replace(re,'').trim();
  }
  const parts = [man, mod, type].filter(Boolean);
  if(!parts.length) return '';
  return 'https://www.google.com/search?q='+encodeURIComponent(parts.join(' ')+' manual '+(t||'pdf'));
}
function isPdfBytes(buf){
  if(!buf) return false;
  const u = buf instanceof Uint8Array ? buf : (buf instanceof ArrayBuffer ? new Uint8Array(buf) : null);
  if(!u) return false;
  const n = Math.min(u.length, 1024) - 4;
  for(let i=0; i<n; i++){ if(u[i]===0x25 && u[i+1]===0x50 && u[i+2]===0x44 && u[i+3]===0x46 && u[i+4]===0x2D) return true; }
  return false;
}
const BRANDS=['Worcester Bosch','Bosch','Beko','AEG','Samsung','LG','Whirlpool','Siemens','Hotpoint','Miele','Electrolux','Panasonic','Sony','Philips','Indesit','Zanussi','Hoover','Candy','Dyson','Sharp','Toshiba','Hisense','NEFF','Smeg','Maytag','KitchenAid','Frigidaire','Amana',
  'Kenmore','GE','Thermador','Viking','Sub-Zero','Wolf','Cove','Haier','Caf\u00e9','Cafe','Monogram','JennAir','Fisher & Paykel','Midea','Danby','Blomberg','Bertazzoni','Speed Queen','Fisher & Paykel','Danby','Insignia','Vizio','TCL','Honeywell','Carrier','Trane','Lennox','Rheem','Goodman','A.O. Smith','Kidde','First Alert','Dell','HP','Lenovo','DeWalt','Milwaukee','Makita','Ryobi','Craftsman','Shark','Ninja','Keurig','Cuisinart','Breville','Vitamix','iRobot','Bissell','Hamilton Beach','Instant Pot','Honda','Toro','Weber','Traeger',
  'Belling','Rangemaster','Kenwood','Russell Hobbs','Grundig','Liebherr','Montpellier','CDA','De\'Longhi','Vax','Logik','Vaillant','Baxi',
  'Lennox','Rheem','A.O. Smith'];
function brandNamed(text, brand){
  const plain=t=>String(t||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  const b=plain(brand).trim();
  if(!b) return false;
  const pat=b.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  return new RegExp('(?:^|[^A-Za-z])'+pat+'(?![A-Za-z])', b.length<=3?'':'i').test(plain(text));
}
const MAKER_ALIASES = {
  'Samsung Electronics':'Samsung', 'Samsung Electronics Co., Ltd.':'Samsung', 'LG Electronics':'LG', 'LG Electronics Inc.':'LG',
  'Whirlpool Corporation':'Whirlpool', 'GE Appliances':'GE', 'BOSCH':'Bosch', 'SIEMENS':'Siemens', 'Neff':'NEFF',
  'Miele & Cie. KG':'Miele', 'Dyson Ltd':'Dyson', 'Panasonic Corporation':'Panasonic', 'Sony Corporation':'Sony',
  'Sharp Corporation':'Sharp', 'Lennox International':'Lennox', 'Carrier Corporation':'Carrier', 'A. O. Smith':'A.O. Smith',
  'AO Smith':'A.O. Smith', 'Fisher and Paykel':'Fisher & Paykel', 'DeLonghi':'De\'Longhi', 'De Longhi':'De\'Longhi',
  'Jenn-Air':'JennAir', 'Sub Zero':'Sub-Zero', 'Cafe':'Caf\u00e9' };
const MAKER_GROUPS = /^\s*(BSH|Electrolux AB|Midea Group|Sub-Zero Group|Haier US|Trane Technologies|Rheem Manufacturing|Vaillant Group)\b/i;
function makerKey(name, keys){
  const n = String(name||'').trim();
  if(!n || !Array.isArray(keys) || !keys.length) return null;
  const low = n.toLowerCase();
  const exact = keys.find(k=>String(k).toLowerCase()===low);
  if(exact) return exact;
  const sq = t => String(t||'').toLowerCase().replace(/[^a-z0-9]/g,'');
  const same = sq(n).length >= 2 ? keys.find(k=>sq(k)===sq(n)) : null;
  if(same) return same;
  if(MAKER_GROUPS.test(n)) return null;
  const alias = Object.keys(MAKER_ALIASES).find(a=>a.toLowerCase()===low);
  if(alias) return keys.find(k=>k===MAKER_ALIASES[alias]) || null;
  const hits = keys.filter(k=>brandNamed(n, k)).sort((a,b)=>String(b).length-String(a).length);
  if(!hits.length) return null;
  return hits.every(h=>h===hits[0] || brandNamed(hits[0], h)) ? hits[0] : null;
}
const RECALL_KEYWORDS={
  'Appliances':['appliance','washer','washing','dryer','dishwasher','refrigerator','fridge','freezer','oven','cooker','range','stove','microwave','hob','cooktop','hood'],
  'Consumer Electronics':['tv','television','monitor','speaker','soundbar','headphone','earbud','console','projector'],
  'Computers':['laptop','computer','tablet','monitor','charger','adapter','battery','power bank'],
  'Phones':['phone','smartphone','charger','adapter','battery','power bank'],
  'Power Tools':['drill','saw','tool','grinder','sander','nailer','battery','charger'],
  'Home / HVAC':['heater','furnace','boiler','hvac','air conditioner','conditioner','humidifier','dehumidifier','fan','thermostat'],
  'Auto':['vehicle','car','tire','tyre','brake','jack','seat'],
  'Furniture':['furniture','chair','sofa','dresser','table','crib','bed','desk'],
  'Other':[]
};
const hasWord = (text, word) => new RegExp('\\b'+word.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'\\b','i').test(text);
const hasWordOrPlural = (text, word) => {
  const w = word.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  return new RegExp('\\b(?:' + w + '(?:e?s)?' + (/y$/i.test(word) ? '|' + w.slice(0,-1) + 'ies' : '') + ')\\b', 'i').test(text);
};
const namesBrand = (text, brand) => {
  const b = String(brand||'').trim().replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  if(!b) return false;
  const re = new RegExp('(?:^|[^a-z0-9])' + b + '(?![a-z0-9])', 'i'), t = String(text||'');
  if(re.test(t) || re.test(t.replace(/([a-z])([A-Z])/g,'$1 $2'))) return true;
  const letters = String(brand||'').toLowerCase().replace(/[^a-z0-9]/g,'');
  if(letters.length < 5) return false;
  const loose = new RegExp('(?:^|[^a-z0-9])' + letters.split('').join("[ .'&-]?") + '(?![a-z0-9])', 'i');
  return loose.test(t);
};
const PRODUCT_TYPE_WORDS = [...new Set(Object.values(RECALL_KEYWORDS).flat().concat([
  'mixer','blender','kettle','toaster','fryer','air fryer','grill','vacuum','purifier','food processor','juicer',
  'steam iron','lamp','coffee','espresso','water heater','heat pump','smoke alarm','alarm','detector','garage door',
  'mower','trimmer','pressure washer','generator','scooter','bike','treadmill','camera','doorbell','router','printer']))];
function recallRelevant(rec, w){
  if(!rec.RecallID || !rec.URL) return false;
  const raw=(rec.Title||'')+' '+(rec.Products||[]).map(p=>(p.Name||'')+' '+(p.Description||'')).join(' ');
  const hay=raw.toLowerCase();
  const brand=(w.manufacturer||'').toLowerCase().trim();
  if(brand && !namesBrand(raw, brand)) return false;
  const name=(w.name||'').toLowerCase();
  const kws=RECALL_KEYWORDS[w.category]||[];
  const specific=kws.filter(k=>hasWordOrPlural(name,k));
  if(specific.length) return specific.some(k=>hasWordOrPlural(hay,k));
  const nameWords=name.split(/\s+/).filter(x=>x.length>3 && x!==brand);
  if(nameWords.length && nameWords.some(x=>hasWordOrPlural(hay,x))) return true;
  if(PRODUCT_TYPE_WORDS.some(k=>hasWordOrPlural(name,k))) return false;
  return kws.some(k=>hasWordOrPlural(hay,k));
}
function recallSource(region){
  return region === 'GB'
    ? { key:'opss', short:'GOV.UK', name:'GOV.UK', list:'the UK government\u2019s product recall list on GOV.UK',
        db:'the official UK product recall list (GOV.UK)', sends:'the UK government\u2019s recall list on GOV.UK' }
    : { key:'cpsc', short:'CPSC', name:'US CPSC', list:'the official US CPSC recall list',
        db:'the official U.S. recall database', sends:'the US CPSC database' };
}
function recallLookupUrl(region, brand){
  const q = encodeURIComponent(String(brand||'').trim());
  return region === 'GB'
    ? 'https://www.gov.uk/api/search.json?filter_format=product_safety_alert_report_recall&count=50&order=-public_timestamp'
      + '&fields=title,link,public_timestamp,description,product_measure_type&q=' + q
    : 'https://www.saferproducts.gov/RestWebServices/Recall?format=json&ProductName=' + q;
}
const UK_NOTICE_ONLY_MEASURES = ['import-rejected-at-border','destruction-of-the-product','removal-of-listing-by-online-marketplace'];
function recallsFromResponse(region, json, brand){
  if(region !== 'GB') return Array.isArray(json) ? json : [];
  const b = String(brand||'').trim();
  if(!b) return [];
  const bre = b.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  const forBrand = new RegExp('\\b(?:for|fits?|compatible with)\\s+(?:[\\w\u2019\'-]+\\s+){0,3}?' + bre + '(?![A-Za-z])', 'i');
  return ((json && json.results) || []).filter(r => {
    const title = String((r && r.title) || '');
    if(!r || !r.link || !hasWord(title, b)) return false;
    if(/\b(counterfeit|fake|unbranded)\b/i.test(title) || forBrand.test(title)) return false;
    const measures = [].concat(r.product_measure_type || []);
    if(measures.length && measures.every(m => UK_NOTICE_ONLY_MEASURES.includes(m))) return false;
    return true;
  }).map(r => {
    const desc = String(r.description || '');
    const risk = /\b(risks?\s+of\s+[^.]+)/i.exec(desc);
    const hazard = risk ? risk[1].replace(/\s+/g,' ').trim() : '';
    return { RecallID: r.link, URL: 'https://www.gov.uk' + r.link, Title: r.title,
      Products: [{ Name:'', Description: desc }], RecallDate: String(r.public_timestamp || '').slice(0,10),
      Hazards: hazard ? [{ Name: hazard.charAt(0).toUpperCase() + hazard.slice(1) }] : [] };
  });
}
const CPSC_WARNINGS_PAGE = 'https://www.cpsc.gov/Recalls';
const UK_RECALLS_PAGE = 'https://www.gov.uk/product-safety-alerts-reports-recalls';
function cpscWarningUrl(w){
  const u = String((w && w.u) || '');
  return /^\/Warnings\/\d{4}\/[A-Za-z0-9-]{8,300}$/.test(u) ? 'https://www.cpsc.gov' + u : CPSC_WARNINGS_PAGE;
}
function recallNotice(m, region){
  m = m || {};
  const url = String(m.url || '').replace(/^http:\/\/(www\.)?cpsc\.gov\//i, 'https://www.cpsc.gov/');
  if(url !== CPSC_WARNINGS_PAGE && /^https:\/\/([a-z0-9-]+\.)*(cpsc\.gov|saferproducts\.gov|gov\.uk)\/[^\s"'<>]+$/i.test(url))
    return { url, own:true, label: m.kind === 'warning' ? 'View official warning' : 'View official recall', hint:'' };
  if(region === 'GB') return { url:UK_RECALLS_PAGE, own:false, label:'See the official UK list', hint:'' };
  return { url:CPSC_WARNINGS_PAGE, own:false, label:'See it on the CPSC\u2019s list', hint: m.num ? 'On the CPSC\u2019s list, search for ' + m.num + '.' : '' };
}
function warningsForBrand(feed, brand){
  const b = String(brand || '').trim();
  if(!b || !feed || !Array.isArray(feed.warnings)) return [];
  return feed.warnings.filter(w => w && w.t && namesBrand([w.t, w.p, w.co].join(' '), b)).map(w => {
    const due = /\bDue to (.+)$/i.exec(w.t);
    return { RecallID: 'psw-' + (w.n || w.d + '-' + w.t.slice(0, 40)), kind: 'warning', num: w.n || '', URL: cpscWarningUrl(w),
      Title: w.t, Products: [{ Name: w.p || '', Description: '' }], RecallDate: w.d || '',
      Hazards: due ? [{ Name: due[1].charAt(0).toUpperCase() + due[1].slice(1) }] : [], action: w.act || '' };
  });
}
function recallStateFor(prev, region){
  const p = prev || {};
  return (p.region || 'US') === region ? p : {};
}
function recallBrand(name, keys){
  const n = String(name||'').trim();
  return n ? ((keys && keys.length && makerKey(n, keys)) || n) : '';
}
function recallCheckState(warranties, byBrand, prev, todayIso, region, keys){
  prev = prev || {};
  const brandOf = w => recallBrand(w.manufacturer, keys).toLowerCase();
  const failed = new Set(warranties.map(brandOf).filter(b => b && !(b in byBrand)));
  const failedIds = new Set(warranties.filter(w => failed.has(brandOf(w))).map(w => w.id));
  const seen = new Set(), matches = [];
  (prev.matches||[]).filter(m => failedIds.has(m.id)).forEach(m => { seen.add(m.key); matches.push(m); });
  warranties.forEach(w => {
    if(failed.has(brandOf(w))) return;
    const asKnown = keys ? Object.assign({}, w, {manufacturer: recallBrand(w.manufacturer, keys)}) : w;
    const list = (byBrand[brandOf(w)]||[]).filter(rec => recallRelevant(rec, asKnown))
      .sort((a,b) => String(b.RecallDate||'').localeCompare(String(a.RecallDate||''))).slice(0,3);
    list.forEach(rec => { const key=w.id+'|'+(rec.kind==='warning' ? rec.RecallID : (rec.URL||rec.RecallID||rec.Title)); if(seen.has(key)) return; seen.add(key);
      const m={id:w.id, name:w.name, key, title:rec.Title||'Recall', url:rec.URL||'', date:(rec.RecallDate||'').slice(0,10), hazard:((rec.Hazards||[])[0]||{}).Name||''};
      if(rec.kind==='warning') Object.assign(m, {kind:'warning', num:rec.num||'', action:rec.action||''});
      matches.push(m); });
  });
  const state = {checkedAt: failed.size ? (prev.checkedAt||null) : todayIso, matches, dismissed: prev.dismissed||[], incomplete: failed.size>0};
  if(region) state.region = region;
  return { state, failedBrands: failed.size };
}
function activeRecallMatches(state, items){
  const dis = new Set((state && state.dismissed) || []), ids = new Set((items || []).map(w => w.id));
  return ((state && state.matches) || []).filter(m => !dis.has(m.key) && ids.has(m.id));
}
function icsEsc(s){ return String(s||'').replace(/\\/g,'\\\\').replace(/[,;]/g,m=>'\\'+m).replace(/\r\n|\r|\n/g,'\\n').replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g,''); }
function icsStamp(){ const p=n=>String(n).padStart(2,'0'); const d=new Date(); return d.getUTCFullYear()+p(d.getUTCMonth()+1)+p(d.getUTCDate())+'T'+p(d.getUTCHours())+p(d.getUTCMinutes())+p(d.getUTCSeconds())+'Z'; }
function icsEvent(ev){
  if(!/^\d{4}-\d{2}-\d{2}$/.test(String(ev.date||''))) return '';
  const dt=ev.date.replace(/-/g,'');
  const end=iso(addDays(parse(ev.date),1)).replace(/-/g,'');
  const L=['BEGIN:VEVENT','UID:'+String(ev.uid||'').replace(/[^\w.@-]/g,''),'DTSTAMP:'+icsStamp(),'DTSTART;VALUE=DATE:'+dt,'DTEND;VALUE=DATE:'+end,'SUMMARY:'+icsEsc(ev.summary)];
  if(ev.desc) L.push('DESCRIPTION:'+icsEsc(ev.desc));
  if(ev.rrule) L.push('RRULE:'+ev.rrule);
  const p=n=>String(n).padStart(2,'0');
  (ev.alarms||[]).forEach(days=>{
    const t=addDays(parse(ev.date),-days);
    const stamp=t.getFullYear()+p(t.getMonth()+1)+p(t.getDate())+'T090000';
    L.push('BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+icsEsc(ev.summary),'TRIGGER;VALUE=DATE-TIME:'+stamp,'END:VALARM');
  });
  L.push('END:VEVENT');
  return L.join('\r\n');
}
function buildICS(events){
  return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//'+APP_NAME+'//Reminders//EN','CALSCALE:GREGORIAN','METHOD:PUBLISH',
    ...events.filter(Boolean).map(icsEvent).filter(Boolean),'END:VCALENDAR'].join('\r\n');
}
function warrantyEvent(w){
  if(!w || !w.expiry) return null;
  return { uid:'w-'+w.id+'@frogcog', date:w.expiry,
    summary:'\u26a0\ufe0f Warranty ends: '+(w.name||'item'),
    desc:[[w.manufacturer,w.model].filter(Boolean).join(' '), w.store?('Bought at '+w.store):'', 'Tracked in '+APP_NAME+' \u2014 open it to register for warranty or decide about a protection plan before it ends.'].filter(Boolean).join('\n'),
    alarms:[30,7] };
}
function planEvent(w){
  const c = w && w.plan;
  if(!c || planDaysLeft(w)===null) return null;
  return { uid:'p-'+w.id+'@frogcog', date:c.ends,
    summary:'\ud83d\udee1\ufe0f Protection plan ends: '+(w.name||'item'),
    desc:[c.provider?('Plan with '+c.provider):'', c.ref?('Plan number '+c.ref):'', 'Tracked in '+APP_NAME+' \u2014 open it to renew the plan or compare others before it ends.'].filter(Boolean).join('\n'),
    alarms:[30,7] };
}
function returnWindow(w, todayIso){
  const d = parse(w && w.returnBy), t0 = parse(todayIso || iso(today0()));
  if(!d || !t0) return null;
  const daysLeft = Math.round((d - t0) / 86400000);
  return daysLeft < 0 ? null : { date: w.returnBy, daysLeft };
}
function regEvent(w, rule, todayIso, state){
  if(!w || w.regConfirmed) return null;
  const dl = registrationDeadline(w, rule, todayIso, state);
  if(!dl || dl.notRequired || dl.daysLeft < 0) return null;
  return { uid:'g-'+w.id+'@frogcog', date:dl.date,
    summary:'\ud83d\udcdd Last day to register: '+(w.name||'item'),
    desc:[[w.manufacturer,w.model].filter(Boolean).join(' '), dl.gives?('Registering keeps '+dl.gives+'.'):'', 'Tracked in '+APP_NAME+' \u2014 open it to register with the maker.'].filter(Boolean).join('\n'),
    alarms:[14,3] };
}
function returnEvent(w){
  if(!w || !w.returnBy) return null;
  return { uid:'r-'+w.id+'@frogcog', date:w.returnBy,
    summary:'\u21a9\ufe0f Last day to return: '+(w.name||'item'),
    desc:[w.store?('Bought at '+w.store):'', 'Tracked in '+APP_NAME+' \u2014 unbox it and check it works while it can still go back.'].filter(Boolean).join('\n'),
    alarms:[3,1] };
}
function maintEvent(m){
  if(!m || !m.nextDue) return null;
  const ev={ uid:'m-'+m.id+'@frogcog', date:m.nextDue,
    summary:'\ud83d\udd27 '+(m.title||'Maintenance'),
    desc:[m.spec?('\ud83d\udd0b '+m.spec):'', m.product?('Where: '+m.product):''].filter(Boolean).join('\n'),
    alarms:[3] };
  if(m.interval>0) ev.rrule='FREQ=MONTHLY;INTERVAL='+m.interval;
  return ev;
}
const SEASONS = ['spring','summer','autumn','winter'];
const SEASON_START_MONTH = {spring:2, summer:5, autumn:8, winter:11};
function seasonOf(todayIso){
  const t = parse(todayIso || iso(today0()));
  const m = t.getMonth();
  const name = m >= 2 && m <= 4 ? 'spring' : m >= 5 && m <= 7 ? 'summer' : m >= 8 && m <= 10 ? 'autumn' : 'winter';
  const year = (name === 'winter' && m < 2) ? t.getFullYear() - 1 : t.getFullYear();
  const start = new Date(year, SEASON_START_MONTH[name], 1);
  const end = addDays(addMonths(start, 3), -1);
  return { name, id: year + '-' + name, start: iso(start), end: iso(end), daysLeft: Math.round((end - t) / 86400000) };
}
function seasonLabel(name, region){
  if(name === 'autumn') return region === 'GB' ? 'Autumn' : 'Fall';
  return name ? name.charAt(0).toUpperCase() + name.slice(1) : '';
}
function seasonRank(id){
  const m = /^(\d{4})-(spring|summer|autumn|winter)$/.exec(String(id || ''));
  return m ? parseInt(m[1], 10) * 4 + SEASONS.indexOf(m[2]) : -1;
}
function seasonalState(raw){
  const r = (raw && typeof raw === 'object') ? raw : {};
  const done = {};
  Object.keys(r.done && typeof r.done === 'object' ? r.done : {}).forEach(id => {
    if(seasonRank(id) >= 0 && r.done[id] && typeof r.done[id] === 'object') done[id] = Object.assign({}, r.done[id]);
  });
  return { v:1, done, hide: Array.isArray(r.hide) ? r.hide.filter(k => typeof k === 'string') : [], off: r.off === true };
}
const SEASONS_KEPT = 4;
function pruneSeasonal(st){
  const ids = Object.keys(st.done).sort((a, b) => seasonRank(b) - seasonRank(a)).slice(0, SEASONS_KEPT);
  const done = {}; ids.forEach(id => { if(Object.keys(st.done[id]).length) done[id] = st.done[id]; });
  return Object.assign({}, st, {done});
}
function tickSeasonal(state, seasonId, key, dateIso){
  const st = seasonalState(state);
  st.done[seasonId] = Object.assign({}, st.done[seasonId] || {}, {[key]: dateIso || iso(today0())});
  return pruneSeasonal(st);
}
function untickSeasonal(state, seasonId, key){
  const st = seasonalState(state);
  if(st.done[seasonId]){ const d = Object.assign({}, st.done[seasonId]); delete d[key]; st.done[seasonId] = d; }
  return pruneSeasonal(st);
}
function hideSeasonal(state, key){ const st = seasonalState(state); if(!st.hide.includes(key)) st.hide = st.hide.concat(key); return st; }
function unhideSeasonal(state, key){ const st = seasonalState(state); st.hide = st.hide.filter(k => k !== key); return st; }
function mergeSeasonal(mine, theirs){
  const a = seasonalState(mine), b = seasonalState(theirs);
  Object.keys(b.done).forEach(id => { a.done[id] = Object.assign({}, b.done[id], a.done[id] || {}); });
  a.hide = a.hide.concat(b.hide.filter(k => !a.hide.includes(k)));
  return pruneSeasonal(a);
}
function seasonalDueRow(res){
  if(!res || !res.counts || !res.counts.todo) return null;
  const left = res.counts.todo;
  return { kind:'season', urgency:2, days:res.season.daysLeft, id:res.season.id, title:res.label + ' home checklist',
    sub:left + ' job' + (left === 1 ? '' : 's') + ' left this season', action:'season', todo:left };
}
const SEASON_EMOJI = {spring:'\ud83c\udf31', summer:'\u2600\ufe0f', autumn:'\ud83c\udf42', winter:'\u2744\ufe0f'};
function nextSeasonStart(name, todayIso){
  const t = parse(todayIso || iso(today0()));
  let d = new Date(t.getFullYear(), SEASON_START_MONTH[name], 1);
  if(d < t) d = new Date(t.getFullYear() + 1, SEASON_START_MONTH[name], 1);
  return iso(d);
}
function seasonEvents(region, todayIso){
  return SEASONS.map(name => {
    const label = seasonLabel(name, region);
    return { uid:'season-' + name + '@frogcog', date:nextSeasonStart(name, todayIso), summary:SEASON_EMOJI[name] + ' ' + label + ' home checklist',
      desc:'Your ' + label.toLowerCase() + ' home checklist is ready in ' + APP_NAME + ': a few short jobs for the season, each with its source.',
      rrule:'FREQ=MONTHLY;INTERVAL=12', alarms:[0] };
  });
}
const CHECKLIST_EVERY = ['month','quarter','year','occasion'];
const CHECKLIST_LIMIT = 50, CHECKLIST_JOB_LIMIT = 80, CHECKLIST_RUNS_KEPT = 30;
const _clId = v => typeof v==='string' && /^[A-Za-z0-9_-]{1,40}$/.test(v);
const _clStr = (v, n) => String(v==null?'':v).replace(/\s+/g,' ').trim().slice(0, n);
function checklistWhen(w){
  const x = (w && typeof w==='object') ? w : {}, every = CHECKLIST_EVERY.includes(x.every) ? x.every : 'occasion';
  const m = parseInt(x.month, 10);
  return every==='year' ? {every, month: m>=0 && m<=11 ? m : 0} : {every};
}
function _clJob(j){
  if(!j || typeof j!=='object' || !_clId(j.id)) return null;
  const text = _clStr(j.text, 200); if(!text) return null;
  const out = {id:j.id, text, note:String(j.note==null?'':j.note).trim().slice(0, 500)};
  const l = j.link;
  if(l && l.kind==='item' && _clId(l.id)) out.link = {kind:'item', id:l.id};
  else if(l && l.kind==='room' && _clStr(l.name, 80)) out.link = {kind:'room', name:_clStr(l.name, 80)};
  if(typeof j.src==='string' && /^https:\/\//.test(j.src) && j.orig===text){ out.src = j.src.slice(0, 500); out.orig = text; if(j.why) out.why = _clStr(j.why, 300); }
  return out;
}
function sanitizeChecklists(raw, homeIds, map){
  const known = Array.isArray(homeIds) ? new Set(homeIds) : null, seen = new Set(), out = [];
  (Array.isArray(raw) ? raw : []).forEach(l=>{
    if(!l || typeof l!=='object' || !_clId(l.id) || seen.has(l.id) || out.length>=CHECKLIST_LIMIT) return;
    const name = _clStr(l.name, 80); if(!name) return;
    seen.add(l.id);
    const jseen = new Set(), jobs = (Array.isArray(l.jobs) ? l.jobs : []).map(_clJob).filter(j=>j && !jseen.has(j.id) && jseen.add(j.id)).slice(0, CHECKLIST_JOB_LIMIT);
    let homes = (Array.isArray(l.homes) ? l.homes : []).map(h=>map && map[h] ? map[h] : h).filter(_clId);
    homes = homes.filter((h,i)=>homes.indexOf(h)===i);
    if(known && homes.length){ const ok = homes.filter(h=>known.has(h)); homes = ok.length ? ok : [MAIN_HOME]; }
    const rec = {id:l.id, name, when:checklistWhen(l.when), homes, jobs, createdAt: typeof l.createdAt==='number' ? l.createdAt : 0};
    if(typeof l.tpl==='string' && _clId(l.tpl)) rec.tpl = l.tpl;
    if(l.sample===true) rec.sample = true;
    out.push(rec);
  });
  return out;
}
function sanitizeChecklistTicks(raw){
  const out = {}, r = (raw && typeof raw==='object' && !Array.isArray(raw)) ? raw : {};
  Object.keys(r).filter(_clId).forEach(l=>{ const hs = r[l]; if(!hs || typeof hs!=='object') return;
    Object.keys(hs).filter(_clId).forEach(h=>{ const ps = hs[h]; if(!ps || typeof ps!=='object') return;
      Object.keys(ps).filter(p=>/^\d{4}(-\d{2}|-Q[1-4])?$/.test(p)).forEach(p=>{ const js = ps[p]; if(!js || typeof js!=='object') return;
        Object.keys(js).filter(j=>_clId(j) && /^\d{4}-\d{2}-\d{2}$/.test(js[j])).forEach(j=>{
          ((out[l] = out[l] || {})[h] = out[l][h] || {})[p] = Object.assign(out[l][h][p] || {}, {[j]:js[j]}); }); }); }); });
  return _pruneClTicks(out);
}
function _pruneClTicks(t){
  Object.keys(t).forEach(l=>Object.keys(t[l]).forEach(h=>{
    const keep = Object.keys(t[l][h]).filter(p=>Object.keys(t[l][h][p]).length).sort().reverse().slice(0, 2), ps = {};
    keep.forEach(p=>{ ps[p] = t[l][h][p]; }); t[l][h] = ps;
  }));
  return t;
}
function mergeChecklistTicks(mine, theirs, map){
  const a = sanitizeChecklistTicks(mine), b = sanitizeChecklistTicks(theirs);
  Object.keys(b).forEach(l=>Object.keys(b[l]).forEach(h0=>{ const h = (map && map[h0]) || h0;
    Object.keys(b[l][h0]).forEach(p=>{ ((a[l] = a[l] || {})[h] = a[l][h] || {})[p] = Object.assign({}, b[l][h0][p], a[l][h][p] || {}); }); }));
  return _pruneClTicks(a);
}
function sanitizeChecklistRuns(raw, map){
  const seen = new Set(), dateOk = s => /^\d{4}-\d{2}-\d{2}$/.test(s||'');
  return (Array.isArray(raw) ? raw : []).filter(r=>r && _clId(r.id) && _clId(r.listId) && dateOk(r.started) && !seen.has(r.id) && seen.add(r.id)).map(r=>{
    const ticks = {}; Object.keys(r.ticks && typeof r.ticks==='object' ? r.ticks : {}).forEach(j=>{ if(_clId(j) && dateOk(r.ticks[j])) ticks[j] = r.ticks[j]; });
    const h = (map && map[r.homeId]) || r.homeId;
    return {id:r.id, listId:r.listId, homeId:_clId(h) ? h : MAIN_HOME, started:r.started, finished:dateOk(r.finished) ? r.finished : '', ticks,
      name:_clStr(r.name, 80), jobs:(Array.isArray(r.jobs) ? r.jobs : []).filter(j=>j && _clId(j.id)).map(j=>({id:j.id, text:_clStr(j.text, 200)})).slice(0, CHECKLIST_JOB_LIMIT)};
  });
}
function _pruneRuns(runs){
  const n = {};
  return runs.slice().sort((a,b)=>(b.finished||'9999').localeCompare(a.finished||'9999') || b.started.localeCompare(a.started))
    .filter(r=>!r.finished || (n[r.listId] = (n[r.listId]||0)+1) <= CHECKLIST_RUNS_KEPT)
    .sort((a,b)=>a.started.localeCompare(b.started));
}
function mergeChecklistRuns(mine, theirs, map){
  const a = sanitizeChecklistRuns(mine), b = sanitizeChecklistRuns(theirs, map), byId = new Map(a.map(r=>[r.id, r]));
  b.forEach(r=>{ const m = byId.get(r.id);
    if(!m) byId.set(r.id, r);
    else byId.set(r.id, Object.assign({}, m, {ticks:Object.assign({}, r.ticks, m.ticks), finished:m.finished || r.finished})); });
  return _pruneRuns(Array.from(byId.values()));
}
function mergeChecklists(mine, theirs){
  const out = (mine||[]).map(l=>Object.assign({}, l)), byId = new Map(out.map(l=>[l.id, l]));
  (theirs||[]).forEach(l=>{ const m = byId.get(l.id);
    if(!m){ if(out.length < CHECKLIST_LIMIT){ out.push(l); byId.set(l.id, l); } return; }
    const ids = new Set(m.jobs.map(j=>j.id));
    m.jobs = m.jobs.concat(l.jobs.filter(j=>!ids.has(j.id))).slice(0, CHECKLIST_JOB_LIMIT); });
  return out;
}
const RECORD_KINDS = ['in','out','check'];
const _recPhoto = p => (p && typeof p==='object' && _clId(p.k)) ? {k:p.k, takenIso:/^\d{4}-\d{2}-\d{2}$/.test(p.takenIso||'') ? p.takenIso : '', addedIso:/^\d{4}-\d{2}-\d{2}$/.test(p.addedIso||'') ? p.addedIso : ''} : null;
const _recRoom = r => ({name:_clStr(r && r.name, 60), note:String((r && r.note) || '').slice(0, 2000), photos:((r && r.photos) || []).map(_recPhoto).filter(Boolean).slice(0, 60),
  extra:((r && r.extra) || []).filter(x=>x && /^\d{4}-\d{2}-\d{2}$/.test(x.dateIso||'')).map(x=>({dateIso:x.dateIso, text:String(x.text||'').slice(0, 2000), photos:(x.photos||[]).map(_recPhoto).filter(Boolean).slice(0, 20)}))});
function recordPhotoKeys(rec){
  if(!rec) return [];
  return [].concat(...rec.rooms.map(x=>x.photos.map(p=>p.k).concat(...x.extra.map(e=>e.photos.map(p=>p.k)))), rec.meters.filter(m=>m.photo).map(m=>m.photo.k));
}
function sanitizeRecords(raw, map){
  const seen = new Set(), d = s => /^\d{4}-\d{2}-\d{2}$/.test(s||'');
  return (Array.isArray(raw) ? raw : []).filter(r=>r && _clId(r.id) && d(r.started) && !seen.has(r.id) && seen.add(r.id)).slice(0, 100).map(r=>{
    const h = (map && map[r.homeId]) || r.homeId;
    const ticks = {}; Object.keys(r.ticks && typeof r.ticks==='object' ? r.ticks : {}).forEach(k=>{ if(_clId(k) && d(r.ticks[k])) ticks[k] = r.ticks[k]; });
    return {id:r.id, kind:RECORD_KINDS.includes(r.kind) ? r.kind : 'in', homeId:_clId(h) ? h : MAIN_HOME, started:r.started, sealedIso:d(r.sealedIso) ? r.sealedIso : '',
      pairOf:_clId(r.pairOf) ? r.pairOf : '', rooms:(Array.isArray(r.rooms) ? r.rooms : []).map(_recRoom).filter(x=>x.name).slice(0, 40),
      meters:(Array.isArray(r.meters) ? r.meters : []).filter(m=>m && _clStr(m.name, 40)).slice(0, 10).map(m=>{ const o = {name:_clStr(m.name, 40), reading:_clStr(m.reading, 40)}; const p = _recPhoto(m.photo); if(p) o.photo = p; return o; }),
      keys:_clStr(r.keys, 200), ticks};
  });
}
function mergeRecords(mine, theirs){
  const have = new Set((mine||[]).map(r=>r.id));
  return (mine||[]).concat((theirs||[]).filter(r=>!have.has(r.id))).slice(0, 100);
}
function importRecordPhotos(records, photos, makeId){
  const isImg = v => typeof v==='string' && isImageDataUrl(v), newPhotos = {};
  const move = p => { if(!p || !isImg((photos||{})[p.k])) return null; const k = makeId(); newPhotos[k] = photos[p.k]; return Object.assign({}, p, {k}); };
  const out = (records||[]).map(r=>Object.assign({}, r, {
    rooms:r.rooms.map(x=>Object.assign({}, x, {photos:x.photos.map(move).filter(Boolean), extra:x.extra.map(e=>Object.assign({}, e, {photos:e.photos.map(move).filter(Boolean)}))})),
    meters:r.meters.map(m=>{ const o = Object.assign({}, m); delete o.photo; const p = m.photo ? move(m.photo) : null; if(p) o.photo = p; return o; })}));
  return {records:out, photos:newPhotos};
}
const PROBLEM_LIMIT = 300;
const PROBLEM_HOW = [['email','By email'],['phone','By phone'],['text','By text message'],['letter','By letter'],['person','In person'],['online','Through an app or website']];
const _pDay = s => /^\d{4}-\d{2}-\d{2}$/.test(s||'') && !isNaN(parse(s));
function problemPhotoKeys(p){ return p ? (p.photos||[]).map(x=>x.k).concat(...(p.updates||[]).map(u=>(u.photos||[]).map(x=>x.k))) : []; }
function sanitizeProblems(raw, map){
  const seen = new Set();
  return (Array.isArray(raw) ? raw : []).filter(p=>p && _clId(p.id) && _clStr(p.title, 120) && _pDay(p.noticedIso) && !seen.has(p.id) && seen.add(p.id)).slice(0, PROBLEM_LIMIT).map(p=>{
    const h = (map && map[p.homeId]) || p.homeId;
    return {id:p.id, homeId:_clId(h) ? h : MAIN_HOME, title:_clStr(p.title, 120), room:_clStr(p.room, 60), noticedIso:p.noticedIso, note:String(p.note||'').slice(0, 2000),
      photos:(Array.isArray(p.photos) ? p.photos : []).map(_recPhoto).filter(Boolean).slice(0, 30),
      told:(Array.isArray(p.told) ? p.told : []).filter(t=>t && _pDay(t.dateIso) && _clStr(t.who, 80)).slice(0, 50)
        .map(t=>({dateIso:t.dateIso, who:_clStr(t.who, 80), how:PROBLEM_HOW.some(x=>x[0]===t.how) ? t.how : '', note:_clStr(t.note, 500)})),
      updates:(Array.isArray(p.updates) ? p.updates : []).filter(u=>u && _pDay(u.dateIso)).slice(0, 100).map(u=>{
        const o = {dateIso:u.dateIso, text:String(u.text||'').slice(0, 2000), photos:(Array.isArray(u.photos) ? u.photos : []).map(_recPhoto).filter(Boolean).slice(0, 20)};
        if(_pDay(u.reopenedFrom)) o.reopenedFrom = u.reopenedFrom; return o; }),
      fixedIso:_pDay(p.fixedIso) ? p.fixedIso : '', fixedNote:_clStr(p.fixedNote, 500), createdAt:Number(p.createdAt)||0};
  });
}
function mergeProblems(have, incoming){ const ids = new Set((have||[]).map(p=>p.id)); return (have||[]).concat((incoming||[]).filter(p=>!ids.has(p.id))).slice(0, PROBLEM_LIMIT); }
function importProblemPhotos(problems, photos, makeId){
  const isImg = v => typeof v==='string' && isImageDataUrl(v), newPhotos = {};
  const move = p => { if(!p || !isImg((photos||{})[p.k])) return null; const k = makeId(); newPhotos[k] = photos[p.k]; return Object.assign({}, p, {k}); };
  return {problems:(problems||[]).map(p=>Object.assign({}, p, {photos:p.photos.map(move).filter(Boolean), updates:p.updates.map(u=>Object.assign({}, u, {photos:u.photos.map(move).filter(Boolean)}))})), photos:newPhotos};
}
const GUIDE_SPOT_KEYS = ['water','power','gas'], GUIDE_TEXT_KEYS = ['heating','bins','kept','notes'];
function sanitizeGuide(g){
  const x = g && typeof g==='object' && !Array.isArray(g) ? g : {}, sp = x.spots && typeof x.spots==='object' ? x.spots : {}, tx = x.texts && typeof x.texts==='object' ? x.texts : {};
  const spots = {}, texts = {};
  GUIDE_SPOT_KEYS.forEach(k=>{ const s = sp[k] || {}, o = {where:_clStr(s.where, 200)}, p = _recPhoto(s.photo); if(p) o.photo = p; spots[k] = o; });
  GUIDE_TEXT_KEYS.forEach(k=>{ texts[k] = String(tx[k]==null ? '' : tx[k]).trim().slice(0, 1000); });
  return {spots, texts, contacts:(Array.isArray(x.contacts) ? x.contacts : []).filter(_clId).slice(0, 30), items:x.items!==false, sizes:x.sizes!==false,
    updated:/^\d{4}-\d{2}-\d{2}$/.test(x.updated||'') ? x.updated : ''};
}
function sanitizeGuides(raw, map){
  const out = {}; if(!raw || typeof raw!=='object' || Array.isArray(raw)) return out;
  Object.keys(raw).forEach(id=>{ const to = (map && map[id]) || id; if(_clId(to) && !out[to]) out[to] = sanitizeGuide(raw[id]); });
  return out;
}
function guidePhotoKeys(g){ const o = sanitizeGuide(g); return GUIDE_SPOT_KEYS.map(k=>o.spots[k].photo && o.spots[k].photo.k).filter(Boolean); }
function guideFilled(g){
  const o = sanitizeGuide(g);
  return GUIDE_SPOT_KEYS.filter(k=>o.spots[k].where || o.spots[k].photo).length + GUIDE_TEXT_KEYS.filter(k=>o.texts[k]).length;
}
function importGuidePhotos(guides, photos, makeId){
  const isImg = v => typeof v==='string' && isImageDataUrl(v), newPhotos = {}, out = {};
  Object.keys(guides||{}).forEach(id=>{ const g = sanitizeGuide(guides[id]);
    GUIDE_SPOT_KEYS.forEach(k=>{ const p = g.spots[k].photo; if(!p) return; if(isImg((photos||{})[p.k])){ const nk = makeId(); newPhotos[nk] = photos[p.k]; g.spots[k].photo = Object.assign({}, p, {k:nk}); } else delete g.spots[k].photo; });
    out[id] = g; });
  return {guides:out, photos:newPhotos};
}
const VISIT_LIMIT = 300;
const _vDay = s => /^\d{4}-\d{2}-\d{2}$/.test(s||'') && !isNaN(parse(s));
function sanitizeVisits(raw, map, ids){
  const seen = new Set(), to = (m, k) => (m && m[k]) || k;
  return (Array.isArray(raw) ? raw : []).filter(v=>v && _clId(v.id) && _vDay(v.created) && !seen.has(v.id) && seen.add(v.id)).slice(-VISIT_LIMIT).map(v=>{
    const picked = [...new Set((Array.isArray(v.picked) ? v.picked : []).filter(k=>typeof k==='string' && /^[mwp]:[A-Za-z0-9_-]{1,40}$/.test(k))
      .map(k=>!ids || k[0]==='p' ? k : (ids[k.slice(2)] ? k.slice(0,2)+ids[k.slice(2)] : null)).filter(Boolean))];
    const contactId = to(ids, v.contactId);
    const o = {id:v.id, contactId:_clId(contactId) ? contactId : '', contactName:_clStr(v.contactName, 80), created:v.created, picked,
      homes:[...new Set((Array.isArray(v.homes) ? v.homes : []).map(h=>to(map, h)).filter(_clId))], state:v.state==='done' ? 'done' : 'planned'};
    if(_vDay(v.askedIso)){ o.askedIso = v.askedIso; o.askedHow = PROBLEM_HOW.some(h=>h[0]===v.askedHow) ? v.askedHow : ''; }
    if(_vDay(v.bookedFor)) o.bookedFor = v.bookedFor;
    if(o.state==='done') o.doneAt = _vDay(v.doneAt) ? v.doneAt : v.created;
    if(!ids && _clId(v.receiptId)) o.receiptId = v.receiptId;
    return o;
  });
}
function mergeVisits(have, incoming){ const ids = new Set((have||[]).map(v=>v.id)); return (have||[]).concat((incoming||[]).filter(v=>!ids.has(v.id))).slice(-VISIT_LIMIT); }
const TURNOVER_LIMIT = 100;
function sanitizeTurnovers(raw, map){
  const seen = new Set();
  return (Array.isArray(raw) ? raw : []).filter(t=>t && _clId(t.id) && _vDay(t.started) && !seen.has(t.id) && seen.add(t.id)).slice(-TURNOVER_LIMIT).map(t=>{
    const h = (map && map[t.homeId]) || t.homeId;
    return {id:t.id, homeId:_clId(h) ? h : MAIN_HOME, started:t.started, readyIso:_vDay(t.readyIso) && t.readyIso>=t.started ? t.readyIso : '', note:String(t.note||'').slice(0, 2000)};
  });
}
function mergeTurnovers(have, incoming){ const ids = new Set((have||[]).map(t=>t.id)); return (have||[]).concat((incoming||[]).filter(t=>!ids.has(t.id))).slice(-TURNOVER_LIMIT); }
const SCHEMA_VERSION = 1;
function validateImport(d){
  if(!d || typeof d!=='object' || Array.isArray(d)) return {ok:false, error:'That file is not a '+APP_NAME+' backup.'};
  if(d.schemaVersion!==undefined && typeof d.schemaVersion==='number' && d.schemaVersion>SCHEMA_VERSION){
    return {ok:false, error:'This backup was made with a newer version of the app \u2014 update the app, then try again.'};
  }
  if(d.warranties!==undefined && !Array.isArray(d.warranties)) return {ok:false, error:'This file is not a '+APP_NAME+' backup (products list is the wrong shape).'};
  if(d.maintenance!==undefined && !Array.isArray(d.maintenance)) return {ok:false, error:'This file is not a '+APP_NAME+' backup (reminders list is the wrong shape).'};
  if(d.contacts!==undefined && !Array.isArray(d.contacts)) return {ok:false, error:'This file is not a '+APP_NAME+' backup (contacts list is the wrong shape).'};
  const warranties = (d.warranties||[]).filter(w=>w && typeof w==='object' && !Array.isArray(w)).slice(0, IMPORT_MAX_RECORDS);
  const maintenance = (d.maintenance||[]).filter(m=>m && typeof m==='object' && !Array.isArray(m)).slice(0, IMPORT_MAX_RECORDS);
  const contacts = (d.contacts||[]).filter(c=>c && typeof c==='object' && !Array.isArray(c)).slice(0, IMPORT_MAX_RECORDS);
  const profile = (d.profile && typeof d.profile==='object' && !Array.isArray(d.profile)) ? cleanImportedValue(d.profile, 0) : null;
  const photos = (d.photos && typeof d.photos==='object' && !Array.isArray(d.photos)) ? d.photos : {};
  const manuals = (d.manuals && typeof d.manuals==='object' && !Array.isArray(d.manuals)) ? d.manuals : {};
  const nManuals = warranties.filter(w=>w.manual && typeof w.manual==='object' && typeof w.manual.k==='string'
    && Object.prototype.hasOwnProperty.call(manuals, w.manual.k) && typeof manuals[w.manual.k]==='string').length;
  return {
    ok:true, warranties, maintenance, contacts, profile, photos, manuals,
    homePlan: d.homePlan!==undefined ? d.homePlan : undefined,
    exported: typeof d.exported==='string' ? d.exported : null,
    counts: {warranties:warranties.length, maintenance:maintenance.length, contacts:contacts.length, hasProfile:!!profile, manuals:nManuals}
  };
}
const MANUAL_MAX_BYTES = 100*1024*1024;
const BACKUP_MANUALS_MAX_BYTES = 30*1024*1024;
function bytesToBase64(bytes){
  const u = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes || 0);
  let bin = '';
  for(let i=0; i<u.length; i+=0x8000) bin += String.fromCharCode.apply(null, u.subarray(i, i+0x8000));
  return btoa(bin);
}
function base64ToBytes(s){
  if(typeof s!=='string') return null;
  let bin; try{ bin = atob(s); }catch(e){ return null; }
  const u = new Uint8Array(bin.length);
  for(let i=0; i<bin.length; i++) u[i] = bin.charCodeAt(i);
  return u;
}
function backupManualPlan(items, limit){
  const max = limit>0 ? limit : BACKUP_MANUALS_MAX_BYTES;
  const all = (items||[]).filter(w=>w && w.manual && typeof w.manual==='object' && w.manual.k)
    .map(w=>({id:w.id, k:w.manual.k, item:w.name||'', name:w.manual.name||'Manual', size:Number(w.manual.size)>0 ? Number(w.manual.size) : 0}));
  const include = [], leftOut = []; let bytes = 0;
  all.slice().sort((a,b)=>a.size-b.size).forEach(m=>{ if(bytes+m.size<=max){ include.push(m); bytes += m.size; } else leftOut.push(m); });
  return {include, leftOut, bytes, limit:max};
}
const IMPORT_DAY_FIELDS = ['purchased', 'expiry', 'installed', 'returnBy', 'lastDone', 'nextDue'];
const IMPORT_NUM_FIELDS = ['price', 'replaceEst', 'createdAt'];
const IMPORT_COUNT_FIELDS = {interval:1200, qty:9999};
const IMPORT_MAX_TEXT = 100000, IMPORT_MAX_LIST = 1000, IMPORT_MAX_FIELDS = 200, IMPORT_MAX_DEPTH = 6, IMPORT_MAX_RECORDS = 5000;
function cleanImportedValue(v, depth){
  if(typeof v==='string') return v.length>IMPORT_MAX_TEXT ? v.slice(0, IMPORT_MAX_TEXT) : v;
  if(typeof v==='number') return isFinite(v) ? v : undefined;
  if(typeof v==='boolean' || v===null) return v;
  if(!v || typeof v!=='object' || depth>=IMPORT_MAX_DEPTH) return undefined;
  if(Array.isArray(v)) return v.slice(0, IMPORT_MAX_LIST).map(x=>cleanImportedValue(x, depth+1)).filter(x=>x!==undefined);
  const out = {};
  Object.keys(v).slice(0, IMPORT_MAX_FIELDS).forEach(k=>{
    if(!/^[A-Za-z0-9_-]{1,60}$/.test(k) || k==='__proto__' || k==='constructor' || k==='prototype') return;
    const c = cleanImportedValue(v[k], depth+1);
    if(k==='currency' && !safeCurrency(c)) return;
    if(c!==undefined) out[k] = c;
  });
  return out;
}
function cleanImportedRecord(rec){
  const r = cleanImportedValue(rec, 0);
  if(!r || typeof r!=='object' || Array.isArray(r)) return {};
  IMPORT_DAY_FIELDS.forEach(k=>{ if(k in r && r[k]!=='' && !(typeof r[k]==='string' && /^\d{4}-\d{2}-\d{2}$/.test(r[k]))) delete r[k]; });
  IMPORT_NUM_FIELDS.forEach(k=>{
    if(!(k in r) || r[k]===null) return;
    if(typeof r[k]==='string' && /^\d{1,12}(\.\d{1,6})?$/.test(r[k].trim())) r[k] = Number(r[k].trim());
    if(typeof r[k]!=='number' || r[k]<0) delete r[k];
  });
  Object.keys(IMPORT_COUNT_FIELDS).forEach(k=>{
    if(!(k in r)) return;
    const n = typeof r[k]==='string' && /^\d{1,6}$/.test(r[k].trim()) ? Number(r[k].trim()) : r[k];
    if(typeof n==='number' && n>=1 && n<=IMPORT_COUNT_FIELDS[k] && Math.floor(n)===n) r[k] = n; else delete r[k];
  });
  if('regLink' in r && !(typeof r.regLink==='string' && safeHttpsUrl(r.regLink) && !/[\s"'<>]/.test(r.regLink))) delete r.regLink;
  return r;
}
function sanitizeImportedRecords(warranties, maintenance, photos, contacts, manuals){
  photos = photos || {};
  manuals = (manuals && typeof manuals==='object') ? manuals : {};
  const newPhotos = {}, newManuals = {}, manualsMissing = [];
  const remap = (rec, isItem) => {
    const r = cleanImportedRecord(rec);
    const oldId = r.id;
    r.id = uid();
    const man = r.manual; delete r.manual;
    if(isItem && man && typeof man==='object' && typeof man.k==='string'){
      const name = safeFileName(man.name, 'Manual.pdf');
      const bytes = Object.prototype.hasOwnProperty.call(manuals, man.k) ? base64ToBytes(manuals[man.k]) : null;
      if(bytes && bytes.length<=MANUAL_MAX_BYTES && isPdfBytes(bytes)){
        const k = uid();
        newManuals[k] = bytes;
        r.manual = {k, name, size:bytes.length};
        if(typeof man.savedAt==='string' && /^\d{4}-\d{2}-\d{2}$/.test(man.savedAt)) r.manual.savedAt = man.savedAt;
      } else manualsMissing.push({id:r.id, item:typeof r.name==='string' ? r.name : '', name});
    }
    if(r.photo && isImageDataUrl(photos[oldId])) newPhotos[r.id] = photos[oldId];
    if(Array.isArray(r.docs)){
      r.docs = r.docs.map(d=>{
        if(!d || typeof d!=='object' || !isImageDataUrl(photos[d.k])) return null;
        const k = uid();
        newPhotos[k] = photos[d.k];
        return {k, label: typeof d.label==='string' ? d.label.slice(0,200) : 'Photo'};
      }).filter(Boolean);
    }
    return r;
  };
  const idMap = {};
  const remapAll = (list, isItem) => list.map(rec => { const r = remap(rec, isItem); if(rec && rec.id) idMap[rec.id] = r.id; return r; });
  const ws = remapAll(warranties, true), ms = remapAll(maintenance), cs = remapAll(contacts||[]);
  const wIds = new Set(ws.map(w=>w.id));
  ms.forEach(m=>{ if(m.itemId!==undefined){ const to = idMap[m.itemId]; if(to && wIds.has(to)) m.itemId = to; else delete m.itemId; } });
  return { warranties: ws, maintenance: ms, contacts: cs, photos: newPhotos, idMap, manuals: newManuals, manualsMissing };
}
const RECEIPT_TYPES = [['purchase','Purchase'],['repair','Repair'],['upkeep','Upkeep'],['improvement','Improvement'],['plan','Protection plan'],['other','Other cost']];
const receiptTypeLabel = t => (RECEIPT_TYPES.find(x=>x[0]===t)||[0,'Receipt'])[1];
function receiptRecord(f, existing, nowMs){
  const g = k => String((f||{})[k]==null ? '' : f[k]).trim();
  const type = RECEIPT_TYPES.some(t=>t[0]===g('type')) ? g('type') : 'purchase';
  const title = g('title').slice(0,200);
  if(!title) return {error:'Say what this receipt is for, for example "Boiler service" or "New roof".'};
  const date = /^\d{4}-\d{2}-\d{2}$/.test(g('date')) ? g('date') : '';
  const n = parseFloat(g('amount').replace(/[^0-9.]/g,''));
  const amount = isNaN(n) ? null : Math.round(n*100)/100;
  const old = existing || {};
  return {record:{ id:old.id||uid(), type, title, date, amount, currency:safeCurrency(g('currency'))||safeCurrency(old.currency), store:g('store').slice(0,120),
    who:g('who').slice(0,120), label:cleanCostLabel(g('label')), itemId:g('itemId')||null, maintId:g('maintId')||null, text:g('text').slice(0,20000),
    notes:g('notes').slice(0,2000), docs:Array.isArray(old.docs)?old.docs:[], createdAt:old.createdAt||nowMs||Date.now() }};
}
function receiptRows(o){
  const ws = o.warranties||[], ms = o.maintenance||[], rs = o.receipts||[];
  const byW = Object.fromEntries(ws.map(w=>[w.id,w])), byM = Object.fromEntries(ms.map(m=>[m.id,m]));
  const ctx = o.homes ? homeIndex(ws, ms, o.homes) : null;
  const shares = (rec, amount) => {
    if(!ctx) return [];
    if(Array.isArray(rec.split) && rec.split.length) return rec.split.filter(s=>s && ctx.homeIds.has(s.homeId)).map(s=>({homeId:s.homeId, amount:s.amount}));
    return [{homeId:homeIdOf(rec, ctx), amount}];
  };
  const rows = [];
  ws.forEach(w=>{
    const photos = (w.docs||[]).filter(d=>/receipt/i.test(d.label||''));
    if(!photos.length && !w.receiptText) return;
    const amount = w.price!=null?w.price:null;
    rows.push({key:'w:'+w.id, from:'item', id:w.id, type:'purchase', title:w.name||'Item', date:w.purchased||'', amount,
      currency:w.currency||'', store:w.store||'', room:w.location||'', itemId:w.id, itemName:w.name||'', files:photos.length, hasText:!!w.receiptText, text:w.receiptText||'',
      homeShares:shares(w, amount)});
  });
  rs.forEach(r=>{
    const w = r.itemId && byW[r.itemId], m = r.maintId && byM[r.maintId];
    const amount = r.amount!=null?r.amount:null;
    rows.push({key:'r:'+r.id, from:'record', id:r.id, type:r.type||'purchase', title:r.title||'Receipt', date:r.date||'', amount,
      currency:r.currency||'', store:r.store||'', who:r.who||'', room:(w&&w.location)||(m&&m.location)||'', itemId:w?w.id:null, maintId:m?m.id:null,
      itemName:w?(w.name||''):(m?(m.name||m.title||''):''), files:(r.docs||[]).length, hasText:!!r.text, text:r.text||'', label:r.label||'',
      homeShares:shares(r, amount), split:Array.isArray(r.split)&&r.split.length>1});
  });
  let out = rows;
  if(ctx && o.homeId) out = rows.filter(x=>x.homeShares.some(s=>s.homeId===o.homeId)).map(x=>{
    const s = x.homeShares.find(y=>y.homeId===o.homeId);
    return x.split ? Object.assign({}, x, {amount:s.amount, wholeAmount:x.amount}) : x;
  });
  return out.sort((a,b)=> (b.date||'').localeCompare(a.date||'') || a.title.localeCompare(b.title));
}
function filterReceiptRows(rows, f){
  const q = String((f||{}).q||'').toLowerCase().trim();
  return (rows||[]).filter(r=>{
    if(f && f.year){ if(f.year==='none' ? !!r.date : !String(r.date).startsWith(f.year)) return false; }
    if(f && f.type && r.type!==f.type) return false;
    if(f && f.room){ if(f.room==='-' ? !!r.room : r.room!==f.room) return false; }
    if(f && f.label){ if(f.label==='-' ? !!r.label : r.label!==f.label) return false; }
    if(q && ![r.title,r.store,r.itemName,r.who,r.text,r.label,receiptTypeLabel(r.type)].join(' ').toLowerCase().includes(q)) return false;
    return true;
  });
}
function receiptYears(rows){ return [...new Set((rows||[]).map(r=>String(r.date||'').slice(0,4)).filter(y=>/^\d{4}$/.test(y)))].sort().reverse(); }
function receiptTotals(rows, fallbackCurrency){
  const out = {count:0, unpriced:0, byCurrency:{}};
  (rows||[]).forEach(r=>{
    out.count++;
    if(r.amount==null){ out.unpriced++; return; }
    const c = r.currency||fallbackCurrency||'', t = out.byCurrency[c] = out.byCurrency[c] || {total:0, byType:{}, byRoom:{}, byHome:{}, byLabel:{}};
    const add = (o,k,v)=>{ o[k] = Math.round(((o[k]||0)+(v===undefined?r.amount:v))*100)/100; };
    t.total = Math.round((t.total+r.amount)*100)/100; add(t.byType, r.type); add(t.byRoom, r.room||''); add(t.byLabel, r.label||'');
    (r.homeShares||[]).forEach(s=>{ if(s.amount!=null) add(t.byHome, s.homeId, s.amount); });
  });
  return out;
}
function repairCostsFor(receipts, itemId){
  const by = {};
  (receipts||[]).forEach(r=>{ if(r.itemId===itemId && r.type==='repair' && r.amount!=null){ const c=r.currency||''; by[c]=Math.round(((by[c]||0)+r.amount)*100)/100; } });
  return by;
}
function sanitizeImportedReceipts(list, photos, idMap){
  const isImg = v => typeof v==='string' && isImageDataUrl(v);
  const map = idMap||{}, newPhotos = {};
  const receipts = (Array.isArray(list)?list:[]).filter(r=>r && typeof r==='object' && typeof r.title==='string').map(r=>{
    const res = receiptRecord(Object.assign({}, r, {amount:r.amount==null?'':String(r.amount)}), null);
    if(!res.record) return null;
    const out = res.record; out.id = uid(); out.createdAt = typeof r.createdAt==='number' ? r.createdAt : out.createdAt;
    out.itemId = r.itemId && map[r.itemId] || null; out.maintId = r.maintId && map[r.maintId] || null;
    out.docs = (Array.isArray(r.docs)?r.docs:[]).map(d=>{ if(!d || !isImg((photos||{})[d.k])) return null; const k=uid(); newPhotos[k]=photos[d.k]; return {k, label:typeof d.label==='string'?d.label.slice(0,200):'Receipt'}; }).filter(Boolean);
    if(typeof r.homeId==='string') out.homeId = r.homeId.slice(0,40);
    if(Array.isArray(r.split)){ const sp = r.split.filter(s=>s && typeof s.homeId==='string' && typeof s.amount==='number' && isFinite(s.amount)).map(s=>({homeId:s.homeId.slice(0,40), amount:Math.round(s.amount*100)/100})); if(sp.length>1) out.split = sp; }
    return out;
  }).filter(Boolean);
  return {receipts, photos:newPhotos};
}
const PACK_NOTE = 'FrogCog keeps your records; it doesn\u2019t give tax, legal or financial advice. Check with an adviser.';
const PACK_KINDS = [
  ['claim','Warranty claim','One item: the receipt, model, serial and purchase date, ready for the maker.'],
  ['insurance','Insurance contents list','Every item by room, with its value, photos and whether you hold a receipt. Keep a copy somewhere that isn\u2019t your house.'],
  ['sale','Home sale','Every improvement to the house with its receipt, all time.'],
  ['year','A year for an accountant','One year\u2019s receipts by kind.'],
  ['moving','Moving home','The items that stay with the house, with warranties, manuals and receipts.']];
function csvCell(v){
  let s = v==null ? '' : String(v);
  if(/^[=+\-@\t\r]/.test(s)) s = "'"+s;
  return /[",\n\r]/.test(s) || s!==s.trim() ? '"'+s.replace(/"/g,'""')+'"' : s;
}
function toCsv(columns, rows){ return [columns].concat(rows||[]).map(r=>r.map(csvCell).join(',')).join('\r\n')+'\r\n'; }
const _yes = b => b ? 'Yes' : 'No';
const _money = (v, c) => v==null || v==='' ? '' : safeCurrency(c)+Number(v).toFixed(2);
const _ageYears = (purchased, todayIso) => { if(!purchased || !todayIso) return ''; const d=(parse(todayIso)-parse(purchased))/31557600000; return d>=0 ? String(Math.floor(d)) : ''; };
const _hasReceipt = w => !!(w.receiptText || (w.docs||[]).some(d=>/receipt/i.test(d.label||'')));
function packData(kind, o){
  const cur=o.region==='GB'?'\u00a3':'$', today=o.todayIso||'';
  const k=PACK_KINDS.find(x=>x[0]===kind); if(!k) return null;
  const multi = Array.isArray(o.homes) && o.homes.length>1;
  if(multi && !o.homeId && (kind==='sale' || kind==='moving')) return null;
  const hctx = multi ? homeIndex(o.warranties, o.maintenance, o.homes) : null;
  const homeName = id => { const h=(o.homes||[]).find(x=>x.id===id); return h ? h.name : ''; };
  const ws = multi && o.homeId && kind!=='claim' ? inHome(o.warranties, o.homeId, hctx) : (o.warranties||[]), rs=o.receipts||[];
  const base={kind, title:k[1], intro:k[2], columns:[], rows:[], totals:{}, docKeys:[], texts:[], pics:[]};
  const picBy={}, addPic=(key, caption, rowIndex)=>{ if(!key) return; let p=picBy[key]; if(!p){ p=picBy[key]={k:key, caption:caption||'', rows:[]}; base.pics.push(p); }
    if(rowIndex!=null && rowIndex>=0 && !p.rows.includes(rowIndex)) p.rows.push(rowIndex); };
  const capOf = parts => parts.filter(Boolean).join(' \u00b7 ');
  if(multi && o.homeId && kind!=='claim') base.title += ': '+homeName(o.homeId);
  const homeCol = multi && !o.homeId && kind!=='claim';
  const rcptDocs = w => (w.docs||[]).filter(d=>/receipt/i.test(d.label||'')).map(d=>d.k);
  if(kind==='claim'){
    const w=ws.find(x=>x.id===o.itemId); if(!w) return null;
    base.title = 'Warranty claim: '+(w.name||'item');
    base.columns=['Detail','Value'];
    base.rows=[['Product',w.name],['Brand',w.manufacturer],['Model',w.model],['Serial',w.serial],['Bought from',w.store],['Purchase date',w.purchased],
      ['Price',_money(w.price, w.currency||cur)],['Warranty ends',w.expiry],['Registered with the maker',w.regConfirmed?'Yes, '+w.regConfirmed:''],['Receipt held',_yes(_hasReceipt(w))]]
      .filter(r=>r[1]!=null && r[1]!=='');
    if(o.claimAddress) base.rows.push(['Where it is installed', o.claimAddress]);
    base.docKeys=rcptDocs(w); if(w.receiptText) base.texts.push(w.receiptText);
    (w.docs||[]).filter(d=>/receipt/i.test(d.label||'')).forEach(d=>addPic(d.k, capOf([w.name, d.label||'Receipt'])));
    rs.filter(r=>r.itemId===w.id && r.type==='repair').forEach(r=>base.rows.push(['Repair '+(r.date||''), [r.title, _money(r.amount, r.currency||cur), r.who].filter(Boolean).join(' \u00b7 ')]));
    return base;
  }
  if(kind==='insurance' || kind==='moving'){
    const hn = w => homeCol ? homeName(homeIdOf(w, hctx)) : '';
    const homeOrder = w => homeCol ? (o.homes.findIndex(h=>h.id===homeIdOf(w, hctx))) : 0;
    const renting = new Set(o.rentingHomes||[]);
    const leave = w => kind==='moving' ? w.goes==='me' : (w.goes==='home' && renting.has(homeIdOf(w, hctx)));
    const leftOut = ws.filter(leave).length;
    if(leftOut) base.intro += kind==='moving' ? ' Left out: '+leftOut+' marked \u201cComes with me\u201d.' : ' Left out: '+leftOut+' marked as the landlord\u2019s.';
    const items=ws.filter(w=>!leave(w)).sort((a,b)=>homeOrder(a)-homeOrder(b) || (a.location||'~').localeCompare(b.location||'~') || (a.name||'').localeCompare(b.name||''));
    const withHome = (cols) => homeCol ? ['Home'].concat(cols) : cols;
    const rowWithHome = (w, cells) => homeCol ? [hn(w)].concat(cells) : cells;
    if(kind==='insurance'){
      base.columns=withHome(['Room','Item','Brand','Model','Serial','Quantity','Age (years)','Purchase date','Purchase price','Your estimate to buy it again','Receipt held']);
      base.rows=items.map(w=>rowWithHome(w, [w.location||'',w.name||'',w.manufacturer||'',w.model||'',w.serial||'',String(w.qty||1),_ageYears(w.purchased, today),w.purchased||'',
        _money(w.price, w.currency||cur),_money(w.replaceEst, w.currency||cur),_yes(_hasReceipt(w))]));
      items.forEach(w=>{ if(w.price!=null){ const c=w.currency||cur; base.totals[c]=Math.round(((base.totals[c]||0)+w.price*(w.qty||1))*100)/100; } });
      base.docKeys=[].concat(...items.map(w=>(w.docs||[]).map(d=>d.k)));
      Object.keys(o.roomPhotos||{}).sort().forEach(room=>{ (o.roomPhotos[room]||[]).forEach(d=>base.docKeys.push(d.k)); });
      items.forEach((w, i)=>(w.docs||[]).forEach(d=>addPic(d.k, capOf([w.location, w.name, d.label||'Photo']), i)));
      Object.keys(o.roomPhotos||{}).sort().forEach(room=>{ (o.roomPhotos[room]||[]).forEach(d=>addPic(d.k, capOf([room, 'Room photo']))); });
    } else {
      base.columns=['Room','Item','Brand','Model','Serial','Warranty ends','Registered','Manual saved','Receipt held'];
      base.rows=items.map(w=>[w.location||'',w.name||'',w.manufacturer||'',w.model||'',w.serial||'',w.expiry||'',_yes(!!w.regConfirmed),_yes(!!w.manual),_yes(_hasReceipt(w))]);
      base.docKeys=[].concat(...items.map(rcptDocs));
      items.forEach((w, i)=>(w.docs||[]).filter(d=>/receipt/i.test(d.label||'')).forEach(d=>addPic(d.k, capOf([w.location, w.name, d.label||'Receipt']), i)));
    }
    return base;
  }
  let rows=receiptRows(multi ? {warranties:o.warranties||[], maintenance:o.maintenance||[], receipts:rs, homes:o.homes, homeId:o.homeId||''}
                             : {warranties:ws, maintenance:o.maintenance||[], receipts:rs});
  if(kind==='sale') rows=rows.filter(r=>r.type==='improvement');
  else { rows=filterReceiptRows(rows, {year:String(o.year||'')}); base.title='Receipts for '+(o.year||'a year')+(multi&&o.homeId?': '+homeName(o.homeId):''); }
  rows.sort((a,b)=>(a.date||'').localeCompare(b.date||''));
  if(homeCol) rows = [].concat(...rows.map(r=>(r.homeShares&&r.homeShares.length>1) ? r.homeShares.map(s=>Object.assign({}, r, {amount:s.amount, homeShares:[s]})) : [r]));
  const rHome = r => homeName(((r.homeShares||[])[0]||{}).homeId);
  base.columns = kind==='sale' ? ['Date','Improvement','Who did the work','Shop or company','Amount','Files'] : withHomeCols(['Date','Kind','What','Item','Room','Shop or who','Amount']);
  function withHomeCols(cols){ return homeCol ? ['Home'].concat(cols) : cols; }
  base.rows = rows.map(r=> kind==='sale'
    ? [r.date, r.title, r.who||'', r.store||'', _money(r.amount, r.currency||cur), String(r.files||0)]
    : (homeCol?[rHome(r)]:[]).concat([r.date, receiptTypeLabel(r.type), r.title, r.itemName||'', r.room||'', r.store||r.who||'', _money(r.amount, r.currency||cur)]));
  const t=receiptTotals(rows, cur); Object.keys(t.byCurrency).forEach(c=>{ base.totals[c]=t.byCurrency[c].total; });
  const byId=Object.fromEntries(rs.map(r=>[r.id,r])), byW=Object.fromEntries(ws.map(w=>[w.id,w]));
  rows.forEach((r, i)=>{ const src = r.from==='record' ? byId[r.id] : byW[r.id]; if(!src) return;
    const keys = r.from==='record' ? (src.docs||[]).map(d=>d.k) : rcptDocs(src);
    base.docKeys.push(...keys); if(r.text) base.texts.push(r.title+'\n'+r.text);
    keys.forEach(key=>addPic(key, capOf([r.date, r.title, r.store||r.who, _money(r.amount, r.currency||cur)]), i)); });
  base.docKeys=[...new Set(base.docKeys)]; base.texts=[...new Set(base.texts)];
  return base;
}
function packHtml(pack, images, appName, dateIso){
  const img = v => typeof v==='string' && /^data:image\/(png|jpe?g|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(v);
  const pics = (pack.docKeys||[]).map(k=>(images||{})[k]).filter(img);
  const tot = moneyByCurrency(pack.totals);
  return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
    + '<title>'+esc(pack.title)+'</title><style>body{font:14px/1.45 -apple-system,Segoe UI,Arial,sans-serif;color:#111;margin:24px;max-width:1000px}'
    + 'h1{font-size:20px;margin:0 0 4px}p{margin:4px 0}table{border-collapse:collapse;width:100%;margin:14px 0}th,td{border:1px solid #ccc;padding:5px 7px;text-align:left;vertical-align:top}'
    + 'th{background:#f2f2f2}.pics img{max-width:300px;max-height:400px;margin:6px;border:1px solid #ccc}pre{white-space:pre-wrap;border:1px solid #ccc;padding:8px}'
    + '.note{color:#555;font-size:12px}@media print{body{margin:0}}</style></head><body>'
    + '<h1>'+esc(pack.title)+'</h1><p>'+esc(pack.intro)+'</p><p class="note">'+madeWithHtml(appName, dateIso)+'. '+esc(pack.note!==undefined?pack.note:PACK_NOTE)+'</p>'
    + (pack.sections||[]).filter(s=>s.rows.length).map(s=>'<h2>'+esc(s.title)+'</h2><table><thead><tr>'+s.columns.map(c=>'<th>'+esc(c)+'</th>').join('')+'</tr></thead><tbody>'
        + s.rows.map(r=>'<tr>'+r.map(c=>'<td>'+esc(c)+'</td>').join('')+'</tr>').join('')+'</tbody></table>').join('')
    + (pack.sections ? '<h2>Every receipt</h2>' : '')
    + (pack.rows.length ? '<table><thead><tr>'+pack.columns.map(c=>'<th>'+esc(c)+'</th>').join('')+'</tr></thead><tbody>'
        + pack.rows.map(r=>'<tr>'+r.map(c=>'<td>'+esc(c)+'</td>').join('')+'</tr>').join('')+'</tbody></table>' : '<p>Nothing to list yet.</p>')
    + (tot ? '<p><b>Total: '+esc(tot)+'</b></p>' : '')
    + (pics.length ? '<h2>Receipts and photos</h2><div class="pics">'+pics.map(p=>'<img src="'+p+'" alt="">').join('')+'</div>' : '')
    + (pack.texts||[]).map(t=>'<pre>'+esc(t)+'</pre>').join('')
    + '</body></html>';
}
const COST_LABEL_MAX = 40;
const cleanCostLabel = v => String(v==null?'':v).replace(/\s+/g,' ').trim().slice(0, COST_LABEL_MAX);
const _isoDay = s => { if(!/^\d{4}-\d{2}-\d{2}$/.test(s||'')) return false; const d = new Date(s+'T00:00:00Z'); return !isNaN(d) && d.toISOString().slice(0,10)===s; };
const BILL_EVERY = [[1,'Every month'],[3,'Every 3 months'],[6,'Every 6 months'],[12,'Every year']];
const BILL_LIMIT = 100, BILL_KEEP = 60, BILL_BACK = 24;
function billRecord(f, existing, nowMs, makeId){
  const g = k => String((f||{})[k]==null ? '' : f[k]).trim();
  const title = g('title').slice(0,120);
  if(!title) return {error:'Say what the bill is, for example "Cleaner" or "Building insurance".'};
  const every = parseInt(g('every'),10);
  if(!BILL_EVERY.some(x=>x[0]===every)) return {error:'Say how often it comes round.'};
  const start = g('start');
  if(!_isoDay(start)) return {error:'Give the date it comes round on (the next one, or the last one paid).'};
  const n = parseFloat(g('amount').replace(/[^0-9.]/g,'')), old = existing || {};
  const homeId = /^[A-Za-z0-9_-]{1,40}$/.test(g('homeId')) ? g('homeId') : (old.homeId || MAIN_HOME);
  return {record:{ id:old.id || (makeId ? makeId() : uid()), title, label:cleanCostLabel(g('label')),
    type:RECEIPT_TYPES.some(t=>t[0]===g('type')) ? g('type') : 'other', amount:isNaN(n) ? null : Math.round(n*100)/100,
    currency:safeCurrency(g('currency')) || safeCurrency(old.currency), store:g('store').slice(0,120), every, start, homeId,
    added:Array.isArray(old.added) ? old.added : [], skipped:Array.isArray(old.skipped) ? old.skipped : [], createdAt:old.createdAt || nowMs || Date.now() }};
}
function sanitizeBills(raw, map){
  const seen = new Set(), dates = v => (Array.isArray(v) ? v : []).filter(_isoDay).sort().slice(-BILL_KEEP);
  return (Array.isArray(raw) ? raw : []).filter(b=>b && typeof b==='object').map(b=>{
    const h = (map && map[b.homeId||MAIN_HOME]) || b.homeId || MAIN_HOME;
    const res = billRecord({title:b.title, label:b.label, type:b.type, amount:b.amount==null ? '' : String(b.amount), currency:b.currency, store:b.store,
      every:b.every, start:b.start, homeId:h}, null, typeof b.createdAt==='number' ? b.createdAt : 0);
    if(!res.record) return null;
    const r = res.record; if(typeof b.id==='string' && /^[A-Za-z0-9_-]{1,40}$/.test(b.id)) r.id = b.id;
    if(seen.has(r.id)) return null; seen.add(r.id);
    r.added = dates(b.added); r.skipped = dates(b.skipped);
    return r;
  }).filter(Boolean).slice(0, BILL_LIMIT);
}
function mergeBills(have, incoming){ const ids = new Set((have||[]).map(b=>b.id)); return (have||[]).concat((incoming||[]).filter(b=>!ids.has(b.id))).slice(0, BILL_LIMIT); }
function isContentsItem(w){ return !!(w && w.contents); }
function contentsItem(f, region, nowMs){
  const g = k => String((f||{})[k]==null ? '' : f[k]).trim();
  const name = g('name').slice(0,200);
  if(!name) return {error:'Give it a name, for example "Sofa" or "Road bike".'};
  const q = parseInt(g('qty'),10), num = k => { const n=parseFloat(g(k).replace(/[^0-9.]/g,'')); return isNaN(n) ? null : Math.round(n*100)/100; };
  return {record:{ id:uid(), type:'warranty', contents:true, name, category:g('category')||'Furniture', location:g('location').slice(0,120),
    manufacturer:g('manufacturer').slice(0,120), qty: q>0 ? Math.min(q, 9999) : 1, price:num('price'), replaceEst:num('replaceEst'),
    currency: region==='GB' ? '\u00a3' : '$', purchased:/^\d{4}-\d{2}-\d{2}$/.test(g('purchased'))?g('purchased'):'', notes:g('notes').slice(0,2000),
    docs:[], source:'inventory', createdAt:nowMs||Date.now() }};
}
function regStatusOf(w, isReady){
  if(w.regConfirmed) return {key:'confirmed', label:'\u2713 Registered', cls:'creg done'};
  if(w.regStarted||w.registeredDone) return {key:'started', label:'Registration started', cls:'creg need'};
  if(w.noWarranty || isContentsItem(w)) return {key:'none', label:'', cls:''};
  if(isReady && isReady()) return {key:'ready', label:'Register for warranty \u2192', cls:'creg'};
  return {key:'need', label:'Add details to register \u2192', cls:'creg need'};
}
function sanitizeImportedRoomPhotos(map, photos){
  const isImg = v => typeof v==='string' && isImageDataUrl(v);
  const rooms = {}, newPhotos = {};
  if(!map || typeof map!=='object' || Array.isArray(map)) return {rooms, photos:newPhotos};
  Object.keys(map).forEach(room=>{
    const name = String(room).trim().slice(0,120); if(!name || !Array.isArray(map[room])) return;
    map[room].forEach(d=>{ if(!d || !isImg((photos||{})[d.k])) return; const k=uid(); newPhotos[k]=photos[d.k]; (rooms[name]=rooms[name]||[]).push({k, label:'Room photo'}); });
  });
  return {rooms, photos:newPhotos};
}
function contentsTotals(items){
  const out={items:0, count:0, paid:{}, estimate:{}};
  (items||[]).forEach(w=>{ const q=w.qty||1, c=w.currency||''; out.items++; out.count+=q;
    if(w.price!=null) out.paid[c]=Math.round(((out.paid[c]||0)+w.price*q)*100)/100;
    if(w.replaceEst!=null) out.estimate[c]=Math.round(((out.estimate[c]||0)+w.replaceEst*q)*100)/100; });
  return out;
}
function moneyByCurrency(by){ return Object.keys(by||{}).filter(c=>by[c]).map(c=>safeCurrency(c)+Number(by[c]).toLocaleString('en-US',{minimumFractionDigits:by[c]%1?2:0, maximumFractionDigits:2})).join(' + '); }
function dueItems(opts){
  const o = opts || {};
  const todayIso = o.todayIso || iso(today0());
  const t0 = parse(todayIso);
  const dd = s => { const d = parse(s); return d ? Math.round((d - t0) / 86400000) : null; };
  const statusOf = w => { const d = dd(w.expiry); if(d===null) return 'none'; return d<0?'expired':d<=60?'soon':'active'; };
  const rows = [];
  (o.maintenance||[]).forEach(m => {
    const d = dd(m.nextDue); if(d===null) return;
    if(d<0)        rows.push({kind:'maint', urgency:0, days:d, id:m.id, title:m.title, sub:'Overdue \u00b7 '+daysWord(d), action:'done'});
    else if(d<=14) rows.push({kind:'maint', urgency:1, days:d, id:m.id, title:m.title, sub:'Due '+(d===0?'today':'in '+daysWord(d).replace(' left','')), action:'done'});
    else if(d<=90) rows.push({kind:'maint', urgency:2, days:d, id:m.id, title:m.title, sub:'Upcoming \u00b7 '+daysWord(d), action:'done'});
  });
  (o.warranties||[]).forEach(w => {
    const s = statusOf(w), d = dd(w.expiry);
    const reviewed = w.decision && w.decision.expiry===(w.expiry||'') && w.decision.type!=='later';
    if(planCovers(w, todayIso)){
      const pd = planDaysLeft(w, todayIso);
      if(planEndingSoon(w, todayIso)) rows.push({kind:'plan', urgency:1, days:pd, id:w.id, title:w.name, sub:'Protection plan ends '+(pd===0?'today':'in '+daysWord(pd).replace(' left','')), action:'plan-ending'});
    }
    else if(s==='expired' && !reviewed) rows.push({kind:'warranty', urgency:0, days:d, id:w.id, title:w.name, sub:'Warranty expired \u00b7 '+daysWord(d), action:'review'});
    else if(s==='soon' && !reviewed) rows.push({kind:'warranty', urgency:1, days:d, id:w.id, title:w.name, sub:'Warranty ends in '+daysWord(d).replace(' left',''), action:'review'});
    const rw = returnWindow(w, todayIso);
    if(rw && rw.daysLeft<=30) rows.push({kind:'return', urgency:rw.daysLeft<=7?1:2, days:rw.daysLeft, id:w.id, title:w.name, sub:'Return window closes '+(rw.daysLeft===0?'today':'in '+daysWord(rw.daysLeft).replace(' left','')), action:'open'});
    const rp = w.repair||{};
    if(rp.started && !rp.booked) rows.push({kind:'repair', urgency:1, days:0, id:w.id, title:w.name, sub:'Repair request started \u2014 was it booked?', action:'confirm-repair'});
    const rr = w.repairReferral||{};
    if(rr.startedAt && !rr.contactedAt) rows.push({kind:'repair', urgency:1, days:0, id:w.id, title:w.name, sub:'Repairer search started \u2014 did you contact one?', action:'confirm-oow'});
    if(w.plan && w.plan.state==='referred') rows.push({kind:'plan', urgency:1, days:0, id:w.id, title:w.name, sub:'Protection plan started \u2014 did you buy it?', action:'confirm-plan'});
    if(w.regStarted && !w.regConfirmed) rows.push({kind:'register', urgency:1, days:0, id:w.id, title:w.name, sub:'Registration started \u2014 did it go through?', action:'confirm-reg'});
    else if(!w.regConfirmed && !w.regStarted){
      const dl = o.regRule ? registrationDeadline(w, o.regRule(w), todayIso, o.homeState) : null;
      if(dl && dl.notRequired){  }
      else if(dl){
        if(dl.daysLeft>=0 && s!=='expired') rows.push({kind:'register', urgency:dl.daysLeft<=14?1:2, days:dl.daysLeft, id:w.id, title:w.name,
          sub:'Register '+(dl.daysLeft===0?'today':'within '+daysWord(dl.daysLeft).replace(' left',''))+(dl.gives?' to keep '+dl.gives:''), action:'register'});
      } else if(s==='active'||s==='soon'){
        const since = dd(w.purchased);
        if(since!==null && since<=0 && since>=-120) rows.push({kind:'register', urgency:2, days:120+since, id:w.id, title:w.name, sub:'Register for warranty \u00b7 bought '+daysWord(since), action:'register'});
      }
    }
  });
  (o.recalls||[]).forEach(r => rows.push({kind:'recall', urgency:0, days:-9999, id:r.key||r.id||'', title:r.title||'Possible safety recall', sub:r.sub||'Tap to check the official notice', action:'recall'}));
  const anyBrand = o.anyBrand!==undefined ? !!o.anyBrand : (o.warranties||[]).some(w=>w.manufacturer);
  if(o.recallOptInKnown===false && anyBrand) rows.push({kind:'setup', urgency:3, days:0, id:'recall-optin', title:'Turn on safety-recall checks', sub:'Sends only your appliance brands to '+recallSource(o.region).sends, action:'recall-optin'});
  if(o.seasonal){ const sr = seasonalDueRow(o.seasonal); if(sr) rows.push(sr); }
  (o.checklists||[]).forEach(r=>rows.push(Object.assign({}, r, {urgency:2})));
  if(o.backupNudge) rows.push({kind:'setup', urgency:3, days:1, id:'backup', title:'Back up your binder', sub:'Everything is on this device only', action:'backup'});
  rows.sort((a,b)=> a.urgency-b.urgency || a.days-b.days || String(a.title).localeCompare(String(b.title)));
  const counts = {overdue:0, soon:0, upcoming:0, setup:0};
  rows.forEach(r=>{ counts[['overdue','soon','upcoming','setup'][r.urgency]]++; });
  return {rows, counts};
}
const MAIN_HOME = 'main';
const HOME_LIMIT = 10;
const HOMES_FREE_LINE = 'More than one home is free while FrogCog is new. If that ever changes, the homes you\u2019ve already added stay free.';
const HOME_KINDS = ['main','renting','second','family','rented','other'];
function homeKindLabel(kind, region){
  switch(kind){
    case 'main': return 'I own it and live here';
    case 'renting': return 'I rent it';
    case 'second': return region==='GB' ? 'Holiday home' : 'Vacation home';
    case 'family': return 'Family member\u2019s home';
    case 'rented': return 'I rent it out';
    default: return 'Other';
  }
}
const _homeStr = (v, n) => String(v==null?'':v).trim().slice(0, n);
function homeList(stored, profile){
  const p = profile || {}, list = Array.isArray(stored) ? stored : [];
  const m = list.find(h=>h && h.id===MAIN_HOME) || {};
  const main = { id:MAIN_HOME, name:_homeStr(m.name,60) || 'My home', kind:HOME_KINDS.includes(m.kind)?m.kind:'main', kindKnown:m.kindAsked===true && HOME_KINDS.includes(m.kind),
    address:_homeStr(p.address,200), city:_homeStr(p.city,120), state:_homeStr(p.state,60), zip:_homeStr(p.zip,20), notes:_homeStr(m.notes,2000) };
  const seen = new Set([MAIN_HOME]);
  const others = list.filter(h=>h && typeof h==='object' && typeof h.id==='string' && /^[A-Za-z0-9_-]{1,40}$/.test(h.id) && !seen.has(h.id) && seen.add(h.id))
    .slice(0, HOME_LIMIT-1).map(h=>({ id:h.id, name:_homeStr(h.name,60) || 'Home', kind:HOME_KINDS.includes(h.kind)&&h.kind!=='main'?h.kind:'other', kindKnown:true,
      address:_homeStr(h.address,200), city:_homeStr(h.city,120), state:_homeStr(h.state,60), zip:_homeStr(h.zip,20), notes:_homeStr(h.notes,2000), createdAt:h.createdAt||0 }));
  return [main].concat(others);
}
function homeRecord(f, existing, homes, newId){
  const g = (k, n) => _homeStr((f||{})[k], n);
  const name = g('name', 60);
  if(!name) return {error:'Give the home a name, for example "Lake house" or "Mum\u2019s".'};
  const list = homes || [], id = existing ? existing.id : newId;
  if(!existing && list.length >= HOME_LIMIT) return {error:'FrogCog keeps up to '+HOME_LIMIT+' homes.'};
  if(list.some(h=>h.id!==id && h.name.toLowerCase()===name.toLowerCase())) return {error:'You already have a home called \u201c'+name+'\u201d.'};
  const k = g('kind', 20);
  const kind = id===MAIN_HOME ? (HOME_KINDS.includes(k)?k:'main') : (HOME_KINDS.includes(k)&&k!=='main'?k:'other');
  return {record:{ id, name, kind, kindAsked:true, address:g('address',200), city:g('city',120), state:g('state',60), zip:g('zip',20), notes:g('notes',2000),
    createdAt:(existing&&existing.createdAt)||Date.now() }};
}
function storeHome(stored, rec){
  const list = (Array.isArray(stored)?stored:[]).filter(h=>h && h.id!==rec.id);
  if(rec.id===MAIN_HOME){ const m={id:MAIN_HOME, name:rec.name, kind:rec.kind, notes:rec.notes}; if(rec.kindAsked) m.kindAsked=true; return [m].concat(list); }
  return list.concat([rec]);
}
function homeIndex(warranties, maintenance, homes){
  return { items:Object.fromEntries((warranties||[]).filter(Boolean).map(w=>[w.id,w])),
    maint:Object.fromEntries((maintenance||[]).filter(Boolean).map(m=>[m.id,m])),
    homeIds:new Set((homes||[{id:MAIN_HOME}]).map(h=>h.id)) };
}
function homeIdOf(rec, ctx){
  if(!rec) return MAIN_HOME;
  const c = ctx || {}, ok = id => !!id && (!c.homeIds || c.homeIds.has(id));
  if(rec.itemId && c.items && c.items[rec.itemId] && c.items[rec.itemId]!==rec) return homeIdOf(c.items[rec.itemId], c);
  if(rec.maintId && c.maint && c.maint[rec.maintId] && c.maint[rec.maintId]!==rec) return homeIdOf(c.maint[rec.maintId], c);
  return ok(rec.homeId) ? rec.homeId : MAIN_HOME;
}
function inHome(list, homeId, ctx){ return homeId ? (list||[]).filter(r=>homeIdOf(r, ctx)===homeId) : (list||[]).slice(); }
function setHome(rec, homeId){ const r = Object.assign({}, rec); if(!homeId || homeId===MAIN_HOME) delete r.homeId; else r.homeId = homeId; return r; }
function homeContents(homeId, o){
  const ctx = homeIndex(o.warranties, o.maintenance, o.homes);
  const rs = (o.receipts||[]).filter(r=>Array.isArray(r.split)&&r.split.length ? r.split.some(s=>s.homeId===homeId) : homeIdOf(r, ctx)===homeId);
  return { items:inHome(o.warranties, homeId, ctx).length, reminders:inHome(o.maintenance, homeId, ctx).length, receipts:rs.length };
}
function moveHomeRecords(fromId, toId, o){
  const own = r => r && r.homeId===fromId;
  const split = r => {
    if(!Array.isArray(r.split) || !r.split.some(s=>s.homeId===fromId)) return r;
    const by = {}; r.split.forEach(s=>{ const h = s.homeId===fromId ? toId : s.homeId; by[h] = Math.round(((by[h]||0)+s.amount)*100)/100; });
    const next = Object.keys(by).map(h=>({homeId:h, amount:by[h]}));
    const out = setHome(r, next.length>1 ? r.homeId : next[0].homeId);
    if(next.length>1) out.split = next; else delete out.split;
    return out;
  };
  return { warranties:(o.warranties||[]).map(w=>own(w)?setHome(w, toId):w),
    maintenance:(o.maintenance||[]).map(m=>own(m)?setHome(m, toId):m),
    receipts:(o.receipts||[]).map(r=>split(own(r)?setHome(r, toId):r)) };
}
function mapImportedHomes(list, existing, firstTo, makeId){
  const here = (existing||[]).slice(), add = [], map = {};
  map[MAIN_HOME] = here.some(h=>h.id===firstTo) ? firstTo : MAIN_HOME;
  homeList(list, {}).slice(1).forEach(h=>{
    const same = here.find(x=>x.name.toLowerCase()===h.name.toLowerCase());
    if(same){ map[h.id] = same.id; return; }
    if(here.length >= HOME_LIMIT){ map[h.id] = map[MAIN_HOME]; return; }
    const rec = Object.assign({}, h, {id:makeId()});
    here.push(rec); add.push(rec); map[h.id] = rec.id;
  });
  return {add, map};
}
function importedHome(rec, map){
  const to = id => map[id||MAIN_HOME] || map[MAIN_HOME] || MAIN_HOME;
  const out = setHome(rec, to(rec.homeId));
  if(Array.isArray(rec.split) && rec.split.length){
    const by = {}; rec.split.forEach(s=>{ if(!s || typeof s.amount!=='number') return; const h = to(s.homeId); by[h] = Math.round(((by[h]||0)+s.amount)*100)/100; });
    const next = Object.keys(by).map(h=>({homeId:h, amount:by[h]}));
    if(next.length>1) out.split = next; else delete out.split;
  }
  return out;
}
function homeExtrasFor(extras, homeId){
  const e = (extras && typeof extras==='object' && extras[homeId]) || {};
  return { plan:e.plan||null, roomPhotos:(e.roomPhotos&&typeof e.roomPhotos==='object'&&!Array.isArray(e.roomPhotos))?e.roomPhotos:{}, seasonal:e.seasonal||null };
}

export {
  APP_NAME,
  APP_SLUG,
  WEBSITE_URL,
  WEBSITE_NAME,
  madeWith,
  madeWithHtml,
  exportFilename,
  uid,
  esc,
  safeHttpsUrl,
  isImageDataUrl,
  safeCurrency,
  safeFileName,
  telHref,
  upkeepReminder,
  US_STATES,
  REG_WAIVED_SINCE,
  usStateCode,
  registrationDeadline,
  consumableQuery,
  amazonSearchUrl,
  PARTS_SHOPS,
  partsSearch,
  buyTarget,
  REPAIR_KINDS,
  repairGuideQuery,
  ifixitSearchUrl,
  consumableLabel,
  addressLabels,
  today0,
  iso,
  parse,
  addMonths,
  addYears,
  addDays,
  daysFromToday,
  warrantyStatus,
  daysWord,
  commissionNote,
  planStatus,
  homePlanStatus,
  _daysBetween,
  planDaysLeft,
  planInForce,
  planCovers,
  planEndingSoon,
  planFromForm,
  NO_PROVIDER_CATEGORIES,
  planDismissed,
  planEligible,
  planUrgency,
  displayStatus,
  coveredValue,
  regionName,
  defaultCurrency,
  manualSearchUrl,
  isPdfBytes,
  BRANDS,
  brandNamed,
  MAKER_ALIASES,
  MAKER_GROUPS,
  makerKey,
  RECALL_KEYWORDS,
  hasWord,
  hasWordOrPlural,
  namesBrand,
  PRODUCT_TYPE_WORDS,
  recallRelevant,
  recallSource,
  recallLookupUrl,
  UK_NOTICE_ONLY_MEASURES,
  recallsFromResponse,
  CPSC_WARNINGS_PAGE,
  UK_RECALLS_PAGE,
  cpscWarningUrl,
  recallNotice,
  warningsForBrand,
  recallStateFor,
  recallBrand,
  recallCheckState,
  activeRecallMatches,
  icsEsc,
  icsStamp,
  icsEvent,
  buildICS,
  warrantyEvent,
  planEvent,
  returnWindow,
  regEvent,
  returnEvent,
  maintEvent,
  SEASONS,
  SEASON_START_MONTH,
  seasonOf,
  seasonLabel,
  seasonRank,
  seasonalState,
  SEASONS_KEPT,
  pruneSeasonal,
  tickSeasonal,
  untickSeasonal,
  hideSeasonal,
  unhideSeasonal,
  mergeSeasonal,
  seasonalDueRow,
  SEASON_EMOJI,
  nextSeasonStart,
  seasonEvents,
  CHECKLIST_EVERY,
  CHECKLIST_LIMIT,
  CHECKLIST_JOB_LIMIT,
  CHECKLIST_RUNS_KEPT,
  _clId,
  _clStr,
  checklistWhen,
  _clJob,
  sanitizeChecklists,
  sanitizeChecklistTicks,
  _pruneClTicks,
  mergeChecklistTicks,
  sanitizeChecklistRuns,
  _pruneRuns,
  mergeChecklistRuns,
  mergeChecklists,
  RECORD_KINDS,
  _recPhoto,
  _recRoom,
  recordPhotoKeys,
  sanitizeRecords,
  mergeRecords,
  importRecordPhotos,
  PROBLEM_LIMIT,
  PROBLEM_HOW,
  _pDay,
  problemPhotoKeys,
  sanitizeProblems,
  mergeProblems,
  importProblemPhotos,
  GUIDE_SPOT_KEYS,
  GUIDE_TEXT_KEYS,
  sanitizeGuide,
  sanitizeGuides,
  guidePhotoKeys,
  guideFilled,
  importGuidePhotos,
  VISIT_LIMIT,
  _vDay,
  sanitizeVisits,
  mergeVisits,
  TURNOVER_LIMIT,
  sanitizeTurnovers,
  mergeTurnovers,
  SCHEMA_VERSION,
  validateImport,
  MANUAL_MAX_BYTES,
  BACKUP_MANUALS_MAX_BYTES,
  bytesToBase64,
  base64ToBytes,
  backupManualPlan,
  IMPORT_DAY_FIELDS,
  IMPORT_NUM_FIELDS,
  IMPORT_COUNT_FIELDS,
  IMPORT_MAX_TEXT,
  IMPORT_MAX_LIST,
  IMPORT_MAX_FIELDS,
  IMPORT_MAX_DEPTH,
  IMPORT_MAX_RECORDS,
  cleanImportedValue,
  cleanImportedRecord,
  sanitizeImportedRecords,
  RECEIPT_TYPES,
  receiptTypeLabel,
  receiptRecord,
  receiptRows,
  filterReceiptRows,
  receiptYears,
  receiptTotals,
  repairCostsFor,
  sanitizeImportedReceipts,
  PACK_NOTE,
  PACK_KINDS,
  csvCell,
  toCsv,
  _yes,
  _money,
  _ageYears,
  _hasReceipt,
  packData,
  packHtml,
  COST_LABEL_MAX,
  cleanCostLabel,
  _isoDay,
  BILL_EVERY,
  BILL_LIMIT,
  BILL_KEEP,
  BILL_BACK,
  billRecord,
  sanitizeBills,
  mergeBills,
  isContentsItem,
  contentsItem,
  regStatusOf,
  sanitizeImportedRoomPhotos,
  contentsTotals,
  moneyByCurrency,
  dueItems,
  MAIN_HOME,
  HOME_LIMIT,
  HOMES_FREE_LINE,
  HOME_KINDS,
  homeKindLabel,
  _homeStr,
  homeList,
  homeRecord,
  storeHome,
  homeIndex,
  homeIdOf,
  inHome,
  setHome,
  homeContents,
  moveHomeRecords,
  mapImportedHomes,
  importedHome,
  homeExtrasFor,
};
