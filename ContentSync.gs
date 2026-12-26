// Public UPSCMON publication catalog, separate from OTP, user data and AI.
 // Install in the existing OTP web app; keep scope, schema and deployment stable.
function handleUpscmonContent_(q) {
  var response=upscmonContentCore_(q);
  if(response&&q&&['content_publish_v1','control_target_v1','control_admin_action_v2'].includes(q.action)){try{var data=JSON.parse(response.getContent());if(data.ok)upscmonSendInvalidation_(data.revision,q.action==='content_publish_v1'?'catalog_revision':'control_changed');}catch(e){}}
  return response;
}
function upscmonBackendHealth_(){
 var p=PropertiesService.getScriptProperties();
 return contentReply_({ok:true,schema:1,scope:'upscmon',backendBuild:'upscmon-presence-v190',privateProfileReady:typeof handleUpscmonProfile_==='function'&&!!p.getProperty('UPSCMON_QUESTION_LIBRARY_FOLDER'),presenceReady:typeof handleUpscmonControlSession_==='function'&&!!p.getProperty('UPSCMON_CONTROL_SESSION_SECRET'),privateRelayReady:typeof handleUpscmonCloudRelay_==='function'&&!!p.getProperty('UPSCMON_QUESTION_LIBRARY_FOLDER'),legacyFeed:typeof UPSCMON_LEGACY_FEED_SUPPORTED!=='undefined'?UPSCMON_LEGACY_FEED_SUPPORTED:undefined});
}
function upscmonContentCore_(q) {
  if(!q)return null;
  if(q.action==="upscmon_health_v2"){if(q.scope!=="upscmon"||q.schema!==1)return contentReply_({ok:false,error:"Invalid content schema/scope"});return upscmonBackendHealth_();}
  // Non-mutating, authenticated credential check. Never return the token or private records.
  if(q.action==='admin_token_check_v1'){
    try{
      if(q.scope!=='upscmon'||q.schema!==1)return contentReply_({ok:false,error:'Invalid content schema/scope'});
      var configured=PropertiesService.getScriptProperties().getProperty('ADMIN_TOKEN');
      if(!configured)return contentReply_({ok:false,error:'Server ADMIN_TOKEN is not configured'});
      if(typeof q.adminToken!=='string'||q.adminToken!==configured)return contentReply_({ok:false,error:'Administrator authentication required'});
      return contentReply_({ok:true,schema:1,scope:'upscmon',verified:true});
    }catch(e){return contentReply_({ok:false,error:'Token verification service unavailable'});}
  }
  if(typeof handleUpscmonProfile_==='function'){var profile=handleUpscmonProfile_(q);if(profile)return profile;}
  if(typeof handleUpscmonCloudRelay_==='function'){var relay=handleUpscmonCloudRelay_(q);if(relay)return relay;}
  if(typeof handleUpscmonFeedback_==='function'){var fbRelay=handleUpscmonFeedback_(q);if(fbRelay)return fbRelay;}
  if(typeof handleUpscmonControlSession_==='function'){var control=handleUpscmonControlSession_(q);if(control)return control;}
  if(typeof handleUpscmonPreparation_==='function'){var extra=handleUpscmonPreparation_(q);if(extra)return extra;}
  if(q.action==='paper_drive_upload_v1'){
    try{
      if(q.scope!=='upscmon'||q.schema!==1)return contentReply_({ok:false,error:'Invalid content schema/scope'});
      var secretD=PropertiesService.getScriptProperties().getProperty('ADMIN_TOKEN');
      if(!secretD||typeof q.adminToken!=='string'||q.adminToken!==secretD)return contentReply_({ok:false,error:'Administrator authentication required'});
      var b64=String(q.base64||'');
      if(!b64||b64.length>46000000)return contentReply_({ok:false,error:'PDF missing or exceeds 32 MB Drive relay limit'});
      var safeFile=String(q.fileName||'newspaper.pdf').replace(/[^A-Za-z0-9._ -]/g,'_').slice(0,140)||'newspaper.pdf';
      var mime=String(q.mimeType||'application/pdf').slice(0,80)||'application/pdf';
      var pD=PropertiesService.getScriptProperties();
      var folderId=pD.getProperty('UPSCMON_NEWSPAPER_FOLDER_ID')||'';
      var folder=null;
      if(folderId){try{folder=DriveApp.getFolderById(folderId);}catch(ignore){folder=null;}}
      if(!folder){
        var it=DriveApp.getFoldersByName('UPSCMON_Newspapers');
        folder=it.hasNext()?it.next():DriveApp.createFolder('UPSCMON_Newspapers');
        pD.setProperty('UPSCMON_NEWSPAPER_FOLDER_ID',folder.getId());
      }
      var bytes=Utilities.base64Decode(b64);
      var blob=Utilities.newBlob(bytes,mime,safeFile);
      var file=folder.createFile(blob);
      file.setSharing(DriveApp.Access.ANYONE_WITH_LINK,DriveApp.Permission.VIEW);
      var fid=file.getId();
      return contentReply_({ok:true,schema:1,scope:'upscmon',fileId:fid,url:'https://drive.google.com/uc?export=download&id='+fid,viewUrl:'https://drive.google.com/file/d/'+fid+'/view',size:bytes.length});
    }catch(err){return contentReply_({ok:false,error:'Drive upload failed: '+String(err&&err.message||err).slice(0,160)});}
  }
  if(q.action==='fetch_pdf'){
    try{
      var targetUrl=String(q.url||'').trim();
      if(!/^https:\/\//i.test(targetUrl)||targetUrl.length>1500)return contentReply_({ok:false,error:'Invalid PDF URL'});
      var gdm=targetUrl.match(/drive\.google\.com\/(?:file\/d\/|uc\?[^#]*\bid=)([A-Za-z0-9_-]{10,80})/i);
      if(gdm){
        var gfile=DriveApp.getFileById(gdm[1]);
        var gblob=gfile.getBlob();
        var gbytes=gblob.getBytes();
        if(!gbytes||!gbytes.length||gbytes.length>35*1024*1024)return contentReply_({ok:false,error:'PDF empty or exceeds 35 MB fetch limit'});
        return contentReply_({ok:true,base64:Utilities.base64Encode(gbytes),mimeType:gblob.getContentType()||'application/pdf'});
      }
      var fr=UrlFetchApp.fetch(targetUrl,{followRedirects:true,muteHttpExceptions:true});
      if(fr.getResponseCode()!==200)return contentReply_({ok:false,error:'HTTP '+fr.getResponseCode()});
      var fblob=fr.getBlob();
      var fbytes=fblob.getBytes();
      if(!fbytes||!fbytes.length||fbytes.length>35*1024*1024)return contentReply_({ok:false,error:'PDF empty or exceeds 35 MB fetch limit'});
      return contentReply_({ok:true,base64:Utilities.base64Encode(fbytes),mimeType:fblob.getContentType()||'application/pdf'});
    }catch(err){return contentReply_({ok:false,error:'PDF fetch failed: '+String(err&&err.message||err).slice(0,160)});}
  }
  if(!['content_get_v1','content_publish_v1'].includes(q.action)) return null;
  try {
    if(q.scope !== 'upscmon' || q.schema !== 1) return contentReply_({ok:false,error:'Invalid content schema/scope'});
    var p=PropertiesService.getScriptProperties(), write=q.action==='content_publish_v1';
    if(write) {
      var secret=p.getProperty('ADMIN_TOKEN');
      if(!secret || typeof q.adminToken!=='string' || q.adminToken!==secret)
        return contentReply_({ok:false,error:'Administrator authentication required'});
    }
    var lock=LockService.getScriptLock();
    if(!lock.tryLock(5000)) return contentReply_({ok:false,error:'Content catalog busy; retry'});
    try {
      var prefix='UPSCMON_PUBLIC_CONTENT_1_', all=p.getProperties(), records={}, revision=Number(p.getProperty('UPSCMON_PUBLIC_REVISION_1')||0)||0;
      Object.keys(all).filter(function(k){return k.indexOf(prefix)===0;}).forEach(function(k){
        var item=JSON.parse(all[k]); records[k.slice(prefix.length)]=item; revision=Math.max(revision,item.rev);
      });
      if(write) {
        var change=contentChange_(q.change), old=records[change.key];
        // Commands and notification clears are bounded and durable. Never garbage-collect papers/chapters.
        var expired=Object.keys(records).filter(function(k){var r=records[k];return (r.kind==='command'&&r.value&&r.value.expiresAt<Date.now()-86400000)||(r.kind==='notification'&&(r.value&&r.value.ts<Date.now()-7*86400000||r.value===null&&r.deletedAt&&r.deletedAt<Date.now()-7*86400000));});
        expired.forEach(function(k){p.deleteProperty(prefix+k);delete records[k];delete all[prefix+k];});
        if(expired.length){revision++;p.setProperty('UPSCMON_PUBLIC_REVISION_1',String(revision));}
        // Immutable IDs, retries idempotent, deleted IDs cannot resurrect.
        if(old && old.value!==null && change.value!==null && !['release','notification-clear'].includes(change.kind) &&
           JSON.stringify(old.value)!==JSON.stringify(change.value)) throw Error('ID already exists; use a new ID');
        if(old && old.value===null && change.value!==null) throw Error('Deleted ID cannot be reused');
        if(change.kind==='notification-clear'&&old&&change.value.ts<old.value.ts)throw Error('Older notification clear rejected');
        if(change.kind==='release' && old && (change.value.versionNum<old.value.versionNum ||
           (change.value.versionNum===old.value.versionNum && change.value.buildSig!==old.value.buildSig)))
          throw Error('Use a newer hosted version for a different build');
        if(!old || JSON.stringify(old.value)!==JSON.stringify(change.value)) {
          var same=Object.keys(records).filter(function(k){return k.indexOf(change.kind+'_')===0 && records[k].value!==null;});
          if(change.value!==null && !old && same.length>=60) throw Error('Catalog limit: delete an old item before publishing');
          if(!old && Object.keys(records).length>=250) throw Error('Catalog record limit; contact backend administrator');
          var record={rev:revision+1,kind:change.kind,id:change.id,value:change.value};if(change.value===null)record.deletedAt=Date.now();
          var json=JSON.stringify(record);
          if(Utilities.newBlob(json).getBytes().length>8500) throw Error('Publication metadata too large');
          var size=0; Object.keys(all).forEach(function(k){if(k!==prefix+change.key)size+=Utilities.newBlob(k+all[k]).getBytes().length;});
          if(size+Utilities.newBlob(prefix+change.key+json).getBytes().length>420000) throw Error('Script storage almost full; no data overwritten');
          if(typeof p.setProperties==='function'){var writes={};writes[prefix+change.key]=json;writes.UPSCMON_PUBLIC_REVISION_1=String(record.rev);p.setProperties(writes);}else{p.setProperty(prefix+change.key,json);p.setProperty('UPSCMON_PUBLIC_REVISION_1',String(record.rev));}
          records[change.key]=record; revision=record.rev;
        }
      }
      if(!write && Number(q.since)===revision) return contentReply_({ok:true,schema:1,scope:'upscmon',revision:revision,unchanged:true});
      return contentReply_({ok:true,schema:1,scope:'upscmon',revision:revision,records:Object.keys(records).map(function(k){return records[k];}).filter(function(r){return q.catalogProtocol===2||['paper','release','chapter','patch'].includes(r.kind);})});
    } finally { lock.releaseLock(); }
  } catch(e) { return contentReply_({ok:false,error:String(e.message||'Content service unavailable').slice(0,200)}); }
}
function upscmonHintUrl_(){try{var u=PropertiesService.getScriptProperties().getProperty('UPSCMON_INVALIDATION_TOPIC')||'';return /^https:\/\/ntfy\.sh\/[A-Za-z0-9_-]{24,100}$/.test(u)?u:'';}catch(e){return '';}}
function upscmonSendInvalidation_(revision,type){var u=upscmonHintUrl_();if(u)try{UrlFetchApp.fetch(u,{method:'post',contentType:'text/plain',payload:JSON.stringify({type:type||'catalog_revision',revision:revision}),muteHttpExceptions:true});}catch(e){}}
function contentReply_(obj){if(obj.ok&&obj.schema===1){var u=upscmonHintUrl_();if(u)obj.invalidationTopic=u;}return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);}
function contentChange_(c){
  if(!c || !['paper','release','chapter','notification','notification-clear','command','patch'].includes(c.kind)) throw Error('Unsupported publication');
  var id=String(c.id||''),v=c.value;
  if(!/^[A-Za-z0-9_-]{1,80}$/.test(id) || (['release','notification-clear'].includes(c.kind) && id!=='current')) throw Error('Invalid publication ID');
  function str(x,n){if(typeof x!=='string')return ''; return x.trim().slice(0,n);}
  function url(x){x=str(x,1000);if(x&&!/^https:\/\/[^\s<>]+$/i.test(x))throw Error('HTTPS URL required');return x;}
  if(v===null && !['release','notification-clear','command'].includes(c.kind)) return {key:c.kind+'_'+id,id:id,kind:c.kind,value:null};
  if(!v||typeof v!=='object')throw Error('Invalid publication');
  if(c.kind==='paper'){
    var date=str(v.date,10);if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!isFinite(Date.parse(date))||new Date(date).toISOString().slice(0,10)!==date)throw Error('Invalid edition date');
    var out={id:id,date:date,source:str(v.source,100),title:str(v.title,250),url:url(v.url),cloudFileUrl:url(v.cloudFileUrl),backupFileUrls:(Array.isArray(v.backupFileUrls)?v.backupFileUrls:[]).slice(0,2).map(url).filter(Boolean),notes:str(v.notes,750),extractedText:str(v.extractedText,1000),fileName:str(v.fileName,180),fileSize:Math.max(0,Number.isFinite(Number(v.fileSize))?Number(v.fileSize):0),ts:Number(v.ts)||0,availability:str(v.availability,24)};
    if(!out.title||!out.source||!(out.cloudFileUrl||out.url||out.notes||out.extractedText||out.availability==='local_only'))throw Error('Missing accessible paper or text');
    if(out.fileName&&!out.cloudFileUrl&&out.availability!=='local_only')throw Error('Uploaded file needs a verified remote URL');
    v=out;
  }else if(c.kind==='chapter'){
    if(!['prelims','mains'].includes(v.mode)||!/^admin-chap-[A-Za-z0-9_-]+$/.test(id))throw Error('Invalid shared chapter');
    v={id:id,mode:v.mode,groupKey:str(v.groupKey,120),title:str(v.title,180),subtopics:(Array.isArray(v.subtopics)?v.subtopics:[]).slice(0,20).map(function(t){return str(t,180);}).filter(Boolean)};
    if(!v.title||!v.groupKey||!v.subtopics.length)throw Error('Title, subject and topics required');
  }else if(c.kind==='patch'){
    var pTarget=str(v.target,80), pMode=str(v.mode,32)||'append', pCode=String(v.code||'').slice(0,7200);
    if(!pTarget||!pCode.trim())throw Error('Patch target and code required');
    v={id:id,label:str(v.label,120)||id,target:pTarget,mode:pMode,code:pCode,devSig:str(v.devSig,128),ts:Number(v.ts)||Date.now()};
  }else if(c.kind==='notification'){
    v={id:id,kind:['announcement','dailypaper','update'].includes(v.kind)?v.kind:'announcement',title:str(v.title,250),body:str(v.body,2500),targetNav:['dailypaper','syllabus','home'].includes(v.targetNav)?v.targetNav:'',ts:Number(v.ts)||0};
    if(!v.title||!v.body||!Number.isFinite(v.ts)||v.ts<=0||v.ts>Date.now()+60000)throw Error('Invalid notification');
  }else if(c.kind==='notification-clear'){
    v={ts:Number(v.ts)||0};if(v.ts<=0||v.ts>Date.now()+60000)throw Error('Invalid notification clear'); 
  }else if(c.kind==='command'){
    var t=Number(v.ts),exp=Number(v.expiresAt);
    if(!['refresh','sync_content','check_update'].includes(v.kind)||v.target!=='all'||!Number.isFinite(t)||!Number.isFinite(exp)||exp<=t||exp-t>86400000||t>Date.now()+60000)throw Error('Invalid safe live command');
    v={id:id,kind:v.kind,target:'all',ts:t,expiresAt:exp};
  }else{
    var n=Number(v.versionNum),sig=str(v.buildSig,120);
    if(!Number.isSafeInteger(n)||n<1||!/^[-\w.]+$/.test(sig))throw Error('Invalid hosted release manifest');
    v={versionNum:n,versionLabel:str(v.versionLabel,50)||'v'+(n/10).toFixed(1),buildSig:sig,note:str(v.note,750),publishedAt:str(v.publishedAt,50)};
  }
  return {key:c.kind+'_'+id,id:id,kind:c.kind,value:v};
}
