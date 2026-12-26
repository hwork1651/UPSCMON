function upscmonCanonicalDoPost_(e,existingHandler){
 var q;try{q=JSON.parse(e.postData.contents);}catch(err){return existingHandler(e);}
 var shared=handleUpscmonContent_(q);if(shared)return shared;
 var reply=existingHandler(e);
 if(q.action!=='otp_verify'||q.role!=='Aspirant')return reply;
 try{
  var verified=JSON.parse(reply.getContent());
  if(verified.otpServer!==true||verified.valid!==true)return reply;
  var email=String(q.email||'').trim().toLowerCase(),device=String(q.deviceId||'');
  if(verified.email&&String(verified.email).trim().toLowerCase()!==email)return reply;
  if(verified.role&&String(verified.role).toLowerCase()!=='aspirant')return reply;
  if(verified.deviceId&&verified.deviceId!==device)return reply;
  var p=PropertiesService.getScriptProperties(),lock=LockService.getScriptLock();
  if(!lock.tryLock(3000))throw Error('Presence registration busy');
  try{
   if(typeof controlIsBanned_==='function'&&controlIsBanned_(p,{email:email,deviceId:device})){
    return contentReply_({ok:false,otpServer:true,valid:false,banned:true,error:'Access denied: this device or email has been banned by the Developer.'});
   }
   var token=verified.controlSessionToken||issueUpscmonControlSession_(email,'Aspirant',device);
   var identity=controlIdentity_(token,p,false);
   if(identity.email!==email||identity.deviceId!==device)throw Error('Presence identity mismatch');
   verified.controlSessionToken=token;
   var loginNow=Date.now();
   var loginRow=controlLedgerUpdate_(p,identity,{workspace:false,foreground:true,lifecycle:'login',installedContext:q.installedContext===true,eventAt:identity.issuedAt,name:q.name||'',deviceInfo:q.deviceInfo||'',location:q.location||''},loginNow);
   var loginPresence={id:identity.sessionId,email:identity.email,name:(loginRow&&loginRow.name)||controlCleanMeta_(q.name,120),deviceId:identity.deviceId,deviceInfo:(loginRow&&loginRow.deviceInfo)||controlCleanMeta_(q.deviceInfo,180),location:(loginRow&&loginRow.location)||controlCleanMeta_(q.location,160),role:'aspirant',installedContext:q.installedContext===true,workspace:false,presenceAt:loginNow,issuedAt:identity.issuedAt};
   controlPut_(p,'UPSCMON_PRESENCE_1_'+controlHash_(identity.sessionId),JSON.stringify(loginPresence));
  }finally{lock.releaseLock();}
  return contentReply_(verified);
 }catch(err){
  try{verified.presenceRegistration='pending';return contentReply_(verified);}catch(ignore){return reply;}
 }
}

