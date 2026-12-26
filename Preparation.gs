// UPSCMON stable public question library. Deploy in the SAME canonical control-plane
// Apps Script as ContentSync.gs, not in an end-user's Drive or a client API key.
function setupUpscmonPreparationStorage() {
  var p=PropertiesService.getScriptProperties();
  if(p.getProperty('UPSCMON_QUESTION_LIBRARY_FOLDER'))return;
  var folder=DriveApp.createFolder('UPSCMON private server question library');
  p.setProperty('UPSCMON_QUESTION_LIBRARY_FOLDER',folder.getId());
}
function prepDescriptor_(raw){
  if(!raw||typeof raw!=='object'||!/^20\d{2}$/.test(String(raw.year))||!['en','hi','bn'].includes(raw.lang))throw Error('Invalid default set descriptor');
  var d={year:String(raw.year),lang:raw.lang,kind:raw.kind};
  if(raw.kind==='chapter'){
    if(!/^[A-Za-z0-9_-]{1,80}$/.test(raw.chapter)||!['prelims','mains','essay','ethics'].includes(raw.mode)||!/^[-a-z0-9]{1,64}$/.test(raw.fingerprint))throw Error('Invalid chapter default descriptor');
    d.chapter=raw.chapter;d.mode=raw.mode;d.fingerprint=raw.fingerprint;d.count=30;
  }else if(raw.kind==='paper'){
    var counts={prelims:100,'full-prelims':100,'prelims-csat':80,'mains-gs1':20,'mains-gs2':20,'mains-gs3':20,'mains-gs4':19,'mains-essay':8};
    if(!Object.prototype.hasOwnProperty.call(counts,raw.exam)||!['balanced','easy','moderate','hard'].includes(raw.difficulty)||!['auto','current','static','traps','analytical'].includes(raw.focus))throw Error('Invalid paper default descriptor');
    d.exam=raw.exam;d.difficulty=raw.difficulty;d.focus=raw.focus;d.count=counts[raw.exam];
    if(raw.focus==='current'){if(!/^\d{4}-\d{2}-\d{2}$/.test(raw.period))throw Error('Invalid current research period');d.period=raw.period;}
    if(!/^[-a-z0-9]{1,64}$/.test(raw.fingerprint))throw Error('Invalid paper syllabus fingerprint');d.fingerprint=raw.fingerprint;
  }else throw Error('Invalid default set type');
  return d;
}
function prepFileName_(d){
  return 'upscmon-set-v1-'+Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,JSON.stringify(d))).replace(/=+$/,'')+'.json';
}
function prepValidate_(d,items){
  if(!Array.isArray(items)||items.length!==d.count)throw Error('Complete default set required');
  var objective=d.kind==='chapter'?d.mode==='prelims':d.exam.indexOf('prelims')>=0,seen={};
  items.forEach(function(x){
    if(!x||String(x.year)!==d.year)throw Error('Invalid set year');
    if(d.kind==='chapter'&&x.chapterId!==d.chapter)throw Error('Wrong chapter');
    var stem=d.kind==='chapter'?x.q:x.question, explanation=d.kind==='chapter'?x.exp:x.explanation, trap=d.kind==='chapter'?x.autopsy:x.trap;
    if(typeof stem!=='string'||stem.trim().length<14||typeof x.topic!=='string'||!x.topic.trim()||typeof explanation!=='string'||explanation.trim().length<25||typeof trap!=='string'||!trap.trim())throw Error('Invalid practice item');
    var k=stem.normalize('NFKC').trim().toLowerCase().replace(/\s+/g,' ');if(seen[k])throw Error('Duplicate question');seen[k]=1;
    if(objective){var idx=d.kind==='chapter'?x.correctIdx:x.correctIndex;if(!Number.isInteger(idx)||idx<0||idx>3||!Array.isArray(x.options)||x.options.length!==4||new Set(x.options.map(function(o){return String(o).trim().toLowerCase()})).size!==4||x.options.some(function(o){return typeof o!=='string'||!o.trim();})||!Array.isArray(x.optionReasons)||x.optionReasons.length!==4||x.optionReasons.some(function(o){return typeof o!=='string'||!o.trim();}))throw Error('Invalid independent answer format');}
    if(d.kind==='paper'&&d.focus==='current'&&d.exam!=='prelims-csat'&&(!Array.isArray(x.refs)||!x.refs.some(function(r){return r&&/^https:\/\//i.test(r.url); })))throw Error('Current paper needs research sources');
  });
  return items;
}
function handleUpscmonPreparation_(q){
  if(!q||!['default_get_v1','default_put_v1'].includes(q.action))return null;
  try{
    if(q.scope!=='upscmon'||q.schema!==1)throw Error('Invalid content schema/scope');
    var p=PropertiesService.getScriptProperties(),folderId=p.getProperty('UPSCMON_QUESTION_LIBRARY_FOLDER');
    if(!folderId)throw Error('Server question library storage not configured');
    var write=q.action==='default_put_v1';
    if(write&&(!p.getProperty('ADMIN_TOKEN')||q.adminToken!==p.getProperty('ADMIN_TOKEN')))throw Error('Administrator authentication required');
    var d=prepDescriptor_(q.descriptor),name=prepFileName_(d),folder=DriveApp.getFolderById(folderId);
    var lock=LockService.getScriptLock();if(!lock.tryLock(5000))throw Error('Shared storage busy');
    try{
      var files=folder.getFilesByName(name),file=files.hasNext()?files.next():null;
      if(file){var saved=JSON.parse(file.getBlob().getDataAsString());if(JSON.stringify(saved.descriptor)!==JSON.stringify(d))throw Error('Default set identity mismatch');prepValidate_(d,saved.items);return contentReply_({ok:true,scope:'upscmon',schema:1,ready:true,record:saved});}
      if(!write)return contentReply_({ok:true,scope:'upscmon',schema:1,ready:false});
      var items=prepValidate_(d,q.items),record={descriptor:d,items:items,preparedAt:Date.now(),source:'Admin prepared practice'};
      var body=JSON.stringify(record);if(Utilities.newBlob(body).getBytes().length>1500000)throw Error('Default set too large');
      folder.createFile(name,body,'application/json');
      return contentReply_({ok:true,scope:'upscmon',schema:1,ready:true,record:record});
    }finally{lock.releaseLock();}
  }catch(e){return contentReply_({ok:false,error:String(e.message||e).slice(0,200)});}
}
