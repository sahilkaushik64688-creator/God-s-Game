import {
  INVITE_CODE,auth,db,createUserWithEmailAndPassword,signInWithEmailAndPassword,signOut,onAuthStateChanged,
  doc,setDoc,getDoc,updateDoc,addDoc,deleteDoc,collection,query,where,orderBy,limit,onSnapshot,arrayUnion,arrayRemove,serverTimestamp,
  $,getTodayKey,getWeekKey,getLevelInfo,getRankTier,compressImage,showCelebration,showToast,getTodayFuel
} from "./helpers.js";
import { FULL_DAYS,computeTrueStreak } from "./me.js";
import { renderHUD,renderFeed,renderTrainBuilder,renderFuel,renderRanks,renderRtFormRows,renderRoutines,renderMe,renderPlayerModal,renderTitleInfoModal,renderStoryModal } from "./views.js";
import { attachExtras } from "./extras.js";

const st={authMode:"login",trainMode:"gym",rankMode:"weekly",planScope:"global",meFilter:"all",meExFilter:"",graphRange:"30d",meGraphMode:"overall",meDay:-1,planName:"",editRoutineId:"",calOffset:0,viewPlayerUid:"",playerCalOffset:0,currentUser:null,myProfile:null,allUsers:[],feedPosts:[],myWorkouts:[],routines:[],exerciseRows:[{name:"",unit:"kg",isBw:false,setsList:[{reps:12,weight:20}],dropSets:[]}],rtExRows:[],openComments:new Set(),unsubs:[]};
const isBwN=(n)=>/back extension|pull-?up|push-?up|crunch|leg raise|bench dip/i.test(n||"");
const isTimeN=(n)=>/plank|wall sit|dead hang|hollow|hold/i.test(n||"");
const guessU=(n,g)=>isTimeN(n)?"sec":isBwN(n)?(g?"bw":"reps"):(g?"kg":"reps");
const getCounts=(p,ws)=>{const c={...(p?.workoutDays||{})};(ws||[]).filter(w=>w.type!=="story"&&w.type!=="photo").forEach(w=>{if(w.createdAt?.toDate){const k=getTodayKey(w.createdAt.toDate());c[k]=Math.max(c[k]||0,1);}});if(p?.lastWorkoutDate&&!c[p.lastWorkoutDate])c[p.lastWorkoutDate]=1;return c;};

function syncStreak(){
  const p=st.myProfile;if(!p||!st.myWorkouts.length||!st.currentUser)return;
  const ts=computeTrueStreak(getCounts(p,st.myWorkouts),p.restDays||{},getTodayKey());
  if(ts!==(p.streak||0)||ts>(p.bestStreak||0))updateDoc(doc(db,"users",st.currentUser.uid),{streak:ts,bestStreak:Math.max(p.bestStreak||0,ts)});
}

onAuthStateChanged(auth,async(user)=>{
  st.unsubs.forEach(u=>u());st.unsubs=[];$("splashScreen")?.classList.add("hidden");
  if(!user){st.currentUser=null;st.myProfile=null;$("authScreen").classList.remove("hidden");$("mainApp").classList.add("hidden");return;}
  st.currentUser=user;
  const snap=await getDoc(doc(db,"users",user.uid));
  if(!snap.exists()){$("authErr").textContent="Account missing squad profile.";$("authScreen").classList.remove("hidden");await signOut(auth);return;}
  $("authScreen").classList.add("hidden");$("mainApp").classList.remove("hidden");
  st.unsubs.push(onSnapshot(collection(db,"users"),(s)=>{st.allUsers=s.docs.map(d=>({uid:d.id,...d.data()}));st.myProfile=st.allUsers.find(u=>u.uid===st.currentUser.uid)||null;renderHUD(st);renderFuel(st);renderRanks(st);renderFeed(st);renderMe(st);}));
  st.unsubs.push(onSnapshot(query(collection(db,"workouts"),orderBy("createdAt","desc"),limit(60)),(s)=>{st.feedPosts=s.docs.map(d=>({id:d.id,...d.data()}));renderFeed(st);}));
  st.unsubs.push(onSnapshot(query(collection(db,"workouts"),where("uid","==",user.uid),limit(500)),(s)=>{st.myWorkouts=s.docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>(b.createdAt?.seconds||0)-(a.createdAt?.seconds||0));syncStreak();renderMe(st);}));
  st.unsubs.push(onSnapshot(query(collection(db,"routines"),orderBy("createdAt","desc"),limit(100)),(s)=>{st.routines=s.docs.map(d=>({id:d.id,...d.data()}));renderRoutines(st);}));
});

async function applyWorkoutRewards(baseXp,extra={},newPrs=[]){
  const today=getTodayKey(),wk=getWeekKey(),p=st.myProfile;
  const counts=getCounts(p,st.myWorkouts);counts[today]=(counts[today]||0)+1;
  const streak=computeTrueStreak(counts,p.restDays||{},today);
  const earned=Math.round(baseXp*(1+Math.min(streak*0.05,0.5)));
  const oldLv=getLevelInfo(p.xp||0).level,newXp=(p.xp||0)+earned,newLv=getLevelInfo(newXp).level,tier=getRankTier(newLv);
  const workoutDays={...(p.workoutDays||{})};workoutDays[today]=(workoutDays[today]||0)+1;
  await updateDoc(doc(db,"users",st.currentUser.uid),{xp:newXp,weeklyXp:(p.weekKey===wk?(p.weeklyXp||0):0)+earned,weekKey:wk,streak,bestStreak:Math.max(p.bestStreak||0,streak),lastWorkoutDate:today,workoutDays,...extra});
  if(newLv>oldLv&&newPrs.length)showCelebration("🎉🏆","LEVEL UP + NEW PR!",`Level <b>${newLv} (${tier.icon} ${tier.name})</b> + PR: <b>${newPrs.join(", ")}</b>!<br>+${earned} XP`);
  else if(newLv>oldLv)showCelebration("⚡🎉",`LEVEL ${newLv} UNLOCKED!`,`Rank Tier: <b>${tier.icon} ${tier.name}</b><br>+${earned} XP Earned!`);
  else if(newPrs.length)showCelebration("🏆🔥","NEW PERSONAL RECORD!",`<b>${newPrs.join(", ")}</b><br>+${earned} XP Earned!`);
  else showToast(`⚡ +${earned} XP! (🔥 ${streak}d streak)`);
  return earned;
}

window.app={
  switchAuth(m){st.authMode=m;$("authTabLogin").classList.toggle("active",m==="login");$("authTabSignup").classList.toggle("active",m==="signup");$("signupFields").classList.toggle("hidden",m==="login");$("authBtn").textContent=m==="login"?"Enter Arena":"Create Warrior";$("authErr").textContent="";},
  async submitAuth(){
    const email=$("authEmail").value.trim(),pass=$("authPass").value;$("authErr").textContent="";
    try{
      if(st.authMode==="login")await signInWithEmailAndPassword(auth,email,pass);
      else{
        const name=$("authName").value.trim(),code=$("authCode").value.trim();
        if(!name)throw new Error("Enter your Warrior Name.");
        if(code!==INVITE_CODE)throw new Error("Wrong Squad Invite Code!");
        const cred=await createUserWithEmailAndPassword(auth,email,pass);
        await setDoc(doc(db,"users",cred.user.uid),{name,email,inviteCode:code,xp:0,weeklyXp:0,weekKey:getWeekKey(),streak:0,bestStreak:0,lastWorkoutDate:"",gymCount:0,homeCount:0,cardioCount:0,totalVolumeKg:0,totalCardioKm:0,prsHit:0,waterGoalsHit:0,cheersGiven:0,waterGoal:3000,calGoal:2200,prs:{},prDetails:{},dp:"",restDays:{},workoutDays:{}});
      }
    }catch(e){$("authErr").textContent=e.code==="auth/invalid-credential"?"Wrong email or password.":e.code==="auth/email-already-in-use"?"Email already exists! Tap Login.":e.message;}
  },
  async logout(){if(!confirm("Log out of God's Game?"))return;$("settingsModal").classList.add("hidden");$("mainApp").classList.add("hidden");$("authScreen").classList.remove("hidden");await signOut(auth);},
  openSettings(){$("settingsModal").classList.remove("hidden");},
  closeSettings(){$("settingsModal").classList.add("hidden");},
  async copyInvite(){try{await navigator.clipboard.writeText(INVITE_CODE);showToast(`🔑 Copied: ${INVITE_CODE}`);}catch{showToast(`🔑 Code: ${INVITE_CODE}`);}},
  switchTab(tab){["Feed","Train","Fuel","Ranks","Routines","Me","Lib"].forEach(t=>{$("tab"+t)?.classList.toggle("hidden",t!==tab);$("nav"+t)?.classList.toggle("active",t===tab);});if(tab==="Lib")window.app.ensureLib?.();if(tab==="Train")renderTrainBuilder(st);},
  setTrainMode(m){st.trainMode=m;$("modeGym").classList.toggle("active",m==="gym");$("modeHome").classList.toggle("active",m==="home");$("modeCardio").classList.toggle("active",m==="cardio");$("strengthBox").classList.toggle("hidden",m==="cardio");$("cardioBox").classList.toggle("hidden",m!=="cardio");if(m!=="cardio")renderTrainBuilder(st);},
  addExerciseRow(name=""){const g=st.trainMode==="gym",u=guessU(name,g);st.exerciseRows.push({name,unit:u,isBw:u==="bw",setsList:[{reps:u==="sec"?45:12,weight:u==="kg"?20:0}],dropSets:[]});renderTrainBuilder(st);},
  quickAddEx(name){app.addExerciseRow(name);},
  updateExName(i,v){st.exerciseRows[i].name=v;},
  setExUnit(i,u){const ex=st.exerciseRows[i];ex.unit=u;ex.isBw=u==="bw";if(u!=="kg"){(ex.setsList||[]).forEach(s=>s.weight=0);ex.dropSets=[];}if(u==="sec")(ex.setsList||[]).forEach(s=>{if(Number(s.reps)<15)s.reps=45;});if(u==="min")(ex.setsList||[]).forEach(s=>{if(Number(s.reps)>15)s.reps=1;});renderTrainBuilder(st);},
  setExBw(i,bw){app.setExUnit(i,bw?"bw":"kg");},
  removeExerciseRow(i){st.exerciseRows.splice(i,1);renderTrainBuilder(st);},
  addSet(i){const ex=st.exerciseRows[i],sl=ex.setsList,last=sl[sl.length-1]||{reps:10,weight:0};sl.push({reps:last.reps,weight:ex.unit==="kg"?last.weight:0});renderTrainBuilder(st);},
  removeSet(i,si){st.exerciseRows[i].setsList.splice(si,1);renderTrainBuilder(st);},
  updateSet(i,si,k,v){st.exerciseRows[i].setsList[si][k]=v;},
  addDropSet(i){const ex=st.exerciseRows[i];if(!Array.isArray(ex.dropSets))ex.dropSets=[];const w=Number(ex.setsList?.[ex.setsList.length-1]?.weight)||20;ex.dropSets.push({steps:[{reps:8,weight:w},{reps:10,weight:Math.max(0,w-5)}]});renderTrainBuilder(st);},
  removeDropSet(i,di){st.exerciseRows[i].dropSets.splice(di,1);renderTrainBuilder(st);},
  addDropStep(i,di){const ss=st.exerciseRows[i].dropSets[di].steps,last=ss[ss.length-1]||{reps:10,weight:10};ss.push({reps:(Number(last.reps)||10)+2,weight:Math.max(0,(Number(last.weight)||0)-5)});renderTrainBuilder(st);},
  removeDropStep(i,di,si){st.exerciseRows[i].dropSets[di].steps.splice(si,1);renderTrainBuilder(st);},
  updateDropStep(i,di,si,k,v){st.exerciseRows[i].dropSets[di].steps[si][k]=v;},
  async logWorkout(){
    const isGym=st.trainMode==="gym",dayIdx=new Date().getDay(),dayName=FULL_DAYS[dayIdx];
    const valid=st.exerciseRows.map(e=>{
      const u=e.unit||(e.isBw?"bw":(isGym?"kg":"reps")),bw=u==="bw",allowKg=isGym&&u==="kg";
      const setsList=(e.setsList||[]).map(s=>({reps:Number(s.reps)||0,weight:allowKg?(Number(s.weight)||0):0,isBw:bw,unit:u})).filter(s=>s.reps>0);
      const dropSets=(allowKg&&Array.isArray(e.dropSets))?e.dropSets.map(ds=>({steps:(ds.steps||[]).map(s=>({reps:Number(s.reps)||0,weight:Number(s.weight)||0})).filter(s=>s.reps>0)})).filter(ds=>ds.steps.length>0):[];
      return{name:(e.name||"").trim(),unit:u,isBw:bw,setsList,dropSets};
    }).filter(e=>e.name&&(e.setsList.length>0||e.dropSets.length>0));
    if(!valid.length)return showToast("⚠️ Add at least 1 exercise!");
    let xpSets=0,xpVol=0,totVol=0;const newPrs=[],prs={...(st.myProfile.prs||{})},prDetails={...(st.myProfile.prDetails||{})};
    valid.forEach(e=>{
      let best={reps:0,weight:0};
      e.setsList.forEach(s=>{xpSets+=1;xpVol+=s.reps*s.weight;totVol+=s.reps*s.weight;if(s.weight>best.weight||(s.weight===best.weight&&s.reps>best.reps))best=s;});
      e.dropSets.forEach(ds=>ds.steps.forEach(s=>{totVol+=s.reps*s.weight;if(s.weight>best.weight||(s.weight===best.weight&&s.reps>best.reps))best=s;}));
      e.sets=e.setsList.length;e.reps=best.reps;e.weight=best.weight;
      if(isGym&&e.unit==="kg"&&best.weight>0){
        const k=e.name.toLowerCase();
        if(!prs[k]||best.weight>prs[k]){if(prs[k])newPrs.push(`${e.name} ${best.weight}kg`);prs[k]=best.weight;}
        const prev=prDetails[k];
        if(!prev||best.weight>prev.weight||(best.weight===prev.weight&&best.reps>prev.reps))prDetails[k]={name:e.name,weight:best.weight,reps:best.reps};
      }
    });
    const extra={prs,prDetails,prsHit:(st.myProfile.prsHit||0)+newPrs.length,totalVolumeKg:(st.myProfile.totalVolumeKg||0)+Math.round(totVol)};
    extra[isGym?"gymCount":"homeCount"]=(st.myProfile[isGym?"gymCount":"homeCount"]||0)+1;
    const xp=await applyWorkoutRewards(40+xpSets*10+Math.min(60,Math.floor(xpVol/150))+newPrs.length*35,extra,newPrs);
    await addDoc(collection(db,"workouts"),{uid:st.currentUser.uid,userName:st.myProfile.name,type:st.trainMode,planName:st.planName||"",dayIdx,dayName,exercises:valid,prs:newPrs,note:$("workoutNote").value.trim(),xpEarned:xp,cheers:[],comments:[],createdAt:serverTimestamp()});
    st.planName="";st.exerciseRows=[{name:"",unit:isGym?"kg":"reps",isBw:false,setsList:[{reps:12,weight:isGym?20:0}],dropSets:[]}];$("workoutNote").value="";renderTrainBuilder(st);app.switchTab("Feed");
  },
  async logCardio(){
    const activity=$("cardioType").value,dist=Number($("cardioDist").value)||0,mins=Number($("cardioMins").value)||0,dayIdx=new Date().getDay(),dayName=FULL_DAYS[dayIdx];
    if(dist<=0&&mins<=0)return showToast("⚠️ Enter distance or time!");
    const xp=await applyWorkoutRewards(Math.round(35+dist*25+mins*1.5),{cardioCount:(st.myProfile.cardioCount||0)+1,totalCardioKm:Number(((st.myProfile.totalCardioKm||0)+dist).toFixed(2))});
    await addDoc(collection(db,"workouts"),{uid:st.currentUser.uid,userName:st.myProfile.name,type:"cardio",dayIdx,dayName,activity,distance:dist,duration:mins,note:$("cardioNote").value.trim(),xpEarned:xp,cheers:[],comments:[],createdAt:serverTimestamp()});
    $("cardioDist").value="";$("cardioMins").value="";$("cardioNote").value="";app.switchTab("Feed");
  },
  async deleteWorkout(id){
    const w=st.myWorkouts.find(x=>x.id===id)||st.feedPosts.find(x=>x.id===id);
    if(!w||w.uid!==st.currentUser.uid||!confirm("Delete this workout?"))return;
    await deleteDoc(doc(db,"workouts",id));
    const p=st.myProfile,wk=getWeekKey(),up={};
    if(w.xpEarned>0){up.xp=Math.max(0,(p.xp||0)-w.xpEarned);if(p.weekKey===wk)up.weeklyXp=Math.max(0,(p.weeklyXp||0)-w.xpEarned);if(w.type==="gym")up.gymCount=Math.max(0,(p.gymCount||0)-1);else if(w.type==="home")up.homeCount=Math.max(0,(p.homeCount||0)-1);else if(w.type==="cardio")up.cardioCount=Math.max(0,(p.cardioCount||0)-1);}
    if(w.createdAt?.toDate&&p.workoutDays){const dk=getTodayKey(w.createdAt.toDate()),wd={...p.workoutDays};if(wd[dk]){if(wd[dk]<=1)delete wd[dk];else wd[dk]-=1;up.workoutDays=wd;}}
    if(Object.keys(up).length)await updateDoc(doc(db,"users",st.currentUser.uid),up);
    showToast("🗑️ Deleted");
  },
  async editName(){const n=(prompt("Enter new Warrior Name:",st.myProfile?.name||"")||"").trim().slice(0,20);if(!n)return;await updateDoc(doc(db,"users",st.currentUser.uid),{name:n});showToast("✅ Name updated!");},
  pickDp(){$("dpInput").click();},
  async onDpPicked(inp){if(!inp.files?.[0])return;showToast("⏳ Updating DP...");const dp=await compressImage(inp.files[0],180,0.72);await updateDoc(doc(db,"users",st.currentUser.uid),{dp});inp.value="";showToast("✅ DP Updated!");},
  pickStory(){$("storyInput").click();},
  async onStoryPicked(inp){if(!inp.files?.[0])return;const photo=await compressImage(inp.files[0],720,0.6),note=prompt("Story caption (optional):")||"";await addDoc(collection(db,"workouts"),{uid:st.currentUser.uid,userName:st.myProfile.name,type:"story",photo,note:note.trim(),expiresAt:Date.now()+86400000,xpEarned:0,cheers:[],comments:[],createdAt:serverTimestamp()});inp.value="";showToast("⚡ Story live 24h!");},
  openStory(uid){renderStoryModal(st,uid);},
  closeStory(){$("storyModal").classList.add("hidden");},
  async deleteStory(id){await deleteDoc(doc(db,"workouts",id));$("storyModal").classList.add("hidden");showToast("🗑️ Story deleted");},
  moveCalMonth(d){st.calOffset=(st.calOffset||0)+d;renderMe(st);},
  movePlayerCal(d){st.playerCalOffset=(st.playerCalOffset||0)+d;renderPlayerModal(st,st.viewPlayerUid);},
  async toggleRestDay(k){const worked=st.myWorkouts.some(w=>w.type!=="story"&&w.type!=="photo"&&w.createdAt?.toDate&&getTodayKey(w.createdAt.toDate())===k)||st.myProfile?.lastWorkoutDate===k;if(worked)return showToast("🟢 You worked out on "+k+"!");if(k<getTodayKey())return showToast("🔒 Past days are locked!");const rest={...(st.myProfile?.restDays||{})},added=!rest[k];if(added)rest[k]=true;else delete rest[k];const ts=computeTrueStreak(getCounts(st.myProfile,st.myWorkouts),rest,getTodayKey());await updateDoc(doc(db,"users",st.currentUser.uid),{restDays:rest,streak:ts});showToast(added?`🟡 ${k} Rest Day (Streak protected!)`:`Removed Rest Day`);},
  async addWater(ml){const today=getTodayKey(),wk=getWeekKey(),fuel=getTodayFuel(st),next=Math.max(0,fuel.water+ml),goal=st.myProfile.waterGoal||3000,up={fuelDate:today,waterToday:next,caloriesToday:fuel.calories,waterBonusClaimed:fuel.waterBonusClaimed};if(next>=goal&&!fuel.waterBonusClaimed){up.waterBonusClaimed=true;up.waterGoalsHit=(st.myProfile.waterGoalsHit||0)+1;up.xp=(st.myProfile.xp||0)+25;up.weeklyXp=(st.myProfile.weekKey===wk?(st.myProfile.weeklyXp||0):0)+25;up.weekKey=wk;showToast("💧 Hydration Goal Hit! +25 XP!");}await updateDoc(doc(db,"users",st.currentUser.uid),up);},
  async addCalories(){const v=Number($("calInput").value)||0;if(v>0){$("calInput").value="";await app.quickCal(v);}},
  async quickCal(v){const fuel=getTodayFuel(st);await updateDoc(doc(db,"users",st.currentUser.uid),{fuelDate:getTodayKey(),waterToday:fuel.water,caloriesToday:fuel.calories+v,waterBonusClaimed:fuel.waterBonusClaimed});showToast(`🔥 +${v} kcal`);},
  async saveFuelGoals(){await updateDoc(doc(db,"users",st.currentUser.uid),{waterGoal:Number($("goalWater").value)||3000,calGoal:Number($("goalCal").value)||2200});showToast("✅ Targets saved!");},
  async toggleCheer(id){const p=st.feedPosts.find(x=>x.id===id);if(!p)return;const has=(p.cheers||[]).includes(st.currentUser.uid);await updateDoc(doc(db,"workouts",id),{cheers:has?arrayRemove(st.currentUser.uid):arrayUnion(st.currentUser.uid)});if(!has)await updateDoc(doc(db,"users",st.currentUser.uid),{cheersGiven:(st.myProfile.cheersGiven||0)+1});},
  toggleComments(id){st.openComments.has(id)?st.openComments.delete(id):st.openComments.add(id);renderFeed(st);},
  async addComment(id){const inp=$("cmt_"+id),txt=inp.value.trim();if(!txt)return;inp.value="";await updateDoc(doc(db,"workouts",id),{comments:arrayUnion({uid:st.currentUser.uid,name:st.myProfile.name,text:txt,at:Date.now()})});},
  setRankMode(m){st.rankMode=m;$("rankWeekly").classList.toggle("active",m==="weekly");$("rankAll").classList.toggle("active",m==="alltime");renderRanks(st);},
  setPlanScope(s){st.planScope=s;$("planGlobal").classList.toggle("active",s==="global");$("planPersonal").classList.toggle("active",s==="personal");renderRoutines(st);},
  closeRoutineForm(){st.editRoutineId="";$("rtName").value="";if($("rtDay"))$("rtDay").value="";st.rtExRows=[];if($("rtFormTitle"))$("rtFormTitle").textContent="📋 New Workout Plan";$("routineForm").classList.add("hidden");},
  toggleRoutineForm(){if(!$("routineForm").classList.contains("hidden"))return app.closeRoutineForm();st.editRoutineId="";if($("rtFormTitle"))$("rtFormTitle").textContent="📋 New Workout Plan";$("rtName").value="";$("rtScope").value=st.planScope;if($("rtDay"))$("rtDay").value="";st.rtExRows=[{name:"",sets:3,reps:"10"}];renderRtFormRows(st);$("routineForm").classList.remove("hidden");},
  editRoutine(id){const r=st.routines.find(x=>x.id===id);if(!r||r.uid!==st.currentUser?.uid)return;st.editRoutineId=id;if($("rtFormTitle"))$("rtFormTitle").textContent="✏️ Edit Workout Plan";$("rtName").value=r.name||"";$("rtType").value=r.type||"gym";$("rtScope").value=r.scope||"global";if($("rtDay"))$("rtDay").value=r.dayName||"";st.rtExRows=(r.exercises||[]).map(e=>({name:e.name||"",sets:e.sets||3,reps:String(e.reps??"10")}));if(!st.rtExRows.length)st.rtExRows=[{name:"",sets:3,reps:"10"}];renderRtFormRows(st);$("routineForm").classList.remove("hidden");$("routineForm").scrollIntoView({behavior:"smooth",block:"start"});},
  addRoutineExRow(){st.rtExRows.push({name:"",sets:3,reps:"10"});renderRtFormRows(st);},
  updateRtEx(i,k,v){st.rtExRows[i][k]=v;},
  removeRtEx(i){st.rtExRows.splice(i,1);renderRtFormRows(st);},
  async saveRoutine(){const name=$("rtName").value.trim(),type=$("rtType").value,scope=$("rtScope").value,dayName=$("rtDay")?.value||"";const valid=st.rtExRows.filter(e=>e.name.trim()).map(e=>({name:e.name.trim(),sets:Number(e.sets)||3,reps:String(e.reps??"10").trim()||"10"}));if(!name||!valid.length)return showToast("⚠️ Add plan name & exercise!");const oldId=st.editRoutineId;await addDoc(collection(db,"routines"),{uid:st.currentUser.uid,creatorName:st.myProfile.name,name,type,scope,dayName,exercises:valid,createdAt:serverTimestamp()});if(oldId)await deleteDoc(doc(db,"routines",oldId));app.closeRoutineForm();app.setPlanScope(scope);showToast(oldId?"✅ Plan updated!":scope==="personal"?"🔒 Saved to Personal!":"🌍 Shared to Global!");},
  async sharePlanGlobal(id){const r=st.routines.find(x=>x.id===id);if(!r)return;await addDoc(collection(db,"routines"),{uid:st.currentUser.uid,creatorName:st.myProfile.name,name:r.name,type:r.type,scope:"global",dayName:r.dayName||"",exercises:r.exercises||[],createdAt:serverTimestamp()});app.setPlanScope("global");showToast("🌍 Sent to Global!");},
  async copyPlanPersonal(id){const r=st.routines.find(x=>x.id===id);if(!r)return;await addDoc(collection(db,"routines"),{uid:st.currentUser.uid,creatorName:st.myProfile.name,name:r.name,type:r.type,scope:"personal",dayName:r.dayName||"",exercises:r.exercises||[],createdAt:serverTimestamp()});app.setPlanScope("personal");showToast("📥 Copied to Personal!");},
  startRoutine(id){const r=st.routines.find(x=>x.id===id);if(!r)return;const g=(r.type||"gym")==="gym";st.exerciseRows=r.exercises.map(e=>{const u=guessU(e.name,g),raw=String(e.reps??"10").trim(),num=parseFloat(raw)||10;return{name:e.name,unit:u,isBw:u==="bw",target:raw,setsList:Array.from({length:Math.max(1,e.sets||3)},()=>({reps:num,weight:0})),dropSets:[]};});app.setTrainMode(r.type||"gym");st.planName=r.name||"";renderTrainBuilder(st);app.switchTab("Train");showToast(`⚡ Loaded "${r.name}"!`);},
  async deleteRoutine(id){await deleteDoc(doc(db,"routines",id));showToast("🗑️ Removed");},
  setMeFilter(f){st.meFilter=f;["all","gym","home","cardio"].forEach(k=>$("meF_"+k)?.classList.toggle("active",k===f));renderMe(st);},
  setMeDay(d){st.meDay=d;renderMe(st);},
  setMeExercise(k){st.meExFilter=k;renderMe(st);},
  setGraphRange(r){st.graphRange=r;renderMe(st);},
  setMeGraphMode(m){st.meGraphMode=m;renderMe(st);},
  openPlayer(uid){st.viewPlayerUid=uid;st.playerCalOffset=0;renderPlayerModal(st,uid);},
  closePlayer(){$("playerModal").classList.add("hidden");},
  openTitleInfo(uid){renderTitleInfoModal(st,uid);},
  closeTitleInfo(){$("titleInfoModal")?.classList.add("hidden");},
  closeCeleb(){$("celebModal").classList.add("hidden");}
};
attachExtras(window.app, st);
renderTrainBuilder(st);
