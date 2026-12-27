/* 登入與雲端紀錄（Firebase）。只有按下登入，或之前登入過，才會載入這個檔案。
   資料位置：users/<使用者>/rec/<種類~考卷>（作答、收藏、筆記等）、users/<使用者>/ov/<題號>（自己改過的分類）。
   誰能讀寫由 firestore.rules 決定。下面的設定可以公開，不是密碼。
   每份紀錄都帶 _t（伺服器時間），並在這台裝置留一份副本；開啟網站時只向雲端要上次之後有變動的，節省免費額度。 */
import{initializeApp}from'./lib/firebase-app.js';
import{getAuth,GoogleAuthProvider,signInWithPopup,signOut}from'./lib/firebase-auth.js';
import{initializeFirestore,collection,doc,setDoc,query,where,onSnapshot,serverTimestamp,Timestamp,FieldPath}from'./lib/firebase-firestore.js';

const app=initializeApp({
  apiKey:'AIzaSyBHEqbeGYLrVveR5cBgqpCLkwE3rBnbZUo',
  authDomain:'vet-exam-d80b2.firebaseapp.com',
  projectId:'vet-exam-d80b2',
  storageBucket:'vet-exam-d80b2.firebasestorage.app',
  messagingSenderId:'287326506489',
  appId:'1:287326506489:web:c2c353fdd327772e15c128'
});
const auth=getAuth(app),fs=initializeFirestore(app,{ignoreUndefinedProperties:true});auth.languageCode='zh-TW';

const me=u=>u&&{id:u.uid,name:u.displayName||'',mail:u.email||''};
export const current=async()=>{await auth.authStateReady();return me(auth.currentUser)};
export async function login(){const p=new GoogleAuthProvider();p.setCustomParameters({prompt:'select_account'});return me((await signInWithPopup(auth,p)).user)}
export const logout=()=>signOut(auth);

const at=(uid,col,id)=>doc(fs,'users',uid,col,id);
// 只換掉傳入的欄位，其他裝置剛存的題目不會被蓋掉
export const save=(uid,id,o)=>setDoc(at(uid,'rec',id),{...o,_t:serverTimestamp()},{mergeFields:[...Object.keys(o).map(k=>new FieldPath(k)),'_t']});
export const saveOv=(uid,i,v)=>setDoc(at(uid,'ov',i),{...v,_t:serverTimestamp()});

// cb(全部紀錄, 是否已和雲端核對)
export function watch(uid,col,cb,err){
  const key='vet:c:'+uid+':'+col;let c={at:0,d:{}},tm;try{c=JSON.parse(localStorage.getItem(key))||c}catch{}
  const all={...c.d};
  const store=()=>{clearTimeout(tm);tm=setTimeout(()=>{try{localStorage.setItem(key,JSON.stringify(c))}catch{localStorage.removeItem(key)}},500)};
  let last=null;
  return onSnapshot(query(collection(fs,'users',uid,col),where('_t','>',Timestamp.fromMillis(Math.max(0,c.at-10000)))),{includeMetadataChanges:true},s=>{
    const ch=s.docChanges({includeMetadataChanges:true});let dirty=false;
    for(const x of ch){
      if(x.type==='removed')continue;
      const{_t,...v}=x.doc.data({serverTimestamps:'estimate'});all[x.doc.id]=v;
      if(!x.doc.metadata.hasPendingWrites){c.d[x.doc.id]=v;c.at=Math.max(c.at,_t?.toMillis?.()||0);dirty=true}
    }
    if(dirty)store();
    const fresh=!s.metadata.fromCache;if(!ch.length&&fresh===last)return;last=fresh;cb(all,fresh);
  },err);
}
