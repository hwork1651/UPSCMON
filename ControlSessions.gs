var UPSCMON_ONLINE_LEASE_MS = 180000;
var UPSCMON_PRESENCE_WRITE_THROTTLE_MS = 10000;

function setupUpscmonControlSessions(){
 var p=PropertiesService.getScriptProperties();
 if(!p.getProperty('UPSCMON_CONTROL_SESSION_SECRET'))p.setProperty('UPSCMON_CONTROL_SESSION_SECRET',Utilities.getUuid()+Utilities.getUuid()+Utilities.getUuid());
}
function controlPut_(p,key,value){var all=p.getProperties(),size=Utilities.newBlob(key+value).getBytes().length;Object.keys(all).forEach(function(k){if(k!==key)size+=Utilities.newBlob(k+all[k]).getBytes().length;});if(size>440000)throw Error('Control storage capacity reached; existing publications preserved');p.setProperty(key,value);}
function controlHash_(s){return Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,String(s))).replace(/=+$/,'');}
function controlMac_(s,secret){return Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature(s,secret)).replace(/=+$/,'');}
function controlNormEmail_(v){return String(v||'').trim().toLowerCase().slice(0,254);}
function controlNormDevice_(v){return String(v||'').trim().slice(0,160);}
function controlDedupeKey_(row){
 var em=controlNormEmail_(row&&row.email);
 var dev=controlNormDevice_(row&&row.deviceId);
 if(em&&dev)return em+'::'+dev;
 if(dev)return 'device::'+dev;
 if(em)return 'email::'+em;
 return 'id::'+String(row&&row.id||'');
}
function issueUpscmonControlSession_(verifiedEmail,verifiedRole,verifiedDeviceId){
 var p=PropertiesService.getScriptProperties(),secret=p.getProperty('UPSCMON_CONTROL_SESSION_SECRET'),email=controlNormEmail_(verifiedEmail),device=controlNormDevice_(verifiedDeviceId);
 if(!secret||verifiedRole!=='Aspirant'||!/^\S+@\S+\.\S+$/.test(email)||!/^[A-Za-z0-9_-]{1,160}$/.test(device))throw Error('Verified aspirant identity required');
 var payload={email:email,deviceId:device,role:'aspirant',sessionId:'aspirant::'+device+'::'+email,issuedAt:Date.now(),expiresAt:Date.now()+31*86400000};
 var body=Utilities.base64EncodeWebSafe(Utilities.newBlob(JSON.stringify(payload)).getBytes()).replace(/=+$/,'');
 return body+'.'+controlMac_(body,secret);
}
function controlCleanMeta_(v,max){return typeof v==='string'?v.replace(/[\r\n\t]+/g,' ').trim().slice(0,max):'';}
function controlReadBans_(p,all){
 var raw=all?all['UPSCMON_CONTROL_BANS_2']:p.getProperty('UPSCMON_CONTROL_BANS_2');
 if(!raw)raw=all?all['BANS']:p.getProperty('BANS');
 var b;try{b=JSON.parse(raw||'{}');}catch(e){b={};}
 return {ts:Number(b.ts||b.updatedAt||0),devices:Array.isArray(b.devices)?Array.from(new Set(b.devices.map(controlNormDevice_).filter(Boolean))):[],emails:Array.isArray(b.emails)?Array.from(new Set(b.emails.map(controlNormEmail_).filter(Boolean))):[]};
}
function controlIsBanned_(p,x,all){
 var ban=controlReadBans_(p,all),em=controlNormEmail_(x&&x.email),dev=controlNormDevice_(x&&x.deviceId);
 return (dev&&ban.devices.includes(dev))||(em&&ban.emails.includes(em));
}
function controlIdentity_(token,p,allowRevoked){
 var secret=p.getProperty('UPSCMON_CONTROL_SESSION_SECRET'),parts=String(token||'').split('.');
 if(!secret||parts.length!==2||parts[0].length>1800)throw Error('Server session required');
 var exp=controlMac_(parts[0],secret),diff=exp.length^parts[1].length;
 for(var i=0;i<exp.length;i++)diff|=exp.charCodeAt(i)^(parts[1].charCodeAt(i)||0);
 if(diff)throw Error('Server session invalid');
 var x=JSON.parse(Utilities.newBlob(Utilities.base64DecodeWebSafe(parts[0]+'='.repeat((4-parts[0].length%4)%4))).getDataAsString());
 if(x.role!=='aspirant'||!x.sessionId||x.expiresAt<=Date.now())throw Error('Server session expired');
 if(!allowRevoked){
  if(controlIsBanned_(p,x))throw Error('Device banned');
  if(controlRevoked_(p,x))throw Error('Server session revoked');
 }
 return x;
}
function controlRevoked_(p,x,all){
 var get=function(k){return all?all[k]:p.getProperty(k);};
 var sid=x&&(x.sessionId||x.id)||'';
 return Math.max(Number(get('UPSCMON_CONTROL_REVOKED_1_'+controlHash_(sid))||0),Number(get('UPSCMON_CONTROL_GLOBAL_SIGNOUT_2')||0))>=Number(x&&x.issuedAt||0)||
 controlIsBanned_(p,x,all);
}
function controlRowState_(p,row,now,all){
 if(controlIsBanned_(p,row,all))return 'banned';
 var expired=!row||!Number.isFinite(Number(row.expiresAt))||Number(row.expiresAt)<=now;
 if(!row||!row.signedIn||expired||controlRevoked_(p,row,all))return 'logged_out';
 var seenAt=Number(row.seenAt||0),age=now-seenAt;
 if(row.foreground===true&&seenAt>0&&age>=-5000&&age<UPSCMON_ONLINE_LEASE_MS)return 'online';
 return 'offline';
}
function controlRowRank_(r){return [Number(r.issuedAt||r.lastLoginAt||0),Number(r.eventAt||r.updatedAt||r.seenAt||0),r.signedIn===false?1:0,Number(r.seenAt||0)];}
function controlNewer_(a,b){var x=controlRowRank_(a),y=controlRowRank_(b);for(var i=0;i<x.length;i++)if(x[i]!==y[i])return x[i]>y[i];return false;}
function controlDedupeLedger_(p,rows,now,all){
 var byKey=Object.create(null);
 rows.forEach(function(raw){
  if(!raw)return;
  var em=controlNormEmail_(raw.email),dev=controlNormDevice_(raw.deviceId);
  if(!em||!dev)return;
  var copy=Object.assign({},raw,{
   email:em,deviceId:dev,
   issuedAt:Number(raw.issuedAt||raw.lastLoginAt||raw.firstLoginAt||0),
   firstLoginAt:Number(raw.firstLoginAt||raw.issuedAt||0),
   seenAt:Number(raw.seenAt||0),
   eventAt:Number(raw.eventAt||raw.updatedAt||raw.issuedAt||0),
   updatedAt:Number(raw.updatedAt||raw.seenAt||raw.issuedAt||0)
  });
  delete copy._storageKey;
  var key=controlDedupeKey_(copy),prev=byKey[key];
  if(!prev){byKey[key]=copy;return;}
  var winner=controlNewer_(copy,prev)?copy:prev,loser=winner===copy?prev:copy;
  winner.firstLoginAt=Math.min(winner.firstLoginAt||Infinity,loser.firstLoginAt||Infinity);
  if(!Number.isFinite(winner.firstLoginAt))winner.firstLoginAt=winner.issuedAt;
  // Do not borrow a heartbeat from a previous login or stale lifecycle event.
  // The latest lifecycle fixes the signed-in / foreground state.
  winner.everActive=Boolean(winner.everActive||loser.everActive||loser.workspace);
  if(!winner.name&&loser.name)winner.name=loser.name;
  if(!winner.deviceInfo&&loser.deviceInfo)winner.deviceInfo=loser.deviceInfo;
  if(!winner.location&&loser.location)winner.location=loser.location;
  byKey[key]=winner;
 });
 return Object.keys(byKey).map(function(k){
  var r=byKey[k],st=controlRowState_(p,r,now,all);
  r.status=st;r.online=st==='online';r.offline=st==='offline';r.banned=st==='banned';
  r.lastLoginAt=Number(r.issuedAt||r.firstLoginAt||0);
  if(st==='logged_out'||st==='banned'){r.signedIn=false;r.foreground=false;r.workspace=false;}
  return r;
 });
}
function controlMergePresence_(p,ledger,rawPresence,now,all){
 var byKey=Object.create(null);
 ledger.forEach(function(r){byKey[controlDedupeKey_(r)]=r;});
 rawPresence.forEach(function(v){
  var email=controlNormEmail_(v.email),device=controlNormDevice_(v.deviceId),seen=Number(v.presenceAt||0),issued=Number(v.issuedAt||0);
  if(!email||!device||!issued||!seen||seen>now+5000||now-seen>=UPSCMON_ONLINE_LEASE_MS||issued+31*86400000<=now||controlRevoked_(p,v,all))return;
  var key=controlDedupeKey_(v),r=byKey[key];
  if(r){
   // An old heartbeat cannot revive a signed-out session or a later background transition.
   if(r.issuedAt!==issued||!r.signedIn||r.foreground===false||r.status==='banned'||r.status==='logged_out'||seen<Number(r.eventAt||0)-5000)return;
   r.seenAt=Math.max(r.seenAt||0,seen);
   r.foreground=true;r.status=controlRowState_(p,r,now,all);r.online=r.status==='online';r.offline=r.status==='offline';
  }else{
   // Server-written, authenticated presence can recover a missing ledger projection.
   var recovered={id:v.id,email:email,deviceId:device,name:v.name||'',deviceInfo:v.deviceInfo||'',location:v.location||'',issuedAt:issued,lastLoginAt:issued,firstLoginAt:issued,expiresAt:issued+31*86400000,signedIn:true,foreground:true,workspace:v.workspace===true,everActive:v.workspace===true,seenAt:seen,eventAt:seen,updatedAt:seen,installedContext:v.installedContext===true};
   recovered.status=controlRowState_(p,recovered,now,all);recovered.online=recovered.status==='online';recovered.offline=recovered.status==='offline';byKey[key]=recovered;
  }
 });
 return Object.keys(byKey).map(function(k){return byKey[k];});
}
function controlVisibleLedger_(rows){return rows.filter(function(r){return r.status!=='logged_out'||!r.clearedAt;});}
function controlAdminAction_(p,q,now,ledger){
 var ev=q.event;
 if(!ev||!['signout_all_aspirants','signout_one','sync_bans','clear_loggedout_ledger'].includes(ev.action)||!Number.isFinite(ev.ts)||ev.ts<=0||ev.ts>now+600000)throw Error('Invalid admin control event');
 var at=Math.min(ev.ts,now);
 if(ev.action==='clear_loggedout_ledger'){
   var removed=0,allProps=p.getProperties();
   ledger.forEach(function(row){
     // Strictly preserve Banned devices/emails and active Online/Offline signed-in sessions.
     if(controlIsBanned_(p,row,allProps))return;
     var st=controlRowState_(p,row,now,allProps);
     if(st==='logged_out'&&!row.clearedAt&&Number(row.eventAt||row.updatedAt||row.issuedAt||0)<=at){
       // Hide history durably but preserve the past-account ledger. Never remove a different
       // login's presence merely because an older duplicate has the same canonical ID.
       var storageKey=row._storageKey||'UPSCMON_LEDGER_1_'+controlHash_(row.id);
       var clean=Object.assign({},row,{clearedAt:now,signedIn:false,foreground:false,workspace:false});
       delete clean._storageKey;controlPut_(p,storageKey,JSON.stringify(clean));removed++;
     }
   });
   // Also purge non-banned logged-out records from legacy SESSIONS while keeping Banned and Active rows.
   try{
     var legacyRaw=p.getProperty('SESSIONS');
     if(legacyRaw){
       var legacyRows=JSON.parse(legacyRaw);
       if(Array.isArray(legacyRows)){
         var kept=legacyRows.filter(function(r){
           if(!r)return false;
           if(String(r.role||'aspirant').toLowerCase()==='developer')return true;
           if(controlIsBanned_(p,r,allProps))return true;
           if(!/^(?:logged_out|signed_out|revoked|expired)$/i.test(String(r.status||'')))return true;
           if(Number(r.revokedAt||r.updatedAt||r.loginTs||0)>at)return true;
           removed++;
           return false;
         });
         if(kept.length!==legacyRows.length)controlPut_(p,'SESSIONS',JSON.stringify(kept));
       }
     }
   }catch(ignore){}
   return contentReply_({ok:true,schema:1,scope:'upscmon',acceptedAt:now,removedCount:removed,legacyFeed:typeof UPSCMON_LEGACY_FEED_SUPPORTED!=="undefined"?UPSCMON_LEGACY_FEED_SUPPORTED:undefined});
 }else if(ev.action==='signout_all_aspirants'){
   var key='UPSCMON_CONTROL_GLOBAL_SIGNOUT_2';
   if(Number(p.getProperty(key)||0)<at)p.setProperty(key,String(at));
 }else if(ev.action==='signout_one'){
   var target=String(ev.signoutId||'');
   var sigDev=controlNormDevice_(ev.signoutDeviceId),sigEm=controlNormEmail_(ev.signoutEmail);
   if(!/^aspirant::[A-Za-z0-9_-]{1,160}::[^\s@]+@[^\s@]+$/.test(target)){
     if(/^[A-Za-z0-9_-]{1,160}$/.test(sigDev)&&/^[^\s@]+@[^\s@]+$/.test(sigEm))target='aspirant::'+sigDev+'::'+sigEm;
     else throw Error('Invalid target session');
   }
   var key='UPSCMON_CONTROL_REVOKED_1_'+controlHash_(target);
   if(Number(p.getProperty(key)||0)<at)p.setProperty(key,String(at));
 }else{
   var b=ev.bans;
   if(!b||!Array.isArray(b.devices)||!Array.isArray(b.emails)||b.devices.length>1000||b.emails.length>1000)throw Error('Invalid ban registry');
   var key='UPSCMON_CONTROL_BANS_2',old=JSON.parse(p.getProperty(key)||'{}');
   var devices=b.devices.map(String).filter(function(x){return /^[A-Za-z0-9_-]{1,160}$/.test(x);});
   var emails=b.emails.map(function(x){return controlNormEmail_(x);}).filter(function(x){return /^[^\s@]+@[^\s@]+$/.test(x);});
   if(devices.length!==b.devices.length||emails.length!==b.emails.length)throw Error('Invalid ban registry');
   if(Number(old.ts||0)<=at)controlPut_(p,key,JSON.stringify({ts:at,devices:devices,emails:emails}));
 }
 ledger.forEach(function(row){
  if(row.signedIn&&controlRevoked_(p,row)){
    var key='UPSCMON_CONTROL_REVOKED_1_'+controlHash_(row.id);
    p.setProperty(key,String(Math.max(row.issuedAt,Number(p.getProperty(key)||0))));
    row.signedIn=false;row.workspace=false;row.foreground=false;row.closedAt=now;row.updatedAt=now;
    var storageKey=row._storageKey||'UPSCMON_LEDGER_1_'+controlHash_(row.id);delete row._storageKey;row.eventAt=now;controlPut_(p,storageKey,JSON.stringify(row));p.deleteProperty('UPSCMON_PRESENCE_1_'+controlHash_(row.id));
  }
 });
 return contentReply_({ok:true,schema:1,scope:'upscmon',acceptedAt:now,legacyFeed:typeof UPSCMON_LEGACY_FEED_SUPPORTED!=="undefined"?UPSCMON_LEGACY_FEED_SUPPORTED:undefined});
}
function revokeUpscmonControlSession_(verifiedSessionId){var p=PropertiesService.getScriptProperties(),id=controlHash_(verifiedSessionId);p.setProperty('UPSCMON_CONTROL_REVOKED_1_'+id,String(Date.now()));p.deleteProperty('UPSCMON_PRESENCE_1_'+id);var key='UPSCMON_LEDGER_1_'+id,raw=p.getProperty(key);if(raw){var row=JSON.parse(raw);row.signedIn=false;row.workspace=false;row.foreground=false;row.closedAt=Date.now();row.updatedAt=Date.now();controlPut_(p,key,JSON.stringify(row));}}
function controlKnownLegacySessions_(p,verifiedKeys,all){
 var rows;try{rows=JSON.parse(p.getProperty('SESSIONS')||'[]');}catch(e){return [];}
 if(!Array.isArray(rows))return [];
 var byKey=Object.create(null);
 rows.forEach(function(r){
  if(!r||!r.id||String(r.role||'aspirant').toLowerCase()==='developer'||!r.email)return;
  var item={id:String(r.id).slice(0,300),email:controlNormEmail_(r.email),name:controlCleanMeta_(r.name,160),deviceId:controlNormDevice_(r.deviceId),deviceInfo:controlCleanMeta_(r.deviceInfo,180),location:controlCleanMeta_(r.location,160),lastLoginAt:Number(r.loginTs)||0,seenAt:Number(r.presenceAt||r.updatedAt||r.loginTs)||0,signedIn:/^(active|online|offline)$/i.test(String(r.status||''))?true:/^(logged_out|signed_out|revoked|expired)$/i.test(String(r.status||''))?false:null,status:String(r.status||'').toLowerCase(),verified:false};
  var key=controlDedupeKey_(item);
  // Skip legacy duplicate if already represented by a verified ledger record (unless banned with distinct deviceId).
  if(verifiedKeys&&verifiedKeys[key])return;
  var prev=byKey[key];
  if(!prev||item.lastLoginAt>prev.lastLoginAt||(item.lastLoginAt===prev.lastLoginAt&&item.seenAt>=prev.seenAt)){
   if(prev){
    if(!item.name&&prev.name)item.name=prev.name;
    if(!item.deviceInfo&&prev.deviceInfo)item.deviceInfo=prev.deviceInfo;
    if(!item.location&&prev.location)item.location=prev.location;
   }
   byKey[key]=item;
  }
 });
 return Object.keys(byKey).map(function(k){return byKey[k];});
}
function controlLedgerSummary_(rows,now,sessions){
 var ever=Object.create(null),present=Object.create(null),pastActive=Object.create(null),active=Object.create(null),online=Object.create(null),devices=Object.create(null);
 rows.forEach(function(r){
  var email=controlNormEmail_(r.email);if(!email)return;
  ever[email]=true;
  if(r.everActive||r.workspace)pastActive[email]=true;
  if(r.status==='online'||r.status==='offline'){
   present[email]=true;
   if(r.workspace){active[email]=true;if(r.status==='online')online[email]=true;}
   if(r.status==='online'&&r.deviceId)devices[controlNormDevice_(r.deviceId)]=true;
  }
 });
 return {
  presentLoggedIn:Object.keys(present).length,pastLoggedIn:Object.keys(ever).length,
  presentActive:Object.keys(active).length,pastActive:Object.keys(pastActive).length,
  online:Object.keys(online).length,offline:Object.keys(active).filter(function(e){return !online[e];}).length,
  onlineDevices:Object.keys(devices).length,asOf:now,source:'verified_shared_backend',presenceProtocol:4,heartbeatLeaseMs:UPSCMON_ONLINE_LEASE_MS
 };
}
function controlLedgerUpdate_(p,identity,q,now){
 var id=controlHash_(identity.sessionId),key='UPSCMON_LEDGER_1_'+id,raw=p.getProperty(key),old=raw?JSON.parse(raw):null;
 var exiting=q.action==='control_exit_v1'||q.lifecycle==='logout';
 var at=Math.max(identity.issuedAt,Math.min(now+5000,Number(q.eventAt)||now));
 if(old&&(old.issuedAt>identity.issuedAt||(old.issuedAt===identity.issuedAt&&(!old.signedIn&&!exiting||old.eventAt>at))))return old;
 var oldSame=old&&old.issuedAt===identity.issuedAt;
 var isBackground=q.foreground===false||q.lifecycle==='close'||q.lifecycle==='offline'||q.lifecycle==='background';
 // Staying signed in on a closed/backgrounded tab preserves signedIn & workspace (Offline logged-in state).
 var workspace=!exiting&&(typeof q.workspace==='boolean'?q.workspace:!!(oldSame&&old.workspace));
 var foreground=!exiting&&!isBackground;
 var name=controlCleanMeta_(q.name,120)||(old&&old.name)||'';
 var deviceInfo=controlCleanMeta_(q.deviceInfo,180)||(old&&old.deviceInfo)||'';
 var location=controlCleanMeta_(q.location,160)||(old&&old.location)||'';
 var row={id:identity.sessionId,email:controlNormEmail_(identity.email),name:name,deviceId:controlNormDevice_(identity.deviceId),deviceInfo:deviceInfo,location:location,issuedAt:identity.issuedAt,expiresAt:identity.expiresAt,
   firstLoginAt:old&&old.firstLoginAt?old.firstLoginAt:identity.issuedAt,everActive:!!(old&&old.everActive)||workspace,
   signedIn:!exiting,workspace:workspace,foreground:foreground,seenAt:now,eventAt:at,updatedAt:now,
   installedContext:q.installedContext===true||(oldSame&&old.installedContext===true)};
 if(exiting)row.closedAt=now;
 var metaChanged=!oldSame||!old||old.name!==row.name||old.deviceInfo!==row.deviceInfo||old.location!==row.location;
 if(metaChanged||old.signedIn!==row.signedIn||old.workspace!==row.workspace||old.foreground!==row.foreground||(now-Number(old.seenAt||0)>=UPSCMON_PRESENCE_WRITE_THROTTLE_MS)||exiting)controlPut_(p,key,JSON.stringify(row));
 return row;
}
function handleUpscmonControlSession_(q){
 if(q&&q.action==='faculty_verify_session_v1'){
  var result={ok:false,protocol:'faculty-session-v1'};
  try{if(q.scope!=='upscmon'||q.schema!==1)throw Error('Invalid scope');
   var identity=controlIdentity_(q.sessionToken,PropertiesService.getScriptProperties(),false);
   if(!identity.email)throw Error('Missing identity');
   result={ok:true,protocol:'faculty-session-v1',email:identity.email};
  }catch(err){}
  return contentReply_(result);
 }

 if(!q||!['control_checkin_v1','control_status_v1','control_target_v1','control_ack_v1','control_exit_v1','control_admin_action_v2'].includes(q.action))return null;
 try{
  if(q.scope!=='upscmon'||q.schema!==1)throw Error('Invalid scope');
  var p=PropertiesService.getScriptProperties(),admin=['control_status_v1','control_target_v1','control_admin_action_v2'].includes(q.action),identity;
  if(admin){if(!p.getProperty('ADMIN_TOKEN')||q.adminToken!==p.getProperty('ADMIN_TOKEN'))throw Error('Administrator authentication required');}
  else identity=controlIdentity_(q.sessionToken,p,q.action==='control_exit_v1');
  var lock=LockService.getScriptLock();if(!lock.tryLock(3000))throw Error('Control plane busy');
  try{
   if(identity&&q.action!=='control_exit_v1'){if(controlIsBanned_(p,identity))throw Error('Device banned');if(controlRevoked_(p,identity))throw Error('Server session revoked');}
   var now=Date.now(),all=p.getProperties(),rawPresence=[],commands=[],publicReceipts=[],rawLedger=[],id=identity?controlHash_(identity.sessionId):'';
   Object.keys(all).forEach(function(k){
    if(k.indexOf('UPSCMON_PRESENCE_1_')===0){
     var v;try{v=JSON.parse(all[k]);}catch(ignore){return;}if(!v)return;
     if(now-Number(v.presenceAt||0)>86400000)p.deleteProperty(k);
     else if(now-Number(v.presenceAt||0)<UPSCMON_ONLINE_LEASE_MS&&!controlRevoked_(p,v,all)&&!controlIsBanned_(p,v,all))rawPresence.push(v);
    }
    else if(k.indexOf('UPSCMON_LEDGER_1_')===0&&admin){
     var row;try{row=JSON.parse(all[k]);}catch(ignore){return;}if(!row)return;row._storageKey=k;
     rawLedger.push(row);
    }
    else if(k.indexOf('UPSCMON_CONTROL_ACK_1_')===0){var a=JSON.parse(all[k]);if(a.at<now-2*86400000)p.deleteProperty(k);else if(admin)publicReceipts.push(a);}
    else if(k.indexOf('UPSCMON_PRIVATE_COMMAND_1_')===0){var c=JSON.parse(all[k]);if(c.expiresAt<now-86400000)p.deleteProperty(k);else if(c.expiresAt>now)commands.push(c);}
   });
   if(q.action==='control_exit_v1'){
    var ended=controlLedgerUpdate_(p,identity,q,now);if(ended.issuedAt===identity.issuedAt&&!ended.signedIn){p.deleteProperty('UPSCMON_PRESENCE_1_'+id);p.setProperty('UPSCMON_CONTROL_REVOKED_1_'+id,String(Math.max(identity.issuedAt,Number(p.getProperty('UPSCMON_CONTROL_REVOKED_1_'+id))||0)));}
    return contentReply_({ok:true,schema:1,scope:'upscmon'});
   }
   if(q.action==='control_checkin_v1'){
    var ledgerRow=controlLedgerUpdate_(p,identity,q,now);
    var isFg=q.foreground!==false&&q.lifecycle!=='close'&&q.lifecycle!=='offline'&&q.lifecycle!=='background'&&q.lifecycle!=='logout';
    var record={id:identity.sessionId,email:controlNormEmail_(identity.email),name:(ledgerRow&&ledgerRow.name)||controlCleanMeta_(q.name,120),deviceId:controlNormDevice_(identity.deviceId),deviceInfo:(ledgerRow&&ledgerRow.deviceInfo)||controlCleanMeta_(q.deviceInfo,180),location:(ledgerRow&&ledgerRow.location)||controlCleanMeta_(q.location,160),role:'aspirant',installedContext:q.installedContext===true,workspace:ledgerRow.workspace===true,presenceAt:now,issuedAt:identity.issuedAt};
    var checkAt=Math.max(identity.issuedAt,Math.min(now+5000,Number(q.eventAt)||now));
    if(!ledgerRow||ledgerRow.issuedAt!==identity.issuedAt||ledgerRow.eventAt>checkAt)return contentReply_({ok:true,schema:1,scope:'upscmon',staleEvent:true,commands:[]});
    if(isFg&&ledgerRow.signedIn&&ledgerRow.foreground){
     var prevRaw=all['UPSCMON_PRESENCE_1_'+id],prevRec=prevRaw?JSON.parse(prevRaw):null;
     var pMetaChanged=!prevRec||prevRec.name!==record.name||prevRec.deviceInfo!==record.deviceInfo||prevRec.location!==record.location;
     if(pMetaChanged||(now-Number(prevRec.presenceAt||0)>=UPSCMON_PRESENCE_WRITE_THROTTLE_MS))controlPut_(p,'UPSCMON_PRESENCE_1_'+id,JSON.stringify(record));
    }else if(ledgerRow.eventAt<=checkAt){
     p.deleteProperty('UPSCMON_PRESENCE_1_'+id);
    }
    return contentReply_({ok:true,schema:1,scope:'upscmon',commands:commands.filter(function(c){return c.target===identity.sessionId&&!c.ack;})});
   }
   if(q.action==='control_admin_action_v2')return controlAdminAction_(p,q,now,rawLedger);
   var ledger=controlMergePresence_(p,controlDedupeLedger_(p,rawLedger,now,all),rawPresence,now,all);
   var sessions=ledger.filter(function(r){return r.status==='online';}).map(function(r){return {id:r.id,email:r.email,name:r.name||'',deviceId:r.deviceId,deviceInfo:r.deviceInfo||'',location:r.location||'',role:'aspirant',installedContext:r.installedContext===true,workspace:r.workspace===true,presenceAt:r.seenAt,issuedAt:r.issuedAt};}).sort(function(a,b){return b.presenceAt-a.presenceAt;});
   var verifiedKeys=Object.create(null);
   ledger.forEach(function(r){verifiedKeys[controlDedupeKey_(r)]=true;});
   if(q.action==='control_status_v1'&&!p.getProperty('UPSCMON_CONTROL_SESSION_SECRET'))throw Error('Presence signing secret not configured; run setupUpscmonControlSessions');
   if(q.action==='control_status_v1')return contentReply_({ok:true,schema:1,scope:'upscmon',sessions:sessions,ledger:controlVisibleLedger_(ledger),clearedLedger:ledger.filter(function(r){return r.status==='logged_out'&&r.clearedAt;}).map(function(r){return {id:r.id,email:r.email,deviceId:r.deviceId,issuedAt:r.issuedAt,expiresAt:r.expiresAt,eventAt:r.eventAt,clearedAt:r.clearedAt,signedIn:false,status:'logged_out'};}),bans:controlReadBans_(p,all),knownLegacySessions:controlKnownLegacySessions_(p,verifiedKeys,all),legacyFeed:typeof UPSCMON_LEGACY_FEED_SUPPORTED!=="undefined"?UPSCMON_LEGACY_FEED_SUPPORTED:undefined,telemetry:controlLedgerSummary_(ledger,now,sessions),publicReceipts:publicReceipts,commands:commands.map(function(c){return {id:c.id,kind:c.kind,target:c.target,expiresAt:c.expiresAt,ack:c.ack||null};})});
   if(q.action==='control_target_v1'){
    if(!['refresh','sync_content','check_update'].includes(q.kind)||typeof q.id!=='string'||!/^cmd-[A-Za-z0-9_-]{1,80}$/.test(q.id)||!sessions.some(function(s){return s.id===q.target;}))throw Error('Invalid or offline target');
    var ck='UPSCMON_PRIVATE_COMMAND_1_'+q.id,old=p.getProperty(ck);
    if(old){var o=JSON.parse(old);if(o.kind!==q.kind||o.target!==q.target)throw Error('Command ID conflict');}
    else {if(commands.length>=100)throw Error('Private command capacity reached');controlPut_(p,ck,JSON.stringify({id:q.id,kind:q.kind,target:q.target,ts:now,expiresAt:now+86400000}));}
    return contentReply_({ok:true,schema:1,scope:'upscmon'});
   }
   var key='UPSCMON_PRIVATE_COMMAND_1_'+String(q.id||''),raw=p.getProperty(key);
   if(!['sync_requested','check_requested','refresh_requested','failed'].includes(q.state))throw Error('Invalid command receipt');
   if(raw){var item=JSON.parse(raw);if(item.target!==identity.sessionId)throw Error('Wrong command recipient');if(!item.ack){item.ack={state:q.state,at:now};controlPut_(p,key,JSON.stringify(item));}}
   else {var pub=p.getProperty('UPSCMON_PUBLIC_CONTENT_1_command_'+String(q.id||''));if(!pub||JSON.parse(pub).value?.target!=='all')throw Error('Unknown command');
    var ackKey='UPSCMON_CONTROL_ACK_1_'+controlHash_(String(q.id)+'::'+identity.sessionId);if(!p.getProperty(ackKey))controlPut_(p,ackKey,JSON.stringify({id:q.id,sessionId:identity.sessionId,state:q.state,at:now}));}
   return contentReply_({ok:true,schema:1,scope:'upscmon'});
  }finally{lock.releaseLock();}
 }catch(e){return contentReply_({ok:false,error:String(e.message||e).slice(0,160)});}
}

