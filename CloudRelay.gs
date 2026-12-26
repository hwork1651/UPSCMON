// Private Admin snapshot relay. Uses the existing server-owned question-library folder,
// never a public ntfy topic or user-owned Drive. Only authenticated Admin can read/write.
function handleUpscmonCloudRelay_(q){
  if(!q||!['cloud_snapshot_put_v1','cloud_snapshot_get_v1','cloud_event_put_v1','cloud_event_get_v1'].includes(q.action))return null;
  try{
    if(q.scope!=='upscmon'||q.schema!==1)throw Error('Invalid relay scope');
    var p=PropertiesService.getScriptProperties(),token=p.getProperty('ADMIN_TOKEN');
    if(!token||typeof q.adminToken!=='string'||q.adminToken!==token)throw Error('Administrator authentication required');
    var id=p.getProperty('UPSCMON_QUESTION_LIBRARY_FOLDER');
    if(!id)throw Error('Private relay storage not configured; run setupUpscmonPreparationStorage');
    var lock=LockService.getScriptLock();if(!lock.tryLock(5000))throw Error('Private relay busy');
    try{
      var folder=DriveApp.getFolderById(id),indexKey='UPSCMON_CLOUD_RELAY_DEVICES_V1';
      var devices=JSON.parse(p.getProperty(indexKey)||'[]');
      if(!Array.isArray(devices)||devices.length>16)throw Error('Invalid private snapshot index');
      // Private, bounded journal for otherwise stranded Admin-only legacy registry events.
      // Never relay executable patches, credentials or user-facing impersonated commands here.
      if(q.action==='cloud_event_put_v1'||q.action==='cloud_event_get_v1'){
        var iter=folder.getFilesByName('upscmon-private-admin-events-v1.json'),file=iter.hasNext()?iter.next():null;
        var journal=file?JSON.parse(file.getBlob().getDataAsString()):[];
        if(!Array.isArray(journal))throw Error('Invalid private event journal');
        if(q.action==='cloud_event_get_v1')return contentReply_({ok:true,schema:1,scope:'upscmon',events:journal});
        var ev=q.event,allowed=['upsert_session','logout_session','sync_sessions','clear_loggedout_sessions','delete_saved_session','delete_intruder','clear_feedbacks'];
        if(!ev||!allowed.includes(ev.action)||!Number.isFinite(ev.ts)||ev.ts<=0||ev.ts>Date.now()+600000)throw Error('Invalid private legacy event');
        function cleanLegacy(v,d){if(d>12)throw Error('Event too deeply nested');if(v===null||typeof v!=='object')return v;if(Array.isArray(v))return v.map(function(x){return cleanLegacy(x,d+1);});var result={};Object.keys(v).forEach(function(k){if(!/^(?:__proto__|constructor|prototype|vault)$|pass|hash|secret|answer|dob|birth|phone|token|otp|^pin$/i.test(k))result[k]=cleanLegacy(v[k],d+1);});return result;}
        var safe=cleanLegacy(ev,0),serialized=JSON.stringify(safe);
        if(Utilities.newBlob(serialized).getBytes().length>35000)throw Error('Private event exceeds size limit; retained locally');
        if(journal.some(function(item){return JSON.stringify(item)===serialized;}))return contentReply_({ok:true,schema:1,scope:'upscmon',duplicate:true});
        journal.push(safe);journal.sort(function(a,b){return a.ts-b.ts;});
        var contents=JSON.stringify(journal);
        if(Utilities.newBlob(contents).getBytes().length>262144)throw Error('Private journal capacity reached; existing records and local queue preserved');
        if(file)file.setContent(contents);else folder.createFile('upscmon-private-admin-events-v1.json',contents,'application/json');
        return contentReply_({ok:true,schema:1,scope:'upscmon',storedAt:Date.now()});
      }
      function lookup(device){var files=folder.getFilesByName('upscmon-private-admin-snapshot-v1-'+device+'.json');return files.hasNext()?files.next():null;}
      function load(file){return file?JSON.parse(file.getBlob().getDataAsString()):null;}
      if(q.action==='cloud_snapshot_get_v1'){
        var events=devices.map(function(device){return load(lookup(device));}).filter(Boolean).sort(function(a,b){return a.ts-b.ts;});
        return contentReply_({ok:true,schema:1,scope:'upscmon',events:events,event:events.length?events[events.length-1]:null});
      }
      var raw=q.event;
      if(!raw||raw.action!=='dev_state_snapshot'||!Number.isFinite(raw.ts)||raw.ts<=0||raw.ts>Date.now()+600000||typeof raw.senderDeviceId!=='string'||!/^[A-Za-z0-9_-]{1,160}$/.test(raw.senderDeviceId)||!raw.snapshot||typeof raw.snapshot!=='object'||Array.isArray(raw.snapshot))throw Error('Invalid snapshot event');
      // Never accept a vault, password hash, OTP, access token or other secrets.
      function clean(v,d){
        if(d>12)throw Error('Snapshot too deeply nested');if(v===null||typeof v!=='object')return v;
        if(Array.isArray(v))return v.map(function(x){return clean(x,d+1);});
        var out={};Object.keys(v).forEach(function(k){if(!/^(?:vault|__proto__|constructor|prototype)$|pass|hash|secret|answer|dob|birth|phone|token|otp|^pin$/i.test(k))out[k]=clean(v[k],d+1);});return out;
      }
      var e={action:'dev_state_snapshot',ts:raw.ts,senderDeviceId:raw.senderDeviceId,snapshot:clean(raw.snapshot,0)};
      var body=JSON.stringify(e);
      if(Utilities.newBlob(body).getBytes().length>262144)throw Error('Snapshot exceeds 256 KB; local copy retained');
      var known=devices.indexOf(e.senderDeviceId)>=0;
      if(!known&&devices.length>=16)throw Error('Private snapshot device limit; existing snapshots retained');
      var file=lookup(e.senderDeviceId),current=load(file);
      if(!current||Number(current.ts)<e.ts){
        // Separate stable private file per Admin device. Never delete an older committed file before replacement.
        if(file)file.setContent(body);else folder.createFile('upscmon-private-admin-snapshot-v1-'+e.senderDeviceId+'.json',body,'application/json');
      }
      if(!known){devices.push(e.senderDeviceId);p.setProperty(indexKey,JSON.stringify(devices));}
      if(current&&Number(current.ts)>=e.ts)return contentReply_({ok:true,schema:1,scope:'upscmon',superseded:Number(current.ts)>e.ts,storedAt:current.ts});
      return contentReply_({ok:true,schema:1,scope:'upscmon',storedAt:e.ts});
    }finally{lock.releaseLock();}
  }catch(e){return contentReply_({ok:false,error:String(e.message||e).slice(0,200)});}
}

// Private per-account profile and study-progress relay. A signed OTP session
// can read/write only its own profile. The authenticated Admin can import
// legacy records already queued on the Admin device; no public read/list route.
function handleUpscmonProfile_(q){
  if(!q||!['cloud_profile_put_v1','cloud_profile_get_v1'].includes(q.action))return null;
  try{
    if(q.scope!=='upscmon'||q.schema!==1)throw Error('Invalid profile scope');
    var p=PropertiesService.getScriptProperties(),adminToken=p.getProperty('ADMIN_TOKEN');
    var admin=!!adminToken&&typeof q.adminToken==='string'&&q.adminToken===adminToken;
    var who=admin?null:controlIdentity_(q.sessionToken,p,false);
    var email=String(q.action==='cloud_profile_put_v1'?q.profile&&q.profile.email:q.email||who&&who.email||'').trim().toLowerCase();
    if(email.length>254||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))throw Error('Invalid profile account');
    if(!admin&&who.email!==email)throw Error('Profile account mismatch');
    if(admin&&q.action==='cloud_profile_get_v1')throw Error('Signed account session required for profile read');
    var folderId=p.getProperty('UPSCMON_QUESTION_LIBRARY_FOLDER');
    if(!folderId)throw Error('Private profile storage not configured');
    var lock=LockService.getScriptLock();if(!lock.tryLock(5000))throw Error('Private profile storage busy');
    try{
      // Recheck revocation inside the write lock so a revoked session cannot commit.
      if(!admin)who=controlIdentity_(q.sessionToken,p,false);
      var folder=DriveApp.getFolderById(folderId),name='upscmon-private-aspirant-profile-v1-'+controlHash_(email)+'.json';
      var iter=folder.getFilesByName(name),file=iter.hasNext()?iter.next():null;
      var old=file?JSON.parse(file.getBlob().getDataAsString()):null;
      if(old&&old.email!==email)throw Error('Stored profile account mismatch');
      if(q.action==='cloud_profile_get_v1')return contentReply_({ok:true,schema:1,scope:'upscmon',profile:old,profileRead:true});
      var incoming=q.profile,now=Date.now(),ts=Number(incoming.updatedAt||q.eventAt);
      if(!Number.isFinite(ts)||ts<=0||ts>now+600000)throw Error('Invalid profile timestamp');
      // Explicit schema; no vault, credentials, OTP, tokens, or arbitrary top-level fields.
      var maps=['completed','completedSubtopics','caRead','ncertDone','ncertNotes','futureAttempts'];
      function safeCopy(v,depth){
        if(depth>24)throw Error('Profile structure too deeply nested');
        if(v===null||typeof v==='string'||typeof v==='boolean'||typeof v==='number')return v;
        if(Array.isArray(v))return v.map(function(x){return safeCopy(x,depth+1);});
        if(!v||typeof v!=='object')throw Error('Invalid profile data');
        var out=Object.create(null);
        Object.keys(v).forEach(function(k){if(['__proto__','prototype','constructor'].includes(k))throw Error('Unsafe profile field');out[k]=safeCopy(v[k],depth+1);});
        return out;
      }
      function str(v,max){return typeof v==='string'?v.slice(0,max):'';}
      function devices(v){return Array.isArray(v)?v.map(String).filter(function(x){return /^[A-Za-z0-9_-]{1,160}$/.test(x);}):[];}
      var profile={email:email,name:str(incoming.name,160),examYear:str(String(incoming.examYear||''),16),optionalSubject:str(incoming.optionalSubject,220),deviceIds:devices(incoming.deviceIds),updatedAt:ts,activity:{}};
      var act=incoming.activity||{};
      if(!act||typeof act!=='object'||Array.isArray(act))throw Error('Invalid activity');
      maps.forEach(function(k){if(act[k]!==undefined){if(!act[k]||typeof act[k]!=='object'||Array.isArray(act[k]))throw Error('Invalid activity map');profile.activity[k]=safeCopy(act[k],0);}});
      ['streakDays','todayMins','dailyGoalHours'].forEach(function(k){if(typeof act[k]==='number'&&Number.isFinite(act[k])&&act[k]>=0)profile.activity[k]=act[k];});
      if(['en','hi','bn'].includes(act.lang))profile.activity.lang=act.lang;
      if(who)profile.deviceIds.push(who.deviceId);
      var latest=old&&Number(old.updatedAt)>ts?old:profile,earlier=latest===profile?old:profile;
      // Preserve cumulative study maps across devices, keep latest value for collisions.
      // Old queued writes cannot roll profile metadata or existing progress backwards.
      if(earlier){
        var latestActivity=latest.activity||{},earlierActivity=earlier.activity||{};
        var combined=Object.assign({},earlierActivity,latestActivity);
        maps.forEach(function(k){if(earlierActivity[k]||latestActivity[k])combined[k]=Object.assign(Object.create(null),earlierActivity[k]||{},latestActivity[k]||{});});
        combined.streakDays=Math.max(Number(earlierActivity.streakDays)||0,Number(latestActivity.streakDays)||0);
        latest=Object.assign({},latest,{activity:combined,deviceIds:Array.from(new Set([].concat(earlier.deviceIds||[],latest.deviceIds||[])))});
      }else latest.deviceIds=Array.from(new Set(latest.deviceIds));
      if(latest.deviceIds.length>256)throw Error('Profile device limit; retained locally');
      var data=JSON.stringify(latest);
      if(Utilities.newBlob(data).getBytes().length>524288)throw Error('Profile exceeds private storage limit; retained locally');
      if(!old||JSON.stringify(old)!==data){if(file)file.setContent(data);else folder.createFile(name,data,'application/json');}
      // Only an explicitly committed / already durable profile gets this receipt.
      return contentReply_({ok:true,schema:1,scope:'upscmon',profileAck:true,email:email,storedUpdatedAt:Number(latest.updatedAt),superseded:Number(latest.updatedAt)>ts,profile:admin?undefined:latest});
    }finally{lock.releaseLock();}
  }catch(e){return contentReply_({ok:false,error:String(e.message||e).slice(0,180)});}
}


// Durable End-to-End User Feedback Store + Developer Email Relay (never relies solely on ntfy.sh).
// Persists in server-owned Drive folder (or ScriptProperties fallback) and returns exact email delivery status.
function handleUpscmonFeedback_(q){
  if(!q||!['cloud_feedback_put_v1','cloud_feedback_get_v1','cloud_feedback_clear_v1','cloud_feedback_retry_email_v1'].includes(q.action))return null;
  try{
    if(q.scope!=='upscmon'||q.schema!==1)throw Error('Invalid feedback scope');
    var p=PropertiesService.getScriptProperties(),adminToken=p.getProperty('ADMIN_TOKEN');
    var isAdmin=!!adminToken&&typeof q.adminToken==='string'&&q.adminToken===adminToken;
    var adminOnly=['cloud_feedback_get_v1','cloud_feedback_clear_v1','cloud_feedback_retry_email_v1'].includes(q.action);
    if(adminOnly&&!isAdmin)throw Error('Administrator authentication required');
    var lock=LockService.getScriptLock();if(!lock.tryLock(5000))throw Error('Feedback service busy; retry');
    try{
      var folderId=p.getProperty('UPSCMON_QUESTION_LIBRARY_FOLDER');
      var folder=folderId?DriveApp.getFolderById(folderId):null;
      var fname='upscmon-private-user-feedback-v1.json',propKey='UPSCMON_FEEDBACK_STORE_V1';
      function loadStore(){
        try{
          if(folder){
            var it=folder.getFilesByName(fname);
            if(it.hasNext())return JSON.parse(it.next().getBlob().getDataAsString());
          }
        }catch(e){}
        try{var raw=p.getProperty(propKey);if(raw)return JSON.parse(raw);}catch(e){}
        return {clearedAt:0,items:[]};
      }
      function saveStore(store){
        var body=JSON.stringify(store);
        if(Utilities.newBlob(body).getBytes().length>262144){
          store.items=(store.items||[]).slice(0,80);
          body=JSON.stringify(store);
        }
        if(folder){
          var it=folder.getFilesByName(fname);
          if(it.hasNext())it.next().setContent(body);
          else folder.createFile(fname,body,'application/json');
        }else{
          if(Utilities.newBlob(body).getBytes().length>8500){
            store.items=(store.items||[]).slice(0,15);
            body=JSON.stringify(store);
          }
          p.setProperty(propKey,body);
        }
      }
      function str(v,max){return typeof v==='string'?v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,'').trim().slice(0,max):'';}
      function sendDevEmail(fb,requestedDevEmail){
        var target=str(p.getProperty('DEVELOPER_EMAIL')||requestedDevEmail||'moshiur03r@gmail.com',254);
        if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(target))return {status:'Failed',error:'Invalid developer email configuration'};
        try{
          var subj='[UPSCMON Feedback] ['+fb.category+'] from '+fb.name+' ('+fb.id+')';
          var body='New Private User Feedback on UPSCMON\n\n'+
            'Feedback ID: '+fb.id+'\n'+
            'User Name: '+fb.name+'\n'+
            'User Email: '+fb.email+'\n'+
            'Target Exam: UPSC CSE '+fb.examYear+'\n'+
            'Optional Subject: '+(fb.optionalSubject||'Not set')+'\n'+
            'Category: '+fb.category+'\n'+
            'Device ID: '+fb.deviceId+'\n'+
            'Submitted At: '+new Date(fb.ts).toISOString()+'\n\n'+
            'Message:\n'+fb.message;
          MailApp.sendEmail({to:target,subject:subj,body:body});
          return {status:'Sent',error:''};
        }catch(err){
          return {status:'Failed',error:String(err&&err.message||err||'MailApp send failed').slice(0,180)};
        }
      }

      var store=loadStore();
      if(!store||typeof store!=='object')store={clearedAt:0,items:[]};
      if(!Array.isArray(store.items))store.items=[];
      store.clearedAt=Number(store.clearedAt)||0;

      if(q.action==='cloud_feedback_get_v1'){
        var visible=store.items.filter(function(x){return x&&x.id&&(Number(x.ts)||0)>store.clearedAt;}).sort(function(a,b){return (b.ts||0)-(a.ts||0);});
        return contentReply_({ok:true,schema:1,scope:'upscmon',clearedAt:store.clearedAt,feedbacks:visible});
      }
      if(q.action==='cloud_feedback_clear_v1'){
        var clearTs=Math.max(Date.now(),Number(q.clearedAt)||Date.now());
        store.clearedAt=Math.max(store.clearedAt,clearTs);
        store.items=[];
        saveStore(store);
        return contentReply_({ok:true,schema:1,scope:'upscmon',clearedAt:store.clearedAt});
      }
      if(q.action==='cloud_feedback_retry_email_v1'){
        var fid=str(q.feedbackId,120);
        if(!fid)throw Error('feedbackId required');
        var found=null;
        for(var i=0;i<store.items.length;i++){if(store.items[i]&&store.items[i].id===fid){found=store.items[i];break;}}
        if(!found)throw Error('Feedback record not found in shared backend');
        var retryRes=sendDevEmail(found,q.devEmail);
        found.emailStatus=retryRes.status;
        found.emailError=retryRes.error;
        found.emailUpdatedAt=Date.now();
        saveStore(store);
        return contentReply_({ok:true,schema:1,scope:'upscmon',feedbackId:fid,emailStatus:found.emailStatus,emailError:found.emailError});
      }

      // cloud_feedback_put_v1
      var rawFb=q.feedback;
      if(!rawFb||typeof rawFb!=='object')throw Error('Missing feedback payload');
      var verifiedWho=null;
      if(!isAdmin&&q.sessionToken){try{verifiedWho=controlIdentity_(q.sessionToken,p,false);}catch(e){}}
      var fbId=str(rawFb.id,120);
      if(!/^fb-[A-Za-z0-9_-]{4,100}$/.test(fbId))throw Error('Invalid feedbackId');
      var msg=str(rawFb.message,4000);
      if(!msg)throw Error('Feedback message cannot be empty');
      var ts=Number(rawFb.ts)||Date.now();
      if(!Number.isFinite(ts)||ts<=0||ts>Date.now()+600000)ts=Date.now();
      var rec={
        id:fbId,
        name:str(rawFb.name,140)||'UPSC Aspirant',
        email:verifiedWho?verifiedWho.email:(str(rawFb.email,254).toLowerCase()||'unknown'),
        examYear:str(String(rawFb.examYear||'2027'),16),
        optionalSubject:str(rawFb.optionalSubject,180),
        deviceId:verifiedWho?verifiedWho.deviceId:(str(rawFb.deviceId,160)||'N/A'),
        category:str(rawFb.category,80)||'General Feedback',
        message:msg,
        ts:ts,
        verifiedSession:!!verifiedWho,
        backendStatus:'Sent',
        storedAt:Date.now(),
        emailStatus:'Queued',
        emailError:''
      };
      var existingIdx=-1;
      for(var j=0;j<store.items.length;j++){if(store.items[j]&&store.items[j].id===fbId){existingIdx=j;break;}}
      if(existingIdx>=0){
        var prev=store.items[existingIdx];
        if(prev.emailStatus==='Sent'){
          return contentReply_({ok:true,schema:1,scope:'upscmon',stored:true,duplicate:true,feedbackId:fbId,emailStatus:'Sent',emailError:''});
        }
        var emRetry=sendDevEmail(prev,q.devEmail);
        prev.emailStatus=emRetry.status;prev.emailError=emRetry.error;prev.emailUpdatedAt=Date.now();
        saveStore(store);
        return contentReply_({ok:true,schema:1,scope:'upscmon',stored:true,duplicate:true,feedbackId:fbId,emailStatus:prev.emailStatus,emailError:prev.emailError});
      }
      var emRes=sendDevEmail(rec,q.devEmail);
      rec.emailStatus=emRes.status;
      rec.emailError=emRes.error;
      rec.emailUpdatedAt=Date.now();
      store.items.unshift(rec);
      store.items=store.items.slice(0,120);
      saveStore(store);
      return contentReply_({ok:true,schema:1,scope:'upscmon',stored:true,feedbackId:fbId,emailStatus:rec.emailStatus,emailError:rec.emailError});
    }finally{lock.releaseLock();}
  }catch(e){return contentReply_({ok:false,error:String(e.message||e).slice(0,180)});}
}
