import{k as Be,b1 as es,U as bo,b2 as Pa,K as ce,ai as Bu,T as Xu,N as os,D as Se,aA as kt,b3 as as,az as Gt,aL as is,O as lo,aH as lr,aN as ts,aF as Go,aI as xu,aJ as ns,aw as pr,b0 as Vu,R as Oe,Y as zu,an as rs,t as ko,b4 as ku,aa as Gu,x as Yu,ac as Ku,aD as Ju,a7 as Qu,af as Zu,ag as el,ae as ol,as as al,ar as il,w as _t,a0 as tl,av as nl,W as ss,a4 as At}from"./index-Ds_uZA0b.js";import{m as ds,M as rl,c as sl,a as dl}from"./plano-mesas-B7eiEEw3.js";import{m as li,c as ya,g as cl}from"./dinero-CvqajcQy.js";function ul(e){return e&&e.__esModule&&Object.prototype.hasOwnProperty.call(e,"default")?e.default:e}var Nt={exports:{}},mr;function ll(){return mr||(mr=1,(function(e,o){var a=void 0,i=function(t){return a||(a=new Promise(function(n,s){var d=typeof t<"u"?t:{},u=d.onAbort;d.onAbort=function(r){s(new Error(r)),u&&u(r)},d.postRun=d.postRun||[],d.postRun.push(function(){n(d)}),e=void 0;var p;p||=typeof d<"u"?d:{};var E=!!globalThis.window,m=!!globalThis.WorkerGlobalScope;p.onRuntimeInitialized=function(){function r(b,w){switch(typeof w){case"boolean":$u(b,w?1:0);break;case"number":ju(b,w);break;case"string":Hu(b,w,-1,-1);break;case"object":if(w===null)sr(b);else if(w.length!=null){var X=ni(w.length);x.set(w,X),Pu(b,X,w.length,-1),Sa(X)}else si(b,"Wrong API use : tried to return a value of an unknown type ("+w+").",-1);break;default:sr(b)}}function c(b,w){for(var X=[],Q=0;Q<b;Q+=1){var te=ge(w+4*Q,"i32"),Ne=yu(te);if(Ne===1||Ne===2)te=Fu(te);else if(Ne===3)te=Mu(te);else if(Ne===4){Ne=te,te=Uu(Ne),Ne=qu(Ne);for(var Qe=new Uint8Array(te),ke=0;ke<te;ke+=1)Qe[ke]=x[Ne+ke];te=Qe}else te=null;X.push(te)}return X}function l(b,w){this.Qa=b,this.db=w,this.Oa=1,this.yb=[]}function N(b,w){if(this.db=w,this.ob=ti(b),this.ob===null)throw Error("Unable to allocate memory for the SQL string");this.ub=this.ob,this.gb=this.Fb=null}function v(b){if(this.filename="dbfile_"+(4294967295*Math.random()>>>0),b!=null){var w=this.filename,X="/",Q=w;if(X&&(X=typeof X=="string"?X:at(X),Q=w?Ke(X+"/"+w):X),w=Dn(!0,!0),Q=su(Q,w),b){if(typeof b=="string"){X=Array(b.length);for(var te=0,Ne=b.length;te<Ne;++te)X[te]=b.charCodeAt(te);b=X}ei(Q,w|146),X=ca(Q,577),Gn(X,b,0,b.length,0),dt(X),ei(Q,w)}}this.handleError(ee(this.filename,R)),this.db=ge(R,"i32"),cr(this.db),this.pb={},this.Sa={}}var R=xo(4),I=p.cwrap,ee=I("sqlite3_open","number",["string","number"]),he=I("sqlite3_close_v2","number",["number"]),ne=I("sqlite3_exec","number",["number","string","number","number","number"]),Le=I("sqlite3_changes","number",["number"]),Me=I("sqlite3_prepare_v2","number",["number","string","number","number","number"]),ar=I("sqlite3_sql","string",["number"]),_u=I("sqlite3_normalized_sql","string",["number"]),ir=I("sqlite3_prepare_v2","number",["number","number","number","number","number"]),Nu=I("sqlite3_bind_text","number",["number","number","number","number","number"]),tr=I("sqlite3_bind_blob","number",["number","number","number","number","number"]),Tu=I("sqlite3_bind_double","number",["number","number","number"]),fu=I("sqlite3_bind_int","number",["number","number","number"]),vu=I("sqlite3_bind_parameter_index","number",["number","string"]),hu=I("sqlite3_step","number",["number"]),gu=I("sqlite3_errmsg","string",["number"]),bu=I("sqlite3_column_count","number",["number"]),Lu=I("sqlite3_data_count","number",["number"]),Ru=I("sqlite3_column_double","number",["number","number"]),nr=I("sqlite3_column_text","string",["number","number"]),Su=I("sqlite3_column_blob","number",["number","number"]),Ou=I("sqlite3_column_bytes","number",["number","number"]),Iu=I("sqlite3_column_type","number",["number","number"]),Au=I("sqlite3_column_name","string",["number","number"]),wu=I("sqlite3_reset","number",["number"]),Cu=I("sqlite3_clear_bindings","number",["number"]),Du=I("sqlite3_finalize","number",["number"]),rr=I("sqlite3_create_function_v2","number","number string number number number number number number number".split(" ")),yu=I("sqlite3_value_type","number",["number"]),Uu=I("sqlite3_value_bytes","number",["number"]),Mu=I("sqlite3_value_text","string",["number"]),qu=I("sqlite3_value_blob","number",["number"]),Fu=I("sqlite3_value_double","number",["number"]),ju=I("sqlite3_result_double","",["number","number"]),sr=I("sqlite3_result_null","",["number"]),Hu=I("sqlite3_result_text","",["number","string","number","number"]),Pu=I("sqlite3_result_blob","",["number","number","number","number"]),$u=I("sqlite3_result_int","",["number","number"]),si=I("sqlite3_result_error","",["number","string","number"]),dr=I("sqlite3_aggregate_context","number",["number","number"]),cr=I("RegisterExtensionFunctions","number",["number"]),ur=I("sqlite3_update_hook","number",["number","number","number"]);l.prototype.bind=function(b){if(!this.Qa)throw"Statement closed";return this.reset(),Array.isArray(b)?this.Wb(b):b!=null&&typeof b=="object"?this.Xb(b):!0},l.prototype.step=function(){if(!this.Qa)throw"Statement closed";this.Oa=1;var b=hu(this.Qa);switch(b){case 100:return!0;case 101:return!1;default:throw this.db.handleError(b)}},l.prototype.Pb=function(b){return b==null&&(b=this.Oa,this.Oa+=1),Ru(this.Qa,b)},l.prototype.hc=function(b){if(b==null&&(b=this.Oa,this.Oa+=1),b=nr(this.Qa,b),typeof BigInt!="function")throw Error("BigInt is not supported");return BigInt(b)},l.prototype.mc=function(b){return b==null&&(b=this.Oa,this.Oa+=1),nr(this.Qa,b)},l.prototype.getBlob=function(b){b==null&&(b=this.Oa,this.Oa+=1);var w=Ou(this.Qa,b);b=Su(this.Qa,b);for(var X=new Uint8Array(w),Q=0;Q<w;Q+=1)X[Q]=x[b+Q];return X},l.prototype.get=function(b,w){w=w||{},b!=null&&this.bind(b)&&this.step(),b=[];for(var X=Lu(this.Qa),Q=0;Q<X;Q+=1)switch(Iu(this.Qa,Q)){case 1:var te=w.useBigInt?this.hc(Q):this.Pb(Q);b.push(te);break;case 2:b.push(this.Pb(Q));break;case 3:b.push(this.mc(Q));break;case 4:b.push(this.getBlob(Q));break;default:b.push(null)}return b},l.prototype.Db=function(){for(var b=[],w=bu(this.Qa),X=0;X<w;X+=1)b.push(Au(this.Qa,X));return b},l.prototype.Ob=function(b,w){b=this.get(b,w),w=this.Db();for(var X={},Q=0;Q<w.length;Q+=1)X[w[Q]]=b[Q];return X},l.prototype.lc=function(){return ar(this.Qa)},l.prototype.ic=function(){return _u(this.Qa)},l.prototype.Jb=function(b){return b!=null&&this.bind(b),this.step(),this.reset()},l.prototype.Lb=function(b,w){w==null&&(w=this.Oa,this.Oa+=1),b=ti(b),this.yb.push(b),this.db.handleError(Nu(this.Qa,w,b,-1,0))},l.prototype.Vb=function(b,w){w==null&&(w=this.Oa,this.Oa+=1);var X=ni(b.length);x.set(b,X),this.yb.push(X),this.db.handleError(tr(this.Qa,w,X,b.length,0))},l.prototype.Kb=function(b,w){w==null&&(w=this.Oa,this.Oa+=1),this.db.handleError((b===(b|0)?fu:Tu)(this.Qa,w,b))},l.prototype.Yb=function(b){b==null&&(b=this.Oa,this.Oa+=1),tr(this.Qa,b,0,0,0)},l.prototype.Mb=function(b,w){switch(w==null&&(w=this.Oa,this.Oa+=1),typeof b){case"string":this.Lb(b,w);return;case"number":this.Kb(b,w);return;case"bigint":this.Lb(b.toString(),w);return;case"boolean":this.Kb(b+0,w);return;case"object":if(b===null){this.Yb(w);return}if(b.length!=null){this.Vb(b,w);return}}throw"Wrong API use : tried to bind a value of an unknown type ("+b+")."},l.prototype.Xb=function(b){var w=this;return Object.keys(b).forEach(function(X){var Q=vu(w.Qa,X);Q!==0&&w.Mb(b[X],Q)}),!0},l.prototype.Wb=function(b){for(var w=0;w<b.length;w+=1)this.Mb(b[w],w+1);return!0},l.prototype.reset=function(){return this.Cb(),Cu(this.Qa)===0&&wu(this.Qa)===0},l.prototype.Cb=function(){for(var b;(b=this.yb.pop())!==void 0;)Sa(b)},l.prototype.cb=function(){this.Cb();var b=Du(this.Qa)===0;return delete this.db.pb[this.Qa],this.Qa=0,b},N.prototype.next=function(){if(this.ob===null)return{done:!0};if(this.gb!==null&&(this.gb.cb(),this.gb=null),!this.db.db)throw this.Ab(),Error("Database closed");var b=Ia(),w=xo(4);no(R),no(w);try{this.db.handleError(ir(this.db.db,this.ub,-1,R,w)),this.ub=ge(w,"i32");var X=ge(R,"i32");return X===0?(this.Ab(),{done:!0}):(this.gb=new l(X,this.db),this.db.pb[X]=this.gb,{value:this.gb,done:!1})}catch(Q){throw this.Fb=de(this.ub),this.Ab(),Q}finally{Oa(b)}},N.prototype.Ab=function(){Sa(this.ob),this.ob=null},N.prototype.jc=function(){return this.Fb!==null?this.Fb:de(this.ub)},typeof Symbol=="function"&&typeof Symbol.iterator=="symbol"&&(N.prototype[Symbol.iterator]=function(){return this}),v.prototype.Jb=function(b,w){if(!this.db)throw"Database closed";if(w){b=this.Gb(b,w);try{b.step()}finally{b.cb()}}else this.handleError(ne(this.db,b,0,0,R));return this},v.prototype.exec=function(b,w,X){if(!this.db)throw"Database closed";var Q=Ia(),te=null,Ne=null,Qe=null;try{Qe=Ne=ti(b);var ke=xo(4);for(b=[];ge(Qe,"i8")!==0;){no(R),no(ke),this.handleError(ir(this.db,Qe,-1,R,ke));var ao=ge(R,"i32");if(Qe=ge(ke,"i32"),ao!==0){var xe=null;for(te=new l(ao,this),w!=null&&te.bind(w);te.step();)xe===null&&(xe={columns:te.Db(),values:[]},b.push(xe)),xe.values.push(te.get(null,X));te.cb()}}return b}catch(Aa){throw te&&te.cb(),Aa}finally{Ne&&Sa(Ne),Oa(Q)}},v.prototype.ec=function(b,w,X,Q,te){typeof w=="function"&&(Q=X,X=w,w=void 0),b=this.Gb(b,w);try{for(;b.step();)X(b.Ob(null,te))}finally{b.cb()}if(typeof Q=="function")return Q()},v.prototype.Gb=function(b,w){if(no(R),this.handleError(Me(this.db,b,-1,R,0)),b=ge(R,"i32"),b===0)throw"Nothing to prepare";var X=new l(b,this);return w!=null&&X.bind(w),this.pb[b]=X},v.prototype.pc=function(b){return new N(b,this)},v.prototype.fc=function(){Object.values(this.pb).forEach(function(w){w.cb()}),Object.values(this.Sa).forEach(wo),this.Sa={},this.handleError(he(this.db));var b=du(this.filename);return this.handleError(ee(this.filename,R)),this.db=ge(R,"i32"),cr(this.db),b},v.prototype.close=function(){this.db!==null&&(Object.values(this.pb).forEach(function(b){b.cb()}),Object.values(this.Sa).forEach(wo),this.Sa={},this.fb&&(wo(this.fb),this.fb=void 0),this.handleError(he(this.db)),Xn("/"+this.filename),this.db=null)},v.prototype.handleError=function(b){if(b===0)return null;throw b=gu(this.db),Error(b)},v.prototype.kc=function(){return Le(this.db)},v.prototype.bc=function(b,w){Object.prototype.hasOwnProperty.call(this.Sa,b)&&(wo(this.Sa[b]),delete this.Sa[b]);var X=Ra(function(Q,te,Ne){te=c(te,Ne);try{var Qe=w.apply(null,te)}catch(ke){si(Q,ke,-1);return}r(Q,Qe)},"viii");return this.Sa[b]=X,this.handleError(rr(this.db,b,w.length,1,0,X,0,0,0)),this},v.prototype.ac=function(b,w){var X=w.init||function(){return null},Q=w.finalize||function(ao){return ao},te=w.step;if(!te)throw"An aggregate function must have a step function in "+b;var Ne={};Object.hasOwnProperty.call(this.Sa,b)&&(wo(this.Sa[b]),delete this.Sa[b]),w=b+"__finalize",Object.hasOwnProperty.call(this.Sa,w)&&(wo(this.Sa[w]),delete this.Sa[w]);var Qe=Ra(function(ao,xe,Aa){var Vo=dr(ao,1);Object.hasOwnProperty.call(Ne,Vo)||(Ne[Vo]=X()),xe=c(xe,Aa),xe=[Ne[Vo]].concat(xe);try{Ne[Vo]=te.apply(null,xe)}catch(Wu){delete Ne[Vo],si(ao,Wu,-1)}},"viii"),ke=Ra(function(ao){var xe=dr(ao,1);try{var Aa=Q(Ne[xe])}catch(Vo){delete Ne[xe],si(ao,Vo,-1);return}r(ao,Aa),delete Ne[xe]},"vi");return this.Sa[b]=Qe,this.Sa[w]=ke,this.handleError(rr(this.db,b,te.length-1,1,0,0,Qe,ke,0)),this},v.prototype.vc=function(b){return this.fb&&(ur(this.db,0,0),wo(this.fb),this.fb=void 0),b?(this.fb=Ra(function(w,X,Q,te,Ne){switch(X){case 18:w="insert";break;case 23:w="update";break;case 9:w="delete";break;default:throw"unknown operationCode in updateHook callback: "+X}if(Q=de(Q),te=de(te),Ne>Number.MAX_SAFE_INTEGER)throw"rowId too big to fit inside a Number";b(w,Q,te,Number(Ne))},"viiiij"),ur(this.db,this.fb,0),this):this},l.prototype.bind=l.prototype.bind,l.prototype.step=l.prototype.step,l.prototype.get=l.prototype.get,l.prototype.getColumnNames=l.prototype.Db,l.prototype.getAsObject=l.prototype.Ob,l.prototype.getSQL=l.prototype.lc,l.prototype.getNormalizedSQL=l.prototype.ic,l.prototype.run=l.prototype.Jb,l.prototype.reset=l.prototype.reset,l.prototype.freemem=l.prototype.Cb,l.prototype.free=l.prototype.cb,N.prototype.next=N.prototype.next,N.prototype.getRemainingSQL=N.prototype.jc,v.prototype.run=v.prototype.Jb,v.prototype.exec=v.prototype.exec,v.prototype.each=v.prototype.ec,v.prototype.prepare=v.prototype.Gb,v.prototype.iterateStatements=v.prototype.pc,v.prototype.export=v.prototype.fc,v.prototype.close=v.prototype.close,v.prototype.handleError=v.prototype.handleError,v.prototype.getRowsModified=v.prototype.kc,v.prototype.create_function=v.prototype.bc,v.prototype.create_aggregate=v.prototype.ac,v.prototype.updateHook=v.prototype.vc,p.Database=v};var f="./this.program",T=globalThis.document?.currentScript?.src;m&&(T=self.location.href);var g="",A,U;if(E||m){try{g=new URL(".",T).href}catch{}m&&(U=r=>{var c=new XMLHttpRequest;return c.open("GET",r,!1),c.responseType="arraybuffer",c.send(null),new Uint8Array(c.response)}),A=async r=>{if(r=await fetch(r,{credentials:"same-origin"}),r.ok)return r.arrayBuffer();throw Error(r.status+" : "+r.url)}}var C=console.log.bind(console),D=console.error.bind(console),h,L=!1,B,x,J,V,K,k,y,Z,ue;function ze(){var r=ri.buffer;x=new Int8Array(r),V=new Int16Array(r),J=new Uint8Array(r),K=new Int32Array(r),k=new Uint32Array(r),y=new Float32Array(r),Z=new Float64Array(r),ue=new BigInt64Array(r),new BigUint64Array(r)}function le(r){throw p.onAbort?.(r),r="Aborted("+r+")",D(r),L=!0,new WebAssembly.RuntimeError(r+". Build with -sASSERTIONS for more info.")}var Ie;async function $o(r){if(!h)try{var c=await A(r);return new Uint8Array(c)}catch{}if(r==Ie&&h)r=new Uint8Array(h);else if(U)r=U(r);else throw"both async and sync fetching of the wasm failed";return r}async function $(r,c){try{var l=await $o(r);return await WebAssembly.instantiate(l,c)}catch(N){D(`failed to asynchronously prepare wasm: ${N}`),le(N)}}async function W(r){var c=Ie;if(!h)try{var l=fetch(c,{credentials:"same-origin"});return await WebAssembly.instantiateStreaming(l,r)}catch(N){D(`wasm streaming compile failed: ${N}`),D("falling back to ArrayBuffer instantiation")}return $(c,r)}class Te{name="ExitStatus";constructor(c){this.message=`Program terminated with exit(${c})`,this.status=c}}var pe=r=>{for(;0<r.length;)r.shift()(p)},fe=[],je=[],He=()=>{var r=p.preRun.shift();je.push(r)},we=0,No=null;function ge(r,c="i8"){switch(c.endsWith("*")&&(c="*"),c){case"i1":return x[r];case"i8":return x[r];case"i16":return V[r>>1];case"i32":return K[r>>2];case"i64":return ue[r>>3];case"float":return y[r>>2];case"double":return Z[r>>3];case"*":return k[r>>2];default:le(`invalid type for getValue: ${c}`)}}var oo=!0;function no(r){var c="i32";switch(c.endsWith("*")&&(c="*"),c){case"i1":x[r]=0;break;case"i8":x[r]=0;break;case"i16":V[r>>1]=0;break;case"i32":K[r>>2]=0;break;case"i64":ue[r>>3]=BigInt(0);break;case"float":y[r>>2]=0;break;case"double":Z[r>>3]=0;break;case"*":k[r>>2]=0;break;default:le(`invalid type for setValue: ${c}`)}}var Ya=new TextDecoder,Ka=(r,c,l,N)=>{if(l=c+l,N)return l;for(;r[c]&&!(c>=l);)++c;return c},de=(r,c,l)=>r?Ya.decode(J.subarray(r,Ka(J,r,c,l))):"",$e=(r,c)=>{for(var l=0,N=r.length-1;0<=N;N--){var v=r[N];v==="."?r.splice(N,1):v===".."?(r.splice(N,1),l++):l&&(r.splice(N,1),l--)}if(c)for(;l;l--)r.unshift("..");return r},Ke=r=>{var c=r.charAt(0)==="/",l=r.slice(-1)==="/";return(r=$e(r.split("/").filter(N=>!!N),!c).join("/"))||c||(r="."),r&&l&&(r+="/"),(c?"/":"")+r},Oo=r=>{var c=/^(\/?|)([\s\S]*?)((?:\.{1,2}|[^\/]+?|)(\.[^.\/]*|))(?:[\/]*)$/.exec(r).slice(1);return r=c[0],c=c[1],!r&&!c?".":(c&&=c.slice(0,-1),r+c)},To=r=>r&&r.match(/([^\/]+|\/)\/*$/)[1],ia=()=>r=>crypto.getRandomValues(r),Ue=r=>{(Ue=ia())(r)},ta=(...r)=>{for(var c="",l=!1,N=r.length-1;-1<=N&&!l;N--){if(l=0<=N?r[N]:"/",typeof l!="string")throw new TypeError("Arguments to path.resolve must be strings");if(!l)return"";c=l+"/"+c,l=l.charAt(0)==="/"}return c=$e(c.split("/").filter(v=>!!v),!l).join("/"),(l?"/":"")+c||"."},fo=r=>{var c=Ka(r,0);return Ya.decode(r.buffer?r.subarray(0,c):new Uint8Array(r.slice(0,c)))},na=[],ra=r=>{for(var c=0,l=0;l<r.length;++l){var N=r.charCodeAt(l);127>=N?c++:2047>=N?c+=2:55296<=N&&57343>=N?(c+=4,++l):c+=3}return c},ro=(r,c,l,N)=>{if(!(0<N))return 0;var v=l;N=l+N-1;for(var R=0;R<r.length;++R){var I=r.codePointAt(R);if(127>=I){if(l>=N)break;c[l++]=I}else if(2047>=I){if(l+1>=N)break;c[l++]=192|I>>6,c[l++]=128|I&63}else if(65535>=I){if(l+2>=N)break;c[l++]=224|I>>12,c[l++]=128|I>>6&63,c[l++]=128|I&63}else{if(l+3>=N)break;c[l++]=240|I>>18,c[l++]=128|I>>12&63,c[l++]=128|I>>6&63,c[l++]=128|I&63,R++}}return c[l]=0,l-v},wn=[];function Cn(r,c){wn[r]={input:[],output:[],kb:c},rt(r,Zc)}var Zc={open(r){var c=wn[r.node.nb];if(!c)throw new F(43);r.Va=c,r.seekable=!1},close(r){r.Va.kb.lb(r.Va)},lb(r){r.Va.kb.lb(r.Va)},read(r,c,l,N){if(!r.Va||!r.Va.kb.Qb)throw new F(60);for(var v=0,R=0;R<N;R++){try{var I=r.Va.kb.Qb(r.Va)}catch{throw new F(29)}if(I===void 0&&v===0)throw new F(6);if(I==null)break;v++,c[l+R]=I}return v&&(r.node.$a=Date.now()),v},write(r,c,l,N){if(!r.Va||!r.Va.kb.Hb)throw new F(60);try{for(var v=0;v<N;v++)r.Va.kb.Hb(r.Va,c[l+v])}catch{throw new F(29)}return N&&(r.node.Ua=r.node.Ta=Date.now()),v}},eu={Qb(){e:{if(!na.length){var r=null;if(globalThis.window?.prompt&&(r=window.prompt("Input: "),r!==null&&(r+=`
`)),!r){var c=null;break e}c=Array(ra(r)+1),r=ro(r,c,0,c.length),c.length=r,na=c}c=na.shift()}return c},Hb(r,c){c===null||c===10?(C(fo(r.output)),r.output=[]):c!=0&&r.output.push(c)},lb(r){0<r.output?.length&&(C(fo(r.output)),r.output=[])},Dc(){return{yc:25856,Ac:5,xc:191,zc:35387,wc:[3,28,127,21,4,0,1,0,17,19,26,0,18,15,23,22,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]}},Ec(){return 0},Fc(){return[24,80]}},ou={Hb(r,c){c===null||c===10?(D(fo(r.output)),r.output=[]):c!=0&&r.output.push(c)},lb(r){0<r.output?.length&&(D(fo(r.output)),r.output=[])}},ie={Za:null,ab(){return ie.createNode(null,"/",16895,0)},createNode(r,c,l,N){if((l&61440)===24576||(l&61440)===4096)throw new F(63);return ie.Za||(ie.Za={dir:{node:{Wa:ie.La.Wa,Xa:ie.La.Xa,mb:ie.La.mb,rb:ie.La.rb,Tb:ie.La.Tb,xb:ie.La.xb,vb:ie.La.vb,Ib:ie.La.Ib,wb:ie.La.wb},stream:{Ya:ie.Ma.Ya}},file:{node:{Wa:ie.La.Wa,Xa:ie.La.Xa},stream:{Ya:ie.Ma.Ya,read:ie.Ma.read,write:ie.Ma.write,sb:ie.Ma.sb,tb:ie.Ma.tb}},link:{node:{Wa:ie.La.Wa,Xa:ie.La.Xa,eb:ie.La.eb},stream:{}},Nb:{node:{Wa:ie.La.Wa,Xa:ie.La.Xa},stream:ru}}),l=Fn(r,c,l,N),Xe(l.mode)?(l.La=ie.Za.dir.node,l.Ma=ie.Za.dir.stream,l.Na={}):(l.mode&61440)===32768?(l.La=ie.Za.file.node,l.Ma=ie.Za.file.stream,l.Ra=0,l.Na=null):(l.mode&61440)===40960?(l.La=ie.Za.link.node,l.Ma=ie.Za.link.stream):(l.mode&61440)===8192&&(l.La=ie.Za.Nb.node,l.Ma=ie.Za.Nb.stream),l.$a=l.Ua=l.Ta=Date.now(),r&&(r.Na[c]=l,r.$a=r.Ua=r.Ta=l.$a),l},Cc(r){return r.Na?r.Na.subarray?r.Na.subarray(0,r.Ra):new Uint8Array(r.Na):new Uint8Array(0)},La:{Wa(r){var c={};return c.cc=(r.mode&61440)===8192?r.id:1,c.oc=r.id,c.mode=r.mode,c.rc=1,c.uid=0,c.nc=0,c.nb=r.nb,Xe(r.mode)?c.size=4096:(r.mode&61440)===32768?c.size=r.Ra:(r.mode&61440)===40960?c.size=r.link.length:c.size=0,c.$a=new Date(r.$a),c.Ua=new Date(r.Ua),c.Ta=new Date(r.Ta),c.Zb=4096,c.$b=Math.ceil(c.size/c.Zb),c},Xa(r,c){for(var l of["mode","atime","mtime","ctime"])c[l]!=null&&(r[l]=c[l]);c.size!==void 0&&(c=c.size,r.Ra!=c&&(c==0?(r.Na=null,r.Ra=0):(l=r.Na,r.Na=new Uint8Array(c),l&&r.Na.set(l.subarray(0,Math.min(c,r.Ra))),r.Ra=c)))},mb(){throw ie.zb||(ie.zb=new F(44),ie.zb.stack="<generic error, no stack>"),ie.zb},rb(r,c,l,N){return ie.createNode(r,c,l,N)},Tb(r,c,l){try{var N=Wo(c,l)}catch{}if(N){if(Xe(r.mode))for(var v in N.Na)throw new F(55);tt(N)}delete r.parent.Na[r.name],c.Na[l]=r,r.name=l,c.Ta=c.Ua=r.parent.Ta=r.parent.Ua=Date.now()},xb(r,c){delete r.Na[c],r.Ta=r.Ua=Date.now()},vb(r,c){var l=Wo(r,c),N;for(N in l.Na)throw new F(55);delete r.Na[c],r.Ta=r.Ua=Date.now()},Ib(r){return[".","..",...Object.keys(r.Na)]},wb(r,c,l){return r=ie.createNode(r,c,41471,0),r.link=l,r},eb(r){if((r.mode&61440)!==40960)throw new F(28);return r.link}},Ma:{read(r,c,l,N,v){var R=r.node.Na;if(v>=r.node.Ra)return 0;if(r=Math.min(r.node.Ra-v,N),8<r&&R.subarray)c.set(R.subarray(v,v+r),l);else for(N=0;N<r;N++)c[l+N]=R[v+N];return r},write(r,c,l,N,v,R){if(c.buffer===x.buffer&&(R=!1),!N)return 0;if(r=r.node,r.Ua=r.Ta=Date.now(),c.subarray&&(!r.Na||r.Na.subarray)){if(R)return r.Na=c.subarray(l,l+N),r.Ra=N;if(r.Ra===0&&v===0)return r.Na=c.slice(l,l+N),r.Ra=N;if(v+N<=r.Ra)return r.Na.set(c.subarray(l,l+N),v),N}R=v+N;var I=r.Na?r.Na.length:0;if(I>=R||(R=Math.max(R,I*(1048576>I?2:1.125)>>>0),I!=0&&(R=Math.max(R,256)),I=r.Na,r.Na=new Uint8Array(R),0<r.Ra&&r.Na.set(I.subarray(0,r.Ra),0)),r.Na.subarray&&c.subarray)r.Na.set(c.subarray(l,l+N),v);else for(R=0;R<N;R++)r.Na[v+R]=c[l+R];return r.Ra=Math.max(r.Ra,v+N),N},Ya(r,c,l){if(l===1?c+=r.position:l===2&&(r.node.mode&61440)===32768&&(c+=r.node.Ra),0>c)throw new F(28);return c},sb(r,c,l,N,v){if((r.node.mode&61440)!==32768)throw new F(43);if(r=r.node.Na,v&2||!r||r.buffer!==x.buffer){v=!0,N=65536*Math.ceil(c/65536);var R=er(65536,N);if(R&&J.fill(0,R,R+N),N=R,!N)throw new F(48);r&&((0<l||l+c<r.length)&&(r.subarray?r=r.subarray(l,l+c):r=Array.prototype.slice.call(r,l,l+c)),x.set(r,N))}else v=!1,N=r.byteOffset;return{tc:N,Ub:v}},tb(r,c,l,N){return ie.Ma.write(r,c,0,N,l,!1),0}}},Dn=(r,c)=>{var l=0;return r&&(l|=365),c&&(l|=146),l},ot=null,yn={},sa=[],au=1,Io=null,Un=!1,Mn=!0,qn={},F=class{name="ErrnoError";constructor(r){this.Pa=r}},iu=class{qb={};node=null;get flags(){return this.qb.flags}set flags(r){this.qb.flags=r}get position(){return this.qb.position}set position(r){this.qb.position=r}},tu=class{La={};Ma={};ib=null;constructor(r,c,l,N){r||=this,this.parent=r,this.ab=r.ab,this.id=au++,this.name=c,this.mode=l,this.nb=N,this.$a=this.Ua=this.Ta=Date.now()}get read(){return(this.mode&365)===365}set read(r){r?this.mode|=365:this.mode&=-366}get write(){return(this.mode&146)===146}set write(r){r?this.mode|=146:this.mode&=-147}};function Je(r,c={}){if(!r)throw new F(44);c.Bb??(c.Bb=!0),r.charAt(0)==="/"||(r="//"+r);var l=0;e:for(;40>l;l++){r=r.split("/").filter(ee=>!!ee);for(var N=ot,v="/",R=0;R<r.length;R++){var I=R===r.length-1;if(I&&c.parent)break;if(r[R]!==".")if(r[R]==="..")if(v=Oo(v),N===N.parent){r=v+"/"+r.slice(R+1).join("/"),l--;continue e}else N=N.parent;else{v=Ke(v+"/"+r[R]);try{N=Wo(N,r[R])}catch(ee){if(ee?.Pa===44&&I&&c.sc)return{path:v};throw ee}if(!N.ib||I&&!c.Bb||(N=N.ib.root),(N.mode&61440)===40960&&(!I||c.hb)){if(!N.La.eb)throw new F(52);N=N.La.eb(N),N.charAt(0)==="/"||(N=Oo(v)+"/"+N),r=N+"/"+r.slice(R+1).join("/");continue e}}}return{path:v,node:N}}throw new F(32)}function at(r){for(var c;;){if(r===r.parent)return r=r.ab.Sb,c?r[r.length-1]!=="/"?`${r}/${c}`:r+c:r;c=c?`${r.name}/${c}`:r.name,r=r.parent}}function it(r,c){for(var l=0,N=0;N<c.length;N++)l=(l<<5)-l+c.charCodeAt(N)|0;return(r+l>>>0)%Io.length}function tt(r){var c=it(r.parent.id,r.name);if(Io[c]===r)Io[c]=r.jb;else for(c=Io[c];c;){if(c.jb===r){c.jb=r.jb;break}c=c.jb}}function Wo(r,c){var l=Xe(r.mode)?(l=da(r,"x"))?l:r.La.mb?0:2:54;if(l)throw new F(l);for(l=Io[it(r.id,c)];l;l=l.jb){var N=l.name;if(l.parent.id===r.id&&N===c)return l}return r.La.mb(r,c)}function Fn(r,c,l,N){return r=new tu(r,c,l,N),c=it(r.parent.id,r.name),r.jb=Io[c],Io[c]=r}function Xe(r){return(r&61440)===16384}function jn(r){var c=["r","w","rw"][r&3];return r&512&&(c+="w"),c}function da(r,c){if(Mn)return 0;if(!c.includes("r")||r.mode&292){if(c.includes("w")&&!(r.mode&146)||c.includes("x")&&!(r.mode&73))return 2}else return 2;return 0}function Hn(r,c){if(!Xe(r.mode))return 54;try{return Wo(r,c),20}catch{}return da(r,"wx")}function Pn(r,c,l){try{var N=Wo(r,c)}catch(v){return v.Pa}if(r=da(r,"wx"))return r;if(l){if(!Xe(N.mode))return 54;if(N===N.parent||at(N)==="/")return 10}else if(Xe(N.mode))return 31;return 0}function Ja(r){if(!r)throw new F(63);return r}function We(r){if(r=sa[r],!r)throw new F(8);return r}function $n(r,c=-1){if(r=Object.assign(new iu,r),c==-1)e:{for(c=0;4096>=c;c++)if(!sa[c])break e;throw new F(33)}return r.bb=c,sa[c]=r}function nu(r,c=-1){return r=$n(r,c),r.Ma?.Bc?.(r),r}function nt(r,c,l){var N=r?.Ma.Xa;r=N?r:c,N??=c.La.Xa,Ja(N),N(r,l)}var ru={open(r){r.Ma=yn[r.node.nb].Ma,r.Ma.open?.(r)},Ya(){throw new F(70)}};function rt(r,c){yn[r]={Ma:c}}function Wn(r,c){var l=c==="/";if(l&&ot)throw new F(10);if(!l&&c){var N=Je(c,{Bb:!1});if(c=N.path,N=N.node,N.ib)throw new F(10);if(!Xe(N.mode))throw new F(54)}c={type:r,Gc:{},Sb:c,qc:[]},r=r.ab(c),r.ab=c,c.root=r,l?ot=r:N&&(N.ib=c,N.ab&&N.ab.qc.push(c))}function Qa(r,c,l){var N=Je(r,{parent:!0}).node;if(r=To(r),!r)throw new F(28);if(r==="."||r==="..")throw new F(20);var v=Hn(N,r);if(v)throw new F(v);if(!N.La.rb)throw new F(63);return N.La.rb(N,r,c,l)}function su(r,c=438){return Qa(r,c&4095|32768,0)}function so(r,c=511){return Qa(r,c&1023|16384,0)}function Za(r,c,l){typeof l>"u"&&(l=c,c=438),Qa(r,c|8192,l)}function st(r,c){if(!ta(r))throw new F(44);var l=Je(c,{parent:!0}).node;if(!l)throw new F(44);c=To(c);var N=Hn(l,c);if(N)throw new F(N);if(!l.La.wb)throw new F(63);l.La.wb(l,c,r)}function Bn(r){var c=Je(r,{parent:!0}).node;r=To(r);var l=Wo(c,r),N=Pn(c,r,!0);if(N)throw new F(N);if(!c.La.vb)throw new F(63);if(l.ib)throw new F(10);c.La.vb(c,r),tt(l)}function Xn(r){var c=Je(r,{parent:!0}).node;if(!c)throw new F(44);r=To(r);var l=Wo(c,r),N=Pn(c,r,!1);if(N)throw new F(N);if(!c.La.xb)throw new F(63);if(l.ib)throw new F(10);c.La.xb(c,r),tt(l)}function ba(r,c){return r=Je(r,{hb:!c}).node,Ja(r.La.Wa)(r)}function xn(r,c,l,N){nt(r,c,{mode:l&4095|c.mode&-4096,Ta:Date.now(),dc:N})}function ei(r,c){r=typeof r=="string"?Je(r,{hb:!0}).node:r,xn(null,r,c)}function Vn(r,c,l){if(Xe(c.mode))throw new F(31);if((c.mode&61440)!==32768)throw new F(28);var N=da(c,"w");if(N)throw new F(N);nt(r,c,{size:l,timestamp:Date.now()})}function ca(r,c,l=438){if(r==="")throw new F(44);if(typeof c=="string"){var N={r:0,"r+":2,w:577,"w+":578,a:1089,"a+":1090}[c];if(typeof N>"u")throw Error(`Unknown file open mode: ${c}`);c=N}if(l=c&64?l&4095|32768:0,typeof r=="object")N=r;else{var v=r.endsWith("/");r=Je(r,{hb:!(c&131072),sc:!0}),N=r.node,r=r.path}var R=!1;if(c&64)if(N){if(c&128)throw new F(20)}else{if(v)throw new F(31);N=Qa(r,l|511,0),R=!0}if(!N)throw new F(44);if((N.mode&61440)===8192&&(c&=-513),c&65536&&!Xe(N.mode))throw new F(54);if(!R&&(v=N?(N.mode&61440)===40960?32:Xe(N.mode)&&(jn(c)!=="r"||c&576)?31:da(N,jn(c)):44))throw new F(v);return c&512&&!R&&(v=N,v=typeof v=="string"?Je(v,{hb:!0}).node:v,Vn(null,v,0)),c&=-131713,v=$n({node:N,path:at(N),flags:c,seekable:!0,position:0,Ma:N.Ma,uc:[],error:!1}),v.Ma.open&&v.Ma.open(v),R&&ei(N,l&511),!p.logReadFiles||c&1||r in qn||(qn[r]=1),v}function dt(r){if(r.bb===null)throw new F(8);r.Eb&&(r.Eb=null);try{r.Ma.close&&r.Ma.close(r)}catch(c){throw c}finally{sa[r.bb]=null}r.bb=null}function zn(r,c,l){if(r.bb===null)throw new F(8);if(!r.seekable||!r.Ma.Ya)throw new F(70);if(l!=0&&l!=1&&l!=2)throw new F(28);r.position=r.Ma.Ya(r,c,l),r.uc=[]}function kn(r,c,l,N,v){if(0>N||0>v)throw new F(28);if(r.bb===null)throw new F(8);if((r.flags&2097155)===1)throw new F(8);if(Xe(r.node.mode))throw new F(31);if(!r.Ma.read)throw new F(28);var R=typeof v<"u";if(!R)v=r.position;else if(!r.seekable)throw new F(70);return c=r.Ma.read(r,c,l,N,v),R||(r.position+=c),c}function Gn(r,c,l,N,v){if(0>N||0>v)throw new F(28);if(r.bb===null)throw new F(8);if((r.flags&2097155)===0)throw new F(8);if(Xe(r.node.mode))throw new F(31);if(!r.Ma.write)throw new F(28);r.seekable&&r.flags&1024&&zn(r,0,2);var R=typeof v<"u";if(!R)v=r.position;else if(!r.seekable)throw new F(70);return c=r.Ma.write(r,c,l,N,v,void 0),R||(r.position+=c),c}function du(r){var c=c||0;c=ca(r,c),r=ba(r).size;var l=new Uint8Array(r);return kn(c,l,0,r,0),dt(c),l}function Ao(r,c,l){r=Ke("/dev/"+r);var N=Dn(!!c,!!l);Ao.Rb??(Ao.Rb=64);var v=Ao.Rb++<<8|0;rt(v,{open(R){R.seekable=!1},close(){l?.buffer?.length&&l(10)},read(R,I,ee,he){for(var ne=0,Le=0;Le<he;Le++){try{var Me=c()}catch{throw new F(29)}if(Me===void 0&&ne===0)throw new F(6);if(Me==null)break;ne++,I[ee+Le]=Me}return ne&&(R.node.$a=Date.now()),ne},write(R,I,ee,he){for(var ne=0;ne<he;ne++)try{l(I[ee+ne])}catch{throw new F(29)}return he&&(R.node.Ua=R.node.Ta=Date.now()),ne}}),Za(r,N,v)}var be={};function Bo(r,c,l){if(c.charAt(0)==="/")return c;if(r=r===-100?"/":We(r).path,c.length==0){if(!l)throw new F(44);return r}return r+"/"+c}function oi(r,c){k[r>>2]=c.cc,k[r+4>>2]=c.mode,k[r+8>>2]=c.rc,k[r+12>>2]=c.uid,k[r+16>>2]=c.nc,k[r+20>>2]=c.nb,ue[r+24>>3]=BigInt(c.size),K[r+32>>2]=4096,K[r+36>>2]=c.$b;var l=c.$a.getTime(),N=c.Ua.getTime(),v=c.Ta.getTime();return ue[r+40>>3]=BigInt(Math.floor(l/1e3)),k[r+48>>2]=l%1e3*1e6,ue[r+56>>3]=BigInt(Math.floor(N/1e3)),k[r+64>>2]=N%1e3*1e6,ue[r+72>>3]=BigInt(Math.floor(v/1e3)),k[r+80>>2]=v%1e3*1e6,ue[r+88>>3]=BigInt(c.oc),0}var ai=void 0,ii=()=>{var r=K[+ai>>2];return ai+=4,r},ct=0,cu=[0,31,60,91,121,152,182,213,244,274,305,335],uu=[0,31,59,90,120,151,181,212,243,273,304,334],La={},Yn=r=>{if(!(r instanceof Te||r=="unwind"))throw r},Kn=r=>{throw B=r,oo||0<ct||(p.onExit?.(r),L=!0),new Te(r)},lu=r=>{if(!L)try{r()}catch(c){Yn(c)}finally{if(!(oo||0<ct))try{B=r=B,Kn(r)}catch(c){Yn(c)}}},ut={},Jn=()=>{if(!lt){var r={USER:"web_user",LOGNAME:"web_user",PATH:"/",PWD:"/",HOME:"/home/web_user",LANG:(globalThis.navigator?.language??"C").replace("-","_")+".UTF-8",_:f||"./this.program"},c;for(c in ut)ut[c]===void 0?delete r[c]:r[c]=ut[c];var l=[];for(c in r)l.push(`${c}=${r[c]}`);lt=l}return lt},lt,pu=(r,c,l,N)=>{var v={string:ne=>{var Le=0;if(ne!=null&&ne!==0){Le=ra(ne)+1;var Me=xo(Le);ro(ne,J,Me,Le),Le=Me}return Le},array:ne=>{var Le=xo(ne.length);return x.set(ne,Le),Le}};r=p["_"+r];var R=[],I=0;if(N)for(var ee=0;ee<N.length;ee++){var he=v[l[ee]];he?(I===0&&(I=Ia()),R[ee]=he(N[ee])):R[ee]=N[ee]}return l=r(...R),l=(function(ne){return I!==0&&Oa(I),c==="string"?de(ne):c==="boolean"?!!ne:ne})(l)},ti=r=>{var c=ra(r)+1,l=ni(c);return l&&ro(r,J,l,c),l},Xo,pt=[],wo=r=>{Xo.delete(Co.get(r)),Co.set(r,null),pt.push(r)},Qn=r=>{const c=r.length;return[c%128|128,c>>7,...r]},mu={i:127,p:127,j:126,f:125,d:124,e:111},Zn=r=>Qn(Array.from(r,c=>mu[c])),Ra=(r,c)=>{if(!Xo){Xo=new WeakMap;var l=Co.length;if(Xo)for(var N=0;N<0+l;N++){var v=Co.get(N);v&&Xo.set(v,N)}}if(l=Xo.get(r)||0)return l;l=pt.length?pt.pop():Co.grow(1);try{Co.set(l,r)}catch(R){if(!(R instanceof TypeError))throw R;c=Uint8Array.of(0,97,115,109,1,0,0,0,1,...Qn([1,96,...Zn(c.slice(1)),...Zn(c[0]==="v"?"":c[0])]),2,7,1,1,101,1,102,0,0,7,5,1,1,102,0,0),c=new WebAssembly.Module(c),c=new WebAssembly.Instance(c,{e:{f:r}}).exports.f,Co.set(l,c)}return Xo.set(r,l),l};if(Io=Array(4096),Wn(ie,"/"),so("/tmp"),so("/home"),so("/home/web_user"),(function(){so("/dev"),rt(259,{read:()=>0,write:(N,v,R,I)=>I,Ya:()=>0}),Za("/dev/null",259),Cn(1280,eu),Cn(1536,ou),Za("/dev/tty",1280),Za("/dev/tty1",1536);var r=new Uint8Array(1024),c=0,l=()=>(c===0&&(Ue(r),c=r.byteLength),r[--c]);Ao("random",l),Ao("urandom",l),so("/dev/shm"),so("/dev/shm/tmp")})(),(function(){so("/proc");var r=so("/proc/self");so("/proc/self/fd"),Wn({ab(){var c=Fn(r,"fd",16895,73);return c.Ma={Ya:ie.Ma.Ya},c.La={mb(l,N){l=+N;var v=We(l);return l={parent:null,ab:{Sb:"fake"},La:{eb:()=>v.path},id:l+1},l.parent=l},Ib(){return Array.from(sa.entries()).filter(([,l])=>l).map(([l])=>l.toString())}},c}},"/proc/self/fd")})(),p.noExitRuntime&&(oo=p.noExitRuntime),p.print&&(C=p.print),p.printErr&&(D=p.printErr),p.wasmBinary&&(h=p.wasmBinary),p.thisProgram&&(f=p.thisProgram),p.preInit)for(typeof p.preInit=="function"&&(p.preInit=[p.preInit]);0<p.preInit.length;)p.preInit.shift()();p.stackSave=()=>Ia(),p.stackRestore=r=>Oa(r),p.stackAlloc=r=>xo(r),p.cwrap=(r,c,l,N)=>{var v=!l||l.every(R=>R==="number"||R==="boolean");return c!=="string"&&v&&!N?p["_"+r]:(...R)=>pu(r,c,l,R)},p.addFunction=Ra,p.removeFunction=wo,p.UTF8ToString=de,p.stringToNewUTF8=ti,p.writeArrayToMemory=(r,c)=>{x.set(r,c)};var ni,Sa,er,or,Oa,xo,Ia,ri,Co,Eu={a:(r,c,l,N)=>le(`Assertion failed: ${de(r)}, at: `+[c?de(c):"unknown filename",l,N?de(N):"unknown function"]),i:function(r,c){try{return r=de(r),ei(r,c),0}catch(l){if(typeof be>"u"||l.name!=="ErrnoError")throw l;return-l.Pa}},L:function(r,c,l){try{if(c=de(c),c=Bo(r,c),l&-8)return-28;var N=Je(c,{hb:!0}).node;return N?(r="",l&4&&(r+="r"),l&2&&(r+="w"),l&1&&(r+="x"),r&&da(N,r)?-2:0):-44}catch(v){if(typeof be>"u"||v.name!=="ErrnoError")throw v;return-v.Pa}},j:function(r,c){try{var l=We(r);return xn(l,l.node,c,!1),0}catch(N){if(typeof be>"u"||N.name!=="ErrnoError")throw N;return-N.Pa}},h:function(r){try{var c=We(r);return nt(c,c.node,{timestamp:Date.now(),dc:!1}),0}catch(l){if(typeof be>"u"||l.name!=="ErrnoError")throw l;return-l.Pa}},b:function(r,c,l){ai=l;try{var N=We(r);switch(c){case 0:var v=ii();if(0>v)break;for(;sa[v];)v++;return nu(N,v).bb;case 1:case 2:return 0;case 3:return N.flags;case 4:return v=ii(),N.flags|=v,0;case 12:return v=ii(),V[v+0>>1]=2,0;case 13:case 14:return 0}return-28}catch(R){if(typeof be>"u"||R.name!=="ErrnoError")throw R;return-R.Pa}},g:function(r,c){try{var l=We(r),N=l.node,v=l.Ma.Wa;r=v?l:N,v??=N.La.Wa,Ja(v);var R=v(r);return oi(c,R)}catch(I){if(typeof be>"u"||I.name!=="ErrnoError")throw I;return-I.Pa}},H:function(r,c){c=-9007199254740992>c||9007199254740992<c?NaN:Number(c);try{if(isNaN(c))return-61;var l=We(r);if(0>c||(l.flags&2097155)===0)throw new F(28);return Vn(l,l.node,c),0}catch(N){if(typeof be>"u"||N.name!=="ErrnoError")throw N;return-N.Pa}},G:function(r,c){try{if(c===0)return-28;var l=ra("/")+1;return c<l?-68:(ro("/",J,r,c),l)}catch(N){if(typeof be>"u"||N.name!=="ErrnoError")throw N;return-N.Pa}},K:function(r,c){try{return r=de(r),oi(c,ba(r,!0))}catch(l){if(typeof be>"u"||l.name!=="ErrnoError")throw l;return-l.Pa}},C:function(r,c,l){try{return c=de(c),c=Bo(r,c),so(c,l),0}catch(N){if(typeof be>"u"||N.name!=="ErrnoError")throw N;return-N.Pa}},J:function(r,c,l,N){try{c=de(c);var v=N&256;return c=Bo(r,c,N&4096),oi(l,v?ba(c,!0):ba(c))}catch(R){if(typeof be>"u"||R.name!=="ErrnoError")throw R;return-R.Pa}},x:function(r,c,l,N){ai=N;try{c=de(c),c=Bo(r,c);var v=N?ii():0;return ca(c,l,v).bb}catch(R){if(typeof be>"u"||R.name!=="ErrnoError")throw R;return-R.Pa}},v:function(r,c,l,N){try{if(c=de(c),c=Bo(r,c),0>=N)return-28;var v=Je(c).node;if(!v)throw new F(44);if(!v.La.eb)throw new F(28);var R=v.La.eb(v),I=Math.min(N,ra(R)),ee=x[l+I];return ro(R,J,l,N+1),x[l+I]=ee,I}catch(he){if(typeof be>"u"||he.name!=="ErrnoError")throw he;return-he.Pa}},u:function(r){try{return r=de(r),Bn(r),0}catch(c){if(typeof be>"u"||c.name!=="ErrnoError")throw c;return-c.Pa}},f:function(r,c){try{return r=de(r),oi(c,ba(r))}catch(l){if(typeof be>"u"||l.name!=="ErrnoError")throw l;return-l.Pa}},r:function(r,c,l){try{if(c=de(c),c=Bo(r,c),l)if(l===512)Bn(c);else return-28;else Xn(c);return 0}catch(N){if(typeof be>"u"||N.name!=="ErrnoError")throw N;return-N.Pa}},q:function(r,c,l){try{c=de(c),c=Bo(r,c,!0);var N=Date.now(),v,R;if(l){var I=k[l>>2]+4294967296*K[l+4>>2],ee=K[l+8>>2];ee==1073741823?v=N:ee==1073741822?v=null:v=1e3*I+ee/1e6,l+=16,I=k[l>>2]+4294967296*K[l+4>>2],ee=K[l+8>>2],ee==1073741823?R=N:ee==1073741822?R=null:R=1e3*I+ee/1e6}else R=v=N;if((R??v)!==null){r=v;var he=Je(c,{hb:!0}).node;Ja(he.La.Xa)(he,{$a:r,Ua:R})}return 0}catch(ne){if(typeof be>"u"||ne.name!=="ErrnoError")throw ne;return-ne.Pa}},m:()=>le(""),l:()=>{oo=!1,ct=0},A:function(r,c){r=-9007199254740992>r||9007199254740992<r?NaN:Number(r),r=new Date(1e3*r),K[c>>2]=r.getSeconds(),K[c+4>>2]=r.getMinutes(),K[c+8>>2]=r.getHours(),K[c+12>>2]=r.getDate(),K[c+16>>2]=r.getMonth(),K[c+20>>2]=r.getFullYear()-1900,K[c+24>>2]=r.getDay();var l=r.getFullYear();K[c+28>>2]=(l%4!==0||l%100===0&&l%400!==0?uu:cu)[r.getMonth()]+r.getDate()-1|0,K[c+36>>2]=-(60*r.getTimezoneOffset()),l=new Date(r.getFullYear(),6,1).getTimezoneOffset();var N=new Date(r.getFullYear(),0,1).getTimezoneOffset();K[c+32>>2]=(l!=N&&r.getTimezoneOffset()==Math.min(N,l))|0},y:function(r,c,l,N,v,R,I){v=-9007199254740992>v||9007199254740992<v?NaN:Number(v);try{var ee=We(N);if((c&2)!==0&&(l&2)===0&&(ee.flags&2097155)!==2)throw new F(2);if((ee.flags&2097155)===1)throw new F(2);if(!ee.Ma.sb)throw new F(43);if(!r)throw new F(28);var he=ee.Ma.sb(ee,r,v,c,l),ne=he.tc;return K[R>>2]=he.Ub,k[I>>2]=ne,0}catch(Le){if(typeof be>"u"||Le.name!=="ErrnoError")throw Le;return-Le.Pa}},z:function(r,c,l,N,v,R){R=-9007199254740992>R||9007199254740992<R?NaN:Number(R);try{var I=We(v);if(l&2){if((I.node.mode&61440)!==32768)throw new F(43);N&2||I.Ma.tb&&I.Ma.tb(I,J.slice(r,r+c),R,c,N)}}catch(ee){if(typeof be>"u"||ee.name!=="ErrnoError")throw ee;return-ee.Pa}},n:(r,c)=>{if(La[r]&&(clearTimeout(La[r].id),delete La[r]),!c)return 0;var l=setTimeout(()=>{delete La[r],lu(()=>or(r,performance.now()))},c);return La[r]={id:l,Hc:c},0},B:(r,c,l,N)=>{var v=new Date().getFullYear(),R=new Date(v,0,1).getTimezoneOffset();v=new Date(v,6,1).getTimezoneOffset(),k[r>>2]=60*Math.max(R,v),K[c>>2]=+(R!=v),c=I=>{var ee=Math.abs(I);return`UTC${0<=I?"-":"+"}${String(Math.floor(ee/60)).padStart(2,"0")}${String(ee%60).padStart(2,"0")}`},r=c(R),c=c(v),v<R?(ro(r,J,l,17),ro(c,J,N,17)):(ro(r,J,N,17),ro(c,J,l,17))},d:()=>Date.now(),s:()=>2147483648,c:()=>performance.now(),o:r=>{var c=J.length;if(r>>>=0,2147483648<r)return!1;for(var l=1;4>=l;l*=2){var N=c*(1+.2/l);N=Math.min(N,r+100663296);e:{N=(Math.min(2147483648,65536*Math.ceil(Math.max(r,N)/65536))-ri.buffer.byteLength+65535)/65536|0;try{ri.grow(N),ze();var v=1;break e}catch{}v=void 0}if(v)return!0}return!1},E:(r,c)=>{var l=0,N=0,v;for(v of Jn()){var R=c+l;k[r+N>>2]=R,l+=ro(v,J,R,1/0)+1,N+=4}return 0},F:(r,c)=>{var l=Jn();k[r>>2]=l.length,r=0;for(var N of l)r+=ra(N)+1;return k[c>>2]=r,0},e:function(r){try{var c=We(r);return dt(c),0}catch(l){if(typeof be>"u"||l.name!=="ErrnoError")throw l;return l.Pa}},p:function(r,c){try{var l=We(r);return x[c]=l.Va?2:Xe(l.mode)?3:(l.mode&61440)===40960?7:4,V[c+2>>1]=0,ue[c+8>>3]=BigInt(0),ue[c+16>>3]=BigInt(0),0}catch(N){if(typeof be>"u"||N.name!=="ErrnoError")throw N;return N.Pa}},w:function(r,c,l,N){try{e:{var v=We(r);r=c;for(var R,I=c=0;I<l;I++){var ee=k[r>>2],he=k[r+4>>2];r+=8;var ne=kn(v,x,ee,he,R);if(0>ne){var Le=-1;break e}if(c+=ne,ne<he)break;typeof R<"u"&&(R+=ne)}Le=c}return k[N>>2]=Le,0}catch(Me){if(typeof be>"u"||Me.name!=="ErrnoError")throw Me;return Me.Pa}},D:function(r,c,l,N){c=-9007199254740992>c||9007199254740992<c?NaN:Number(c);try{if(isNaN(c))return 61;var v=We(r);return zn(v,c,l),ue[N>>3]=BigInt(v.position),v.Eb&&c===0&&l===0&&(v.Eb=null),0}catch(R){if(typeof be>"u"||R.name!=="ErrnoError")throw R;return R.Pa}},I:function(r){try{var c=We(r);return c.Ma?.lb?.(c)}catch(l){if(typeof be>"u"||l.name!=="ErrnoError")throw l;return l.Pa}},t:function(r,c,l,N){try{e:{var v=We(r);r=c;for(var R,I=c=0;I<l;I++){var ee=k[r>>2],he=k[r+4>>2];r+=8;var ne=Gn(v,x,ee,he,R);if(0>ne){var Le=-1;break e}if(c+=ne,ne<he)break;typeof R<"u"&&(R+=ne)}Le=c}return k[N>>2]=Le,0}catch(Me){if(typeof be>"u"||Me.name!=="ErrnoError")throw Me;return Me.Pa}},k:Kn};function mt(){function r(){if(p.calledRun=!0,!L){if(!p.noFSInit&&!Un){var c,l;Un=!0,c??=p.stdin,l??=p.stdout,N??=p.stderr,c?Ao("stdin",c):st("/dev/tty","/dev/stdin"),l?Ao("stdout",null,l):st("/dev/tty","/dev/stdout"),N?Ao("stderr",null,N):st("/dev/tty1","/dev/stderr"),ca("/dev/stdin",0),ca("/dev/stdout",1),ca("/dev/stderr",1)}if(Et.N(),Mn=!1,p.onRuntimeInitialized?.(),p.postRun)for(typeof p.postRun=="function"&&(p.postRun=[p.postRun]);p.postRun.length;){var N=p.postRun.shift();fe.push(N)}pe(fe)}}if(0<we)No=mt;else{if(p.preRun)for(typeof p.preRun=="function"&&(p.preRun=[p.preRun]);p.preRun.length;)He();pe(je),0<we?No=mt:p.setStatus?(p.setStatus("Running..."),setTimeout(()=>{setTimeout(()=>p.setStatus(""),1),r()},1)):r()}}var Et;return(async function(){function r(l){return l=Et=l.exports,p._sqlite3_free=l.P,p._sqlite3_value_text=l.Q,p._sqlite3_prepare_v2=l.R,p._sqlite3_step=l.S,p._sqlite3_reset=l.T,p._sqlite3_exec=l.U,p._sqlite3_finalize=l.V,p._sqlite3_column_name=l.W,p._sqlite3_column_text=l.X,p._sqlite3_column_type=l.Y,p._sqlite3_errmsg=l.Z,p._sqlite3_clear_bindings=l._,p._sqlite3_value_blob=l.$,p._sqlite3_value_bytes=l.aa,p._sqlite3_value_double=l.ba,p._sqlite3_value_int=l.ca,p._sqlite3_value_type=l.da,p._sqlite3_result_blob=l.ea,p._sqlite3_result_double=l.fa,p._sqlite3_result_error=l.ga,p._sqlite3_result_int=l.ha,p._sqlite3_result_int64=l.ia,p._sqlite3_result_null=l.ja,p._sqlite3_result_text=l.ka,p._sqlite3_aggregate_context=l.la,p._sqlite3_column_count=l.ma,p._sqlite3_data_count=l.na,p._sqlite3_column_blob=l.oa,p._sqlite3_column_bytes=l.pa,p._sqlite3_column_double=l.qa,p._sqlite3_bind_blob=l.ra,p._sqlite3_bind_double=l.sa,p._sqlite3_bind_int=l.ta,p._sqlite3_bind_text=l.ua,p._sqlite3_bind_parameter_index=l.va,p._sqlite3_sql=l.wa,p._sqlite3_normalized_sql=l.xa,p._sqlite3_changes=l.ya,p._sqlite3_close_v2=l.za,p._sqlite3_create_function_v2=l.Aa,p._sqlite3_update_hook=l.Ba,p._sqlite3_open=l.Ca,ni=p._malloc=l.Da,Sa=p._free=l.Ea,p._RegisterExtensionFunctions=l.Fa,er=l.Ga,or=l.Ha,Oa=l.Ia,xo=l.Ja,Ia=l.Ka,ri=l.M,Co=l.O,ze(),we--,p.monitorRunDependencies?.(we),we==0&&No&&(l=No,No=null,l()),Et}we++,p.monitorRunDependencies?.(we);var c={a:Eu};return p.instantiateWasm?new Promise(l=>{p.instantiateWasm(c,(N,v)=>{l(r(N))})}):(Ie??=p.locateFile?p.locateFile("sql-wasm-browser.wasm",g):g+"sql-wasm-browser.wasm",r((await W(c)).instance))})(),mt(),d}),a)};e.exports=i,e.exports.default=i})(Nt)),Nt.exports}var pl=ll();const cs=ul(pl),us=""+new URL("sql-wasm-browser-DfANybxk.wasm",import.meta.url).href,ls=Symbol(),ml=(e,o)=>new Response(e,{headers:{"Content-Type":o.replace(/^[^;]+/,a=>a.toLowerCase())}}).formData(),El=1e4,ui=e=>"headers"in e,_l=async(e,o=Object.create(null))=>{const{all:a=!1,dot:i=!1}=o,t=(ui(e)?e.headers:e.raw.headers).get("Content-Type")?.split(";")[0].trim().toLowerCase();return t==="multipart/form-data"||t==="application/x-www-form-urlencoded"?Nl(e,{all:a,dot:i}):{}};async function Nl(e,o){if(!ui(e)&&e.bodyCache.formData)return Er(await e.bodyCache.formData,o);const a=ui(e)?e.headers:e.raw.headers,i=await e.arrayBuffer(),t=ml(i,a.get("Content-Type")||"");ui(e)||(e.bodyCache.formData=t);const n=await t;return n?Er(n,o):{}}function Er(e,o){const a=Object.create(null),i={count:0};return e.forEach((t,n)=>{o.all||n.endsWith("[]")?Tl(a,n,t):a[n]=t}),o.dot&&Object.entries(a).forEach(([t,n])=>{t.includes(".")&&(fl(a,t,n,i),delete a[t])}),a}const Tl=(e,o,a)=>{e[o]!==void 0?Array.isArray(e[o])?e[o].push(a):e[o]=[e[o],a]:o.endsWith("[]")?e[o]=[a]:e[o]=a},fl=(e,o,a,i)=>{if(/(?:^|\.)__proto__\./.test(o))return;let t=e;const n=o.split(".",34);n.length>33&&_r(),n.forEach((s,d)=>{d===n.length-1?t[s]=a:((!t[s]||typeof t[s]!="object"||Array.isArray(t[s])||t[s]instanceof File)&&(i.count++>=El&&_r(),t[s]=Object.create(null)),t=t[s])})},_r=()=>{throw new Error("Nesting limit exceeded")},ps=e=>{const o=e.split("/");return o[0]===""&&o.shift(),o},ms=e=>{const{groups:o,path:a}=vl(e),i=ps(a);return hl(i,o)},vl=e=>{const o=[];return e=e.replace(/\{[^}]+\}/g,(a,i)=>{const t=`@${i}`;return o.push([t,a]),t}),{groups:o,path:e}},hl=(e,o)=>{for(let a=o.length-1;a>=0;a--){const[i]=o[a];for(let t=e.length-1;t>=0;t--)if(e[t].includes(i)){e[t]=e[t].replace(i,o[a][1]);break}}return e},di={},Es=(e,o)=>{if(e==="*")return"*";const a=e.match(/^\:([^\{\}]+)(?:\{(.+)\})?$/);if(a){const i=`${e}#${o}`;return di[i]||(a[2]?di[i]=o&&o[0]!==":"&&o[0]!=="*"?[i,a[1],new RegExp(`^${a[2]}(?=/${o})`)]:[e,a[1],new RegExp(`^${a[2]}$`)]:di[i]=[e,a[1],!0]),di[i]}return null},_s=(e,o)=>{try{return o(e)}catch{return e.replace(/(?:%[0-9A-Fa-f]{2})+/g,a=>{try{return o(a)}catch{return a}})}},gl=e=>_s(e,decodeURI),Ns=e=>{const o=e.url,a=o.indexOf("/",o.indexOf(":")+4);let i=a;for(;i<o.length;i++){const t=o.charCodeAt(i);if(t===37){const n=o.indexOf("?",i),s=o.indexOf("#",i),d=n===-1?s===-1?void 0:s:s===-1?n:Math.min(n,s),u=o.slice(a,d);return gl(u.includes("%25")?u.replace(/%25/g,"%2525"):u)}else if(t===63||t===35)break}return o.slice(a,i)},bl=e=>{const o=Ns(e);return o.length>1&&o.at(-1)==="/"?o.slice(0,-1):o},Ll=(e,o,a)=>{e.at(-1)==="/"&&o.at(-1)!=="/"&&(e=e.slice(0,-1));let i=0;for(let t=o.indexOf("/");t!==-1&&t<a;t=o.indexOf("/",t+1))if(i=e.indexOf("/",i+1),i===-1)return"/";return e.slice(i)||"/"},Do=(e,o,...a)=>(a.length&&(o=Do(o,...a)),`${e?.[0]==="/"?"":"/"}${e}${o==="/"?"":`${e?.at(-1)==="/"?"":"/"}${o?.[0]==="/"?o.slice(1):o}`}`),Ts=e=>{if(e.charCodeAt(e.length-1)!==63||!e.includes(":"))return null;const o=e.split("/"),a=[];let i="";return o.forEach(t=>{if(t!==""&&!/\:/.test(t))i+="/"+t;else if(/\:/.test(t))if(t.charCodeAt(t.length-1)===63){a.length===0&&i===""?a.push("/"):a.push(i);const n=t.slice(0,-1);i+="/"+n,a.push(i)}else i+="/"+t}),a.filter((t,n,s)=>s.indexOf(t)===n)},wt=e=>e.indexOf("%")!==-1?_s(e,Ol):e,Tt=e=>(e.indexOf("+")!==-1&&(e=e.replace(/\+/g," ")),wt(e)),fs=(e,o,a)=>{const i=e.indexOf("#",8);i!==-1&&(e=e.slice(0,i));let t;if(!a&&o&&!/[%+&=]/.test(o)){const d=e.indexOf("?",8);let u=d;if(u===-1)return;for(e.startsWith(o,u+1)||(u=e.indexOf(`&${o}`,u+1));u!==-1;){const p=e.charCodeAt(u+o.length+1);if(p===61||p===38||isNaN(p)){if(u>d&&/(?:^|&)[^=&]*[%+]/.test(e.slice(d+1,u)))break;if(p===61){const E=u+o.length+2,m=e.indexOf("&",E);return Tt(e.slice(E,m===-1?void 0:m))}return""}u=e.indexOf(`&${o}`,u+1)}if(t=/[%+]/.test(e),!t)return}const n=Object.create(null);t??=/[%+]/.test(e);let s=e.indexOf("?",8);for(;s!==-1;){const d=e.indexOf("&",s+1);let u=e.indexOf("=",s);u>d&&d!==-1&&(u=-1);let p=e.slice(s+1,u===-1?d===-1?void 0:d:u);if(t&&(p=Tt(p)),s=d,p==="")continue;let E;u===-1?E="":(E=e.slice(u+1,d===-1?void 0:d),t&&(E=Tt(E))),a?(n[p]&&Array.isArray(n[p])||(n[p]=[]),n[p].push(E)):n[p]??=E}return o?n[o]:n},Rl=fs,Sl=(e,o)=>fs(e,o,!0),Ol=decodeURIComponent;var Il=class{raw;#o;#e;routeIndex=0;path;bodyCache={};constructor(e,o="/",a=[[]]){this.raw=e,this.path=o,this.#e=a}param(e){return e?this.#a(e):this.#n()}#a(e){const o=this.#e[0][this.routeIndex]?.[1][e],a=this.#t(o);return a&&wt(a)}#n(){const e={},o=Object.keys(this.#e[0][this.routeIndex]?.[1]??{});for(const a of o){const i=this.#t(this.#e[0][this.routeIndex][1][a]);i!==void 0&&(e[a]=wt(i))}return e}#t(e){return this.#e[1]?this.#e[1][e]:e}query(e){return Rl(this.url,e)}queries(e){return Sl(this.url,e)}header(e){if(e)return this.raw.headers.get(e)??void 0;const o=Object.create(null);return this.raw.headers.forEach((a,i)=>{o[i]=a}),o}async parseBody(e){return _l(this,e)}#i=e=>{const{bodyCache:o,raw:a}=this,i=o[e];if(i)return i;for(const t in o)return o[t].then(n=>{t==="json"&&(n=JSON.stringify(n));const s=t==="formData"?void 0:a.headers.get("content-type");return new Response(n,{headers:s?{"Content-Type":s}:void 0})[e]()});return o[e]=a[e]()};json(){return this.#i("text").then(e=>JSON.parse(e))}text(){return this.#i("text")}arrayBuffer(){return this.#i("arrayBuffer")}bytes(){return this.#i("arrayBuffer").then(e=>new Uint8Array(e))}blob(){return this.#i("blob")}formData(){return this.#i("formData")}addValidatedData(e,o){(this.#o??={})[e]=o}valid(e){return this.#o?.[e]}get url(){return this.raw.url}get method(){return this.raw.method}get[ls](){return this.#e}get matchedRoutes(){return this.#e[0].map(([[,e]])=>e)}get routePath(){return this.#e[0].map(([[,e]])=>e)[this.routeIndex].path}};const Al={Stringify:1},vs=async(e,o,a,i,t)=>{typeof e=="object"&&!(e instanceof String)&&(e instanceof Promise||(e=e.toString()),e instanceof Promise&&(e=await e));const n=e.callbacks;return n?.length?(t?t[0]+=e:t=[e],Promise.all(n.map(d=>d({phase:o,buffer:t,context:i}))).then(d=>Promise.all(d.filter(Boolean).map(u=>vs(u,o,!1,i,t))).then(()=>t[0]))):Promise.resolve(e)},wl="text/plain; charset=UTF-8",ft=(e,o)=>({"Content-Type":e,...o}),wa=(e,o)=>new Response(e,o);var Cl=class{#o;#e;env={};#a;finalized=!1;error;#n;#t;#i;#u;#d;#c;#s;#l;#p;constructor(e,o){this.#o=e,o&&(this.#t=o.executionCtx,this.env=o.env,this.#c=o.notFoundHandler,this.#p=o.path,this.#l=o.matchResult)}get req(){return this.#e??=new Il(this.#o,this.#p,this.#l),this.#e}get event(){if(this.#t&&"respondWith"in this.#t)return this.#t;throw Error("This context has no FetchEvent")}get executionCtx(){if(this.#t)return this.#t;throw Error("This context has no ExecutionContext")}get res(){return this.#i||=wa(null,{headers:this.#s??=new Headers})}set res(e){if(this.#i&&e){e=wa(e.body,e);for(const[o,a]of this.#i.headers.entries())if(o!=="content-type")if(o==="set-cookie"){const i=this.#i.headers.getSetCookie();e.headers.delete("set-cookie");for(const t of i)e.headers.append("set-cookie",t)}else e.headers.set(o,a)}this.#i=e,this.finalized=!0}render=(...e)=>(this.#d??=o=>this.html(o),this.#d(...e));setLayout=e=>this.#u=e;getLayout=()=>this.#u;setRenderer=e=>{this.#d=e};header=(e,o,a)=>{this.finalized&&!this.#i.bodyUsed&&(this.#i=wa(this.#i.body,this.#i));const i=this.#i?this.#i.headers:this.#s??=new Headers;o===void 0?i.delete(e):a?.append?i.append(e,o):i.set(e,o)};status=e=>{this.#n=e};set=(e,o)=>{this.#a??=new Map,this.#a.set(e,o)};get=e=>this.#a?this.#a.get(e):void 0;get var(){return this.#a?Object.fromEntries(this.#a):{}}#r(e,o,a){let i=this.#i?new Headers(this.#i.headers):this.#s;if(typeof o=="object"&&o.headers){i??=new Headers;for(const[n,s]of new Headers(o.headers))n==="set-cookie"?i.append(n,s):i.set(n,s)}if(a){if(!i){let n=0;for(const s in a)if(++n>1||typeof a[s]!="string"){i=new Headers;break}}if(i)for(const n in a){const s=a[n];if(typeof s=="string")i.set(n,s);else{i.delete(n);for(const d of s)i.append(n,d)}}}const t=typeof o=="number"?o:o?.status??this.#n;return wa(e,{status:t,headers:i??a})}newResponse=(...e)=>this.#r(...e);body=(e,o,a)=>this.#r(e,o,a);text=(e,o,a)=>!this.#s&&!this.#n&&!o&&!a&&!this.finalized?new Response(e):this.#r(e,o,ft(wl,a));json=(e,o,a)=>this.#r(JSON.stringify(e),o,ft("application/json",a));html=(e,o,a)=>{const i=t=>this.#r(t,o,ft("text/html; charset=UTF-8",a));return typeof e=="object"?vs(e,Al.Stringify,!1,{}).then(i):i(e)};redirect=(e,o)=>{const a=String(e);return this.header("Location",/[^\x00-\xFF]/.test(a)?encodeURI(a):a),this.newResponse(null,o??302)};notFound=()=>(this.#c??=()=>wa(),this.#c(this))};const Nr=(e,o,a)=>(i,t)=>{let n=-1;return s(0);async function s(d){if(d<=n)throw new Error("next() called multiple times");n=d;let u,p=!1,E;if(e[d]?(E=e[d][0][0],i.req.routeIndex=d):E=d===e.length&&t||void 0,E)try{u=await E(i,()=>s(d+1))}catch(m){if(m instanceof Error&&o)i.error=m,u=await o(m,i),p=!0;else throw m}else i.finalized===!1&&a&&(u=await a(i));return u&&(i.finalized===!1||p)&&(i.res=u),i}},Dl=["get","post","put","delete","options","patch","query"],hs="Can not add a route since the matcher is already built.";var gs=class extends Error{};const yl="__COMPOSED_HANDLER",Ul=(e,o,a)=>{if(!/[:*]/.test(o))return o.length;const i=e.req.path,t=e.req[ls],n=new Set;let s=0;for(const d of ms(o)){const u=Es(d);if(u&&u!=="*"){const p=u[1];if(n.has(p))throw new Error(`mount(): Duplicate path parameter "${p}" in "${a}".`);n.add(p)}if(u&&u!=="*"&&u[2]!==!0){const p=t.length===2?t[1][t[0][e.req.routeIndex][1][u[1]]]:t[0][e.req.routeIndex][1][u[1]];s+=p.length+1}else if(u||d.endsWith("*")){const p=i.indexOf("/",s+1);s=p===-1?i.length:p}else s+=d.length+1}return s},Ml=(e,o,a)=>{if(/[^/]\*$/.test(a))throw new Error(`mount(): Wildcard must follow "/" in "${a}".`);const i=new URL(e.req.raw.url);return i.pathname=Ll(i.pathname,e.req.path,Ul(e,o,a)),new Request(i,e.req.raw)},ql=e=>e.text("404 Not Found",404),Tr=(e,o)=>{if("getResponse"in e){const a=e.getResponse();return o.newResponse(a.body,a)}return console.error(e),o.text("Internal Server Error",500)};var Fl=class bs{get;post;put;delete;options;patch;query;all;on;use;router;getPath;_basePath="/";#o="/";routes=[];constructor(o={}){[...Dl,"all"].forEach(t=>{this[t]=(n,...s)=>{const d=t.toUpperCase();return typeof n=="string"?this.#o=n:this.#n(d,this.#o,n),s.forEach(u=>{this.#n(d,this.#o,u)}),this}}),this.on=(t,n,...s)=>{for(const d of[n].flat()){this.#o=d;for(const u of[t].flat()){const p=u.toUpperCase();for(const E of s)this.#n(p,this.#o,E)}}return this},this.use=(t,...n)=>(typeof t=="string"?this.#o=t:(this.#o="*",n.unshift(t)),n.forEach(s=>{this.#n("ALL",this.#o,s)}),this);const{strict:a,...i}=o;Object.assign(this,i),this.getPath=a??!0?o.getPath??Ns:bl}#e(){const o=new bs({router:this.router,getPath:this.getPath});return o.errorHandler=this.errorHandler,o.#a=this.#a,o.routes=this.routes,o}#a=ql;errorHandler=Tr;route(o,a){const i=this.basePath(o);return a.routes.map(t=>{let n;a.errorHandler===Tr?n=t.handler:(n=async(s,d)=>(await Nr([],a.errorHandler)(s,()=>t.handler(s,d))).res,n[yl]=t.handler),i.#n(t.method,t.path,n,t.basePath)}),this}basePath(o){const a=this.#e();return a._basePath=Do(this._basePath,o),a}onError=o=>(this.errorHandler=o,this);notFound=o=>(this.#a=o,this);mount(o,a,i){let t,n;i&&(typeof i=="function"?n=i:(n=i.optionHandler,i.replaceRequest===!1?t=E=>E:t=i.replaceRequest));const s=n?E=>{const m=n(E);return Array.isArray(m)?m:[m]}:E=>{let m;try{m=E.executionCtx}catch{}return[E.env,m]},d=Do(this._basePath,o),u=E=>Ml(E,d.replace(/\/$/,""),Do(d,"*")),p=async(E,m)=>{const f=await a(t?t(E.req.raw):u(E),...s(E));if(f)return f;await m()};return this.#n("ALL",Do(o,"*"),p),this}#n(o,a,i,t){a=Do(this._basePath,a);const n={basePath:t!==void 0?Do(this._basePath,t):this._basePath,path:a,method:o,handler:i};this.router.add(o,a,[i,n]),this.routes.push(n)}#t(o,a){if(o instanceof Error)return this.errorHandler(o,a);throw o}#i(o,a,i,t){if(t==="HEAD")return(async()=>new Response(null,await this.#i(o,a,i,"GET")))();const n=this.getPath(o,{env:i}),s=this.router.match(t,n),d=new Cl(o,{path:n,matchResult:s,env:i,executionCtx:a,notFoundHandler:this.#a});if(s[0].length===1){let p;try{p=s[0][0][0][0](d,async()=>{d.res=await this.#a(d)})}catch(E){return this.#t(E,d)}return p instanceof Promise?p.then(E=>E||(d.finalized?d.res:this.#a(d))).catch(E=>this.#t(E,d)):p??this.#a(d)}const u=Nr(s[0],this.errorHandler,this.#a);return(async()=>{try{const p=await u(d);if(!p.finalized)throw new Error("Context is not finalized. Did you forget to return a Response object or `await next()`?");return p.res}catch(p){return this.#t(p,d)}})()}fetch=(o,...a)=>this.#i(o,a[1],a[0],o.method);request=(o,a,i,t)=>o instanceof Request?this.fetch(a?new Request(o,a):o,i,t):(o=o.toString(),this.fetch(new Request(/^https?:\/\//.test(o)?o:`http://localhost${Do("/",o)}`,a),i,t));fire=()=>{addEventListener("fetch",o=>{o.respondWith(this.#i(o.request,o,void 0,o.request.method))})}};const go=()=>Object.create(null),Ls=[];function jl(e,o){const a=this.buildAllMatchers(),i=((t,n)=>{const s=a[t]||a.ALL,d=s[2][n];if(d)return d;const u=n.match(s[0]);if(!u)return[[],Ls];const p=u.indexOf("",1);return[s[1][p],u]});return this.match=i,i(e,o)}const Hl="[^/]+",Pl="[^]*",$l="(?:|/[^]*)",zo=Symbol(),fr=new Set(".\\+*[^]$()");function Wl(e,o){return e.length===1?o.length===1?e<o?-1:1:-1:o.length===1?1:e==="[^]*"||e==="(?:|/[^]*)"?o==="[^]*"?-1:1:o==="[^]*"||o==="(?:|/[^]*)"?-1:e==="[^/]+"?1:o==="[^/]+"?-1:e.length===o.length?e<o?-1:1:o.length-e.length}var Bl=class Ct{#o;#e;#a=go();insert(o,a,i,t,n){let s=this;for(let d=0,u=o.length;d<u;d++){const p=o[d],E=p.length===1?p==="*"?d===u-1?["","",Pl]:["","",Hl]:null:p==="/*"?["","",$l]:p.match(/^\:([^\{\}]+)(?:\{(.+)\})?$/);let m;if(E){const f=E[1];let T=E[2]||"[^/]+";if(f&&E[2]&&(new RegExp(T).test("")||(T=T.replace(/^\((?!\?:)(?=[^)]+\)$)/,"(?:"),/\((?!\?:)/.test(T))||T.length===1&&fr.has(T)))throw zo;if(n.push(T),m=s.#a[T],!m){if(T!=="[^]*"&&T!=="(?:|/[^]*)"){for(const g in s.#a)if((T.length>1||g.length>1)&&g!=="[^]*"&&g!=="(?:|/[^]*)")throw zo}m=s.#a[T]=new Ct}f!==""&&(m.#e??=t.varIndex++,i.push([f,m.#e]))}else if(n.push(p),m=s.#a[p],!m){for(const f in s.#a)if(f.length>1&&f!=="[^]*"&&f!=="(?:|/[^]*)")throw zo;m=s.#a[p]=new Ct}s=m}if(s.#o!==void 0)throw zo;s.#o=a}buildRegExpStr(){const o=Object.keys(this.#a).sort(Wl).map(a=>{const i=this.#a[a],t=i.buildRegExpStr();return t===""?"":(typeof i.#e=="number"?`(${a})@${i.#e}`:fr.has(a)?`\\${a}`:a)+t}).filter(Boolean);return typeof this.#o=="number"&&this.#o!==-1&&o.unshift(`#${this.#o}`),o.length===0?"":o.length===1?o[0]:"(?:"+o.join("|")+")"}},vr=class{#o={varIndex:0};#e=new Bl;#a=0;paths=go();insert(e,o){const a=[];if(o){this.#e.insert(e.split(""),-1,[],this.#o,a),this.paths[e]=[-1,[],a];return}const i=[],t=[];let n=e;for(let d=0;;){let u=!1;if(n=n.replace(/\{(?:\{[\d,]+\}|[^}])+\}/g,p=>{const E=`@\\${d}`;return t[d]=[E,p],d++,u=!0,E}),!u)break}const s=n.match(/(?::[^\/]+)|(?:\/\*$)|./gs)||[];for(let d=t.length-1;d>=0;d--){const[u]=t[d];for(let p=s.length-1;p>=0;p--)if(s[p].indexOf(u)!==-1){s[p]=s[p].replace(u,t[d][1]);break}}this.#e.insert(s,this.#a,i,this.#o,a),this.paths[e]=[this.#a++,i,a]}buildRegExp(){let e=this.#e.buildRegExpStr();if(e==="")return[/^$/,[],[]];let o=0;const a=[],i=[];return e=e.replace(/#(\d+)|@(\d+)|\.\*\$/g,(t,n,s)=>n!==void 0?(a[++o]=Number(n),"$()"):(s!==void 0&&(i[Number(s)]=++o),"")),[new RegExp(`^${e}`),a,i]}};function Xl(e){const o=e[e.length-1];return o==="[^]*"||o==="(?:|/[^]*)"}function xl(e,o){const a=e.length-1;for(let i=0;i<a;i++)if(e[i]!==o[i])return!1;return e[a]==="[^]*"||o.length===a||o[a]==="/"}var Vl=class{name="RegExpRouter";#o;#e;constructor(){this.#o={ALL:[]},this.#e={ALL:new vr}}#a(e,o){try{this.#e[e].insert(o,!/\*|\/:/.test(o))}catch(a){throw a===zo?new gs(o):a}}add(e,o,a){const i=this.#o;if(!i)throw new Error(hs);const t=this.#e;if(!i[e]){t[e]=new vr,i[e]=[...i.ALL];for(const d in t.ALL.paths)this.#a(e,d)}o==="/*"&&(o="*");const n=e==="ALL"?Object.keys(i):[e],s=Ts(o)||[o];for(const d of s)for(const u of n)t[u].paths[d]||this.#a(u,d),i[u].push([a,d])}match=jl;buildAllMatchers(){const e=go();for(const o of Object.keys(this.#o))e[o]=this.#n(o);return this.#o=this.#e=void 0,e}#n(e){const o=this.#o[e],a=this.#e[e],i=go(),t=[],[n,s,d]=a.buildRegExp(),u=go(),p=o.map(([m,f],T)=>((u[f]??=[]).push(T),[m,a.paths[f][1].reduceRight((g,[A,U])=>(g[A]=d[U],g),go())])),E=Object.keys(u).filter(m=>Xl(a.paths[m][2]));for(const m in a.paths){const[f,,T]=a.paths[m],g=[...u[m]];for(const U of E)U!==m&&xl(a.paths[U][2],T)&&g.push(...u[U]);const A=g.sort((U,C)=>U-C).map(U=>p[U]);if(f===-1){const U=Math.max(-1,...A.flatMap(([,C])=>Object.values(C)));i[m]=[A,U===-1?Ls:m.match(n).slice(0,U+1)]}else t[f]=A}return[n,s.map(m=>t[m]),i]}},zl=class{name="SmartRouter";#o=[];#e=[];constructor(e){this.#o=e.routers}add(e,o,a){if(!this.#e)throw new Error(hs);this.#e.push([e,o,a])}match(e,o){if(!this.#e)throw new Error("Fatal error");const a=this.#o,i=this.#e,t=a.length;let n=0,s;for(;n<t;n++){const d=a[n];try{for(let u=0,p=i.length;u<p;u++)d.add(...i[u]);s=d.match(e,o)}catch(u){if(u instanceof gs)continue;throw u}this.match=d.match.bind(d),this.#o=[d],this.#e=void 0;break}if(n===t)throw new Error("Fatal error");return this.name=`SmartRouter + ${this.activeRouter.name}`,s}get activeRouter(){if(this.#e||this.#o.length!==1)throw new Error("No active router has been determined yet.");return this.#o[0]}};const vt=go();let kl=0;var Gl=class Rs{#o=[];#e=go();#a=[];#n;#t=vt;insert(o,a,i){let t=this;const n=ms(a),s=new Set;let d=0;for(const u of n){const p=n[++d],E=Es(u,p)||(p===void 0&&u&&u.indexOf("*")===u.length-1?u:null),m=Array.isArray(E),f=m?E[0]:E||u,T=t.#e[f]||=new Rs;E&&!T.#n&&(T.#n=E,t.#a.push(T)),t=T,m&&s.add(E[1])}t.#o.push({[o]:{handler:i,possibleKeys:[...s],score:++kl}})}#i(o,a,i,t,n){for(let s=0,d=a.#o.length;s<d;s++){const u=a.#o[s],p=u[i]||u.ALL;if(p){p.params=go(),o.push(p);for(let E=0,m=p.possibleKeys.length;E<m;E++){const f=p.possibleKeys[E];p.params[f]=n?.[f]&&!E?n[f]:t[f]??n?.[f]}}}}search(o,a){const i=[];this.#t=vt;let t=[this];const n=ps(a),s=[],d=n.length;let u=null;for(let p=0;p<d;p++){const E=n[p],m=p===d-1,f=[];for(let g=0,A=t.length;g<A;g++){const U=t[g],C=U.#e[E];C&&(C.#t=U.#t,m?(C.#e["*"]&&this.#i(i,C.#e["*"],o,U.#t),this.#i(i,C,o,U.#t)):f.push(C));for(const D of U.#a){const h=D.#n,L=U.#t===vt?{}:{...U.#t};if(typeof h=="string"){(h==="*"||E.startsWith(h.slice(0,-1)))&&(this.#i(i,D,o,U.#t),h==="*"&&(D.#t=L,f.push(D)));continue}const[,B,x]=h;if(!(!E&&x===!0)){if(x!==!0){if(!u){u=[];let K=a[0]==="/"?1:0;for(let k=0;k<d;k++)u[k]=K,K+=n[k].length+1}const J=a.slice(u[p]),V=x.exec(J);if(V){Object.hasOwn(L,B)||(L[B]=V[0]),this.#i(i,D,o,U.#t,L),V[0].length===J.length&&D.#e["*"]&&this.#i(i,D.#e["*"],o,U.#t,L);for(const K in D.#e){D.#t=L;const k=V[0].match(/\//g)?.length??0;(s[k]||=[]).push(D);break}continue}}(x===!0||x.test(E))&&(Object.hasOwn(L,B)||(L[B]=E),m?(this.#i(i,D,o,L,U.#t),D.#e["*"]&&this.#i(i,D.#e["*"],o,L,U.#t)):(D.#t=L,f.push(D)))}}}const T=s.shift();t=T?f.concat(T):f}return i[1]&&i.sort((p,E)=>p.score-E.score),[i.map(({handler:p,params:E})=>[p,E])]}},Yl=class{name="TrieRouter";#o=new Gl;add(e,o,a){for(const i of Ts(o)||[o])this.#o.insert(e,i,a)}match(e,o){return this.#o.search(e,o)}},ye=class extends Fl{constructor(e={}){super(e),this.router=e.router??new zl({routers:[new Vl,new Yl]})}};class io extends Error{constructor(o,a,i){super(i),this.estado=o,this.codigo=a}estado;codigo}const hr=(e="Tenés que iniciar sesión.")=>new io(401,"no_autorizado",e),oe=(e="No tenés permiso para esto.")=>new io(403,"prohibido",e),G=(e="No se encontró lo que buscás.")=>new io(404,"no_encontrado",e),_=e=>new io(400,"datos_invalidos",e),M=(e,o)=>new io(409,e,o);function Li(e){return e instanceof Error&&e.message.includes("STOCK_INSUFICIENTE")}function Kl(e){return e instanceof Error&&e.message.includes("SALDO_LOTE_INSUFICIENTE")}const Jl=e=>e.map(o=>o===void 0?null:typeof o=="boolean"?o?1:0:o);function S(e,o,...a){const i=e.prepare(o);return a.length?i.bind(...Jl(a)):i}async function O(e,o,...a){return(await S(e,o,...a).all()).results}async function j(e,o,...a){return S(e,o,...a).first()}async function mo(e,o,...a){return S(e,o,...a).run()}const z=()=>crypto.randomUUID();function Y(){const e=new Date;return{fecha:e.toISOString(),dia:Be(e)}}function pi(e,o){const a=new Map;for(const i of e){const t=o(i),n=a.get(t);n?n.push(i):a.set(t,[i])}return a}async function Re(e,o,a){return o.length?O(e,a("SELECT value FROM json_each(?)"),JSON.stringify(o)):[]}const Ri="id, nombre, usuario, rol, activo, debe_cambiar_clave, tema, creado_en, (SELECT GROUP_CONCAT(a.alcance) FROM usuarios_alcance a WHERE a.usuario_id = usuarios.id) AS alcance";function Ss(e,o){const a=(o??"").split(",");return{sectores:e==="productor"?bo.filter(i=>a.includes(i)):[],puntos:e==="vendedor"?es(a.filter(i=>i&&!bo.includes(i))):[]}}const Si=e=>e==="admin"||e==="dev",Oi=e=>({id:e.id,nombre:e.nombre,usuario:e.usuario,rol:e.rol,...Ss(e.rol,e.alcance),activo:!!e.activo,debeCambiarClave:!!e.debe_cambiar_clave&&Si(e.rol),tema:e.tema,creadoEn:e.creado_en}),Dt=1e4,Ma=e=>[...new Uint8Array(e)].map(o=>o.toString(16).padStart(2,"0")).join(""),Ql=e=>new Uint8Array(e.match(/.{2}/g).map(o=>parseInt(o,16)));async function Os(e,o,a){const i=await crypto.subtle.importKey("raw",new TextEncoder().encode(e),"PBKDF2",!1,["deriveBits"]);return crypto.subtle.deriveBits({name:"PBKDF2",hash:"SHA-256",salt:o,iterations:a},i,256)}async function Ii(e){const o=crypto.getRandomValues(new Uint8Array(16));return`pbkdf2$${Dt}$${Ma(o)}$${Ma(await Os(e,o,Dt))}`}async function Yt(e,o){const[a,i,t,n]=o.split("$");if(a!=="pbkdf2"||!t||!n)return!1;const s=Ma(await Os(e,Ql(t),Number(i)));let d=s.length^n.length;for(let u=0;u<Math.min(s.length,n.length);u++)d|=s.charCodeAt(u)^n.charCodeAt(u);return d===0}async function Kt(e){return Ma(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(e)))}function Zl(){return Ma(crypto.getRandomValues(new Uint8Array(32)))}const mi=6,ep=`pbkdf2$${Dt}$${"0".repeat(32)}$${"0".repeat(64)}`,op=30;async function Is(e,o){const a=Zl(),i=new Date,t=new Date(i.getTime()+op*864e5);return await mo(e,"INSERT INTO sesiones (token_hash, usuario_id, creada_en, vence_en) VALUES (?, ?, ?, ?)",await Kt(a),o,i.toISOString(),t.toISOString()),a}async function ap(e,o){await mo(e,"DELETE FROM sesiones WHERE token_hash = ?",await Kt(o))}async function ip(e,o){await mo(e,"DELETE FROM sesiones WHERE usuario_id = ?",o)}function As(e){const o=e.req.header("Authorization");return o?.startsWith("Bearer ")&&o.slice(7).trim()||null}const tp="X-Sector",$a=async(e,o)=>{const a=As(e);if(!a)throw hr();const i=await j(e.env.DB,`SELECT u.id, u.nombre, u.usuario, u.rol, u.activo, u.debe_cambiar_clave, s.vence_en,
            (SELECT GROUP_CONCAT(a.alcance) FROM usuarios_alcance a WHERE a.usuario_id = u.id) AS alcance
       FROM sesiones s JOIN usuarios u ON u.id = s.usuario_id
      WHERE s.token_hash = ?`,await Kt(a)),t=new Date().toISOString();if(!i||!i.activo||i.vence_en<t)throw hr("Tu sesión venció. Volvé a entrar.");const{sectores:n,puntos:s}=Ss(i.rol,i.alcance);if(i.rol==="productor"&&!n.length)throw oe("Tu usuario no tiene ningún sector asignado. Pedíselo al administrador.");if(i.rol==="vendedor"&&!s.length)throw oe("Tu usuario no tiene ninguna caja asignada. Pedíselo al administrador.");const d=e.req.header(tp);e.set("usuario",{id:i.id,nombre:i.nombre,usuario:i.usuario,rol:i.rol,sectores:n,puntos:s,sector:i.rol==="productor"?n.find(u=>u===d)??n[0]:null,debeCambiarClave:!!i.debe_cambiar_clave&&Si(i.rol)}),await o()},np=async(e,o)=>{if(e.get("usuario").debeCambiarClave)throw new io(403,"debe_cambiar_clave","Antes de seguir, cambiá tu contraseña.");await o()},Ro=async(e,o)=>{if(!Pa(e.get("usuario")))throw oe("Esto lo hace solo el usuario Dev.");await o()};function q(e,o="No tenés permiso para esto."){return async(a,i)=>{if(!ce(a.get("usuario"),e))throw oe(o);await i()}}const yt=(e,o)=>ce(e,o);function _a(e){return typeof e=="string"&&bo.includes(e)}function Ae(e,o,a=!1){const i=o===""||o===void 0||o===null?null:o;if(e.sector){if(i===null)return e.sector;if(!e.sectores.includes(i))throw oe("Solo podés ver y cargar datos de tu sector.");return i}if(i===null){if(a)throw _("Indicá el sector.");return null}if(!_a(i))throw _("Sector desconocido.");return i}function ae(e,o){return S(e,"INSERT INTO auditoria (id, tabla, registro_id, accion, usuario_id, fecha, antes, despues) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",z(),o.tabla,o.registroId,o.accion,o.usuarioId,Y().fecha,o.antes===void 0?null:JSON.stringify(o.antes),o.despues===void 0?null:JSON.stringify(o.despues))}function Jt(e,o,a,...i){return S(e,`INSERT INTO auditoria (id, tabla, registro_id, accion, usuario_id, fecha, antes, despues)
       SELECT ?, ?, ?, ?, ?, ?, ?, ? WHERE EXISTS (${a})`,z(),o.tabla,o.registroId,o.accion,o.usuarioId,Y().fecha,o.antes===void 0?null:JSON.stringify(o.antes),o.despues===void 0?null:JSON.stringify(o.despues),...i)}function Ai(e,o){return{sql:`((${e}.tipo = 'elaborado' AND ${e}.sector = ?) OR (${e}.tipo <> 'elaborado' AND EXISTS (
            SELECT 1 FROM categorias_sectores x JOIN categorias k ON k.id = x.categoria_id
             WHERE x.categoria_id = ${e}.categoria_id AND x.sector = ? AND k.activo = 1)))`,params:[o,o]}}function ws(e,o,a){const i=Ai(e,a);return{sql:`((${e}.tipo = 'elaborado' AND ${e}.sector = ?) OR (${e}.tipo <> 'elaborado'
            AND EXISTS (SELECT 1 FROM usuarios_alcance ua WHERE ua.usuario_id = ${o}.id AND ua.alcance = ?) AND ${i.sql}))`,params:[a,a,...i.params]}}const gr=3*1024*1024,br=()=>new io(413,"demasiado_grande","El pedido es demasiado grande.");async function P(e){if(Number(e.req.header("Content-Length"))>gr)throw br();const o=await e.req.text().catch(()=>"");if(o.length>gr)throw br();try{const a=JSON.parse(o);if(!a||typeof a!="object")throw new Error;return a}catch{throw _("El pedido no tiene un JSON válido.")}}function H(e,o,{min:a=1,max:i=200,recortar:t=!0}={}){if(typeof e!="string")throw _(`Falta ${o}.`);const n=t?e.trim():e;if(n.length<a)throw _(a===1?`Falta ${o}.`:`${o} debe tener al menos ${a} caracteres.`);if(n.length>i)throw _(`${o} es demasiado largo (máximo ${i} caracteres).`);return n}function re(e,o,a=500){return e==null||e===""?null:H(e,o,{min:0,max:a})||null}function Uo(e,o,{min:a=0,max:i=1e6}={}){if(typeof e!="number"||!Number.isInteger(e))throw _(`${o} debe ser un número entero.`);if(e<a||e>i)throw _(`${o} debe estar entre ${li(a)} y ${li(i)}.`);return e}function Qt(e,o,{min:a=-1e6,max:i=1e6}={}){if(typeof e!="number"||!Number.isFinite(e))throw _(`${o} debe ser un número.`);if(e<a||e>i)throw _(`${o} debe estar entre ${li(a)} y ${li(i)}.`);return e}function qe(e,o){if(typeof e!="boolean")throw _(`${o} debe ser verdadero o falso.`);return e}function ua(e,o,a){if(typeof e!="string"||!o.includes(e))throw _(`${a} no es válido.`);return e}function qa(e,o){if(!Bu(e))throw _(`${o} debe ser una fecha AAAA-MM-DD.`);return e}function _e(e,o){return e==null||e===""?null:qa(e,o)}function Zt(e,o,{min:a=0,max:i=500}={}){if(!Array.isArray(e))throw _(`${o} debe ser una lista.`);if(e.length<a)throw _(`Falta ${o}.`);if(e.length>i)throw _(`${o} tiene demasiados elementos.`);return e}const wi=new ye,rp=e=>`(${e} = 'comedor' OR ${e} LIKE 'comedor-%')`;async function Fo(e){return(await O(e,`SELECT p.id, p.nombre, p.tipo, p.activo, p.orden,
            EXISTS (SELECT 1 FROM cajas c WHERE c.punto = p.id AND c.cerrada_en IS NULL) AS abierta
       FROM puntos_venta p ORDER BY p.orden, p.nombre`)).map(a=>({id:a.id,nombre:a.nombre,tipo:a.tipo,activo:!!a.activo,orden:a.orden,cajaAbierta:!!a.abierta}))}async function Ut(e,o){const a=(await Fo(e)).find(i=>i.id===o);if(!a)throw G("No se encontró ese punto de venta.");return a}async function en(e,o,a){const i=await Fo(e),t=o.rol==="vendedor"?i.filter(s=>o.puntos.includes(s.id)):i;if(typeof a=="string"&&a!==""){const s=i.find(d=>d.id===a);if(!s)throw _("Ese punto de venta no existe. Recargá la página.");if(!t.includes(s))throw oe(`Eso es de la caja ${s.nombre}.`);return s}const n=t.find(s=>s.activo)??t[0];if(!n)throw oe("Tu usuario no tiene ninguna caja asignada. Pedíselo al administrador.");return n}function Cs(e,o){if(e.rol==="vendedor"&&!e.puntos.includes(o.id))throw oe(`Eso es de la caja ${o.nombre}.`)}async function sp(e,o){const a=new Set((await Fo(e)).map(i=>i.id));if(!Array.isArray(o)||o.some(i=>typeof i!="string"||!a.has(i)))throw _("Elegí las cajas en las que vende.");return es([...new Set(o)])}wi.get("/puntos-venta",async e=>e.json(await Fo(e.env.DB)));const Ds=e=>e instanceof Error&&/UNIQUE/i.test(e.message)&&/puntos_venta/i.test(e.message),ys=e=>H(e,"el nombre de la caja",{max:40}).replace(/\s+/g," ");wi.post("/puntos-venta",Ro,async e=>{const o=e.env.DB,a=await P(e),i=ys(a.nombre);if(!Xu.includes(a.tipo))throw _("Elegí el tipo: Frente o Comedor.");const t=a.tipo,n=await Fo(o),s=new Set(n.map(E=>E.id));let d=2;for(;s.has(`${t}-${d}`);)d++;const u=s.has(t)?`${t}-${d}`:t,p=Math.max(0,...n.map(E=>E.orden))+1;try{await o.batch([S(o,"INSERT INTO puntos_venta (id, nombre, tipo, activo, orden, creado_en) VALUES (?, ?, ?, 1, ?, ?)",u,i,t,p,Y().fecha),ae(o,{tabla:"puntos_venta",registroId:u,accion:"crear",usuarioId:e.get("usuario").id,despues:{nombre:i,tipo:os[t]}})])}catch(E){throw Ds(E)?M("nombre_repetido",`Ya hay una caja «${i}».`):E}return e.json(await Ut(o,u))});wi.patch("/puntos-venta/:id",Ro,async e=>{const o=e.env.DB,a=await P(e),i=await Ut(o,e.req.param("id")),t=a.nombre===void 0?i.nombre:ys(a.nombre),n=a.activo===void 0?i.activo:qe(a.activo,"activo");if(!n&&i.cajaAbierta)throw M("caja_abierta",`La caja ${i.nombre} está abierta: cerrala antes de desactivarla.`);if(!n&&i.activo&&!(await Fo(o)).filter(d=>d.activo&&d.id!==i.id).length)throw M("ultimo_punto","Tiene que quedar al menos una caja activa.");try{await o.batch([S(o,"UPDATE puntos_venta SET nombre = ?, activo = ? WHERE id = ?",t,n?1:0,i.id),ae(o,{tabla:"puntos_venta",registroId:i.id,accion:n===i.activo?"editar":n?"activar":"desactivar",usuarioId:e.get("usuario").id,antes:{nombre:i.nombre,activo:i.activo},despues:{nombre:t,activo:n}})])}catch(s){throw Ds(s)?M("nombre_repetido",`Ya hay una caja «${t}».`):s}return e.json(await Ut(o,i.id))});class Ci{partes=[];params=[];si(o,a,...i){return o&&(this.partes.push(a),this.params.push(...i)),this}get where(){return this.partes.length?`WHERE ${this.partes.join(" AND ")}`:""}}const Pe=e=>e!=null&&e!=="",Lr=e=>Math.round(e*1e3)/1e3;function Us(e){return`${e.insumo} · ${e.codigo??e.proveedor}`}function Rr(e){const o=!!e.bloqueado,a=Lr(e.consumido??0),i=Math.max(0,Lr(e.cantidad-a));return{id:e.id,codigo:e.codigo??"",insumo:e.insumo,proveedor:e.proveedor,proveedorId:e.proveedor_id??null,fechaIngreso:e.fecha_ingreso,cantidad:e.cantidad,unidad:e.unidad,bloqueado:o,consumido:a,saldo:i,agotado:i<=0,disponible:!o&&i>0,descripcion:Us(e),creadoEn:e.creado_en,productoId:e.producto_id??null,compraId:e.compra_id??null}}const Sr=`SELECT mp.*, COALESCE((SELECT SUM(r.cantidad) FROM lote_mp_usos r WHERE r.lote_mp_id = mp.id), 0) AS consumido
    FROM lotes_mp mp`;async function Wa(e,o={}){if(o.ids)return o.ids.length?(await Re(e,o.ids,s=>`${Sr} WHERE mp.id IN (${s})`)).map(Rr).filter(s=>!o.disponibles||s.disponible).sort((s,d)=>d.fechaIngreso.localeCompare(s.fechaIngreso)||d.creadoEn.localeCompare(s.creadoEn)):[];const a=new Ci().si(!!o.disponibles,"mp.bloqueado = 0").si(Pe(o.productoId),"mp.producto_id = ?",o.productoId??null),i=o.productoId?"ORDER BY mp.fecha_ingreso, mp.creado_en":"ORDER BY mp.fecha_ingreso DESC, mp.creado_en DESC";return(await O(e,`${Sr} ${a.where} ${i}`,...a.params)).map(Rr).filter(n=>!o.disponibles||n.disponible)}async function Na(e,o={}){const a=`SELECT l.id, l.codigo, l.produccion_id, l.amasada, l.dia, l.sector,
      COALESCE((SELECT SUM(i.cocinado) FROM produccion_items i WHERE i.produccion_id = l.produccion_id), 0) AS horno,
      COALESCE((SELECT SUM(i.guardado) FROM produccion_items i WHERE i.produccion_id = l.produccion_id), 0) AS congelador,
      COALESCE((SELECT SUM(m.cantidad) FROM movimientos m WHERE m.sector = l.sector AND m.lote = l.codigo
         AND m.deposito_id IN (SELECT id FROM depositos WHERE tipo = 'almacen')), 0) AS stock
    FROM lotes_chipa l`,i="ORDER BY l.dia DESC, l.amasada DESC";let t;const n=o.ids?["l.id",o.ids]:o.codigos?["l.codigo",o.codigos]:o.produccionIds?["l.produccion_id",o.produccionIds]:null;if(n){const[u,p]=n;if(!p.length)return[];t=await Re(e,p,E=>`${a} WHERE ${u} IN (${E})`),t.sort((E,m)=>m.dia.localeCompare(E.dia)||m.amasada-E.amasada)}else{const u=new Ci().si(Pe(o.loteMpId),"l.produccion_id IN (SELECT produccion_id FROM lote_mp_usos WHERE lote_mp_id = ?)",o.loteMpId??null).si(Pe(o.desde),"l.dia >= ?",o.desde??null).si(Pe(o.hasta),"l.dia <= ?",o.hasta??null);t=await O(e,`${a} ${u.where} ${i}`,...u.params)}if(!t.length)return[];const s=t.map(u=>u.produccion_id).filter(u=>!!u),d=s.length?await Re(e,s,u=>`SELECT r.produccion_id, r.cantidad AS uso, mp.* FROM lote_mp_usos r JOIN lotes_mp mp ON mp.id = r.lote_mp_id
             WHERE r.produccion_id IN (${u}) ORDER BY mp.insumo, mp.fecha_ingreso`):[];return t.map(u=>({id:u.id,codigo:u.codigo,produccionId:u.produccion_id,amasada:u.amasada,dia:u.dia,horno:u.horno,congelador:u.congelador,stock:u.stock,sector:u.sector,lotesMP:d.filter(p=>p.produccion_id===u.produccion_id).map(p=>({id:p.id,descripcion:Us(p),cantidad:p.uso,unidad:p.unidad}))}))}function Ms(e){return new Ci().si(Pe(e.sector),"p.sector = ?",e.sector??null).si(Pe(e.desde),"p.dia >= ?",e.desde??null).si(Pe(e.hasta),"p.dia <= ?",e.hasta??null)}async function dp(e,o,a){const t=Ms(o),s=(await j(e,`SELECT COUNT(*) AS total FROM producciones p ${t.where}`,...t.params))?.total??0;return{registros:await Di(e,{...o,limite:50,offset:(a-1)*50}),total:s,paginas:Math.ceil(s/50)}}async function Di(e,o={}){const a=`SELECT p.id, p.sector, p.usuario_id, u.nombre AS usuario_nombre, p.fecha, p.dia, p.turno,
      p.corregido_por, c.nombre AS corregido_por_nombre, p.corregido_en, p.deposito_venta_id
    FROM producciones p JOIN usuarios u ON u.id = p.usuario_id LEFT JOIN usuarios c ON c.id = p.corregido_por`;let i;if(o.ids){if(!o.ids.length)return[];i=await Re(e,o.ids,u=>`${a} WHERE p.id IN (${u})`),i.sort((u,p)=>p.fecha.localeCompare(u.fecha))}else{const u=Ms(o);i=await O(e,`${a} ${u.where} ORDER BY p.fecha DESC, p.id DESC LIMIT ? OFFSET ?`,...u.params,o.limite??1e3,o.offset??0)}if(!i.length)return[];const t=i.map(u=>u.id),n=await Re(e,t,u=>`SELECT i.produccion_id, i.producto_id, pr.nombre, i.cocinado, i.guardado, i.deposito_id, i.deposito_venta_id
              FROM produccion_items i JOIN productos pr ON pr.id = i.producto_id
             WHERE i.produccion_id IN (${u}) ORDER BY pr.orden, pr.nombre`),s=await Re(e,t,u=>`SELECT m.produccion_id, m.producto_id, pr.nombre, pr.unidad, -SUM(m.cantidad) AS cantidad
              FROM movimientos m JOIN productos pr ON pr.id = m.producto_id
             WHERE m.produccion_id IN (${u}) AND m.tipo = 'produccion' AND m.deposito_id = 'materia_prima'
             GROUP BY m.produccion_id, m.producto_id ORDER BY pr.nombre`),d=i.length?await Na(e,{produccionIds:i.map(u=>u.id)}):[];return i.map(u=>({id:u.id,sector:u.sector,usuarioId:u.usuario_id,usuarioNombre:u.usuario_nombre,fecha:u.fecha,dia:u.dia,turno:u.turno,items:n.filter(p=>p.produccion_id===u.id).map(p=>({productoId:p.producto_id,productoNombre:p.nombre,cocinado:p.cocinado,guardado:p.guardado,depositoId:p.deposito_id,depositoVentaId:p.deposito_venta_id??u.deposito_venta_id})),lote:d.find(p=>p.produccionId===u.id)??null,materiaPrima:s.filter(p=>p.produccion_id===u.id&&p.cantidad>0).map(p=>({productoId:p.producto_id,productoNombre:p.nombre,cantidad:Math.round(p.cantidad*1e3)/1e3,unidad:p.unidad})),corregidoPor:u.corregido_por,corregidoPorNombre:u.corregido_por_nombre,corregidoEn:u.corregido_en,depositoVentaId:u.deposito_venta_id}))}const Or=e=>({id:e.id,sector:e.sector,productoId:e.producto_id,productoNombre:e.producto_nombre,unidad:e.unidad,lote:e.lote,tipo:e.tipo,cantidad:e.cantidad,depositoId:e.deposito_id,depositoNombre:e.deposito_nombre,motivo:e.motivo,sucursalId:e.sucursal_id,sucursalNombre:e.sucursal_nombre,envioId:e.envio_id,produccionId:e.produccion_id,usuarioId:e.usuario_id,usuarioNombre:e.usuario_nombre,fecha:e.fecha,dia:e.dia}),qs=`FROM movimientos m
    JOIN productos p ON p.id = m.producto_id
    JOIN usuarios u ON u.id = m.usuario_id
    JOIN depositos d ON d.id = m.deposito_id
    LEFT JOIN sucursales s ON s.id = m.sucursal_id`;function Fs(e){const o=e.tipos??[],a=e.sector?ws("p","u",e.sector):{sql:"",params:[]};return new Ci().si(Pe(e.sector),a.sql,...a.params).si(Pe(e.desde),"m.dia >= ?",e.desde??null).si(Pe(e.hasta),"m.dia <= ?",e.hasta??null).si(!!e.limiteEnvios,"(m.tipo <> 'envio' OR m.dia BETWEEN ? AND ?)",e.limiteEnvios?.desde??null,e.limiteEnvios?.hasta??null).si(Pe(e.sucursal),"m.sucursal_id = ?",e.sucursal??null).si(Pe(e.producto),"m.producto_id = ?",e.producto??null).si(o.length>0,`m.tipo IN (${o.map(()=>"?").join(", ")})`,...o).si(Pe(e.lote),"m.lote = ?",e.lote??null).si(Pe(e.deposito),"m.deposito_id = ?",e.deposito??null).si(!!e.sinEntradasDePares,"NOT (m.tipo IN ('salida_venta', 'transferencia') AND m.cantidad > 0)").si(Pe(e.envioId),"m.envio_id = ?",e.envioId??null).si(Pe(e.produccionId),"m.produccion_id = ?",e.produccionId??null)}async function cp(e,o,a){const t=Fs(o),n=await O(e,`SELECT p.unidad, COUNT(*) AS total,
    SUM(CASE WHEN m.tipo <> 'transferencia' AND m.cantidad < 0 THEN -m.cantidad ELSE 0 END) AS salieron,
    SUM(CASE WHEN m.tipo <> 'transferencia' AND m.cantidad > 0 THEN m.cantidad ELSE 0 END) AS entraron
    ${qs} ${t.where} GROUP BY p.unidad ORDER BY p.unidad`,...t.params),s=await Ta(e,{...o,limite:50,offset:(a-1)*50}),d=n.reduce((p,E)=>p+E.total,0),u=n.map(({unidad:p,salieron:E,entraron:m})=>({unidad:p,salieron:E,entraron:m}));return{registros:s,total:d,porUnidad:u,paginas:Math.ceil(d/50)}}async function Ta(e,o={}){const a=`SELECT m.id, m.sector, m.producto_id, p.nombre AS producto_nombre, p.unidad, m.lote, m.tipo, m.cantidad, m.deposito_id, d.nombre AS deposito_nombre, m.motivo,
      m.sucursal_id, s.nombre AS sucursal_nombre, m.envio_id, m.produccion_id, m.usuario_id, u.nombre AS usuario_nombre,
      m.fecha, m.dia
    ${qs}`;if(o.ids||o.lotes){const[n,s]=o.ids?["m.id",o.ids]:["m.lote",o.lotes];return s.length?(await Re(e,s,u=>`${a} WHERE ${n} IN (${u})`)).sort((u,p)=>p.fecha.localeCompare(u.fecha)).map(Or):[]}const i=Fs(o);return(await O(e,`${a} ${i.where} ORDER BY m.fecha DESC, m.id LIMIT ? OFFSET ?`,...i.params,o.limite??2e3,o.offset??0)).map(Or)}async function on(e,o=!1){const[a,i]=await Promise.all([O(e,`SELECT d.id, d.nombre, d.codigo, d.descripcion, d.sistema, d.activo, d.tipo, d.maquina_id, m.nombre AS maquina_nombre, m.temp_min, m.temp_max,
              l.fecha AS l_fecha, l.temperatura AS l_temperatura, l.estado AS l_estado, l.fuera_de_rango AS l_fuera, u.nombre AS l_usuario
         FROM depositos d
         LEFT JOIN maquinas m ON m.id = d.maquina_id
         LEFT JOIN lecturas l ON l.id = (SELECT x.id FROM lecturas x WHERE x.maquina_id = d.maquina_id ORDER BY x.fecha DESC, x.id LIMIT 1)
         LEFT JOIN usuarios u ON u.id = l.usuario_id
        WHERE d.borrado_en IS NULL AND (? OR d.id <> 'materia_prima')
        ORDER BY d.orden, d.nombre`,o?1:0),O(e,`SELECT dc.deposito_id, dc.categoria_id FROM deposito_categorias dc JOIN categorias c ON c.id = dc.categoria_id
        ORDER BY c.orden, c.nombre`)]);return a.map(t=>({id:t.id,nombre:t.nombre,codigo:t.codigo,descripcion:t.descripcion,sistema:!!t.sistema,activo:!!t.activo,tipo:t.tipo,maquina:t.maquina_id?{id:t.maquina_id,nombre:t.maquina_nombre??"",tempMin:t.temp_min,tempMax:t.temp_max,ultima:t.l_fecha?{fecha:t.l_fecha,temperatura:t.l_temperatura,estado:t.l_estado,fueraDeRango:!!t.l_fuera,usuarioNombre:t.l_usuario??""}:null}:null,categorias:t.tipo==="venta"?i.filter(n=>n.deposito_id===t.id).map(n=>n.categoria_id):[]}))}const to=new ye,up=["produccion","stock_inicial","salida_venta","envio","merma","vencimiento","ajuste","transferencia","compra","venta"],lp=["merma","vencimiento","ajuste","stock_inicial"],js=1e6,Hs=100,pp=40,Ve=e=>e==null||e==="";async function Lo(e,o,a,i="el depósito",t,n=!1){if(Ve(o)&&!a)throw _(`Elegí ${i}.`);const s=Ve(o)?a:H(o,i,{max:100}),d=await j(e,"SELECT id, nombre, activo, tipo FROM depositos WHERE id = ?",s);if(!d||d.id===Se.materiaPrima&&!n)throw _("Ese depósito no existe. Recargá la página y probá de nuevo.");if(!d.activo)throw _(`El depósito ${d.nombre} ya no existe. Elegí otro.`);if(t&&d.tipo!==t)throw _(t==="venta"?`«${d.nombre}» no es un depósito de venta. Elegí Venta frente o Venta comedor.`:`«${d.nombre}» no es un depósito frío. Elegí uno.`);return{id:d.id,nombre:d.nombre}}async function mp(e,o,a){const i=await j(e,`SELECT p.nombre, c.nombre AS categoria FROM productos p LEFT JOIN categorias c ON c.id = p.categoria_id
      WHERE p.id IN (SELECT value FROM json_each(?)) AND NOT EXISTS (
        SELECT 1 FROM deposito_categorias dc WHERE dc.deposito_id = ?
          AND dc.categoria_id = COALESCE(p.categoria_id, (SELECT id FROM categorias WHERE sistema = 1 ORDER BY orden LIMIT 1))
      ) LIMIT 1`,JSON.stringify(a),o.id);if(i)throw _(`«${o.nombre}» no recibe productos de la categoría ${i.categoria??"Otros"}, así que ${i.nombre} no va ahí. Elegí otro depósito, o pedile al administrador que sume esa categoría al depósito.`)}async function Ba(e){return(await j(e,"SELECT id FROM depositos WHERE tipo = 'almacen' AND activo = 1 AND id <> ? ORDER BY id = ? DESC, orden LIMIT 1",Se.materiaPrima,Se.frio))?.id??Se.frio}async function Ep(e,o){return!!(await j(e,"SELECT con_lotes FROM sectores WHERE id = ?",o))?.con_lotes}function yi(e,o="La cantidad"){if(Ve(e)||e===0)throw _("Cargá una cantidad mayor que cero.");if(typeof e!="number"||!Number.isInteger(e))throw _(`${o} tiene que ser un número entero.`);if(e<1)throw _("Cargá una cantidad mayor que cero.");if(e>js)throw _(`${o} es demasiado grande.`);return e}async function Ui(e,o,a){const i=[...new Set(o)],t=a?Ai("p",a):{sql:"1",params:[]};if(!i.length)return new Map;const n=await O(e,`SELECT p.id, p.sector, p.nombre, p.activo, p.sin_stock, p.tipo, CASE WHEN ${t.sql} THEN 1 ELSE 0 END AS del_sector
       FROM productos p WHERE p.id IN (SELECT value FROM json_each(?))`,...t.params,JSON.stringify(i));return new Map(n.map(s=>[s.id,s]))}function Mi(e,o,a=!1){const i=e.get(o);if(!i)throw _("Ese producto no existe. Recargá la página y probá de nuevo.");if(!i.del_sector)throw oe(`${i.nombre} no es de tu sector: lo mueve el sector que lo usa o el administrador.`);if(a&&i.tipo==="insumo_interno")throw _(`${i.nombre} es un insumo interno: no se vende ni se envía a sucursal.`);if(i.sin_stock)throw _(`${i.nombre} no lleva stock: solo se registran sus ventas.`);return i}const qi=(e,o)=>(Ve(o)||Ae(e,o),e.sector);function la(e){if(Ve(e))throw _("Elegí el producto.");return H(e,"el producto",{max:100})}function Fi(e,o,a,i){if(!o)return null;if(Ve(e)){if(i&&i.tipo!=="elaborado")return null;throw _(a)}if(typeof e!="string"||!e.trim())throw _(a);return H(e,"El lote",{max:pp}).toUpperCase()}async function _p(e,o,a,i,t){return(await j(e,`SELECT COALESCE(SUM(cantidad), 0) AS total FROM movimientos
      WHERE sector = ? AND producto_id = ? ${i===null?"":"AND lote = ?"} ${t?"AND deposito_id = ?":""}`,o,a,...i===null?[]:[i],...t?[t]:[]))?.total??0}const Ei=e=>e?` del lote ${e}`:"";async function ji(e,o,a){try{await e.batch(o)}catch(i){if(!Li(i))throw i;for(const t of a){const n=a.filter(d=>d.productoId===t.productoId&&d.deposito.id===t.deposito.id&&(t.lote===null||d.lote===t.lote)).reduce((d,u)=>d+u.sale,0),s=Math.max(0,await _p(e,t.sector,t.productoId,t.lote,t.deposito.id));if(n>s){const d=await j(e,"SELECT tipo FROM depositos WHERE id = ?",t.deposito.id),u=t.deposito.id===Se.materiaPrima?[]:await O(e,`SELECT d.nombre, SUM(m.cantidad) AS total FROM movimientos m JOIN depositos d ON d.id = m.deposito_id
            WHERE m.sector = ? AND m.producto_id = ? ${t.lote===null?"":"AND m.lote = ?"} AND m.deposito_id <> ?
              AND d.tipo = 'almacen' AND d.id <> '${Se.materiaPrima}'
            GROUP BY d.id HAVING SUM(m.cantidad) > 0 ORDER BY d.orden`,t.sector,t.productoId,...t.lote===null?[]:[t.lote],t.deposito.id),p=d?.tipo==="venta"?"pasalo a la venta con «Sacar para la venta»":"pasalo con «Transferir» en Depósitos",E=u.length?` En ${u.map(m=>`«${m.nombre}» hay ${ya(m.total)}`).join(" y en ")}: ${p} si querés usarlo.`:"";throw M("stock_insuficiente",(s===0?`No hay stock de ${t.nombre}${Ei(t.lote)} en «${t.deposito.nombre}».`:`No hay stock suficiente en «${t.deposito.nombre}»: de ${t.nombre}${Ei(t.lote)} hay ${ya(s)} y querés sacar ${ya(n)}.`)+E)}}throw M("stock_insuficiente","No hay stock suficiente para esa salida.")}}function pa(e,o){return S(e,`INSERT INTO movimientos (id, sector, producto_id, deposito_id, lote, tipo, cantidad, motivo, sucursal_id, envio_id, produccion_id,
                              compra_id, venta_id, usuario_id, fecha, dia)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,o.id,o.sector,o.productoId,o.depositoId,o.lote,o.tipo,o.cantidad,o.motivo,o.sucursalId??null,o.envioId??null,o.produccionId??null,o.compraId??null,o.ventaId??null,o.usuarioId,o.fecha,o.dia)}async function Hi(e,o){const a=new Map((await Ta(e,{ids:o})).map(i=>[i.id,i]));return o.map(i=>a.get(i)).filter(Boolean)}function Np(e){let o=e.lote_dia,a=e.amasada;if(!o){const i=/^[A-Z]{2}-(\d{2})(\d{2})(\d{2})-(\d+)$/i.exec(e.lote);i&&(o=`20${i[1]}-${i[2]}-${i[3]}`,a=Number(i[4]))}return{dia:o??e.primera_dia,amasada:a??0,primera:e.primera}}async function an(e,o,a){const i=await O(e,`SELECT m.producto_id, m.lote, m.deposito_id, SUM(m.cantidad) AS cantidad, MIN(m.dia) AS primera_dia, MIN(m.fecha) AS primera,
            (SELECT l.dia FROM lotes_chipa l WHERE l.codigo = m.lote) AS lote_dia,
            (SELECT l.amasada FROM lotes_chipa l WHERE l.codigo = m.lote) AS amasada
       FROM movimientos m
      WHERE m.sector = ? AND m.lote IS NOT NULL ${a?"AND m.producto_id = ?":""}
      GROUP BY m.producto_id, m.lote, m.deposito_id`,o,...a?[a]:[]),t=new Map;for(const n of i){const s=`${n.producto_id}|${n.lote}`,d=t.get(s)??{...n,cantidad:0,porDeposito:{}};d.cantidad+=n.cantidad,n.cantidad!==0&&(d.porDeposito[n.deposito_id]=n.cantidad),n.primera_dia<d.primera_dia&&(d.primera_dia=n.primera_dia),n.primera<d.primera&&(d.primera=n.primera),t.set(s,d)}return[...t.values()].filter(n=>n.cantidad>0).map(n=>({f:n,k:Np(n)})).sort((n,s)=>n.k.dia.localeCompare(s.k.dia)||n.k.amasada-s.k.amasada||n.k.primera.localeCompare(s.k.primera)||n.f.lote.localeCompare(s.f.lote)).map(({f:n})=>n)}async function Tp(e,o,a,i,t){const n=[];let s=t;for(const d of await an(e,o,a)){const u=d.porDeposito[i]??0;if(u<=0||s<=0)continue;const p=Math.min(u,s);n.push({lote:d.lote,cantidad:p}),s-=p}return s>0&&n.push({lote:null,cantidad:s}),n}async function Ps(e,o,a=new Map){const i=(await an(e,o.sector,o.productoId)).map(s=>({lote:s.lote,hay:(s.porDeposito[o.deposito.id]??0)-(a.get(`${o.productoId}|${s.lote}`)??0)})).filter(s=>s.hay>0);if(o.primero){const s=i.findIndex(d=>d.lote===o.primero);if(s<0)throw M("stock_insuficiente",`No hay stock de ${o.nombre} del lote ${o.primero} en «${o.deposito.nombre}».`);i.unshift(...i.splice(s,1))}const t=[];let n=o.cantidad;for(const s of i){if(n<=0)break;const d=Math.min(s.hay,n);t.push({lote:s.lote,cantidad:d}),n-=d}if(n>0){const s=o.cantidad-n;throw M("stock_insuficiente",s===0?`No hay stock de ${o.nombre} en «${o.deposito.nombre}».`:`No hay stock suficiente en «${o.deposito.nombre}»: de ${o.nombre} hay ${ya(s)} sumando todos los lotes y querés sacar ${ya(o.cantidad)}.`)}for(const s of t)a.set(`${o.productoId}|${s.lote}`,(a.get(`${o.productoId}|${s.lote}`)??0)+s.cantidad);return t}to.get("/stock",q("stock.ver"),async e=>{const o=e.env.DB,a=e.get("usuario"),i=e.req.query(),t=i.todos==="1"||Ve(i.sector)?null:Ae(a,i.sector),n=t?Ai("p",t):null,[s,d,u]=await Promise.all([O(o,`SELECT p.id, p.nombre, p.activo, p.sector, p.tipo, p.categoria_id, p.subcategoria, p.unidad
         FROM productos p JOIN sectores s ON s.id = p.sector
        WHERE p.sin_stock = 0 ${n?`AND ${n.sql}`:""}
        ORDER BY s.orden, p.orden, p.nombre`,...n?.params??[]),O(o,`SELECT m.producto_id, m.deposito_id, SUM(m.cantidad) AS total FROM movimientos m
        ${n?`JOIN productos p ON p.id = m.producto_id WHERE ${n.sql}`:""}
        GROUP BY m.producto_id, m.deposito_id HAVING SUM(m.cantidad) <> 0`,...n?.params??[]),O(o,`SELECT id FROM sectores WHERE con_lotes = 1 ${t?"AND id = ?":""}`,...t?[t]:[])]),p=(await Promise.all(u.map(m=>an(o,m.id)))).flat(),E=s.map(m=>{const f={};for(const T of d)T.producto_id===m.id&&(f[T.deposito_id]=T.total);return{p:m,porDeposito:f,total:Object.values(f).reduce((T,g)=>T+g,0)}}).filter(({p:m,porDeposito:f})=>m.activo||Object.keys(f).length>0).map(({p:m,porDeposito:f,total:T})=>({productoId:m.id,productoNombre:m.nombre,sector:m.sector,categoriaId:m.categoria_id,tipoProducto:m.tipo,subcategoria:m.subcategoria,unidad:m.unidad,activo:!!m.activo,total:T,porDeposito:f,lotes:p.filter(g=>g.producto_id===m.id).map(g=>({lote:g.lote,cantidad:g.cantidad,porDeposito:g.porDeposito}))}));return e.json(E)});to.get("/stock/caja",q("stock.ver_caja"),async e=>{const o=e.env.DB,a=(await en(o,e.get("usuario"),e.req.query("punto"))).tipo==="comedor"?Se.comedor:Se.venta,[i,t]=await Promise.all([j(o,"SELECT id, nombre FROM depositos WHERE id = ?",a),O(o,`SELECT * FROM (
         SELECT p.id, p.nombre, c.nombre AS categoria, p.unidad, s.orden AS so, p.orden AS po, p.activo,
                COALESCE((SELECT SUM(m.cantidad) FROM movimientos m WHERE m.producto_id = p.id AND m.deposito_id = ?), 0) AS cantidad,
                EXISTS (SELECT 1 FROM deposito_categorias dc WHERE dc.deposito_id = ?
                  AND dc.categoria_id = COALESCE(p.categoria_id, (SELECT id FROM categorias WHERE sistema = 1 ORDER BY orden LIMIT 1))) AS recibe
           FROM productos p JOIN sectores s ON s.id = p.sector LEFT JOIN categorias c ON c.id = p.categoria_id
          WHERE p.sin_stock = 0 AND p.tipo NOT IN ('materia_prima', 'insumo_interno')
       ) WHERE cantidad <> 0 OR (activo = 1 AND recibe)
       ORDER BY so, po, nombre`,a,a)]);return e.json({deposito:{id:a,nombre:i?.nombre??a},filas:t.map(n=>({productoId:n.id,productoNombre:n.nombre,categoria:n.categoria,unidad:n.unidad,cantidad:n.cantidad}))})});to.get("/stock/vendido",q("stock.ver"),async e=>{const o=e.req.query(),a=Y().dia,i=_e(o.desde,"La fecha desde")??a,t=_e(o.hasta,"La fecha hasta")??a;if(i>t)throw _("La fecha desde no puede ser posterior a la fecha hasta.");const n=await O(e.env.DB,`SELECT i.producto_id, p.nombre AS producto_nombre,
            CASE WHEN ${rp("k.punto")} THEN '${Se.comedor}' ELSE '${Se.venta}' END AS deposito_id,
            SUM(i.cantidad) AS cantidad
       FROM venta_items i JOIN ventas v ON v.id = i.venta_id JOIN cajas k ON k.id = v.caja_id JOIN productos p ON p.id = i.producto_id
      WHERE v.anulada_en IS NULL AND v.dia >= ? AND v.dia <= ?
      GROUP BY i.producto_id, deposito_id`,i,t);return e.json(n.map(s=>({productoId:s.producto_id,productoNombre:s.producto_nombre,depositoId:s.deposito_id,cantidad:s.cantidad})))});to.get("/envios",q("stock.ver"),async e=>{const o=e.req.query(),a=_e(o.desde,"La fecha desde"),i=_e(o.hasta,"La fecha hasta");if(a&&i&&a>i)throw _("La fecha desde no puede ser posterior a la fecha hasta.");const t=kt(e.get("usuario")),n=await O(e.env.DB,`SELECT m.sucursal_id, su.nombre AS sucursal_nombre, m.producto_id, p.nombre AS producto_nombre, -SUM(m.cantidad) AS cantidad,
            COUNT(DISTINCT m.envio_id) AS envios, MAX(m.dia) AS ultimo
       FROM movimientos m JOIN sucursales su ON su.id = m.sucursal_id JOIN productos p ON p.id = m.producto_id
      WHERE m.tipo = 'envio' ${a?"AND m.dia >= ?":""} ${i?"AND m.dia <= ?":""}
        ${t?"AND m.dia BETWEEN ? AND ?":""}
      GROUP BY m.sucursal_id, m.producto_id
      ORDER BY su.nombre, p.nombre`,...a?[a]:[],...i?[i]:[],...t?[t.desde,t.hasta]:[]);return e.json(n.map(s=>({sucursalId:s.sucursal_id,sucursalNombre:s.sucursal_nombre,productoId:s.producto_id,productoNombre:s.producto_nombre,cantidad:s.cantidad,envios:s.envios,ultimo:s.ultimo})))});to.post("/salidas",q("stock.mover"),async e=>{const o=e.env.DB,a=e.get("usuario"),i=await P(e),t=i.items!==void 0,n=t?i.items:[i];if(!Array.isArray(n)||!n.length||n.length>Hs)throw _("Revisá la lista de productos para sacar.");const s=n.map(h=>h&&typeof h=="object"?h:{}),d=s.map(h=>la(h.productoId));if(new Set(d).size!==d.length)throw _("Juntá las cantidades de cada producto en una sola fila.");const u=await Ui(o,d,qi(a,i.sector)),p=d.map(h=>Mi(u,h,!0)),E=await Lo(o,i.desde,t?null:await Ba(o),"de qué depósito sale","almacen"),m=await Lo(o,i.hacia,Se.venta,"a qué venta va","venta");await mp(o,m,d);const f=new Set((await O(o,"SELECT id FROM sectores WHERE con_lotes = 1")).map(h=>h.id)),{fecha:T,dia:g}=Y(),A=[],U=[],C=[];for(const[h,L]of p.entries()){const{sector:B,id:x,nombre:J}=L,V=s[h],K=f.has(B),k=K&&V.seguir===!0&&L.tipo==="elaborado",y=k&&Ve(V.lote)?null:Fi(V.lote,K,"Elegí de qué lote sale.",L),Z=yi(V.cantidad),ue=k?await Ps(o,{sector:B,productoId:x,nombre:J,deposito:E,cantidad:Z,primero:y}):[{lote:y,cantidad:Z}],ze={sector:B,productoId:x,tipo:"salida_venta",motivo:`De «${E.nombre}» a «${m.nombre}»`,usuarioId:a.id,fecha:T,dia:g};for(const[le,Ie]of ue.entries()){const $o=z();le===0&&C.push({id:$o,partes:ue}),A.push(pa(o,{...ze,lote:Ie.lote,id:$o,depositoId:E.id,cantidad:-Ie.cantidad}),pa(o,{...ze,lote:Ie.lote,id:z(),depositoId:m.id,cantidad:Ie.cantidad})),U.push({sector:B,productoId:x,nombre:J,lote:Ie.lote,deposito:E,sale:Ie.cantidad})}}if(await ji(o,A,U),t)return e.json({productos:C.length});const[D]=await Hi(o,[C[0].id]);return e.json({...D,partes:C[0].partes})});to.post("/envios",q("stock.mover"),async e=>{const o=e.env.DB,a=e.get("usuario"),i=await P(e),t=qi(a,i.sector);if(Ve(i.sucursalId))throw _("Elegí la sucursal.");const n=H(i.sucursalId,"la sucursal",{max:100}),s=await j(o,"SELECT nombre, activo FROM sucursales WHERE id = ?",n);if(!s)throw _("Esa sucursal no existe. Recargá la página y probá de nuevo.");if(!s.activo)throw _(`La sucursal ${s.nombre} está desactivada. Elegí otra.`);const d=await Lo(o,i.desde,await Ba(o),"de qué depósito sale","almacen");if(!Array.isArray(i.items)||i.items.length===0)throw _("Cargá al menos un producto para enviar.");if(i.items.length>Hs)throw _("Son demasiados productos en un solo envío.");const u=i.items.map(h=>h&&typeof h=="object"?h:{}),p=await Ui(o,u.map(h=>la(h.productoId)),t),E=new Set((await O(o,"SELECT id FROM sectores WHERE con_lotes = 1")).map(h=>h.id)),m=new Set,f=u.map(h=>{const L=la(h.productoId),B=Mi(p,L,!0),x=B.sector,J=E.has(x)&&h.seguir===!0&&B.tipo==="elaborado",V=J&&Ve(h.lote)?null:Fi(h.lote,E.has(x),`Elegí el lote de ${B.nombre}.`,B),K=yi(h.cantidad,`La cantidad de ${B.nombre}`),k=J?`${L}|*`:`${L}|${V??""}`;if(m.has(k))throw _(`${B.nombre}${J?"":Ei(V)} está repetido en el envío: juntá las cantidades en una sola línea.`);return m.add(k),{sector:x,productoId:L,nombre:B.nombre,lote:V,cantidad:K,seguir:J}}),T=new Map;for(const h of f)!h.seguir&&h.lote&&T.set(`${h.productoId}|${h.lote}`,(T.get(`${h.productoId}|${h.lote}`)??0)+h.cantidad);const g=[];for(const h of f){if(!h.seguir){g.push(h);continue}const L=await Ps(o,{...h,deposito:d,primero:h.lote},T);for(const B of L)g.push({...h,lote:B.lote,cantidad:B.cantidad})}const A=z(),{fecha:U,dia:C}=Y(),D=g.map(()=>z());return await ji(o,g.map((h,L)=>pa(o,{id:D[L],sector:h.sector,productoId:h.productoId,depositoId:d.id,lote:h.lote,tipo:"envio",cantidad:-h.cantidad,motivo:null,sucursalId:n,envioId:A,usuarioId:a.id,fecha:U,dia:C})),g.map(h=>({sector:h.sector,productoId:h.productoId,nombre:h.nombre,lote:h.lote,deposito:d,sale:h.cantidad}))),e.json({envioId:A,movimientos:await Hi(o,D)})});to.post("/ajustes",async(e,o)=>{if(!ce(e.get("usuario"),"stock.merma")&&!ce(e.get("usuario"),"stock.ajustar"))throw oe("Las mermas las registran el administrador y el supervisor.");await o()},async e=>{const o=e.env.DB,a=e.get("usuario"),i=await P(e);if(Ve(i.tipo))throw _("Elegí si es merma, vencimiento, ajuste o stock inicial.");const t=i.tipo==="consumo_interno";if(!t&&!lp.includes(i.tipo))throw _("El tipo de ajuste no es válido.");const n=t?"ajuste":i.tipo;if(!ce(a,n==="merma"||n==="vencimiento"?"stock.merma":"stock.ajustar"))throw oe("Los ajustes y el stock inicial los hace el administrador. Vos podés registrar mermas y vencimientos.");const d=i.items!==void 0,u=d?i.items:[i];if(!Array.isArray(u)||!u.length||u.length>1e3)throw _("Cargá entre 1 y 1.000 líneas.");const p=u.map(V=>{if(!V||typeof V!="object")throw _("Revisá los productos del ajuste.");return V}),E=await Ui(o,p.map(V=>la(V.productoId)),qi(a,i.sector)),m=new Set((await O(o,"SELECT id FROM sectores WHERE con_lotes = 1")).map(V=>V.id)),T=[...E.values()].some(V=>V.tipo==="insumo_interno")?await Lo(o,i.depositoId,null,"el almacén","almacen"):await Lo(o,i.depositoId,Ve(i.depositoId)?await Ba(o):null,"el depósito",void 0,!0),g=new Set,A=p.map(V=>{const K=la(V.productoId),k=Mi(E,K),{sector:y,nombre:Z}=k,ue=Fi(V.lote,m.has(y),`Indicá el lote de ${Z}.`,k),ze=JSON.stringify([K,ue]);if(g.has(ze))throw _(`${Z}${Ei(ue)} está repetido en el ajuste.`);g.add(ze);const le=t?V.cantidad:yi(V.cantidad);if(typeof le!="number"||!Number.isFinite(le)||le<=0||le>js||Math.round(le*1e3)/1e3!==le)throw _("Indicá una cantidad positiva con hasta tres decimales.");let Ie=n==="stock_inicial"?1:-1;if(t){if(k.tipo!=="insumo_interno")throw _("El consumo interno es solo para insumos internos.");if(V.sentido!==void 0||ue)throw _("El consumo interno siempre resta y no usa lote.")}else if(n==="ajuste"){if(V.sentido!==1&&V.sentido!==-1)throw _("Elegí si el ajuste suma o resta.");Ie=V.sentido}if(Ie>0&&(k.tipo==="materia_prima"||T.id===Se.materiaPrima))throw _(k.tipo==="materia_prima"?`${Z} es materia prima: solo entra al stock con la factura de compra del proveedor. Cargala en Compras.`:"Al depósito de materia prima solo se entra con la factura de compra del proveedor. Cargala en Compras.");return{id:z(),auditoria:z(),sector:y,productoId:K,nombre:Z,lote:ue,delta:Ie*le}});if(Ve(i.motivo)||typeof i.motivo=="string"&&!i.motivo.trim())throw _("Escribí el motivo.");const U=t?`Consumo interno: ${H(i.motivo,"El motivo",{max:280})}`:H(i.motivo,"El motivo",{max:300}),C=z(),{fecha:D,dia:h}=Y(),L=JSON.stringify(A),B=`WITH lineas AS (
    SELECT json_extract(value,'$.id') AS id, json_extract(value,'$.auditoria') AS auditoria,
           json_extract(value,'$.sector') AS sector, json_extract(value,'$.productoId') AS producto,
           json_extract(value,'$.nombre') AS nombre, json_extract(value,'$.lote') AS lote,
           json_extract(value,'$.delta') AS delta FROM json_each(?))`,x="'sector',sector,'productoId',producto,'producto',nombre,'lote',lote,'deposito',?";if(await ji(o,[S(o,`${B}, saldos AS (
      SELECT l.*, COALESCE((SELECT SUM(m.cantidad) FROM movimientos m WHERE m.deposito_id = ?
        AND m.sector = l.sector AND m.producto_id = l.producto
        AND (m.lote IS l.lote OR NOT EXISTS (SELECT 1 FROM sectores WHERE id = l.sector AND con_lotes = 1))), 0) AS saldo
      FROM lineas l)
      INSERT INTO auditoria (id, tabla, registro_id, accion, usuario_id, fecha, antes, despues)
      SELECT auditoria, 'movimientos', id, 'ajustar', ?, ?, json_object(${x},'stock',saldo),
             json_object(${x},'stock',saldo+delta,'tipo',?,'cantidad',delta,'motivo',?) FROM saldos`,L,T.id,a.id,D,T.nombre,T.nombre,n,U),S(o,`${B}
      INSERT INTO movimientos (id, sector, producto_id, deposito_id, lote, tipo, cantidad, motivo, usuario_id, fecha, dia, ajuste_id)
      SELECT id, sector, producto, ?, lote, ?, delta, ?, ?, ?, ?, ? FROM lineas`,L,T.id,n,U,a.id,D,h,C)],A.filter(V=>V.delta<0).map(V=>({...V,deposito:T,sale:-V.delta}))),d)return e.json({ajusteId:C,fecha:D});const[J]=await Hi(o,[A[0].id]);return e.json(J)});to.post("/transferencias",q("stock.mover"),async e=>{const o=e.env.DB,a=e.get("usuario"),i=await P(e),t=la(i.productoId),n=Mi(await Ui(o,[t],qi(a,i.sector)),t),s=n.sector,d=await Ep(o,s),u=Fi(i.lote,d,"Elegí de qué lote.",n),p=yi(i.cantidad),E=await Lo(o,i.desde,null,"de qué depósito sale"),m=await Lo(o,i.hacia,null,"a qué depósito va"),f=await O(o,"SELECT id, tipo FROM depositos WHERE id IN (?, ?)",E.id,m.id),T=h=>f.find(L=>L.id===h)?.tipo;if(T(E.id)==="venta")throw _(`Lo que está en «${E.nombre}» ya está a la venta: solo se vende o, si se perdió, se registra como merma.`);if(T(m.id)==="venta")throw _(`Para pasar a «${m.nombre}» usá «Sacar para la venta».`);if(E.id===m.id)throw _("El depósito de origen y el de destino son el mismo. Elegí otro destino.");const g=`De «${E.nombre}» a «${m.nombre}»`,A=[z(),z()],{fecha:U,dia:C}=Y(),D={sector:s,productoId:t,lote:u,tipo:"transferencia",motivo:g,usuarioId:a.id,fecha:U,dia:C};return await ji(o,[pa(o,{...D,id:A[0],depositoId:E.id,cantidad:-p}),pa(o,{...D,id:A[1],depositoId:m.id,cantidad:p})],[{sector:s,productoId:t,nombre:n.nombre,lote:u,deposito:E,sale:p}]),e.json(await Hi(o,A))});to.get("/movimientos/ajustes",q("historial.ver"),q("stock.merma"),async e=>{const o=H(e.req.query("deposito"),"el depósito",{max:100}),a=await O(e.env.DB,`WITH lineas AS (
    SELECT rowid AS fila, id, producto_id, usuario_id, fecha, tipo, motivo, lote, cantidad,
           COALESCE(ajuste_id, json_array(fecha, usuario_id, tipo, motivo, produccion_id, compra_id, venta_id)) AS bloque
    FROM movimientos WHERE deposito_id = ? AND tipo IN ('ajuste', 'merma', 'vencimiento', 'stock_inicial')
  ), ultimos AS (
    SELECT bloque, MAX(fecha) AS momento, MAX(fila) AS orden FROM lineas
    GROUP BY bloque ORDER BY momento DESC, orden DESC LIMIT 10
  )
  SELECT l.bloque, l.id, l.fecha, l.tipo, l.motivo, u.nombre AS usuarioNombre, l.producto_id AS productoId,
         p.nombre AS productoNombre, p.unidad, l.lote, l.cantidad
    FROM ultimos a JOIN lineas l ON l.bloque = a.bloque
    JOIN productos p ON p.id = l.producto_id JOIN usuarios u ON u.id = l.usuario_id
    ORDER BY a.momento DESC, a.orden DESC, l.fila`,o),i=pi(a,t=>t.bloque);return e.json([...i.values()].map(t=>{const{id:n,fecha:s,tipo:d,motivo:u,usuarioNombre:p}=t[0],E=t.map(({id:m,productoId:f,productoNombre:T,unidad:g,lote:A,cantidad:U})=>({id:m,productoId:f,productoNombre:T,unidad:g,lote:A,cantidad:U}));return{id:n,fecha:s,tipo:d,motivo:u,usuarioNombre:p,items:E}}))});to.get("/movimientos",q("historial.ver","El historial de salidas lo ven el administrador, el supervisor y cada sector."),async e=>{const o=e.req.query(),a=e.get("usuario"),i=o.todos==="1"&&!a.sector?null:Ae(a,o.todos==="1"?void 0:o.sector),t=_e(o.desde,"La fecha desde"),n=_e(o.hasta,"La fecha hasta");if(t&&n&&t>n)throw _("La fecha desde no puede ser posterior a la fecha hasta.");const s=(o.tipo??"").split(",").map(p=>p.trim()).filter(Boolean);for(const p of s)if(!up.includes(p))throw _("El tipo de movimiento no es válido.");const d=(p,E)=>{if(Ve(p))return null;if(p.length>100)throw _(`${E} no es válido.`);return p},u={sector:i,desde:t,hasta:n,limiteEnvios:kt(a),sucursal:d(o.sucursal,"La sucursal"),producto:d(o.producto,"El producto"),tipos:s,lote:d(o.lote,"El lote"),deposito:d(o.deposito,"El depósito"),sinEntradasDePares:!0};if(o.pagina!==void 0){const p=Uo(Number(o.pagina),"La página",{min:1});return e.json(await cp(e.env.DB,u,p))}return e.json(await Ta(e.env.DB,u))});const me=new ye,fp=100,vp=1e12,Ge=e=>e==null||e==="",co=e=>`Gs. ${Math.round(e).toLocaleString("es-PY")}`;function po(e,o,a=1){const i=o[0].toUpperCase()+o.slice(1);if(Ge(e))throw _(`Falta ${o}.`);if(typeof e!="number"||!Number.isInteger(e))throw _(`${i} tiene que ser un número entero de guaraníes.`);if(e<a)throw _(a>0?`${i} tiene que ser mayor que cero.`:`${i} no puede ser negativo.`);if(e>vp)throw _(`${i} es demasiado grande.`);return e}function Fa(e){if(Ge(e))throw _("Elegí el medio de pago.");if(!Go.includes(e))throw _("El medio de pago no es válido.");return e}const Ir=10;function _i(e){if(!Array.isArray(e)||e.length===0)throw _("Cargá al menos una parte del pago (medio e importe).");if(e.length>Ir)throw _(`Son demasiadas partes en un solo pago (como mucho ${Ir}).`);return e.map((o,a)=>{const i=o&&typeof o=="object"?o:{},t=e.length>1?` de la parte ${a+1}`:"",n=Fa(i.medio),s=po(i.importe,`el importe${t}`),d=xu[n]?re(i.banco,`El banco${t}`,60)??"":"";if(n==="cheque"&&!d)throw _(`Falta el banco del cheque${t}.`);const u=n==="cheque"?re(i.chequeNumero,`El número del cheque${t}`,30)??"":"";return{medio:n,importe:s,banco:d,chequeNumero:u}})}const $s=e=>e.reduce((o,a)=>a.importe>o.importe?a:o,e[0]).medio,tn=e=>e instanceof Error&&e.message.includes("CAJA_CERRADA"),Qo=()=>M("caja_cerrada","La caja está cerrada. Abrila para seguir."),nn=e=>e.dia<Y().dia;function Ws(e,o="vender hoy"){if(nn(e))throw M("caja_de_otro_dia",`Esta caja se abrió el ${lo(e.dia).slice(0,5)}. Cerrala y abrí una nueva para ${o}.`)}const So=e=>en(e.env.DB,e.get("usuario"),e.req.query("punto"));async function Yo(e,o){return j(e,"SELECT id, dia FROM cajas WHERE cerrada_en IS NULL AND punto = ? LIMIT 1",o)}async function Bs(e,o,a,i){if(!o)return[];if((await j(e,"SELECT c.cerrada_en FROM caja_movimientos m JOIN cajas c ON c.id = m.caja_id WHERE m.id = ?",o))?.cerrada_en)throw M("caja_cerrada","Ese movimiento salió de una caja que ya se cerró: no se puede anular. Cargá un ajuste en Ingresos y egresos.");return[S(e,"UPDATE caja_movimientos SET anulado_por = ?, anulado_en = ? WHERE id = ? AND anulado_en IS NULL",a,i,o)]}const hp=`SELECT c.id, c.punto, pv.nombre AS punto_nombre, a.nombre AS abierta_por_nombre, c.abierta_en, c.dia, c.fondo_inicial, z.nombre AS cerrada_por_nombre,
    c.cerrada_en, c.contado_efectivo, c.esperado_efectivo, c.diferencia, c.nota_cierre, c.revisada_en, r.nombre AS revisada_por_nombre, c.entregado_efectivo
  FROM cajas c JOIN usuarios a ON a.id = c.abierta_por LEFT JOIN usuarios z ON z.id = c.cerrada_por LEFT JOIN puntos_venta pv ON pv.id = c.punto
  LEFT JOIN usuarios r ON r.id = c.revisada_por`;async function gp(e,o){const a=o.map(d=>d.id),[i,t,n]=await Promise.all([Re(e,a,d=>`SELECT v.caja_id, p.medio, SUM(p.importe * p.signo) AS total
                FROM venta_pagos p JOIN ventas v ON v.id = p.venta_id
               WHERE v.anulada_en IS NULL AND v.caja_id IN (${d}) GROUP BY v.caja_id, p.medio`),Re(e,a,d=>`SELECT caja_id, SUM(CASE WHEN total > 0 THEN 1 ELSE 0 END) AS cantidad, SUM(CASE WHEN total > 0 THEN 0 ELSE 1 END) AS sin_cobro,
                     SUM(total) AS total FROM ventas
               WHERE anulada_en IS NULL AND caja_id IN (${d}) GROUP BY caja_id`),Re(e,a,d=>`SELECT caja_id, medio, tipo, SUM(importe) AS total FROM caja_movimientos
               WHERE anulado_en IS NULL AND caja_id IN (${d}) GROUP BY caja_id, medio, tipo`)]),s=new Map;for(const d of o){const u=Go.map(E=>{const m=i.find(g=>g.caja_id===d.id&&g.medio===E)?.total??0,f=n.find(g=>g.caja_id===d.id&&g.medio===E&&g.tipo==="ingreso")?.total??0,T=n.find(g=>g.caja_id===d.id&&g.medio===E&&g.tipo==="retiro")?.total??0;return{medio:E,ventas:m,ingresos:f,retiros:T,esperado:(E==="efectivo"?d.fondo_inicial:0)+m+f-T}}),p=t.find(E=>E.caja_id===d.id);s.set(d.id,{totales:u,cantidad:p?.cantidad??0,sinCobro:p?.sin_cobro??0,ventas:p?.total??0})}return s}async function Xa(e,o="",...a){const i=await O(e,`${hp} ${o} ORDER BY c.abierta_en DESC, c.id`,...a),t=await gp(e,i);return i.map(n=>{const s=t.get(n.id),d=s.totales.find(u=>u.medio==="efectivo").esperado;return{id:n.id,punto:n.punto,puntoNombre:n.punto_nombre??n.punto,tipo:Gt(n.punto),abierta:n.cerrada_en===null,abiertaPorNombre:n.abierta_por_nombre,abiertaEn:n.abierta_en,dia:n.dia,fondoInicial:n.fondo_inicial,cerradaPorNombre:n.cerrada_por_nombre,cerradaEn:n.cerrada_en,revisadaPorNombre:n.revisada_por_nombre,revisadaEn:n.revisada_en,entregadoEfectivo:n.entregado_efectivo,cantidadVentas:s.cantidad,ventasSinCobro:s.sinCobro,totalVentas:s.ventas,totales:s.totales.filter(u=>u.medio==="efectivo"||u.ventas||u.ingresos||u.retiros),esperadoEfectivo:n.esperado_efectivo??d,contadoEfectivo:n.contado_efectivo,diferencia:n.diferencia,notaCierre:n.nota_cierre}})}async function fa(e,o){const[a]=await Xa(e,"WHERE c.id = ?",o);if(!a)throw G("No se encontró esa caja.");const[i,t]=await Promise.all([O(e,`SELECT m.id, m.tipo, m.medio, m.importe, m.concepto, m.origen, u.nombre AS usuario_nombre, m.fecha, m.anulado_en, m.motivo_anulacion
         FROM caja_movimientos m JOIN usuarios u ON u.id = m.usuario_id WHERE m.caja_id = ? ORDER BY m.fecha DESC`,o),O(e,`SELECT a.id, u.nombre AS usuario_nombre, a.fecha, a.esperado, a.contado, a.diferencia, a.nota, a.es_cierre
         FROM arqueos a JOIN usuarios u ON u.id = a.usuario_id WHERE a.caja_id = ? ORDER BY a.fecha DESC`,o)]);return a.movimientos=i.map(n=>({id:n.id,tipo:n.tipo,medio:n.medio,importe:n.importe,concepto:n.concepto,origen:n.origen,usuarioNombre:n.usuario_nombre,fecha:n.fecha,anulado:n.anulado_en!==null,motivoAnulacion:n.motivo_anulacion})),a.arqueos=t.map(n=>({id:n.id,usuarioNombre:n.usuario_nombre,fecha:n.fecha,esperado:n.esperado,contado:n.contado,diferencia:n.diferencia,nota:n.nota,esCierre:!!n.es_cierre})),a}async function Xs(e,o){const a=await Yo(e,typeof o=="string"?o:o.id);if(!a)throw Qo();return a}async function bp(e,o){const a=await O(e,`SELECT m.nombre,
            COALESCE((SELECT SUM(i.subtotal) FROM mesa_items i WHERE i.cuenta_id = mc.id AND i.quitado_en IS NULL), 0) AS total,
            SUM(p.importe * p.signo) AS pagado
       FROM mesa_cuentas mc JOIN mesas m ON m.id = mc.mesa_id
       JOIN mesa_pagos p ON p.cuenta_id = mc.id AND p.anulado_en IS NULL
      WHERE mc.cerrada_en IS NULL AND p.caja_id = ?
      GROUP BY mc.id HAVING SUM(p.importe * p.signo) > 0
      ORDER BY m.orden, m.nombre`,o);if(a.length){const i=a.map(t=>t.nombre).join(", ");throw M("mesas_abiertas",a.length===1?`La ${i} tiene un pago parcial de ${co(a[0].pagado)} en esta caja. Cobrá el saldo de ${co(a[0].total-a[0].pagado)} o anulá el pago antes de cerrar.`:`No se puede cerrar la caja: ${a.length} mesas (${i}) siguen abiertas con pagos parciales cobrados en esta caja. Terminá de cobrarlas acá, o anulá esos pagos, antes de cerrar.`)}}const Pi="La caja la manejan los vendedores y el administrador.",rn="El dinero de la caja lo controla administración.";function sn(e,o){if(ce(e,"caja.arquear"))return o;const{id:a,punto:i,puntoNombre:t,tipo:n,abierta:s,abiertaPorNombre:d,abiertaEn:u,dia:p,cerradaPorNombre:E,cerradaEn:m,deOtroDia:f}=o;return{id:a,punto:i,puntoNombre:t,tipo:n,abierta:s,abiertaPorNombre:d,abiertaEn:u,dia:p,cerradaPorNombre:E,cerradaEn:m,deOtroDia:f}}me.get("/caja",q("caja.operar",Pi),async e=>{const o=await Yo(e.env.DB,(await So(e)).id);return e.json(o?sn(e.get("usuario"),{...await fa(e.env.DB,o.id),deOtroDia:nn(o)}):null)});me.post("/caja/abrir",q("caja.operar",Pi),async e=>{const o=e.env.DB,a=e.get("usuario"),i=await P(e),t=po(i.fondoInicial??0,"el fondo inicial",0),n=await So(e);if(!n.activo)throw M("punto_inactivo",`La caja ${n.nombre} está desactivada.`);if(await Yo(o,n.id))throw M("caja_abierta","La caja ya está abierta.");const s=z(),{fecha:d,dia:u}=Y();try{await o.batch([S(o,"INSERT INTO cajas (id, punto, abierta_por, abierta_en, dia, fondo_inicial) VALUES (?, ?, ?, ?, ?, ?)",s,n.id,a.id,d,u,t)])}catch(p){throw p instanceof Error&&/UNIQUE/i.test(p.message)?M("caja_abierta","La caja ya está abierta."):p}return e.json(sn(a,await fa(o,s)))});me.post("/caja/movimientos",q("caja.operar",Pi),()=>{throw oe("En la caja no se cargan ingresos ni retiros: los pagos se hacen desde administración.")});me.post("/caja/movimientos/:id/anular",q("caja.arquear",rn),async e=>{const o=e.env.DB,a=e.get("usuario"),i=await j(o,`SELECT m.caja_id, m.origen, m.anulado_en, c.cerrada_en, c.punto, pv.nombre AS punto_nombre
       FROM caja_movimientos m JOIN cajas c ON c.id = m.caja_id LEFT JOIN puntos_venta pv ON pv.id = c.punto WHERE m.id = ?`,e.req.param("id"));if(!i)throw G("No se encontró ese movimiento.");if(Cs(a,{id:i.punto,nombre:i.punto_nombre??i.punto}),i.origen!=="manual")throw M("movimiento_automatico","Ese movimiento viene de otro módulo: anulalo desde ahí (pago a proveedor o Ingresos y egresos).");if(i.cerrada_en)throw Qo();if(i.anulado_en)throw M("ya_anulado","Ese movimiento ya está anulado.");const t=H((await P(e)).motivo,"el motivo",{max:300});return await o.batch([S(o,"UPDATE caja_movimientos SET anulado_por = ?, anulado_en = ?, motivo_anulacion = ? WHERE id = ? AND anulado_en IS NULL",a.id,Y().fecha,t,e.req.param("id"))]),e.json(await fa(o,i.caja_id))});async function xs(e,o,a,i,t){const n=await Xs(e,o);if(Ge(i.contado))throw _("Cargá cuánto efectivo contaste.");const s=po(i.contado,"el efectivo contado",0);t&&o.tipo==="comedor"&&await bp(e,n.id);const d=re(i.nota,"La nota",300)??"",[u]=await Xa(e,"WHERE c.id = ?",n.id),p=u.esperadoEfectivo;if(t&&(i.cajaId!==void 0&&i.cajaId!==n.id||i.esperadoEfectivo!==void 0&&i.esperadoEfectivo!==p))throw M("caja_modificada","La caja cambió. Actualizá los datos y revisá el cierre.");const E=s-p,{fecha:m}=Y(),f=[S(e,"INSERT INTO arqueos (id, caja_id, usuario_id, fecha, esperado, contado, diferencia, nota, es_cierre) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",z(),n.id,a,m,p,s,E,d,t)];t&&f.push(S(e,`UPDATE cajas SET cerrada_por = ?, cerrada_en = ?, esperado_efectivo = ?, contado_efectivo = ?, diferencia = ?, resumen_cierre = ?, nota_cierre = ?
          WHERE id = ? AND cerrada_en IS NULL`,a,m,p,s,E,JSON.stringify(u.totales),d,n.id),ae(e,{tabla:"cajas",registroId:n.id,accion:"cerrar",usuarioId:a,antes:u,despues:{esperado:p,contado:s,diferencia:E,nota:d}}));try{await e.batch(f)}catch(T){throw tn(T)?Qo():T}return fa(e,n.id)}me.post("/caja/arqueos",q("caja.arquear",rn),async e=>e.json(await xs(e.env.DB,await So(e),e.get("usuario").id,await P(e),!1)));me.post("/caja/cerrar",q("caja.operar",Pi),async e=>{const o=e.get("usuario"),a=await So(e),i=await P(e),t=ce(o,"caja.arquear")?i:{cajaId:i.cajaId,contado:i.contado};return e.json(sn(o,await xs(e.env.DB,a,o.id,t,!0)))});me.get("/cajas",q("reportes.detallados","El historial de cajas lo ve el administrador."),async e=>{const o=e.req.query(),a=_e(o.desde,"La fecha desde"),i=_e(o.hasta,"La fecha hasta"),t=[],n=[];if(a&&(t.push("c.dia >= ?"),n.push(a)),i&&(t.push("c.dia <= ?"),n.push(i)),a&&i&&a>i)throw _("La fecha desde no puede ser posterior a la fecha hasta.");return o.cerradas==="1"&&t.push("c.cerrada_en IS NOT NULL"),o.punto&&(t.push("c.punto = ?"),n.push(o.punto)),e.json(await Xa(e.env.DB,t.length?`WHERE ${t.join(" AND ")}`:"",...n))});me.patch("/cajas/:id/revision",q("caja.revisar"),async e=>{const o=await P(e),{revisada:a}=o;if(typeof a!="boolean")throw _("Indicá el estado de revisión.");const i=a?po(o.entregado,"el efectivo entregado",0):null,t=e.env.DB,n=e.req.param("id"),s=e.get("usuario").id,[d]=await Xa(t,"WHERE c.id = ?",n);if(!d)throw G("No se encontró esa caja.");if(d.abierta)throw M("caja_abierta","La caja todavía está abierta.");const u=`id = ? AND cerrada_en IS NOT NULL AND revisada_en IS ${a?"":"NOT "}NULL`,[,p]=await t.batch([Jt(t,{tabla:"cajas",registroId:n,usuarioId:s,accion:a?"revisar":"pendiente",antes:{puntoNombre:d.puntoNombre,dia:d.dia,revisada:!a,declarado:d.contadoEfectivo,entregado:d.entregadoEfectivo},despues:{revisada:a,entregado:i}},`SELECT 1 FROM cajas WHERE ${u}`,n),S(t,`UPDATE cajas SET revisada_por = ?, revisada_en = ?, entregado_efectivo = ? WHERE ${u}`,a?s:null,a?Y().fecha:null,i,n)]);if(!p.meta.changes)throw M("revision_modificada","El estado de revisión ya cambió.");return e.json(await fa(t,n))});me.get("/cajas/:id",q("caja.arquear",rn),async e=>e.json(await fa(e.env.DB,e.req.param("id"))));async function Lp(e,o){const a=(await Fo(e)).filter(s=>o.rol!=="vendedor"||o.puntos.includes(s.id)),i=a.length>1,t=Y().dia,n=[];for(const s of a){const d=await Yo(e,s.id);if(!d||d.dia>=t)continue;const u=i?`La caja ${s.nombre}`:"La caja";n.push({tipo:"caja_sin_cerrar",sector:null,texto:`${u} está abierta desde el ${lo(d.dia)}: cerrala.`,enlace:i&&s.id!==a[0].id?`/caja?punto=${encodeURIComponent(s.id)}`:"/caja"})}return n}const Ar=e=>`CASE p.tipo WHEN 'materia_prima' THEN '${Se.materiaPrima}' ELSE '${e==="comedor"?Se.comedor:Se.venta}' END`,Vs=e=>e==="comedor"?"p.precio_comedor":"p.precio_venta",zs=e=>`SELECT p.id, p.codigo, p.nombre, p.sector, s.nombre AS sector_nombre, ${Vs(e)} AS precio_venta, p.precio_mayorista, p.iva, p.activo, s.con_lotes, p.sin_stock, p.por_kilo,
    ${Ar(e)} AS deposito_id,
    ${e==="comedor"?"1":"p.por_kilo = 0"} AS en_esta_caja,
    p.categoria_id, p.imagen_clave, (SELECT nombre FROM categorias WHERE id = p.categoria_id) AS categoria,
    COALESCE((SELECT SUM(m.cantidad) FROM movimientos m WHERE m.sector = p.sector AND m.producto_id = p.id AND m.deposito_id = ${Ar(e)}), 0) AS stock
  FROM productos p JOIN sectores s ON s.id = p.sector`;async function dn(e,o,a){return new Map((await Re(e,a,i=>`${zs(o)} WHERE p.id IN (${i})`)).map(i=>[i.id,i]))}function ks(e,o){if(!e.activo)throw _(`${e.nombre} está desactivado.`);if(o==="frente"&&e.por_kilo)throw _(`${e.nombre} se cobra por kilo en la caja del comedor.`);if(e.precio_venta===null)throw _(`${e.nombre} no tiene precio para las cajas del ${os[o].toLowerCase()}, así que no se vende acá. Pedile al administrador que lo cargue en Productos.`)}function Gs(e){if(typeof e!="number"||!Number.isInteger(e)||e<=0)throw _("Escribí el peso que marca la balanza, en gramos (por ejemplo 452) o en kilos (0,452).");if(e>rl)throw _(`Un plato de ${(e/1e3).toLocaleString("es-PY")} kg es demasiado. Revisá el peso (¿un cero de más?).`);return e}async function Ys(e,o){const a=o.lineas.reduce((s,d)=>s+d.subtotal,0),i=a-o.descuento,t=new Map;for(const s of o.lineas){if(s.p.sin_stock||s.pesoGramos!==null)continue;const d=t.get(s.p.id)??{p:s.p,cantidad:0};d.cantidad+=s.cantidad,t.set(s.p.id,d)}const n=(await Promise.all([...t.values()].map(async s=>(s.p.con_lotes?await Tp(e,s.p.sector,s.p.id,s.p.deposito_id,s.cantidad):[{lote:null,cantidad:s.cantidad}]).map(d=>({p:s.p,...d}))))).flat();return[S(e,`INSERT INTO ventas (id, numero, caja_id, cliente_nombre, cliente_ruc, cliente_direccion, subtotal, descuento, motivo_descuento, total, medio, recibido, usuario_id, fecha, dia)
       VALUES (?, (SELECT COALESCE(MAX(numero), 0) + 1 FROM ventas), ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,o.id,o.cajaId,o.cliente.nombre,o.cliente.ruc,o.cliente.direccion,a,o.descuento,o.motivoDescuento,i,o.medio,o.recibido,o.usuarioId,o.fecha,o.dia),...o.partes.map((s,d)=>S(e,"INSERT INTO venta_pagos (id, venta_id, orden, medio, importe, signo, banco, cheque_numero) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",z(),o.id,d,s.medio,Math.abs(s.importe),Math.sign(s.importe),s.banco,s.chequeNumero)),...o.lineas.map((s,d)=>S(e,"INSERT INTO venta_items (id, venta_id, orden, producto_id, nombre, cantidad, precio_unitario, subtotal, iva, peso_gramos, comensal) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",z(),o.id,d,s.p.id,s.nombre??s.p.nombre,s.cantidad,s.precioUnitario,s.subtotal,s.iva??s.p.iva,s.pesoGramos,s.comensal)),...n.map(s=>pa(e,{id:z(),sector:s.p.sector,productoId:s.p.id,depositoId:s.p.deposito_id,lote:s.lote,tipo:"venta",cantidad:-s.cantidad,motivo:"Venta en caja",ventaId:o.id,usuarioId:o.usuarioId,fecha:o.fecha,dia:o.dia}))]}function Ks(e,o){const a=Ge(e.descuento)?0:po(e.descuento,"el descuento",0);if(a>o)throw _("El descuento no puede ser mayor que el total.");const i=o-a,t=re(e.motivoDescuento,"El motivo del descuento",200)??"";if(i===0&&!t)throw _("Una venta de Gs. 0 necesita un motivo (por ejemplo, «cortesía de la casa»).");if(a>0&&!t)throw _("Escribí el motivo del descuento.");return{descuento:a,motivoDescuento:t,total:i}}function Js(e,o){if(o===0){if(!(e.pagos===void 0||Array.isArray(e.pagos)&&e.pagos.length===0)||(e.recibido??0)!==0||e.vuelto!==void 0&&e.vuelto!==0)throw _("Una venta de Gs. 0 no admite pagos, dinero recibido ni vuelto. Revisá la cuenta.");return{partes:[],medio:Ge(e.medio)?"efectivo":Fa(e.medio),recibido:null}}const a=Ge(e.pagos)?_i([{medio:Fa(e.medio),importe:o}]):_i(e.pagos),i=a.reduce((p,E)=>p+E.importe,0),t=i-o;if(t<0)throw _(`Las partes del cobro suman ${co(i)}: faltan ${co(-t)} para el total (${co(o)}).`);const n=$s(a),s=a.filter(p=>p.medio==="efectivo").reduce((p,E)=>p+E.importe,0),d=Ge(e.vuelto)?null:po(e.vuelto,"el vuelto",0);let u=null;if((s>0||d)&&!Ge(e.recibido)){u=po(e.recibido,"lo que entregó el cliente",0);const p=s===o?"el total":"la parte en efectivo";if(u<s)throw _(`Lo que entregó el cliente (${co(u)}) no alcanza para ${p} (${co(s)}).`)}if(t>0&&(s>0||d===null))throw _(`Las partes del cobro suman ${co(i)}: pasan el total (${co(o)}) por ${co(t)}.`);if(d!==null&&d!==(u??s)-s+t)throw _("El vuelto no coincide con el cobro. Revisá el total y los importes.");return t>0&&(u??=0,a.push({medio:"efectivo",importe:-t,banco:"",chequeNumero:""})),{partes:a,medio:n,recibido:u}}const Qs=e=>({nombre:re(e.clienteNombre,"El nombre del cliente",120)??"",ruc:re(e.clienteRuc,"El RUC o CI del cliente",30)??"",direccion:re(e.clienteDireccion,"La dirección del cliente",120)??""}),Zs=async(e,o)=>{const a=e.get("usuario");if(!ce(a,"ventas.registrar")&&!ce(a,"reportes.detallados"))throw oe();await o()};me.get("/ventas/productos",q("ventas.registrar"),async e=>{const{tipo:o}=await So(e),a=await O(e.env.DB,`${zs(o)} WHERE p.activo = 1 AND ${Vs(o)} IS NOT NULL AND en_esta_caja ORDER BY s.orden, p.orden, p.nombre`);return e.json(a.map(i=>({id:i.id,codigo:i.codigo,nombre:i.nombre,sector:i.sector,sectorNombre:i.sector_nombre,precio:i.precio_venta,iva:i.iva,categoriaId:i.categoria_id,imagen:i.imagen_clave,stock:i.stock,sinStock:!!i.sin_stock,porKilo:!!i.por_kilo})))});async function ed(e){const o=await So(e);if(!o.activo)throw oe("Solo para cajas activas.");return o.id}const Mt="replace(replace(replace(v.cliente_ruc, '-', ''), '.', ''), ' ', '')";function cn(e){const o=H(e,"el RUC o CI",{max:30}),a=o.replace(/[. -]/g,"");if(!/^\d+$/.test(a))throw _("RUC o CI inválido.");if(a==="1")throw M("documento_reservado","El RUC 1 está reservado para Varios.");return{ruc:o,documento:a}}function od(e){const o=H(e.nombre,"el nombre",{max:120}),a=re(e.direccion,"La dirección",120)??"";return{nombre:o,direccion:a,...cn(e.ruc)}}const ad=()=>M("cliente_duplicado","El RUC o CI ya está registrado.");function id(e,o){if(!("mayorista"in o))return null;if(!ce(e.get("usuario"),"clientes.mayorista"))throw oe("La tarifa la asigna Administración.");if(typeof o.mayorista!="boolean")throw _("Indicá si el cliente es mayorista.");return Number(o.mayorista)}const td=`(EXISTS (SELECT 1 FROM clientes_retirados WHERE documento = ?)
  OR NOT EXISTS (SELECT 1 FROM ventas v
    WHERE v.anulada_en IS NULL AND v.cliente_nombre <> '' AND ${Mt} = ?))`;async function nd(e){const o=await ed(e),a=await P(e),i=id(e,a)??0,{nombre:t,ruc:n,documento:s,direccion:d}=od(a);if(!(await mo(e.env.DB,`
    INSERT INTO clientes (documento, nombre, ruc, direccion, punto, usuario_id, creado_en, mayorista)
    SELECT ?, ?, ?, ?, ?, ?, ?, ? WHERE ${td} ON CONFLICT(documento) DO NOTHING`,s,t,n,d,o,e.get("usuario").id,Y().fecha,i,s,s)).meta.changes)throw ad();return e.json({nombre:t,ruc:n,direccion:d})}me.post("/ventas/clientes/nuevo",q("ventas.registrar"),nd);me.post("/clientes",q("clientes.gestionar"),nd);me.patch("/clientes",q("clientes.gestionar"),async e=>{const o=await P(e),a=id(e,o),i=cn(o.rucAnterior).documento,{nombre:t,ruc:n,documento:s,direccion:d}=od(o),u=i===s||ce(e.get("usuario"),"clientes.mayorista");if(!(await mo(e.env.DB,`
    UPDATE clientes SET nombre = ?, ruc = ?, documento = ?, direccion = ?, mayorista = coalesce(?, mayorista)
    WHERE documento = ? AND (? OR mayorista = 0)
      AND (documento = ? OR (NOT EXISTS (SELECT 1 FROM clientes WHERE documento = ?) AND ${td}))`,t,n,s,d,a,i,u,s,s,s,s)).meta.changes){const E=await j(e.env.DB,"SELECT mayorista FROM clientes WHERE documento = ?",i);throw E?!u&&E.mayorista?oe("Pedile a Administración que cambie este RUC o CI."):ad():G("No se encontró ese cliente.")}return e.json({nombre:t,ruc:n,direccion:d})});me.delete("/clientes",q("clientes.gestionar"),async e=>{const{documento:o}=cn((await P(e)).ruc);if(!(await mo(e.env.DB,"DELETE FROM clientes WHERE documento = ?",o)).meta.changes)throw G("No se encontró ese cliente.");return e.json({borrado:!0})});const un=[..."áéíóúüñÁÉÍÓÚÜÑ"].reduce((e,o)=>`replace(${e}, '${o}', '${o.normalize("NFD")[0]}')`,"nombre");me.get("/clientes",q("clientes.gestionar"),async e=>{const o=ce(e.get("usuario"),"clientes.mayorista"),a=await O(e.env.DB,`
    SELECT nombre, ruc, direccion, punto, mayorista FROM clientes ORDER BY lower(${un}), documento`);return e.json(a.map(({mayorista:i,...t})=>o?{...t,mayorista:!!i}:t))});me.post("/clientes/buscar",q("clientes.mayorista"),async e=>{const o=H((await P(e)).buscar,"la búsqueda",{max:150}).normalize("NFD").replace(new RegExp("\\p{M}","gu"),"").toLowerCase().replace(/[.\-]/g,"");if(o.length<2)return e.json([]);const a=await O(e.env.DB,`
    SELECT nombre, ruc, mayorista FROM clientes
    WHERE instr(lower(${un}), ?) OR instr(documento, ?)
    ORDER BY nombre, documento LIMIT 25`,o,o.replace(/ /g,"")||"-");return e.json(a.map(i=>({...i,mayorista:!!i.mayorista})))});me.patch("/clientes/mayorista",q("clientes.mayorista"),async e=>{const o=await P(e),a=H(o.ruc,"el RUC o CI",{max:30}).replace(/[. -]/g,"");if(typeof o.mayorista!="boolean")throw _("Indicá si el cliente es mayorista.");if(!(await mo(e.env.DB,"UPDATE clientes SET mayorista = ? WHERE documento = ?",Number(o.mayorista),a)).meta.changes)throw G("No se encontró ese cliente.");return e.json({mayorista:o.mayorista})});me.post("/ventas/clientes",q("ventas.registrar"),async e=>{const o=await ed(e),i=(re((await P(e)).buscar,"La búsqueda",150)??"").normalize("NFD").replace(new RegExp("\\p{M}","gu"),"").toLowerCase().replace(/[.\-]/g,"").split(/\s+/).filter(Boolean);if(i.join("").length<2)return e.json([]);const t=await O(e.env.DB,`
    WITH datos AS (
      SELECT nombre, ruc, direccion, documento, 1 AS registrado, 0 AS numero FROM clientes WHERE punto = ?
      UNION ALL
      SELECT v.cliente_nombre, v.cliente_ruc, v.cliente_direccion, ${Mt}, 0, v.numero
      FROM ventas v JOIN cajas k ON k.id = v.caja_id
      WHERE k.punto = ? AND v.anulada_en IS NULL AND v.cliente_nombre <> ''
        AND (lower(v.cliente_nombre) <> 'varios' OR v.cliente_ruc <> '')
        AND NOT EXISTS (SELECT 1 FROM clientes_retirados r WHERE r.documento = ${Mt})
    ), ultimos AS (
      SELECT *, lower(${un}) AS nombre_busca, row_number() OVER (
        PARTITION BY coalesce(nullif(documento, ''), 'nombre:' || nombre || direccion)
        ORDER BY registrado DESC, numero DESC
      ) AS fila FROM datos
    )
    SELECT nombre, ruc, direccion FROM ultimos WHERE fila = 1 AND documento <> '1'
      AND ${i.map(()=>"instr(nombre_busca || ' ' || documento, ?) > 0").join(" AND ")}
    ORDER BY registrado DESC, numero DESC, nombre LIMIT 12`,o,o,...i);return e.json(t)});const Rp=`SELECT v.id, v.numero, v.caja_id, k.cerrada_en IS NOT NULL AS caja_cerrada, v.cliente_nombre, v.cliente_ruc, v.cliente_direccion, v.subtotal, v.descuento, v.motivo_descuento, v.total, v.medio, v.recibido,
    v.usuario_id, u.nombre AS usuario_nombre, k.punto, pv.nombre AS punto_nombre, v.fecha, v.dia, v.anulada_en, v.motivo_anulacion,
    (SELECT me.nombre FROM mesa_cuentas mc JOIN mesas me ON me.id = mc.mesa_id WHERE mc.venta_id = v.id) AS mesa
  FROM ventas v JOIN usuarios u ON u.id = v.usuario_id JOIN cajas k ON k.id = v.caja_id LEFT JOIN puntos_venta pv ON pv.id = k.punto`,ln=(e,o)=>`${e}-${String(o).padStart(7,"0")}`;async function rd(e,o="",...a){const i=await O(e,`${Rp} ${o} ORDER BY v.numero DESC`,...a),t=i.map(m=>m.id),[n,s,d]=await Promise.all([Re(e,t,m=>`SELECT i.venta_id, i.producto_id, i.nombre, i.cantidad, i.precio_unitario, i.subtotal, i.iva, p.codigo, i.peso_gramos, i.comensal
        FROM venta_items i LEFT JOIN productos p ON p.id = i.producto_id WHERE i.venta_id IN (${m}) ORDER BY i.orden`),Re(e,t,m=>`${Mp} WHERE venta_id IN (${m})`),Re(e,t,m=>`SELECT venta_id, medio, importe * signo AS importe, banco, cheque_numero FROM venta_pagos WHERE venta_id IN (${m}) ORDER BY venta_id, orden`)]),u=pi(n,m=>m.venta_id),p=pi(d,m=>m.venta_id),E=new Map(s.map(m=>[m.venta_id,m]));return i.map(m=>{const f=E.get(m.id),T=p.get(m.id)??[];return{id:m.id,numero:m.numero,cajaId:m.caja_id,cajaCerrada:!!m.caja_cerrada,clienteNombre:m.cliente_nombre,clienteRuc:m.cliente_ruc,clienteDireccion:m.cliente_direccion,subtotal:m.subtotal,descuento:m.descuento,motivoDescuento:m.motivo_descuento,total:m.total,medio:m.medio,pagos:T.map(g=>({medio:g.medio,importe:g.importe,banco:g.banco,chequeNumero:g.cheque_numero})),recibido:m.recibido,vuelto:m.recibido!==null?m.recibido-(T.length?T.filter(g=>g.medio==="efectivo").reduce((g,A)=>g+A.importe,0):m.total):null,usuarioId:m.usuario_id,usuarioNombre:m.usuario_nombre,punto:m.punto,puntoNombre:m.punto_nombre??m.punto,fecha:m.fecha,dia:m.dia,anulada:m.anulada_en!==null,anuladaEn:m.anulada_en,motivoAnulacion:m.motivo_anulacion,mesa:m.mesa,items:(u.get(m.id)??[]).map(g=>({productoId:g.producto_id,nombre:g.nombre,cantidad:g.cantidad,precioUnitario:g.precio_unitario,subtotal:g.subtotal,iva:g.iva,codigo:g.codigo??"",pesoGramos:g.peso_gramos,comensal:g.comensal})),factura:f?Nd(f):null}})}async function Mo(e,o){const[a]=await rd(e,"WHERE v.id = ?",o);if(!a)throw G("No se encontró esa venta.");return a}me.get("/ventas",Zs,async e=>{const o=e.req.query(),a=e.env.DB,i=e.get("usuario"),t=ce(i,"reportes.detallados"),n=[],s=[];let d=null;if(t)Ge(o.caja)||(n.push("v.caja_id = ?"),s.push(H(o.caja,"la caja",{max:100})));else{const m=await So(e),f=await Yo(a,m.id);if(!f)return e.json([]);d={id:f.id,tipo:m.tipo},n.push(`v.id IN (SELECT id FROM ventas WHERE caja_id = ? ORDER BY numero DESC LIMIT ${Sp})`),s.push(f.id)}const u=_e(o.desde,"La fecha desde"),p=_e(o.hasta,"La fecha hasta");if(u&&(n.push("v.dia >= ?"),s.push(u)),p&&(n.push("v.dia <= ?"),s.push(p)),t){if(!Ge(o.tipoPunto)){if(o.tipoPunto!=="comedor"&&o.tipoPunto!=="frente")throw _("Origen incorrecto.");n.push("pv.tipo = ?"),s.push(o.tipoPunto)}Ge(o.usuario)||(n.push("v.usuario_id = ?"),s.push(H(o.usuario,"el usuario",{max:100}))),Ge(o.cajaDe)||(n.push("k.punto = ?"),s.push(H(o.cajaDe,"la caja",{max:100})))}const E=await rd(a,n.length?`WHERE ${n.join(" AND ")}`:"",...s);if(d&&ce(i,"ventas.anular_propia")&&!ce(i,"ventas.anular")){const m=await sd(a,d.id,d.tipo,i.id);for(const f of E)f.anulableHasta=as(f,m)}return e.json(E)});const Sp=5;async function sd(e,o,a,i){if(a!=="frente")return(await j(e,"SELECT id FROM ventas WHERE caja_id = ? AND usuario_id = ? ORDER BY numero DESC LIMIT 1",o,i))?.id??null;const t=await j(e,"SELECT id, usuario_id FROM ventas WHERE caja_id = ? ORDER BY numero DESC LIMIT 1",o);return t?.usuario_id===i?t.id:null}const Op=e=>e==="frente"?`Solo podés anular la última venta de la caja durante ${lr} minutos. Pedile al administrador que la anule.`:`Solo podés anular tu última venta durante ${lr} minutos. Pedile al administrador que la anule.`,Ip=async(e,o)=>{const a=e.get("usuario");if(!ce(a,"ventas.anular")&&!ce(a,"ventas.anular_propia"))throw oe("Una venta mal hecha la anula el administrador: pedíselo.");await o()};me.get("/ventas/:id",Zs,async e=>e.json(await Mo(e.env.DB,e.req.param("id"))));async function dd(e,o,a){const i=Qs(a),t=i.ruc.replace(/[. -]/g,""),n=t&&t!=="1"&&await j(e,"SELECT nombre FROM clientes WHERE documento = ? AND punto = ? AND mayorista = 1",t,o.id);if(n&&n.nombre!==i.nombre)throw _("El nombre no coincide con el documento. Volvé a seleccionar al cliente.");if(!Array.isArray(a.items)||a.items.length===0)throw _("Agregá al menos un producto a la venta.");if(a.items.length>fp)throw _("Son demasiados productos en una sola venta.");const s=a.items.map(m=>m&&typeof m=="object"?m:{}),d=s.map(m=>H(m.productoId,"el producto",{max:100})),u=await dn(e,o.tipo,d),p=s.map((m,f)=>{const T=u.get(d[f]);if(!T)throw _("Ese producto no existe. Recargá la página y probá de nuevo.");ks(T,o.tipo);const g=n?T.precio_mayorista:T.precio_venta;if(g===null)throw _(`Falta definir el precio de «${T.nombre}» para este cliente. Consultá con Administración.`);if(T.por_kilo){const U=Gs(m.pesoGramos);return{p:T,cantidad:1,precioUnitario:g,subtotal:ds(U,g),pesoGramos:U,comensal:""}}if(!Ge(m.pesoGramos))throw _(`${T.nombre} se vende por unidad, no por peso.`);const A=m.cantidad;if(typeof A!="number"||!Number.isInteger(A)||A<1||A>1e5)throw _(`La cantidad de ${T.nombre} tiene que ser un número entero mayor que cero.`);return{p:T,cantidad:A,precioUnitario:g,subtotal:A*g,pesoGramos:null,comensal:""}}),E=p.reduce((m,f)=>m+f.subtotal,0);return{cliente:i,lineas:p,subtotal:E}}me.post("/ventas/cotizar",q("ventas.registrar"),async e=>{const o=await So(e);if(!o.activo)throw oe("Solo para cajas activas.");const{subtotal:a}=await dd(e.env.DB,o,await P(e));return e.json({subtotal:a})});me.post("/ventas",q("ventas.registrar"),async e=>{const o=e.env.DB,a=e.get("usuario"),i=await P(e),t=await So(e),n=await Xs(o,t);Ws(n);const{cliente:s,lineas:d,subtotal:u}=await dd(o,t,i);if(i.subtotalEsperado!==void 0&&i.subtotalEsperado!==u)throw M("precio_modificado","Cambió el importe. Volvé a la venta y abrí Facturación de nuevo.");const{descuento:p,motivoDescuento:E,total:m}=Ks(i,u),{partes:f,medio:T,recibido:g}=Js(i,m),A=z(),{fecha:U,dia:C}=Y(),D=await Ys(o,{id:A,cajaId:n.id,usuarioId:a.id,fecha:U,dia:C,lineas:d,descuento:p,motivoDescuento:E,partes:f,medio:T,recibido:g,cliente:s});try{await o.batch(D)}catch(h){throw tn(h)?Qo():h}return e.json(await Mo(o,A))});me.post("/ventas/:id/anular",Ip,async e=>{const o=e.env.DB,a=e.get("usuario"),i=await P(e),t=H(i.motivo,"el motivo",{max:300}),n=await Mo(o,e.req.param("id"));if(n.anulada)throw M("venta_anulada","Esa venta ya está anulada.");const s=await j(o,"SELECT c.cerrada_en, c.punto, pv.nombre AS punto_nombre FROM cajas c LEFT JOIN puntos_venta pv ON pv.id = c.punto WHERE c.id = ?",n.cajaId);if(s&&Cs(a,{id:s.punto,nombre:s.punto_nombre??s.punto}),s?.cerrada_en)throw M("caja_cerrada","Esa venta es de una caja que ya se cerró: no se puede anular.");if(!ce(a,"ventas.anular")){const E=Gt(n.punto),m=await sd(o,n.cajaId,E,a.id);if(!as(n,m))throw oe(Op(E))}const d=await O(o,"SELECT sector, producto_id, deposito_id, lote, cantidad FROM movimientos WHERE venta_id = ? AND tipo = 'venta'",n.id),{fecha:u,dia:p}=Y();return await o.batch([...d.filter(E=>E.cantidad<0).map(E=>S(o,`INSERT INTO movimientos (id, sector, producto_id, deposito_id, lote, tipo, cantidad, motivo, venta_id, usuario_id, fecha, dia)
       SELECT ?, ?, ?, ?, ?, 'venta', ?, ?, ?, ?, ?, ?
        WHERE EXISTS (SELECT 1 FROM ventas WHERE id = ? AND anulada_en IS NULL)`,z(),E.sector,E.producto_id,E.deposito_id,E.lote,-E.cantidad,`Anulación de la venta N° ${n.numero}`,n.id,a.id,u,p,n.id)),S(o,"UPDATE ventas SET anulada_por = ?, anulada_en = ?, motivo_anulacion = ? WHERE id = ? AND anulada_en IS NULL",a.id,u,t,n.id),S(o,"UPDATE facturas SET anulada_en = ? WHERE venta_id = ? AND anulada_en IS NULL",u,n.id),ae(o,{tabla:"ventas",registroId:n.id,accion:"anular",usuarioId:a.id,antes:n,despues:{anulada:!0,motivo:t}})]),e.json(await Mo(o,n.id))});const Ua={version:4,anchoHoja:216,altoHoja:330,margenIzquierdo:0,margenSuperior:0,tamanoLetra:9,duplicado:{x:0,y:165},contado:{x:163,y:41.6},fecha:{x:42.7,y:41.8},ruc:{x:168.7,y:51.1},cliente:{x:30.9,y:50.9},direccion:{x:31.9,y:58.4},detalle:{x:0,y:76.3},altoRenglon:4.8,maxRenglones:10,columnaCodigo:11.1,columnaCantidad:35.4,columnaDescripcion:38.5,columnaPrecio:145.7,columnaExentas:165.6,columna5:185.5,columna10:204.9,subtotales:{x:0,y:125.1},total:{x:204.9,y:132.3},totalLetras:{x:65.3,y:132.3},iva5:{x:76.1,y:140.1},iva10:{x:119.8,y:140.1},totalIva:{x:176.4,y:140.1}},Ap={frente:{...Ua,talonario:"frente",timbrado:"",prefijo:"001-001",numeroInicial:1,numeroFinal:0,venceTimbrado:""},comedor:{...Ua,talonario:"comedor",timbrado:"18980642",prefijo:"001-002",numeroInicial:1775,numeroFinal:2e3,venceTimbrado:"2027-07-31"},chipasticks:{...Ua,contado:{x:167.5,y:41.6},ruc:{x:173,y:51.1},talonario:"chipasticks",timbrado:"18116748",prefijo:"001-001",numeroInicial:828,numeroFinal:900,venceTimbrado:""}},wp={frente:"frente",comedor:"comedor",chipitas:"chipasticks",envios:"frente"},Cp={anchoHoja:216,altoHoja:330},cd=e=>e==="comedor"?"factura":`factura:${e}`,qt="factura:usos";function ud(e){if(e==null||e==="")return"comedor";if(!ts.includes(e))throw _("Ese talonario no existe.");return e}async function Ko(e,o="comedor"){return{...await Dp(e,o),...Cp}}async function Dp(e,o){const a=Ap[o],i=await j(e,"SELECT valor FROM configuracion WHERE clave = ?",cd(o));if(!i)return{...a};try{const t=JSON.parse(i.valor);if((t.version??1)>=a.version)return{...a,...t,talonario:o};if(!t.timbrado)return{...a};const n={timbrado:t.timbrado,prefijo:t.prefijo,numeroInicial:t.numeroInicial,numeroFinal:t.numeroFinal,venceTimbrado:t.venceTimbrado};return{...a,...Object.fromEntries(Object.entries(n).filter(([,s])=>s!==void 0)),talonario:o}}catch{return{...a}}}async function $i(e){const o=await j(e,"SELECT valor FROM configuracion WHERE clave = ?",qt),a={...wp};if(!o)return a;try{const i=JSON.parse(o.valor);for(const t of is)ts.includes(i[t])&&(a[t]=i[t])}catch{}return a}async function yp(e,o){const a=await j(e,"SELECT MAX(numero) AS n FROM facturas WHERE talonario = ? AND prefijo = ?",o.talonario,o.prefijo);return Math.max(a?.n??0,o.numeroInicial-1)+1}function ci(e,o,a=400){if(typeof e!="number"||!Number.isFinite(e)||e<-50||e>a)throw _(`${o} tiene que ser un número de milímetros entre -50 y ${a}.`);return Math.round(e*10)/10}function ld(e,o){for(const a of Object.keys(Ua)){const i=e[a],t=o?.[a];if(!(i===void 0||i===t)&&!(typeof t=="object"&&i&&typeof i=="object"&&"x"in i&&"y"in i&&i.x===t.x&&i.y===t.y))throw oe("Solo Dev puede calibrar la impresión de facturas.")}}function Up(e,o,a){a||ld(e,o);const i={...o};if(e.timbrado!==void 0&&(i.timbrado=re(e.timbrado,"El timbrado",20)??""),e.prefijo!==void 0){const t=H(e.prefijo,"el establecimiento y punto de expedición",{max:7});if(!/^\d{3}-\d{3}$/.test(t))throw _("El establecimiento y punto de expedición va como 001-001.");i.prefijo=t}if(e.numeroInicial!==void 0){if(typeof e.numeroInicial!="number"||!Number.isInteger(e.numeroInicial)||e.numeroInicial<1||e.numeroInicial>9999999)throw _("El número inicial tiene que estar entre 1 y 9.999.999.");i.numeroInicial=e.numeroInicial}if(e.numeroFinal!==void 0){if(typeof e.numeroFinal!="number"||!Number.isInteger(e.numeroFinal)||e.numeroFinal<0||e.numeroFinal>9999999)throw _("El último número del talonario tiene que estar entre 0 (sin límite) y 9.999.999.");i.numeroFinal=e.numeroFinal}if(e.venceTimbrado!==void 0){const t=re(e.venceTimbrado,"El vencimiento del timbrado",10)??"";if(t&&!/^\d{4}-\d{2}-\d{2}$/.test(t))throw _("El vencimiento del timbrado va como fecha (AAAA-MM-DD).");i.venceTimbrado=t}if(!a)return i;for(const t of["margenIzquierdo","margenSuperior","altoRenglon","columnaCodigo","columnaCantidad","columnaDescripcion","columnaPrecio","columnaExentas","columna5","columna10"])e[t]!==void 0&&(i[t]=ci(e[t],t));if(e.tamanoLetra!==void 0&&(i.tamanoLetra=ci(e.tamanoLetra,"El tamaño de letra",30)),e.maxRenglones!==void 0){if(typeof e.maxRenglones!="number"||!Number.isInteger(e.maxRenglones)||e.maxRenglones<1||e.maxRenglones>60)throw _("Los renglones tienen que estar entre 1 y 60.");i.maxRenglones=e.maxRenglones}for(const t of["duplicado","fecha","contado","cliente","ruc","direccion","detalle","subtotales","total","totalLetras","iva5","iva10","totalIva"]){if(e[t]===void 0)continue;const n=e[t]&&typeof e[t]=="object"?e[t]:{};i[t]={x:ci(n.x,`${t} x`),y:ci(n.y,`${t} y`)}}return i.version=Ua.version,i}const pn=e=>ud(e.req.query("talonario"));me.get("/factura/config",q("facturas.generar"),async e=>e.json(await Ko(e.env.DB,pn(e))));me.get("/factura/proxima",q("facturas.configurar"),async e=>{const o=await Ko(e.env.DB,pn(e)),a=await yp(e.env.DB,o);return e.json({numero:a,numeroCompleto:ln(o.prefijo,a)})});me.put("/factura/config",q("facturas.configurar","La numeración de la factura la configura Administración."),async e=>{const o=e.env.DB,a=pn(e),i=await Ko(o,a),t=Up(await P(e),i,Pa(e.get("usuario")));t.talonario=a;const n=cd(a);return await o.batch([S(o,"INSERT INTO configuracion (clave, valor) VALUES (?, ?) ON CONFLICT(clave) DO UPDATE SET valor = excluded.valor",n,JSON.stringify(t)),ae(o,{tabla:"configuracion",registroId:n,accion:"editar",usuarioId:e.get("usuario").id,antes:i,despues:t})]),e.json(t)});me.get("/factura/usos",q("facturas.generar"),async e=>e.json(await $i(e.env.DB)));me.put("/factura/usos",q("facturas.configurar","Qué talonario usa cada caja lo elige el administrador."),async e=>{const o=e.env.DB,a=await P(e);Pa(e.get("usuario"))||ld(a);const i=await $i(o),t={...i};for(const n of is)a[n]!==void 0&&(t[n]=ud(a[n]));return await o.batch([S(o,"INSERT INTO configuracion (clave, valor) VALUES (?, ?) ON CONFLICT(clave) DO UPDATE SET valor = excluded.valor",qt,JSON.stringify(t)),ae(o,{tabla:"configuracion",registroId:qt,accion:"editar",usuarioId:e.get("usuario").id,antes:i,despues:t})]),e.json(t)});async function pd(e,o,a,i){const{fecha:t}=Y(),n="ventaId"in a?a.ventaId:null,s="envioId"in a?a.envioId:null;for(let d=0;;d++)try{await e.batch([S(e,`INSERT INTO facturas (id, talonario, venta_id, envio_id, prefijo, numero, timbrado, usuario_id, fecha, items_envio)
         VALUES (?, ?, ?, ?, ?, MAX(COALESCE((SELECT MAX(numero) FROM facturas WHERE talonario = ? AND prefijo = ?), 0), ? - 1) + 1, ?, ?, ?, ?)`,z(),o.talonario,n,s,o.prefijo,o.talonario,o.prefijo,o.numeroInicial,o.timbrado,i,t,"items"in a?JSON.stringify(a.items):null)]);return}catch(u){if(d<2&&u instanceof Error&&/UNIQUE/i.test(u.message)&&!/venta_id|envio_id/.test(u.message))continue;if(u instanceof Error&&/UNIQUE/i.test(u.message)&&/venta_id|envio_id/.test(u.message))return;throw u}}async function md(e,o){if(o.factura)return Ko(e,o.factura.talonario);const a=await j(e,"SELECT punto FROM cajas WHERE id = ?",o.cajaId);return Ko(e,(await $i(e))[Gt(a?.punto??"frente")])}me.get("/ventas/:id/factura",q("facturas.generar"),async e=>{const o=await Mo(e.env.DB,e.req.param("id"));if(o.anulada)throw M("venta_anulada","Esa venta está anulada: no se le puede imprimir factura.");return e.json({venta:o,config:await md(e.env.DB,o)})});me.post("/ventas/:id/factura",q("facturas.generar"),async e=>{const o=e.env.DB,a=e.get("usuario"),i=await Mo(o,e.req.param("id"));if(i.anulada)throw M("venta_anulada","Esa venta está anulada: no se le puede imprimir factura.");const t=await md(o,i);return i.factura?await o.batch([S(o,"UPDATE facturas SET impresiones = impresiones + 1 WHERE id = ?",i.factura.id)]):await pd(o,t,{ventaId:i.id},a.id),e.json({venta:await Mo(o,i.id),config:t})});const Ed=async(e,o)=>{const a=e.get("usuario");if(!ce(a,"stock.mover")&&!ce(a,"facturas.generar"))throw oe("No tenés permiso para facturar envíos.");await o()};me.get("/envios/hoy",q("stock.mover"),async e=>{const o=Ae(e.get("usuario"),e.req.query("sector"),!0),a=ws("p","u",o),i=await O(e.env.DB,`SELECT m.envio_id AS envioId, MAX(m.fecha) AS fecha, su.nombre AS sucursal, d.nombre AS deposito,
        COUNT(DISTINCT m.producto_id) AS productos, -SUM(m.cantidad) AS unidades, f.prefijo, f.numero
      FROM movimientos m
      JOIN productos p ON p.id = m.producto_id JOIN usuarios u ON u.id = m.usuario_id
      JOIN sucursales su ON su.id = m.sucursal_id JOIN depositos d ON d.id = m.deposito_id
      LEFT JOIN facturas f ON f.envio_id = m.envio_id
      WHERE m.tipo = 'envio' AND m.dia = ? AND m.envio_id IS NOT NULL AND ${a.sql}
      GROUP BY m.envio_id ORDER BY MAX(m.fecha) DESC, MAX(m.rowid) DESC`,Be(),...a.params);return e.json(i.map(({prefijo:t,numero:n,...s})=>({...s,factura:t!==null&&n!==null?ln(t,n):null})))});async function _d(e,o,a){if(a.factura)return Ko(e,a.factura.talonario);const i=await $i(e),t=await O(e,"SELECT DISTINCT sector FROM movimientos WHERE envio_id = ? AND tipo = 'envio'",o);return Ko(e,t.length&&t.every(n=>n.sector==="chipitas")?i.chipitas:i.envios)}me.get("/envios/:id/factura",Ed,async e=>{const o=await Ft(e.env.DB,e.req.param("id"),e.get("usuario"));return e.json({venta:o,config:await _d(e.env.DB,e.req.param("id"),o)})});me.post("/envios/:id/factura",Ed,async e=>{const o=e.env.DB,a=e.get("usuario"),i=e.req.param("id");let t=await Ft(o,i,a);const n=await _d(o,i,t);return t.factura?await o.batch([S(o,"UPDATE facturas SET impresiones = impresiones + 1 WHERE id = ?",t.factura.id)]):await pd(o,n,{envioId:i,items:t.items},a.id),t=await Ft(o,i,a),e.json({venta:t,config:n})});const Mp="SELECT id, talonario, venta_id, envio_id, prefijo, numero, timbrado, fecha, impresiones, anulada_en FROM facturas",Nd=e=>({id:e.id,talonario:e.talonario,prefijo:e.prefijo,numero:e.numero,numeroCompleto:ln(e.prefijo,e.numero),timbrado:e.timbrado,fecha:e.fecha,impresiones:e.impresiones,anulada:e.anulada_en!==null});async function Ft(e,o,a){const i=await O(e,`SELECT m.producto_id, p.nombre, p.codigo, p.precio_venta, p.precio_mayorista, p.iva, -SUM(m.cantidad) AS cantidad, su.nombre AS sucursal, us.nombre AS usuario, MIN(m.fecha) AS fecha, MIN(m.dia) AS dia
       FROM movimientos m JOIN productos p ON p.id = m.producto_id JOIN sucursales su ON su.id = m.sucursal_id JOIN usuarios us ON us.id = m.usuario_id
      WHERE m.envio_id = ? AND m.tipo = 'envio'
      GROUP BY m.producto_id ORDER BY MIN(m.rowid)`,o);if(!i.length)throw G("No se encontró ese envío.");const t=kt(a);if(t&&i.some(u=>u.dia<t.desde||u.dia>t.hasta))throw oe("Solo podés consultar los envíos de los últimos 7 días.");const n=await j(e,"SELECT * FROM facturas WHERE envio_id = ?",o),s=n?.items_envio?JSON.parse(n.items_envio):i.map(u=>{const p=n?u.precio_venta??0:u.precio_mayorista;if(p===null)throw _(`Falta el precio mayorista de «${u.nombre}». Cargalo en Productos antes de facturar el envío.`);return{productoId:u.producto_id,nombre:u.nombre,codigo:u.codigo??"",cantidad:u.cantidad,precioUnitario:p,subtotal:Math.round(p*u.cantidad),iva:u.iva}}),d=s.reduce((u,p)=>u+p.subtotal,0);return{id:o,numero:0,cajaId:"",clienteNombre:i[0].sucursal,clienteRuc:"",clienteDireccion:"",subtotal:d,descuento:0,total:d,medio:"efectivo",pagos:[],recibido:null,vuelto:null,usuarioId:"",usuarioNombre:i[0].usuario,punto:"",puntoNombre:"",fecha:i[0].fecha,dia:i[0].dia,anulada:!1,anuladaEn:null,motivoAnulacion:null,items:s,factura:n?Nd(n):null}}const xa="prov-sin-nombre",Ni="VAR",ht=9,gt=e=>e.slice(2).replaceAll("-","");async function qp(e,o,a){const i=await j(e,"SELECT id, nombre, codigo FROM proveedores WHERE id = ?",o);if(!i)throw _("Ese proveedor no existe. Recargá la página y probá de nuevo.");if(i.id===xa||i.codigo===Ni){const d=`${Ni}-${gt(a)}`;return{codigo:d,sentencias:[S(e,"INSERT OR IGNORE INTO lotes_proveedor (codigo, proveedor_id, dia, numero) VALUES (?, ?, ?, 0)",d,i.id,a)]}}if(!i.codigo)throw _(`${i.nombre} no tiene código de lote (3 letras). Pedile al administrador o al supervisor que se lo ponga en Proveedores.`);const n=(await O(e,"SELECT numero FROM lotes_proveedor WHERE proveedor_id = ? AND dia = ?",i.id,a)).reduce((d,u)=>Math.max(d,u.numero),0)+1;if(n>ht)throw M("lotes_proveedor_completos",`${i.nombre} ya tiene ${ht} lotes hoy (${i.codigo}-${gt(a)}-1 a -${ht}), que es el máximo por día.`);const s=`${i.codigo}-${gt(a)}-${n}`;return{codigo:s,sentencias:[S(e,"INSERT INTO lotes_proveedor (codigo, proveedor_id, dia, numero) VALUES (?, ?, ?, ?)",s,i.id,a,n)]}}const Fp=e=>e instanceof Error&&e.message.includes("UNIQUE")&&e.message.includes("lotes_proveedor"),jp=()=>M("lote_proveedor_repetido","Otra carga del mismo proveedor se guardó recién con el mismo número de lote. Probá de nuevo."),Ye=new ye,Hp=100,Td=1e9,Pp=1e6,fd="Solo Administración puede registrar y anular pagos a proveedores.",De=e=>e==null||e==="",$p=(e,o)=>e.localeCompare(o,"es",{sensitivity:"base"})===0,jt=e=>cl(e);function Wp(e,o){if(!o.some(a=>e[a]!==void 0))throw _("No hay nada para cambiar.")}function Bp(e,o,a=0){if(De(e))throw _(`Falta ${o}.`);if(typeof e!="number"||!Number.isInteger(e))throw _(`${o[0].toUpperCase()}${o.slice(1)} tiene que ser un número entero de guaraníes.`);if(e<a)throw _(a>0?`${o[0].toUpperCase()}${o.slice(1)} tiene que ser mayor que cero.`:`${o[0].toUpperCase()}${o.slice(1)} no puede ser negativo.`);if(e>Td*1e3)throw _(`${o[0].toUpperCase()}${o.slice(1)} es demasiado grande.`);return e}function Xp(e){if(De(e))throw _("Elegí el medio de pago.");if(!Go.includes(e))throw _("El medio de pago no es válido.");return e}function vd(e,o,a){const i=_e(e,o)??a;if(i>a)throw _(`${o} no puede ser posterior a hoy.`);return i}const mn=(e,o)=>({id:e.id,nombre:e.nombre,codigo:e.codigo??"",ruc:e.ruc,telefono:e.telefono,notas:e.notas,activo:!!e.activo,saldo:o?e.saldo??0:null}),Ti="(c.total - COALESCE((SELECT SUM(g.importe) FROM pagos_proveedor g WHERE g.compra_id = c.id AND g.anulado_en IS NULL), 0))",hd=`SELECT p.id, p.nombre, p.codigo, p.ruc, p.telefono, p.notas, p.activo,
    COALESCE((SELECT SUM(${Ti}) FROM compras c WHERE c.proveedor_id = p.id AND c.anulada_en IS NULL), 0) AS saldo
  FROM proveedores p`;async function gd(e,o){const a=await j(e,`${hd} WHERE p.id = ?`,o);if(!a)throw G("No se encontró ese proveedor.");return a}async function bd(e,o,a){const i=(await O(e,"SELECT id, nombre, activo FROM proveedores")).find(t=>t.id!==a&&$p(t.nombre,o));if(i)throw M("nombre_repetido",i.activo?`Ya hay un proveedor «${i.nombre}».`:`Ya hay un proveedor «${i.nombre}», desactivado. Activalo en vez de crear otro.`)}const xp=e=>ce(e,"compras.registrar")||ce(e,"proveedores.gestionar");Ye.get("/proveedores",async e=>{const o=e.get("usuario");if(!xp(o))throw oe();const i=ce(o,"proveedores.gestionar")&&["1","true"].includes(e.req.query("todos")??""),t=await O(Ze(e),`${hd} WHERE p.id <> ? ${i?"":"AND p.activo = 1"}`,xa);return t.sort((n,s)=>n.nombre.localeCompare(s.nombre,"es")),e.json(t.map(n=>mn(n,ce(o,"reportes.compras"))))});function wr(e){if(De(e))throw _("Falta el código de 3 letras del proveedor (va en sus lotes: LAC-261218-1).");const o=H(e,"el código del proveedor",{max:3}).toUpperCase();if(!/^[A-Z]{3}$/.test(o))throw _("El código del proveedor son 3 letras, de la A a la Z (sin Ñ ni acentos). Por ejemplo, LAC.");if(o===Ni)throw _("VAR es el código de las compras sin proveedor. Elegí otro.");return o}async function Vp(e,o){const i=(o.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toUpperCase().replace(/[^A-Z]/g,"")+"XXX").slice(0,3),t=new Set((await O(e,"SELECT codigo FROM proveedores WHERE codigo IS NOT NULL")).map(n=>n.codigo));t.add(Ni);for(const n of[i,..."ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").map(s=>i.slice(0,2)+s)])if(!t.has(n))return n;throw _("No se encontró un código libre para ese proveedor: escribí uno de 3 letras.")}async function Ld(e,o,a){const i=await j(e,"SELECT id, nombre FROM proveedores WHERE codigo = ? AND id <> ?",o,a??"");if(i)throw M("codigo_repetido",`El código ${o} ya es de «${i.nombre}». Elegí otro.`)}function Rd(e,o){return{nombre:e.nombre!==void 0||!o?H(e.nombre,"el nombre del proveedor",{max:100}):o.nombre,codigo:o?e.codigo!==void 0||!o.codigo?wr(e.codigo):o.codigo:De(e.codigo)?"":wr(e.codigo),ruc:e.ruc!==void 0?re(e.ruc,"El RUC",30)??"":o?.ruc??"",telefono:e.telefono!==void 0?re(e.telefono,"El teléfono",40)??"":o?.telefono??"",notas:e.notas!==void 0?re(e.notas,"Las notas",300)??"":o?.notas??""}}Ye.post("/proveedores",q("proveedores.gestionar","Los proveedores los cargan el supervisor o el administrador."),async e=>{const o=await P(e),a=Ze(e),i=Rd(o);await bd(a,i.nombre,null),i.codigo||(i.codigo=await Vp(a,i.nombre)),await Ld(a,i.codigo,null);const t={id:z(),...i,activo:!0,saldo:0};return await a.batch([S(a,"INSERT INTO proveedores (id, nombre, codigo, ruc, telefono, notas, activo, creado_en) VALUES (?, ?, ?, ?, ?, ?, 1, ?)",t.id,i.nombre,i.codigo,i.ruc,i.telefono,i.notas,Y().fecha),ae(a,{tabla:"proveedores",registroId:t.id,accion:"crear",usuarioId:e.get("usuario").id,despues:t})]),e.json(t)});Ye.patch("/proveedores/:id",q("proveedores.gestionar","Los proveedores los editan el supervisor o el administrador."),async e=>{const o=await P(e),a=Ze(e);if(Wp(o,["nombre","codigo","ruc","telefono","notas","activo"]),e.req.param("id")===xa)throw _("«Sin nombre» es fijo: no se puede editar.");const i=mn(await gd(a,e.req.param("id")),!0),t={...i,...Rd(o,i)};return o.activo!==void 0&&(t.activo=qe(o.activo,"activo")),t.nombre!==i.nombre&&await bd(a,t.nombre,i.id),t.codigo!==i.codigo&&await Ld(a,t.codigo,i.id),await a.batch([S(a,"UPDATE proveedores SET nombre = ?, codigo = ?, ruc = ?, telefono = ?, notas = ?, activo = ? WHERE id = ?",t.nombre,t.codigo,t.ruc,t.telefono,t.notas,t.activo,i.id),ae(a,{tabla:"proveedores",registroId:i.id,accion:i.activo&&!t.activo?"desactivar":!i.activo&&t.activo?"activar":"editar",usuarioId:e.get("usuario").id,antes:i,despues:t})]),e.json(t)});Ye.get("/proveedores/:id/cuenta",q("reportes.compras"),async e=>{const o=Ze(e),a=mn(await gd(o,e.req.param("id")),!0),[i,t]=await Promise.all([O(o,`SELECT c.id, c.dia_compra, c.fecha, c.comprobante, c.total, (SELECT COUNT(*) FROM compra_items i WHERE i.compra_id = c.id) AS renglones
         FROM compras c WHERE c.proveedor_id = ? AND c.anulada_en IS NULL`,a.id),O(o,`SELECT g.id, g.compra_id, g.dia_pago, g.fecha, c.comprobante, g.importe, g.medio, g.banco, g.cheque_numero
         FROM pagos_proveedor g JOIN compras c ON c.id = g.compra_id
        WHERE g.proveedor_id = ? AND g.anulado_en IS NULL AND c.anulada_en IS NULL`,a.id)]),n=[...i.map(E=>({tipo:"compra",id:E.id,compraId:E.id,dia:E.dia_compra,fecha:E.fecha,comprobante:E.comprobante,detalle:`Compra${E.comprobante?` ${E.comprobante}`:""} (${E.renglones} ${E.renglones===1?"renglón":"renglones"})`,importe:E.total})),...t.map(E=>({tipo:"pago",id:E.id,compraId:E.compra_id,dia:E.dia_pago,fecha:E.fecha,comprobante:E.comprobante,detalle:`Pago en ${ns({medio:E.medio,banco:E.banco,chequeNumero:E.cheque_numero}).replace(pr[E.medio],pr[E.medio].toLowerCase())}${E.comprobante?` de la compra ${E.comprobante}`:""}`,importe:E.importe}))].sort((E,m)=>E.dia.localeCompare(m.dia)||(E.tipo===m.tipo?0:E.tipo==="compra"?-1:1)||E.fecha.localeCompare(m.fecha));let s=0;const d=n.map(E=>(s+=E.tipo==="compra"?E.importe:-E.importe,{...E,saldo:s})),u=i.reduce((E,m)=>E+m.total,0),p=t.reduce((E,m)=>E+m.importe,0);return e.json({proveedor:a,totalComprado:u,totalPagado:p,saldo:u-p,movimientos:d})});async function zp(e,o){const a=new Map;if(!o.length)return a;const i=await O(e,`SELECT p.id AS producto_id, d.id, d.nombre
       FROM productos p
       LEFT JOIN (SELECT id FROM categorias WHERE sistema = 1 ORDER BY orden LIMIT 1) o ON 1 = 1
       JOIN deposito_categorias dc ON dc.categoria_id = COALESCE(p.categoria_id, o.id)
       JOIN depositos d ON d.id = dc.deposito_id AND d.tipo = 'venta' AND d.activo = 1
      WHERE p.id IN (SELECT value FROM json_each(?))
      ORDER BY d.orden, d.nombre`,JSON.stringify([...new Set(o)]));for(const t of i)a.set(t.producto_id,[...a.get(t.producto_id)??[],{id:t.id,nombre:t.nombre}]);return a}const kp=e=>e.find(o=>o.id===Se.venta)?.id??e[0]?.id??Se.venta,Ht=e=>e.tipo==="materia_prima";async function Sd(e,o,a){const i=`SELECT p.id, p.nombre, p.unidad, p.codigo, p.sector, s.con_lotes, p.activo, p.tipo, p.categoria_id, p.deposito_default_id,
        k.nombre AS categoria_nombre,
        ${o.sector?`CASE WHEN k.activo = 1 AND EXISTS (
               SELECT 1 FROM categorias_sectores x WHERE x.categoria_id = p.categoria_id AND x.sector = ?) THEN 1 ELSE 0 END`:"1"} AS habilitado
      FROM productos p
      JOIN sectores s ON s.id = p.sector
      LEFT JOIN categorias k ON k.id = p.categoria_id`,t=o.sector?[o.sector]:[];return a?a.length?O(e,`${i} WHERE p.id IN (SELECT value FROM json_each(?))`,...t,JSON.stringify([...new Set(a)])):[]:(await O(e,`${i} WHERE p.activo = 1 AND p.tipo <> 'elaborado' ORDER BY s.orden, k.orden, p.orden, p.nombre`,...t)).filter(s=>s.habilitado)}async function Od(e,o){const a=await zp(e,o.filter(t=>t.tipo==="reventa").map(t=>t.id)),i=o.filter(t=>t.tipo==="insumo_interno");if(i.length){const t=await O(e,`SELECT id, nombre FROM depositos WHERE tipo = 'almacen' AND activo = 1 AND borrado_en IS NULL
         AND id <> ? ORDER BY orden, nombre`,Se.materiaPrima);for(const n of i)a.set(n.id,n.deposito_default_id?t.filter(s=>s.id===n.deposito_default_id):t)}return a}Ye.get("/compras/productos",q("compras.registrar"),async e=>{const o=Ze(e),a=await Sd(o,e.get("usuario")),i=await Od(o,a);return e.json(a.map(t=>({id:t.id,nombre:t.nombre,unidad:t.unidad,codigo:t.codigo,conLotes:Ht(t),loteMP:Ht(t),tipo:t.tipo,categoriaId:t.categoria_id,categoriaNombre:t.categoria_nombre,...t.tipo==="insumo_interno"?{depositoDefaultId:t.deposito_default_id,almacenes:i.get(t.id)??[]}:{},...t.tipo==="reventa"?{depositosVenta:i.get(t.id)??[]}:{}})))});async function Gp(e,o){const a=o.filter(n=>n.reventa&&n.producto_id);if(!a.length)return;const i=await Re(e,[...new Set(a.map(n=>n.compra_id))],n=>`SELECT m.compra_id, m.producto_id, m.cantidad, d.nombre FROM movimientos m JOIN depositos d ON d.id = m.deposito_id
             WHERE m.compra_id IN (${n}) AND m.tipo = 'compra' AND m.cantidad > 0 ORDER BY m.rowid`),t=new Map;for(const n of i){const s=`${n.compra_id}|${n.producto_id}`;t.set(s,[...t.get(s)??[],{cantidad:n.cantidad,nombre:n.nombre}])}for(const n of a){const s=t.get(`${n.compra_id}|${n.producto_id}`)??[],d=Math.max(s.findIndex(u=>u.cantidad===n.cantidad),0);s.length&&(n.deposito_venta=s[d].nombre,s.splice(d,1))}}const Yp=`SELECT c.id, c.proveedor_id, p.nombre AS proveedor_nombre, c.sector, c.comprobante, c.dia_compra, c.vencimiento,
    c.total, COALESCE((SELECT SUM(g.importe) FROM pagos_proveedor g WHERE g.compra_id = c.id AND g.anulado_en IS NULL), 0) AS pagado,
    c.nota, c.usuario_id, u.nombre AS usuario_nombre, c.fecha, c.anulada_en, a.nombre AS anulada_por_nombre, c.motivo_anulacion
  FROM compras c
  JOIN proveedores p ON p.id = c.proveedor_id
  JOIN usuarios u ON u.id = c.usuario_id
  LEFT JOIN usuarios a ON a.id = c.anulada_por`,Kp=`SELECT g.id, g.compra_id, g.proveedor_id, p.nombre AS proveedor_nombre, c.comprobante, g.dia_pago, g.importe, g.medio,
    g.banco, g.cheque_numero, g.registro, g.nota, g.usuario_id, u.nombre AS usuario_nombre, g.fecha, g.anulado_en, g.motivo_anulacion
  FROM pagos_proveedor g
  JOIN compras c ON c.id = g.compra_id
  JOIN proveedores p ON p.id = g.proveedor_id
  JOIN usuarios u ON u.id = g.usuario_id`,Jp=e=>({id:e.id,compraId:e.compra_id,proveedorId:e.proveedor_id,proveedorNombre:e.proveedor_nombre,comprobante:e.comprobante,diaPago:e.dia_pago,importe:e.importe,medio:e.medio,banco:e.banco,chequeNumero:e.cheque_numero,registro:e.registro??e.id,nota:e.nota,usuarioId:e.usuario_id,usuarioNombre:e.usuario_nombre,fecha:e.fecha,anulado:e.anulado_en!==null,motivoAnulacion:e.motivo_anulacion});function Id(e){return e.anulada_en?"anulada":e.pagado>=e.total?"pagada":e.pagado>0?"parcial":"pendiente"}function Qp(e,o,a){const i=Id(e),t=i==="anulada"?0:e.total-e.pagado;return{id:e.id,proveedorId:e.proveedor_id,proveedorNombre:e.proveedor_nombre,sector:e.sector,comprobante:e.comprobante,diaCompra:e.dia_compra,vencimiento:e.vencimiento,total:e.total,pagado:e.pagado,saldo:t,estado:i,vencida:t>0&&e.vencimiento!==null&&e.vencimiento<a,nota:e.nota,usuarioId:e.usuario_id,usuarioNombre:e.usuario_nombre,fecha:e.fecha,anuladaEn:e.anulada_en,anuladaPorNombre:e.anulada_por_nombre,motivoAnulacion:e.motivo_anulacion,items:o.map(n=>({id:n.id,productoId:n.producto_id,productoNombre:n.producto_nombre,sector:n.sector,detalle:n.detalle,cantidad:n.cantidad,precioUnitario:n.precio_unitario,subtotal:n.subtotal,lote:n.lote,vencimiento:n.vencimiento,depositoVenta:n.deposito_venta??null}))}}async function Wi(e,o={}){const a=[],i=[],t=(E,m,...f)=>{E&&(a.push(m),i.push(...f))};if(o.ids){if(!o.ids.length)return[];t(!0,"c.id IN (SELECT value FROM json_each(?))",JSON.stringify(o.ids))}t(!!o.sector,"c.sector = ?",o.sector??null),t(!!o.desde,"c.dia_compra >= ?",o.desde??null),t(!!o.hasta,"c.dia_compra <= ?",o.hasta??null),t(!!o.venceHasta,"c.vencimiento <= ?",o.venceHasta??null),t(!!o.proveedor,"c.proveedor_id = ?",o.proveedor??null);const n=a.length?`WHERE ${a.join(" AND ")}`:"";let s=await O(e,`${Yp} ${n} ORDER BY c.dia_compra DESC, c.fecha DESC, c.id`,...i);o.estados?.length&&(s=s.filter(E=>o.estados.includes(Id(E))));const d=await Re(e,s.map(E=>E.id),E=>`SELECT i.id, i.compra_id, i.producto_id, p.nombre AS producto_nombre, p.sector, i.detalle, i.cantidad, i.precio_unitario,
                   i.subtotal, i.lote, i.vencimiento, p.tipo IN ('reventa', 'insumo_interno') AS reventa, NULL AS deposito_venta
              FROM compra_items i LEFT JOIN productos p ON p.id = i.producto_id
             WHERE i.compra_id IN (${E}) ORDER BY i.compra_id, i.orden`);await Gp(e,d);const u=Y().dia,p=pi(d,E=>E.compra_id);return s.map(E=>Qp(E,p.get(E.id)??[],u))}async function En(e,o,...a){return(await O(e,`${Kp} ${o} ORDER BY g.dia_pago DESC, g.fecha DESC`,...a)).map(Jp)}function Ad(e){return{id:e.id,proveedorId:e.proveedorId,proveedorNombre:e.proveedorNombre,sector:e.sector,comprobante:e.comprobante,diaCompra:e.diaCompra,total:e.total,nota:e.nota,usuarioId:e.usuarioId,usuarioNombre:e.usuarioNombre,fecha:e.fecha,items:e.items,anuladaEn:e.anuladaEn,anuladaPorNombre:e.anuladaPorNombre,motivoAnulacion:e.motivoAnulacion}}async function Va(e,o,a){const[i]=await Wi(e,{ids:[a]});if(!i||o.sector&&i.sector!==o.sector)throw G("No se encontró esa compra.");return ce(o,"reportes.compras")?(i.pagos=await En(e,"WHERE g.compra_id = ?",a),i):Ad(i)}const Zp=["pendiente","parcial","pagada","anulada"];Ye.get("/compras",q("compras.registrar"),async e=>{const o=e.get("usuario"),a=e.req.query(),i=_e(a.desde,"La fecha desde"),t=_e(a.hasta,"La fecha hasta");if(i&&t&&i>t)throw _("La fecha desde no puede ser posterior a la fecha hasta.");const n=(a.estado??"").split(",").map(E=>E.trim()).filter(Boolean),s=ce(o,"reportes.compras");if(n.length&&!s)throw oe("No podés filtrar compras por estado de pago.");if(!n.every(E=>Zp.includes(E)))throw _("El estado no es válido.");let d=null;if(o.sector){if(!De(a.sector)&&a.sector!==o.sector)throw oe("Solo podés ver las compras de tu sector.");d=o.sector}else if(!De(a.sector)){if(!_a(a.sector))throw _("Sector desconocido.");d=a.sector}const u=De(a.proveedor)?null:H(a.proveedor,"el proveedor",{max:100}),p=await Wi(Ze(e),{sector:d,desde:i,hasta:t,proveedor:u,estados:n});return e.json(s?p:p.map(Ad))});Ye.get("/compras/:id",q("compras.registrar"),async e=>e.json(await Va(Ze(e),e.get("usuario"),e.req.param("id"))));function Cr(e,o,a){if(De(e)||e===0)throw _(`Cargá la cantidad de ${a}.`);if(typeof e!="number"||!Number.isFinite(e))throw _(`La cantidad de ${a} tiene que ser un número.`);if(e<=0)throw _(`La cantidad de ${a} tiene que ser mayor que cero.`);if(e>Pp)throw _(`La cantidad de ${a} es demasiado grande.`);if(o&&!Number.isInteger(e))throw _(`${a} se vende por unidad: la cantidad tiene que ser un número entero.`);const i=Math.round(e*1e3)/1e3;if(i<=0)throw _(`La cantidad de ${a} tiene que ser mayor que cero.`);return i}function Dr(e,o){if(De(e))throw _(`Cargá el precio de ${o}.`);if(typeof e!="number"||!Number.isInteger(e))throw _(`El precio de ${o} tiene que ser un número entero de guaraníes.`);if(e<0)throw _(`El precio de ${o} no puede ser negativo.`);if(e>Td)throw _(`El precio de ${o} es demasiado grande.`);return e}async function em(e,o,a){if(!Array.isArray(a)||a.length===0)throw _("Cargá al menos un renglón en la compra.");if(a.length>Hp)throw _("Son demasiados renglones en una sola compra.");const i=a.map(u=>u&&typeof u=="object"?u:{}),t=i.filter(u=>!De(u.productoId)).map(u=>H(u.productoId,"el producto",{max:100})),n=new Map((await Sd(e,o,t)).map(u=>[u.id,u])),s=await Od(e,[...n.values()]),d=new Set;return i.map((u,p)=>{if(De(u.productoId)){if(o.sector)throw _("Elegí un producto en cada renglón.");const D=H(u.detalle,`el detalle del renglón ${p+1}`,{max:200}),h=Cr(u.cantidad??1,!1,D),L=Dr(u.precioUnitario,D);return{id:z(),productoId:null,sector:null,nombre:D,detalle:D,cantidad:h,precio:L,subtotal:Math.round(h*L),lote:null,loteMP:null,depositoId:null}}const m=n.get(u.productoId);if(!m)throw _("Ese producto no existe. Recargá la página y probá de nuevo.");if(!m.activo)throw _(`${m.nombre} está desactivado.`);if(m.tipo==="elaborado")throw _(`${m.nombre} se elabora, no se compra. Solo se compran materias primas, insumos internos y productos de venta directa (se marca en Catálogos).`);if(!m.habilitado)throw oe(m.categoria_nombre?`Tu sector no tiene habilitadas las compras de «${m.categoria_nombre}». Pedíselo al administrador o al supervisor.`:`${m.nombre} no tiene categoría de compras: lo compran el supervisor o el administrador.`);const f=Cr(u.cantidad,m.tipo==="reventa",m.nombre),T=Dr(u.precioUnitario,m.nombre),g=re(u.detalle,"El detalle",200)??"",A=Ht(m)?{unidad:m.unidad}:null;let U=null;if(m.tipo==="reventa"){const D=s.get(m.id)??[];if(De(u.depositoId))U=kp(D);else{const h=D.find(L=>L.id===u.depositoId);if(!h)throw _(D.length?`${m.nombre} no puede entrar en ese depósito: elegí ${D.map(L=>L.nombre).join(" o ")}.`:`${m.nombre} no puede entrar en ese depósito: ningún depósito de venta recibe su categoría.`);U=h.id}}else if(m.tipo==="insumo_interno"){const D=De(u.depositoId)?m.deposito_default_id:u.depositoId,h=s.get(m.id)?.find(L=>L.id===D);if(!h)throw _(`Elegí un almacén activo para ${m.nombre}.`);U=h.id}else if(!De(u.depositoId))throw _(`${m.nombre} es materia prima: entra en el depósito de materia prima, no se elige.`);const C=`${m.id}|${U??""}`;if(d.has(C)){const h=(s.get(m.id)?.length??0)>1?s.get(m.id).find(L=>L.id===U)?.nombre:null;throw _(h?`${m.nombre} está dos veces para ${h}: juntá las cantidades en un solo renglón o elegí otro depósito en «Entra en».`:`${m.nombre} está repetido en la compra: juntá las cantidades en un solo renglón.`)}return d.add(C),{id:z(),productoId:m.id,sector:m.sector,nombre:m.nombre,detalle:g,cantidad:f,precio:T,subtotal:Math.round(f*T),lote:null,loteMP:A,depositoId:U}})}const om=(e,o,a,i,t,n,s)=>S(e,`INSERT INTO movimientos (id, sector, producto_id, lote, tipo, cantidad, deposito_id, motivo, usuario_id, fecha, dia, compra_id)
     SELECT ?, ?, ?, ?, 'compra', ?,
             COALESCE(?, CASE (SELECT p.tipo FROM productos p WHERE p.id = ?) WHEN 'reventa' THEN '${Se.venta}' ELSE '${Se.materiaPrima}' END),
             ?, ?, ?, ?, ?`,z(),o.sector,o.productoId,o.lote,o.cantidad,o.depositoId,o.productoId,i,t,n,s,a);async function am(e,o,a,i,t,n){return(await O(e,`SELECT sector, producto_id, lote, cantidad, deposito_id FROM movimientos
      WHERE compra_id = ? AND tipo = 'compra' AND cantidad > 0 ORDER BY rowid`,o)).map(d=>S(e,`INSERT INTO movimientos (id, sector, producto_id, lote, tipo, cantidad, deposito_id, motivo, usuario_id, fecha, dia, compra_id)
     SELECT ?, ?, ?, ?, 'compra', ?, ?, ?, ?, ?, ?, ?
      WHERE EXISTS (SELECT 1 FROM compras WHERE id = ? AND anulada_en IS NULL)`,z(),d.sector,d.producto_id,d.lote,-d.cantidad,d.deposito_id,a,i,t,n,o,o))}async function im(e,o){const a=De(o)?xa:H(o,"el proveedor",{max:100}),i=await j(e,"SELECT id, nombre, activo FROM proveedores WHERE id = ?",a);if(!i)throw _("Ese proveedor no existe. Recargá la página y probá de nuevo.");if(!i.activo)throw _(`El proveedor ${i.nombre} está desactivado.`);return i}function tm(e,o){const a=z();return o.partes.map(i=>S(e,`INSERT INTO pagos_proveedor (id, compra_id, proveedor_id, dia_pago, importe, medio, banco, cheque_numero, registro, nota, usuario_id, fecha, dia)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,z(),o.compraId,o.proveedorId,o.diaPago,i.importe,i.medio,i.banco,i.chequeNumero,a,o.nota,o.usuarioId,o.fecha,o.dia))}const nm=e=>e instanceof Error&&e.message.includes("PAGO_EXCEDE_SALDO");Ye.post("/compras",q("compras.registrar"),async e=>{const o=e.get("usuario"),a=Ze(e),i=await P(e),{fecha:t,dia:n}=Y(),s=await im(a,i.proveedorId),d=re(i.comprobante,"El comprobante",60)??"",u=vd(i.diaCompra,"La fecha de la compra",n),p=_e(i.vencimiento,"El vencimiento");if(p&&p<u)throw _("El vencimiento no puede ser anterior a la fecha de la compra.");const E=re(i.nota,"La nota",300)??"",m=await em(a,o,i.items),f=m.some(C=>C.loteMP)?await qp(a,s.id,n):null;for(const C of m)C.loteMP&&(C.lote=f.codigo);const T=m.reduce((C,D)=>C+D.subtotal,0);if(T<=0)throw _("El total de la compra tiene que ser mayor que cero.");if(!De(i.pago))throw _("La compra se carga sin pago. El pago se marca después, en Pendientes de pago.");const g=z(),A=`Compra a ${s.nombre}${d?` (${d})`:""}`,U=[S(a,`INSERT INTO compras (id, proveedor_id, sector, comprobante, dia_compra, vencimiento, total, nota, usuario_id, fecha, dia)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,g,s.id,o.sector,d,u,p,T,E,o.id,t,n),...f?.sentencias??[],...m.map((C,D)=>S(a,`INSERT INTO compra_items (id, compra_id, orden, producto_id, detalle, cantidad, precio_unitario, subtotal, lote, vencimiento)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,C.id,g,D,C.productoId,C.detalle,C.cantidad,C.precio,C.subtotal,C.lote,null)),...m.filter(C=>C.loteMP).map(C=>S(a,`INSERT INTO lotes_mp (id, codigo, insumo, proveedor, proveedor_id, numero_lote, fecha_ingreso, cantidad, unidad, vencimiento, bloqueado,
                             usuario_id, creado_en, producto_id, compra_id)
       VALUES (?, ?, ?, ?, ?, '', ?, ?, ?, '', 0, ?, ?, ?, ?)`,z(),C.lote,C.nombre,s.id===xa?"Varios":s.nombre,s.id,n,C.cantidad,C.loteMP.unidad,o.id,t,C.productoId,g)),...m.filter(C=>C.productoId).map(C=>om(a,C,g,A,o.id,t,n))];try{await a.batch(U)}catch(C){throw Fp(C)?jp():C}return e.json(await Va(a,o,g))});async function wd(e,o){const[a]=await Wi(e,{ids:[o]});if(!a)throw G("No se encontró esa compra.");return a}Ye.post("/compras/:id/pagos",q("compras.pagar",fd),async e=>{const o=e.get("usuario"),a=Ze(e),i=await P(e),t=await wd(a,e.req.param("id"));if(t.estado==="anulada")throw M("compra_anulada","Esa compra está anulada: no se le pueden cargar pagos.");if(t.saldo<=0)throw M("compra_pagada","Esa compra ya está pagada.");const{fecha:n,dia:s}=Y(),d=i.partes!==void 0?_i(i.partes):_i([{medio:Xp(i.medio),importe:i.total===!0?t.saldo:Bp(i.importe,"el importe",1),banco:i.banco,chequeNumero:i.chequeNumero}]);if(i.desdeCaja)throw _("El pago a proveedores no puede salir de una caja de ventas.");if(d.some(E=>!Vu.includes(E.medio)))throw _("Para pagar a proveedores usá efectivo o transferencia de la empresa.");const u=d.reduce((E,m)=>E+m.importe,0);if(u>t.saldo)throw _(`Estás pagando ${jt(u-t.saldo)} de más: la deuda es de ${jt(t.saldo)}.`);const p=vd(i.diaPago,"La fecha del pago",s);try{await a.batch(tm(a,{compraId:t.id,proveedorId:t.proveedorId,diaPago:p,partes:d,nota:re(i.nota,"La nota",300)??"",usuarioId:o.id,fecha:n,dia:s}))}catch(E){throw nm(E)?M("pago_excede_saldo","Ese pago supera lo que falta pagar. Recargá la página: puede que otro pago se haya cargado recién."):E}return e.json(await Va(a,o,t.id))});Ye.post("/pagos-proveedor/:id/anular",q("compras.pagar",fd),async e=>{const o=e.get("usuario"),a=Ze(e),i=await P(e),t=H(i.motivo,"el motivo",{max:300}),[n]=await En(a,"WHERE g.id = ?",e.req.param("id"));if(!n)throw G("No se encontró ese pago.");if(n.anulado)throw M("pago_anulado","Ese pago ya está anulado.");const{fecha:s}=Y(),d=await j(a,"SELECT caja_movimiento_id FROM pagos_proveedor WHERE id = ?",n.id);if((await a.batch([Jt(a,{tabla:"pagos_proveedor",registroId:n.id,accion:"anular",usuarioId:o.id,antes:n,despues:{...n,anulado:!0,motivoAnulacion:t}},"SELECT 1 FROM pagos_proveedor WHERE id = ? AND anulado_en IS NULL",n.id),S(a,"UPDATE pagos_proveedor SET anulado_por = ?, anulado_en = ?, motivo_anulacion = ? WHERE id = ? AND anulado_en IS NULL",o.id,s,t,n.id),...await Bs(a,d?.caja_movimiento_id??null,o.id,s)]))[1].meta.changes===0)throw M("pago_anulado","Ese pago ya está anulado.");return e.json(await Va(a,o,n.compraId))});Ye.post("/compras/:id/anular",q("compras.anular","Las compras las anulan el supervisor o el administrador."),async e=>{const o=e.get("usuario"),a=Ze(e),i=await P(e),t=H(i.motivo,"el motivo",{max:300}),n=await wd(a,e.req.param("id"));if(n.estado==="anulada")throw M("compra_anulada","Esa compra ya está anulada.");if(n.pagado>0)throw M("compra_con_pagos","Esa compra tiene pagos: anulá primero los pagos y después la compra.");const s=await j(a,`SELECT mp.insumo AS descripcion FROM lotes_mp mp WHERE mp.compra_id = ?
        AND EXISTS (SELECT 1 FROM lote_mp_usos r WHERE r.lote_mp_id = mp.id) LIMIT 1`,n.id);if(s)throw M("lote_mp_usado",`No se puede anular: el lote de ${s.descripcion} de esta compra ya se usó en una producción. Si hay que sacarlo, que el administrador lo bloquee en «Materia prima y lotes».`);const{fecha:d,dia:u}=Y(),p=`Anulación de la compra a ${n.proveedorNombre}${n.comprobante?` (${n.comprobante})`:""}`,E=await am(a,n.id,p,o.id,d,u);try{await a.batch([...E,S(a,"UPDATE compras SET anulada_por = ?, anulada_en = ?, motivo_anulacion = ? WHERE id = ? AND anulada_en IS NULL",o.id,d,t,n.id),S(a,"DELETE FROM lotes_mp WHERE compra_id = ? AND NOT EXISTS (SELECT 1 FROM lote_mp_usos r WHERE r.lote_mp_id = lotes_mp.id)",n.id),ae(a,{tabla:"compras",registroId:n.id,accion:"anular",usuarioId:o.id,antes:n,despues:{estado:"anulada",motivo:t}})])}catch(m){throw Li(m)?M("stock_insuficiente","No se puede anular: ya se usó parte de lo comprado y el stock quedaría en negativo. Corregí el stock con un ajuste y después anulá la compra."):m}return e.json(await Va(a,o,n.id))});const rm=3;async function sm(e){const o=Y().dia;return(await O(e,`SELECT * FROM (
       SELECT c.id, p.nombre AS proveedor, c.comprobante, c.vencimiento, ${Ti} AS saldo
         FROM compras c JOIN proveedores p ON p.id = c.proveedor_id
        WHERE c.anulada_en IS NULL AND c.vencimiento IS NOT NULL AND c.vencimiento <= ?
     ) WHERE saldo > 0 ORDER BY vencimiento, proveedor`,Oe(o,rm))).map(i=>{const t=i.vencimiento<o,n=t?`venció el ${lo(i.vencimiento)}`:i.vencimiento===o?"vence hoy":`vence el ${lo(i.vencimiento)}`;return{tipo:t?"compra_vencida":"compra_por_vencer",sector:null,texto:`Compra a ${i.proveedor}${i.comprobante?` (${i.comprobante})`:""} ${n}: faltan ${jt(i.saldo)}.`,enlace:`/compras?ver=pendientes&compra=${encodeURIComponent(i.id)}`}})}async function Cd(e,o,a){const i=Y().dia,t=await O(e,`SELECT c.proveedor_id AS proveedorId, p.nombre AS proveedorNombre, COUNT(*) AS cantidad,
                  SUM(c.total) AS total, SUM(${Ti}) AS saldo
             FROM compras c JOIN proveedores p ON p.id = c.proveedor_id
            WHERE c.anulada_en IS NULL AND c.dia_compra BETWEEN ? AND ? GROUP BY c.proveedor_id, p.nombre`,o,a),n=await En(e,"WHERE g.dia_pago >= ? AND g.dia_pago <= ? AND g.anulado_en IS NULL AND c.anulada_en IS NULL",o,a),s=await O(e,`SELECT ${Ti} AS saldo, c.vencimiento FROM compras c WHERE c.anulada_en IS NULL`),d=await O(e,`SELECT p.categoria_id, k.nombre AS categoria_nombre, SUM(i.subtotal) AS importe
       FROM compra_items i
       JOIN compras c ON c.id = i.compra_id
       LEFT JOIN productos p ON p.id = i.producto_id
       LEFT JOIN categorias k ON k.id = p.categoria_id
      WHERE c.anulada_en IS NULL AND c.dia_compra >= ? AND c.dia_compra <= ?
      GROUP BY p.categoria_id ORDER BY importe DESC`,o,a),u=new Map,p=(T,g)=>(u.has(T)||u.set(T,{proveedorId:T,proveedorNombre:g,comprado:0,pagado:0,saldo:0}),u.get(T));for(const T of t){const g=p(T.proveedorId,T.proveedorNombre);g.comprado+=T.total,g.saldo+=T.saldo}for(const T of n)p(T.proveedorId,T.proveedorNombre).pagado+=T.importe;const E=Go.map(T=>({medio:T,importe:n.filter(g=>g.medio===T).reduce((g,A)=>g+A.importe,0)})).filter(T=>T.importe>0),m=Oe(i,7),f=(await Wi(e,{venceHasta:m,estados:["pendiente","parcial"]})).sort((T,g)=>T.vencimiento.localeCompare(g.vencimiento));return{desde:o,hasta:a,cantidadCompras:t.reduce((T,g)=>T+g.cantidad,0),totalComprado:t.reduce((T,g)=>T+g.total,0),totalPagado:n.reduce((T,g)=>T+g.importe,0),pendientePeriodo:t.reduce((T,g)=>T+g.saldo,0),deudaTotal:s.reduce((T,g)=>T+Math.max(0,g.saldo),0),deudaVencida:s.filter(T=>T.vencimiento!==null&&T.vencimiento<i).reduce((T,g)=>T+Math.max(0,g.saldo),0),porProveedor:[...u.values()].sort((T,g)=>g.comprado-T.comprado||T.proveedorNombre.localeCompare(g.proveedorNombre,"es")),porCategoria:d.map(T=>({categoriaId:T.categoria_id,categoriaNombre:T.categoria_nombre??"Sin categoría (texto libre o producto sin categoría)",importe:T.importe})),porMedio:E,pagos:n,porVencer:f}}Ye.get("/reportes/compras",q("reportes.compras","Este reporte lo ven el supervisor y el administrador."),async e=>{const o=e.req.query(),a=Y().dia,i=De(o.desde)?`${a.slice(0,8)}01`:qa(o.desde,"La fecha desde"),t=De(o.hasta)?a:qa(o.hasta,"La fecha hasta");if(i>t)throw _("La fecha desde no puede ser posterior a la fecha hasta.");return e.json(await Cd(Ze(e),i,t))});function Ze(e){return e.env.DB}const Eo=new ye,jo="Ingresos y egresos los maneja el administrador.",ja=e=>e==null||e==="",Dd={ingreso:["Otros ingresos","Aporte de socios","Devolución","Intereses"],egreso:["Servicios (luz, agua, internet)","Alquiler","Impuestos","Mantenimiento","Limpieza","Transporte","Sueldos","Otros gastos"]};function yd(e){const o=Y().dia,a=ja(e.desde)?zu(o):qa(e.desde,"La fecha desde"),i=ja(e.hasta)?o:qa(e.hasta,"La fecha hasta");if(a>i)throw _("La fecha desde no puede ser posterior a la fecha hasta.");return{desde:a,hasta:i}}const fi=e=>({id:e.id,nombre:e.nombre,categoria:e.categoria,importe:e.importe,diaDelMes:e.dia_del_mes,esSueldo:!!e.es_sueldo,activo:!!e.activo});function Ud(e){if(ja(e))return Y().dia.slice(0,7);if(typeof e!="string"||!/^\d{4}-(0[1-9]|1[0-2])$/.test(e))throw _("El mes va como AAAA-MM.");return e}function Pt(e,o){const[a,i]=e.split("-").map(Number),t=new Date(Date.UTC(a,i,0)).getUTCDate();return`${e}-${String(Math.min(o,t)).padStart(2,"0")}`}async function _n(e,o){return(await O(e,`SELECT g.*, m.id AS movimiento_id, m.importe AS importe_pagado
       FROM gastos_fijos g
       LEFT JOIN ie_movimientos m ON m.gasto_fijo_id = g.id AND m.periodo = ? AND m.anulado_en IS NULL
      WHERE g.activo = 1 OR m.id IS NOT NULL
      ORDER BY g.es_sueldo DESC, g.dia_del_mes, g.nombre`,o)).filter(i=>i.movimiento_id!==null||Be(i.creado_en).slice(0,7)<=o).map(i=>({...fi(i),periodo:o,pagado:i.movimiento_id!==null,movimientoId:i.movimiento_id,importePagado:i.importe_pagado,vence:Pt(o,i.dia_del_mes)}))}function Md(e,o){const a=e.esSueldo!==void 0?qe(e.esSueldo,"Sueldo"):o?.esSueldo??!1,i=e.diaDelMes!==void 0?e.diaDelMes:o?.diaDelMes??1;if(typeof i!="number"||!Number.isInteger(i)||i<1||i>31)throw _("El día del mes tiene que estar entre 1 y 31.");return{nombre:e.nombre!==void 0?H(e.nombre,"el nombre",{max:100}):o.nombre,categoria:e.categoria!==void 0?H(e.categoria,"la categoría",{max:60}):o?.categoria??(a?"Sueldos":"Otros gastos"),importe:e.importe!==void 0?po(e.importe,"el importe",0):o.importe,diaDelMes:i,esSueldo:a}}Eo.get("/gastos-fijos",q("ie.completo",jo),async e=>e.json(await _n(e.env.DB,Ud(e.req.query("periodo")))));Eo.post("/gastos-fijos",q("ie.completo",jo),async e=>{const o=e.env.DB,a=await P(e);a.esSueldo&&ja(a.categoria)&&(a.categoria="Sueldos");const i={id:z(),...Md(a),activo:!0};return await o.batch([S(o,"INSERT INTO gastos_fijos (id, nombre, categoria, importe, dia_del_mes, es_sueldo, activo, creado_en) VALUES (?, ?, ?, ?, ?, ?, 1, ?)",i.id,i.nombre,i.categoria,i.importe,i.diaDelMes,i.esSueldo,Y().fecha),ae(o,{tabla:"gastos_fijos",registroId:i.id,accion:"crear",usuarioId:e.get("usuario").id,despues:i})]),e.json(i)});Eo.patch("/gastos-fijos/:id",q("ie.completo",jo),async e=>{const o=e.env.DB,a=await P(e),i=await j(o,"SELECT * FROM gastos_fijos WHERE id = ?",e.req.param("id"));if(!i)throw G("No se encontró ese gasto fijo.");const t=fi(i),n={...t,...Md(a,t)};return a.activo!==void 0&&(n.activo=qe(a.activo,"activo")),await o.batch([S(o,"UPDATE gastos_fijos SET nombre = ?, categoria = ?, importe = ?, dia_del_mes = ?, es_sueldo = ?, activo = ? WHERE id = ?",n.nombre,n.categoria,n.importe,n.diaDelMes,n.esSueldo,n.activo,t.id),ae(o,{tabla:"gastos_fijos",registroId:t.id,accion:"editar",usuarioId:e.get("usuario").id,antes:t,despues:n})]),e.json(n)});async function qd(e,o){const{fecha:a,dia:i}=Y();if(o.diaMov>i)throw _("La fecha no puede ser posterior a hoy.");try{await e.batch([S(e,`INSERT INTO ie_movimientos (id, tipo, dia_mov, concepto, categoria, importe, medio, gasto_fijo_id, periodo, usuario_id, fecha, dia)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,o.id,o.tipo,o.diaMov,o.concepto,o.categoria,o.importe,o.medio,o.gastoFijoId,o.periodo,o.usuarioId,a,i)])}catch(t){throw t instanceof Error&&/UNIQUE/i.test(t.message)&&/ie_movimientos/.test(t.message)?M("ya_pagado","Ese gasto fijo ya está pagado en ese mes."):t}}Eo.post("/gastos-fijos/:id/pagar",q("ie.completo",jo),async e=>{const o=e.env.DB,a=e.get("usuario"),i=await P(e);if(i.desdeCaja)throw _("Los gastos fijos y sueldos no salen de las cajas de ventas.");const t=await j(o,"SELECT * FROM gastos_fijos WHERE id = ?",e.req.param("id"));if(!t)throw G("No se encontró ese gasto fijo.");const n=Ud(i.periodo);if(n<Be(t.creado_en).slice(0,7))throw _("El gasto todavía no existía en ese mes.");if(await j(o,"SELECT id FROM ie_movimientos WHERE gasto_fijo_id = ? AND periodo = ? AND anulado_en IS NULL",t.id,n))throw M("ya_pagado","Ese gasto fijo ya está pagado en ese mes.");const d=ja(i.importe)?t.importe:po(i.importe,"el importe");if(d<=0)throw _("El importe tiene que ser mayor que cero.");const u=Y().dia,p=_e(i.dia,"La fecha")??u,[E,m]=n.split("-");return await qd(o,{id:z(),tipo:"egreso",diaMov:p,concepto:`${t.nombre} (${m}/${E})`,categoria:t.es_sueldo?"Sueldos":t.categoria,importe:d,medio:Fa(i.medio??"transferencia"),gastoFijoId:t.id,periodo:n,usuarioId:a.id}),e.json(await _n(o,n))});async function dm(e){const o=Y().dia;return(await _n(e,o.slice(0,7))).filter(a=>a.activo&&!a.pagado&&a.vence<=o&&a.importe>0).map(a=>({tipo:"gasto_fijo_pendiente",sector:null,texto:`${a.nombre} venció el ${lo(a.vence)} y no está marcado como pagado.`,enlace:"/finanzas?ver=fijos"}))}Eo.post("/ie",q("ie.completo",jo),async e=>{const o=e.env.DB,a=await P(e);if(a.desdeCaja)throw _("Los movimientos de Administración no afectan las cajas de ventas.");if(a.tipo!=="ingreso"&&a.tipo!=="egreso")throw _("Elegí si es un ingreso o un egreso.");const i=_e(a.dia,"La fecha")??Y().dia,t=z(),n=H(a.concepto,"el concepto",{max:200});if(typeof a.categoria!="string"||!a.categoria.trim())throw _(`Elegí una categoría: ${Dd[a.tipo].join(", ")}.`);return await qd(o,{id:t,tipo:a.tipo,diaMov:i,concepto:n,categoria:H(a.categoria,"la categoría",{max:60}),importe:po(a.importe,"el importe"),medio:Fa(a.medio),gastoFijoId:null,periodo:null,usuarioId:e.get("usuario").id}),e.json({id:t})});Eo.post("/ie/:id/anular",q("ie.completo",jo),async e=>{const o=e.env.DB,a=e.get("usuario"),i=await P(e),t=H(i.motivo,"el motivo",{max:300}),n=await j(o,"SELECT id, anulado_en, caja_movimiento_id FROM ie_movimientos WHERE id = ?",e.req.param("id"));if(!n)throw G("No se encontró ese movimiento.");if(n.anulado_en)throw M("ya_anulado","Ese movimiento ya está anulado.");const{fecha:s}=Y();return await o.batch([...await Bs(o,n.caja_movimiento_id,a.id,s),S(o,"UPDATE ie_movimientos SET anulado_por = ?, anulado_en = ?, motivo_anulacion = ? WHERE id = ?",a.id,s,t,n.id)]),e.json({id:n.id})});async function Fd(e,o,a,i){const n=(await O(e,`SELECT g.id, g.dia_pago, g.importe, g.medio, g.banco, g.cheque_numero, g.caja_movimiento_id, p.nombre AS proveedor, c.comprobante, u.nombre AS usuario
       FROM pagos_proveedor g JOIN compras c ON c.id = g.compra_id JOIN proveedores p ON p.id = g.proveedor_id JOIN usuarios u ON u.id = g.usuario_id
      WHERE g.anulado_en IS NULL AND c.anulada_en IS NULL AND g.dia_pago >= ? AND g.dia_pago <= ?`,o,a)).map(f=>({id:f.id,tipo:"egreso",dia:f.dia_pago,concepto:`Pago a ${f.proveedor}${f.comprobante?` (${f.comprobante})`:""}${f.banco?` · ${ns({medio:f.medio,banco:f.banco,chequeNumero:f.cheque_numero})}`:""}`,categoria:"Pagos a proveedores",importe:f.importe,medio:f.medio,origen:"proveedor",usuarioNombre:f.usuario,anulado:!1,desdeCaja:f.caja_movimiento_id!==null}));if(!i){const[f,T]=await Promise.all([O(e,`SELECT v.dia, p.medio, SUM(p.importe * p.signo) AS total, COUNT(DISTINCT v.id) AS cantidad
           FROM venta_pagos p JOIN ventas v ON v.id = p.venta_id
          WHERE v.anulada_en IS NULL AND v.dia >= ? AND v.dia <= ? GROUP BY v.dia, p.medio`,o,a),O(e,`SELECT m.id, m.tipo, m.dia_mov, m.concepto, m.categoria, m.importe, m.medio, m.gasto_fijo_id, u.nombre AS usuario, m.anulado_en, m.caja_movimiento_id
           FROM ie_movimientos m JOIN usuarios u ON u.id = m.usuario_id
          WHERE m.dia_mov >= ? AND m.dia_mov <= ?`,o,a)]);n.push(...f.map(g=>({id:`ventas-${g.dia}-${g.medio}`,tipo:"ingreso",dia:g.dia,concepto:`Ventas del día (${g.cantidad} ${g.cantidad===1?"venta":"ventas"})`,categoria:"Ventas",importe:g.total,medio:g.medio,origen:"venta",usuarioNombre:null,anulado:!1,desdeCaja:!1})),...T.map(g=>({id:g.id,tipo:g.tipo,dia:g.dia_mov,concepto:g.concepto,categoria:g.categoria,importe:g.importe,medio:g.medio,origen:g.gasto_fijo_id?"gasto_fijo":"manual",usuarioNombre:g.usuario,anulado:g.anulado_en!==null,desdeCaja:g.caja_movimiento_id!==null})))}n.sort((f,T)=>T.dia.localeCompare(f.dia)||f.tipo.localeCompare(T.tipo));const s=n.filter(f=>!f.anulado&&(f.origen==="venta"||f.origen==="proveedor")),d=f=>s.filter(T=>T.tipo===f).reduce((T,g)=>T+g.importe,0),u=new Map,p=new Map;for(const f of s){const T=p.get(f.dia)??{dia:f.dia,ingresos:0,egresos:0};f.tipo==="ingreso"?T.ingresos+=f.importe:T.egresos+=f.importe,p.set(f.dia,T);const g=`${f.tipo}|${f.categoria}`;u.has(g)||u.set(g,{tipo:f.tipo,categoria:f.categoria,importe:0}),u.get(g).importe+=f.importe}const E=d("ingreso"),m=d("egreso");return{desde:o,hasta:a,soloProveedores:i,ingresos:E,egresos:m,resultado:E-m,porDia:[...p.values()].sort((f,T)=>f.dia.localeCompare(T.dia)),porCategoria:[...u.values()].sort((f,T)=>f.tipo.localeCompare(T.tipo)||T.importe-f.importe),porMedio:Go.map(f=>({medio:f,ingresos:s.filter(T=>T.medio===f&&T.tipo==="ingreso").reduce((T,g)=>T+g.importe,0),egresos:s.filter(T=>T.medio===f&&T.tipo==="egreso").reduce((T,g)=>T+g.importe,0)})).filter(f=>f.ingresos||f.egresos),movimientos:n}}Eo.get("/ie",async e=>{const o=e.get("usuario"),a=ce(o,"ie.completo");if(!a&&!ce(o,"ie.egresos_proveedores"))throw oe(jo);const{desde:i,hasta:t}=yd(e.req.query());return e.json(await Fd(e.env.DB,i,t,!a))});Eo.get("/ie/categorias",q("ie.completo",jo),async e=>{const o=await O(e.env.DB,"SELECT DISTINCT tipo, categoria FROM ie_movimientos"),a=i=>[...new Set([...Dd[i],...o.filter(t=>t.tipo===i).map(t=>t.categoria)])];return e.json({ingreso:a("ingreso"),egreso:a("egreso")})});function cm(e,o){const a=[];let[i,t]=e.slice(0,7).split("-").map(Number);const n=o.slice(0,7);for(;;){const s=`${i}-${String(t).padStart(2,"0")}`;if(a.push(s),s>=n)return a;if(a.length>=120)throw _("Elegí un período de hasta 10 años para el reporte detallado.");t++,t>12&&(t=1,i++)}}async function um(e,o,a){const[i,t,n]=await Promise.all([O(e,`SELECT v.dia,
              SUM(v.anulada_en IS NULL AND v.total > 0) AS cantidad,
              SUM(v.anulada_en IS NULL AND v.total = 0) AS sinCobro,
              SUM(CASE WHEN v.anulada_en IS NULL THEN v.subtotal ELSE 0 END) AS bruto,
              SUM(CASE WHEN v.anulada_en IS NULL THEN v.descuento ELSE 0 END) AS descuentos,
              SUM(CASE WHEN v.anulada_en IS NULL THEN v.total ELSE 0 END) AS importe,
              SUM(v.anulada_en IS NOT NULL) AS anuladas,
              SUM(v.anulada_en IS NULL AND EXISTS (SELECT 1 FROM facturas f WHERE f.venta_id = v.id)) AS facturas
         FROM ventas v WHERE v.dia BETWEEN ? AND ? GROUP BY v.dia ORDER BY v.dia`,o,a),O(e,`SELECT p.medio, COUNT(DISTINCT v.id) AS cantidad, SUM(p.importe * p.signo) AS importe
         FROM venta_pagos p JOIN ventas v ON v.id = p.venta_id
        WHERE v.anulada_en IS NULL AND v.dia BETWEEN ? AND ? GROUP BY p.medio`,o,a),O(e,`SELECT i.producto_id AS productoId, MAX(i.nombre) AS nombre, SUM(i.cantidad) AS cantidad,
              SUM(i.peso_gramos) AS pesoGramos, SUM(i.subtotal) AS importe
         FROM venta_items i JOIN ventas v ON v.id = i.venta_id
        WHERE v.anulada_en IS NULL AND v.dia BETWEEN ? AND ? GROUP BY i.producto_id ORDER BY importe DESC, nombre`,o,a)]),s=p=>i.reduce((E,m)=>E+m[p],0),d=s("cantidad"),u=s("importe");return{cantidad:d,total:u,sinCobro:s("sinCobro"),bruto:s("bruto"),descuentos:s("descuentos"),anuladas:s("anuladas"),facturas:s("facturas"),ticketPromedio:d?Math.round(u/d):0,porDia:i.filter(p=>p.cantidad||p.sinCobro).map(({dia:p,cantidad:E,importe:m})=>({dia:p,cantidad:E,importe:m})),porMedio:t.sort((p,E)=>Go.indexOf(p.medio)-Go.indexOf(E.medio)),porProducto:n}}async function lm(e,o,a){const i=cm(o,a),[t,n]=await Promise.all([O(e,"SELECT * FROM gastos_fijos ORDER BY dia_del_mes, nombre"),O(e,`SELECT id, gasto_fijo_id, periodo, dia_mov, importe FROM ie_movimientos
        WHERE gasto_fijo_id IS NOT NULL AND anulado_en IS NULL AND dia_mov <= ? AND (dia_mov >= ? OR periodo BETWEEN ? AND ?)`,a,o,i[0],i[i.length-1])]),s=new Map(t.map(p=>[p.id,p])),d=new Set(n.map(p=>`${p.gasto_fijo_id}|${p.periodo}`)),u=[];for(const p of n){if(p.dia_mov<o)continue;const E=s.get(p.gasto_fijo_id);u.push({...fi(E),periodo:p.periodo,pagado:!0,movimientoId:p.id,importePagado:p.importe,vence:Pt(p.periodo,E.dia_del_mes)})}for(const p of t){const E=Be(p.creado_en);if(!(!p.activo||E>a))for(const m of i)m<E.slice(0,7)||d.has(`${p.id}|${m}`)||u.push({...fi(p),periodo:m,pagado:!1,movimientoId:null,importePagado:null,vence:Pt(m,p.dia_del_mes)})}return u.sort((p,E)=>p.periodo.localeCompare(E.periodo)||p.nombre.localeCompare(E.nombre))}Eo.get("/reportes/detallado",q("reportes.detallados","El reporte detallado lo ve el administrador."),async e=>{const o=e.env.DB,{desde:a,hasta:i}=yd(e.req.query()),[t,n,s,d,u]=await Promise.all([um(o,a,i),Xa(o,"WHERE c.dia >= ? AND c.dia <= ?",a,i),Fd(o,a,i,!1),Cd(o,a,i),lm(o,a,i)]),p=n.filter(h=>h.diferencia!==null),E=u.filter(h=>h.esSueldo),m=u.filter(h=>!h.esSueldo),f=h=>h.filter(L=>L.pagado).reduce((L,B)=>L+(B.importePagado??0),0),T=h=>h.filter(L=>!L.pagado&&L.activo).reduce((L,B)=>L+B.importe,0),{movimientos:g,soloProveedores:A,desde:U,hasta:C,...D}=s;return e.json({desde:a,hasta:i,ventas:t,cajas:n,diferenciasCaja:p.length?p.reduce((h,L)=>h+L.diferencia,0):null,ie:D,sueldos:{pagados:f(E),pendientes:T(E),detalle:E},gastosFijos:{pagados:f(m),pendientes:T(m)},compras:{total:d.totalComprado,pagado:d.totalPagado,deudaTotal:d.deudaTotal}})});const Bi=new ye,pm=["falla","incidencia"],mm="No tenés permiso para reportar fallas de máquinas.",Em="Las fallas e incidencias las marcan como resueltas el supervisor o el administrador.",_m=`SELECT i.id, i.maquina_id, m.nombre AS maquina_nombre, m.numero AS maquina_numero, m.sector, i.tipo,
    i.descripcion, i.usuario_id, u.nombre AS usuario_nombre, i.fecha, i.dia, i.resuelta_en, i.resuelta_por,
    r.nombre AS resuelta_por_nombre, i.resolucion
  FROM incidencias i
  JOIN maquinas m ON m.id = i.maquina_id
  JOIN usuarios u ON u.id = i.usuario_id
  LEFT JOIN usuarios r ON r.id = i.resuelta_por`,Nm=e=>({id:e.id,maquinaId:e.maquina_id,maquinaNombre:e.maquina_nombre,maquinaNumero:e.maquina_numero,sector:e.sector,tipo:e.tipo,descripcion:e.descripcion,usuarioId:e.usuario_id,usuarioNombre:e.usuario_nombre,fecha:e.fecha,dia:e.dia,resueltaEn:e.resuelta_en,resueltaPor:e.resuelta_por,resueltaPorNombre:e.resuelta_por_nombre,resolucion:e.resolucion});async function ma(e,o={}){const a=[],i=[],t=(d,u,...p)=>{d&&(a.push(u),i.push(...p))};t(o.id,"i.id = ?",o.id??null),t(o.sector,"m.sector = ?",o.sector??null),t(o.maquina,"i.maquina_id = ?",o.maquina??null),t(o.desde,"i.dia >= ?",o.desde??null),t(o.hasta,"i.dia <= ?",o.hasta??null),t(o.soloAbiertas,"i.resuelta_en IS NULL");const n=a.length?`WHERE ${a.join(" AND ")}`:"";return(await O(e,`${_m} ${n} ORDER BY i.fecha DESC, i.id LIMIT 2000`,...i)).map(Nm)}async function Tm(e,o){return(await ma(e,{sector:o,soloAbiertas:!0})).map(i=>({tipo:"incidencia_maquina",sector:i.sector,texto:`${rs[i.tipo]} en N° ${i.maquinaNumero} · ${i.maquinaNombre}: ${i.descripcion}`,enlace:`/maquinas?maquina=${i.maquinaId}`}))}Bi.get("/incidencias",q("maquinas.ver"),async e=>{const o=e.req.query(),a=Ae(e.get("usuario"),o.sector),i=_e(o.desde,"La fecha desde"),t=_e(o.hasta,"La fecha hasta");if(i&&t&&i>t)throw _("La fecha desde no puede ser posterior a la fecha hasta.");if(o.maquina&&o.maquina.length>100)throw _("La máquina no es válida.");return e.json(await ma(e.env.DB,{sector:a,maquina:o.maquina||null,desde:i,hasta:t,soloAbiertas:o.abiertas==="1"||o.abiertas==="true"}))});Bi.post("/incidencias",q("maquinas.reportar",mm),async e=>{const o=await P(e),a=e.get("usuario"),i=e.env.DB,t=H(o.maquinaId,"la máquina",{max:100}),n=await j(i,"SELECT id, sector, activo FROM maquinas WHERE id = ?",t);if(!n)throw G("No se encontró esa máquina.");if(a.sector&&a.sector!==n.sector)throw oe("Solo podés reportar fallas de las máquinas de tu sector.");if(!n.activo)throw _("Esa máquina está dada de baja. Elegí otra.");const s=ua(o.tipo,pm,"El tipo (falla o incidencia)"),d=H(o.descripcion,"qué pasó",{max:500}),u=z(),{fecha:p,dia:E}=Y();await i.batch([S(i,"INSERT INTO incidencias (id, maquina_id, usuario_id, fecha, dia, tipo, descripcion) VALUES (?, ?, ?, ?, ?, ?, ?)",u,n.id,a.id,p,E,s,d),ae(i,{tabla:"incidencias",registroId:u,accion:"crear",usuarioId:a.id,despues:{maquinaId:t,tipo:s,descripcion:d}})]);const[m]=await ma(i,{id:u});return e.json(m)});Bi.post("/incidencias/:id/resolver",q("maquinas.incidencia",Em),async e=>{const o=e.env.DB,a=e.get("usuario"),i=await P(e).catch(()=>({})),[t]=await ma(o,{id:e.req.param("id")});if(!t)throw G("No se encontró esa incidencia.");if(a.sector&&a.sector!==t.sector)throw oe("Solo podés ver y cargar datos de tu sector.");if(t.resueltaEn)throw M("ya_resuelta",`Esta incidencia ya la resolvió ${t.resueltaPorNombre??"otra persona"}.`);const n=re(i.resolucion,"Qué se hizo",500),{fecha:s}=Y(),[d]=await o.batch([S(o,"UPDATE incidencias SET resuelta_por = ?, resuelta_en = ?, resolucion = ? WHERE id = ? AND resuelta_en IS NULL",a.id,s,n,t.id),ae(o,{tabla:"incidencias",registroId:t.id,accion:"resolver",usuarioId:a.id,antes:{resueltaEn:null},despues:{resueltaPor:a.id,resueltaEn:s,resolucion:n}})]);if(d.meta.changes===0)throw M("ya_resuelta","Esta incidencia ya la resolvió otra persona.");const[u]=await ma(o,{id:t.id});return e.json(u)});const jd=e=>{let o="";for(let a=0;a<e.length;a+=32768)o+=String.fromCharCode(...e.subarray(a,a+32768));return btoa(o)},Hd=e=>Uint8Array.from(atob(e),o=>o.charCodeAt(0));async function Xi(e,o,a,i){e.ARCHIVOS?await e.ARCHIVOS.put(o,a,{httpMetadata:{contentType:i}}):await mo(e.DB,"INSERT OR REPLACE INTO archivos (clave, tipo, datos, bytes, creado_en) VALUES (?, ?, ?, ?, ?)",o,i,jd(a),a.length,new Date().toISOString())}async function xi(e,o){if(e.ARCHIVOS){const i=await e.ARCHIVOS.get(o);return i?{datos:new Uint8Array(await i.arrayBuffer()),tipo:i.httpMetadata?.contentType??"application/octet-stream"}:null}const a=await j(e.DB,"SELECT tipo, datos FROM archivos WHERE clave = ?",o);return a?{datos:Hd(a.datos),tipo:a.tipo}:null}const bt=(e,o,a)=>String.fromCharCode(...e.subarray(o,a)),fm={"image/jpeg":e=>e[0]===255&&e[1]===216&&e[2]===255,"image/png":e=>bt(e,0,8)===`PNG\r

`,"image/webp":e=>bt(e,0,4)==="RIFF"&&bt(e,8,12)==="WEBP"};function vm(e){const o=/^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(e);if(!o)return null;let a;try{a=Hd(o[2])}catch{return null}return fm[o[1]](a)?{tipo:o[1],datos:a}:null}function Nn(e,o){return`data:${o};base64,${jd(e)}`}const yr=1.5*1024*1024,hm={"image/jpeg":"jpg","image/png":"png","image/webp":"webp"};function Tn(e){if(e==null||e==="")return null;if(typeof e!="string")throw _("La foto no es una imagen válida.");if(Math.floor((e.length-e.indexOf(",")-1)*3/4)>yr+2)throw _("La foto es muy pesada. Sacala de nuevo o elegí otra.");const o=vm(e);if(!o)throw _("La foto no es una imagen válida (JPEG, PNG o WEBP).");if(o.datos.length>yr)throw _("La foto es muy pesada. Sacala de nuevo o elegí otra.");return{...o,extension:hm[o.tipo]}}const Zo=new ye,gm=["X","XX","-"],Ur=`SELECT l.id, l.area_id, a.nombre AS area_nombre, l.sector, l.usuario_id, u.nombre AS usuario_nombre,
    l.fecha, l.dia, l.comentario, l.controlado_por, c.nombre AS controlado_por_nombre, l.controlado_en, l.foto_clave,
    l.anulada_en, n.nombre AS anulada_por_nombre, l.motivo_anulacion
  FROM limpiezas l
  JOIN areas_limpieza a ON a.id = l.area_id
  JOIN usuarios u ON u.id = l.usuario_id
  LEFT JOIN usuarios c ON c.id = l.controlado_por
  LEFT JOIN usuarios n ON n.id = l.anulada_por`;async function Ea(e,o={}){let a;if(o.ids){if(!o.ids.length)return[];a=await Re(e,o.ids,t=>`${Ur} WHERE l.id IN (${t})`),a.sort((t,n)=>n.fecha.localeCompare(t.fecha))}else{const t=[],n=[],s=(u,p,...E)=>{u&&(t.push(p),n.push(...E))};s(o.sector,"l.sector = ?",o.sector??null),s(o.area,"l.area_id = ?",o.area??null),s(o.desde,"l.dia >= ?",o.desde??null),s(o.hasta,"l.dia <= ?",o.hasta??null),s(o.sinControlar,"l.controlado_por IS NULL AND l.anulada_en IS NULL");const d=t.length?`WHERE ${t.join(" AND ")}`:"";a=await O(e,`${Ur} ${d} ORDER BY l.fecha DESC, l.id LIMIT ?`,...n,o.limite??1e3)}if(!a.length)return[];const i=await Re(e,a.map(t=>t.id),t=>`SELECT lm.limpieza_id, lm.tarea_id, t.nombre, lm.marca, lm.numero
              FROM limpieza_marcas lm JOIN tareas_limpieza t ON t.id = lm.tarea_id
             WHERE lm.limpieza_id IN (${t}) ORDER BY t.orden, t.nombre`);return a.map(t=>({id:t.id,areaId:t.area_id,areaNombre:t.area_nombre,sector:t.sector,usuarioId:t.usuario_id,usuarioNombre:t.usuario_nombre,fecha:t.fecha,dia:t.dia,comentario:t.comentario,marcas:i.filter(n=>n.limpieza_id===t.id).map(n=>({tareaId:n.tarea_id,tareaNombre:n.nombre,marca:n.marca,numero:n.numero})),controladoPor:t.controlado_por,controladoPorNombre:t.controlado_por_nombre,controladoEn:t.controlado_en,tieneFoto:!!t.foto_clave,anuladaEn:t.anulada_en,anuladaPorNombre:t.anulada_por_nombre,motivoAnulacion:t.motivo_anulacion}))}function bm(e){const o=e.slice(0,3),a=e.length-o.length;return a>0?`${o.join(", ")} y ${a} más`:o.length>1?`${o.slice(0,-1).join(", ")} y ${o[o.length-1]}`:o[0]}const Lm=864e5,Rm=(e,o)=>Math.round((Date.parse(`${o}T00:00:00Z`)-Date.parse(`${e}T00:00:00Z`))/Lm);async function Pd(e,o,a=Be()){const i=await O(e,`SELECT a.nombre, a.frecuencia_dias,
            (SELECT GROUP_CONCAT(x.sector) FROM areas_sectores x WHERE x.area_id = a.id) AS sectores,
            (SELECT MAX(l.dia) FROM limpiezas l WHERE l.area_id = a.id AND l.anulada_en IS NULL) AS ultimo
       FROM areas_limpieza a
      WHERE a.activo = 1 AND a.frecuencia_dias IS NOT NULL
        ${o?"AND a.id IN (SELECT area_id FROM areas_sectores WHERE sector = ?)":""}
      ORDER BY a.orden, a.nombre`,...o?[o]:[]),t=[];for(const n of i){const s=n.frecuencia_dias===1?"todos los días":`cada ${n.frecuencia_dias} días`,d=n.ultimo?Rm(n.ultimo,a):null;if(d!==null&&d<=n.frecuencia_dias)continue;const u=(n.sectores??"").split(",").filter(_a);t.push({tipo:"limpieza_atrasada",sector:o??(u.length===1?u[0]:null),texto:d===null?`${n.nombre}: todavía no tiene limpiezas registradas (se pide limpiar ${s}).`:`${n.nombre}: hace ${d} días que no se limpia (se pide limpiar ${s}).`,enlace:"/limpieza"})}return t}Zo.get("/limpieza/alertas",q("limpieza.ver"),async e=>{const o=Ae(e.get("usuario"),e.req.query("sector"));return e.json(await Pd(e.env.DB,o))});Zo.get("/limpiezas",q("limpieza.ver"),async e=>{const o=e.req.query(),a=Ae(e.get("usuario"),o.sector);return e.json(await Ea(e.env.DB,{sector:a,area:o.area||null,desde:_e(o.desde,"Desde"),hasta:_e(o.hasta,"Hasta"),sinControlar:o.sinControlar==="1"||o.sinControlar==="true"}))});Zo.post("/limpiezas",q("limpieza.cargar"),async e=>{const o=await P(e),a=e.get("usuario"),i=e.env.DB,t=H(o.areaId,"el área",{max:100}),n=await j(i,"SELECT id, nombre, activo FROM areas_limpieza WHERE id = ?",t);if(!n)throw G("No se encontró esa área de limpieza.");const s=(await O(i,"SELECT sector FROM areas_sectores WHERE area_id = ?",n.id)).map(h=>h.sector);let d;if(a.sector){if(d=Ae(a,o.sector,!0),!s.includes(d))throw oe("Esa área no es de tu sector.")}else if(o.sector!==void 0&&o.sector!==null&&o.sector!==""){if(!_a(o.sector))throw _("Sector desconocido.");if(!s.includes(o.sector))throw _("Esa área no la carga ese sector.");d=o.sector}else if(s.length===1)d=s[0];else throw _("Indicá el sector: esta área la cargan varios sectores.");if(!n.activo)throw _("Esa área está dada de baja. Elegí otra.");const u=await O(i,"SELECT id, nombre, pide_numero FROM tareas_limpieza WHERE area_id = ? AND activo = 1 ORDER BY orden, nombre",n.id);if(!u.length)throw _("Esta área no tiene tareas para marcar.");const p=Zt(o.marcas,"marcar las tareas",{min:1,max:300}),E=new Map;for(const h of p){if(!h||typeof h!="object")throw _("Las marcas no son válidas.");const L=u.find(J=>J.id===h.tareaId);if(!L)throw _("Hay una tarea que no es de esta área o ya no está activa. Volvé a abrir la lista.");if(E.has(L.id))throw _(`«${L.nombre}» está marcada dos veces.`);if(typeof h.marca!="string"||!gm.includes(h.marca))throw _(`Elegí X, XX o - para «${L.nombre}».`);const B=h.marca,x=re(h.numero,`El N° de equipo de «${L.nombre}»`,30);if(x&&!L.pide_numero)throw _(`«${L.nombre}» no lleva N° de equipo.`);E.set(L.id,{marca:B,numero:B==="-"?null:x})}const m=u.filter(h=>!E.has(h.id));if(m.length)throw _(m.length===1?`Falta marcar «${m[0].nombre}» (X, XX o -).`:`Faltan marcar ${m.length} tareas: ${bm(m.map(h=>h.nombre))}.`);const f=re(o.comentario,"El comentario",500)??"",T=Tn(o.foto),g=z(),{fecha:A,dia:U}=Y();let C=null;T&&(C=`fotos/limpieza/${g}.${T.extension}`,await Xi(e.env,C,T.datos,T.tipo)),await i.batch([S(i,"INSERT INTO limpiezas (id, area_id, sector, usuario_id, fecha, dia, comentario, foto_clave) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",g,n.id,d,a.id,A,U,f,C),...u.map(h=>{const L=E.get(h.id);return S(i,"INSERT INTO limpieza_marcas (limpieza_id, tarea_id, marca, numero) VALUES (?, ?, ?, ?)",g,h.id,L.marca,L.numero)})]);const[D]=await Ea(i,{ids:[g]});return e.json(D)});Zo.post("/limpiezas/:id/control",q("limpieza.controlar","Solo el administrador o el supervisor pueden controlar la limpieza."),async e=>{const o=e.env.DB,a=e.get("usuario"),[i]=await Ea(o,{ids:[e.req.param("id")]});if(!i)throw G("No se encontró esa limpieza.");if(i.anuladaEn)throw M("ya_anulada","Esta limpieza está anulada: no se controla.");if(i.controladoPor)throw M("ya_controlada",`Esta limpieza ya la controló ${i.controladoPorNombre??"otra persona"}.`);if(e.req.query("enGrupo")==="1"&&i.marcas.some(d=>d.marca==="-"))throw M("requiere_revision","Hay tareas sin hacer. Revisá esta planilla individualmente.");const{fecha:t}=Y(),[,n]=await o.batch([Jt(o,{tabla:"limpiezas",registroId:i.id,accion:"controlar",usuarioId:a.id,antes:{controladoPor:null,controladoEn:null},despues:{controladoPor:a.id,controladoEn:t}},"SELECT 1 FROM limpiezas WHERE id = ? AND controlado_por IS NULL AND anulada_en IS NULL",i.id),S(o,"UPDATE limpiezas SET controlado_por = ?, controlado_en = ? WHERE id = ? AND controlado_por IS NULL AND anulada_en IS NULL",a.id,t,i.id)]);if(n.meta.changes===0)throw M("ya_controlada","Esta limpieza ya la controló otra persona.");const[s]=await Ea(o,{ids:[i.id]});return e.json(s)});Zo.post("/limpiezas/:id/anular",q("limpieza.controlar","Solo el administrador o el supervisor pueden anular una limpieza."),async e=>{const o=e.env.DB,a=e.get("usuario"),i=await P(e),t=H(i.motivo,"el motivo",{max:300}),[n]=await Ea(o,{ids:[e.req.param("id")]});if(!n)throw G("No se encontró esa limpieza.");if(n.anuladaEn)throw M("ya_anulada",`Esta limpieza ya la anuló ${n.anuladaPorNombre??"otra persona"}.`);const{fecha:s}=Y(),[d]=await o.batch([S(o,"UPDATE limpiezas SET anulada_por = ?, anulada_en = ?, motivo_anulacion = ? WHERE id = ? AND anulada_en IS NULL",a.id,s,t,n.id),ae(o,{tabla:"limpiezas",registroId:n.id,accion:"anular",usuarioId:a.id,antes:{anuladaEn:null},despues:{anuladaPor:a.id,anuladaEn:s,motivo:t}})]);if(d.meta.changes===0)throw M("ya_anulada","Esta limpieza ya la anuló otra persona.");const[u]=await Ea(o,{ids:[n.id]});return e.json(u)});Zo.get("/limpiezas/:id/foto",q("limpieza.ver"),async e=>{const o=await j(e.env.DB,"SELECT foto_clave, sector FROM limpiezas WHERE id = ?",e.req.param("id"));if(!o)throw G("No se encontró esa limpieza.");const a=e.get("usuario");if(a.sector&&a.sector!==o.sector)throw oe("Solo podés ver y cargar datos de tu sector.");if(!o.foto_clave)throw G("Este reporte no tiene foto.");const i=await xi(e.env,o.foto_clave);if(!i)throw G("No se encontró la foto.");return e.json({dataUrl:Nn(i.datos,i.tipo)})});const Vi=new ye,Sm=["inicio","fin","inicial","intermedia","otro"],Om=["funciona","con_fallas","fuera_de_servicio"];function Im(e,o){return o===null?!1:e.tempMin!==null&&o<e.tempMin||e.tempMax!==null&&o>e.tempMax}const Mr=`SELECT l.id, l.maquina_id, m.nombre AS maquina_nombre, m.numero AS maquina_numero, m.sector,
    l.usuario_id, u.nombre AS usuario_nombre, l.fecha, l.dia, l.momento, l.estado, l.temperatura, l.fuera_de_rango,
    l.observacion, l.mantenimiento, l.mantenimiento_por, l.foto_clave
  FROM lecturas l JOIN maquinas m ON m.id = l.maquina_id JOIN usuarios u ON u.id = l.usuario_id`,qr=e=>({id:e.id,maquinaId:e.maquina_id,maquinaNombre:e.maquina_nombre,maquinaNumero:e.maquina_numero,sector:e.sector,usuarioId:e.usuario_id,usuarioNombre:e.usuario_nombre,fecha:e.fecha,dia:e.dia,momento:e.momento,estado:e.estado,temperatura:e.temperatura,fueraDeRango:!!e.fuera_de_rango,observacion:e.observacion,mantenimiento:e.mantenimiento,mantenimientoPor:e.mantenimiento_por,tieneFoto:!!e.foto_clave});async function fn(e,o={}){if(o.ids)return o.ids.length?(await Re(e,o.ids,u=>`${Mr} WHERE l.id IN (${u})`)).sort((u,p)=>p.fecha.localeCompare(u.fecha)).map(qr):[];const a=[],i=[],t=(d,u,...p)=>{d&&(a.push(u),i.push(...p))};t(o.sector,"m.sector = ?",o.sector??null),t(o.maquina,"l.maquina_id = ?",o.maquina??null),t(o.desde,"l.dia >= ?",o.desde??null),t(o.hasta,"l.dia <= ?",o.hasta??null),t(o.fueraDeRango,"l.fuera_de_rango = 1"),t(o.conFallas,"l.estado IN ('con_fallas', 'fuera_de_servicio')"),t(o.paraReporte,"(l.fuera_de_rango = 1 OR l.estado IN ('con_fallas', 'fuera_de_servicio'))");const n=a.length?`WHERE ${a.join(" AND ")}`:"";return(await O(e,`${Mr} ${n} ORDER BY l.fecha DESC, l.id LIMIT ?`,...i,o.limite??2e3)).map(qr)}const Da=e=>`${String(e).replace("-","−").replace(".",",")} °C`;function Am(e,o){return e!==null&&o!==null?`${Da(e).replace(" °C","")} a ${Da(o)}`:e!==null?`≥ ${Da(e)}`:`≤ ${Da(o)}`}async function wm(e,o,a=Be()){return(await O(e,`SELECT m.id, m.numero, m.nombre, m.sector, m.temp_min, m.temp_max, l.temperatura,
        (SELECT MIN(x.fecha) FROM lecturas x WHERE x.maquina_id = m.id AND x.fuera_de_rango = 1
           AND x.fecha > COALESCE((SELECT MAX(y.fecha) FROM lecturas y WHERE y.maquina_id = m.id AND y.fuera_de_rango = 0), '')) AS desde
      FROM maquinas m
      JOIN sectores s ON s.id = m.sector
      JOIN lecturas l ON l.id = (SELECT u.id FROM lecturas u WHERE u.maquina_id = m.id ORDER BY u.fecha DESC, u.id LIMIT 1)
      WHERE m.activo = 1 AND l.fuera_de_rango = 1 ${o?"AND m.sector = ?":""}
      ORDER BY s.orden, m.numero`,...o?[o]:[])).map(t=>{const n=Math.round((Date.parse(a)-Date.parse(Be(t.desde)))/864e5),s=n<=0?"":n===1?" Lleva 1 día así.":` Lleva ${n} días así.`;return{tipo:"temperatura_fuera_de_rango",sector:t.sector,texto:`N° ${t.numero} · ${t.nombre}: ${Da(t.temperatura)}, fuera de rango (${Am(t.temp_min,t.temp_max)}) desde el ${ko(t.desde)}.${s} Revisá la máquina y cargá una lectura nueva.`,enlace:`/maquinas?maquina=${t.id}`}})}const Fr=e=>e==="1"||e==="true";Vi.get("/lecturas",q("maquinas.ver"),async e=>{const o=e.req.query(),a=Ae(e.get("usuario"),o.sector);return e.json(await fn(e.env.DB,{sector:a,maquina:o.maquina||null,desde:_e(o.desde,"Desde"),hasta:_e(o.hasta,"Hasta"),fueraDeRango:Fr(o.fueraDeRango),conFallas:Fr(o.conFallas)}))});Vi.post("/lecturas",q("maquinas.lectura","El estado y la temperatura los carga el sector. Podés reportar una falla o incidencia."),async e=>{const o=await P(e),a=e.get("usuario"),i=e.env.DB,t=H(o.maquinaId,"la máquina",{max:100}),n=await j(i,"SELECT id, sector, nombre, tipo, temp_min, temp_max, activo FROM maquinas WHERE id = ?",t);if(!n)throw G("No se encontró esa máquina.");if(Ae(a,n.sector,!0),!n.activo)throw _("Esa máquina está dada de baja. Elegí otra.");const s=ua(o.momento,Sm,"El momento de la lectura"),d=ua(o.estado,Om,"El estado de la máquina");let u=null;if(o.temperatura!==void 0&&o.temperatura!==null&&o.temperatura!==""){if(typeof o.temperatura!="number"||!Number.isFinite(o.temperatura))throw _("La temperatura tiene que ser un número.");if(o.temperatura<-60||o.temperatura>300)throw _("Revisá la temperatura: tiene que estar entre −60 °C y 300 °C.");u=Math.round(o.temperatura*10)/10}const p={tempMin:n.temp_min,tempMax:n.temp_max};if((p.tempMin!==null||p.tempMax!==null)&&u===null&&d!=="fuera_de_servicio")throw _("Cargá la temperatura actual: en esta máquina es obligatoria.");const m=re(o.observacion,"La observación",500)??"",f=re(o.mantenimiento,"El mantenimiento",500),T=re(o.mantenimientoPor,"Quién hizo el mantenimiento",120);if(T&&!f)throw _("Contá qué mantenimiento se hizo.");const g=Tn(o.foto),A=z(),{fecha:U,dia:C}=Y();let D=null;g&&(D=`fotos/${A}.${g.extension}`,await Xi(e.env,D,g.datos,g.tipo)),await S(i,`INSERT INTO lecturas (id, maquina_id, usuario_id, fecha, dia, momento, estado, temperatura, fuera_de_rango,
       observacion, mantenimiento, mantenimiento_por, foto_clave)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,A,n.id,a.id,U,C,s,d,u,Im(p,u),m,f,f?T:null,D).run();const[h]=await fn(i,{ids:[A]});return e.json(h)});Vi.get("/lecturas/:id/foto",q("maquinas.ver"),async e=>{const o=await j(e.env.DB,"SELECT l.foto_clave, m.sector FROM lecturas l JOIN maquinas m ON m.id = l.maquina_id WHERE l.id = ?",e.req.param("id"));if(!o)throw G("No se encontró esa lectura.");const a=e.get("usuario");if(a.sector&&a.sector!==o.sector)throw oe("Solo podés ver y cargar datos de tu sector.");if(!o.foto_clave)throw G("Esta lectura no tiene foto.");const i=await xi(e.env,o.foto_clave);if(!i)throw G("No se encontró la foto.");return e.json({dataUrl:Nn(i.datos,i.tipo)})});const $d=new ye,Cm={rol:"admin",sectores:[],puntos:[]};async function Wd(e,o,a=Cm){const i=f=>ce(a,f),t=Promise.resolve([]),[n,s,d,u,p,E]=await Promise.all([i("caja.operar")?Lp(e,a):t,i("ie.completo")?dm(e):t,i("reportes.compras")?sm(e):t,i("limpieza.ver")?Pd(e,o):t,i("maquinas.ver")?Tm(e,o):t,i("maquinas.ver")?wm(e,o):t]),m=[...n,...s,...d,...E,...p,...u];return o?m.filter(f=>f.sector===o):m}$d.get("/alertas",async e=>{const o=e.get("usuario"),a=Ae(o,e.req.query("sector"));return e.json(await Wd(e.env.DB,a,o))});const _o=new ye;_o.post("/login",async e=>{const o=await P(e),a=H(o.usuario,"el usuario",{max:60}).toLowerCase(),i=H(o.clave,"la contraseña",{max:200,recortar:!1}),t=await j(e.env.DB,`SELECT ${Ri}, clave_hash FROM usuarios WHERE usuario = ?`,a),n=await Yt(i,t?.clave_hash??ep)&&!!t;if(!t||!n)throw new io(401,"credenciales","Usuario o contraseña incorrectos.");if(!t.activo)throw new io(403,"usuario_inactivo","Este usuario está desactivado. Hablá con el administrador.");const s=Oi(t);if(s.rol==="productor"&&!s.sectores.length||s.rol==="vendedor"&&!s.puntos.length)throw new io(403,"sin_alcance",`Tu usuario no tiene ${s.rol==="productor"?"ningún sector":"ninguna caja"} asignad${s.rol==="productor"?"o":"a"}. Hablá con el administrador.`);const d=await Is(e.env.DB,t.id);return e.json({token:d,usuario:s})});_o.use("/yo",$a);_o.get("/yo",async e=>{const o=await j(e.env.DB,`SELECT ${Ri} FROM usuarios WHERE id = ?`,e.get("usuario").id);return e.json(Oi(o))});_o.use("/tema",$a);_o.put("/tema",async e=>{const o=ua((await P(e)).tema,ku,"el aspecto");return await mo(e.env.DB,"UPDATE usuarios SET tema = ? WHERE id = ?",o,e.get("usuario").id),e.json({tema:o})});_o.use("/logout",$a);_o.post("/logout",async e=>(await ap(e.env.DB,As(e)),e.json({ok:!0})));_o.use("/clave",$a);_o.post("/clave",async e=>{const o=await P(e),a=e.get("usuario");if(!Si(a.rol))throw oe("Tu contraseña la cambia el administrador.");const i=H(o.actual,"la contraseña actual",{max:200,recortar:!1}),t=H(o.nueva,"la contraseña nueva",{min:0,max:200,recortar:!1});if(/^\s|\s$/.test(t))throw _("La contraseña no puede empezar ni terminar con espacios.");if(t.length<mi)throw _(`La contraseña nueva tiene que tener al menos ${mi} caracteres.`);const n=await j(e.env.DB,"SELECT clave_hash FROM usuarios WHERE id = ?",a.id);if(!n||!await Yt(i,n.clave_hash))throw _("La contraseña actual no es correcta.");if(i===t)throw _("La contraseña nueva tiene que ser distinta de la actual.");await mo(e.env.DB,"UPDATE usuarios SET clave_hash = ?, debe_cambiar_clave = 0 WHERE id = ?",await Ii(t),a.id),await ip(e.env.DB,a.id);const s=await Is(e.env.DB,a.id);return e.json({token:s})});const Fe=q("catalogos.editar","Solo el administrador puede hacer esto."),zi=q("productos.editar","Solo el administrador o el supervisor pueden cambiar productos."),Bd="El precio de venta y el IVA los define solo el administrador.",Xd="Solo el administrador puede activar o desactivar productos y cambiar «Sin stock».",Ee=new ye,za=e=>e.get("usuario").sector===null&&["1","true"].includes(e.req.query("todos")??"");function ea(e,o){if(!o.some(a=>e[a]!==void 0))throw _("No hay nada para cambiar.")}const va=(e,o)=>e&&!o?"desactivar":!e&&o?"activar":"editar",Dm=(e,o)=>e.localeCompare(o,"es",{sensitivity:"base"})===0;function qo(e,o,a,i,t=""){const n=e.find(s=>s.id!==a&&Dm(s.nombre,o));if(n)throw M("nombre_repetido",n.activo?`Ya hay ${i} «${n.nombre}»${t}.`:`Ya hay ${i} «${n.nombre}»${t}, desactivado. Activalo en vez de crear otro.`)}async function xd(e,o){return(await j(e,"SELECT nombre FROM sectores WHERE id = ?",o))?.nombre??o}function ki(e){const o=e.filter(([a])=>a);return{where:o.length?`WHERE ${o.map(([,a])=>a).join(" AND ")}`:"",params:o.flatMap(([,,...a])=>a)}}const Vd=e=>({id:e.id,nombre:e.nombre,conLotes:!!e.con_lotes,prefijoLote:e.prefijo_lote??null});Ee.get("/sectores",async e=>{const o=await O(e.env.DB,"SELECT id, nombre, con_lotes, prefijo_lote FROM sectores ORDER BY orden");return e.json(o.map(Vd))});Ee.patch("/sectores/:id",Fe,async e=>{const o=await P(e),a=e.env.DB,i=await j(a,"SELECT id, nombre, con_lotes, prefijo_lote FROM sectores WHERE id = ?",e.req.param("id"));if(!i)throw G("No se encontró ese sector.");const t=H(o.nombre,"el nombre",{max:40}),n=await O(a,"SELECT id, nombre, 1 AS activo FROM sectores");qo(n,t,i.id,"un sector");const s=Vd(i),d={...s,nombre:t};return await a.batch([S(a,"UPDATE sectores SET nombre = ? WHERE id = ?",t,i.id),ae(a,{tabla:"sectores",registroId:i.id,accion:"editar",usuarioId:e.get("usuario").id,antes:s,despues:d})]),e.json(d)});const Gi=e=>({id:e.id,sector:e.sector,nombre:e.nombre,unidad:e.unidad,activo:!!e.activo,categoriaId:e.categoria_id,subcategoria:e.subcategoria,sinStock:!!e.sin_stock,precioVenta:e.precio_venta,precioComedor:e.precio_comedor,precioMayorista:e.precio_mayorista,precioEventos:e.precio_eventos,cantidadAlerta:e.cantidad_alerta,depositoDefaultId:e.deposito_default_id,imagen:e.imagen_clave,iva:e.iva,codigo:e.codigo,tipo:e.tipo}),vi="p.id, p.sector, p.nombre, p.unidad, p.activo, p.categoria_id, p.precio_venta, p.precio_comedor, p.precio_mayorista, p.precio_eventos, p.cantidad_alerta, p.deposito_default_id, p.imagen_clave, p.iva, p.codigo, p.tipo, p.subcategoria, p.sin_stock";function yo(e){if(e==null||typeof e=="string"&&!e.trim())return null;const o=typeof e=="string"&&/^[\d.\s]+$/.test(e.trim())?Number(e.replace(/[.\s]/g,"")):e;return Uo(o,"El precio de venta",{max:1e9})}function zd(e){const o=Qt(e,"La cantidad de alerta",{min:0,max:Number.MAX_SAFE_INTEGER});if(Number(o.toFixed(3))!==o)throw _("La cantidad de alerta admite hasta tres decimales.");return o}function kd(e){const o=typeof e=="string"?Number(e):e;if(!Ku.includes(o))throw _("El IVA tiene que ser 10, 5 o 0 (exenta).");return o}async function Gd(e,o,a){if(o==null||o==="")return(a==="materia_prima"?await j(e,"SELECT id FROM categorias WHERE id = ? AND activo = 1",Yu):null)?.id??(await j(e,"SELECT id FROM categorias WHERE sistema = 1 ORDER BY orden LIMIT 1"))?.id??null;const i=H(o,"la categoría",{max:100}),t=await j(e,"SELECT id, nombre, activo FROM categorias WHERE id = ?",i);if(!t)throw _("Esa categoría no existe. Recargá la página y probá de nuevo.");return t.id}async function Yd(e,o){if(o.tipo==="insumo_interno"){if(o.depositoDefaultId&&!await j(e,"SELECT id FROM depositos WHERE id = ? AND tipo = 'almacen' AND activo = 1 AND borrado_en IS NULL AND id <> 'materia_prima'",o.depositoDefaultId))throw _("Para un insumo interno elegí un almacén activo o dejá el depósito vacío.");if(o.sinStock)throw _("Un insumo interno siempre lleva stock.");if([o.precioVenta,o.precioComedor,o.precioMayorista,o.precioEventos].some(a=>a!==null))throw _("Un insumo interno no se vende: dejá los precios vacíos.")}}function Kd(e){if(!Gu.includes(e))throw _("El tipo de producto no es válido.");return e}async function Yi(e,o){const a=await j(e,`SELECT ${vi} FROM productos p WHERE p.id = ?`,o);if(!a)throw G("No se encontró ese producto.");return a}async function Jd(e,o,a,i,t){if(a==="elaborado"){const s=await O(e,`SELECT ${vi} FROM productos p WHERE p.sector = ? AND p.tipo = 'elaborado'`,o);return qo(s,i,t,"un producto",` en ${await xd(e,o)}`)}const n=await O(e,`SELECT ${vi} FROM productos p WHERE p.tipo <> 'elaborado'`);qo(n,i,t,"un producto"," entre lo que se compra")}Ee.get("/productos",async e=>{const o=Ae(e.get("usuario"),e.req.query("sector")),a=o?Ai("p",o):{sql:"",params:[]};o&&e.req.query("materiaPrima")==="todas"&&(a.sql=`(${a.sql} OR p.tipo = 'materia_prima')`);const i=ki([[o!==null,a.sql,...a.params],[!za(e),"p.activo = 1"]]),t=await O(e.env.DB,`SELECT ${vi} FROM productos p JOIN sectores s ON s.id = p.sector ${i.where}
      ORDER BY s.orden, p.orden, p.nombre`,...i.params);return e.json(t.map(Gi))});async function Qd(e,o,a){if(o.codigo){const i=await j(e,"SELECT nombre FROM productos WHERE trim(codigo) = ? COLLATE NOCASE AND id <> ? LIMIT 1",o.codigo,o.id);if(i)throw M("codigo_producto_repetido",`El código «${o.codigo}» ya lo usa «${i.nombre}».`)}try{await e.batch(a)}catch(i){throw i instanceof Error&&i.message.includes("DEPOSITO_NO_VIGENTE")?_("Elegí un depósito predeterminado activo o dejá el campo vacío."):i instanceof Error&&i.message.includes("CODIGO_PRODUCTO_REPETIDO")?M("codigo_producto_repetido","Otro producto ya usa ese código. Elegí otro o dejalo vacío."):i}}Ee.post("/productos",zi,async e=>{const o=await P(e),a=e.env.DB,i=Ae(e.get("usuario"),o.sector,!0),t=H(o.nombre,"el nombre del producto",{max:100}),n=re(o.unidad,"La unidad",30)??"unidades",s=o.tipo===void 0?"elaborado":Kd(o.tipo);await Jd(a,i,s,t,null);const d=await Gd(a,o.categoriaId,s),u=yo(o.precioVenta),p=yo(o.precioComedor),E=yo(o.precioMayorista),m=yo(o.precioEventos),f=re(o.depositoDefaultId,"El depósito predeterminado",100),T=o.cantidadAlerta===void 0?0:zd(o.cantidadAlerta),g=o.iva===void 0?10:kd(o.iva);if((u!==null||p!==null||E!==null||m!==null||g!==10)&&!yt(e.get("usuario"),"catalogos.editar"))throw oe(Bd);const A=re(o.codigo,"El código",30)??"",U=re(o.subcategoria,"La subcategoría",60)??"",C=o.sinStock===void 0?!1:qe(o.sinStock,"sin stock");if(C&&!yt(e.get("usuario"),"catalogos.editar"))throw oe(Xd);const D={id:z(),sector:i,nombre:t,unidad:n,activo:!0,categoriaId:d,subcategoria:U,sinStock:C,precioVenta:u,precioComedor:p,precioMayorista:E,precioEventos:m,cantidadAlerta:T,depositoDefaultId:f,imagen:null,iva:g,codigo:A,tipo:s};return await Yd(a,D),await Qd(a,D,[S(a,`INSERT INTO productos (id, sector, nombre, unidad, activo, categoria_id, subcategoria, sin_stock, precio_venta, precio_comedor, precio_mayorista, precio_eventos, cantidad_alerta, deposito_default_id, iva, codigo, tipo, orden)
       VALUES (?, ?, ?, ?, 1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, (SELECT COALESCE(MAX(orden), -1) + 1 FROM productos WHERE sector = ?))`,D.id,i,t,n,d,U,C?1:0,u,p,E,m,T,f,g,A,s,i),ae(a,{tabla:"productos",registroId:D.id,accion:"crear",usuarioId:e.get("usuario").id,despues:D})]),e.json(D)});Ee.patch("/productos/:id",zi,async e=>{const o=await P(e),a=e.env.DB;ea(o,["nombre","unidad","activo","categoriaId","subcategoria","sinStock","precioVenta","precioComedor","precioMayorista","precioEventos","cantidadAlerta","depositoDefaultId","iva","codigo","tipo"]);const i=Gi(await Yi(a,e.req.param("id"))),t={...i};o.nombre!==void 0&&(t.nombre=H(o.nombre,"el nombre del producto",{max:100})),o.unidad!==void 0&&(t.unidad=H(o.unidad,"la unidad",{max:30})),o.activo!==void 0&&(t.activo=qe(o.activo,"activo")),o.categoriaId!==void 0&&(t.categoriaId=await Gd(a,o.categoriaId)),o.precioVenta!==void 0&&(t.precioVenta=yo(o.precioVenta)),o.precioComedor!==void 0&&(t.precioComedor=yo(o.precioComedor)),o.precioMayorista!==void 0&&(t.precioMayorista=yo(o.precioMayorista)),o.precioEventos!==void 0&&(t.precioEventos=yo(o.precioEventos)),o.depositoDefaultId!==void 0&&(t.depositoDefaultId=re(o.depositoDefaultId,"El depósito predeterminado",100)),o.cantidadAlerta!==void 0&&(t.cantidadAlerta=zd(o.cantidadAlerta)),o.iva!==void 0&&(t.iva=kd(o.iva)),o.codigo!==void 0&&(t.codigo=re(o.codigo,"El código",30)??""),o.tipo!==void 0&&(t.tipo=Kd(o.tipo)),o.subcategoria!==void 0&&(t.subcategoria=re(o.subcategoria,"La subcategoría",60)??""),o.sinStock!==void 0&&(t.sinStock=qe(o.sinStock,"sin stock"));const n=yt(e.get("usuario"),"catalogos.editar");if(!n){if(t.activo!==i.activo||t.sinStock!==i.sinStock)throw oe(Xd);if(t.precioVenta!==i.precioVenta||t.precioComedor!==i.precioComedor||t.precioMayorista!==i.precioMayorista||t.precioEventos!==i.precioEventos||t.iva!==i.iva)throw oe(Bd)}if(await Yd(a,t),i.tipo!==t.tipo&&[i.tipo,t.tipo].includes("insumo_interno")&&await j(a,"SELECT 1 FROM movimientos WHERE producto_id = ? LIMIT 1",i.id))throw M("producto_con_movimientos","No se puede cambiar entre insumo interno y otro tipo con movimientos registrados.");if(t.sinStock&&!i.sinStock&&(await j(a,"SELECT COUNT(*) AS n FROM (SELECT deposito_id FROM movimientos WHERE producto_id = ? GROUP BY deposito_id HAVING SUM(cantidad) <> 0)",i.id))?.n)throw M("producto_con_stock",`${i.nombre} todavía tiene stock en algún depósito. Dejalo en 0 antes de marcarlo «sin stock».`);return(t.nombre!==i.nombre||t.tipo!==i.tipo)&&await Jd(a,i.sector,t.tipo,t.nombre,i.id),await Qd(a,t,[S(a,`UPDATE productos SET nombre = ?, unidad = ?, categoria_id = ?, subcategoria = ?, codigo = ?, tipo = ?, cantidad_alerta = ?, deposito_default_id = ?
       ${n?", activo = ?, sin_stock = ?, precio_venta = ?, precio_comedor = ?, precio_mayorista = ?, precio_eventos = ?, iva = ?":""} WHERE id = ?`,t.nombre,t.unidad,t.categoriaId,t.subcategoria,t.codigo,t.tipo,t.cantidadAlerta,t.depositoDefaultId,...n?[Number(t.activo),Number(t.sinStock),t.precioVenta,t.precioComedor,t.precioMayorista,t.precioEventos,t.iva]:[],i.id),ae(a,{tabla:"productos",registroId:i.id,accion:va(i.activo,t.activo),usuarioId:e.get("usuario").id,antes:i,despues:t})]),e.json(t)});async function Ki(e,o,a,i){const t=e.env.DB;let n=null;if(i==="poner"){const s=Tn((await P(e)).foto);if(!s)throw _("Elegí una foto.");n=`fotos/${o}/${a.id}-${z()}.${s.extension}`,await Xi(e.env,n,s.datos,s.tipo)}else if(!a.imagen_clave)return null;return await t.batch([S(t,`UPDATE ${o} SET imagen_clave = ? WHERE id = ?`,n,a.id),ae(t,{tabla:o,registroId:a.id,accion:"editar",usuarioId:e.get("usuario").id,antes:{imagen:a.imagen_clave?"con foto":"sin foto"},despues:{imagen:n?"foto nueva":"sin foto"}})]),n}async function Zd(e,o,a){if(!o)throw G(a);const i=await xi(e.env,o);if(!i)throw G("No se encontró la foto.");return e.json({dataUrl:Nn(i.datos,i.tipo)})}Ee.put("/productos/:id/imagen",zi,async e=>{const o=await Yi(e.env.DB,e.req.param("id")),a=await Ki(e,"productos",o,"poner");return e.json(Gi({...o,imagen_clave:a}))});Ee.delete("/productos/:id/imagen",zi,async e=>{const o=await Yi(e.env.DB,e.req.param("id"));return await Ki(e,"productos",o,"quitar"),e.json(Gi({...o,imagen_clave:null}))});Ee.get("/productos/:id/imagen",async e=>{const o=await Yi(e.env.DB,e.req.param("id"));return Zd(e,o.imagen_clave,"Este producto no tiene foto.")});const ym=Object.keys(Qu),ec=e=>({id:e.id,sector:e.sector,numero:e.numero,nombre:e.nombre,tipo:e.tipo,tempMin:e.temp_min,tempMax:e.temp_max,activo:!!e.activo}),oc="m.id, m.sector, m.numero, m.nombre, m.tipo, m.temp_min, m.temp_max, m.activo";function ac(e){if(typeof e!="string"||!ym.includes(e))throw _("Elegí el tipo de máquina.");return e}function jr(e,o){if(e==null||e==="")return null;if(typeof e!="number"||!Number.isFinite(e))throw _(`${o} tiene que ser un número.`);if(e<-60||e>300)throw _(`${o} tiene que estar entre -60 °C y 300 °C.`);return Math.round(e*10)/10}function ic(e,o,a){if(e==="otra")return{tempMin:null,tempMax:null};const i=jr(o,"La temperatura mínima"),t=jr(a,"La temperatura máxima");if(i===null&&t===null)throw _("Indicá la temperatura mínima, la máxima o las dos. Si la máquina no controla temperatura, elegí el tipo «Otra».");if(i!==null&&t!==null&&i>t)throw _("La temperatura mínima no puede ser mayor que la máxima.");return{tempMin:i,tempMax:t}}const tc=e=>Uo(e,"El N° de máquina",{min:1,max:999});async function Um(e,o){const a=await j(e,`SELECT ${oc} FROM maquinas m WHERE m.id = ?`,o);if(!a)throw G("No se encontró esa máquina.");return a}async function nc(e,o,a,i){const t=await j(e,"SELECT nombre FROM maquinas WHERE sector = ? AND numero = ? AND activo = 1 AND id <> ?",o,a,i??"");if(t)throw M("numero_repetido",`Ya hay una máquina con el N° ${a} en ${await xd(e,o)} (${t.nombre}). Usá otro número.`)}Ee.get("/maquinas",async e=>{const o=Ae(e.get("usuario"),e.req.query("sector")),a=ki([[o!==null,"m.sector = ?",o],[!za(e),"m.activo = 1"]]),i=await O(e.env.DB,`SELECT ${oc} FROM maquinas m JOIN sectores s ON s.id = m.sector ${a.where}
      ORDER BY s.orden, m.numero, m.nombre`,...a.params);return e.json(i.map(ec))});Ee.post("/maquinas",Fe,Ro,async e=>{const o=await P(e),a=e.env.DB,i=Ae(e.get("usuario"),o.sector,!0),t=H(o.nombre,"el nombre de la máquina",{max:80}),n=ac(o.tipo),s=ic(n,o.tempMin,o.tempMax),d=o.numero===void 0||o.numero===null||o.numero===""?(await j(a,"SELECT COALESCE(MAX(numero), 0) + 1 AS n FROM maquinas WHERE sector = ?",i)).n:tc(o.numero);await nc(a,i,d,null);const u={id:z(),sector:i,numero:d,nombre:t,tipo:n,...s,activo:!0};return await a.batch([S(a,"INSERT INTO maquinas (id, sector, numero, nombre, tipo, temp_min, temp_max, activo) VALUES (?, ?, ?, ?, ?, ?, ?, 1)",u.id,i,d,t,n,s.tempMin,s.tempMax),ae(a,{tabla:"maquinas",registroId:u.id,accion:"crear",usuarioId:e.get("usuario").id,despues:u})]),e.json(u)});Ee.patch("/maquinas/:id",Fe,async e=>{const o=await P(e),a=e.env.DB;ea(o,["numero","nombre","tipo","tempMin","tempMax","activo"]);const i=ec(await Um(a,e.req.param("id"))),t={...i};if(o.numero!==void 0&&(t.numero=tc(o.numero)),o.nombre!==void 0&&(t.nombre=H(o.nombre,"el nombre de la máquina",{max:80})),o.tipo!==void 0&&(t.tipo=ac(o.tipo)),o.activo!==void 0&&(t.activo=qe(o.activo,"activo")),t.activo!==i.activo&&!Pa(e.get("usuario")))throw oe("Desactivar o reactivar una máquina lo hace solo el usuario Dev.");return Object.assign(t,ic(t.tipo,o.tempMin!==void 0?o.tempMin:i.tempMin,o.tempMax!==void 0?o.tempMax:i.tempMax)),t.activo&&(t.numero!==i.numero||!i.activo)&&await nc(a,i.sector,t.numero,i.id),await a.batch([S(a,"UPDATE maquinas SET numero = ?, nombre = ?, tipo = ?, temp_min = ?, temp_max = ?, activo = ? WHERE id = ?",t.numero,t.nombre,t.tipo,t.tempMin,t.tempMax,t.activo,i.id),ae(a,{tabla:"maquinas",registroId:i.id,accion:va(i.activo,t.activo),usuarioId:e.get("usuario").id,antes:i,despues:t})]),e.json(t)});const rc=e=>({id:e.id,areaId:e.area_id,nombre:e.nombre,pideNumero:!!e.pide_numero,activo:!!e.activo});async function sc(e,o){const a=ki([[!!o.id,"a.id = ?",o.id??null],[!!o.sector,"a.id IN (SELECT area_id FROM areas_sectores WHERE sector = ?)",o.sector??null],[!o.todos,"a.activo = 1"]]),i=await O(e,`SELECT a.id, a.nombre, a.codigo, a.activo, a.frecuencia_dias FROM areas_limpieza a ${a.where} ORDER BY a.orden, a.nombre`,...a.params);if(!i.length)return[];const t=i.map(d=>d.id),n=await Re(e,t,d=>`SELECT x.area_id, x.sector FROM areas_sectores x JOIN sectores s ON s.id = x.sector
             WHERE x.area_id IN (${d}) ORDER BY s.orden`),s=await Re(e,t,d=>`SELECT id, area_id, nombre, pide_numero, activo, orden FROM tareas_limpieza WHERE area_id IN (${d})`);return s.sort((d,u)=>d.orden-u.orden||d.nombre.localeCompare(u.nombre,"es")),i.map(d=>({id:d.id,nombre:d.nombre,codigo:d.codigo,activo:!!d.activo,frecuenciaDias:d.frecuencia_dias,sectores:n.filter(u=>u.area_id===d.id).map(u=>u.sector),tareas:s.filter(u=>u.area_id===d.id&&(o.todos||u.activo)).map(rc)}))}async function dc(e,o){const[a]=await sc(e,{id:o,todos:!0});if(!a)throw G("No se encontró esa área de limpieza.");return a}function cc(e){if(!Array.isArray(e)||e.length===0)throw _("Elegí al menos un sector que cargue esta área.");if(!e.every(_a))throw _("Sector desconocido.");return bo.filter(o=>e.includes(o))}async function uc(e,o,a){const i=await O(e,"SELECT id, nombre, codigo, activo, frecuencia_dias FROM areas_limpieza");qo(i,o,a,"un área")}const lc=(e,o,a)=>[S(e,"DELETE FROM areas_sectores WHERE area_id = ?",o),...a.map(i=>S(e,"INSERT INTO areas_sectores (area_id, sector) VALUES (?, ?)",o,i))];Ee.get("/areas",async e=>{const o=Ae(e.get("usuario"),e.req.query("sector"));return e.json(await sc(e.env.DB,{sector:o,todos:za(e)}))});Ee.post("/areas",Fe,async e=>{const o=await P(e),a=e.env.DB,i=H(o.nombre,"el nombre del área",{max:80}),t=re(o.codigo,"El código",30)??"",n=cc(o.sectores);await uc(a,i,null);const s={id:z(),nombre:i,codigo:t,sectores:n,activo:!0,frecuenciaDias:null,tareas:[]};return await a.batch([S(a,`INSERT INTO areas_limpieza (id, nombre, codigo, activo, orden)
       VALUES (?, ?, ?, 1, (SELECT COALESCE(MAX(orden), -1) + 1 FROM areas_limpieza))`,s.id,i,t),...lc(a,s.id,n),ae(a,{tabla:"areas_limpieza",registroId:s.id,accion:"crear",usuarioId:e.get("usuario").id,despues:s})]),e.json(s)});Ee.patch("/areas/:id",Fe,async e=>{const o=await P(e),a=e.env.DB;ea(o,["nombre","codigo","sectores","activo","frecuenciaDias"]);const i=await dc(a,e.req.param("id")),{tareas:t,...n}=i,s={...n};return o.nombre!==void 0&&(s.nombre=H(o.nombre,"el nombre del área",{max:80})),o.codigo!==void 0&&(s.codigo=re(o.codigo,"El código",30)??""),o.sectores!==void 0&&(s.sectores=cc(o.sectores)),o.activo!==void 0&&(s.activo=qe(o.activo,"activo")),o.frecuenciaDias!==void 0&&(s.frecuenciaDias=o.frecuenciaDias===null?null:Uo(o.frecuenciaDias,"La frecuencia de limpieza",{min:1,max:365})),s.nombre!==n.nombre&&await uc(a,s.nombre,n.id),await a.batch([S(a,"UPDATE areas_limpieza SET nombre = ?, codigo = ?, activo = ?, frecuencia_dias = ? WHERE id = ?",s.nombre,s.codigo,s.activo,s.frecuenciaDias,n.id),...o.sectores!==void 0?lc(a,n.id,s.sectores):[],ae(a,{tabla:"areas_limpieza",registroId:n.id,accion:va(n.activo,s.activo),usuarioId:e.get("usuario").id,antes:n,despues:s})]),e.json({...s,tareas:t})});async function Mm(e,o){const a=await j(e,"SELECT id, area_id, nombre, pide_numero, activo FROM tareas_limpieza WHERE id = ?",o);if(!a)throw G("No se encontró esa tarea de limpieza.");return a}async function pc(e,o,a,i){const t=await O(e,"SELECT id, area_id, nombre, pide_numero, activo FROM tareas_limpieza WHERE area_id = ?",o);qo(t,a,i,"una tarea"," en esta área")}Ee.post("/areas/:id/tareas",Fe,async e=>{const o=await P(e),a=e.env.DB,i=await dc(a,e.req.param("id")),t=H(o.nombre,"el nombre de la tarea",{max:100}),n=o.pideNumero===void 0||o.pideNumero===null?!1:qe(o.pideNumero,"pideNumero");await pc(a,i.id,t,null);const s={id:z(),areaId:i.id,nombre:t,pideNumero:n,activo:!0};return await a.batch([S(a,`INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden)
       VALUES (?, ?, ?, ?, 1, (SELECT COALESCE(MAX(orden), -1) + 1 FROM tareas_limpieza WHERE area_id = ?))`,s.id,i.id,t,n,i.id),ae(a,{tabla:"tareas_limpieza",registroId:s.id,accion:"crear",usuarioId:e.get("usuario").id,despues:s})]),e.json(s)});Ee.patch("/tareas/:id",Fe,async e=>{const o=await P(e),a=e.env.DB;ea(o,["nombre","pideNumero","activo"]);const i=rc(await Mm(a,e.req.param("id"))),t={...i};return o.nombre!==void 0&&(t.nombre=H(o.nombre,"el nombre de la tarea",{max:100})),o.pideNumero!==void 0&&(t.pideNumero=qe(o.pideNumero,"pideNumero")),o.activo!==void 0&&(t.activo=qe(o.activo,"activo")),t.nombre!==i.nombre&&await pc(a,i.areaId,t.nombre,i.id),await a.batch([S(a,"UPDATE tareas_limpieza SET nombre = ?, pide_numero = ?, activo = ? WHERE id = ?",t.nombre,t.pideNumero,t.activo,i.id),ae(a,{tabla:"tareas_limpieza",registroId:i.id,accion:va(i.activo,t.activo),usuarioId:e.get("usuario").id,antes:i,despues:t})]),e.json(t)});const vn=e=>({id:e.id,nombre:e.nombre,activo:!!e.activo});async function mc(e,o,a){qo(await O(e,"SELECT id, nombre, activo FROM sucursales"),o,a,"una sucursal")}Ee.get("/sucursales",async e=>{const o=ki([[!za(e),"activo = 1"]]),a=await O(e.env.DB,`SELECT id, nombre, activo FROM sucursales ${o.where}`,...o.params);return a.sort((i,t)=>i.nombre.localeCompare(t.nombre,"es")),e.json(a.map(vn))});Ee.post("/sucursales",Fe,Ro,async e=>{const o=await P(e),a=e.env.DB,i=H(o.nombre,"el nombre de la sucursal",{max:80});await mc(a,i,null);const t={id:z(),nombre:i,activo:!0};return await a.batch([S(a,"INSERT INTO sucursales (id, nombre, activo) VALUES (?, ?, 1)",t.id,i),ae(a,{tabla:"sucursales",registroId:t.id,accion:"crear",usuarioId:e.get("usuario").id,despues:t})]),e.json(t)});Ee.patch("/sucursales/:id",Fe,async e=>{const o=await P(e),a=e.env.DB;ea(o,["nombre","activo"]);const i=await j(a,"SELECT id, nombre, activo FROM sucursales WHERE id = ?",e.req.param("id"));if(!i)throw G("No se encontró esa sucursal.");const t=vn(i),n={...t};if(o.nombre!==void 0&&(n.nombre=H(o.nombre,"el nombre de la sucursal",{max:80})),o.activo!==void 0&&(n.activo=qe(o.activo,"activo")),n.activo!==t.activo&&!Pa(e.get("usuario")))throw oe("Esto lo hace solo el usuario Dev.");return n.nombre!==t.nombre&&await mc(a,n.nombre,t.id),await a.batch([S(a,"UPDATE sucursales SET nombre = ?, activo = ? WHERE id = ?",n.nombre,n.activo,t.id),ae(a,{tabla:"sucursales",registroId:t.id,accion:va(t.activo,n.activo),usuarioId:e.get("usuario").id,antes:t,despues:n})]),e.json(n)});Ee.delete("/sucursales/:id",Fe,Ro,async e=>{const o=e.env.DB,a=await j(o,"SELECT id, nombre, activo FROM sucursales WHERE id = ?",e.req.param("id"));if(!a)throw G("No se encontró esa sucursal.");const i=await j(o,"SELECT COUNT(*) AS n FROM movimientos WHERE sucursal_id = ?",a.id);return await o.batch([i?.n?S(o,"UPDATE sucursales SET activo = 0 WHERE id = ?",a.id):S(o,"DELETE FROM sucursales WHERE id = ?",a.id),ae(o,{tabla:"sucursales",registroId:a.id,accion:"borrar",usuarioId:e.get("usuario").id,antes:vn(a)})]),e.json({ok:!0})});const qm="id, nombre, descripcion, sistema, activo, tipo";async function Ec(e,o,a){qo(await O(e,`SELECT ${qm} FROM depositos WHERE borrado_en IS NULL`),o,a,"un depósito")}async function hi(e,o){const a=(await on(e)).find(i=>i.id===o);if(!a)throw G("No se encontró ese depósito.");return a}async function _c(e,o,a=null){if(o===null||o==="")return null;const i=H(o,"la máquina",{max:100}),t=await j(e,"SELECT id, activo, nombre, tipo FROM maquinas WHERE id = ?",i);if(!t)throw _("Esa máquina no existe. Recargá la página y probá de nuevo.");if(t.id===a)return t.id;if(!t.activo)throw _(`La máquina ${t.nombre} está desactivada. Elegí otra.`);if(!Ju.includes(t.tipo))throw _(`${t.nombre} no guarda mercadería en frío. Elegí una heladera, un freezer o una cámara.`);return t.id}async function Fm(e,o){if(!Array.isArray(o)||o.some(t=>typeof t!="string"))throw _("Las categorías no son válidas.");const a=[...new Set(o)];if(a.length>200)throw _("Las categorías no son válidas.");if((await Re(e,a,t=>`SELECT id FROM categorias WHERE id IN (${t})`)).length!==a.length)throw _("Alguna categoría ya no existe. Recargá la página y probá de nuevo.");return a}async function hn(e,o){try{await e.batch(o)}catch(a){throw a instanceof Error&&a.message.includes("DEPOSITO_EN_USO")?M("deposito_en_uso","Hay productos con este depósito predeterminado. Cambialo en Productos antes de borrarlo."):a instanceof Error&&a.message.includes("UNIQUE constraint failed: depositos.codigo")?M("codigo_deposito_repetido","Otro depósito ya usa ese código. Elegí otro o dejalo vacío."):a}}Ee.get("/depositos",async e=>e.json(await on(e.env.DB)));Ee.post("/depositos",Fe,Ro,async e=>{const o=await P(e),a=e.env.DB,i=H(o.nombre,"el nombre del depósito",{max:60}),t=re(o.descripcion,"La descripción",200)??"",n=o.maquinaId===void 0?null:await _c(a,o.maquinaId),s=re(o.codigo,"El código",30);await Ec(a,i,null);const d=z();return await hn(a,[S(a,`INSERT INTO depositos (id, nombre, codigo, descripcion, sistema, activo, orden, tipo, maquina_id)
       VALUES (?, ?, ?, ?, 0, 1, (SELECT COALESCE(MAX(orden), 0) + 1 FROM depositos WHERE tipo = 'almacen' AND id <> 'materia_prima'), 'almacen', ?)`,d,i,s,t,n),ae(a,{tabla:"depositos",registroId:d,accion:"crear",usuarioId:e.get("usuario").id,despues:{id:d,nombre:i,codigo:s,descripcion:t,tipo:"almacen",maquinaId:n}})]),e.json(await hi(a,d))});Ee.patch("/depositos/:id",Fe,async e=>{const o=await P(e),a=e.env.DB;ea(o,["nombre","codigo","descripcion","maquinaId","categorias"]);const i=await hi(a,e.req.param("id")),t=o.codigo===void 0?i.codigo:re(o.codigo,"El código",30);let n=i.nombre,s=i.descripcion,d=i.maquina?.id??null,u=i.categorias;if(o.nombre!==void 0&&(n=H(o.nombre,"el nombre del depósito",{max:60})),o.descripcion!==void 0&&(s=re(o.descripcion,"La descripción",200)??""),o.maquinaId!==void 0){if(i.tipo!=="almacen")throw _("Solo a un depósito frío se le vincula una máquina.");d=await _c(a,o.maquinaId,i.maquina?.id??null)}if(o.categorias!==void 0){if(i.tipo!=="venta")throw _("Las categorías se eligen solo en los depósitos de venta directa.");u=await Fm(a,o.categorias)}n!==i.nombre&&await Ec(a,n,i.id);const p=E=>E;return await hn(a,[S(a,"UPDATE depositos SET nombre = ?, codigo = ?, descripcion = ?, maquina_id = ? WHERE id = ?",n,t,s,d,i.id),...o.categorias===void 0?[]:[S(a,"DELETE FROM deposito_categorias WHERE deposito_id = ?",i.id),...u.map(E=>S(a,"INSERT INTO deposito_categorias (deposito_id, categoria_id) VALUES (?, ?)",i.id,E))],ae(a,{tabla:"depositos",registroId:i.id,accion:"editar",usuarioId:e.get("usuario").id,antes:p({nombre:i.nombre,codigo:i.codigo,descripcion:i.descripcion,maquinaId:i.maquina?.id??null,categorias:i.categorias}),despues:p({nombre:n,codigo:t,descripcion:s,maquinaId:d,categorias:u})})]),e.json(await hi(a,i.id))});Ee.delete("/depositos/:id",Fe,Ro,async e=>{const o=e.env.DB,a=await hi(o,e.req.param("id"));if(a.sistema||a.tipo!=="almacen")throw M("deposito_del_sistema",`«${a.nombre}» es un depósito fijo: se le puede cambiar el nombre, pero no se borra.`);if(!(await j(o,"SELECT COUNT(*) AS n FROM depositos WHERE tipo = 'almacen' AND sistema = 0 AND borrado_en IS NULL AND id <> ?",a.id))?.n)throw M("ultimo_almacen",`«${a.nombre}» es el único depósito frío para guardar producción: creá otro antes de borrarlo.`);if((await j(o,"SELECT COUNT(*) AS n FROM (SELECT producto_id FROM movimientos WHERE deposito_id = ? GROUP BY producto_id, lote HAVING SUM(cantidad) <> 0)",a.id))?.n)throw M("deposito_con_stock",`«${a.nombre}» todavía tiene stock. Pasalo a otro depósito con «Transferir» antes de borrarlo.`);const n=await j(o,"SELECT (SELECT COUNT(*) FROM movimientos WHERE deposito_id = ?) + (SELECT COUNT(*) FROM produccion_items WHERE deposito_id = ?) AS n",a.id,a.id);return await hn(o,[n?.n?S(o,"UPDATE depositos SET activo = 0, borrado_en = ? WHERE id = ?",new Date().toISOString(),a.id):S(o,"DELETE FROM depositos WHERE id = ?",a.id),ae(o,{tabla:"depositos",registroId:a.id,accion:"borrar",usuarioId:e.get("usuario").id,antes:{id:a.id,nombre:a.nombre,codigo:a.codigo,descripcion:a.descripcion,tipo:a.tipo,maquinaId:a.maquina?.id??null}})]),e.json({ok:!0})});async function Nc(e,o){const a=await O(e,`SELECT id, nombre, activo, sistema, imagen_clave FROM categorias ${o?"":"WHERE activo = 1"} ORDER BY orden, nombre`),i=await O(e,"SELECT x.categoria_id, x.sector FROM categorias_sectores x JOIN sectores s ON s.id = x.sector ORDER BY s.orden");return a.map(t=>({id:t.id,nombre:t.nombre,activo:!!t.activo,sistema:!!t.sistema,imagen:t.imagen_clave,sectores:i.filter(n=>n.categoria_id===t.id).map(n=>n.sector)}))}function Tc(e){if(e==null)return[];if(!Array.isArray(e))throw _("Los sectores deben ser una lista.");if(!e.every(_a))throw _("Sector desconocido.");return bo.filter(o=>e.includes(o))}const fc=(e,o,a)=>[S(e,"DELETE FROM categorias_sectores WHERE categoria_id = ?",o),...a.map(i=>S(e,"INSERT INTO categorias_sectores (categoria_id, sector) VALUES (?, ?)",o,i))];async function vc(e,o,a){qo(await O(e,"SELECT id, nombre, activo FROM categorias"),o,a,"una categoría")}Ee.get("/categorias",async e=>e.json(await Nc(e.env.DB,za(e))));Ee.post("/categorias",Fe,async e=>{const o=await P(e),a=e.env.DB,i=H(o.nombre,"el nombre de la categoría",{max:60});await vc(a,i,null);const t=o.sectores===void 0?[...bo]:Tc(o.sectores),n={id:z(),nombre:i,activo:!0,sectores:t,sistema:!1,imagen:null};return await a.batch([S(a,"INSERT INTO categorias (id, nombre, activo, orden) VALUES (?, ?, 1, (SELECT COALESCE(MAX(orden), -1) + 1 FROM categorias WHERE sistema = 0))",n.id,i),...fc(a,n.id,t),S(a,"INSERT INTO deposito_categorias (deposito_id, categoria_id) SELECT id, ? FROM depositos WHERE id = 'venta'",n.id),ae(a,{tabla:"categorias",registroId:n.id,accion:"crear",usuarioId:e.get("usuario").id,despues:n})]),e.json(n)});Ee.patch("/categorias/:id",Fe,async e=>{const o=await P(e),a=e.env.DB;ea(o,["nombre","activo","sectores"]);const i=(await Nc(a,!0)).find(n=>n.id===e.req.param("id"));if(!i)throw G("No se encontró esa categoría.");const t={...i};if(o.nombre!==void 0&&(t.nombre=H(o.nombre,"el nombre de la categoría",{max:60})),o.activo!==void 0&&(t.activo=qe(o.activo,"activo")),i.sistema&&!t.activo)throw M("categoria_del_sistema",`«${i.nombre}» es la categoría de los productos que no entran en ninguna otra: no se desactiva.`);return o.sectores!==void 0&&(t.sectores=Tc(o.sectores)),t.nombre!==i.nombre&&await vc(a,t.nombre,i.id),await a.batch([S(a,"UPDATE categorias SET nombre = ?, activo = ? WHERE id = ?",t.nombre,t.activo,i.id),...o.sectores!==void 0?fc(a,i.id,t.sectores):[],ae(a,{tabla:"categorias",registroId:i.id,accion:va(i.activo,t.activo),usuarioId:e.get("usuario").id,antes:i,despues:t})]),e.json(t)});async function gn(e,o){const a=await j(e,"SELECT id, imagen_clave FROM categorias WHERE id = ?",o);if(!a)throw G("No se encontró esa categoría.");return a}Ee.put("/categorias/:id/imagen",Fe,async e=>{const o=await gn(e.env.DB,e.req.param("id"));return e.json({imagen:await Ki(e,"categorias",o,"poner")})});Ee.delete("/categorias/:id/imagen",Fe,async e=>{const o=await gn(e.env.DB,e.req.param("id"));return e.json({imagen:await Ki(e,"categorias",o,"quitar")})});Ee.get("/categorias/:id/imagen",async e=>{const o=await gn(e.env.DB,e.req.param("id"));return Zd(e,o.imagen_clave,"Esta categoría no tiene portada.")});const oa=q("datos.gestionar","Solo el administrador puede hacer esto."),Ho=new ye,jm=["correoReportes","urlPublica"],Hr=5;async function bn(e){const o=await O(e,"SELECT clave, valor FROM configuracion"),a=i=>o.find(t=>t.clave===i)?.valor??"";return{correoReportes:a("correoReportes"),urlPublica:a("urlPublica")}}const Hm=/^[^\s@,;<>()"']+@[^\s@,;<>()"']+\.[^\s@,;<>()"']{2,}$/;function Pm(e){if(e==null)return"";if(typeof e!="string")throw _("El correo de reportes no es válido.");const o=e.split(/[\s,;]+/).map(a=>a.trim().toLowerCase()).filter(Boolean);if(o.length>Hr)throw _(`Cargá hasta ${Hr} correos.`);for(const a of o)if(a.length>120||!Hm.test(a))throw _(`Revisá el correo «${a}»: tiene que ser como nombre@dominio.com.`);return[...new Set(o)].join(", ")}function $m(e){if(e==null)return"";if(typeof e!="string")throw _("La dirección pública no es válida.");const o=e.trim();if(!o)return"";let a;try{a=new URL(o)}catch{throw _("Revisá la dirección pública: tiene que empezar con https:// (por ejemplo https://chipatia.com).")}if(a.protocol!=="https:"&&a.protocol!=="http:")throw _("Revisá la dirección pública: tiene que empezar con https:// (por ejemplo https://chipatia.com).");if(a.username||a.password)throw _("La dirección pública no puede llevar usuario ni contraseña.");const i=`${a.origin}${a.pathname}`.replace(/\/+$/,"");if(i.length>300)throw _("La dirección pública es demasiado larga.");return i}Ho.get("/config",oa,async e=>e.json(await bn(e.env.DB)));Ho.patch("/config",oa,async e=>{const o=await P(e),a=e.env.DB,i=await bn(a),t={...i};"correoReportes"in o&&(t.correoReportes=Pm(o.correoReportes)),"urlPublica"in o&&(t.urlPublica=$m(o.urlPublica));const n=jm.filter(s=>t[s]!==i[s]);return n.length&&await a.batch(n.flatMap(s=>[S(a,"INSERT INTO configuracion (clave, valor) VALUES (?, ?) ON CONFLICT (clave) DO UPDATE SET valor = excluded.valor",s,t[s]),ae(a,{tabla:"configuracion",registroId:s,accion:"editar",usuarioId:e.get("usuario").id,antes:{[s]:i[s]},despues:{[s]:t[s]}})])),e.json(t)});const Lt=["sectores","usuarios","categorias","categorias_sectores","productos","maquinas","areas_limpieza","areas_sectores","tareas_limpieza","sucursales","depositos","deposito_categorias","lotes_mp","producciones","produccion_items","lotes_chipa","lote_mp_usos","movimientos","lecturas","incidencias","limpiezas","limpieza_marcas","proveedores","lotes_proveedor","compras","compra_items","pagos_proveedor","cajas","caja_movimientos","arqueos","ventas","venta_items","venta_pagos","facturas","gastos_fijos","ie_movimientos","auditoria","copias","configuracion","archivos"],Wm=new Set(["sesiones"]),Pr={usuarios:["clave_hash"],archivos:["datos"]};async function Bm(e){let o=[];try{o=(await O(e,`SELECT name FROM sqlite_master WHERE type = 'table'
         AND name NOT LIKE 'sqlite\\_%' ESCAPE '\\' AND name NOT LIKE '\\_cf\\_%' ESCAPE '\\' AND name NOT LIKE 'd1\\_%' ESCAPE '\\'`)).map(t=>t.name)}catch{}const a=o.filter(t=>!Lt.includes(t)).sort();return[...o.length?Lt.filter(t=>o.includes(t)):Lt,...a].filter(t=>!Wm.has(t)&&/^[a-z0-9_]+$/i.test(t))}const $r=8;async function Xm(e,o){const a=Object.fromEntries(o.map(i=>[i,[]]));try{const i=await O(e,`SELECT m.name AS tabla, p.name AS columna FROM sqlite_master m JOIN pragma_table_info(m.name) p
        WHERE m.type = 'table' ORDER BY m.name, p.cid`),t=n=>i.filter(s=>s.tabla===n&&!(Pr[n]??[]).includes(s.columna)).map(s=>s.columna);if(o.some(n=>!t(n).length||t(n).some(s=>!/^[a-z0-9_]+$/i.test(s))))throw new Error("columnas desconocidas");for(let n=0;n<o.length;n+=$r){const s=o.slice(n,n+$r),d=s.map((p,E)=>`SELECT ${E} AS o, rowid AS r, json_object(${t(p).map(m=>`'${m}', "${m}"`).join(", ")}) AS f FROM "${p}"`),u=await O(e,`SELECT o, f FROM (${d.join(" UNION ALL ")}) ORDER BY o, r`);for(const p of u)a[s[p.o]].push(JSON.parse(p.f))}return a}catch{for(const i of o){const t=await O(e,`SELECT * FROM "${i}" ORDER BY rowid`).catch(()=>O(e,`SELECT * FROM "${i}"`)),n=Pr[i]??[];a[i]=n.length?t.map(s=>Object.fromEntries(Object.entries(s).filter(([d])=>!n.includes(d)))):t}return a}}async function hc(e){return{generadoEn:new Date().toISOString(),tablas:await Xm(e,await Bm(e))}}const xm=new Intl.DateTimeFormat("en-GB",{timeZone:"America/Asuncion",hour:"2-digit",minute:"2-digit",second:"2-digit",hour12:!1});function Wr(e){const o=xm.format(e).replace(/\D/g,"").replace(/^24/,"00");return`copias/${Be(e)}T${o}.json`}async function Vm(e,o,a){const i=await hc(e.DB),{fecha:t,dia:n}=Y();let s=Wr(new Date(t));for(let E=2;await j(e.DB,"SELECT 1 AS x FROM copias WHERE clave = ?",s);E++)s=`${Wr(new Date(t)).replace(/\.json$/,"")}-${E}.json`;const d=new TextEncoder().encode(JSON.stringify({...i,copia:{clave:s,origen:o}}));await Xi(e,s,d,"application/json");const u={clave:s,fecha:t,dia:n,bytes:d.length,origen:o},p=S(e.DB,"INSERT INTO copias (clave, fecha, dia, bytes, origen) VALUES (?, ?, ?, ?, ?)",s,t,n,d.length,o);return a?await e.DB.batch([p,ae(e.DB,{tabla:"copias",registroId:s,accion:"crear",usuarioId:a,despues:u})]):await p.run(),u}Ho.get("/exportar",oa,async e=>e.json(await hc(e.env.DB)));Ho.get("/copias",oa,async e=>{const o=await O(e.env.DB,"SELECT clave, fecha, dia, bytes, origen FROM copias ORDER BY fecha DESC, clave DESC LIMIT 500");return e.json(o)});Ho.post("/copias",oa,async e=>e.json(await Vm(e.env,"manual",e.get("usuario").id)));Ho.get("/copias/:clave{.+}",oa,async e=>{let o=e.req.param("clave");try{o=decodeURIComponent(o)}catch{throw G("No se encontró esa copia.")}o.startsWith("copias/")||(o=`copias/${o}`);const a=await j(e.env.DB,"SELECT clave FROM copias WHERE clave = ?",o);if(!a)throw G("No se encontró esa copia.");const i=await xi(e.env,a.clave);if(!i)throw G("El archivo de esa copia no está. Hacé una copia nueva.");return e.body(i.datos,200,{"Content-Type":"application/json; charset=utf-8","Content-Disposition":`attachment; filename="chipa-tia-${a.clave.slice(7)}"`})});function Br(e){let o=Date.parse(`${e}T00:00:00.000Z`),a=o+1440*60*1e3;for(;o<a;){const i=Math.floor((o+a)/2);Be(new Date(i))<e?o=i+1:a=i}return new Date(o).toISOString()}Ho.get("/auditoria",oa,async e=>{const o=e.req.query(),a=_e(o.desde,"Desde"),i=_e(o.hasta,"Hasta");if(a&&i&&a>i)throw _("La fecha desde no puede ser posterior a la fecha hasta.");const t=o.tabla?.trim()||null,n=[],s=[];t&&(n.push("a.tabla = ?"),s.push(t));const d=o.pagina===void 0?null:Uo(Number(o.pagina),"La página",{min:1}),u=50;a&&(n.push("a.fecha >= ?"),s.push(Br(a))),i&&(n.push("a.fecha < ?"),s.push(Br(Oe(i,1))));const p=n.length?`WHERE ${n.join(" AND ")}`:"",m=(await O(e.env.DB,`SELECT a.id, a.tabla, a.registro_id, a.accion, a.usuario_id, u.nombre AS usuario_nombre, a.fecha, a.antes, a.despues
       FROM auditoria a LEFT JOIN usuarios u ON u.id = a.usuario_id
       ${p}
      ORDER BY a.fecha DESC, a.id LIMIT ? OFFSET ?`,...s,d?u:500,d?(d-1)*u:0)).map(g=>({id:g.id,tabla:g.tabla,registroId:g.registro_id,accion:g.accion,usuarioId:g.usuario_id,usuarioNombre:g.usuario_nombre??g.usuario_id,fecha:g.fecha,antes:g.antes,despues:g.despues}));if(!d)return e.json(m);const T=(await j(e.env.DB,`SELECT COUNT(*) AS total FROM auditoria a ${p}`,...s))?.total??0;return e.json({total:T,paginas:Math.ceil(T/u),registros:m})});const Po=new ye,zm="Los lotes son de Chipería, Chipitas y Panadería.",Ln=q("lotes.ver",zm),Ji=q("trazabilidad.ver","No tenés permiso para ver la trazabilidad."),km=e=>e==="1"||e==="true";function gc(e){const o=_e(e.desde,"La fecha desde"),a=_e(e.hasta,"La fecha hasta");if(o&&a&&o>a)throw _("La fecha desde no puede ser posterior a la fecha hasta.");return{desde:o,hasta:a}}async function $t(e,o){const[a]=await Wa(e,{ids:[o]});if(!a)throw G("No se encontró ese lote de materia prima.");return a}const Rn=async e=>new Set((await O(e,"SELECT id FROM sectores WHERE prefijo_lote IS NOT NULL")).map(o=>o.id));Po.get("/lotes-mp",Ln,async e=>e.json(await Wa(e.env.DB,{disponibles:km(e.req.query("disponibles"))})));Po.patch("/lotes-mp/:id",Ln,q("lotes.bloquear","Solo el administrador puede hacer esto."),async e=>{const o=e.env.DB,a=e.get("usuario"),i=await P(e),t=await $t(o,e.req.param("id"));if(i.bloqueado===void 0)throw _("No hay nada para cambiar.");const n=qe(i.bloqueado,"El bloqueo");return n===t.bloqueado?e.json(t):(await o.batch([S(o,"UPDATE lotes_mp SET bloqueado = ? WHERE id = ?",n,t.id),ae(o,{tabla:"lotes_mp",registroId:t.id,accion:n?"bloquear":"desbloquear",usuarioId:a.id,antes:{lote:t.descripcion,bloqueado:t.bloqueado},despues:{lote:t.descripcion,bloqueado:n}})]),e.json(await $t(o,t.id)))});Po.get("/lotes-chipa",Ln,async e=>e.json(await Na(e.env.DB,gc(e.req.query()))));Po.get("/trazabilidad/lotes",Ji,async e=>e.json(await O(e.env.DB,`
    SELECT l.codigo, l.dia, l.sector, s.nombre AS sectorNombre,
           p.usuario_id AS usuarioId, u.nombre AS usuarioNombre
    FROM lotes_chipa l JOIN sectores s ON s.id = l.sector
    LEFT JOIN producciones p ON p.id = l.produccion_id
    LEFT JOIN usuarios u ON u.id = p.usuario_id
    ORDER BY l.dia DESC, l.amasada DESC, l.codigo`)));Po.get("/trazabilidad/mp/:id",Ji,async e=>{const o=e.env.DB,a=await $t(o,e.req.param("id")),i=await Na(o,{loteMpId:a.id}),t=await Ta(o,{lotes:i.map(s=>s.codigo)}),n=await Rn(o);return e.json({loteMP:a,lotesChipa:i,envios:t.filter(s=>n.has(s.sector)&&s.tipo==="envio")})});Po.get("/trazabilidad/lote/:codigo",Ji,async e=>{const o=e.env.DB,a=e.req.param("codigo").trim();if(!a)throw _("Escribí el código del lote.");const i=[...new Set([a,a.toUpperCase()])],[t]=await Na(o,{codigos:i}),n=t?.codigo??a,s=await Rn(o),d=(await Ta(o,{lotes:t?[n]:i})).filter(E=>t?E.sector===t.sector:s.has(E.sector));let u=t;if(!u){if(!d.length)throw G(`No hay ningún lote con el código ${a}.`);const E=d[d.length-1];u={id:"",codigo:E.lote??a,produccionId:null,amasada:0,dia:E.dia,sector:E.sector,horno:0,congelador:0,stock:d.reduce((m,f)=>m+f.cantidad,0),lotesMP:[]}}const[p]=u.produccionId?await Di(o,{ids:[u.produccionId]}):[];return e.json({lote:u,produccion:p??null,envios:d.filter(E=>E.tipo==="envio"),otrosMovimientos:d.filter(E=>E.tipo!=="envio"&&E.tipo!=="produccion"&&E.tipo!=="transferencia"&&!(E.tipo==="salida_venta"&&E.cantidad>0))})});Po.get("/trazabilidad/sucursal/:id",Ji,async e=>{const o=e.env.DB,{desde:a,hasta:i}=gc(e.req.query()),t=await j(o,"SELECT id, nombre, activo FROM sucursales WHERE id = ?",e.req.param("id"));if(!t)throw G("No se encontró esa sucursal.");const n={id:t.id,nombre:t.nombre,activo:!!t.activo},s=await Rn(o),d=(await Ta(o,{sucursal:n.id,tipos:["envio"],desde:a,hasta:i})).filter(f=>s.has(f.sector)),u=[...new Set(d.map(f=>f.lote).filter(f=>!!f))],p=await Na(o,{codigos:u}),E=[...new Set(p.flatMap(f=>f.lotesMP.map(T=>T.id)))],m=await Wa(o,{ids:E});return e.json({sucursal:n,envios:d,lotesChipa:p,lotesMP:m})});const eo=new ye,Gm=30,Sn=async(e,o)=>{const a=e.get("usuario");if(!ce(a,"mesas.operar")&&!ce(a,"reportes.detallados"))throw oe("Las mesas las maneja la caja del comedor.");await o()},ha=q("mesas.operar","Las mesas las cobra la caja del comedor."),bc=q("catalogos.editar","Solo el administrador puede hacer esto."),Lc=e=>e instanceof Error&&e.message.includes("MESA_CERRADA"),Rc=()=>M("mesa_cerrada","Esa mesa ya se cobró o se liberó. Recargá el tablero.");function On(e){return(re(e,"El nombre de la persona",Gm)??"").replace(/\s+/g," ")}async function Ym(e){return{productos:(await O(e,"SELECT id, nombre, precio_comedor AS precio_venta, iva, activo FROM productos WHERE por_kilo = 1 ORDER BY orden, nombre")).map(a=>({id:a.id,nombre:a.nombre,precioKilo:a.precio_venta,iva:a.iva,activo:!!a.activo}))}}eo.get("/comedor/config",Sn,async e=>e.json(await Ym(e.env.DB)));async function Sc(e,o,a){const i=await O(e,`SELECT m.id, m.nombre, m.orden, m.activa, mc.id AS cuenta_id, mc.abierta_en, u.nombre AS abierta_por,
            COALESCE((SELECT SUM(i.subtotal) FROM mesa_items i WHERE i.cuenta_id = mc.id AND i.quitado_en IS NULL), 0) AS total,
            COALESCE((SELECT COUNT(*) FROM mesa_items i WHERE i.cuenta_id = mc.id AND i.quitado_en IS NULL), 0) AS renglones,
            COALESCE((SELECT SUM(p.importe * p.signo) FROM mesa_pagos p WHERE p.cuenta_id = mc.id AND p.anulado_en IS NULL), 0) AS pagado
       FROM mesas m
       LEFT JOIN mesa_cuentas mc ON mc.mesa_id = m.id AND mc.cerrada_en IS NULL
       LEFT JOIN usuarios u ON u.id = mc.abierta_por
      WHERE ${a?"m.id = ?":o?"1":"m.activa = 1"}
      ORDER BY m.activa DESC, m.orden, m.nombre`,...a?[a]:[]),t=i.map(s=>s.cuenta_id).filter(s=>!!s),n=await Re(e,t,s=>`SELECT cuenta_id, comensal FROM mesa_items WHERE cuenta_id IN (${s}) AND quitado_en IS NULL AND comensal <> ''
             GROUP BY cuenta_id, comensal ORDER BY MIN(orden)`);return i.map(s=>({id:s.id,nombre:s.nombre,orden:s.orden,activa:!!s.activa,cuenta:s.cuenta_id?{id:s.cuenta_id,abiertaEn:s.abierta_en,abiertaPorNombre:s.abierta_por??"",total:s.total,pagado:s.pagado,renglones:s.renglones,comensales:n.filter(d=>d.cuenta_id===s.cuenta_id).map(d=>d.comensal)}:null}))}async function Jo(e,o){const[a]=await Sc(e,!0,o);if(!a)throw G("No se encontró esa mesa.");return a}eo.get("/mesas",Sn,async e=>e.json(await Sc(e.env.DB,e.req.query("todas")==="1")));function Oc(e){return H(e,"el nombre de la mesa",{max:30}).replace(/\s+/g," ")}const Ic=e=>e instanceof Error&&/UNIQUE/i.test(e.message)&&/mesas/i.test(e.message);eo.post("/mesas",bc,Ro,async e=>{const o=e.env.DB,a=await P(e),i=Oc(a.nombre),t=z(),{fecha:n}=Y();try{await o.batch([S(o,"INSERT INTO mesas (id, nombre, orden, activa, creada_en) VALUES (?, ?, (SELECT COALESCE(MAX(orden), 0) + 1 FROM mesas), 1, ?)",t,i,n),ae(o,{tabla:"mesas",registroId:t,accion:"crear",usuarioId:e.get("usuario").id,despues:{nombre:i}})])}catch(s){throw Ic(s)?M("nombre_repetido",`Ya hay una mesa «${i}».`):s}return e.json(await Jo(o,t))});eo.patch("/mesas/:id",bc,Ro,async e=>{const o=e.env.DB,a=await P(e),i=await Jo(o,e.req.param("id")),t=a.nombre===void 0?i.nombre:Oc(a.nombre),n=a.activa===void 0?i.activa:qe(a.activa,"activa");if(!n&&i.cuenta)throw M("mesa_ocupada",`La ${i.nombre} tiene una cuenta abierta: cobrala o liberala antes de desactivarla.`);try{await o.batch([S(o,"UPDATE mesas SET nombre = ?, activa = ? WHERE id = ?",t,n?1:0,i.id),ae(o,{tabla:"mesas",registroId:i.id,accion:n===i.activa?"editar":n?"activar":"desactivar",usuarioId:e.get("usuario").id,antes:{nombre:i.nombre,activa:i.activa},despues:{nombre:t,activa:n}})])}catch(s){throw Ic(s)?M("nombre_repetido",`Ya hay una mesa «${t}».`):s}return e.json(await Jo(o,i.id))});async function Ac(e,o){return j(e,"SELECT id FROM mesa_cuentas WHERE mesa_id = ? AND cerrada_en IS NULL",o)}async function aa(e,o){const a=await j(e,`SELECT mc.id, mc.mesa_id, m.nombre AS mesa, mc.abierta_en, u.nombre AS abierta_por
       FROM mesa_cuentas mc JOIN mesas m ON m.id = mc.mesa_id JOIN usuarios u ON u.id = mc.abierta_por WHERE mc.id = ?`,o);if(!a)throw G("No se encontró esa cuenta.");const[i,t]=await Promise.all([O(e,`SELECT i.id, i.producto_id, i.nombre, i.cantidad, i.peso_gramos, i.precio_unitario, i.subtotal, i.iva, i.comensal, u.nombre AS usuario, i.fecha
         FROM mesa_items i JOIN usuarios u ON u.id = i.usuario_id WHERE i.cuenta_id = ? AND i.quitado_en IS NULL ORDER BY i.orden`,o),O(e,`SELECT p.registro, p.comensal, p.medio, p.importe * p.signo AS importe, p.banco, p.cheque_numero, p.recibido, u.nombre AS usuario, p.fecha
         FROM mesa_pagos p JOIN usuarios u ON u.id = p.usuario_id WHERE p.cuenta_id = ? AND p.anulado_en IS NULL ORDER BY p.fecha, p.orden`,o)]),n=[];for(const u of t){let p=n.find(E=>E.registro===u.registro);p||(p={registro:u.registro,comensal:u.comensal,partes:[],total:0,recibido:null,vuelto:null,usuarioNombre:u.usuario,fecha:u.fecha},n.push(p)),p.partes.push({medio:u.medio,importe:u.importe,banco:u.banco,chequeNumero:u.cheque_numero}),p.total+=u.importe,u.recibido!==null&&(p.recibido=u.recibido)}for(const u of n){const p=u.partes.filter(E=>E.medio==="efectivo").reduce((E,m)=>E+m.importe,0);u.vuelto=u.recibido!==null?u.recibido-p:null}const s=i.map(u=>({id:u.id,productoId:u.producto_id,nombre:u.nombre,cantidad:u.cantidad,pesoGramos:u.peso_gramos,precioUnitario:u.precio_unitario,subtotal:u.subtotal,iva:u.iva,comensal:u.comensal,usuarioNombre:u.usuario,fecha:u.fecha})),d=sl(s,n);return{id:a.id,mesaId:a.mesa_id,mesaNombre:a.mesa,abiertaEn:a.abierta_en,abiertaPorNombre:a.abierta_por,total:d.total,pagado:d.pagado,falta:d.falta,renglones:s.length,comensales:d.porComensal.map(u=>u.comensal),porComensal:d.porComensal,sinAsignar:d.sinAsignar,items:s,pagos:n}}eo.get("/mesas/:id/cuenta",Sn,async e=>{const o=await Jo(e.env.DB,e.req.param("id"));return e.json(o.cuenta?await aa(e.env.DB,o.cuenta.id):null)});async function wc(e){const o=e.env.DB,a=e.get("usuario"),i=e.req.query("punto");if(i){const t=await en(o,a,i);if(t.tipo!=="comedor")throw _("Las mesas se cargan y se cobran en una caja del comedor.");return Yo(o,t.id)}for(const t of await Fo(o)){if(t.tipo!=="comedor"||a.rol==="vendedor"&&!a.puntos.includes(t.id))continue;const n=await Yo(o,t.id);if(n)return n}return null}async function Qi(e,o){await Jo(e,o);const a=await Ac(e,o);if(!a)throw M("mesa_libre","Esa mesa está libre: no tiene nada cargado.");return aa(e,a.id)}eo.post("/mesas/:id/items",ha,async e=>{const o=e.env.DB,a=e.get("usuario"),i=await P(e),t=await Jo(o,e.req.param("id"));if(!t.activa)throw M("mesa_inactiva",`La ${t.nombre} está desactivada.`);const n=await wc(e);if(!n)throw Qo();Ws(n,"cargar las mesas de hoy");const s=i.items!==void 0,d=s?Zt(i.items,"el detalle",{min:1,max:100}):[i],u=d.map(A=>{if(A?.pesoGramos!=null&&!A.productoId)throw _("Elegí qué se pesa: Buffet general, Buffet Asados o Ensaladas.");return H(A?.productoId,"el producto",{max:100})}),p=await dn(o,"comedor",u),E=d.map((A,U)=>{const C=p.get(u[U]);if(!C)throw _("Ese producto no existe. Recargá la página y probá de nuevo.");ks(C,"comedor");const D=On(A.comensal),h=C.precio_venta;if(A.pesoGramos!=null){if(!C.por_kilo)throw _(`${C.nombre} se vende por unidad, no por peso.`);const B=Gs(A.pesoGramos);return{p:C,comensal:D,cantidad:1,peso:B,precio:h,subtotal:ds(B,h)}}if(C.por_kilo)throw _(`${C.nombre} se carga pesando el plato.`);const L=A.cantidad??1;if(typeof L!="number"||!Number.isInteger(L)||L<1||L>100)throw _(`La cantidad de ${C.nombre} tiene que ser un número entero entre 1 y 100.`);return{p:C,comensal:D,cantidad:L,peso:null,precio:h,subtotal:L*h}});if(s&&i.subtotal!==E.reduce((A,U)=>A+U.subtotal,0))throw M("precio_modificado","Cambió el importe del pedido. Revisá los precios antes de enviarlo.");const{fecha:m}=Y(),f=await Ac(o,t.id);if(s&&i.cuentaId!==(f?.id??null))throw M("cuenta_modificada","La cuenta de esa mesa cambió. Volvé a elegir la mesa.");const T=f?.id??z(),g=[];f||g.push(S(o,"INSERT INTO mesa_cuentas (id, mesa_id, caja_id, abierta_por, abierta_en) VALUES (?, ?, ?, ?, ?)",T,t.id,n.id,a.id,m));for(const{p:A,cantidad:U,peso:C,precio:D,subtotal:h,comensal:L}of E)g.push(S(o,`INSERT INTO mesa_items (id, cuenta_id, orden, producto_id, nombre, cantidad, peso_gramos, precio_unitario, subtotal, iva, comensal, usuario_id, fecha)
       VALUES (?, ?, (SELECT COALESCE(MAX(orden), -1) + 1 FROM mesa_items WHERE cuenta_id = ?), ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,z(),T,T,A.id,A.nombre,U,C,D,h,A.iva,L,a.id,m));try{await o.batch(g)}catch(A){throw A instanceof Error&&/UNIQUE/i.test(A.message)?M("mesa_ocupada","Alguien acaba de abrir esa mesa. Probá de nuevo."):Lc(A)?Rc():A}return e.json(await aa(o,T))});const Wt=()=>M("cuenta_modificada","La cuenta cambió. Volvé a elegir los consumos de la mesa.");async function ka(e,o,a){const i=S(e,`UPDATE mesa_cuentas SET caja_id = CASE WHEN cerrada_en IS NULL AND
    (SELECT json_group_array(json_array(id, comensal)) FROM (
      SELECT id, comensal FROM mesa_items WHERE cuenta_id = ? AND quitado_en IS NULL ORDER BY orden
    )) = ? AND (SELECT json_group_array(registro) FROM (
      SELECT DISTINCT registro FROM mesa_pagos WHERE cuenta_id = ? AND anulado_en IS NULL ORDER BY registro
    )) = ? THEN caja_id END WHERE id = ?`,o.id,JSON.stringify(o.items.map(t=>[t.id,t.comensal])),o.id,JSON.stringify(o.pagos.map(t=>t.registro).sort()),o.id);try{await e.batch([i,...a])}catch(t){throw t instanceof Error&&t.message.includes("NOT NULL constraint failed: mesa_cuentas.caja_id")?Wt():Lc(t)?Rc():tn(t)?Qo():t}}function Cc(e,o,a){if(e.total-o.subtotal<e.pagado)throw M("ya_pagado",`No se puede ${a}: la mesa quedaría debiendo menos de lo que ya pagó. Anulá primero el pago.`);if(!o.comensal)return;const i=e.porComensal.find(t=>t.comensal===o.comensal);if(i&&i.pagado>i.total-o.subtotal)throw M("ya_pagado",`${o.comensal} ya pagó lo suyo: no se puede ${a}. Si hace falta, anulá primero su pago.`)}async function Dc(e,o,a){const i=await Qi(e,o),t=i.items.find(n=>n.id===a);if(!t)throw G("Ese renglón ya no está en la mesa. Recargá el tablero.");return{cuenta:i,item:t}}eo.patch("/mesas/:id/items/:item",ha,async e=>{const o=e.env.DB,a=await P(e),{cuenta:i,item:t}=await Dc(o,e.req.param("id"),e.req.param("item")),n=On(a.comensal);return n!==t.comensal&&(Cc(i,t,"pasar ese renglón a otra persona"),await ka(o,i,[S(o,"UPDATE mesa_items SET comensal = ? WHERE id = ? AND quitado_en IS NULL",n,t.id)])),e.json(await aa(o,i.id))});eo.post("/mesas/:id/items/:item/quitar",ha,async e=>{const o=e.env.DB,a=e.get("usuario"),{cuenta:i,item:t}=await Dc(o,e.req.param("id"),e.req.param("item"));Cc(i,t,"quitar ese renglón");const{fecha:n}=Y();return await ka(o,i,[S(o,"UPDATE mesa_items SET quitado_por = ?, quitado_en = ? WHERE id = ? AND quitado_en IS NULL",a.id,n,t.id),ae(o,{tabla:"mesa_items",registroId:t.id,accion:"quitar",usuarioId:a.id,antes:{mesa:i.mesaNombre,...t}})]),e.json(await aa(o,i.id))});eo.post("/mesas/:id/liberar",ha,async e=>{const o=e.env.DB,a=await Qi(o,e.req.param("id"));if(a.items.length||a.pagos.length)throw M("mesa_con_cuenta","La mesa tiene cosas cargadas o pagos: cobrala, o quitá cada renglón y anulá los pagos antes de liberarla.");return await ka(o,a,[S(o,"UPDATE mesa_cuentas SET cerrada_en = ?, estado = 'liberada' WHERE id = ? AND cerrada_en IS NULL",Y().fecha,a.id)]),e.json(await Jo(o,a.mesaId))});eo.post("/mesas/:id/pagos",ha,async e=>{const o=e.env.DB,a=e.get("usuario"),i=await P(e),t=await Qi(o,e.req.param("id"));if((i.cuentaId!==void 0||i.itemIds!==void 0)&&i.cuentaId!==t.id)throw Wt();if(!t.items.length)throw _("La mesa no tiene nada cargado para cobrar.");const n=await wc(e);if(!n)throw Qo();const s=await j(o,`SELECT COALESCE(pv.nombre, k.punto) AS nombre FROM mesa_pagos p JOIN cajas k ON k.id = p.caja_id LEFT JOIN puntos_venta pv ON pv.id = k.punto
      WHERE p.cuenta_id = ? AND p.anulado_en IS NULL AND p.caja_id <> ? LIMIT 1`,t.id,n.id);if(s)throw M("mesa_en_otra_caja",`La ${t.mesaNombre} ya tiene pagos cobrados en la caja ${s.nombre}: terminá de cobrarla ahí.`);const d=On(i.comensal),u=d?t.porComensal.find(y=>y.comensal===d):null;if(d&&!u)throw _(`No hay nada cargado a nombre de ${d}.`);let p=t.items;if(i.itemIds!==void 0){if(d)throw _("Elegí los consumos o el pago por persona, no ambos.");if(t.pagado)throw M("ya_pagado","La mesa ya tiene pagos parciales. Cobrá el saldo o anulá esos pagos antes de separar las cuentas.");const y=Zt(i.itemIds,"Los consumos",{min:1}).map(ue=>H(ue,"el consumo",{max:100})),Z=new Set(y);if(Z.size!==y.length)throw _("Hay consumos repetidos en la selección.");if(p=t.items.filter(ue=>Z.has(ue.id)),p.length!==y.length)throw Wt()}const E=p.length<t.items.length,m=E?p.reduce((y,Z)=>y+Z.subtotal,0):u?u.debe:t.falta;if(E&&m===t.total)throw _("Incluí también los consumos sin importe para que no queden solos en la mesa.");if(m<=0)throw _(d?`${d} ya pagó lo suyo.`:"La mesa ya está paga.");const f=E||m===t.falta,{descuento:T,motivoDescuento:g,total:A}=Ks(i,m);if(!f&&T)throw _("El descuento se aplica al facturar, no al registrar un pago parcial.");const{partes:U,medio:C,recibido:D}=Js(i,A),h=z(),{fecha:L,dia:B}=Y(),x=nn(n)?n.dia:B,J=U.map((y,Z)=>S(o,`INSERT INTO mesa_pagos (id, cuenta_id, caja_id, registro, orden, comensal, medio, importe, signo, banco, cheque_numero, recibido, usuario_id, fecha)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,z(),t.id,n.id,h,Z,d,y.medio,Math.abs(y.importe),Math.sign(y.importe),y.banco,y.chequeNumero,Z===0?D:null,a.id,L)),V=E?z():null;let K=null;if(f){const y=await dn(o,"comedor",[...new Set(p.map(le=>le.productoId))]),Z=p.map(le=>{const Ie=y.get(le.productoId);if(!Ie)throw _(`${le.nombre} ya no existe en el catálogo.`);return{p:Ie,nombre:le.nombre,iva:le.iva,cantidad:le.cantidad,precioUnitario:le.precioUnitario,subtotal:le.subtotal,pesoGramos:le.pesoGramos,comensal:le.comensal}}),ue=[...t.pagos.flatMap(le=>le.partes),...U];K=z();const ze=t.pagos.length===0;J.push(...await Ys(o,{id:K,cajaId:n.id,usuarioId:a.id,fecha:L,dia:x,lineas:Z,descuento:T,motivoDescuento:g,partes:ue,medio:ze?C:$s(ue),recibido:ze?D:null,cliente:Qs(i)}),S(o,"UPDATE mesa_cuentas SET cerrada_en = ?, estado = 'cobrada', venta_id = ? WHERE id = ? AND cerrada_en IS NULL",L,K,t.id)),V&&J.push(S(o,`INSERT INTO mesa_cuentas (id, mesa_id, caja_id, abierta_por, abierta_en)
          SELECT ?, mesa_id, caja_id, abierta_por, abierta_en FROM mesa_cuentas WHERE id = ?`,V,t.id),S(o,`UPDATE mesa_items SET cuenta_id = ? WHERE cuenta_id = ? AND quitado_en IS NULL
          AND id NOT IN (SELECT value FROM json_each(?))`,V,t.id,JSON.stringify(p.map(le=>le.id))))}await ka(o,t,J);const k=K?V:t.id;return e.json({cuenta:k?await aa(o,k):null,venta:K?await Mo(o,K):null})});eo.post("/mesas/:id/pagos/:registro/anular",ha,async e=>{const o=e.env.DB,a=e.get("usuario"),i=await P(e),t=H(i.motivo,"el motivo",{max:300}),n=await Qi(o,e.req.param("id")),s=n.pagos.find(u=>u.registro===e.req.param("registro"));if(!s)throw G("Ese pago ya no está en la mesa. Recargá el tablero.");const{fecha:d}=Y();return await ka(o,n,[S(o,"UPDATE mesa_pagos SET anulado_por = ?, anulado_en = ?, motivo_anulacion = ? WHERE cuenta_id = ? AND registro = ? AND anulado_en IS NULL",a.id,d,t,n.id,s.registro),ae(o,{tabla:"mesa_pagos",registroId:s.registro,accion:"anular",usuarioId:a.id,antes:{mesa:n.mesaNombre,...s},despues:{motivo:t}})]),e.json(await aa(o,n.id))});const Zi=new ye,Km=["dia","noche"],Jm=300,yc=1e6,Qm="Corrección de producción";function Uc(e){if(!Array.isArray(e)||e.length===0)throw _("Cargá al menos una cantidad.");if(e.length>Jm)throw _("Son demasiados productos en un solo registro.");const o=new Set;return e.map(a=>{const i=a&&typeof a=="object"?a:{},t=H(i.productoId,"el producto",{max:100});if(o.has(t))throw _("Cada producto va una sola vez en el registro.");return o.add(t),{productoId:t,cocinado:Uo(i.cocinado??0,"La cantidad cocinada"),guardado:Uo(i.guardado??0,"La cantidad guardada"),depositoId:i.depositoId===void 0||i.depositoId===null||i.depositoId===""?null:H(i.depositoId,"el depósito",{max:100}),depositoVentaId:i.depositoVentaId===void 0||i.depositoVentaId===null||i.depositoVentaId===""?null:H(i.depositoVentaId,"el depósito de venta",{max:100})}})}async function Mc(e,o){const a=[...new Set(o)];if(!a.length)return;const i=await Re(e,a,t=>`SELECT id, nombre, activo, tipo FROM depositos WHERE id IN (${t})`);for(const t of a){const n=i.find(s=>s.id===t);if(!n)throw _("Ese depósito no existe. Recargá la página y probá de nuevo.");if(!n.activo)throw _(`El depósito ${n.nombre} ya no existe. Elegí otro.`);if(n.tipo!=="almacen")throw _(`Lo guardado va a un almacén, no a «${n.nombre}».`)}}async function qc(e,o){const a=await Re(e,o,i=>`SELECT id, sector, nombre, activo, tipo, sin_stock FROM productos WHERE id IN (${i})`);return new Map(a.map(i=>[i.id,i]))}function Fc(e,o,a,i=new Set){for(const t of e){const n=o.get(t.productoId);if(!n)throw _("Uno de los productos no existe. Recargá la página y probá de nuevo.");if(n.sector!==a)throw _(`${n.nombre} no es un producto de este sector.`);if(!n.activo&&!i.has(n.id))throw _(`${n.nombre} está desactivado y no se puede cargar.`);if(n.tipo==="insumo_interno"||n.tipo!=="elaborado"&&!i.has(n.id))throw _(`${n.nombre} no se produce: es de compra.`)}}async function jc(e,o,a,i){if(!a.length)return;const t=await O(e,`SELECT p.id, p.nombre, COALESCE(c.nombre, o.nombre, 'Otros') AS categoria, COALESCE(p.categoria_id, o.id) AS categoria_id,
            EXISTS (SELECT 1 FROM deposito_categorias dc WHERE dc.deposito_id = ? AND dc.categoria_id = COALESCE(p.categoria_id, o.id)) AS admite
       FROM productos p
       LEFT JOIN categorias c ON c.id = p.categoria_id
       LEFT JOIN (SELECT id, nombre FROM categorias WHERE sistema = 1 ORDER BY orden LIMIT 1) o ON 1 = 1
      WHERE p.id IN (SELECT value FROM json_each(?))`,o.id,JSON.stringify(a));if(!t.find(E=>!E.admite))return;const s=[...new Set(t.filter(E=>!E.admite).map(E=>E.categoria))],d=[...new Set(t.filter(E=>!E.admite).map(E=>E.categoria_id))],u=await O(e,`SELECT d.nombre FROM depositos d
      WHERE d.tipo = 'venta' AND d.activo = 1 AND d.id <> ?
        AND (SELECT COUNT(*) FROM deposito_categorias dc WHERE dc.deposito_id = d.id AND dc.categoria_id IN (SELECT value FROM json_each(?))) = ?
      ORDER BY d.orden`,o.id,JSON.stringify(d),d.length),p=s.length===1?s[0]:`${s.slice(0,-1).join(", ")} ni ${s[s.length-1]}`;throw _(i?ol(o.nombre,p,t.filter(E=>!E.admite).length,u[0]?.nombre??null,i.conLotes):u.length?`${o.nombre} no recibe ${p}. Elegí ${u[0].nombre}.`:`${o.nombre} no recibe ${p}, y ningún otro depósito de venta los recibe. Pedile al administrador que sume la categoría a un depósito de venta.`)}const Zm=new Intl.NumberFormat("es-PY",{maximumFractionDigits:3}),Xr=(e,o)=>`${Zm.format(e)} ${o}`;async function eE(e,o){if(o!=null&&!Array.isArray(o))throw _("Los lotes de materia prima no son válidos.");const a=o??[];if(!a.length)return[];if(a.length>50)throw _("Son demasiados lotes de materia prima.");const i=new Set,t=a.map(s=>{const d=s&&typeof s=="object"?s:{},u=H(d.id,"el lote de materia prima",{max:100});if(i.has(u))throw _("Cada lote de materia prima va una sola vez en el registro.");if(i.add(u),d.cantidad===void 0||d.cantidad===null||d.cantidad==="")throw _("Cargá cuánto usaste de cada lote de materia prima.");if(typeof d.cantidad=="number"&&d.cantidad<=0)throw _("La cantidad usada de cada lote tiene que ser mayor que cero.");return{id:u,cantidad:Qt(d.cantidad,"La cantidad usada de un lote de materia prima",{min:0,max:yc})}}),n=new Map((await Wa(e,{ids:t.map(s=>s.id)})).map(s=>[s.id,s]));if(n.size!==t.length)throw M("lote_mp_no_disponible","Uno de los lotes de materia prima ya no existe. Recargá la página y elegí de nuevo.");return t.map(s=>{const d=n.get(s.id);if(!d.disponible){const u=d.bloqueado?"está bloqueado":d.agotado?"ya no tiene saldo":"está vencido";throw M("lote_mp_no_disponible",`El lote ${d.descripcion} ${u}. Elegí otro.`)}if(s.cantidad>d.saldo+5e-4)throw _(`Del lote ${d.descripcion} solo quedan ${Xr(d.saldo,d.unidad)} y cargaste ${Xr(s.cantidad,d.unidad)}.`);return{id:d.id,cantidad:s.cantidad,productoId:d.productoId,codigo:d.codigo,unidad:d.unidad}})}async function oE(e,o){if(o==null)return[];if(!Array.isArray(o))throw _("La materia prima usada no es válida.");if(o.length>50)throw _("Son demasiadas materias primas.");const a=o.map(n=>{const s=n&&typeof n=="object"?n:{},d=H(s.productoId,"la materia prima",{max:100});if(s.cantidad===void 0||s.cantidad===null||s.cantidad==="")throw _("Cargá cuánto usaste de cada materia prima.");const u=Qt(s.cantidad,"La cantidad de materia prima usada",{min:0,max:yc});return{productoId:d,cantidad:Math.round(u*1e3)/1e3}}).filter(n=>n.cantidad>0);if(new Set(a.map(n=>n.productoId)).size!==a.length)throw _("Cada materia prima va una sola vez.");if(!a.length)return[];const i=await O(e,"SELECT id, nombre, sector, tipo FROM productos WHERE id IN (SELECT value FROM json_each(?))",JSON.stringify(a.map(n=>n.productoId))),t=new Map(i.map(n=>[n.id,n]));return a.map(n=>{const s=t.get(n.productoId);if(!s)throw _("Esa materia prima no existe. Recargá la página y probá de nuevo.");if(s.tipo!=="materia_prima")throw _(`${s.nombre} no es materia prima.`);return{...n,sector:s.sector,nombre:s.nombre}})}async function aE(e,o,a,i){const t=await Wa(e,{productoId:o,disponibles:!0}),n=[];let s=a;for(const d of t){if(s<=5e-4)break;const u=Math.round((d.saldo-(i.get(d.id)??0))*1e3)/1e3;if(u<=0)continue;const p=Math.min(u,s);n.push({loteId:d.id,codigo:d.codigo,cantidad:Math.round(p*1e3)/1e3}),i.set(d.id,(i.get(d.id)??0)+p),s=Math.round((s-p)*1e3)/1e3}return s>5e-4&&n.push({loteId:null,codigo:null,cantidad:s}),n}async function iE(e,o){return(await j(e,"SELECT prefijo_lote FROM sectores WHERE id = ?",o))?.prefijo_lote??null}const tE=(e,o)=>S(e,`INSERT INTO movimientos (id, sector, producto_id, lote, tipo, cantidad, deposito_id, motivo, sucursal_id, envio_id, produccion_id, usuario_id, fecha, dia)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, NULL, NULL, ?, ?, ?, ?)`,z(),o.sector,o.productoId,o.lote,o.tipo,o.cantidad,o.depositoId,o.motivo,o.produccionId,o.usuarioId,o.fecha,o.dia);async function Bt(e,o){const[a]=await Di(e,{ids:[o]});if(!a)throw G("No se encontró ese registro de producción.");return a}Zi.get("/producciones",q("produccion.ver"),async e=>{const o=e.get("usuario"),a=e.req.query(),i=Ae(o,a.sector),t=_e(a.desde,"La fecha desde"),n=_e(a.hasta,"La fecha hasta");if(t&&n&&t>n)throw _("La fecha desde no puede ser posterior a la fecha hasta.");if(a.pagina!==void 0){const s=Uo(Number(a.pagina),"La página",{min:1});return e.json(await dp(e.env.DB,{sector:i,desde:t,hasta:n},s))}return e.json(await Di(e.env.DB,{sector:i,desde:t,hasta:n}))});Zi.post("/producciones",q("produccion.cargar","La producción la registra cada sector con su usuario."),async e=>{const o=e.env.DB,a=e.get("usuario"),i=await P(e),t=Ae(a,i.sector,!0);if(i.turno===void 0||i.turno===null||i.turno==="")throw _("Elegí el turno.");const n=ua(i.turno,Km,"El turno"),s=await Ba(o),d=Uc(i.items).filter(y=>y.cocinado+y.guardado>0).map(y=>({...y,depositoId:y.depositoId??s}));if(!d.length)throw _("Cargá al menos una cantidad.");const u=await Lo(o,i.depositoVentaId,Se.venta,"a qué venta va lo del horno","venta"),p=new Map([[u.id,u]]);for(const y of new Set(d.filter(Z=>Z.cocinado>0).map(Z=>Z.depositoVentaId).filter(Z=>!!Z)))p.has(y)||p.set(y,await Lo(o,y,null,"a qué venta va lo del horno","venta"));const E=y=>y.cocinado>0&&y.depositoVentaId||u.id,m=p.get(E(d.find(y=>y.cocinado>0)??{cocinado:0,depositoVentaId:null}));await Mc(o,d.filter(y=>y.guardado>0).map(y=>y.depositoId));const f=await qc(o,d.map(y=>y.productoId));Fc(d,f,t);for(const y of p.values())await jc(o,y,d.filter(Z=>Z.cocinado>0&&E(Z)===y.id&&!f.get(Z.productoId).sin_stock).map(Z=>Z.productoId));const T=await iE(o,t),g=await eE(o,i.lotesMP),A=await oE(o,i.materiaPrima);if(!g.length&&!A.length)throw _(T?"Elegí los lotes de materia prima usados.":"Cargá lo usado: al menos una materia prima con su cantidad.");const U=new Map(g.map(y=>[y.id,y.cantidad])),C=[];for(const y of A)C.push({...y,partes:await aE(o,y.productoId,y.cantidad,U)});const D=z(),{fecha:h,dia:L}=Y(),B=[S(o,"INSERT INTO producciones (id, sector, usuario_id, fecha, dia, turno, deposito_venta_id) VALUES (?, ?, ?, ?, ?, ?, ?)",D,t,a.id,h,L,n,m.id),...d.map(y=>S(o,"INSERT INTO produccion_items (produccion_id, producto_id, cocinado, guardado, deposito_id, deposito_venta_id) VALUES (?, ?, ?, ?, ?, ?)",D,y.productoId,y.cocinado,y.guardado,y.depositoId,E(y)))],x=T?z():null;x&&B.push(S(o,`INSERT INTO lotes_chipa (id, codigo, produccion_id, amasada, dia, sector)
       SELECT ?, ? || n, ?, n, ?, ? FROM (SELECT COALESCE(MAX(amasada), 0) + 1 AS n FROM lotes_chipa WHERE dia = ? AND sector = ?)`,x,`${T}-${L.slice(2).replaceAll("-","")}-`,D,L,t,L,t));const J=x?`'Usado en el lote ' || (SELECT codigo FROM lotes_chipa WHERE id = '${x}')`:"'Usado en la producción'",V=(y,Z)=>S(o,"INSERT INTO lote_mp_usos (produccion_id, lote_mp_id, cantidad) VALUES (?, ?, ?)",D,y,Z),K=(y,Z,ue)=>S(o,`INSERT INTO movimientos (id, sector, producto_id, lote, tipo, cantidad, deposito_id, motivo, produccion_id, usuario_id, fecha, dia)
     SELECT ?, p.sector, p.id, ?, 'produccion', ?, '${Se.materiaPrima}', ${J}, ?, ?, ?, ?
       FROM productos p WHERE p.id = ?`,z(),Z,-ue,D,a.id,h,L,y);for(const y of g)B.push(V(y.id,y.cantidad)),y.productoId&&B.push(K(y.productoId,y.codigo||null,y.cantidad));for(const y of C)for(const Z of y.partes)Z.loteId&&B.push(V(Z.loteId,Z.cantidad)),B.push(K(y.productoId,Z.codigo,Z.cantidad));const k=(y,Z,ue)=>S(o,`INSERT INTO movimientos (id, sector, producto_id, lote, tipo, cantidad, deposito_id, motivo, sucursal_id, envio_id, produccion_id, usuario_id, fecha, dia)
       VALUES (?, ?, ?, ${x?"(SELECT codigo FROM lotes_chipa WHERE id = ?)":"?"}, 'produccion', ?, ?, NULL, NULL, NULL, ?, ?, ?, ?)`,z(),t,y,x,Z,ue,D,a.id,h,L);for(const y of d)f.get(y.productoId).sin_stock||(y.cocinado>0&&B.push(k(y.productoId,y.cocinado,E(y))),y.guardado>0&&B.push(k(y.productoId,y.guardado,y.depositoId)));try{await o.batch(B)}catch(y){throw Kl(y)?M("lote_mp_sin_saldo","Otra carga acaba de usar parte de ese lote y ya no alcanza. Recargá la página y revisá las cantidades."):y}return e.json(await Bt(o,D))});Zi.patch("/producciones/:id",async e=>{if(!ce(e.get("usuario"),"produccion.corregir")&&!ce(e.get("usuario"),"produccion.corregir_propia"))throw oe("Solo el administrador puede hacer esto.");const o=e.env.DB,a=e.get("usuario"),i=e.req.param("id"),t=await P(e),n=await Bt(o,i);if(!ce(a,"produccion.corregir")){if(n.sector!==a.sector||n.usuarioId!==a.id)throw oe("Solo podés corregir lo que cargaste vos. Para corregir otra carga, avisale al administrador.");if(!Zu(n,a.id))throw oe(`Pasó el plazo para corregir esta carga (el mismo día, hasta ${el} minutos después de cargarla). Avisale al administrador.`)}const s=Uc(t.items),d=new Map(n.items.map(h=>[h.productoId,h])),u=await qc(o,s.map(h=>h.productoId));Fc(s,u,n.sector,new Set(d.keys()));const p=h=>d.get(h)?.depositoVentaId??n.depositoVentaId,E=s.filter(h=>!d.get(h.productoId)?.cocinado&&h.cocinado>0&&!u.get(h.productoId).sin_stock);for(const h of new Set(E.map(L=>p(L.productoId)))){const L=await j(o,"SELECT id, nombre FROM depositos WHERE id = ?",h);await jc(o,L??{id:h,nombre:"El depósito de venta"},E.filter(B=>p(B.productoId)===h).map(B=>B.productoId),{conLotes:!!n.lote})}const m=h=>{const L=d.get(h.productoId);return L&&L.guardado>0?L.depositoId:h.depositoId??L?.depositoId??f},f=await Ba(o);await Mc(o,s.filter(h=>!d.get(h.productoId)?.guardado).filter(h=>h.guardado>0).map(m));const T=new Map(d);for(const h of s)T.set(h.productoId,{productoId:h.productoId,productoNombre:u.get(h.productoId).nombre,cocinado:h.cocinado,guardado:h.guardado,depositoId:m(h),depositoVentaId:p(h.productoId)});const g=s.filter(h=>{const L=d.get(h.productoId);return L?L.cocinado!==h.cocinado||L.guardado!==h.guardado:h.cocinado+h.guardado>0});if(!g.length)throw _("No hay cambios para guardar.");if(![...T.values()].some(h=>h.cocinado+h.guardado>0))throw _("El registro tiene que quedar con al menos una cantidad.");const{fecha:A,dia:U}=Y(),C=n.lote?.codigo??null,D=[];for(const h of g){const L=d.get(h.productoId);D.push(L?S(o,"UPDATE produccion_items SET cocinado = ?, guardado = ?, deposito_id = ? WHERE produccion_id = ? AND producto_id = ?",h.cocinado,h.guardado,m(h),i,h.productoId):S(o,"INSERT INTO produccion_items (produccion_id, producto_id, cocinado, guardado, deposito_id, deposito_venta_id) VALUES (?, ?, ?, ?, ?, ?)",i,h.productoId,h.cocinado,h.guardado,m(h),p(h.productoId)));const B=[[h.cocinado-(L?.cocinado??0),p(h.productoId)],[h.guardado-(L?.guardado??0),m(h)]];for(const[x,J]of B)x===0||u.get(h.productoId)?.sin_stock||D.push(tE(o,{sector:n.sector,productoId:h.productoId,lote:C,tipo:"ajuste",cantidad:x,depositoId:J,motivo:Qm,produccionId:i,usuarioId:a.id,fecha:A,dia:U}))}D.push(S(o,"UPDATE producciones SET corregido_por = ?, corregido_en = ? WHERE id = ?",a.id,A,i),ae(o,{tabla:"producciones",registroId:i,accion:"corregir",usuarioId:a.id,antes:{items:n.items},despues:{items:[...T.values()]}}));try{await o.batch(D)}catch(h){throw Li(h)?M("stock_insuficiente","No se puede bajar esa cantidad: parte de esa producción ya salió del stock (se vendió, se envió o se pasó a otro depósito). Revisá el stock antes de corregir."):h}return e.json(await Bt(o,i))});function Rt(e,o){const a=[o.desde,o.hasta];let i=`${e}.dia >= ? AND ${e}.dia <= ?`;return o.sector&&(i+=` AND ${e}.sector = ?`,a.push(o.sector)),{sql:i,params:a}}async function Hc(e,o){const a=Rt("p",o),i=Rt("m",o),t=Rt("l",o),n=o.sector?"WHERE m.sector = ?":"",s=!o.sector||al.includes(o.sector),[d,u,p,E,m,f,T,g,A,U]=await Promise.all([O(e,`SELECT p.sector, i.producto_id, pr.nombre, SUM(i.cocinado) AS cocinado, SUM(i.guardado) AS guardado
         FROM produccion_items i
         JOIN producciones p ON p.id = i.produccion_id
         JOIN productos pr ON pr.id = i.producto_id
         JOIN sectores s ON s.id = p.sector
        WHERE ${a.sql}
        GROUP BY p.sector, i.producto_id
        ORDER BY s.orden, pr.orden, pr.nombre`,...a.params),j(e,`SELECT COUNT(*) AS n FROM producciones p WHERE ${a.sql}`,...a.params),O(e,`SELECT m.sector, m.producto_id, pr.nombre, pr.unidad, pr.tipo = 'materia_prima' AS materia_prima, m.deposito_id, SUM(m.cantidad) AS total
         FROM movimientos m
         JOIN productos pr ON pr.id = m.producto_id
         JOIN sectores s ON s.id = m.sector
        ${n}
        GROUP BY m.sector, m.producto_id, m.deposito_id
       HAVING SUM(m.cantidad) <> 0
        ORDER BY s.orden, pr.orden, pr.nombre`,...o.sector?[o.sector]:[]),O(e,`SELECT m.sucursal_id, su.nombre AS sucursal_nombre, pr.nombre AS producto_nombre, m.sector, -SUM(m.cantidad) AS cantidad
         FROM movimientos m
         JOIN sucursales su ON su.id = m.sucursal_id
         JOIN productos pr ON pr.id = m.producto_id
         JOIN sectores s ON s.id = m.sector
        WHERE m.tipo = 'envio' AND ${i.sql}
        GROUP BY m.sucursal_id, m.producto_id
        ORDER BY su.nombre, s.orden, pr.orden, pr.nombre`,...i.params),O(e,`SELECT m.sector, m.tipo, -SUM(m.cantidad) AS cantidad, pr.unidad, pr.tipo = 'materia_prima' AS materia_prima
         FROM movimientos m
         JOIN sectores s ON s.id = m.sector
         JOIN productos pr ON pr.id = m.producto_id
        WHERE m.cantidad < 0 AND m.tipo NOT IN ('transferencia', 'compra') AND NOT (m.tipo = 'ajuste' AND m.produccion_id IS NOT NULL)
          AND NOT (m.tipo = 'venta' AND m.venta_id IN (SELECT v.id FROM ventas v WHERE v.anulada_en IS NOT NULL))
          AND ${i.sql}
        GROUP BY m.sector, m.tipo, pr.tipo = 'materia_prima', pr.unidad
        ORDER BY s.orden, pr.tipo = 'materia_prima',
          CASE m.tipo WHEN 'venta' THEN 0 WHEN 'salida_venta' THEN 1 WHEN 'envio' THEN 2 WHEN 'merma' THEN 3 WHEN 'vencimiento' THEN 4 ELSE 5 END, pr.unidad`,...i.params),O(e,`SELECT l.sector, a.nombre AS area_nombre, COUNT(*) AS cantidad,
              SUM(CASE WHEN l.controlado_por IS NULL THEN 1 ELSE 0 END) AS sin_controlar,
              SUM((SELECT COUNT(*) FROM limpieza_marcas lm WHERE lm.limpieza_id = l.id AND lm.marca = '-')) AS tareas_no_hechas
         FROM limpiezas l
         JOIN areas_limpieza a ON a.id = l.area_id
         JOIN sectores s ON s.id = l.sector
        WHERE ${t.sql} AND l.anulada_en IS NULL
        GROUP BY l.sector, l.area_id
        ORDER BY s.orden, a.orden, a.nombre`,...t.params),s?Na(e,{desde:o.desde,hasta:o.hasta}).then(L=>L.filter(B=>!o.sector||B.sector===o.sector)):Promise.resolve([]),fn(e,{sector:o.sector,desde:o.desde,hasta:o.hasta,paraReporte:!0}),ma(e,{sector:o.sector,hasta:o.hasta}).then(L=>L.filter(B=>B.dia>=o.desde||!B.resueltaEn)),o.incluirCompras?O(e,`SELECT pr.id AS productoId, pr.nombre AS productoNombre, pr.unidad, pr.cantidad_alerta AS cantidadAlerta,
              ROUND(COALESCE(SUM(m.cantidad), 0), 3) AS saldo
         FROM productos pr
         LEFT JOIN movimientos m ON m.producto_id = pr.id AND m.dia <= ?
        WHERE pr.activo = 1 AND pr.sin_stock = 0 AND pr.cantidad_alerta > 0 ${o.sector?"AND pr.sector = ?":""}
        GROUP BY pr.id
       HAVING saldo < pr.cantidad_alerta
        ORDER BY pr.nombre, pr.id`,o.hasta,...o.sector?[o.sector]:[]):void 0]),C=g.filter(L=>L.fueraDeRango),D=g.filter(L=>L.estado==="con_fallas"||L.estado==="fuera_de_servicio"),h=(L,B)=>L.reduce((x,J)=>x+B(J),0);return{desde:o.desde,hasta:o.hasta,generadoEn:new Date().toISOString(),produccion:d.map(L=>({sector:L.sector,productoId:L.producto_id,productoNombre:L.nombre,cocinado:L.cocinado,guardado:L.guardado})),stock:nE(p),productosAComprar:U,depositos:await on(e,!0),envios:E.map(L=>({sucursalId:L.sucursal_id,sucursalNombre:L.sucursal_nombre,productoNombre:L.producto_nombre,sector:L.sector,cantidad:L.cantidad})),salidas:m.map(L=>({sector:L.sector,tipo:L.tipo,cantidad:Xt(L.cantidad),unidad:L.unidad,materiaPrima:!!L.materia_prima})),lotesChipa:T,temperaturasFueraDeRango:C,maquinasConFallas:D,incidencias:A,limpiezas:f.map(L=>({sector:L.sector,areaNombre:L.area_nombre,cantidad:L.cantidad,sinControlar:L.sin_controlar,tareasNoHechas:L.tareas_no_hechas})),totales:{cargasProduccion:u?.n??0,unidadesCocinadas:h(d,L=>L.cocinado),unidadesGuardadas:h(d,L=>L.guardado),unidadesEnviadas:h(E,L=>L.cantidad),temperaturasFueraDeRango:C.length,limpiezas:h(f,L=>L.cantidad),limpiezasSinControlar:h(f,L=>L.sin_controlar)}}}const Xt=e=>Math.round(e*1e3)/1e3;function nE(e){const o=new Map;for(const a of e){const i=o.get(a.producto_id)??{sector:a.sector,productoId:a.producto_id,productoNombre:a.nombre,total:0,porDeposito:{},unidad:a.unidad,materiaPrima:!!a.materia_prima};i.total=Xt(i.total+a.total),i.porDeposito[a.deposito_id]=Xt(a.total),o.set(a.producto_id,i)}return[...o.values()].filter(a=>a.total!==0||Object.keys(a.porDeposito).length>0)}const rE=["lunes","martes","miércoles","jueves","viernes","sábado","domingo"],sE=["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"],Pc={hoy:"de hoy",diario:"diario",semanal:"semanal",mensual:"mensual"},se=e=>String(e??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;"),Ce=e=>String(e).replace(/\B(?=(\d{3})+(?!\d))/g,"."),dE=e=>e===null?"sin temperatura":`${String(e).replace(".",",")} °C`,St=e=>`${rE[ss(e)]} ${lo(e)}`;function xt(e,o,a){return e==="mensual"&&o.endsWith("-01")&&o.slice(0,7)===a.slice(0,7)?`${sE[Number(o.slice(5,7))-1]} de ${o.slice(0,4)}`:o===a?St(o):`del ${St(o)} al ${St(a)}`}function cE(e,o,a){return e?`${e.replace(/\/+$/,"")}/#/admin/reportes?desde=${o}&hasta=${a}`:null}const $c=e=>ko(e.generadoEn).slice(-5);function Wc(e,o){const a=e==="hoy"?`hasta las ${$c(o)}`:e==="diario"?`del ${lo(o.desde)}`:e==="semanal"?`del ${o.desde.slice(0,4)===o.hasta.slice(0,4)?lo(o.desde).slice(0,5):lo(o.desde)} al ${lo(o.hasta)}`:`de ${xt("mensual",o.desde,o.hasta)}`,i=o.totales.temperaturasFueraDeRango,t=i?` · ${i} ${i===1?"temperatura fuera de rango":"temperaturas fuera de rango"}`:"";return`Chipa Tía · Resumen ${Pc[e]} ${a}${t}`}const ve={marca:"#8a4b12",texto:"#2b1d0e",suave:"#75644f",borde:"#e4d8c6",fondo:"#faf6f0",rojo:"#c62828",rojoFondo:"#fdecea"},uE=(e="left",o="")=>`style="padding:6px 5px;border-bottom:1px solid ${ve.borde};text-align:${e};vertical-align:top;${o}"`,lE=(e="left")=>`style="padding:6px 5px;border-bottom:2px solid ${ve.borde};text-align:${e};font-size:12px;color:${ve.suave};font-weight:600"`;function vo(e,o,a=!1){return`<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;font-size:14px;margin:0 0 8px">
<tr>${e.map(([i,t])=>`<th ${lE(t)}>${se(i)}</th>`).join("")}</tr>
${o.map(i=>`<tr>${i.map((t,n)=>`<td ${uE(e[n][1],a?`color:${ve.rojo};background:${ve.rojoFondo};`:"")}>${t}</td>`).join("")}</tr>`).join(`
`)}
</table>`}const ho=(e,o=!1)=>`<h2 style="font-size:16px;margin:22px 0 8px;color:${o?ve.rojo:ve.texto}">${se(e)}</h2>`,Ca=e=>`<p style="margin:0 0 8px;color:${ve.suave};font-size:14px">${se(e)}</p>`;function pE(e){const{reporte:o,enlace:a}=e,i=m=>se(e.sectores[m]??m),t=o.totales,n=[[Ce(t.cargasProduccion),"cargas de producción",!1],[Ce(t.unidadesCocinadas),"unidades cocinadas (venta)",!1],[Ce(t.unidadesGuardadas),"unidades guardadas en frío",!1],[Ce(t.unidadesEnviadas),"unidades enviadas a sucursales",!1],[Ce(t.temperaturasFueraDeRango),"temperaturas fuera de rango",t.temperaturasFueraDeRango>0],[`${Ce(t.limpiezas)}`,`limpiezas (${Ce(t.limpiezasSinControlar)} sin controlar)`,!1]],s=([m,f,T])=>`<td width="50%" style="padding:4px"><div style="border:1px solid ${T?ve.rojo:ve.borde};border-radius:8px;padding:10px;background:${T?ve.rojoFondo:"#ffffff"};color:${T?ve.rojo:ve.texto}">
<div style="font-size:22px;font-weight:700">${m}</div><div style="font-size:12px;color:${T?ve.rojo:ve.suave}">${se(f)}</div></div></td>`,d=[];d.push(`<table role="presentation" width="100%" cellpadding="0" cellspacing="0">${[0,2,4].map(m=>`<tr>${s(n[m])}${s(n[m+1])}</tr>`).join("")}</table>`),o.productosAComprar?.length&&(d.push(ho("Comprar los siguientes productos",!0)),d.push(vo([["Producto","left"],["Saldo al cierre","right"],["Alerta","right"]],o.productosAComprar.map(m=>[se(m.productoNombre),se(_t(m.saldo,m.unidad)),se(_t(m.cantidadAlerta,m.unidad))])))),e.alertas?.length&&(d.push(ho("Avisos",!0)),d.push(vo([["Sector","left"],["Aviso","left"]],e.alertas.map(m=>[m.sector?i(m.sector):"",se(m.texto)])))),o.temperaturasFueraDeRango.length&&(d.push(ho("Temperaturas fuera de rango",!0)),d.push(vo([["Fecha y hora","left"],["Máquina","left"],["Temperatura","right"]],o.temperaturasFueraDeRango.map(m=>[se(ko(m.fecha)),`${se(m.maquinaNombre)} (N° ${m.maquinaNumero}) · ${i(m.sector)}${m.observacion?`<br><span style="font-size:12px">${se(m.observacion)}</span>`:""}`,se(dE(m.temperatura))]),!0))),(o.maquinasConFallas.length||o.incidencias.length)&&(d.push(ho("Máquinas con fallas",!0)),d.push(vo([["Fecha y hora","left"],["Máquina","left"],["Estado","left"]],[...o.incidencias.map(m=>[se(ko(m.fecha)),`${se(m.maquinaNombre)} (N° ${m.maquinaNumero}) · ${i(m.sector)}<br><span style="font-size:12px">${se(rs[m.tipo])}: ${se(m.descripcion)}</span>`,m.resueltaEn?`Resuelta el ${se(ko(m.resueltaEn))}`:"<strong>Sin resolver</strong>"]),...o.maquinasConFallas.map(m=>[se(ko(m.fecha)),`${se(m.maquinaNombre)} (N° ${m.maquinaNumero}) · ${i(m.sector)}${m.observacion?`<br><span style="font-size:12px">${se(m.observacion)}</span>`:""}${m.mantenimiento?`<br><span style="font-size:12px">Mantenimiento: ${se(m.mantenimiento)}${m.mantenimientoPor?` · ${se(m.mantenimientoPor)}`:""}</span>`:""}`,se(tl[m.estado])])]))),d.push(ho("Producción por producto")),d.push(o.produccion.length?vo([["Producto","left"],["Cocinado","right"],["Guardado","right"]],o.produccion.map(m=>[`${se(m.productoNombre)}<br><span style="font-size:12px;color:${ve.suave}">${i(m.sector)}</span>`,Ce(m.cocinado),Ce(m.guardado)])):Ca("No se cargó producción en el período.")),d.push(ho("Envíos por sucursal"));const u=new Map;for(const m of o.envios){const f=u.get(m.sucursalId)??{nombre:m.sucursalNombre,total:0,detalle:[]};f.total+=m.cantidad,f.detalle.push(`${se(m.productoNombre)}: ${Ce(m.cantidad)}`),u.set(m.sucursalId,f)}d.push(u.size?vo([["Sucursal","left"],["Unidades","right"]],[...u.values()].map(m=>[`${se(m.nombre)}<br><span style="font-size:12px;color:${ve.suave}">${m.detalle.join(" · ")}</span>`,Ce(m.total)])):Ca("No hubo envíos en el período.")),o.lotesChipa.length&&(d.push(ho("Lotes de producción")),d.push(vo([["Lote","left"],["Horno","right"],["Congelador","right"],["Queda","right"]],o.lotesChipa.slice(0,15).map(f=>[se(f.codigo),Ce(f.horno),Ce(f.congelador),Ce(f.stock)]))),o.lotesChipa.length>15&&d.push(Ca(`Y ${o.lotesChipa.length-15} lotes más en el reporte completo.`)));const p=o.salidas.filter(m=>m.tipo==="merma"||m.tipo==="vencimiento");p.length&&(d.push(ho("Mermas y vencimientos")),d.push(vo([["Sector","left"],["Tipo","left"],["Cantidad","right"]],p.map(m=>[i(m.sector),se(nl(m)),m.materiaPrima?se(_t(m.cantidad,m.unidad)):Ce(m.cantidad)])))),d.push(ho("Limpiezas")),d.push(o.limpiezas.length?vo([["Área","left"],["Reportes","right"],["Sin controlar","right"],["Tareas sin hacer","right"]],o.limpiezas.map(m=>[`${se(m.areaNombre)}<br><span style="font-size:12px;color:${ve.suave}">${i(m.sector)}</span>`,Ce(m.cantidad),Ce(m.sinControlar),Ce(m.tareasNoHechas)])):Ca("No se reportaron limpiezas en el período."));const E=a?`<p style="margin:24px 0 8px;text-align:center"><a href="${se(a)}" style="display:inline-block;background:${ve.marca};color:#ffffff;text-decoration:none;font-weight:600;padding:12px 20px;border-radius:8px">Ver el reporte completo</a></p>
<p style="margin:0 0 8px;text-align:center;font-size:12px;color:${ve.suave}">Si el botón no abre, copiá esta dirección: ${se(a)}</p>`:Ca("Para que el correo traiga el enlace al reporte completo, cargá la dirección pública en Datos → Configuración.");return`<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${se(Wc(e.periodo,o))}</title></head>
<body style="margin:0;padding:0;background:${ve.fondo};font-family:Arial,Helvetica,sans-serif;color:${ve.texto}">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${ve.fondo}"><tr><td align="center" style="padding:12px 4px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:640px;background:#ffffff;border:1px solid ${ve.borde};border-radius:12px">
<tr><td style="background:${ve.marca};color:#ffffff;padding:16px 14px;border-radius:12px 12px 0 0">
<div style="font-size:20px;font-weight:700">Chipa Tía</div>
<div style="font-size:14px">${e.periodo==="hoy"?`Resumen parcial de hoy · ${se(xt("hoy",o.desde,o.hasta))} · lo cargado hasta las ${$c(o)}`:`Resumen ${Pc[e.periodo]} · ${se(xt(e.periodo,o.desde,o.hasta))}`}</div>
</td></tr>
<tr><td style="padding:16px 12px">
<p style="margin:0 0 12px;font-size:13px;color:${ve.suave}">Todos los sectores · fechas y horas de Paraguay</p>
${d.join(`
`)}
${E}
<p style="margin:20px 0 0;font-size:12px;color:${ve.suave}">Generado el ${se(ko(o.generadoEn))} (hora de Paraguay) por el sistema de producción de Chipa Tía.</p>
</td></tr></table>
</td></tr></table>
</body></html>`}async function mE(e,o,a,i){const{desde:t,hasta:n}=o==="hoy"?{desde:a,hasta:a}:il(o,a),[s,d,u,p]=await Promise.all([bn(e.DB),Hc(e.DB,{desde:t,hasta:n,sector:null,incluirCompras:o==="diario"}),O(e.DB,"SELECT id, nombre FROM sectores ORDER BY orden"),Wd(e.DB,null)]),E=cE(s.urlPublica,t,n);return{destino:s.correoReportes,asunto:Wc(o,d),html:pE({periodo:o,reporte:d,sectores:Object.fromEntries(u.map(m=>[m.id,m.nombre])),enlace:E,alertas:p}),enlace:E,reporte:d}}async function EE(e,o,a,i){const t=await mE(e,o,a),n={destino:t.destino,asunto:t.asunto,html:t.html},s=e.MODO_DEMO?"Es la demo: no se envían correos. Así se vería el resumen.":t.destino?e.RESEND_API_KEY?e.CORREO_REMITENTE?null:"Falta el remitente de los correos (CORREO_REMITENTE en wrangler.jsonc).":"Falta la clave de Resend (RESEND_API_KEY) en Cloudflare. Ver docs/despliegue.md.":"Falta el correo que recibe los resúmenes: cargalo en Datos → Configuración.";if(s)return{enviado:!1,...n,motivo:s};try{const d=await fetch("https://api.resend.com/emails",{method:"POST",headers:{Authorization:`Bearer ${e.RESEND_API_KEY}`,"Content-Type":"application/json"},body:JSON.stringify({from:e.CORREO_REMITENTE,to:t.destino.split(/\s*,\s*/).filter(Boolean),subject:t.asunto,html:t.html})});if(!d.ok){const u=await d.json().catch(()=>null);return{enviado:!1,...n,motivo:`Resend no aceptó el correo (${d.status}${u?.message?`: ${u.message}`:""}).`}}return{enviado:!0,...n}}catch{return{enviado:!1,...n,motivo:"No se pudo conectar con Resend. Probá de nuevo en un rato."}}}const _E=()=>({cocinado:0,guardado:0,enviado:0,vendido:0});async function NE(e,o){const[a,i]=await Promise.all([O(e,`SELECT p.dia, p.sector, SUM(i.cocinado) AS cocinado, SUM(i.guardado) AS guardado
         FROM produccion_items i
         JOIN producciones p ON p.id = i.produccion_id
         JOIN productos pr ON pr.id = i.producto_id
         JOIN sectores s ON s.id = p.sector
        WHERE p.dia >= ? AND p.dia <= ?
        GROUP BY p.dia, p.sector`,o.desde,o.hasta),O(e,`SELECT m.dia, m.sector,
              -SUM(CASE WHEN m.tipo = 'envio' AND m.sucursal_id IS NOT NULL THEN m.cantidad ELSE 0 END) AS enviado,
              -SUM(CASE WHEN m.tipo = 'salida_venta' AND m.cantidad < 0 THEN m.cantidad ELSE 0 END) AS vendido
         FROM movimientos m
         JOIN productos pr ON pr.id = m.producto_id
         JOIN sectores s ON s.id = m.sector
        WHERE m.tipo IN ('envio', 'salida_venta') AND m.dia >= ? AND m.dia <= ?
        GROUP BY m.dia, m.sector`,o.desde,o.hasta)]),t=new Map;for(let n=o.desde;n<=o.hasta;n=Oe(n,1))t.set(n,{dia:n,sectores:Object.fromEntries(bo.map(s=>[s,_E()]))});for(const n of a){const s=t.get(n.dia)?.sectores[n.sector];s&&Object.assign(s,{cocinado:n.cocinado,guardado:n.guardado})}for(const n of i){const s=t.get(n.dia)?.sectores[n.sector];s&&Object.assign(s,{enviado:n.enviado,vendido:n.vendido})}return{desde:o.desde,hasta:o.hasta,dias:[...t.values()]}}const et=new ye,TE=["hoy","diario","semanal","mensual"],fE=1100,vE=(e,o)=>(Date.parse(`${o}T00:00:00Z`)-Date.parse(`${e}T00:00:00Z`))/864e5;function Bc(e){const o=Be(),a=_e(e.desde,"Desde")??o,i=_e(e.hasta,"Hasta")??(e.desde?a:o);if(a>i)throw _("La fecha desde no puede ser posterior a la fecha hasta.");if(vE(a,i)>fE)throw _("Elegí un período de hasta tres años.");return{desde:a,hasta:i}}et.get("/reportes",q("reportes.ver"),async e=>{const o=e.req.query(),{desde:a,hasta:i}=Bc(o),t=e.get("usuario"),n=Ae(t,o.sector),s=ce(t,"reportes.correo")&&a===i&&i<Be();return e.json(await Hc(e.env.DB,{desde:a,hasta:i,sector:n,incluirCompras:s}))});et.get("/reportes/serie",q("reportes.ver"),async e=>e.json(await NE(e.env.DB,Bc(e.req.query()))));et.post("/reportes/enviar",q("reportes.correo","Solo el administrador puede hacer esto."),async e=>{const o=await P(e),a=o.periodo===void 0?"diario":ua(o.periodo,TE,"El período del resumen");return e.json(await EE(e.env,a,Be()))});const Ga=q("usuarios.gestionar","Solo el administrador puede hacer esto."),ga=new ye,hE=/^[\p{Ll}\p{N}._-]{2,40}$/u;function gE(e){const o=H(e,"el usuario",{max:40}).toLowerCase();if(/\s/.test(o))throw _("El usuario no puede tener espacios.");if(!hE.test(o))throw _("El usuario tiene que tener entre 2 y 40 letras o números (se permiten punto y guion).");return o}function Xc(e,o){if(typeof e!="string"||!At.includes(e)||e==="dev"&&o.rol!=="dev")throw _("Elegí el rol.");return e}async function xc(e,o,a,i){if(o==="productor"){const t=a.sectores??(i?.rol==="productor"?i.sectores:void 0);if(!Array.isArray(t)||t.some(s=>!bo.includes(s)))throw _("Elegí los sectores en los que trabaja.");const n=bo.filter(s=>t.includes(s));if(!n.length)throw _("Elegí al menos un sector.");return{sectores:n,puntos:[]}}if(o==="vendedor"){const t=a.puntos??(i?.rol==="vendedor"?i.puntos:void 0),n=await sp(e,t);if(n.length!==1)throw _("Elegí la caja de este vendedor: cada vendedor tiene una sola.");return{sectores:[],puntos:n}}return{sectores:[],puntos:[]}}function Vc(e,o,a){return[S(e,"DELETE FROM usuarios_alcance WHERE usuario_id = ?",o),...[...a.sectores,...a.puntos].map(i=>S(e,"INSERT INTO usuarios_alcance (usuario_id, alcance) VALUES (?, ?)",o,i))]}const xr=(e,o)=>e.length===o.length&&e.every((a,i)=>a===o[i]),bE=/^\s|\s$/,In=Si;function zc(e){if(typeof e!="string"||!e)throw _("Escribí la contraseña.");if(bE.test(e))throw _("La contraseña no puede empezar ni terminar con espacios.");if(e.length<mi)throw _(`La contraseña tiene que tener al menos ${mi} caracteres.`);if(e.length>200)throw _("La contraseña es demasiado larga.");return e}async function Ha(e,o,a){const i=await j(e,`SELECT ${Ri} FROM usuarios WHERE id = ? AND borrado_en IS NULL`,o);if(!i||a&&i.rol==="dev"&&a.rol!=="dev")throw G("No se encontró ese usuario.");return Oi(i)}const LE=e=>e instanceof Error&&/UNIQUE/i.test(e.message),Vr=e=>M("usuario_repetido",`Ya existe el usuario «${e}». Elegí otro.`);ga.get("/usuarios",Ga,async e=>{const o=e.get("usuario"),i=(await O(e.env.DB,`SELECT ${Ri} FROM usuarios WHERE borrado_en IS NULL`)).map(Oi).filter(t=>t.rol!=="dev"||o.rol==="dev").sort((t,n)=>Number(n.activo)-Number(t.activo)||At.indexOf(t.rol)-At.indexOf(n.rol)||t.nombre.localeCompare(n.nombre,"es"));return e.json(i)});ga.post("/usuarios",Ga,async e=>{const o=await P(e),a=e.get("usuario"),i=H(o.nombre,"el nombre",{max:80}),t=gE(o.usuario),n=Xc(o.rol,a),s=await xc(e.env.DB,n,o),d=await Ii(zc(o.clave));if(await j(e.env.DB,"SELECT id FROM usuarios WHERE usuario = ?",t))throw Vr(t);const u=z(),p={id:u,nombre:i,usuario:t,rol:n,...s,activo:!0,debeCambiarClave:In(n),tema:"claro",creadoEn:Y().fecha};try{await e.env.DB.batch([S(e.env.DB,"INSERT INTO usuarios (id, nombre, usuario, clave_hash, rol, activo, debe_cambiar_clave, creado_en) VALUES (?, ?, ?, ?, ?, 1, ?, ?)",u,i,t,d,n,Number(p.debeCambiarClave),p.creadoEn),...Vc(e.env.DB,u,s),ae(e.env.DB,{tabla:"usuarios",registroId:u,accion:"crear",usuarioId:a.id,despues:p})])}catch(E){throw LE(E)?Vr(t):E}return e.json(await Ha(e.env.DB,u))});ga.patch("/usuarios/:id",Ga,async e=>{const o=await P(e),a=e.get("usuario"),i=e.env.DB,t=await Ha(i,e.req.param("id"),a),n={...t};if(o.nombre!==void 0&&(n.nombre=H(o.nombre,"el nombre",{max:80})),o.rol!==void 0&&(n.rol=Xc(o.rol,a)),o.activo!==void 0&&(n.activo=qe(o.activo,"activo")),o.nombre===void 0&&o.rol===void 0&&o.activo===void 0&&o.sectores===void 0&&o.puntos===void 0)throw _("No hay nada para cambiar.");if(Object.assign(n,await xc(e.env.DB,n.rol,o,t)),t.id===a.id){if(!n.activo)throw oe("No podés desactivar tu propio usuario.");if(n.rol!==t.rol)throw oe(`No podés quitarte el rol de ${t.rol==="dev"?"Dev":"administrador"}.`)}const s=!xr(t.sectores,n.sectores)||!xr(t.puntos,n.puntos),d=[S(i,"UPDATE usuarios SET nombre = ?, rol = ?, activo = ? WHERE id = ?",n.nombre,n.rol,n.activo,t.id),...s?Vc(i,t.id,n):[]];t.debeCambiarClave&&!In(n.rol)&&(n.debeCambiarClave=!1,d.push(S(i,"UPDATE usuarios SET debe_cambiar_clave = 0 WHERE id = ?",t.id))),(!n.activo||n.rol!==t.rol||s)&&d.push(S(i,"DELETE FROM sesiones WHERE usuario_id = ?",t.id));const u=t.activo&&!n.activo?"desactivar":!t.activo&&n.activo?"activar":"editar";return d.push(ae(i,{tabla:"usuarios",registroId:t.id,accion:u,usuarioId:a.id,antes:t,despues:n})),await i.batch(d),e.json(await Ha(i,t.id))});ga.post("/usuarios/:id/clave",Ga,async e=>{const o=await P(e),a=e.get("usuario"),i=e.env.DB,t=await Ha(i,e.req.param("id"),a);if(t.id===a.id)throw _("Para cambiar tu propia contraseña usá «Configuración → Cambiar mi contraseña».");const n=await Ii(zc(o.clave)),s=In(t.rol);return await i.batch([S(i,"UPDATE usuarios SET clave_hash = ?, debe_cambiar_clave = ? WHERE id = ?",n,Number(s),t.id),S(i,"DELETE FROM sesiones WHERE usuario_id = ?",t.id),ae(i,{tabla:"usuarios",registroId:t.id,accion:"restablecer_clave",usuarioId:a.id,antes:{debeCambiarClave:t.debeCambiarClave},despues:{debeCambiarClave:s}})]),e.json({ok:!0})});ga.post("/usuarios/borrar",Ga,async e=>{const o=await P(e),a=e.get("usuario"),i=e.env.DB;if(!Array.isArray(o.ids)||o.ids.length===0)throw _("Elegí al menos un usuario.");if(o.ids.length>100)throw _("Demasiados usuarios de una vez.");const t=[...new Set(o.ids.map(u=>H(u,"el usuario",{max:60})))];if(typeof o.clave!="string"||!o.clave)throw _("Escribí tu contraseña para confirmar.");const n=await j(i,"SELECT clave_hash FROM usuarios WHERE id = ?",a.id);if(!n||!await Yt(o.clave,n.clave_hash))throw _("La contraseña no es correcta.");const s=await Promise.all(t.map(u=>Ha(i,u,a)));if(s.some(u=>u.rol==="admin"||u.rol==="dev"))throw oe("No se puede borrar un administrador.");const d=Y().fecha;return await i.batch(s.flatMap(u=>[S(i,"UPDATE usuarios SET activo = 0, borrado_en = ?, usuario = usuario || '~' || id WHERE id = ?",d,u.id),S(i,"DELETE FROM sesiones WHERE usuario_id = ?",u.id),ae(i,{tabla:"usuarios",registroId:u.id,accion:"borrar",usuarioId:a.id,antes:u})])),e.json({borrados:s.length})});function kc(){const e=new ye().basePath("/api");return e.onError((o,a)=>o instanceof io?a.json({error:{codigo:o.codigo,mensaje:o.message}},o.estado):Li(o)?a.json({error:{codigo:"stock_insuficiente",mensaje:"No hay stock suficiente para esa salida."}},409):(console.error(o),a.json({error:{codigo:"error_interno",mensaje:"Ocurrió un error inesperado. Probá de nuevo."}},500))),e.notFound(o=>o.json({error:{codigo:"no_encontrado",mensaje:"Ruta desconocida."}},404)),e.get("/salud",o=>o.json({ok:!0})),e.route("/auth",_o),e.use("*",$a,np),e.route("/",ga),e.route("/",Ee),e.route("/",Zi),e.route("/",to),e.route("/",Po),e.route("/",Vi),e.route("/",Bi),e.route("/",Ye),e.route("/",wi),e.route("/",me),e.route("/",eo),e.route("/",Eo),e.route("/",Zo),e.route("/",et),e.route("/",Ho),e.route("/",$d),e}const RE=`-- Esquema inicial de la base (Cloudflare D1 / SQLite).
-- Fechas: \`fecha\` es ISO 8601 en UTC; \`dia\` es la fecha calendario en hora de Paraguay (AAAA-MM-DD),
-- calculada al guardar, para filtrar y agrupar reportes sin convertir zonas horarias en SQL.

CREATE TABLE sectores (
  id TEXT PRIMARY KEY,
  nombre TEXT NOT NULL,
  con_lotes INTEGER NOT NULL DEFAULT 0,
  orden INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE usuarios (
  id TEXT PRIMARY KEY,
  nombre TEXT NOT NULL,
  usuario TEXT NOT NULL UNIQUE,
  clave_hash TEXT NOT NULL,
  rol TEXT NOT NULL CHECK (rol IN ('chiperia', 'chipitas', 'panaderia', 'cocina', 'admin')),
  activo INTEGER NOT NULL DEFAULT 1,
  debe_cambiar_clave INTEGER NOT NULL DEFAULT 0,
  creado_en TEXT NOT NULL
);

CREATE TABLE sesiones (
  token_hash TEXT PRIMARY KEY,
  usuario_id TEXT NOT NULL REFERENCES usuarios(id),
  creada_en TEXT NOT NULL,
  vence_en TEXT NOT NULL
);
CREATE INDEX sesiones_usuario ON sesiones(usuario_id);

CREATE TABLE productos (
  id TEXT PRIMARY KEY,
  sector TEXT NOT NULL REFERENCES sectores(id),
  nombre TEXT NOT NULL,
  unidad TEXT NOT NULL DEFAULT 'unidades',
  activo INTEGER NOT NULL DEFAULT 1,
  orden INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX productos_sector ON productos(sector);

CREATE TABLE maquinas (
  id TEXT PRIMARY KEY,
  sector TEXT NOT NULL REFERENCES sectores(id),
  numero INTEGER NOT NULL,
  nombre TEXT NOT NULL,
  tipo TEXT NOT NULL CHECK (tipo IN ('heladera', 'congelador', 'exhibidora_fria', 'exhibidora_caliente', 'otra')),
  temp_min REAL,
  temp_max REAL,
  activo INTEGER NOT NULL DEFAULT 1
);
CREATE INDEX maquinas_sector ON maquinas(sector);

CREATE TABLE areas_limpieza (
  id TEXT PRIMARY KEY,
  nombre TEXT NOT NULL,
  codigo TEXT NOT NULL DEFAULT '',
  activo INTEGER NOT NULL DEFAULT 1,
  orden INTEGER NOT NULL DEFAULT 0
);

-- Qué sectores cargan cada área (las áreas comunes pueden tener más de uno).
CREATE TABLE areas_sectores (
  area_id TEXT NOT NULL REFERENCES areas_limpieza(id),
  sector TEXT NOT NULL REFERENCES sectores(id),
  PRIMARY KEY (area_id, sector)
);

CREATE TABLE tareas_limpieza (
  id TEXT PRIMARY KEY,
  area_id TEXT NOT NULL REFERENCES areas_limpieza(id),
  nombre TEXT NOT NULL,
  pide_numero INTEGER NOT NULL DEFAULT 0,
  activo INTEGER NOT NULL DEFAULT 1,
  orden INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX tareas_area ON tareas_limpieza(area_id);

CREATE TABLE sucursales (
  id TEXT PRIMARY KEY,
  nombre TEXT NOT NULL,
  activo INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE lotes_mp (
  id TEXT PRIMARY KEY,
  insumo TEXT NOT NULL,
  proveedor TEXT NOT NULL,
  numero_lote TEXT NOT NULL DEFAULT '',
  fecha_ingreso TEXT NOT NULL,
  cantidad REAL NOT NULL,
  unidad TEXT NOT NULL DEFAULT 'kg',
  vencimiento TEXT NOT NULL,
  bloqueado INTEGER NOT NULL DEFAULT 0,
  usuario_id TEXT NOT NULL REFERENCES usuarios(id),
  creado_en TEXT NOT NULL
);

CREATE TABLE producciones (
  id TEXT PRIMARY KEY,
  sector TEXT NOT NULL REFERENCES sectores(id),
  usuario_id TEXT NOT NULL REFERENCES usuarios(id),
  fecha TEXT NOT NULL,
  dia TEXT NOT NULL,
  turno TEXT NOT NULL CHECK (turno IN ('dia', 'noche')),
  corregido_por TEXT REFERENCES usuarios(id),
  corregido_en TEXT
);
CREATE INDEX producciones_sector_dia ON producciones(sector, dia);

CREATE TABLE produccion_items (
  produccion_id TEXT NOT NULL REFERENCES producciones(id),
  producto_id TEXT NOT NULL REFERENCES productos(id),
  cocinado INTEGER NOT NULL DEFAULT 0 CHECK (cocinado >= 0),
  guardado INTEGER NOT NULL DEFAULT 0 CHECK (guardado >= 0),
  PRIMARY KEY (produccion_id, producto_id)
);

-- Lote propio de cada producción de Chipería (E03).
CREATE TABLE lotes_chipa (
  id TEXT PRIMARY KEY,
  codigo TEXT NOT NULL UNIQUE,
  produccion_id TEXT REFERENCES producciones(id),
  amasada INTEGER NOT NULL,
  dia TEXT NOT NULL
);

CREATE TABLE lote_chipa_mp (
  lote_chipa_id TEXT NOT NULL REFERENCES lotes_chipa(id),
  lote_mp_id TEXT NOT NULL REFERENCES lotes_mp(id),
  PRIMARY KEY (lote_chipa_id, lote_mp_id)
);
CREATE INDEX lote_chipa_mp_mp ON lote_chipa_mp(lote_mp_id);

-- Libro de movimientos del stock en frío: el stock es la suma de \`cantidad\`.
CREATE TABLE movimientos (
  id TEXT PRIMARY KEY,
  sector TEXT NOT NULL REFERENCES sectores(id),
  producto_id TEXT NOT NULL REFERENCES productos(id),
  lote TEXT,
  tipo TEXT NOT NULL CHECK (tipo IN ('produccion', 'stock_inicial', 'salida_venta', 'envio', 'merma', 'vencimiento', 'ajuste')),
  cantidad INTEGER NOT NULL CHECK (cantidad <> 0),
  motivo TEXT,
  sucursal_id TEXT REFERENCES sucursales(id),
  envio_id TEXT,
  produccion_id TEXT REFERENCES producciones(id),
  usuario_id TEXT NOT NULL REFERENCES usuarios(id),
  fecha TEXT NOT NULL,
  dia TEXT NOT NULL
);
CREATE INDEX movimientos_stock ON movimientos(sector, producto_id, lote);
CREATE INDEX movimientos_dia ON movimientos(dia);
CREATE INDEX movimientos_sucursal ON movimientos(sucursal_id);

-- D04: ninguna salida puede dejar el stock negativo, ni del producto ni del lote.
-- Corre dentro de la misma transacción que el insert, así que un envío con varias líneas
-- se rechaza completo si una sola no alcanza.
CREATE TRIGGER movimientos_sin_stock_negativo
BEFORE INSERT ON movimientos
WHEN NEW.cantidad < 0 AND (
  (SELECT COALESCE(SUM(cantidad), 0) FROM movimientos
     WHERE sector = NEW.sector AND producto_id = NEW.producto_id) + NEW.cantidad < 0
  OR (NEW.lote IS NOT NULL AND
     (SELECT COALESCE(SUM(cantidad), 0) FROM movimientos
        WHERE sector = NEW.sector AND producto_id = NEW.producto_id AND lote = NEW.lote) + NEW.cantidad < 0)
)
BEGIN
  SELECT RAISE(ABORT, 'STOCK_INSUFICIENTE');
END;

CREATE TABLE lecturas (
  id TEXT PRIMARY KEY,
  maquina_id TEXT NOT NULL REFERENCES maquinas(id),
  usuario_id TEXT NOT NULL REFERENCES usuarios(id),
  fecha TEXT NOT NULL,
  dia TEXT NOT NULL,
  momento TEXT NOT NULL CHECK (momento IN ('inicio', 'fin', 'inicial', 'intermedia', 'otro')),
  estado TEXT NOT NULL CHECK (estado IN ('funciona', 'con_fallas', 'fuera_de_servicio')),
  temperatura REAL,
  fuera_de_rango INTEGER NOT NULL DEFAULT 0,
  observacion TEXT NOT NULL DEFAULT '',
  mantenimiento TEXT,
  mantenimiento_por TEXT,
  foto_clave TEXT
);
CREATE INDEX lecturas_maquina ON lecturas(maquina_id, fecha);
CREATE INDEX lecturas_dia ON lecturas(dia);

CREATE TABLE limpiezas (
  id TEXT PRIMARY KEY,
  area_id TEXT NOT NULL REFERENCES areas_limpieza(id),
  sector TEXT NOT NULL REFERENCES sectores(id),
  usuario_id TEXT NOT NULL REFERENCES usuarios(id),
  fecha TEXT NOT NULL,
  dia TEXT NOT NULL,
  comentario TEXT NOT NULL DEFAULT '',
  controlado_por TEXT REFERENCES usuarios(id),
  controlado_en TEXT
);
CREATE INDEX limpiezas_sector_dia ON limpiezas(sector, dia);

CREATE TABLE limpieza_marcas (
  limpieza_id TEXT NOT NULL REFERENCES limpiezas(id),
  tarea_id TEXT NOT NULL REFERENCES tareas_limpieza(id),
  marca TEXT NOT NULL CHECK (marca IN ('X', 'XX', '-')),
  numero TEXT,
  PRIMARY KEY (limpieza_id, tarea_id)
);

CREATE TABLE auditoria (
  id TEXT PRIMARY KEY,
  tabla TEXT NOT NULL,
  registro_id TEXT NOT NULL,
  accion TEXT NOT NULL,
  usuario_id TEXT NOT NULL REFERENCES usuarios(id),
  fecha TEXT NOT NULL,
  antes TEXT,
  despues TEXT
);
CREATE INDEX auditoria_registro ON auditoria(tabla, registro_id);

-- Fotos y copias cuando no hay R2 (modo demo y pruebas). En Cloudflare se usa R2.
CREATE TABLE archivos (
  clave TEXT PRIMARY KEY,
  tipo TEXT NOT NULL,
  datos TEXT NOT NULL,
  bytes INTEGER NOT NULL,
  creado_en TEXT NOT NULL
);

CREATE TABLE copias (
  clave TEXT PRIMARY KEY,
  fecha TEXT NOT NULL,
  dia TEXT NOT NULL,
  bytes INTEGER NOT NULL,
  origen TEXT NOT NULL CHECK (origen IN ('automatica', 'manual'))
);

CREATE TABLE configuracion (
  clave TEXT PRIMARY KEY,
  valor TEXT NOT NULL
);
`,SE=`-- Catálogo inicial (generado con \`npm run catalogo\` desde src/server/semilla.ts; no editar a mano).
-- Productos, máquinas y áreas de limpieza salen de las planillas en papel. El administrador los edita desde el sistema.
INSERT INTO sectores (id, nombre, con_lotes, orden) VALUES ('chiperia', 'Chipería', 1, 0);
INSERT INTO sectores (id, nombre, con_lotes, orden) VALUES ('chipitas', 'Chipitas', 0, 1);
INSERT INTO sectores (id, nombre, con_lotes, orden) VALUES ('panaderia', 'Panadería', 0, 2);
INSERT INTO sectores (id, nombre, con_lotes, orden) VALUES ('cocina', 'Cocina y buffet', 0, 3);
INSERT INTO productos (id, sector, nombre, unidad, activo, orden) VALUES ('prod-chiperia-01', 'chiperia', 'Chipa tradicional', 'unidades', 1, 0);
INSERT INTO productos (id, sector, nombre, unidad, activo, orden) VALUES ('prod-chiperia-02', 'chiperia', 'Chipa so''o', 'unidades', 1, 1);
INSERT INTO productos (id, sector, nombre, unidad, activo, orden) VALUES ('prod-chiperia-03', 'chiperia', 'Chipa quesú', 'unidades', 1, 2);
INSERT INTO productos (id, sector, nombre, unidad, activo, orden) VALUES ('prod-chiperia-04', 'chiperia', 'Chipa cheddar', 'unidades', 1, 3);
INSERT INTO productos (id, sector, nombre, unidad, activo, orden) VALUES ('prod-chiperia-05', 'chiperia', 'Chipa pollo', 'unidades', 1, 4);
INSERT INTO productos (id, sector, nombre, unidad, activo, orden) VALUES ('prod-chiperia-06', 'chiperia', 'Chipa JyQ', 'unidades', 1, 5);
INSERT INTO productos (id, sector, nombre, unidad, activo, orden) VALUES ('prod-chiperia-07', 'chiperia', 'Chipa dulce', 'unidades', 1, 6);
INSERT INTO productos (id, sector, nombre, unidad, activo, orden) VALUES ('prod-chiperia-08', 'chiperia', 'Chipa pepperoni', 'unidades', 1, 7);
INSERT INTO productos (id, sector, nombre, unidad, activo, orden) VALUES ('prod-chiperia-09', 'chiperia', 'Argolla chica', 'unidades', 1, 8);
INSERT INTO productos (id, sector, nombre, unidad, activo, orden) VALUES ('prod-chiperia-10', 'chiperia', 'Argolla grande', 'unidades', 1, 9);
INSERT INTO productos (id, sector, nombre, unidad, activo, orden) VALUES ('prod-chiperia-11', 'chiperia', 'Chipa mestizo', 'unidades', 1, 10);
INSERT INTO productos (id, sector, nombre, unidad, activo, orden) VALUES ('prod-cocina-01', 'cocina', 'Asadito (brochet de pollo)', 'unidades', 1, 0);
INSERT INTO productos (id, sector, nombre, unidad, activo, orden) VALUES ('prod-cocina-02', 'cocina', 'Cocido con leche', 'unidades', 1, 1);
INSERT INTO productos (id, sector, nombre, unidad, activo, orden) VALUES ('prod-cocina-03', 'cocina', 'Cocido negro', 'unidades', 1, 2);
INSERT INTO productos (id, sector, nombre, unidad, activo, orden) VALUES ('prod-cocina-04', 'cocina', 'Croquete de carne', 'unidades', 1, 3);
INSERT INTO productos (id, sector, nombre, unidad, activo, orden) VALUES ('prod-cocina-05', 'cocina', 'Croquete de huevo', 'unidades', 1, 4);
INSERT INTO productos (id, sector, nombre, unidad, activo, orden) VALUES ('prod-cocina-06', 'cocina', 'Croquete de salchicha', 'unidades', 1, 5);
INSERT INTO productos (id, sector, nombre, unidad, activo, orden) VALUES ('prod-cocina-07', 'cocina', 'Empanada al horno (carne)', 'unidades', 1, 6);
INSERT INTO productos (id, sector, nombre, unidad, activo, orden) VALUES ('prod-cocina-08', 'cocina', 'Empanada al horno (pollo)', 'unidades', 1, 7);
INSERT INTO productos (id, sector, nombre, unidad, activo, orden) VALUES ('prod-cocina-09', 'cocina', 'Empanada al horno (JyQ)', 'unidades', 1, 8);
INSERT INTO productos (id, sector, nombre, unidad, activo, orden) VALUES ('prod-cocina-10', 'cocina', 'Empanada frita (carne)', 'unidades', 1, 9);
INSERT INTO productos (id, sector, nombre, unidad, activo, orden) VALUES ('prod-cocina-11', 'cocina', 'Empanada frita (pollo)', 'unidades', 1, 10);
INSERT INTO productos (id, sector, nombre, unidad, activo, orden) VALUES ('prod-cocina-12', 'cocina', 'Empanada frita (JyQ)', 'unidades', 1, 11);
INSERT INTO productos (id, sector, nombre, unidad, activo, orden) VALUES ('prod-cocina-13', 'cocina', 'Empanada frita (choclo)', 'unidades', 1, 12);
INSERT INTO productos (id, sector, nombre, unidad, activo, orden) VALUES ('prod-cocina-14', 'cocina', 'Marinera de carne', 'unidades', 1, 13);
INSERT INTO productos (id, sector, nombre, unidad, activo, orden) VALUES ('prod-cocina-15', 'cocina', 'Marinera de pollo', 'unidades', 1, 14);
INSERT INTO productos (id, sector, nombre, unidad, activo, orden) VALUES ('prod-cocina-16', 'cocina', 'Mbeju', 'unidades', 1, 15);
INSERT INTO productos (id, sector, nombre, unidad, activo, orden) VALUES ('prod-cocina-17', 'cocina', 'Pollo muslo (frito)', 'unidades', 1, 16);
INSERT INTO productos (id, sector, nombre, unidad, activo, orden) VALUES ('prod-cocina-18', 'cocina', 'Sándwich de verdura', 'unidades', 1, 17);
INSERT INTO productos (id, sector, nombre, unidad, activo, orden) VALUES ('prod-cocina-19', 'cocina', 'Sándwich de JyQ', 'unidades', 1, 18);
INSERT INTO productos (id, sector, nombre, unidad, activo, orden) VALUES ('prod-cocina-20', 'cocina', 'Sándwich de milanesa', 'unidades', 1, 19);
INSERT INTO productos (id, sector, nombre, unidad, activo, orden) VALUES ('prod-cocina-21', 'cocina', 'Sándwich de pollo', 'unidades', 1, 20);
INSERT INTO productos (id, sector, nombre, unidad, activo, orden) VALUES ('prod-cocina-22', 'cocina', 'Sopa', 'unidades', 1, 21);
INSERT INTO productos (id, sector, nombre, unidad, activo, orden) VALUES ('prod-cocina-23', 'cocina', 'Fugaza', 'unidades', 1, 22);
INSERT INTO productos (id, sector, nombre, unidad, activo, orden) VALUES ('prod-cocina-24', 'cocina', 'Hamburguesa', 'unidades', 1, 23);
INSERT INTO productos (id, sector, nombre, unidad, activo, orden) VALUES ('prod-cocina-25', 'cocina', 'Menú buffet: plato del día', 'unidades', 1, 24);
INSERT INTO productos (id, sector, nombre, unidad, activo, orden) VALUES ('prod-cocina-26', 'cocina', 'Menú buffet: guarnición', 'unidades', 1, 25);
INSERT INTO productos (id, sector, nombre, unidad, activo, orden) VALUES ('prod-chipitas-01', 'chipitas', 'Chipitas 100 g', 'unidades', 1, 0);
INSERT INTO productos (id, sector, nombre, unidad, activo, orden) VALUES ('prod-chipitas-02', 'chipitas', 'Chipitas 250 g', 'unidades', 1, 1);
INSERT INTO productos (id, sector, nombre, unidad, activo, orden) VALUES ('prod-chipitas-03', 'chipitas', 'Chipitas 500 g', 'unidades', 1, 2);
INSERT INTO productos (id, sector, nombre, unidad, activo, orden) VALUES ('prod-panaderia-01', 'panaderia', 'Pan felipe', 'unidades', 1, 0);
INSERT INTO productos (id, sector, nombre, unidad, activo, orden) VALUES ('prod-panaderia-02', 'panaderia', 'Pan de leche', 'unidades', 1, 1);
INSERT INTO productos (id, sector, nombre, unidad, activo, orden) VALUES ('prod-panaderia-03', 'panaderia', 'Galleta', 'unidades', 1, 2);
INSERT INTO maquinas (id, sector, numero, nombre, tipo, temp_min, temp_max, activo) VALUES ('maq-cocina-1', 'cocina', 1, 'Heladera inox', 'heladera', 1, 5, 1);
INSERT INTO maquinas (id, sector, numero, nombre, tipo, temp_min, temp_max, activo) VALUES ('maq-cocina-2', 'cocina', 2, 'Freezer 1', 'congelador', NULL, -18, 1);
INSERT INTO maquinas (id, sector, numero, nombre, tipo, temp_min, temp_max, activo) VALUES ('maq-cocina-3', 'cocina', 3, 'Freezer 2', 'congelador', NULL, -18, 1);
INSERT INTO maquinas (id, sector, numero, nombre, tipo, temp_min, temp_max, activo) VALUES ('maq-cocina-4', 'cocina', 4, 'Abatidor', 'congelador', NULL, -18, 1);
INSERT INTO maquinas (id, sector, numero, nombre, tipo, temp_min, temp_max, activo) VALUES ('maq-cocina-5', 'cocina', 5, 'Horno', 'otra', NULL, NULL, 1);
INSERT INTO maquinas (id, sector, numero, nombre, tipo, temp_min, temp_max, activo) VALUES ('maq-cocina-6', 'cocina', 6, 'Buffet: exhibidora fría', 'exhibidora_fria', 1, 10, 1);
INSERT INTO maquinas (id, sector, numero, nombre, tipo, temp_min, temp_max, activo) VALUES ('maq-cocina-7', 'cocina', 7, 'Buffet: bufetera caliente', 'exhibidora_caliente', 63, NULL, 1);
INSERT INTO maquinas (id, sector, numero, nombre, tipo, temp_min, temp_max, activo) VALUES ('maq-chiperia-1', 'chiperia', 1, 'Freezer horizontal', 'congelador', NULL, -18, 1);
INSERT INTO maquinas (id, sector, numero, nombre, tipo, temp_min, temp_max, activo) VALUES ('maq-chiperia-2', 'chiperia', 2, 'Abatidor', 'congelador', NULL, -18, 1);
INSERT INTO maquinas (id, sector, numero, nombre, tipo, temp_min, temp_max, activo) VALUES ('maq-chiperia-3', 'chiperia', 3, 'Hornos', 'otra', NULL, NULL, 1);
INSERT INTO maquinas (id, sector, numero, nombre, tipo, temp_min, temp_max, activo) VALUES ('maq-chiperia-4', 'chiperia', 4, 'Amasadora', 'otra', NULL, NULL, 1);
INSERT INTO maquinas (id, sector, numero, nombre, tipo, temp_min, temp_max, activo) VALUES ('maq-chipitas-1', 'chipitas', 1, 'Máquina de chipitas', 'otra', NULL, NULL, 1);
INSERT INTO maquinas (id, sector, numero, nombre, tipo, temp_min, temp_max, activo) VALUES ('maq-chipitas-2', 'chipitas', 2, 'Horno', 'otra', NULL, NULL, 1);
INSERT INTO maquinas (id, sector, numero, nombre, tipo, temp_min, temp_max, activo) VALUES ('maq-panaderia-1', 'panaderia', 1, 'Horno', 'otra', NULL, NULL, 1);
INSERT INTO maquinas (id, sector, numero, nombre, tipo, temp_min, temp_max, activo) VALUES ('maq-panaderia-2', 'panaderia', 2, 'Fermentadora', 'otra', NULL, NULL, 1);
INSERT INTO areas_limpieza (id, nombre, codigo, activo, orden) VALUES ('chiperia', 'Chipería', 'RE-09.04', 1, 0);
INSERT INTO areas_sectores (area_id, sector) VALUES ('chiperia', 'chiperia');
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-chiperia-01', 'chiperia', 'Pared', 0, 1, 0);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-chiperia-02', 'chiperia', 'Techo', 0, 1, 1);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-chiperia-03', 'chiperia', 'Ventanas', 0, 1, 2);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-chiperia-04', 'chiperia', 'Extractor', 0, 1, 3);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-chiperia-05', 'chiperia', 'Puerta', 0, 1, 4);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-chiperia-06', 'chiperia', 'Batidora', 0, 1, 5);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-chiperia-07', 'chiperia', 'Hornos', 0, 1, 6);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-chiperia-08', 'chiperia', 'Carro de enfriamiento', 0, 1, 7);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-chiperia-09', 'chiperia', 'Abatidor', 0, 1, 8);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-chiperia-10', 'chiperia', 'Freezer horizontal', 0, 1, 9);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-chiperia-11', 'chiperia', 'Amasadora', 0, 1, 10);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-chiperia-12', 'chiperia', 'Utensilios de trabajo', 0, 1, 11);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-chiperia-13', 'chiperia', 'Pileta de lavado', 0, 1, 12);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-chiperia-14', 'chiperia', 'Mesada de trabajo', 0, 1, 13);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-chiperia-15', 'chiperia', 'Piso', 0, 1, 14);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-chiperia-16', 'chiperia', 'Basureros', 0, 1, 15);
INSERT INTO areas_limpieza (id, nombre, codigo, activo, orden) VALUES ('chipitas', 'Chipitas: producción', 'RE-09.05', 1, 1);
INSERT INTO areas_sectores (area_id, sector) VALUES ('chipitas', 'chipitas');
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-chipitas-01', 'chipitas', 'Techo', 0, 1, 0);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-chipitas-02', 'chipitas', 'Pared', 0, 1, 1);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-chipitas-03', 'chipitas', 'Puerta', 0, 1, 2);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-chipitas-04', 'chipitas', 'Horno', 0, 1, 3);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-chipitas-05', 'chipitas', 'Amasadora', 0, 1, 4);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-chipitas-06', 'chipitas', 'Refinadora', 0, 1, 5);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-chipitas-07', 'chipitas', 'Máquina de chipitas', 0, 1, 6);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-chipitas-08', 'chipitas', 'Utensilios de trabajo', 0, 1, 7);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-chipitas-09', 'chipitas', 'Bandejas', 0, 1, 8);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-chipitas-10', 'chipitas', 'Carro de enfriamiento', 0, 1, 9);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-chipitas-11', 'chipitas', 'Mesada de trabajo', 0, 1, 10);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-chipitas-12', 'chipitas', 'Piso', 0, 1, 11);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-chipitas-13', 'chipitas', 'Basureros', 0, 1, 12);
INSERT INTO areas_limpieza (id, nombre, codigo, activo, orden) VALUES ('chipitas-depositos', 'Chipitas: depósitos', 'RE-09.05', 1, 2);
INSERT INTO areas_sectores (area_id, sector) VALUES ('chipitas-depositos', 'chipitas');
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-chipitas-depositos-01', 'chipitas-depositos', 'Depósito MP: techo', 0, 1, 0);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-chipitas-depositos-02', 'chipitas-depositos', 'Depósito MP: pared', 0, 1, 1);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-chipitas-depositos-03', 'chipitas-depositos', 'Depósito MP: piso', 0, 1, 2);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-chipitas-depositos-04', 'chipitas-depositos', 'Depósito MP: pallets', 0, 1, 3);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-chipitas-depositos-05', 'chipitas-depositos', 'Producto terminado: techo', 0, 1, 4);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-chipitas-depositos-06', 'chipitas-depositos', 'Producto terminado: pared', 0, 1, 5);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-chipitas-depositos-07', 'chipitas-depositos', 'Producto terminado: piso', 0, 1, 6);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-chipitas-depositos-08', 'chipitas-depositos', 'Producto terminado: pallets', 0, 1, 7);
INSERT INTO areas_limpieza (id, nombre, codigo, activo, orden) VALUES ('panaderia', 'Panadería', 'RE-09.06', 1, 3);
INSERT INTO areas_sectores (area_id, sector) VALUES ('panaderia', 'panaderia');
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-panaderia-01', 'panaderia', 'Techo', 0, 1, 0);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-panaderia-02', 'panaderia', 'Pared', 0, 1, 1);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-panaderia-03', 'panaderia', 'Piso', 0, 1, 2);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-panaderia-04', 'panaderia', 'Puerta', 0, 1, 3);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-panaderia-05', 'panaderia', 'Mesada de trabajo', 0, 1, 4);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-panaderia-06', 'panaderia', 'Utensilios de trabajo', 0, 1, 5);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-panaderia-07', 'panaderia', 'Horno', 0, 1, 6);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-panaderia-08', 'panaderia', 'Amasadora', 0, 1, 7);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-panaderia-09', 'panaderia', 'Refinadora', 0, 1, 8);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-panaderia-10', 'panaderia', 'Fermentadora', 0, 1, 9);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-panaderia-11', 'panaderia', 'Estantes', 0, 1, 10);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-panaderia-12', 'panaderia', 'Contenedores de materia prima', 0, 1, 11);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-panaderia-13', 'panaderia', 'Basurero', 0, 1, 12);
INSERT INTO areas_limpieza (id, nombre, codigo, activo, orden) VALUES ('cocina', 'Cocina', 'RE-09.03', 1, 4);
INSERT INTO areas_sectores (area_id, sector) VALUES ('cocina', 'cocina');
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-cocina-01', 'cocina', 'Techo', 0, 1, 0);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-cocina-02', 'cocina', 'Pared', 0, 1, 1);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-cocina-03', 'cocina', 'Azulejos', 0, 1, 2);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-cocina-04', 'cocina', 'Mampara y ventanales', 0, 1, 3);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-cocina-05', 'cocina', 'Ventiladores', 0, 1, 4);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-cocina-06', 'cocina', 'Extractores', 0, 1, 5);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-cocina-07', 'cocina', 'Puerta', 0, 1, 6);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-cocina-08', 'cocina', 'Piso', 0, 1, 7);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-cocina-09', 'cocina', 'Campana de extracción', 0, 1, 8);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-cocina-10', 'cocina', 'Cocina industrial 6 hornallas', 0, 1, 9);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-cocina-11', 'cocina', 'Cocina industrial 4 hornallas', 0, 1, 10);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-cocina-12', 'cocina', 'Molino', 0, 1, 11);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-cocina-13', 'cocina', 'Sierra de carne', 0, 1, 12);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-cocina-14', 'cocina', 'Cortador de verduras', 0, 1, 13);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-cocina-15', 'cocina', 'Heladera inox', 0, 1, 14);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-cocina-16', 'cocina', 'Freezer', 1, 1, 15);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-cocina-17', 'cocina', 'Horno', 1, 1, 16);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-cocina-18', 'cocina', 'Freidoras', 1, 1, 17);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-cocina-19', 'cocina', 'Mesadas de trabajo', 0, 1, 18);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-cocina-20', 'cocina', 'Utensilios de trabajo', 0, 1, 19);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-cocina-21', 'cocina', 'Estante de utensilios', 0, 1, 20);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-cocina-22', 'cocina', 'Estante de materia prima', 0, 1, 21);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-cocina-23', 'cocina', 'Pileta de lavado con mesada', 0, 1, 22);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-cocina-24', 'cocina', 'Recipientes y contenedores', 0, 1, 23);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-cocina-25', 'cocina', 'Abatidor', 0, 1, 24);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-cocina-26', 'cocina', 'Máquina de agua caliente', 0, 1, 25);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-cocina-27', 'cocina', 'Basureros', 0, 1, 26);
INSERT INTO areas_limpieza (id, nombre, codigo, activo, orden) VALUES ('buffet', 'Buffet', 'RE-09.07', 1, 5);
INSERT INTO areas_sectores (area_id, sector) VALUES ('buffet', 'cocina');
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-buffet-01', 'buffet', 'Pared', 0, 1, 0);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-buffet-02', 'buffet', 'Techo', 0, 1, 1);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-buffet-03', 'buffet', 'Ventanas', 0, 1, 2);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-buffet-04', 'buffet', 'Bufeteras', 0, 1, 3);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-buffet-05', 'buffet', 'Balanza', 0, 1, 4);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-buffet-06', 'buffet', 'Mesas', 0, 1, 5);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-buffet-07', 'buffet', 'Cubierto del servicio', 0, 1, 6);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-buffet-08', 'buffet', 'Piso', 0, 1, 7);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-buffet-09', 'buffet', 'Basurero', 0, 1, 8);
INSERT INTO areas_limpieza (id, nombre, codigo, activo, orden) VALUES ('lavadero', 'Lavadero de utensilios', 'RE-09.08', 1, 6);
INSERT INTO areas_sectores (area_id, sector) VALUES ('lavadero', 'cocina');
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-lavadero-01', 'lavadero', 'Piso', 0, 1, 0);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-lavadero-02', 'lavadero', 'Pared', 0, 1, 1);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-lavadero-03', 'lavadero', 'Techo', 0, 1, 2);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-lavadero-04', 'lavadero', 'Puerta', 0, 1, 3);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-lavadero-05', 'lavadero', 'Pileta de lavado', 1, 1, 4);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-lavadero-06', 'lavadero', 'Estantes', 0, 1, 5);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-lavadero-07', 'lavadero', 'Porta utensilios para escurrir', 0, 1, 6);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-lavadero-08', 'lavadero', 'Utensilios varios', 0, 1, 7);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-lavadero-09', 'lavadero', 'Basurero con tapa', 0, 1, 8);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-lavadero-10', 'lavadero', 'Pasillo logístico', 0, 1, 9);
INSERT INTO areas_limpieza (id, nombre, codigo, activo, orden) VALUES ('sanitario', 'Sanitario', 'RE-09.09', 1, 7);
INSERT INTO areas_sectores (area_id, sector) VALUES ('sanitario', 'cocina');
INSERT INTO areas_sectores (area_id, sector) VALUES ('sanitario', 'chiperia');
INSERT INTO areas_sectores (area_id, sector) VALUES ('sanitario', 'chipitas');
INSERT INTO areas_sectores (area_id, sector) VALUES ('sanitario', 'panaderia');
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-sanitario-01', 'sanitario', 'Piso', 0, 1, 0);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-sanitario-02', 'sanitario', 'Pared', 0, 1, 1);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-sanitario-03', 'sanitario', 'Techo', 0, 1, 2);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-sanitario-04', 'sanitario', 'Lavamanos', 0, 1, 3);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-sanitario-05', 'sanitario', 'Inodoro', 0, 1, 4);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-sanitario-06', 'sanitario', 'Ventana', 0, 1, 5);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-sanitario-07', 'sanitario', 'Puerta', 0, 1, 6);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-sanitario-08', 'sanitario', 'Basurero', 0, 1, 7);
INSERT INTO areas_limpieza (id, nombre, codigo, activo, orden) VALUES ('deposito-mp', 'Depósito de materia prima', 'RE-09.02', 1, 8);
INSERT INTO areas_sectores (area_id, sector) VALUES ('deposito-mp', 'chiperia');
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-deposito-mp-01', 'deposito-mp', 'Techo', 0, 1, 0);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-deposito-mp-02', 'deposito-mp', 'Puerta', 0, 1, 1);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-deposito-mp-03', 'deposito-mp', 'Pared', 0, 1, 2);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-deposito-mp-04', 'deposito-mp', 'Pallets', 0, 1, 3);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-deposito-mp-05', 'deposito-mp', 'Estantes', 0, 1, 4);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-deposito-mp-06', 'deposito-mp', 'Piso', 0, 1, 5);
INSERT INTO areas_limpieza (id, nombre, codigo, activo, orden) VALUES ('camaras', 'Antecámara y cámaras', 'RE-09.01', 1, 9);
INSERT INTO areas_sectores (area_id, sector) VALUES ('camaras', 'cocina');
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-camaras-01', 'camaras', 'Antecámara: techo', 0, 1, 0);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-camaras-02', 'camaras', 'Antecámara: cortina PVC', 0, 1, 1);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-camaras-03', 'camaras', 'Antecámara: pared', 0, 1, 2);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-camaras-04', 'camaras', 'Antecámara: estantes', 0, 1, 3);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-camaras-05', 'camaras', 'Antecámara: recipientes', 0, 1, 4);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-camaras-06', 'camaras', 'Antecámara: pallets', 0, 1, 5);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-camaras-07', 'camaras', 'Antecámara: piso', 0, 1, 6);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-camaras-08', 'camaras', 'Cámara cárnicos: techo', 0, 1, 7);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-camaras-09', 'camaras', 'Cámara cárnicos: puerta', 0, 1, 8);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-camaras-10', 'camaras', 'Cámara cárnicos: pared', 0, 1, 9);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-camaras-11', 'camaras', 'Cámara cárnicos: evaporador', 0, 1, 10);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-camaras-12', 'camaras', 'Cámara cárnicos: estantes', 0, 1, 11);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-camaras-13', 'camaras', 'Cámara cárnicos: ganchos', 0, 1, 12);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-camaras-14', 'camaras', 'Cámara cárnicos: pallets', 0, 1, 13);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-camaras-15', 'camaras', 'Cámara cárnicos: piso', 0, 1, 14);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-camaras-16', 'camaras', 'Cámara en proceso: techo', 0, 1, 15);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-camaras-17', 'camaras', 'Cámara en proceso: puerta', 0, 1, 16);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-camaras-18', 'camaras', 'Cámara en proceso: pared', 0, 1, 17);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-camaras-19', 'camaras', 'Cámara en proceso: evaporador', 0, 1, 18);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-camaras-20', 'camaras', 'Cámara en proceso: estantes', 0, 1, 19);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-camaras-21', 'camaras', 'Cámara en proceso: pallets', 0, 1, 20);
INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-camaras-22', 'camaras', 'Cámara en proceso: piso', 0, 1, 21);
`,OE=`-- Índices para las consultas que crecen con los años de datos (D1 lee cada fila que no encuentra por índice).

-- Stock por lote de Chipería: \`leerLotesChipa\` (GET /lotes-chipa y reportes) suma los movimientos de un lote
-- (sector = 'chiperia' y lote = código). \`movimientos_stock\` empieza por producto, así que no sirve para este filtro.
CREATE INDEX IF NOT EXISTS movimientos_sector_lote ON movimientos(sector, lote);

-- Temperaturas fuera de rango del período (GET /lecturas con fueraDeRango y el reporte): filtra por la marca y el día.
CREATE INDEX IF NOT EXISTS lecturas_fuera_dia ON lecturas(fuera_de_rango, dia);

-- Limpiezas por área y día (GET /limpiezas con área y rango de días). \`limpiezas_sector_dia\` cubre solo el sector.
CREATE INDEX IF NOT EXISTS limpiezas_area_dia ON limpiezas(area_id, dia);

-- Auditoría por fecha: GET /auditoria ordena por fecha y filtra por rango de fechas.
CREATE INDEX IF NOT EXISTS auditoria_fecha ON auditoria(fecha);

-- Movimientos por tipo y día: GET /movimientos con tipos y rango de días, y los reportes de salidas y envíos.
CREATE INDEX IF NOT EXISTS movimientos_tipo_dia ON movimientos(tipo, dia);
`,IE=`-- Solo el administrador cambia contraseñas: a los operadores ya no se les pide que elijan la suya al entrar.
UPDATE usuarios SET debe_cambiar_clave = 0 WHERE rol <> 'admin';
`,AE=`-- Usuarios borrados por el administrador: dejan de aparecer y de poder entrar, pero sus registros quedan en el
-- historial con su nombre. El nombre de usuario se libera para poder volver a usarlo.
ALTER TABLE usuarios ADD COLUMN borrado_en TEXT;
`,wE=`-- G06: foto opcional en los reportes de limpieza (clave del archivo en R2 o en \`archivos\`,
-- como \`lecturas.foto_clave\`; las fotos no se borran automáticamente por antigüedad).
ALTER TABLE limpiezas ADD COLUMN foto_clave TEXT;

-- G08: cada cuántos días como máximo hay que limpiar un área (1 = todos los días, 7 = una vez por semana).
-- NULL = sin exigencia.
ALTER TABLE areas_limpieza ADD COLUMN frecuencia_dias INTEGER;

-- Índices históricos para consultas por fecha entre los registros que tienen foto.
CREATE INDEX lecturas_con_foto ON lecturas(fecha) WHERE foto_clave IS NOT NULL;
CREATE INDEX limpiezas_con_foto ON limpiezas(fecha) WHERE foto_clave IS NOT NULL;
`,CE=`-- C05: finalidad del stock en frío. Cada unidad guardada es para «reposicion» (reponer la venta del propio
-- sector) o para «distribucion» (enviar a sucursales). Todo lo que ya estaba cargado queda como reposición.
-- C08: stock mínimo por producto (NULL = sin aviso). Con menos que eso en frío el sistema avisa.

ALTER TABLE productos ADD COLUMN stock_minimo INTEGER CHECK (stock_minimo IS NULL OR stock_minimo >= 0);

ALTER TABLE produccion_items ADD COLUMN finalidad TEXT NOT NULL DEFAULT 'reposicion'
  CHECK (finalidad IN ('reposicion', 'distribucion'));

-- \`movimientos\` se rehace para agregar la columna y el tipo nuevo 'reasignacion' (cambio de finalidad: un par de
-- movimientos que se anulan en el total). SQLite no deja modificar un CHECK, y ninguna otra tabla apunta a esta.
-- Las filas pasan una por una, en el mismo orden, con finalidad 'reposicion'.
DROP TRIGGER movimientos_sin_stock_negativo;

CREATE TABLE movimientos_nueva (
  id TEXT PRIMARY KEY,
  sector TEXT NOT NULL REFERENCES sectores(id),
  producto_id TEXT NOT NULL REFERENCES productos(id),
  lote TEXT,
  tipo TEXT NOT NULL CHECK (tipo IN ('produccion', 'stock_inicial', 'salida_venta', 'envio', 'merma', 'vencimiento', 'ajuste', 'reasignacion')),
  cantidad INTEGER NOT NULL CHECK (cantidad <> 0),
  motivo TEXT,
  sucursal_id TEXT REFERENCES sucursales(id),
  envio_id TEXT,
  produccion_id TEXT REFERENCES producciones(id),
  usuario_id TEXT NOT NULL REFERENCES usuarios(id),
  fecha TEXT NOT NULL,
  dia TEXT NOT NULL,
  finalidad TEXT NOT NULL DEFAULT 'reposicion' CHECK (finalidad IN ('reposicion', 'distribucion'))
);

INSERT INTO movimientos_nueva
  (id, sector, producto_id, lote, tipo, cantidad, motivo, sucursal_id, envio_id, produccion_id, usuario_id, fecha, dia, finalidad)
SELECT id, sector, producto_id, lote, tipo, cantidad, motivo, sucursal_id, envio_id, produccion_id, usuario_id, fecha, dia, 'reposicion'
  FROM movimientos ORDER BY rowid;

DROP TABLE movimientos;
ALTER TABLE movimientos_nueva RENAME TO movimientos;

CREATE INDEX movimientos_stock ON movimientos(sector, producto_id, finalidad, lote);
CREATE INDEX movimientos_dia ON movimientos(dia);
CREATE INDEX movimientos_sucursal ON movimientos(sucursal_id);
CREATE INDEX movimientos_sector_lote ON movimientos(sector, lote);
CREATE INDEX movimientos_tipo_dia ON movimientos(tipo, dia);

-- D04, ahora por finalidad: una salida no puede dejar en negativo lo guardado de ese producto (ni de ese lote)
-- para esa finalidad. Para pasar de una finalidad a otra se resta primero de la de origen.
CREATE TRIGGER movimientos_sin_stock_negativo
BEFORE INSERT ON movimientos
WHEN NEW.cantidad < 0 AND (
  (SELECT COALESCE(SUM(cantidad), 0) FROM movimientos
     WHERE sector = NEW.sector AND producto_id = NEW.producto_id AND finalidad = NEW.finalidad) + NEW.cantidad < 0
  OR (NEW.lote IS NOT NULL AND
     (SELECT COALESCE(SUM(cantidad), 0) FROM movimientos
        WHERE sector = NEW.sector AND producto_id = NEW.producto_id AND lote = NEW.lote AND finalidad = NEW.finalidad) + NEW.cantidad < 0)
)
BEGIN
  SELECT RAISE(ABORT, 'STOCK_INSUFICIENTE');
END;
`,DE=`-- E03: cantidad que cada lote de chipa consumió de cada lote de materia prima, en la unidad del lote de materia prima
-- (kg, l, unidades…). Las filas anteriores quedan en NULL = "sin dato" y no descuentan saldo.
ALTER TABLE lote_chipa_mp ADD COLUMN cantidad REAL;

-- El saldo de un lote de materia prima (lotes_mp.cantidad menos lo consumido) no puede quedar negativo, ni siquiera
-- si dos cargas simultáneas pasan el control de la API a la vez. Misma idea que el trigger del stock en frío.
CREATE TRIGGER lote_chipa_mp_sin_saldo_negativo
BEFORE INSERT ON lote_chipa_mp
WHEN NEW.cantidad IS NOT NULL AND (
  (SELECT cantidad FROM lotes_mp WHERE id = NEW.lote_mp_id)
  - (SELECT COALESCE(SUM(cantidad), 0) FROM lote_chipa_mp WHERE lote_mp_id = NEW.lote_mp_id)
  - NEW.cantidad
) < -0.0005
BEGIN
  SELECT RAISE(ABORT, 'SALDO_LOTE_INSUFICIENTE');
END;
`,yE=`-- Etapa 1 de la ampliación (2026-11-15): roles nuevos, stock obligatorio por producto e incidencias de máquinas.

-- 1) Roles Supervisor y Cajero. SQLite no deja cambiar un CHECK, así que \`usuarios\` se rehace con las mismas filas.
-- Otras tablas apuntan a usuarios(id). Con las claves foráneas diferidas, borrar la tabla deja esas referencias
-- «colgadas» por un momento, y volver a insertar cada usuario con el mismo id en la tabla nueva (que ya se llama
-- \`usuarios\`) las vuelve a resolver antes del final de la migración. Por eso se copia aparte, se borra, se crea y se
-- vuelve a llenar, en ese orden (renombrar una tabla nueva no alcanza: D1 no vuelve a revisar las referencias).
PRAGMA defer_foreign_keys = true;

CREATE TABLE usuarios_copia AS SELECT rowid AS fila, * FROM usuarios;

DROP TABLE usuarios;

CREATE TABLE usuarios (
  id TEXT PRIMARY KEY,
  nombre TEXT NOT NULL,
  usuario TEXT NOT NULL UNIQUE,
  clave_hash TEXT NOT NULL,
  rol TEXT NOT NULL CHECK (rol IN ('chiperia', 'chipitas', 'panaderia', 'cocina', 'supervisor', 'cajero', 'admin')),
  activo INTEGER NOT NULL DEFAULT 1,
  debe_cambiar_clave INTEGER NOT NULL DEFAULT 0,
  creado_en TEXT NOT NULL,
  borrado_en TEXT
);

INSERT INTO usuarios (id, nombre, usuario, clave_hash, rol, activo, debe_cambiar_clave, creado_en, borrado_en)
SELECT id, nombre, usuario, clave_hash, rol, activo, debe_cambiar_clave, creado_en, borrado_en FROM usuarios_copia ORDER BY fila;

DROP TABLE usuarios_copia;

-- 2) Stock obligatorio. Todos los productos tienen stock; con la marca, nunca queda negativo y frena las salidas que
-- no alcanzan (como hasta ahora). Sin la marca (cocido, harina…) puede quedar sin cargar o en negativo y no frena nada.
-- Todo lo que ya existe queda obligatorio: así funciona igual que antes.
ALTER TABLE productos ADD COLUMN stock_obligatorio INTEGER NOT NULL DEFAULT 1 CHECK (stock_obligatorio IN (0, 1));

DROP TRIGGER movimientos_sin_stock_negativo;

CREATE TRIGGER movimientos_sin_stock_negativo
BEFORE INSERT ON movimientos
WHEN NEW.cantidad < 0
  AND (SELECT stock_obligatorio FROM productos WHERE id = NEW.producto_id) = 1
  AND (
    (SELECT COALESCE(SUM(cantidad), 0) FROM movimientos
       WHERE sector = NEW.sector AND producto_id = NEW.producto_id AND finalidad = NEW.finalidad) + NEW.cantidad < 0
    OR (NEW.lote IS NOT NULL AND
       (SELECT COALESCE(SUM(cantidad), 0) FROM movimientos
          WHERE sector = NEW.sector AND producto_id = NEW.producto_id AND lote = NEW.lote AND finalidad = NEW.finalidad) + NEW.cantidad < 0)
  )
BEGIN
  SELECT RAISE(ABORT, 'STOCK_INSUFICIENTE');
END;

-- 3) Fallas e incidencias de máquinas que reportan el supervisor o el administrador (sin estado ni temperatura,
-- que siguen siendo las lecturas del sector). Quedan abiertas hasta que alguien las marca como resueltas.
CREATE TABLE incidencias (
  id TEXT PRIMARY KEY,
  maquina_id TEXT NOT NULL REFERENCES maquinas(id),
  usuario_id TEXT NOT NULL REFERENCES usuarios(id),
  fecha TEXT NOT NULL,
  dia TEXT NOT NULL,
  tipo TEXT NOT NULL CHECK (tipo IN ('falla', 'incidencia')),
  descripcion TEXT NOT NULL,
  resuelta_por TEXT REFERENCES usuarios(id),
  resuelta_en TEXT,
  resolucion TEXT
);
CREATE INDEX incidencias_maquina ON incidencias(maquina_id, fecha);
CREATE INDEX incidencias_abiertas ON incidencias(fecha) WHERE resuelta_en IS NULL;
`,UE=`-- Etapa 2 de la ampliación (M10): categorías de productos, proveedores, compras y pagos a proveedores.
-- Importes en guaraníes enteros. \`dia\` es la fecha calendario en hora de Paraguay (AAAA-MM-DD).

-- 1) Categorías de productos. El administrador las crea en Catálogos y elige qué sectores pueden comprar cada una.
CREATE TABLE categorias (
  id TEXT PRIMARY KEY,
  nombre TEXT NOT NULL,
  activo INTEGER NOT NULL DEFAULT 1,
  orden INTEGER NOT NULL DEFAULT 0
);

-- Sectores que pueden cargar compras de productos de esa categoría.
CREATE TABLE categorias_sectores (
  categoria_id TEXT NOT NULL REFERENCES categorias(id),
  sector TEXT NOT NULL REFERENCES sectores(id),
  PRIMARY KEY (categoria_id, sector)
);

ALTER TABLE productos ADD COLUMN categoria_id TEXT REFERENCES categorias(id);

-- 2) Proveedores. Los cargan el administrador y el supervisor.
CREATE TABLE proveedores (
  id TEXT PRIMARY KEY,
  nombre TEXT NOT NULL,
  ruc TEXT NOT NULL DEFAULT '',
  telefono TEXT NOT NULL DEFAULT '',
  notas TEXT NOT NULL DEFAULT '',
  activo INTEGER NOT NULL DEFAULT 1,
  creado_en TEXT NOT NULL
);

-- 3) Compras. \`sector\` es el sector que la cargó (NULL si la cargó el administrador o el supervisor).
-- \`dia_compra\` es la fecha del comprobante; \`vencimiento\`, hasta cuándo hay que pagarla (NULL = sin vencimiento).
-- Una compra anulada deja de contar en saldos y reportes, y su stock se descuenta.
CREATE TABLE compras (
  id TEXT PRIMARY KEY,
  proveedor_id TEXT NOT NULL REFERENCES proveedores(id),
  sector TEXT REFERENCES sectores(id),
  comprobante TEXT NOT NULL DEFAULT '',
  dia_compra TEXT NOT NULL,
  vencimiento TEXT,
  total INTEGER NOT NULL CHECK (total >= 0),
  nota TEXT NOT NULL DEFAULT '',
  usuario_id TEXT NOT NULL REFERENCES usuarios(id),
  fecha TEXT NOT NULL,
  dia TEXT NOT NULL,
  anulada_por TEXT REFERENCES usuarios(id),
  anulada_en TEXT,
  motivo_anulacion TEXT
);
CREATE INDEX compras_proveedor ON compras(proveedor_id, dia_compra);
CREATE INDEX compras_dia ON compras(dia_compra);
CREATE INDEX compras_sector ON compras(sector, dia_compra);

-- Detalle: un producto del catálogo (suma a su stock) o un texto libre (por ejemplo, «Flete»), que no toca el stock.
CREATE TABLE compra_items (
  id TEXT PRIMARY KEY,
  compra_id TEXT NOT NULL REFERENCES compras(id),
  orden INTEGER NOT NULL DEFAULT 0,
  producto_id TEXT REFERENCES productos(id),
  detalle TEXT NOT NULL DEFAULT '',
  cantidad REAL NOT NULL CHECK (cantidad > 0),
  precio_unitario INTEGER NOT NULL CHECK (precio_unitario >= 0),
  subtotal INTEGER NOT NULL CHECK (subtotal >= 0),
  lote TEXT
);
CREATE INDEX compra_items_compra ON compra_items(compra_id);
CREATE INDEX compra_items_producto ON compra_items(producto_id);

-- 4) Pagos a proveedores (pagos parciales incluidos). Un pago anulado deja de contar.
CREATE TABLE pagos_proveedor (
  id TEXT PRIMARY KEY,
  compra_id TEXT NOT NULL REFERENCES compras(id),
  proveedor_id TEXT NOT NULL REFERENCES proveedores(id),
  dia_pago TEXT NOT NULL,
  importe INTEGER NOT NULL CHECK (importe > 0),
  medio TEXT NOT NULL CHECK (medio IN ('efectivo', 'transferencia', 'tarjeta', 'qr', 'cheque')),
  nota TEXT NOT NULL DEFAULT '',
  usuario_id TEXT NOT NULL REFERENCES usuarios(id),
  fecha TEXT NOT NULL,
  dia TEXT NOT NULL,
  anulado_por TEXT REFERENCES usuarios(id),
  anulado_en TEXT,
  motivo_anulacion TEXT
);
CREATE INDEX pagos_proveedor_compra ON pagos_proveedor(compra_id);
CREATE INDEX pagos_proveedor_dia ON pagos_proveedor(dia_pago);
CREATE INDEX pagos_proveedor_proveedor ON pagos_proveedor(proveedor_id, dia_pago);

-- Lo pagado nunca supera el total de la compra, ni se paga una compra anulada (aunque dos pagos lleguen a la vez).
CREATE TRIGGER pagos_proveedor_sin_exceso
BEFORE INSERT ON pagos_proveedor
WHEN (SELECT anulada_en FROM compras WHERE id = NEW.compra_id) IS NOT NULL
  OR (SELECT COALESCE(SUM(importe), 0) FROM pagos_proveedor WHERE compra_id = NEW.compra_id AND anulado_en IS NULL) + NEW.importe
     > (SELECT total FROM compras WHERE id = NEW.compra_id)
BEGIN
  SELECT RAISE(ABORT, 'PAGO_EXCEDE_SALDO');
END;

-- 5) El libro de stock suma los tipos 'compra' (lo comprado suma al stock) y 'venta' (para la etapa 3), con la
-- compra o la venta que los originó. Igual que en 0007: SQLite no deja cambiar un CHECK y ninguna tabla apunta a
-- \`movimientos\`, así que se rehace con las mismas filas, en el mismo orden.
DROP TRIGGER movimientos_sin_stock_negativo;

CREATE TABLE movimientos_nueva (
  id TEXT PRIMARY KEY,
  sector TEXT NOT NULL REFERENCES sectores(id),
  producto_id TEXT NOT NULL REFERENCES productos(id),
  lote TEXT,
  tipo TEXT NOT NULL CHECK (tipo IN ('produccion', 'stock_inicial', 'salida_venta', 'envio', 'merma', 'vencimiento', 'ajuste', 'reasignacion', 'compra', 'venta')),
  cantidad INTEGER NOT NULL CHECK (cantidad <> 0),
  motivo TEXT,
  sucursal_id TEXT REFERENCES sucursales(id),
  envio_id TEXT,
  produccion_id TEXT REFERENCES producciones(id),
  usuario_id TEXT NOT NULL REFERENCES usuarios(id),
  fecha TEXT NOT NULL,
  dia TEXT NOT NULL,
  finalidad TEXT NOT NULL DEFAULT 'reposicion' CHECK (finalidad IN ('reposicion', 'distribucion')),
  compra_id TEXT REFERENCES compras(id),
  venta_id TEXT
);

INSERT INTO movimientos_nueva
  (id, sector, producto_id, lote, tipo, cantidad, motivo, sucursal_id, envio_id, produccion_id, usuario_id, fecha, dia, finalidad)
SELECT id, sector, producto_id, lote, tipo, cantidad, motivo, sucursal_id, envio_id, produccion_id, usuario_id, fecha, dia, finalidad
  FROM movimientos ORDER BY rowid;

DROP TABLE movimientos;
ALTER TABLE movimientos_nueva RENAME TO movimientos;

CREATE INDEX movimientos_stock ON movimientos(sector, producto_id, finalidad, lote);
CREATE INDEX movimientos_dia ON movimientos(dia);
CREATE INDEX movimientos_sucursal ON movimientos(sucursal_id);
CREATE INDEX movimientos_sector_lote ON movimientos(sector, lote);
CREATE INDEX movimientos_tipo_dia ON movimientos(tipo, dia);
CREATE INDEX movimientos_compra ON movimientos(compra_id);
CREATE INDEX movimientos_venta ON movimientos(venta_id);

-- El mismo control de 0009: con stock obligatorio, ninguna salida deja negativo el producto ni el lote.
CREATE TRIGGER movimientos_sin_stock_negativo
BEFORE INSERT ON movimientos
WHEN NEW.cantidad < 0
  AND (SELECT stock_obligatorio FROM productos WHERE id = NEW.producto_id) = 1
  AND (
    (SELECT COALESCE(SUM(cantidad), 0) FROM movimientos
       WHERE sector = NEW.sector AND producto_id = NEW.producto_id AND finalidad = NEW.finalidad) + NEW.cantidad < 0
    OR (NEW.lote IS NOT NULL AND
       (SELECT COALESCE(SUM(cantidad), 0) FROM movimientos
          WHERE sector = NEW.sector AND producto_id = NEW.producto_id AND lote = NEW.lote AND finalidad = NEW.finalidad) + NEW.cantidad < 0)
  )
BEGIN
  SELECT RAISE(ABORT, 'STOCK_INSUFICIENTE');
END;
`,ME=`-- Etapa 3 de la ampliación (M11–M14): precios de venta, caja, ventas, factura preimpresa e ingresos y egresos.
-- Importes en guaraníes enteros. \`dia\` es la fecha calendario en hora de Paraguay (AAAA-MM-DD).

-- 1) Productos: precio de venta (NULL = no se vende en caja), IVA de la factura y si la venta descuenta stock.
-- La venta descuenta stock solo en los productos marcados (por ejemplo, una gaseosa comprada para revender). La chipa
-- y lo demás que sale del frío no se marca: su stock ya baja con «Sacar para la venta», así nada se descuenta dos veces.
ALTER TABLE productos ADD COLUMN precio_venta INTEGER CHECK (precio_venta IS NULL OR precio_venta >= 0);
ALTER TABLE productos ADD COLUMN iva INTEGER NOT NULL DEFAULT 10 CHECK (iva IN (0, 5, 10));
ALTER TABLE productos ADD COLUMN venta_descuenta_stock INTEGER NOT NULL DEFAULT 0 CHECK (venta_descuenta_stock IN (0, 1));

-- 2) Caja (M13). Una sola caja operativa: como mucho una abierta a la vez.
CREATE TABLE cajas (
  id TEXT PRIMARY KEY,
  abierta_por TEXT NOT NULL REFERENCES usuarios(id),
  abierta_en TEXT NOT NULL,
  dia TEXT NOT NULL,
  fondo_inicial INTEGER NOT NULL CHECK (fondo_inicial >= 0),
  cerrada_por TEXT REFERENCES usuarios(id),
  cerrada_en TEXT,
  -- Al cerrar: efectivo esperado y contado, y el resumen completo (por medio de pago) en JSON.
  esperado_efectivo INTEGER,
  contado_efectivo INTEGER,
  diferencia INTEGER,
  resumen_cierre TEXT,
  nota_cierre TEXT NOT NULL DEFAULT ''
);
CREATE UNIQUE INDEX cajas_una_abierta ON cajas((1)) WHERE cerrada_en IS NULL;
CREATE INDEX cajas_dia ON cajas(dia);

-- Ingresos y retiros manuales de la caja (cambio, depósito al banco…) y los automáticos de otros módulos
-- (gasto pagado con efectivo de la caja, pago a proveedor desde la caja): \`origen\` dice de dónde vienen.
CREATE TABLE caja_movimientos (
  id TEXT PRIMARY KEY,
  caja_id TEXT NOT NULL REFERENCES cajas(id),
  tipo TEXT NOT NULL CHECK (tipo IN ('ingreso', 'retiro')),
  medio TEXT NOT NULL CHECK (medio IN ('efectivo', 'transferencia', 'tarjeta', 'qr', 'cheque')),
  importe INTEGER NOT NULL CHECK (importe > 0),
  concepto TEXT NOT NULL,
  origen TEXT NOT NULL DEFAULT 'manual' CHECK (origen IN ('manual', 'ie', 'proveedor')),
  origen_id TEXT,
  usuario_id TEXT NOT NULL REFERENCES usuarios(id),
  fecha TEXT NOT NULL,
  dia TEXT NOT NULL,
  anulado_por TEXT REFERENCES usuarios(id),
  anulado_en TEXT
);
CREATE INDEX caja_movimientos_caja ON caja_movimientos(caja_id);

-- Arqueos: conteo del efectivo en cualquier momento (y al cerrar), contra lo que el sistema espera.
CREATE TABLE arqueos (
  id TEXT PRIMARY KEY,
  caja_id TEXT NOT NULL REFERENCES cajas(id),
  usuario_id TEXT NOT NULL REFERENCES usuarios(id),
  fecha TEXT NOT NULL,
  esperado INTEGER NOT NULL,
  contado INTEGER NOT NULL CHECK (contado >= 0),
  diferencia INTEGER NOT NULL,
  nota TEXT NOT NULL DEFAULT '',
  es_cierre INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX arqueos_caja ON arqueos(caja_id);

-- Un movimiento de caja, una venta o un arqueo solo se cargan con la caja abierta.
CREATE TRIGGER caja_movimientos_caja_abierta BEFORE INSERT ON caja_movimientos
WHEN (SELECT cerrada_en FROM cajas WHERE id = NEW.caja_id) IS NOT NULL
BEGIN SELECT RAISE(ABORT, 'CAJA_CERRADA'); END;

CREATE TRIGGER arqueos_caja_abierta BEFORE INSERT ON arqueos
WHEN (SELECT cerrada_en FROM cajas WHERE id = NEW.caja_id) IS NOT NULL
BEGIN SELECT RAISE(ABORT, 'CAJA_CERRADA'); END;

-- 3) Ventas (M11). Al contado (sin crédito). \`numero\` es correlativo interno; la factura tiene su propia numeración.
CREATE TABLE ventas (
  id TEXT PRIMARY KEY,
  numero INTEGER NOT NULL UNIQUE,
  caja_id TEXT NOT NULL REFERENCES cajas(id),
  cliente_nombre TEXT NOT NULL DEFAULT '',
  cliente_ruc TEXT NOT NULL DEFAULT '',
  subtotal INTEGER NOT NULL CHECK (subtotal >= 0),
  descuento INTEGER NOT NULL DEFAULT 0 CHECK (descuento >= 0),
  total INTEGER NOT NULL CHECK (total >= 0),
  medio TEXT NOT NULL CHECK (medio IN ('efectivo', 'transferencia', 'tarjeta', 'qr', 'cheque')),
  -- Efectivo: con cuánto pagó el cliente (para el vuelto). Solo informativo.
  recibido INTEGER,
  usuario_id TEXT NOT NULL REFERENCES usuarios(id),
  fecha TEXT NOT NULL,
  dia TEXT NOT NULL,
  anulada_por TEXT REFERENCES usuarios(id),
  anulada_en TEXT,
  motivo_anulacion TEXT
);
CREATE INDEX ventas_caja ON ventas(caja_id);
CREATE INDEX ventas_dia ON ventas(dia);

CREATE TRIGGER ventas_caja_abierta BEFORE INSERT ON ventas
WHEN (SELECT cerrada_en FROM cajas WHERE id = NEW.caja_id) IS NOT NULL
BEGIN SELECT RAISE(ABORT, 'CAJA_CERRADA'); END;

-- El nombre, el precio y el IVA quedan copiados: si después cambia el catálogo, la venta no cambia.
CREATE TABLE venta_items (
  id TEXT PRIMARY KEY,
  venta_id TEXT NOT NULL REFERENCES ventas(id),
  orden INTEGER NOT NULL DEFAULT 0,
  producto_id TEXT NOT NULL REFERENCES productos(id),
  nombre TEXT NOT NULL,
  cantidad INTEGER NOT NULL CHECK (cantidad > 0),
  precio_unitario INTEGER NOT NULL CHECK (precio_unitario >= 0),
  subtotal INTEGER NOT NULL CHECK (subtotal >= 0),
  iva INTEGER NOT NULL CHECK (iva IN (0, 5, 10))
);
CREATE INDEX venta_items_venta ON venta_items(venta_id);
CREATE INDEX venta_items_producto ON venta_items(producto_id);

-- 4) Factura preimpresa (M12): numeración propia (prefijo 001-001 y número), una por venta.
CREATE TABLE facturas (
  id TEXT PRIMARY KEY,
  venta_id TEXT NOT NULL UNIQUE REFERENCES ventas(id),
  prefijo TEXT NOT NULL,
  numero INTEGER NOT NULL,
  timbrado TEXT NOT NULL DEFAULT '',
  usuario_id TEXT NOT NULL REFERENCES usuarios(id),
  fecha TEXT NOT NULL,
  impresiones INTEGER NOT NULL DEFAULT 1,
  anulada_en TEXT,
  UNIQUE (prefijo, numero)
);

-- 5) Ingresos y egresos (M14): lo que no sale de compras ni ventas (que se suman solos, sin cargarlos dos veces).
-- Los gastos fijos (alquiler, luz, sueldos…) los define el administrador; cada mes se marca su pago, que queda como
-- un egreso más con \`gasto_fijo_id\` y \`periodo\` (AAAA-MM).
CREATE TABLE gastos_fijos (
  id TEXT PRIMARY KEY,
  nombre TEXT NOT NULL,
  categoria TEXT NOT NULL,
  importe INTEGER NOT NULL CHECK (importe >= 0),
  dia_del_mes INTEGER NOT NULL DEFAULT 1 CHECK (dia_del_mes BETWEEN 1 AND 31),
  es_sueldo INTEGER NOT NULL DEFAULT 0 CHECK (es_sueldo IN (0, 1)),
  activo INTEGER NOT NULL DEFAULT 1,
  creado_en TEXT NOT NULL
);

CREATE TABLE ie_movimientos (
  id TEXT PRIMARY KEY,
  tipo TEXT NOT NULL CHECK (tipo IN ('ingreso', 'egreso')),
  dia_mov TEXT NOT NULL,
  concepto TEXT NOT NULL,
  categoria TEXT NOT NULL,
  importe INTEGER NOT NULL CHECK (importe > 0),
  medio TEXT NOT NULL CHECK (medio IN ('efectivo', 'transferencia', 'tarjeta', 'qr', 'cheque')),
  gasto_fijo_id TEXT REFERENCES gastos_fijos(id),
  periodo TEXT,
  caja_movimiento_id TEXT REFERENCES caja_movimientos(id),
  usuario_id TEXT NOT NULL REFERENCES usuarios(id),
  fecha TEXT NOT NULL,
  dia TEXT NOT NULL,
  anulado_por TEXT REFERENCES usuarios(id),
  anulado_en TEXT,
  motivo_anulacion TEXT
);
CREATE INDEX ie_movimientos_dia ON ie_movimientos(dia_mov);
CREATE UNIQUE INDEX ie_gasto_fijo_periodo ON ie_movimientos(gasto_fijo_id, periodo) WHERE gasto_fijo_id IS NOT NULL AND anulado_en IS NULL;

-- 6) Pago a proveedor en efectivo que sale de la caja abierta: queda como retiro en esa caja (un solo registro).
ALTER TABLE pagos_proveedor ADD COLUMN caja_movimiento_id TEXT REFERENCES caja_movimientos(id);
`,qE=`-- Compras sin proveedor y código de producto.
-- 1) Proveedor fijo «Sin nombre», para las compras a proveedores locales que no dan nombre ni factura (huevo, queso).
--    No se edita ni se lista entre los proveedores; sus compras y pagos funcionan igual que los demás.
INSERT INTO proveedores (id, nombre, ruc, telefono, notas, activo, creado_en)
VALUES ('prov-sin-nombre', 'Sin nombre', '', '', 'Compras sin proveedor identificado', 1, '2026-11-15T00:00:00.000Z');

-- 2) Código del producto (opcional), para buscarlo por código además de por nombre.
ALTER TABLE productos ADD COLUMN codigo TEXT NOT NULL DEFAULT '';
CREATE INDEX productos_codigo ON productos(codigo) WHERE codigo <> '';
`,FE=`-- Tipo de producto. Las compras son solo de materias primas (queso Paraguay, carne fileteada, harina 000) y de productos
-- de venta directa (gaseosas, cerveza, agua); lo que se elabora (chipa, sopa, marinera) no se compra.
-- Todos los productos que ya había son elaborados.
ALTER TABLE productos ADD COLUMN tipo TEXT NOT NULL DEFAULT 'elaborado' CHECK (tipo IN ('elaborado', 'materia_prima', 'reventa'));
`,jE=`-- Stock por depósitos (Mati, 2026-11-21). El stock deja de tener «finalidad» (reponer venta / sucursales) y pasa a
-- estar en depósitos. Los productos ya no tienen campos de stock (stock mínimo, stock obligatorio, «la venta descuenta
-- stock»): todo lo que se vende en caja descuenta del depósito «Directo a Venta».
--
-- Depósitos del sistema (se pueden renombrar, no desactivar):
--   venta          Directo a Venta: lo que está listo para vender. Las ventas de caja descuentan de acá. Las compras
--                  de productos de venta directa (gaseosas, agua) entran acá. «Sacar para la venta» pasa cosas acá.
--   frio           Frío: lo guardado para reponer la venta (lo que antes era la finalidad «Reponer venta»).
--   sucursales     Para sucursales: lo guardado para enviar (antes, la finalidad «Sucursales»). Los envíos salen de acá.
--   materia_prima  Materia prima: lo comprado para producir (queso, harina).
-- El administrador puede agregar otros depósitos (por ejemplo, «Cámara 2»).

CREATE TABLE depositos (
  id TEXT PRIMARY KEY,
  nombre TEXT NOT NULL,
  descripcion TEXT NOT NULL DEFAULT '',
  sistema INTEGER NOT NULL DEFAULT 0 CHECK (sistema IN (0, 1)),
  activo INTEGER NOT NULL DEFAULT 1 CHECK (activo IN (0, 1)),
  orden INTEGER NOT NULL DEFAULT 0
);

INSERT INTO depositos (id, nombre, descripcion, sistema, activo, orden) VALUES
  ('venta', 'Directo a Venta', 'Lo que está listo para vender. Las ventas de caja descuentan de acá.', 1, 1, 0),
  ('frio', 'Frío', 'Lo guardado en frío para reponer la venta.', 1, 1, 1),
  ('sucursales', 'Para sucursales', 'Lo guardado para enviar a sucursales. Los envíos salen de acá.', 1, 1, 2),
  ('materia_prima', 'Materia prima', 'Lo comprado para producir (queso, harina…).', 1, 1, 3);

-- \`movimientos\` se rehace (como en 0007 y 0010: SQLite no deja cambiar un CHECK) con \`deposito_id\` en lugar de
-- \`finalidad\`, y el tipo nuevo 'transferencia' (pasar de un depósito a otro: un par que se anula en el total).
-- Lo de antes pasa así:
--   - finalidad 'distribucion'                              → Para sucursales
--   - ventas de caja (tipo 'venta')                         → Directo a Venta
--   - compras de productos de venta directa (reventa)       → Directo a Venta
--   - compras de materia prima                              → Materia prima
--   - todo lo demás con finalidad 'reposicion'              → Frío
--   - los cambios de finalidad ('reasignacion') quedan como transferencias entre Frío y Para sucursales.
DROP TRIGGER movimientos_sin_stock_negativo;

CREATE TABLE movimientos_nueva (
  id TEXT PRIMARY KEY,
  sector TEXT NOT NULL REFERENCES sectores(id),
  producto_id TEXT NOT NULL REFERENCES productos(id),
  -- Sin indicarlo, Frío (como antes la finalidad «reposicion»).
  deposito_id TEXT NOT NULL DEFAULT 'frio' REFERENCES depositos(id),
  lote TEXT,
  tipo TEXT NOT NULL CHECK (tipo IN ('produccion', 'stock_inicial', 'salida_venta', 'envio', 'merma', 'vencimiento', 'ajuste', 'transferencia', 'compra', 'venta')),
  cantidad INTEGER NOT NULL CHECK (cantidad <> 0),
  motivo TEXT,
  sucursal_id TEXT REFERENCES sucursales(id),
  envio_id TEXT,
  produccion_id TEXT REFERENCES producciones(id),
  usuario_id TEXT NOT NULL REFERENCES usuarios(id),
  fecha TEXT NOT NULL,
  dia TEXT NOT NULL,
  compra_id TEXT REFERENCES compras(id),
  venta_id TEXT
);

INSERT INTO movimientos_nueva
  (id, sector, producto_id, deposito_id, lote, tipo, cantidad, motivo, sucursal_id, envio_id, produccion_id, usuario_id, fecha, dia, compra_id, venta_id)
SELECT m.id, m.sector, m.producto_id,
       CASE
         WHEN m.finalidad = 'distribucion' THEN 'sucursales'
         WHEN m.tipo = 'venta' THEN 'venta'
         WHEN m.tipo = 'compra' AND p.tipo = 'reventa' THEN 'venta'
         WHEN m.tipo = 'compra' AND p.tipo = 'materia_prima' THEN 'materia_prima'
         ELSE 'frio'
       END,
       m.lote,
       CASE WHEN m.tipo = 'reasignacion' THEN 'transferencia' ELSE m.tipo END,
       m.cantidad, m.motivo, m.sucursal_id, m.envio_id, m.produccion_id, m.usuario_id, m.fecha, m.dia, m.compra_id, m.venta_id
  FROM movimientos m JOIN productos p ON p.id = m.producto_id
 ORDER BY m.rowid;

DROP TABLE movimientos;
ALTER TABLE movimientos_nueva RENAME TO movimientos;

CREATE INDEX movimientos_stock ON movimientos(sector, producto_id, deposito_id, lote);
CREATE INDEX movimientos_deposito ON movimientos(deposito_id, producto_id);
CREATE INDEX movimientos_dia ON movimientos(dia);
CREATE INDEX movimientos_sucursal ON movimientos(sucursal_id);
CREATE INDEX movimientos_sector_lote ON movimientos(sector, lote);
CREATE INDEX movimientos_tipo_dia ON movimientos(tipo, dia);
CREATE INDEX movimientos_compra ON movimientos(compra_id);
CREATE INDEX movimientos_venta ON movimientos(venta_id);

-- Ninguna salida deja negativo un producto (ni un lote) en un depósito. La única excepción son las ventas de caja:
-- si se vende algo que no se cargó en «Directo a Venta», la venta no se frena (el cliente ya lo tiene en la mano) y el
-- depósito queda en negativo, a la vista, hasta que se corrija.
CREATE TRIGGER movimientos_sin_stock_negativo
BEFORE INSERT ON movimientos
WHEN NEW.cantidad < 0 AND NEW.tipo <> 'venta' AND (
  (SELECT COALESCE(SUM(cantidad), 0) FROM movimientos
     WHERE sector = NEW.sector AND producto_id = NEW.producto_id AND deposito_id = NEW.deposito_id) + NEW.cantidad < 0
  OR (NEW.lote IS NOT NULL AND
     (SELECT COALESCE(SUM(cantidad), 0) FROM movimientos
        WHERE sector = NEW.sector AND producto_id = NEW.producto_id AND deposito_id = NEW.deposito_id AND lote = NEW.lote) + NEW.cantidad < 0)
)
BEGIN
  SELECT RAISE(ABORT, 'STOCK_INSUFICIENTE');
END;

-- Producción: lo guardado va a un depósito (antes, una finalidad).
ALTER TABLE produccion_items ADD COLUMN deposito_id TEXT NOT NULL DEFAULT 'frio';
UPDATE produccion_items SET deposito_id = CASE WHEN finalidad = 'distribucion' THEN 'sucursales' ELSE 'frio' END;
ALTER TABLE produccion_items DROP COLUMN finalidad;

-- Productos: sin campos de stock.
ALTER TABLE productos DROP COLUMN stock_minimo;
ALTER TABLE productos DROP COLUMN stock_obligatorio;
ALTER TABLE productos DROP COLUMN venta_descuenta_stock;
`,HE=`-- Depósitos como los pidió Mati (2026-11-21, segunda vuelta):
--   - Venta directa: dos. «Venta frente» (la caja del cajero: chipas, bocaditos, bebidas) y «Venta comedor» (la caja
--     del comedor: buffet por kilo, postres y bebidas). Se registra cuánto hay y cuánto se vende; los productos «sin
--     stock» (el buffet) solo registran lo que se vende.
--   - Almacenes en frío: varios. Los crea y los borra el super-administrador. De acá se lleva a la venta o a sucursales.
--   - Sucursales: no son un depósito con stock: solo se registra lo que se les envió.
-- Los depósitos no se separan por sector: el sector es de quién produce; para mirar, los productos se agrupan por
-- categoría (Chipería, Chipitas, Bebidas, Heladería, Otros) y subcategoría (texto libre).

ALTER TABLE depositos ADD COLUMN tipo TEXT NOT NULL DEFAULT 'almacen' CHECK (tipo IN ('venta', 'almacen'));
-- Un almacén borrado que tuvo movimientos queda en la base (por el historial) con la fecha de borrado.
ALTER TABLE depositos ADD COLUMN borrado_en TEXT;

UPDATE depositos SET tipo = 'venta', nombre = CASE WHEN nombre = 'Directo a Venta' THEN 'Venta frente' ELSE nombre END,
       descripcion = 'Lo que se vende en el frente (caja del cajero). Las ventas de esa caja descuentan de acá.'
 WHERE id = 'venta';
INSERT INTO depositos (id, nombre, descripcion, sistema, activo, orden, tipo) VALUES
  ('comedor', 'Venta comedor', 'Lo que se vende en el comedor (buffet por kilo, postres y bebidas).', 1, 1, 1, 'venta');
-- Frío es un almacén más: el super-administrador lo puede borrar (si queda al menos otro y está vacío).
UPDATE depositos SET sistema = 0, orden = 10, descripcion = 'Almacén en frío.' WHERE id = 'frio';
UPDATE depositos SET orden = 90, descripcion = 'Lo comprado para producir (queso, harina…).' WHERE id = 'materia_prima';

-- «Para sucursales» deja de existir: lo que tenía pasa a Frío con una transferencia (queda en el historial).
INSERT INTO movimientos (id, sector, producto_id, deposito_id, lote, tipo, cantidad, motivo, usuario_id, fecha, dia)
SELECT 'mig15-' || lower(hex(randomblob(8))), s.sector, s.producto_id, d.deposito_id, s.lote, 'transferencia',
       CASE WHEN d.deposito_id = 'sucursales' THEN -s.total ELSE s.total END,
       'De «Para sucursales» a «Frío» (las sucursales ya no son un depósito)',
       (SELECT id FROM usuarios WHERE rol = 'admin' ORDER BY creado_en LIMIT 1),
       strftime('%Y-%m-%dT%H:%M:%fZ', 'now'), date('now', '-3 hours')
  FROM (SELECT sector, producto_id, lote, SUM(cantidad) AS total FROM movimientos WHERE deposito_id = 'sucursales'
         GROUP BY sector, producto_id, lote HAVING SUM(cantidad) > 0) s
  CROSS JOIN (SELECT 'sucursales' AS deposito_id UNION ALL SELECT 'frio') d
 ORDER BY d.deposito_id DESC;
UPDATE depositos SET activo = 0, sistema = 0, borrado_en = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE id = 'sucursales';

-- Lo del horno va a un depósito de venta (Venta frente o Venta comedor); hasta ahora, siempre al frente.
ALTER TABLE producciones ADD COLUMN deposito_venta_id TEXT NOT NULL DEFAULT 'venta';

-- Productos: subcategoría (texto libre) y «sin stock» (solo se registran las ventas, como el buffet por kilo).
ALTER TABLE productos ADD COLUMN subcategoria TEXT NOT NULL DEFAULT '';
ALTER TABLE productos ADD COLUMN sin_stock INTEGER NOT NULL DEFAULT 0 CHECK (sin_stock IN (0, 1));
UPDATE productos SET sin_stock = 1 WHERE sector = 'cocina' AND nombre LIKE 'Menú buffet%';

-- Categorías: Chipería, Chipitas, Bebidas, Heladería y Otros (la de los que no entran en ninguna; no se desactiva).
ALTER TABLE categorias ADD COLUMN sistema INTEGER NOT NULL DEFAULT 0 CHECK (sistema IN (0, 1));
INSERT INTO categorias (id, nombre, activo, orden)
SELECT x.id, x.nombre, 1, x.orden FROM (
  SELECT 'cat-chiperia' AS id, 'Chipería' AS nombre, -5 AS orden UNION ALL
  SELECT 'cat-chipitas', 'Chipitas', -4 UNION ALL
  SELECT 'cat-bebidas', 'Bebidas', -3 UNION ALL
  SELECT 'cat-heladeria', 'Heladería', -2 UNION ALL
  SELECT 'cat-otros', 'Otros', 1000
) x WHERE NOT EXISTS (SELECT 1 FROM categorias c WHERE lower(c.nombre) = lower(x.nombre));
UPDATE categorias SET sistema = 1, activo = 1 WHERE lower(nombre) = 'otros';
UPDATE productos SET categoria_id = (SELECT id FROM categorias WHERE lower(nombre) = lower('Chipería') LIMIT 1)
 WHERE categoria_id IS NULL AND sector = 'chiperia';
UPDATE productos SET categoria_id = (SELECT id FROM categorias WHERE lower(nombre) = 'chipitas' LIMIT 1)
 WHERE categoria_id IS NULL AND sector = 'chipitas';
UPDATE productos SET categoria_id = (SELECT id FROM categorias WHERE lower(nombre) = 'otros' LIMIT 1)
 WHERE categoria_id IS NULL;

-- Modo super-administrador (Mati, 2026-11-17): el administrador lo activa en Configuración → Ajustes avanzados con su
-- contraseña, por un rato y solo en esa sesión. Por ahora habilita crear y borrar almacenes.
ALTER TABLE sesiones ADD COLUMN super_hasta TEXT;
`,PE=`-- La materia prima de Chipería que entra con una compra crea su lote de materia prima (E01) sola, sin cargarlo dos
-- veces. El lote recuerda de qué producto y de qué compra vino; cuando una amasada lo usa, lo usado sale del depósito
-- Materia prima.
ALTER TABLE lotes_mp ADD COLUMN producto_id TEXT REFERENCES productos(id);
ALTER TABLE lotes_mp ADD COLUMN compra_id TEXT REFERENCES compras(id);
CREATE INDEX lotes_mp_compra ON lotes_mp(compra_id);

-- Vencimiento del producto comprado (el del envase), para el lote de materia prima.
ALTER TABLE compra_items ADD COLUMN vencimiento TEXT;

-- Lo que una amasada usa de la materia prima (tipo 'produccion', en Materia prima, con cantidad negativa) no se frena
-- aunque el depósito no alcance, igual que las ventas de caja: lo que se usó ya se usó. El saldo del lote ya lo controla
-- lote_chipa_mp_sin_saldo_negativo.
DROP TRIGGER movimientos_sin_stock_negativo;
CREATE TRIGGER movimientos_sin_stock_negativo
BEFORE INSERT ON movimientos
WHEN NEW.cantidad < 0 AND NEW.tipo <> 'venta' AND NOT (NEW.tipo = 'produccion' AND NEW.deposito_id = 'materia_prima') AND (
  (SELECT COALESCE(SUM(cantidad), 0) FROM movimientos
     WHERE sector = NEW.sector AND producto_id = NEW.producto_id AND deposito_id = NEW.deposito_id) + NEW.cantidad < 0
  OR (NEW.lote IS NOT NULL AND
     (SELECT COALESCE(SUM(cantidad), 0) FROM movimientos
        WHERE sector = NEW.sector AND producto_id = NEW.producto_id AND deposito_id = NEW.deposito_id AND lote = NEW.lote) + NEW.cantidad < 0)
)
BEGIN
  SELECT RAISE(ABORT, 'STOCK_INSUFICIENTE');
END;
`,$E=`-- Categorías de productos nuevas (Mati, 2026-11-21). Reemplazan a Chipería, Chipitas y Heladería:
--   1. Chipas y bocaditos: todo lo que se consume en el frente (chipas, empanadas, sándwiches, croquetes…).
--   2. Chipa Sticks: los chipa sticks y sus variantes (producto empaquetado con código). Era «Chipitas».
--   3. Buffet: el buffet del comedor y los postres.
--   4. Panificados: los panes.
--   5. Materia prima: lo que se usa para elaborar (aceite, harina, carne, almidón, leche, queso…).
--   6. Bebidas: agua, gaseosas, vino, yogur… (ya existía).
--   7. Amandau: los productos de la franquicia Amandau (helados, cucuruchos…). Era «Heladería».
--   8. Otros: lo que no entra en ninguna (ya existía; no se desactiva).

-- 1) Las que faltan (si ya hay una con ese nombre, se usa esa).
-- Una sentencia por categoría: D1 no acepta más de 5 SELECT unidos con UNION.
INSERT INTO categorias (id, nombre, activo, orden) SELECT 'cat-bocaditos', 'Chipas y bocaditos', 1, 0
 WHERE NOT EXISTS (SELECT 1 FROM categorias WHERE lower(nombre) = lower('Chipas y bocaditos'));
INSERT INTO categorias (id, nombre, activo, orden) SELECT 'cat-sticks', 'Chipa Sticks', 1, 0
 WHERE NOT EXISTS (SELECT 1 FROM categorias WHERE lower(nombre) = lower('Chipa Sticks'));
INSERT INTO categorias (id, nombre, activo, orden) SELECT 'cat-buffet', 'Buffet', 1, 0
 WHERE NOT EXISTS (SELECT 1 FROM categorias WHERE lower(nombre) = lower('Buffet'));
INSERT INTO categorias (id, nombre, activo, orden) SELECT 'cat-panificados', 'Panificados', 1, 0
 WHERE NOT EXISTS (SELECT 1 FROM categorias WHERE lower(nombre) = lower('Panificados'));
INSERT INTO categorias (id, nombre, activo, orden) SELECT 'cat-materia-prima', 'Materia prima', 1, 0
 WHERE NOT EXISTS (SELECT 1 FROM categorias WHERE lower(nombre) = lower('Materia prima'));
INSERT INTO categorias (id, nombre, activo, orden) SELECT 'cat-bebidas', 'Bebidas', 1, 0
 WHERE NOT EXISTS (SELECT 1 FROM categorias WHERE lower(nombre) = lower('Bebidas'));
INSERT INTO categorias (id, nombre, activo, orden) SELECT 'cat-amandau', 'Amandau', 1, 0
 WHERE NOT EXISTS (SELECT 1 FROM categorias WHERE lower(nombre) = lower('Amandau'));

UPDATE categorias SET activo = 1, orden = CASE lower(nombre)
  WHEN 'chipas y bocaditos' THEN 1 WHEN 'chipa sticks' THEN 2 WHEN 'buffet' THEN 3 WHEN 'panificados' THEN 4
  WHEN 'materia prima' THEN 5 WHEN 'bebidas' THEN 6 WHEN 'amandau' THEN 7 END
 WHERE lower(nombre) IN ('chipas y bocaditos', 'chipa sticks', 'buffet', 'panificados', 'materia prima', 'bebidas', 'amandau');

-- 2) Qué sectores compran cada una: lo que tenía la vieja pasa a la nueva. La materia prima estaba en «Otros», así que
--    quien compraba «Otros» ahora también compra «Materia prima» (y sigue con «Otros»).
INSERT OR IGNORE INTO categorias_sectores (categoria_id, sector)
SELECT n.id, x.sector
  FROM categorias_sectores x
  JOIN categorias v ON v.id = x.categoria_id
  JOIN categorias n ON lower(n.nombre) = CASE lower(v.nombre)
    WHEN 'chipería' THEN 'chipas y bocaditos' WHEN 'chipitas' THEN 'chipa sticks'
    WHEN 'heladería' THEN 'amandau' WHEN 'otros' THEN 'materia prima' END;

-- 3) Cada producto a su categoría. Solo se tocan los que estaban en las categorías de antes (Chipería, Chipitas,
--    Bebidas, Heladería, Otros) o sin categoría: si alguien armó una categoría propia, sus productos se quedan ahí.
UPDATE productos SET categoria_id = (
  SELECT id FROM categorias WHERE lower(nombre) = (
    SELECT CASE
      WHEN productos.tipo = 'materia_prima' THEN 'materia prima'
      WHEN vieja = 'heladería' OR productos.nombre LIKE '%helado%' OR productos.nombre LIKE '%cucurucho%'
        OR productos.nombre LIKE '%amandau%' THEN 'amandau'
      WHEN vieja = 'chipitas' OR (productos.sector = 'chipitas' AND productos.tipo = 'elaborado')
        OR productos.nombre LIKE '%stick%' THEN 'chipa sticks'
      WHEN productos.sin_stock = 1 OR productos.nombre LIKE '%buffet%' OR productos.nombre LIKE '%postre%' THEN 'buffet'
      WHEN vieja = 'bebidas' OR productos.nombre LIKE '%gaseosa%' OR productos.nombre LIKE '%agua %'
        OR productos.nombre LIKE 'agua' OR productos.nombre LIKE '%cerveza%' OR productos.nombre LIKE '%vino%'
        OR productos.nombre LIKE '%yogur%' OR productos.nombre LIKE '%jugo%' OR productos.nombre LIKE '%cocido%'
        OR productos.nombre LIKE '%refresco%' OR productos.nombre LIKE '%gatorade%' THEN 'bebidas'
      WHEN productos.sector = 'panaderia' AND productos.tipo = 'elaborado' THEN 'panificados'
      WHEN productos.nombre LIKE 'pan %' OR productos.nombre LIKE 'pan' THEN 'panificados'
      WHEN productos.tipo = 'elaborado' AND productos.sector IN ('chiperia', 'cocina') THEN 'chipas y bocaditos'
      WHEN vieja = 'chipería' THEN 'chipas y bocaditos'
      ELSE 'otros'
    END
    FROM (SELECT lower(nombre) AS vieja FROM categorias WHERE id = productos.categoria_id UNION ALL SELECT NULL LIMIT 1)
  )
  LIMIT 1
)
WHERE categoria_id IS NULL
   OR categoria_id IN (SELECT id FROM categorias WHERE lower(nombre) IN ('chipería', 'chipitas', 'bebidas', 'heladería', 'otros'));

-- 4) Chipería, Chipitas y Heladería ya no existen (no les queda ningún producto).
DELETE FROM categorias_sectores
 WHERE categoria_id IN (SELECT id FROM categorias WHERE lower(nombre) IN ('chipería', 'chipitas', 'heladería'));
DELETE FROM categorias
 WHERE lower(nombre) IN ('chipería', 'chipitas', 'heladería')
   AND NOT EXISTS (SELECT 1 FROM productos p WHERE p.categoria_id = categorias.id);
`,WE=`-- «Minutas» (Mati, 2026-11-21): subcategoría dentro de «Chipas y bocaditos» para las comidas rápidas que se hacen al
-- momento (hamburguesa, sándwiches, pollo frito; milanesa o lomito si se agregan). Solo se tocan los productos del
-- catálogo que siguen en esa categoría y sin subcategoría: si el administrador ya les puso otra, se respeta.
UPDATE productos SET subcategoria = 'Minutas'
 WHERE subcategoria = ''
   AND categoria_id IN (SELECT id FROM categorias WHERE lower(nombre) = lower('Chipas y bocaditos'))
   AND nombre IN ('Hamburguesa', 'Sándwich de milanesa', 'Sándwich de pollo', 'Sándwich de JyQ', 'Sándwich de verdura',
                  'Pollo muslo (frito)');
`,BE=`-- Depósitos por tipo (Mati, 2026-11-21, tercera vuelta). Arriba de la pantalla van los TIPOS de depósito y, en cada
-- uno, la lista de sus depósitos:
--   - Venta directa (tipo 'venta'): Venta frente y Venta comedor. Las ventas de cada caja descuentan de ahí. Qué
--     productos entran en cada uno lo dicen las categorías de producto (tabla deposito_categorias).
--   - Depósito frío (tipo 'almacen' en la base): varios, cada uno con su stock. Puede tener una máquina vinculada
--     (heladera, freezer) para ver su última temperatura. «Frío» no obliga a que sea una cámara ni a tener máquina.
--     «Materia prima» deja de ser un tipo aparte: es un depósito frío más, fijo (las compras de materia prima entran
--     ahí y la producción la consume de ahí), al que se le puede cambiar el nombre.
--   - Sucursal: no tiene stock; solo se registra lo que se le envió (tabla sucursales, sin cambios).
-- El super-administrador crea y borra depósitos fríos y sucursales.
-- Nada de stock se mueve: los ids de los depósitos siguen iguales.

-- Máquina vinculada (opcional) a un depósito frío.
ALTER TABLE depositos ADD COLUMN maquina_id TEXT REFERENCES maquinas(id);

-- Categorías que admite cada depósito de venta directa.
CREATE TABLE deposito_categorias (
  deposito_id TEXT NOT NULL REFERENCES depositos(id),
  categoria_id TEXT NOT NULL REFERENCES categorias(id),
  PRIMARY KEY (deposito_id, categoria_id)
);

-- Venta frente: lo del mostrador y las bebidas (todo menos el buffet y la materia prima).
INSERT INTO deposito_categorias (deposito_id, categoria_id)
SELECT 'venta', id FROM categorias
 WHERE lower(nombre) IN (lower('Chipas y bocaditos'), lower('Chipa Sticks'), lower('Panificados'), lower('Bebidas'), lower('Amandau'), lower('Otros'))
   AND EXISTS (SELECT 1 FROM depositos WHERE id = 'venta');
-- Venta comedor: buffet por kilo, postres y bebidas.
INSERT INTO deposito_categorias (deposito_id, categoria_id)
SELECT 'comedor', id FROM categorias
 WHERE lower(nombre) IN (lower('Buffet'), lower('Bebidas'))
   AND EXISTS (SELECT 1 FROM depositos WHERE id = 'comedor');

-- «Frío» era el nombre del tipo: el depósito pasa a llamarse «Cámara 1» (si nadie le cambió el nombre).
UPDATE depositos SET nombre = 'Cámara 1', descripcion = '' WHERE id = 'frio' AND nombre = 'Frío' AND borrado_en IS NULL
   AND NOT EXISTS (SELECT 1 FROM depositos WHERE lower(nombre) = lower('Cámara 1'));
UPDATE depositos SET descripcion = '' WHERE id = 'frio' AND descripcion = 'Almacén en frío.';
UPDATE depositos SET descripcion = 'Lo comprado para producir (queso, harina…). Las compras de materia prima entran acá y la producción la usa de acá.'
 WHERE id = 'materia_prima';
`,XE=`-- Factura preimpresa de Chipa Tía (M12): la hoja trae «Dirección» del cliente.
ALTER TABLE ventas ADD COLUMN cliente_direccion TEXT NOT NULL DEFAULT '';
`,xE=`-- Qué categorías compra cada sector (Mati, 2026-11-21). El administrador y el supervisor compran todo; el cajero no compra.
--   Chipería:        Chipas y bocaditos, Materia prima, Bebidas, Otros
--   Chipitas:        Chipa Sticks, Materia prima, Otros
--   Panadería:       Panificados, Materia prima, Otros
--   Cocina y buffet: Buffet, Bebidas, Otros
-- Amandau no la compra ningún sector (será de un rol futuro). Solo se tocan estas categorías (por nombre): las que haya
-- creado el administrador quedan como están. Después se cambia en Catálogos → Categorías.
DELETE FROM categorias_sectores WHERE categoria_id IN (
  SELECT id FROM categorias WHERE lower(nombre) IN (
    'chipas y bocaditos', 'chipa sticks', 'buffet', 'panificados', 'materia prima', 'bebidas', 'amandau', 'otros'));

INSERT OR IGNORE INTO categorias_sectores (categoria_id, sector)
SELECT c.id, x.sector FROM categorias c JOIN (
  SELECT 'chiperia' AS sector, 'chipas y bocaditos' AS categoria UNION ALL
  SELECT 'chiperia', 'materia prima' UNION ALL
  SELECT 'chiperia', 'bebidas' UNION ALL
  SELECT 'chiperia', 'otros' UNION ALL
  SELECT 'chipitas', 'chipa sticks'
) x ON lower(c.nombre) = x.categoria;
INSERT OR IGNORE INTO categorias_sectores (categoria_id, sector)
SELECT c.id, x.sector FROM categorias c JOIN (
  SELECT 'chipitas' AS sector, 'materia prima' AS categoria UNION ALL
  SELECT 'chipitas', 'otros' UNION ALL
  SELECT 'panaderia', 'panificados' UNION ALL
  SELECT 'panaderia', 'materia prima' UNION ALL
  SELECT 'panaderia', 'otros'
) x ON lower(c.nombre) = x.categoria;
INSERT OR IGNORE INTO categorias_sectores (categoria_id, sector)
SELECT c.id, x.sector FROM categorias c JOIN (
  SELECT 'cocina' AS sector, 'buffet' AS categoria UNION ALL
  SELECT 'cocina', 'bebidas' UNION ALL
  SELECT 'cocina', 'otros'
) x ON lower(c.nombre) = x.categoria;
`,VE=`-- Pagos en varias partes (pagos híbridos): una factura se paga, en un mismo registro, con partes de distintos medios.
-- Ejemplo: 1.300.000 en cheque del Banco Regional + 145.000 en cheque del Continental + 115.000 en efectivo.

-- 1) Pagos a proveedores: cada parte es una fila de pagos_proveedor (así los reportes por medio siguen igual).
-- Las partes cargadas juntas comparten \`registro\`; el cheque guarda su banco y su número.
ALTER TABLE pagos_proveedor ADD COLUMN banco TEXT NOT NULL DEFAULT '';
ALTER TABLE pagos_proveedor ADD COLUMN cheque_numero TEXT NOT NULL DEFAULT '';
ALTER TABLE pagos_proveedor ADD COLUMN registro TEXT;
UPDATE pagos_proveedor SET registro = id WHERE registro IS NULL;
CREATE INDEX pagos_proveedor_registro ON pagos_proveedor(registro);

-- 2) Ventas: cómo se cobró cada venta, parte por parte. \`ventas.medio\` queda como el medio principal (la parte más
-- grande) para lo que ya lo muestra; los totales por medio salen de esta tabla.
CREATE TABLE venta_pagos (
  id TEXT PRIMARY KEY,
  venta_id TEXT NOT NULL REFERENCES ventas(id),
  orden INTEGER NOT NULL DEFAULT 0,
  medio TEXT NOT NULL CHECK (medio IN ('efectivo', 'transferencia', 'tarjeta', 'qr', 'cheque')),
  importe INTEGER NOT NULL CHECK (importe > 0),
  banco TEXT NOT NULL DEFAULT '',
  cheque_numero TEXT NOT NULL DEFAULT ''
);
CREATE INDEX venta_pagos_venta ON venta_pagos(venta_id);

-- Las ventas que ya existen se cobraron con un solo medio: una parte por el total.
INSERT INTO venta_pagos (id, venta_id, orden, medio, importe)
SELECT id || '-p0', id, 0, medio, total FROM ventas WHERE total > 0;
`,zE=`-- Rol Caja Comedor (Mati, 2026-11-21): vende y factura como el cajero, pero en su propia caja, y lo que vende sale del
-- depósito Venta comedor. Sin mesas ni pesaje por ahora.

-- 1) Rol nuevo. SQLite no deja cambiar un CHECK: \`usuarios\` se rehace igual que en 0009 (ver ahí por qué en este orden).
PRAGMA defer_foreign_keys = true;

CREATE TABLE usuarios_copia AS SELECT rowid AS fila, * FROM usuarios;

DROP TABLE usuarios;

CREATE TABLE usuarios (
  id TEXT PRIMARY KEY,
  nombre TEXT NOT NULL,
  usuario TEXT NOT NULL UNIQUE,
  clave_hash TEXT NOT NULL,
  rol TEXT NOT NULL CHECK (rol IN ('chiperia', 'chipitas', 'panaderia', 'cocina', 'supervisor', 'cajero', 'caja_comedor', 'admin')),
  activo INTEGER NOT NULL DEFAULT 1,
  debe_cambiar_clave INTEGER NOT NULL DEFAULT 0,
  creado_en TEXT NOT NULL,
  borrado_en TEXT
);

INSERT INTO usuarios (id, nombre, usuario, clave_hash, rol, activo, debe_cambiar_clave, creado_en, borrado_en)
SELECT id, nombre, usuario, clave_hash, rol, activo, debe_cambiar_clave, creado_en, borrado_en FROM usuarios_copia ORDER BY fila;

DROP TABLE usuarios_copia;

-- 2) Dos cajas: la del frente (la de siempre) y la del comedor. Como mucho una abierta de cada una.
ALTER TABLE cajas ADD COLUMN punto TEXT NOT NULL DEFAULT 'frente' CHECK (punto IN ('frente', 'comedor'));

DROP INDEX cajas_una_abierta;

CREATE UNIQUE INDEX cajas_una_abierta_por_punto ON cajas(punto) WHERE cerrada_en IS NULL;
`,kE=`-- La materia prima no es un depósito (Mati, 2026-11-23). Lo comprado para producir (queso, harina) sigue guardado con
-- el id \`materia_prima\`, así no se pierde nada de lo comprado ni de lo que consumió la producción, pero ya no aparece
-- en Depósitos ni se puede elegir para transferir, sacar a la venta o enviar: solo lo mueven las compras y la producción.

-- Si alguien había pasado a «Materia prima» algo que no es materia prima (ej.: chipas ya hechas), vuelve a un depósito
-- frío (Cámara 1, o el primero que haya) con una transferencia que queda en el historial. Primero la salida.
INSERT INTO movimientos (id, sector, producto_id, deposito_id, lote, tipo, cantidad, motivo, usuario_id, fecha, dia)
SELECT 'mig23-' || lower(hex(randomblob(8))), s.sector, s.producto_id,
       CASE d.paso WHEN 1 THEN 'materia_prima' ELSE s.destino END, s.lote, 'transferencia',
       CASE d.paso WHEN 1 THEN -s.total ELSE s.total END,
       'De «Materia prima» a «' || s.destino_nombre || '» (la materia prima ya no es un depósito)',
       (SELECT id FROM usuarios WHERE rol = 'admin' ORDER BY creado_en LIMIT 1),
       strftime('%Y-%m-%dT%H:%M:%fZ', 'now'), date('now', '-3 hours')
  FROM (SELECT m.sector, m.producto_id, m.lote, SUM(m.cantidad) AS total, f.id AS destino, f.nombre AS destino_nombre
          FROM movimientos m
          JOIN productos p ON p.id = m.producto_id
          JOIN (SELECT id, nombre FROM depositos WHERE tipo = 'almacen' AND activo = 1 AND borrado_en IS NULL AND id <> 'materia_prima'
                 ORDER BY id = 'frio' DESC, orden LIMIT 1) f
         WHERE m.deposito_id = 'materia_prima' AND p.tipo <> 'materia_prima'
         GROUP BY m.sector, m.producto_id, m.lote HAVING SUM(m.cantidad) > 0) s
  CROSS JOIN (SELECT 1 AS paso UNION ALL SELECT 2) d
 ORDER BY s.producto_id, s.lote, d.paso;

UPDATE depositos SET nombre = 'Stock de materia prima',
       descripcion = 'Lo comprado para producir. No es un depósito: entra con las compras y sale con la producción.'
 WHERE id = 'materia_prima';
`,GE=`-- Planilla RE-09.10 «Registro de Limpieza: Transporte y Mantenimiento» (fotos de Mati, 2026-11-23), que faltaba.
-- Cada fila es un día del móvil; se marca con X lo hecho o con - si no se hizo nada. El N° es el del móvil
-- (chofer y ayudante van en el comentario). La pueden cargar todos los sectores, como el sanitario.
INSERT OR IGNORE INTO areas_limpieza (id, nombre, codigo, activo, orden) VALUES ('transporte', 'Transporte y mantenimiento', 'RE-09.10', 1, 10);
INSERT OR IGNORE INTO areas_sectores (area_id, sector) VALUES ('transporte', 'chiperia');
INSERT OR IGNORE INTO areas_sectores (area_id, sector) VALUES ('transporte', 'chipitas');
INSERT OR IGNORE INTO areas_sectores (area_id, sector) VALUES ('transporte', 'panaderia');
INSERT OR IGNORE INTO areas_sectores (area_id, sector) VALUES ('transporte', 'cocina');
INSERT OR IGNORE INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-transporte-01', 'transporte', 'Limpieza diaria / superficial', 1, 1, 0);
INSERT OR IGNORE INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-transporte-02', 'transporte', 'Limpieza profunda', 1, 1, 1);
INSERT OR IGNORE INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden) VALUES ('tarea-transporte-03', 'transporte', 'Mantenimiento', 1, 1, 2);
`,YE=`-- Tres talonarios de factura (Mati, 2026-11-24): Chipa Tía (frente), Chipa Tía Comedor y ChipaSticks, cada uno con su
-- timbrado y su numeración; y factura también para los envíos a sucursal. SQLite no deja cambiar un UNIQUE ni hacer
-- NULL una columna: \`facturas\` se rehace (igual que \`usuarios\` en 0022). Lo ya facturado era del talonario Comedor
-- (timbrado 18980642, 001-002), el único que había.
PRAGMA defer_foreign_keys = true;

CREATE TABLE facturas_copia AS SELECT rowid AS fila, * FROM facturas;

DROP TABLE facturas;

CREATE TABLE facturas (
  id TEXT PRIMARY KEY,
  talonario TEXT NOT NULL DEFAULT 'comedor' CHECK (talonario IN ('frente', 'comedor', 'chipasticks')),
  -- Una factura es de una venta o de un envío a sucursal (los movimientos con ese envio_id), nunca de los dos.
  venta_id TEXT UNIQUE REFERENCES ventas(id),
  envio_id TEXT UNIQUE,
  prefijo TEXT NOT NULL,
  numero INTEGER NOT NULL,
  timbrado TEXT NOT NULL DEFAULT '',
  usuario_id TEXT NOT NULL REFERENCES usuarios(id),
  fecha TEXT NOT NULL,
  impresiones INTEGER NOT NULL DEFAULT 1,
  anulada_en TEXT,
  CHECK ((venta_id IS NULL) <> (envio_id IS NULL)),
  UNIQUE (talonario, prefijo, numero)
);

INSERT INTO facturas (id, talonario, venta_id, envio_id, prefijo, numero, timbrado, usuario_id, fecha, impresiones, anulada_en)
SELECT id, 'comedor', venta_id, NULL, prefijo, numero, timbrado, usuario_id, fecha, impresiones, anulada_en FROM facturas_copia ORDER BY fila;

DROP TABLE facturas_copia;
`,KE=`-- Una planilla de limpieza mal cargada no se borra: el supervisor o el administrador la anula con un motivo
-- (Mati, 2026-11-23). Queda en el historial como anulada y deja de contar para el visto bueno, los reportes y
-- las alertas de áreas sin limpiar.
ALTER TABLE limpiezas ADD COLUMN anulada_por TEXT REFERENCES usuarios(id);
ALTER TABLE limpiezas ADD COLUMN anulada_en TEXT;
ALTER TABLE limpiezas ADD COLUMN motivo_anulacion TEXT;
`,JE=`-- Un solo número para la materia prima (revisión 2026-11-30, C2). Los lotes de materia prima cargados a mano en Lotes
-- no sumaban al stock de materia prima (solo los que entraban con una compra), así que Lotes, Depósitos y Reportes
-- daban números distintos. Desde ahora un lote cargado a mano cuyo insumo es un producto de materia prima suma al
-- stock (como una compra) y lo que usa la amasada sale de ahí. Acá se hace lo mismo con los lotes que ya estaban.

-- 1) Lo que entró con cada lote cargado a mano (insumo con el mismo nombre que un producto de materia prima).
INSERT INTO movimientos (id, sector, producto_id, lote, tipo, cantidad, deposito_id, motivo, usuario_id, fecha, dia)
SELECT 'mig27-' || lower(hex(randomblob(8))), p.sector, p.id, NULLIF(l.numero_lote, ''), 'stock_inicial', l.cantidad,
       'materia_prima', 'Lote de materia prima de ' || l.proveedor, l.usuario_id, l.creado_en, l.fecha_ingreso
  FROM lotes_mp l
  JOIN productos p ON p.id = (SELECT x.id FROM productos x
                               WHERE x.tipo = 'materia_prima' AND lower(trim(x.nombre)) = lower(trim(l.insumo))
                               ORDER BY x.activo DESC, x.orden, x.nombre LIMIT 1)
 WHERE l.producto_id IS NULL AND l.compra_id IS NULL;

-- 2) Lo que ya usaron las amasadas de esos lotes.
INSERT INTO movimientos (id, sector, producto_id, lote, tipo, cantidad, deposito_id, motivo, produccion_id, usuario_id, fecha, dia)
SELECT 'mig27-' || lower(hex(randomblob(8))), p.sector, p.id, NULLIF(l.numero_lote, ''), 'produccion', -r.cantidad,
       'materia_prima', 'Usado en la amasada ' || lc.codigo, lc.produccion_id,
       COALESCE(pr.usuario_id, l.usuario_id), COALESCE(pr.fecha, l.creado_en), COALESCE(pr.dia, lc.dia)
  FROM lote_chipa_mp r
  JOIN lotes_mp l ON l.id = r.lote_mp_id
  JOIN lotes_chipa lc ON lc.id = r.lote_chipa_id
  LEFT JOIN producciones pr ON pr.id = lc.produccion_id
  JOIN productos p ON p.id = (SELECT x.id FROM productos x
                               WHERE x.tipo = 'materia_prima' AND lower(trim(x.nombre)) = lower(trim(l.insumo))
                               ORDER BY x.activo DESC, x.orden, x.nombre LIMIT 1)
 WHERE l.producto_id IS NULL AND l.compra_id IS NULL AND r.cantidad > 0;

-- 3) Los lotes quedan atados a su producto (así sus próximos usos también salen del stock).
UPDATE lotes_mp
   SET producto_id = (SELECT x.id FROM productos x
                       WHERE x.tipo = 'materia_prima' AND lower(trim(x.nombre)) = lower(trim(lotes_mp.insumo))
                       ORDER BY x.activo DESC, x.orden, x.nombre LIMIT 1)
 WHERE producto_id IS NULL AND compra_id IS NULL;

-- 4) No es un depósito: en el historial y en Reportes se ve simplemente como «Materia prima».
UPDATE depositos SET nombre = 'Materia prima' WHERE id = 'materia_prima';
`,QE=`-- Caja del comedor: mesas y pesaje (acordado con Mati). Buffet por kilo, autoservicio, sin mozos ni comandas: la caja del
-- comedor pesa cada plato (de uno de los tres productos por kilo: Buffet general, Buffet Asados o Ensaladas) y lo carga a la mesa, suma lo que se vende por unidad (gaseosas, jugos, postres) y al cobrar
-- cada uno paga lo suyo o todo junto. Al completar el total queda UNA venta con todos los renglones (cada plato con su
-- peso y su monto) y una factura por mesa. Las mesas las crea el super-administrador.
-- También: motivo del descuento de una venta y motivo al anular un movimiento de caja (revisión 2026-11-30, I10 e I12).

-- 1) Mesas del comedor. Se desactivan, no se borran (quedan en las ventas viejas).
CREATE TABLE mesas (
  id TEXT PRIMARY KEY,
  nombre TEXT NOT NULL,
  orden INTEGER NOT NULL DEFAULT 0,
  activa INTEGER NOT NULL DEFAULT 1 CHECK (activa IN (0, 1)),
  creada_en TEXT NOT NULL
);
CREATE UNIQUE INDEX mesas_nombre ON mesas(lower(nombre));

-- 2) Cuenta de una mesa: se abre con el primer plato y se cierra al cobrar todo (queda la venta) o al liberarla vacía.
-- Como mucho una abierta por mesa. Va atada a la caja del comedor abierta: no se cierra la caja con cuentas abiertas.
CREATE TABLE mesa_cuentas (
  id TEXT PRIMARY KEY,
  mesa_id TEXT NOT NULL REFERENCES mesas(id),
  caja_id TEXT NOT NULL REFERENCES cajas(id),
  abierta_por TEXT NOT NULL REFERENCES usuarios(id),
  abierta_en TEXT NOT NULL,
  cerrada_en TEXT,
  estado TEXT NOT NULL DEFAULT 'abierta' CHECK (estado IN ('abierta', 'cobrada', 'liberada')),
  venta_id TEXT REFERENCES ventas(id)
);
CREATE UNIQUE INDEX mesa_cuentas_una_abierta ON mesa_cuentas(mesa_id) WHERE cerrada_en IS NULL;
CREATE INDEX mesa_cuentas_caja ON mesa_cuentas(caja_id);
CREATE INDEX mesa_cuentas_venta ON mesa_cuentas(venta_id);

-- 3) Renglones de la cuenta: un plato pesado (producto por kilo, peso en gramos, precio del kilo en ese momento y monto)
-- o un producto por unidad (cantidad y precio). El peso es el que escribe la caja: la balanza ya descuenta el plato con
-- su tara (Mati, 10/12), así que el sistema no resta nada. \`comensal\`: de quién es (vacío = de la mesa, sin asignar).
CREATE TABLE mesa_items (
  id TEXT PRIMARY KEY,
  cuenta_id TEXT NOT NULL REFERENCES mesa_cuentas(id),
  orden INTEGER NOT NULL DEFAULT 0,
  producto_id TEXT NOT NULL REFERENCES productos(id),
  nombre TEXT NOT NULL,
  cantidad INTEGER NOT NULL CHECK (cantidad > 0),
  peso_gramos INTEGER CHECK (peso_gramos IS NULL OR peso_gramos > 0),
  precio_unitario INTEGER NOT NULL CHECK (precio_unitario >= 0),
  subtotal INTEGER NOT NULL CHECK (subtotal >= 0),
  iva INTEGER NOT NULL CHECK (iva IN (0, 5, 10)),
  comensal TEXT NOT NULL DEFAULT '',
  usuario_id TEXT NOT NULL REFERENCES usuarios(id),
  fecha TEXT NOT NULL,
  quitado_por TEXT REFERENCES usuarios(id),
  quitado_en TEXT
);
CREATE INDEX mesa_items_cuenta ON mesa_items(cuenta_id);

-- 4) Pagos parciales de la cuenta («cada uno lo suyo»). Cada fila es una parte (medio e importe); las partes de un
-- mismo pago comparten \`registro\`. \`comensal\` vacío = lo que falta de la mesa (todo junto). Al completar el total pasan
-- a ser las partes de cobro de la venta (venta_pagos).
CREATE TABLE mesa_pagos (
  id TEXT PRIMARY KEY,
  cuenta_id TEXT NOT NULL REFERENCES mesa_cuentas(id),
  registro TEXT NOT NULL,
  orden INTEGER NOT NULL DEFAULT 0,
  comensal TEXT NOT NULL DEFAULT '',
  medio TEXT NOT NULL CHECK (medio IN ('efectivo', 'transferencia', 'tarjeta', 'qr', 'cheque')),
  importe INTEGER NOT NULL CHECK (importe > 0),
  banco TEXT NOT NULL DEFAULT '',
  cheque_numero TEXT NOT NULL DEFAULT '',
  recibido INTEGER,
  usuario_id TEXT NOT NULL REFERENCES usuarios(id),
  fecha TEXT NOT NULL,
  anulado_por TEXT REFERENCES usuarios(id),
  anulado_en TEXT,
  motivo_anulacion TEXT
);
CREATE INDEX mesa_pagos_cuenta ON mesa_pagos(cuenta_id);

-- Nada se carga en una cuenta ya cerrada (dos cobros a la vez: el segundo se frena entero).
CREATE TRIGGER mesa_items_cuenta_abierta BEFORE INSERT ON mesa_items
WHEN (SELECT cerrada_en FROM mesa_cuentas WHERE id = NEW.cuenta_id) IS NOT NULL
BEGIN SELECT RAISE(ABORT, 'MESA_CERRADA'); END;

CREATE TRIGGER mesa_pagos_cuenta_abierta BEFORE INSERT ON mesa_pagos
WHEN (SELECT cerrada_en FROM mesa_cuentas WHERE id = NEW.cuenta_id) IS NOT NULL
BEGIN SELECT RAISE(ABORT, 'MESA_CERRADA'); END;

-- 5) La venta guarda el peso de cada plato y de quién era; el descuento, su motivo.
ALTER TABLE venta_items ADD COLUMN peso_gramos INTEGER;
ALTER TABLE venta_items ADD COLUMN comensal TEXT NOT NULL DEFAULT '';
ALTER TABLE ventas ADD COLUMN motivo_descuento TEXT NOT NULL DEFAULT '';

-- 6) Anular un movimiento de caja pide motivo.
ALTER TABLE caja_movimientos ADD COLUMN motivo_anulacion TEXT;

-- 7) Productos por kilo del comedor (Mati, 10/12): se pesan tres cosas, cada una con su precio del kilo, que es su
-- precio de venta (se cambia en Productos). La marca \`por_kilo\` es la que usa el sistema para saber que se cobran
-- pesando el plato (y no por unidad): no alcanza con «kg + Buffet + sin stock», porque puede haber un producto del
-- buffet en kg que se vende por unidad. Sin stock (solo registran lo vendido), categoría Buffet, de Cocina y buffet.
ALTER TABLE productos ADD COLUMN por_kilo INTEGER NOT NULL DEFAULT 0 CHECK (por_kilo IN (0, 1));
INSERT OR IGNORE INTO productos (id, sector, nombre, unidad, activo, orden, categoria_id, sin_stock, precio_venta, iva, codigo, tipo, subcategoria, por_kilo)
SELECT x.id, 'cocina', x.nombre, 'kg', 1, x.orden, (SELECT id FROM categorias WHERE lower(nombre) = 'buffet' ORDER BY orden LIMIT 1), 1, x.precio, 10, '', 'elaborado', '', 1
  FROM (SELECT 'prod-kilo-buffet' AS id, 'Buffet general' AS nombre, 75000 AS precio, 1 AS orden
        UNION ALL SELECT 'prod-kilo-asados', 'Buffet Asados', 110000, 2
        UNION ALL SELECT 'prod-kilo-ensaladas', 'Ensaladas', 40000, 3) x;
`,ZE=`-- Cinco roles (Mati, 2026-12-18): Dev, Admin, Supervisor, Vendedor y Productor. Los tres primeros tienen alcance global;
-- Vendedor y Productor, un alcance limitado a lo que tienen permitido (uno o varios):
-- - Vendedor: las cajas en las que vende (frente, comedor). Con el comedor maneja también mesas y pesaje.
-- - Productor: los sectores en los que trabaja (chiperia, chipitas, panaderia, cocina).
-- Dev reemplaza al modo super-administrador: tiene siempre lo que antes el administrador activaba por 30 minutos.
-- Los usuarios que ya existen pasan solos: cada sector a Productor de ese sector, cajero a Vendedor del frente y caja del
-- comedor a Vendedor del comedor.

-- 1) Roles nuevos. SQLite no deja cambiar un CHECK: \`usuarios\` se rehace igual que en 0009 (ver ahí por qué en este orden).
PRAGMA defer_foreign_keys = true;

CREATE TABLE usuarios_copia AS SELECT rowid AS fila, * FROM usuarios;

DROP TABLE usuarios;

CREATE TABLE usuarios (
  id TEXT PRIMARY KEY,
  nombre TEXT NOT NULL,
  usuario TEXT NOT NULL UNIQUE,
  clave_hash TEXT NOT NULL,
  rol TEXT NOT NULL CHECK (rol IN ('dev', 'admin', 'supervisor', 'vendedor', 'productor')),
  activo INTEGER NOT NULL DEFAULT 1,
  debe_cambiar_clave INTEGER NOT NULL DEFAULT 0,
  creado_en TEXT NOT NULL,
  borrado_en TEXT
);

INSERT INTO usuarios (id, nombre, usuario, clave_hash, rol, activo, debe_cambiar_clave, creado_en, borrado_en)
SELECT id, nombre, usuario, clave_hash,
       CASE
         WHEN rol IN ('chiperia', 'chipitas', 'panaderia', 'cocina') THEN 'productor'
         WHEN rol IN ('cajero', 'caja_comedor') THEN 'vendedor'
         ELSE rol
       END,
       activo, debe_cambiar_clave, creado_en, borrado_en
  FROM usuarios_copia ORDER BY fila;

-- 2) Alcance de cada vendedor (cajas) y productor (sectores). Dev, admin y supervisor no tienen filas: ven todo.
CREATE TABLE usuarios_alcance (
  usuario_id TEXT NOT NULL REFERENCES usuarios(id),
  alcance TEXT NOT NULL CHECK (alcance IN ('chiperia', 'chipitas', 'panaderia', 'cocina', 'frente', 'comedor')),
  PRIMARY KEY (usuario_id, alcance)
);

INSERT INTO usuarios_alcance (usuario_id, alcance)
SELECT id, CASE rol WHEN 'cajero' THEN 'frente' WHEN 'caja_comedor' THEN 'comedor' ELSE rol END
  FROM usuarios_copia
 WHERE rol IN ('chiperia', 'chipitas', 'panaderia', 'cocina', 'cajero', 'caja_comedor');

DROP TABLE usuarios_copia;

-- 3) El modo super-administrador ya no existe: lo que habilitaba es del rol Dev.
UPDATE sesiones SET super_hasta = NULL;
`,e_=`-- Categorías separadas y un precio para cada caja (Mati, 2026-12-18).
--
-- 1) Las categorías quedan, en este orden: Materia prima, Chipas, Cocina, Minutas, Postres, Buffet, Bebidas,
--    Panificados, Amandau, Chipa Sticks y Otros. «Chipas y bocaditos» se divide en tres:
--      Chipas:  las chipas y las argollas.
--      Cocina:  asadito, croquetes, empanadas, marineras, mbeju, sopa, fugaza…
--      Minutas: lo que tenía la subcategoría «Minutas» (hamburguesa, sándwiches, pollo frito).
--    Postres es nueva: se llevan ahí los postres que estaban en Buffet (flan, tortas, «3 leches»…).
--    Solo se tocan las categorías del sistema (por nombre): si el administrador armó una propia, queda como está.
--
-- 2) Precio por caja: \`precio_venta\` es el precio de la caja del frente y \`precio_comedor\` el de la caja del comedor.
--    Vacío = esa caja no lo vende. Cada caja descuenta de su depósito (Venta frente o Venta comedor).

-- «Chipas y bocaditos» pasa a llamarse «Chipas» (mantiene su id, sus sectores y sus depósitos).
UPDATE categorias SET nombre = 'Chipas'
 WHERE lower(nombre) = lower('Chipas y bocaditos')
   AND NOT EXISTS (SELECT 1 FROM categorias WHERE lower(nombre) = lower('Chipas'));

INSERT INTO categorias (id, nombre, activo, orden) SELECT 'cat-chipas', 'Chipas', 1, 0
 WHERE NOT EXISTS (SELECT 1 FROM categorias WHERE lower(nombre) = lower('Chipas'));
INSERT INTO categorias (id, nombre, activo, orden) SELECT 'cat-cocina', 'Cocina', 1, 0
 WHERE NOT EXISTS (SELECT 1 FROM categorias WHERE lower(nombre) = lower('Cocina'));
INSERT INTO categorias (id, nombre, activo, orden) SELECT 'cat-minutas', 'Minutas', 1, 0
 WHERE NOT EXISTS (SELECT 1 FROM categorias WHERE lower(nombre) = lower('Minutas'));
INSERT INTO categorias (id, nombre, activo, orden) SELECT 'cat-postres', 'Postres', 1, 0
 WHERE NOT EXISTS (SELECT 1 FROM categorias WHERE lower(nombre) = lower('Postres'));

UPDATE categorias SET activo = 1, orden = CASE lower(nombre)
  WHEN 'materia prima' THEN 1 WHEN 'chipas' THEN 2 WHEN 'cocina' THEN 3 WHEN 'minutas' THEN 4 WHEN 'postres' THEN 5
  WHEN 'buffet' THEN 6 WHEN 'bebidas' THEN 7 WHEN 'panificados' THEN 8 WHEN 'amandau' THEN 9 WHEN 'chipa sticks' THEN 10
  WHEN 'otros' THEN 11 END
 WHERE lower(nombre) IN ('materia prima', 'chipas', 'cocina', 'minutas', 'postres', 'buffet', 'bebidas', 'panificados',
                         'amandau', 'chipa sticks', 'otros');

-- Los sectores que compraban «Chipas y bocaditos» compran también Cocina y Minutas; los que compraban Buffet, Postres.
INSERT OR IGNORE INTO categorias_sectores (categoria_id, sector)
SELECT n.id, x.sector
  FROM categorias_sectores x
  JOIN categorias v ON v.id = x.categoria_id AND lower(v.nombre) = 'chipas'
  JOIN categorias n ON lower(n.nombre) IN ('cocina', 'minutas');
INSERT OR IGNORE INTO categorias_sectores (categoria_id, sector)
SELECT n.id, x.sector
  FROM categorias_sectores x
  JOIN categorias v ON v.id = x.categoria_id AND lower(v.nombre) = 'buffet'
  JOIN categorias n ON lower(n.nombre) = 'postres';

-- Depósitos de venta: Cocina y Minutas entran donde entraba «Chipas y bocaditos» (Venta frente). Postres y Bebidas
-- entran en los dos (Mati: el frente y el comedor venden postres y bebidas).
INSERT OR IGNORE INTO deposito_categorias (deposito_id, categoria_id)
SELECT x.deposito_id, n.id
  FROM deposito_categorias x
  JOIN categorias v ON v.id = x.categoria_id AND lower(v.nombre) = 'chipas'
  JOIN categorias n ON lower(n.nombre) IN ('cocina', 'minutas');
INSERT OR IGNORE INTO deposito_categorias (deposito_id, categoria_id)
SELECT d.id, c.id FROM depositos d JOIN categorias c ON lower(c.nombre) IN ('postres', 'bebidas')
 WHERE d.id IN ('venta', 'comedor');

-- Productos: de «Chipas» salen las minutas y lo de cocina (lo que no es chipa ni argolla).
-- Minutas: las que tenían esa subcategoría y, por nombre, las del catálogo (la base de la entrega no la tenía).
UPDATE productos SET categoria_id = (SELECT id FROM categorias WHERE lower(nombre) = 'minutas'),
       subcategoria = CASE WHEN lower(subcategoria) = 'minutas' THEN '' ELSE subcategoria END
 WHERE categoria_id = (SELECT id FROM categorias WHERE lower(nombre) = 'chipas')
   AND (lower(subcategoria) = 'minutas' OR lower(nombre) LIKE 'hamburguesa%' OR lower(nombre) LIKE 'sándwich%'
        OR lower(nombre) LIKE 'sandwich%' OR lower(nombre) LIKE 'pollo muslo%' OR lower(nombre) LIKE 'lomito%'
        OR lower(nombre) LIKE 'milanesa%');
UPDATE productos SET categoria_id = (SELECT id FROM categorias WHERE lower(nombre) = 'cocina')
 WHERE categoria_id = (SELECT id FROM categorias WHERE lower(nombre) = 'chipas')
   AND lower(nombre) NOT LIKE 'chipa%' AND lower(nombre) NOT LIKE 'argolla%';
-- Los postres que estaban en Buffet.
UPDATE productos SET categoria_id = (SELECT id FROM categorias WHERE lower(nombre) = 'postres'),
       subcategoria = CASE WHEN lower(subcategoria) = 'postres' THEN '' ELSE subcategoria END
 WHERE categoria_id = (SELECT id FROM categorias WHERE lower(nombre) = 'buffet')
   AND por_kilo = 0
   AND (lower(subcategoria) = 'postres' OR lower(nombre) LIKE '%postre%' OR lower(nombre) LIKE '%flan%'
        OR lower(nombre) LIKE '%torta%' OR lower(nombre) LIKE '%leches%' OR lower(nombre) LIKE '%budin%'
        OR lower(nombre) LIKE '%budín%' OR lower(nombre) LIKE '%pudin%' OR lower(nombre) LIKE '%pudín%'
        OR lower(nombre) LIKE '%mousse%' OR lower(nombre) LIKE '%gelatina%' OR lower(nombre) LIKE '%dulce%'
        OR lower(nombre) LIKE '%mamón%' OR lower(nombre) LIKE '%pastel%' OR lower(nombre) LIKE '%tarta%');

-- Precio de la caja del comedor. Lo que el comedor ya vendía (las categorías que recibe Venta comedor, más lo que se
-- cobra por kilo) sigue a su mismo precio. Lo que se cobra por kilo es solo del comedor: deja de tener precio frente.
ALTER TABLE productos ADD COLUMN precio_comedor INTEGER CHECK (precio_comedor IS NULL OR precio_comedor >= 0);
UPDATE productos SET precio_comedor = precio_venta
 WHERE precio_venta IS NOT NULL
   AND (por_kilo = 1 OR categoria_id IN (SELECT categoria_id FROM deposito_categorias WHERE deposito_id = 'comedor'));
UPDATE productos SET precio_venta = NULL WHERE por_kilo = 1;
`,o_=`-- Producción en dos tablas (Mati, 2026-12-18): en «Sale» cada fila elige su destino, así que lo cocinado de cada
-- producto puede ir a un depósito de venta distinto (la chipa a Venta frente, el postre a Venta comedor). Hasta ahora el
-- depósito de venta era uno por carga (\`producciones.deposito_venta_id\`), que queda como el de la carga (el del primer
-- producto). Las cargas anteriores toman el de su carga.
ALTER TABLE produccion_items ADD COLUMN deposito_venta_id TEXT REFERENCES depositos(id);
UPDATE produccion_items SET deposito_venta_id = (SELECT p.deposito_venta_id FROM producciones p WHERE p.id = produccion_items.produccion_id);
`,a_=`-- Foto de cada producto (Mati, 2026-12-18): en Producción cada producto se muestra con su foto y el nombre abajo; sin
-- foto, con sus iniciales. Clave del archivo en R2 o en \`archivos\`, como las fotos de limpieza; NULL = sin foto.
-- La clave cambia en cada foto nueva, así la app sabe que tiene que volver a pedirla.
ALTER TABLE productos ADD COLUMN imagen_clave TEXT;
`,i_=`-- Lotes por proveedor y por sector (Mati, 2026-12-18). Borrón y cuenta nueva: los lotes anteriores se borran.
--
-- Materia prima: el lote es el del proveedor, PPP-AAMMDD-N. PPP es el código de 3 letras del proveedor, AAMMDD el día
-- de la carga y N el número de factura de ese proveedor en el día (1 a 9). Todo lo que trae una misma factura lleva el
-- mismo código. Sin proveedor: VAR-AAMMDD, un solo lote compartido por todas las compras sin proveedor del día.
-- La materia prima ya no depende del sector ni de la categoría: cualquier sector usa cualquier lote. Sin vencimiento.
--
-- Producido: CC-AAMMDD-N según el sector que produce: Chipería CH, Chipitas CS, Panadería PN. Cocina y buffet, sin lote.

-- 1) Código de 3 letras de cada proveedor: las 3 primeras letras del nombre (sin acentos), y si dos coinciden, el
--    segundo cambia la última letra. «Sin nombre» es VAR. El administrador los cambia en Proveedores.
ALTER TABLE proveedores ADD COLUMN codigo TEXT;

WITH RECURSIVE
limpio(id, resto, letras, creado_en) AS (
  SELECT id,
         upper(replace(replace(replace(replace(replace(replace(replace(replace(replace(replace(replace(replace(nombre,
           'á', 'a'), 'é', 'e'), 'í', 'i'), 'ó', 'o'), 'ú', 'u'), 'ü', 'u'), 'ñ', 'n'), 'Á', 'A'), 'É', 'E'), 'Í', 'I'), 'Ó', 'O'), 'Ú', 'U')),
         '', creado_en
    FROM proveedores WHERE id <> 'prov-sin-nombre'
  UNION ALL
  SELECT id, substr(resto, 2),
         CASE WHEN substr(resto, 1, 1) BETWEEN 'A' AND 'Z' THEN letras || substr(resto, 1, 1)
              WHEN substr(resto, 1, 1) = 'Ñ' THEN letras || 'N' ELSE letras END,
         creado_en
    FROM limpio WHERE resto <> '' AND length(letras) < 3
),
base(id, codigo, creado_en) AS (
  SELECT id, substr(max(letras) || 'XXX', 1, 3), creado_en FROM limpio GROUP BY id
),
numerado(id, codigo, n) AS (
  SELECT id, codigo, ROW_NUMBER() OVER (PARTITION BY codigo ORDER BY creado_en, id) FROM base
)
UPDATE proveedores
   SET codigo = (SELECT CASE WHEN n = 1 THEN codigo ELSE substr(codigo, 1, 2) || char(unicode('A') + ((n - 2) % 26)) END
                   FROM numerado WHERE numerado.id = proveedores.id)
 WHERE id <> 'prov-sin-nombre';
UPDATE proveedores SET codigo = 'VAR' WHERE id = 'prov-sin-nombre';
-- Si aun así se repite alguno (o choca con VAR), queda sin código hasta que el administrador le ponga uno.
UPDATE proveedores SET codigo = NULL
 WHERE id <> 'prov-sin-nombre'
   AND (codigo = 'VAR' OR EXISTS (SELECT 1 FROM proveedores o WHERE o.codigo = proveedores.codigo AND (o.creado_en < proveedores.creado_en
        OR (o.creado_en = proveedores.creado_en AND o.id < proveedores.id))));
CREATE UNIQUE INDEX proveedores_codigo ON proveedores(codigo);

-- 2) Cada lote de proveedor del día: una fila por código. \`numero\` de 1 a 9 (0 = VAR, sin número).
CREATE TABLE lotes_proveedor (
  codigo TEXT PRIMARY KEY,
  proveedor_id TEXT NOT NULL REFERENCES proveedores(id),
  dia TEXT NOT NULL,
  numero INTEGER NOT NULL CHECK (numero BETWEEN 0 AND 9)
);
CREATE INDEX lotes_proveedor_dia ON lotes_proveedor(proveedor_id, dia);

-- 3) Cada lote de materia prima (un producto dentro del lote del proveedor) lleva el código de su lote.
ALTER TABLE lotes_mp ADD COLUMN codigo TEXT;
ALTER TABLE lotes_mp ADD COLUMN proveedor_id TEXT REFERENCES proveedores(id);
CREATE INDEX lotes_mp_codigo ON lotes_mp(codigo);

-- 4) Lo que cada producción usó de cada lote de materia prima (todos los sectores; antes solo las amasadas de Chipería).
DROP TRIGGER IF EXISTS lote_chipa_mp_sin_saldo_negativo;
DROP TABLE lote_chipa_mp;
CREATE TABLE lote_mp_usos (
  produccion_id TEXT NOT NULL REFERENCES producciones(id),
  lote_mp_id TEXT NOT NULL REFERENCES lotes_mp(id),
  cantidad REAL NOT NULL CHECK (cantidad > 0),
  PRIMARY KEY (produccion_id, lote_mp_id)
);
CREATE INDEX lote_mp_usos_lote ON lote_mp_usos(lote_mp_id);
CREATE TRIGGER lote_mp_usos_sin_saldo_negativo
BEFORE INSERT ON lote_mp_usos
WHEN (
  (SELECT cantidad FROM lotes_mp WHERE id = NEW.lote_mp_id)
  - (SELECT COALESCE(SUM(cantidad), 0) FROM lote_mp_usos WHERE lote_mp_id = NEW.lote_mp_id)
  - NEW.cantidad
) < -0.0005
BEGIN
  SELECT RAISE(ABORT, 'SALDO_LOTE_INSUFICIENTE');
END;

-- 5) Prefijo del lote de lo producido en cada sector. Sin prefijo = el sector no hace lotes.
ALTER TABLE sectores ADD COLUMN prefijo_lote TEXT;
UPDATE sectores SET prefijo_lote = 'CH', con_lotes = 1 WHERE id = 'chiperia';
UPDATE sectores SET prefijo_lote = 'CS', con_lotes = 1 WHERE id = 'chipitas';
UPDATE sectores SET prefijo_lote = 'PN', con_lotes = 1 WHERE id = 'panaderia';
UPDATE sectores SET prefijo_lote = NULL, con_lotes = 0 WHERE id = 'cocina';
ALTER TABLE lotes_chipa ADD COLUMN sector TEXT REFERENCES sectores(id);

-- 6) Borrón y cuenta nueva (Mati, 2026-12-18): se borran los lotes anteriores.
DELETE FROM lotes_chipa;
DELETE FROM lotes_mp;
-- Lo elaborado que ya está en stock en Chipería, Chipitas y Panadería queda en un lote inicial de su sector (CH-INICIAL,
-- CS-INICIAL, PN-INICIAL), así se puede seguir sacando, enviando o ajustando (en esos sectores el lote es obligatorio).
-- Todo lo demás (materia prima, venta directa, Cocina) queda sin lote.
UPDATE movimientos
   SET lote = (SELECT s.prefijo_lote || '-INICIAL' FROM sectores s WHERE s.id = movimientos.sector)
 WHERE sector IN (SELECT id FROM sectores WHERE prefijo_lote IS NOT NULL)
   AND producto_id IN (SELECT id FROM productos WHERE tipo = 'elaborado');
UPDATE movimientos SET lote = NULL
 WHERE lote IS NOT NULL
   AND NOT (sector IN (SELECT id FROM sectores WHERE prefijo_lote IS NOT NULL) AND producto_id IN (SELECT id FROM productos WHERE tipo = 'elaborado'));
UPDATE compra_items SET lote = NULL, vencimiento = NULL WHERE lote IS NOT NULL OR vencimiento IS NOT NULL;
`,t_=`-- Varios puntos de venta de cada tipo (Mati, 2026-12-18). Hasta ahora había dos cajas fijas: la del frente y la del
-- comedor. Ahora los puntos de venta son una lista que crea, renombra y desactiva el usuario Dev. Cada punto es de un tipo:
--   - frente:  mostrador, vende por unidad. Precio frente, depósito Venta frente, talonario del frente.
--   - comedor: lo mismo, más mesas y pesaje. Precio comedor, depósito Venta comedor, talonario del comedor.
-- El precio, el depósito y el talonario van por tipo: las cajas del comedor están una al lado de la otra, cobran lo
-- mismo y descuentan del mismo depósito. Cada punto tiene su propia caja (apertura, arqueos y cierre).
-- El id del punto empieza con su tipo: «frente», «comedor», «comedor-2»… Los de siempre conservan su id, así las cajas,
-- las ventas y los vendedores que ya existen siguen iguales.
-- Amandau NO es un punto de venta del sistema (Mati: mostrador propio, fuera del presupuesto).

CREATE TABLE puntos_venta (
  id TEXT PRIMARY KEY,
  nombre TEXT NOT NULL,
  tipo TEXT NOT NULL CHECK (tipo IN ('frente', 'comedor')),
  activo INTEGER NOT NULL DEFAULT 1 CHECK (activo IN (0, 1)),
  orden INTEGER NOT NULL DEFAULT 0,
  creado_en TEXT NOT NULL,
  CHECK (id = tipo OR id LIKE tipo || '-%')
);
CREATE UNIQUE INDEX puntos_venta_nombre ON puntos_venta(lower(nombre));

INSERT INTO puntos_venta (id, nombre, tipo, orden, creado_en) VALUES
  ('frente', 'Frente', 'frente', 1, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ('comedor', 'Comedor 1', 'comedor', 2, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ('comedor-2', 'Comedor 2', 'comedor', 3, strftime('%Y-%m-%dT%H:%M:%fZ', 'now'));

-- Las cajas guardan el id del punto (antes solo 'frente' o 'comedor'). SQLite no deja cambiar un CHECK: se rehace la
-- tabla con las mismas columnas (ver 0029 por qué en este orden).
PRAGMA defer_foreign_keys = true;

CREATE TABLE cajas_copia AS SELECT rowid AS fila, * FROM cajas;

DROP TABLE cajas;

CREATE TABLE cajas (
  id TEXT PRIMARY KEY,
  abierta_por TEXT NOT NULL REFERENCES usuarios(id),
  abierta_en TEXT NOT NULL,
  dia TEXT NOT NULL,
  fondo_inicial INTEGER NOT NULL CHECK (fondo_inicial >= 0),
  cerrada_por TEXT REFERENCES usuarios(id),
  cerrada_en TEXT,
  -- Al cerrar: efectivo esperado y contado, y el resumen completo (por medio de pago) en JSON.
  esperado_efectivo INTEGER,
  contado_efectivo INTEGER,
  diferencia INTEGER,
  resumen_cierre TEXT,
  nota_cierre TEXT NOT NULL DEFAULT '',
  -- Punto de venta (puntos_venta.id). Como mucho una caja abierta por punto.
  punto TEXT NOT NULL DEFAULT 'frente' REFERENCES puntos_venta(id)
);

INSERT INTO cajas (id, abierta_por, abierta_en, dia, fondo_inicial, cerrada_por, cerrada_en, esperado_efectivo, contado_efectivo,
                   diferencia, resumen_cierre, nota_cierre, punto)
SELECT id, abierta_por, abierta_en, dia, fondo_inicial, cerrada_por, cerrada_en, esperado_efectivo, contado_efectivo,
       diferencia, resumen_cierre, nota_cierre, punto
  FROM cajas_copia ORDER BY fila;

DROP TABLE cajas_copia;

CREATE INDEX cajas_dia ON cajas(dia);
CREATE UNIQUE INDEX cajas_una_abierta_por_punto ON cajas(punto) WHERE cerrada_en IS NULL;

-- Vendedores: su alcance son puntos de venta (cualquier id de puntos_venta), además de los sectores del productor.
CREATE TABLE usuarios_alcance_nueva (
  usuario_id TEXT NOT NULL REFERENCES usuarios(id),
  alcance TEXT NOT NULL,
  PRIMARY KEY (usuario_id, alcance)
);
INSERT INTO usuarios_alcance_nueva (usuario_id, alcance) SELECT usuario_id, alcance FROM usuarios_alcance;
DROP TABLE usuarios_alcance;
ALTER TABLE usuarios_alcance_nueva RENAME TO usuarios_alcance;

-- Mesas: las cobra cualquier caja del comedor. Cada pago parcial queda en la caja que lo recibió (su plata está en ese
-- cajón), y una mesa con pagos parciales se termina de cobrar en esa misma caja.
ALTER TABLE mesa_pagos ADD COLUMN caja_id TEXT REFERENCES cajas(id);
UPDATE mesa_pagos SET caja_id = (SELECT caja_id FROM mesa_cuentas WHERE id = mesa_pagos.cuenta_id);
`,n_=`-- Conservar el id de la primera cámara: no se mueven saldos, lotes ni máquinas.
UPDATE depositos SET nombre = 'C1', descripcion = 'Cámara de frío', orden = 14
WHERE id = 'frio' AND nombre = 'Cámara 1' AND borrado_en IS NULL
  AND NOT EXISTS (SELECT 1 FROM depositos WHERE lower(nombre) = 'c1' AND borrado_en IS NULL);

-- Respetar ubicaciones ya configuradas, sin duplicar nombres ni asignar stock histórico.
WITH ubicaciones(codigo, orden) AS (
  VALUES ('D1', 10), ('D2', 11), ('D3', 12), ('D4', 13), ('C1', 14), ('C2', 15)
)
INSERT INTO depositos (id, nombre, descripcion, orden, tipo)
SELECT lower(n.codigo), n.codigo, CASE WHEN n.codigo LIKE 'C%' THEN 'Cámara de frío' ELSE 'Habitación de almacenamiento' END,
       n.orden, 'almacen'
FROM ubicaciones n
WHERE NOT EXISTS (SELECT 1 FROM depositos d WHERE d.id = lower(n.codigo)
  OR (lower(d.nombre) = lower(n.codigo) AND d.borrado_en IS NULL));
`,r_=`-- Los códigos vacíos no se reservan. Las bases antiguas pueden tener duplicados:
-- no reasignarlos ni impedir que abra la base; se corrigen desde Productos.
CREATE INDEX productos_codigo_busqueda ON productos(trim(codigo) COLLATE NOCASE);

CREATE TRIGGER productos_codigo_al_crear BEFORE INSERT ON productos
WHEN trim(NEW.codigo) <> '' AND EXISTS (
  SELECT 1 FROM productos WHERE trim(codigo) = trim(NEW.codigo) COLLATE NOCASE
)
BEGIN
  SELECT RAISE(ABORT, 'CODIGO_PRODUCTO_REPETIDO');
END;

CREATE TRIGGER productos_codigo_al_editar BEFORE UPDATE OF codigo ON productos
WHEN trim(NEW.codigo) <> '' AND EXISTS (
  SELECT 1 FROM productos WHERE trim(codigo) = trim(NEW.codigo) COLLATE NOCASE AND id <> OLD.id
)
BEGIN
  SELECT RAISE(ABORT, 'CODIGO_PRODUCTO_REPETIDO');
END;
`,s_=`-- El aspecto (claro / oscuro / seguir el sistema) se guarda en la cuenta de cada usuario (Mati, 2026-12-20):
-- antes vivía solo en el navegador y se perdía al entrar desde otro aparato o al borrar los datos del navegador.
ALTER TABLE usuarios ADD COLUMN tema TEXT NOT NULL DEFAULT 'claro' CHECK (tema IN ('claro', 'oscuro', 'sistema'));
`,d_=`-- Altas desde Facturación, aun cuando no se concrete la venta. Las ventas conservan su propia copia.
CREATE TABLE clientes (
  documento TEXT PRIMARY KEY NOT NULL,
  nombre TEXT NOT NULL CHECK (length(trim(nombre)) BETWEEN 1 AND 120),
  ruc TEXT NOT NULL CHECK (length(ruc) BETWEEN 1 AND 30),
  punto TEXT NOT NULL REFERENCES puntos_venta(id),
  usuario_id TEXT NOT NULL REFERENCES usuarios(id),
  creado_en TEXT NOT NULL,
  CHECK (documento = replace(replace(replace(ruc, '-', ''), '.', ''), ' ', '')),
  CHECK (documento NOT IN ('', '1') AND documento NOT GLOB '*[^0-9]*')
);
`,c_=`-- Portada opcional de la categoría. Sin clave se muestran las iniciales, también en las categorías existentes.
ALTER TABLE categorias ADD COLUMN imagen_clave TEXT;
`,u_=`-- Si los medios no efectivos superan la venta, la diferencia sale del cajón.
-- El importe sigue siendo positivo; solo el servidor genera la parte con signo negativo.
ALTER TABLE venta_pagos ADD COLUMN signo INTEGER NOT NULL DEFAULT 1
  CHECK (signo = 1 OR (signo = -1 AND medio = 'efectivo'));
ALTER TABLE mesa_pagos ADD COLUMN signo INTEGER NOT NULL DEFAULT 1
  CHECK (signo = 1 OR (signo = -1 AND medio = 'efectivo'));
`,l_=`-- Precios del catálogo independientes de las cajas de frente y comedor.
ALTER TABLE productos ADD COLUMN precio_mayorista INTEGER
  CHECK (precio_mayorista IS NULL OR (typeof(precio_mayorista) = 'integer' AND precio_mayorista >= 0));
ALTER TABLE productos ADD COLUMN precio_eventos INTEGER
  CHECK (precio_eventos IS NULL OR (typeof(precio_eventos) = 'integer' AND precio_eventos >= 0));
ALTER TABLE productos ADD COLUMN cantidad_alerta REAL NOT NULL DEFAULT 0
  CHECK (typeof(cantidad_alerta) IN ('integer', 'real') AND cantidad_alerta >= 0);
`,p_=`-- Los precios de una factura emitida no cambian al editar el catálogo.
-- Las facturas anteriores no guardaban el detalle: mantienen la lectura del frente.
ALTER TABLE facturas ADD COLUMN items_envio TEXT;
`,m_=`-- Categorías del catálogo. Respetar las existentes y no ampliar permisos de compra.
WITH nuevas(id, nombre, posicion) AS (VALUES
  ('cat-kiosco', 'Kiosco', 1),
  ('cat-almacen', 'Almacén', 2),
  ('cat-tabaco', 'Tabaco y vapeadores', 3),
  ('cat-bazar', 'Bazar y recuerdos', 4),
  ('cat-insumos-internos', 'Insumos internos', 5)
)
INSERT INTO categorias (id, nombre, activo, orden, sistema)
SELECT n.id, n.nombre, 1, (SELECT COALESCE(MAX(orden), 0) FROM categorias WHERE sistema = 0) + n.posicion, 0
  FROM nuevas n
 WHERE NOT EXISTS (
   SELECT 1 FROM categorias c
    WHERE lower(replace(replace(trim(c.nombre), 'É', 'e'), 'é', 'e')) = lower(replace(n.nombre, 'é', 'e'))
 );

-- Como en el alta manual, las comerciales entran en Venta frente. Los insumos no se venden.
INSERT OR IGNORE INTO deposito_categorias (deposito_id, categoria_id)
SELECT d.id, c.id FROM depositos d CROSS JOIN categorias c
 WHERE d.id = 'venta' AND c.activo = 1
   AND c.id IN ('cat-kiosco', 'cat-almacen', 'cat-tabaco', 'cat-bazar');
`,E_=`-- El CHECK original pertenece solo a la columna tipo (0013). No se toca
-- la tabla padre ni se desactivan las claves foráneas de su historial.
ALTER TABLE productos RENAME COLUMN tipo TO tipo_base;
ALTER TABLE productos ADD COLUMN tipo TEXT NOT NULL DEFAULT 'elaborado'
  CHECK (tipo IN ('elaborado', 'materia_prima', 'reventa', 'insumo_interno'))
  CHECK (tipo <> 'insumo_interno' OR (sin_stock = 0 AND precio_venta IS NULL
    AND precio_comedor IS NULL AND precio_mayorista IS NULL AND precio_eventos IS NULL));
UPDATE productos SET tipo = tipo_base WHERE tipo <> tipo_base;
ALTER TABLE productos DROP COLUMN tipo_base;
`,__=`ALTER TABLE clientes ADD COLUMN mayorista INTEGER NOT NULL DEFAULT 0 CHECK (mayorista IN (0, 1));
`,N_=`-- Solo ubicaciones físicas originales de 0035, sin reasignar nombres ni saldos.
ALTER TABLE depositos ADD COLUMN codigo TEXT;
CREATE UNIQUE INDEX depositos_codigo_unico ON depositos(codigo COLLATE NOCASE);

UPDATE depositos SET codigo = nombre
WHERE activo = 1 AND borrado_en IS NULL AND tipo = 'almacen'
  AND (id, nombre) IN (('d1', 'D1'), ('d2', 'D2'), ('d3', 'D3'), ('d4', 'D4'), ('frio', 'C1'), ('c2', 'C2'));

ALTER TABLE productos ADD COLUMN deposito_default_id TEXT REFERENCES depositos(id);
CREATE INDEX productos_deposito_default ON productos(deposito_default_id);

-- Comprobar dentro de la escritura para cubrir bajas concurrentes y borrado lógico.
CREATE TRIGGER producto_deposito_al_crear BEFORE INSERT ON productos
WHEN NEW.deposito_default_id IS NOT NULL AND NOT EXISTS (
  SELECT 1 FROM depositos WHERE id = NEW.deposito_default_id AND id <> 'materia_prima' AND activo = 1 AND borrado_en IS NULL
)
BEGIN
  SELECT RAISE(ABORT, 'DEPOSITO_NO_VIGENTE');
END;

CREATE TRIGGER producto_deposito_al_editar BEFORE UPDATE OF deposito_default_id ON productos
WHEN NEW.deposito_default_id IS NOT NULL AND NOT EXISTS (
  SELECT 1 FROM depositos WHERE id = NEW.deposito_default_id AND id <> 'materia_prima' AND activo = 1 AND borrado_en IS NULL
)
BEGIN
  SELECT RAISE(ABORT, 'DEPOSITO_NO_VIGENTE');
END;

CREATE TRIGGER deposito_predeterminado_baja BEFORE UPDATE OF activo, borrado_en ON depositos
WHEN (NEW.activo = 0 OR NEW.borrado_en IS NOT NULL)
  AND EXISTS (SELECT 1 FROM productos WHERE deposito_default_id = OLD.id)
BEGIN
  SELECT RAISE(ABORT, 'DEPOSITO_EN_USO');
END;

CREATE TRIGGER deposito_predeterminado_borrado BEFORE DELETE ON depositos
WHEN EXISTS (SELECT 1 FROM productos WHERE deposito_default_id = OLD.id)
BEGIN
  SELECT RAISE(ABORT, 'DEPOSITO_EN_USO');
END;
`,T_=`-- El proveedor lo recibe quien esté libre en cualquiera de los cuatro sectores.
-- Se mantienen las categorías configurables y los permisos de caja y de pagos.
INSERT OR IGNORE INTO categorias_sectores (categoria_id, sector)
SELECT c.id, s.id FROM categorias c CROSS JOIN sectores s
 WHERE c.activo = 1 AND s.id IN ('chiperia', 'chipitas', 'panaderia', 'cocina');
`,f_=`-- Las cajas ya cerradas quedan pendientes hasta que administración las revise.
ALTER TABLE cajas ADD COLUMN revisada_por TEXT REFERENCES usuarios(id);
ALTER TABLE cajas ADD COLUMN revisada_en TEXT
  CHECK ((revisada_en IS NULL) = (revisada_por IS NULL) AND (revisada_en IS NULL OR cerrada_en IS NOT NULL));
`,v_=`-- Las ventas y facturas guardan sus propios datos: no se actualizan al corregir el padrón.
ALTER TABLE clientes ADD COLUMN direccion TEXT NOT NULL DEFAULT '' CHECK (length(direccion) <= 120);

-- Caja también sugiere nombres de ventas anteriores al padrón. Recordamos solo el documento
-- retirado, en la misma operación que el cambio, para no volver a sugerir una ficha vieja.
CREATE TABLE clientes_retirados (documento TEXT PRIMARY KEY NOT NULL);

CREATE TRIGGER clientes_al_borrar AFTER DELETE ON clientes
BEGIN
  INSERT INTO clientes_retirados (documento) VALUES (OLD.documento) ON CONFLICT DO NOTHING;
END;

CREATE TRIGGER clientes_al_corregir AFTER UPDATE OF documento ON clientes
WHEN NEW.documento <> OLD.documento
BEGIN
  INSERT INTO clientes_retirados (documento) VALUES (OLD.documento) ON CONFLICT DO NOTHING;
END;`,h_=`-- El recuento del cierre es inmutable. La entrega se registra al revisar, no al cerrar.
-- Una revisión anterior sin importe no equivale a una entrega de cero.
ALTER TABLE cajas ADD COLUMN entregado_efectivo INTEGER
  CHECK (entregado_efectivo IS NULL OR (revisada_en IS NOT NULL AND entregado_efectivo >= 0));
`,g_=`-- Conservar los identificadores de las cajas y los nombres personalizados.
UPDATE puntos_venta SET nombre = 'Comedor Caja ' || substr(nombre, 9)
 WHERE tipo = 'comedor' AND nombre GLOB 'Comedor [0-9]*' AND substr(nombre, 9) NOT GLOB '*[^0-9]*'
   AND NOT EXISTS (SELECT 1 FROM puntos_venta otro WHERE lower(otro.nombre) = 'comedor caja ' || substr(puntos_venta.nombre, 9));
`,b_=`-- Una operación de ajuste puede incluir varios productos y lotes del mismo depósito.
ALTER TABLE movimientos ADD COLUMN ajuste_id TEXT;
CREATE INDEX movimientos_ajustes_deposito ON movimientos(deposito_id, fecha DESC, ajuste_id)
  WHERE tipo IN ('ajuste', 'merma', 'vencimiento', 'stock_inicial');
`,L_=`-- En sectores trazables puede haber compras sin lote. Su saldo no incluye los lotes identificados.
CREATE TRIGGER ajustes_saldo_sin_lote
BEFORE INSERT ON movimientos
WHEN NEW.ajuste_id IS NOT NULL AND NEW.cantidad < 0 AND NEW.lote IS NULL
  AND EXISTS (SELECT 1 FROM sectores WHERE id = NEW.sector AND con_lotes = 1)
  AND (SELECT COALESCE(SUM(cantidad), 0) FROM movimientos
       WHERE sector = NEW.sector AND producto_id = NEW.producto_id
         AND deposito_id = NEW.deposito_id AND lote IS NULL) + NEW.cantidad < 0
BEGIN
  SELECT RAISE(ABORT, 'STOCK_INSUFICIENTE');
END;
`;class gi{constructor(o,a,i=[]){this.d1=o,this.sql=a,this.valores=i}d1;sql;valores;bind(...o){if(o.some(a=>a===void 0))throw new Error("D1_TYPE_ERROR: undefined no es un valor válido");return new gi(this.d1,this.sql,o)}ejecutar(){const o=this.d1.db.prepare(this.sql);try{o.bind(this.valores);const a=[];for(;o.step();)a.push(o.getAsObject());return{results:a,success:!0,meta:{changes:this.d1.db.getRowsModified()}}}finally{o.free()}}async first(){return this.ejecutar().results[0]??null}async all(){return this.ejecutar()}async run(){const o=this.ejecutar();return this.d1.alEscribir?.(),o}}class zr{constructor(o){this.db=o,o.run("PRAGMA foreign_keys = ON")}db;alEscribir;prepare(o){return new gi(this,o)}async batch(o){this.db.run("SAVEPOINT lote");let a;try{a=o.map(i=>{if(!(i instanceof gi))throw new Error("Sentencia ajena en batch");return i.ejecutar()})}catch(i){throw this.db.run("ROLLBACK TO lote"),this.db.run("RELEASE lote"),i}return this.db.run("RELEASE lote"),this.alEscribir?.(),a}exportar(){const o=this.db.export();return this.db.run("PRAGMA foreign_keys = ON"),o}exec(o){this.db.exec(o)}}const kr=Object.assign({"../../migrations/0001_inicial.sql":RE,"../../migrations/0002_catalogo.sql":SE,"../../migrations/0003_indices.sql":OE,"../../migrations/0004_claves_solo_admin.sql":IE,"../../migrations/0005_usuarios_borrados.sql":AE,"../../migrations/0006_fotos_limpieza.sql":wE,"../../migrations/0007_stock_finalidad.sql":CE,"../../migrations/0008_consumo_lotes.sql":DE,"../../migrations/0009_roles_stock_obligatorio.sql":yE,"../../migrations/0010_compras.sql":UE,"../../migrations/0011_ventas_caja.sql":ME,"../../migrations/0012_compras_sin_proveedor.sql":qE,"../../migrations/0013_tipo_producto.sql":FE,"../../migrations/0014_depositos.sql":jE,"../../migrations/0015_depositos_venta_almacenes.sql":HE,"../../migrations/0016_lote_mp_desde_compra.sql":PE,"../../migrations/0017_categorias_nuevas.sql":$E,"../../migrations/0018_minutas.sql":WE,"../../migrations/0019_tipos_deposito.sql":BE,"../../migrations/0020_factura_direccion.sql":XE,"../../migrations/0021_compras_por_sector.sql":xE,"../../migrations/0021_pagos_en_partes.sql":VE,"../../migrations/0022_caja_comedor.sql":zE,"../../migrations/0023_materia_prima_sin_deposito.sql":kE,"../../migrations/0024_limpieza_transporte.sql":GE,"../../migrations/0025_talonarios.sql":YE,"../../migrations/0026_limpiezas_anuladas.sql":KE,"../../migrations/0027_lotes_mp_al_stock.sql":JE,"../../migrations/0028_mesas.sql":QE,"../../migrations/0029_cinco_roles.sql":ZE,"../../migrations/0030_categorias_precio_comedor.sql":e_,"../../migrations/0031_produccion_venta_por_producto.sql":o_,"../../migrations/0032_imagen_producto.sql":a_,"../../migrations/0033_lotes_proveedor.sql":i_,"../../migrations/0034_puntos_venta.sql":t_,"../../migrations/0035_depositos_y_camaras.sql":n_,"../../migrations/0036_codigo_producto_unico.sql":r_,"../../migrations/0037_tema_usuario.sql":s_,"../../migrations/0038_clientes.sql":d_,"../../migrations/0039_portada_categoria.sql":c_,"../../migrations/0040_vuelto_efectivo.sql":u_,"../../migrations/0041_productos_precios_alerta.sql":l_,"../../migrations/0042_factura_envio_items.sql":p_,"../../migrations/0043_categorias_reventa_insumos.sql":m_,"../../migrations/0044_insumo_interno.sql":E_,"../../migrations/0045_clientes_mayorista.sql":__,"../../migrations/0046_deposito_predeterminado.sql":N_,"../../migrations/0047_recepcion_todos_sectores.sql":T_,"../../migrations/0048_revision_cajas.sql":f_,"../../migrations/0049_clientes_gestion.sql":v_,"../../migrations/0050_efectivo_entregado.sql":h_,"../../migrations/0051_nombres_comedor.sql":g_,"../../migrations/0052_ajustes_bloque.sql":b_,"../../migrations/0053_ajuste_sin_lote.sql":L_}),Gc="1234",Gr=[{id:"usr-chiperia",nombre:"Encargado Chipería",usuario:"chiperia",rol:"productor",alcance:["chiperia"]},{id:"usr-chipitas",nombre:"Encargado Chipitas",usuario:"sticks",rol:"productor",alcance:["chipitas"]},{id:"usr-panaderia",nombre:"Encargado Panadería",usuario:"panaderia",rol:"productor",alcance:["panaderia"]},{id:"usr-cocina",nombre:"Encargado Cocina",usuario:"cocina",rol:"productor",alcance:["cocina"]},{id:"usr-supervisor",nombre:"Supervisión",usuario:"supervisor",rol:"supervisor",alcance:[]},{id:"usr-cajero",nombre:"Caja",usuario:"cajero",rol:"vendedor",alcance:["frente"]},{id:"usr-comedor",nombre:"Caja Comedor 1",usuario:"comedor",rol:"vendedor",alcance:["comedor"]},{id:"usr-comedor2",nombre:"Caja Comedor 2",usuario:"comedor2",rol:"vendedor",alcance:["comedor-2"]},{id:"usr-admin",nombre:"Administración",usuario:"admin",rol:"admin",alcance:[]},{id:"usr-dev",nombre:"Dev",usuario:"dev",rol:"dev",alcance:[]}],R_=[{id:"suc-centro",nombre:"Sucursal Centro"},{id:"suc-ruta1",nombre:"Sucursal Ruta 1"},{id:"suc-encarnacion",nombre:"Sucursal Encarnación"}];let Yr=null;function Kr(e){const o=Object.keys(kr).sort(),a=Number(e.db.exec("PRAGMA user_version")[0]?.values[0][0]??0),i=e.db.exec("SELECT 1 FROM sqlite_master WHERE name = 'usuarios'").length>0,t=a===0&&i?4:a;for(const n of o.slice(t))e.exec(kr[n]);e.db.exec(`PRAGMA user_version = ${o.length}`)}async function Vt(e,o){if(o){const s=new zr(new e.Database(o));return Kr(s),s}const a=new zr(new e.Database);Kr(a),Yr??=Ii(Gc);const i=await Yr,t=new Date().toISOString(),n=[...Gr.map(s=>a.prepare("INSERT INTO usuarios (id, nombre, usuario, clave_hash, rol, activo, debe_cambiar_clave, creado_en) VALUES (?, ?, ?, ?, ?, 1, 0, ?)").bind(s.id,s.nombre,s.usuario,i,s.rol,t)),...Gr.flatMap(s=>s.alcance.map(d=>a.prepare("INSERT INTO usuarios_alcance (usuario_id, alcance) VALUES (?, ?)").bind(s.id,d))),...R_.map(s=>a.prepare("INSERT INTO sucursales (id, nombre, activo) VALUES (?, ?, 1)").bind(s.id,s.nombre))];return await a.batch(n),a}const Jr=14;async function Yc(e,o=[]){const a=new Date().toISOString(),i=new Set(o.map(t=>t.nombre.toLowerCase()));await e.batch(dl.slice(o.length).map((t,n)=>{const s=o.length+n+1;let d=`Mesa ${s}`,u=2;for(;i.has(d.toLowerCase());)d=`Mesa ${s} (${u++})`;return i.add(d.toLowerCase()),e.prepare("INSERT INTO mesas (id, nombre, orden, activa, creada_en) VALUES (?, ?, ?, 1, ?)").bind(`mesa-demo-${s}`,d,s,a)}))}function S_(e){return()=>{e|=0,e=e+1831565813|0;let o=Math.imul(e^e>>>15,1|e);return o=o+Math.imul(o^o>>>7,61|o)^o,((o^o>>>14)>>>0)/4294967296}}const O_=(e,o)=>new Date(Date.parse(`${e}T00:00:00-03:00`)+Math.round(o*3600)*1e3).toISOString();async function I_(e){const o=kc(),a={DB:e,MODO_DEMO:"1"},i=S_(20261009),t=($,W)=>$+Math.floor(i()*(W-$+1));async function n($,W,Te,pe){const fe=await o.fetch(new Request(`http://demo.local/api${Te}`,{method:W,headers:{Authorization:`Bearer ${$}`,...pe===void 0?{}:{"Content-Type":"application/json"}},body:pe===void 0?void 0:JSON.stringify(pe)}),a),je=await fe.json();if(!fe.ok)throw new Error(`${W} ${Te}: ${JSON.stringify(je)}`);return je}async function s($){return(await(await o.fetch(new Request("http://demo.local/api/auth/login",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({usuario:$,clave:Gc})}),a)).json()).token}const d=($,...W)=>e.db.run($,W);d("UPDATE depositos SET maquina_id = 'maq-cocina-2' WHERE id = 'frio'"),d("UPDATE depositos SET maquina_id = 'maq-chiperia-1' WHERE id = 'c2'");async function u($,W,Te){const pe=O_($,W);if(pe>new Date(Date.now()-6e4).toISOString())return null;const fe=new Date(Date.now()-1).toISOString(),je=await Te();for(const ge of["producciones","movimientos","lecturas","limpiezas","compras","pagos_proveedor"])d(`UPDATE ${ge} SET fecha = ?, dia = ? WHERE fecha >= ?`,pe,$,fe);d("UPDATE limpiezas SET controlado_en = ? WHERE controlado_en >= ?",pe,fe),d("UPDATE producciones SET corregido_en = ? WHERE corregido_en >= ?",pe,fe);const He=e.db.exec("SELECT id, antes, despues FROM auditoria WHERE fecha >= ?",[fe])[0]?.values??[],we=ge=>typeof ge=="string"?ge.replace(/\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?Z/g,oo=>oo>=fe?pe:oo):ge;for(const[ge,oo,no]of He)d("UPDATE auditoria SET fecha = ?, antes = ?, despues = ? WHERE id = ?",pe,we(oo),we(no),ge);const No=(e.db.exec("SELECT DISTINCT codigo FROM lotes_mp WHERE creado_en >= ? AND codigo IS NOT NULL",[fe])[0]?.values??[]).map(ge=>ge[0]);for(const ge of No)p(ge,$);return d("UPDATE lotes_mp SET fecha_ingreso = ? WHERE creado_en >= ?",$,fe),d("UPDATE lotes_mp SET creado_en = ? WHERE creado_en >= ?",pe,fe),je}function p($,W){const Te=e.db.exec("SELECT proveedor_id, numero FROM lotes_proveedor WHERE codigo = ?",[$])[0]?.values[0];if(!Te)return;const[pe,fe]=Te,je=$.slice(0,3);let He;if(fe===0)He=`${je}-${W.slice(2).replaceAll("-","")}`,He!==$&&(d("DELETE FROM lotes_proveedor WHERE codigo = ?",$),d("INSERT OR IGNORE INTO lotes_proveedor (codigo, proveedor_id, dia, numero) VALUES (?, ?, ?, 0)",He,pe,W));else{const we=e.db.exec("SELECT COALESCE(MAX(numero), 0) + 1 FROM lotes_proveedor WHERE proveedor_id = ? AND dia = ? AND codigo <> ?",[pe,W,$])[0]?.values[0][0]??1;He=`${je}-${W.slice(2).replaceAll("-","")}-${we}`,d("UPDATE lotes_proveedor SET codigo = ?, dia = ?, numero = ? WHERE codigo = ?",He,W,we,$)}d("UPDATE lotes_mp SET codigo = ? WHERE codigo = ?",He,$),d("UPDATE movimientos SET lote = ? WHERE lote = ?",He,$),d("UPDATE compra_items SET lote = ? WHERE lote = ?",He,$)}function E($,W){if(!$?.lote)return null;const Te=e.db.exec("SELECT COALESCE(MAX(amasada), 0) + 1 FROM lotes_chipa WHERE dia = ? AND sector = ? AND id <> ?",[W,$.sector,$.lote.id])[0]?.values[0][0]??1,pe=`${$.lote.codigo.slice(0,2)}-${W.slice(2).replaceAll("-","")}-${Te}`;return d("UPDATE lotes_chipa SET codigo = ?, dia = ?, amasada = ? WHERE id = ?",pe,W,Te,$.lote.id),d("UPDATE movimientos SET lote = ? WHERE lote = ?",pe,$.lote.codigo),pe}const m={admin:await s("admin"),supervisor:await s("supervisor"),chiperia:await s("chiperia"),chipitas:await s("sticks"),panaderia:await s("panaderia"),cocina:await s("cocina")},f=Be(),T=Oe(f,-Jr),g=typeof location>"u"?"https://darkronier.github.io/Chipa-Tia-IS":location.href.split("#")[0].replace(/\/$/,"");await n(m.admin,"PATCH","/config",{correoReportes:"administracion@chipatia.com.py",urlPublica:g}).catch(()=>{}),await u(T,6,async()=>{for(const[$,W]of[["prod-cocina-10",24],["prod-cocina-15",10],["prod-cocina-04",18]])await n(m.admin,"POST","/ajustes",{sector:"cocina",productoId:$,tipo:"stock_inicial",cantidad:W,motivo:"Stock existente al empezar a usar el sistema"})});for(const[$,W,Te]of[["prod-chiperia-01",3e3,null],["prod-chiperia-02",3500,null],["prod-chiperia-03",4e3,null],["prod-chiperia-04",4500,null],["prod-chiperia-05",5e3,null],["prod-chipitas-01",6e3,null],["prod-panaderia-01",1e3,null],["prod-cocina-04",5e3,null],["prod-cocina-10",6e3,null],["prod-cocina-15",7e3,null],["prod-cocina-02",6e3,7e3],["prod-cocina-03",4e3,5e3],["prod-cocina-25",null,35e3],["prod-cocina-26",null,15e3]])await n(m.admin,"PATCH",`/productos/${$}`,{precioVenta:W,precioComedor:Te});const A=new Map;for(const[$,W,Te,pe,fe,je,He=fe]of[["chiperia","Queso Paraguay","kg","materia_prima",null,null],["chiperia","Almidón de mandioca","kg","materia_prima",null,null],["panaderia","Harina 000","kg","materia_prima",null,null],["cocina","Carne fileteada","kg","materia_prima",null,null],["cocina","Leche entera 1 L","unidades","materia_prima",9e3,null,null],["cocina","Gaseosa 500 ml","unidades","reventa",8e3,"cat-bebidas"],["cocina","Cerveza 1 L","unidades","reventa",15e3,"cat-bebidas"],["cocina","Agua 500 ml","unidades","reventa",5e3,"cat-bebidas"],["cocina","Helado Amandau 1 L","unidades","reventa",35e3,"cat-amandau",null],["cocina","Cucurucho Amandau","unidades","reventa",8e3,"cat-amandau",null],["cocina","Flan casero","unidades","elaborado",7e3,"cat-postres",8e3]]){const we=await n(m.admin,"POST","/productos",{sector:$,nombre:W,unidad:Te,tipo:pe,precioVenta:fe,precioComedor:He,categoriaId:je});A.set(W,we.id)}await Yc(e),await u(T,6.2,async()=>{for(const[$,W]of[["prod-cocina-02",40],["prod-cocina-03",40],[A.get("Flan casero"),24],[A.get("Gaseosa 500 ml"),48],[A.get("Cerveza 1 L"),24],[A.get("Agua 500 ml"),36]])await n(m.admin,"POST","/ajustes",{sector:"cocina",productoId:$,depositoId:"comedor",tipo:"stock_inicial",cantidad:W,motivo:"Stock existente al empezar a usar el sistema"})});const U=async($,W,Te,pe,fe="")=>(await n(m.admin,"POST","/proveedores",{nombre:$,codigo:W,ruc:Te,telefono:pe,notas:fe})).id,C=await U("Lácteos Tatiana","LAC","80023456-1","0981 222 333","Queso Paraguay fresco y leche. Entrega martes y viernes."),D=await U("Molinos del Sur","MOL","80034567-2","0971 444 555","Harina 000 y 0000 en bolsas de 25 y 50 kg."),h=await U("Distribuidora Central","DIC","80045678-3","021 600 700","Gaseosas, agua y jugos. Pedido mínimo: 5 cajones."),L=await U("Codipsa","COD","80056789-4","0983 111 222","Almidón de mandioca en bolsas de 25 kg."),B=await U("Lácteos Don Cayo","LDC","80090123-8","0976 555 666","Leche, manteca y queso Paraguay. Paga a 15 días."),x=await U("Frigorífico San Lorenzo","FRI","80067890-5","021 580 900","Carne vacuna y de cerdo. Pedido por WhatsApp hasta las 16:00.");for(const[$,W,Te,pe,fe]of[["Granja Avícola Itauguá","GRA","80078901-6","0985 333 444","Huevos por maple de 30 y pollo entero."],["Cervecería del Este","CER","80089012-7","061 570 300","Cerveza en lata y retornable. Pasa los jueves."],["Mercado 4 · Puesto Doña Rosa","MER","4567890-1","0991 777 888","Verduras, cebolla y locote. Solo contado."],["Distribuidora Guaraní","DIG","80001234-9","021 290 450","Aceite, azúcar, sal y descartables."]])await U($,W,Te,pe,fe);const J=($,W,Te,pe)=>u(W,Te,()=>n($,"POST","/compras",{diaCompra:W,...pe}));await n(m.admin,"POST","/gastos-fijos",{nombre:"Alquiler del local",categoria:"Alquiler",importe:45e5,diaDelMes:5}),await n(m.admin,"POST","/gastos-fijos",{nombre:"Sueldo de cajera",importe:28e5,diaDelMes:30,esSueldo:!0});const V=($,W)=>({id:e.db.exec("SELECT id FROM lotes_mp WHERE compra_id = ? AND producto_id = ?",[$.id,A.get(W)])[0].values[0][0]}),K=async($,W,Te,pe,fe)=>V(await J(m.supervisor,T,6.5,{proveedorId:$,comprobante:W,items:[{productoId:A.get(Te),cantidad:pe,precioUnitario:fe}]}),Te),k=await K(C,"001-002-0004400","Queso Paraguay",120,32e3),y=await K(L,"001-001-0007210","Almidón de mandioca",1300,5200),Z=await K(D,"001-001-0019850","Harina 000",1200,4500);await K(x,"001-004-0002315","Carne fileteada",300,38e3);const ue=await J(m.chiperia,Oe(T,7),6.5,{proveedorId:C,comprobante:"001-002-0004512",vencimiento:Oe(T,22),items:[{productoId:A.get("Queso Paraguay"),cantidad:120,precioUnitario:32e3}]}),ze=V(ue,"Queso Paraguay");await J(m.supervisor,Oe(T,7),9,{proveedorId:C,comprobante:"001-002-0004519",items:[{productoId:A.get("Leche entera 1 L"),cantidad:60,precioUnitario:6500}]});const le=await J(m.panaderia,Oe(T,3),8,{proveedorId:D,comprobante:"001-001-0019876",items:[{productoId:A.get("Harina 000"),cantidad:200,precioUnitario:4500}]});await J(m.supervisor,Oe(f,-2),10,{proveedorId:h,comprobante:"001-003-0000731",vencimiento:Oe(f,12),items:[{productoId:A.get("Gaseosa 500 ml"),cantidad:48,precioUnitario:5200},{productoId:A.get("Agua 500 ml"),cantidad:24,precioUnitario:2800}]}),await J(m.supervisor,Oe(T,1),7,{proveedorId:null,items:[{productoId:A.get("Carne fileteada"),cantidad:15,precioUnitario:38e3}]}),le&&await u(Oe(T,5),11,()=>n(m.admin,"POST",`/compras/${le.id}/pagos`,{total:!0,medio:"transferencia",diaPago:Oe(T,5)})),ue&&await u(Oe(T,10),11,()=>n(m.admin,"POST",`/compras/${ue.id}/pagos`,{importe:192e4,medio:"efectivo",diaPago:Oe(T,10)})),await J(m.supervisor,Oe(f,-2),6.5,{proveedorId:null,items:[{productoId:A.get("Leche entera 1 L"),cantidad:24,precioUnitario:6500}]});const Ie=V(await J(m.supervisor,Oe(T,9),6.5,{proveedorId:B,comprobante:"001-001-0003377",items:[{productoId:A.get("Queso Paraguay"),cantidad:40,precioUnitario:31e3}]}),"Queso Paraguay");await u(Oe(T,10),9,()=>n(m.admin,"PATCH",`/lotes-mp/${Ie.id}`,{bloqueado:!0}));const $o=new Map;for(const $ of["chiperia","chipitas","panaderia","cocina"])$o.set($,await n(m[$],"GET","/areas"));for(let $=Jr-1;$>=0;$--){const W=Oe(f,-$),Te=ss(W)===0,pe=$>7?k.id:ze.id,fe=await u(W,5.5,()=>n(m.chiperia,"POST","/producciones",{turno:"dia",lotesMP:[{id:pe,cantidad:3},{id:y.id,cantidad:5}],items:[{productoId:"prod-chiperia-01",cocinado:t(180,240),guardado:t(140,200)},{productoId:"prod-chiperia-03",cocinado:t(80,120),guardado:t(60,90)},{productoId:"prod-chiperia-09",cocinado:t(40,60),guardado:0}]})),je=E(fe,W),He=await u(W,9,()=>n(m.chiperia,"POST","/producciones",{turno:"dia",lotesMP:[{id:pe,cantidad:3},{id:y.id,cantidad:5},{id:Z.id,cantidad:8}],items:[{productoId:"prod-chiperia-02",cocinado:t(100,140),guardado:t(80,110)},{productoId:"prod-chiperia-05",cocinado:t(30,50),guardado:t(20,40)}]})),we=E(He,W);je&&we&&(await u(W,10.5,()=>n(m.chiperia,"POST","/envios",{sucursalId:$%2?"suc-ruta1":"suc-centro",items:[{productoId:"prod-chiperia-01",lote:je,cantidad:100},{productoId:"prod-chiperia-02",lote:we,cantidad:50}]})),await u(W,14,()=>n(m.chiperia,"POST","/salidas",{productoId:"prod-chiperia-03",lote:je,cantidad:30}))),await u(W,6,()=>n(m.cocina,"POST","/producciones",{turno:"dia",items:[{productoId:"prod-cocina-10",cocinado:t(28,40),guardado:t(8,14)},{productoId:"prod-cocina-15",cocinado:t(12,18),guardado:t(4,8)},{productoId:"prod-cocina-16",cocinado:t(15,25),guardado:0},{productoId:"prod-cocina-19",cocinado:t(10,16),guardado:0},{productoId:"prod-cocina-25",cocinado:t(30,45),guardado:0}],materiaPrima:[{productoId:A.get("Carne fileteada"),cantidad:t(6,9)},{productoId:A.get("Harina 000"),cantidad:4}]})),await u(W,17,()=>n(m.cocina,"POST","/producciones",{turno:"noche",items:[{productoId:"prod-cocina-04",cocinado:t(20,30),guardado:t(6,10)},{productoId:"prod-cocina-07",cocinado:t(15,25),guardado:t(4,8)}],materiaPrima:[{productoId:A.get("Carne fileteada"),cantidad:t(3,5)},{productoId:A.get("Harina 000"),cantidad:3}]})),await u(W,11,()=>n(m.cocina,"POST","/salidas",{productoId:"prod-cocina-04",cantidad:t(3,6)})),await u(W,12,()=>n(m.cocina,"POST","/envios",{sucursalId:["suc-centro","suc-ruta1","suc-encarnacion"][$%3],items:[{productoId:"prod-cocina-10",cantidad:t(4,6)},{productoId:"prod-cocina-15",cantidad:t(2,4)}]}));const No=await u(W,7,()=>n(m.chipitas,"POST","/producciones",{turno:"dia",items:[{productoId:"prod-chipitas-01",cocinado:t(150,250),guardado:t(250,350)},{productoId:"prod-chipitas-02",cocinado:t(40,80),guardado:t(80,120)}],materiaPrima:[{productoId:A.get("Almidón de mandioca"),cantidad:t(15,25)},{productoId:A.get("Harina 000"),cantidad:t(3,5)}]})),ge=E(No,W);ge&&await u(W,13,()=>n(m.chipitas,"POST","/envios",{sucursalId:$%2?"suc-encarnacion":"suc-centro",items:[{productoId:"prod-chipitas-01",lote:ge,cantidad:t(150,220)},{productoId:"prod-chipitas-02",lote:ge,cantidad:t(40,70)}]}));const oo=await u(W,4.5,()=>n(m.panaderia,"POST","/producciones",{turno:"dia",items:[{productoId:"prod-panaderia-01",cocinado:t(300,450),guardado:0},{productoId:"prod-panaderia-02",cocinado:t(80,120),guardado:t(20,40)},{productoId:"prod-panaderia-03",cocinado:t(50,80),guardado:t(30,50)}],materiaPrima:[{productoId:A.get("Harina 000"),cantidad:12.5}]})),no=E(oo,W);no&&await u(W,8,()=>n(m.panaderia,"POST","/envios",{sucursalId:"suc-ruta1",items:[{productoId:"prod-panaderia-02",lote:no,cantidad:t(10,20)}]}));const Ya=[["cocina","maq-cocina-1","inicio",2,4],["cocina","maq-cocina-2","inicio",-21,-18],["cocina","maq-cocina-3","inicio",-22,-18],["cocina","maq-cocina-4","inicio",-24,-19],["cocina","maq-cocina-6","inicial",3,7],["cocina","maq-cocina-7","inicial",65,72],["chiperia","maq-chiperia-1","inicio",-22,-18],["chiperia","maq-chiperia-2","inicio",-25,-19]];for(const[de,[$e,Ke,Oo,To,ia]]of Ya.entries())for(const[Ue,ta]of[[0,Oo],[1,Oo==="inicial"?"intermedia":"fin"]]){let fo=t(To*10,ia*10)/10;const na=$===3&&de===0&&Ue===1||$===8&&de===1&&Ue===0||$===5&&de===5&&Ue===1||$===1&&de===6&&Ue===1;na&&(fo=de===0?9:de===5?58:-14),await u(W,Ue?18:5.2+de*.05,()=>n(m[$e],"POST","/lecturas",{maquinaId:Ke,momento:ta,estado:"funciona",temperatura:fo,observacion:na?"Se avisó al encargado y se revisó la puerta.":""}))}$===6&&await u(W,10,()=>n(m.cocina,"POST","/lecturas",{maquinaId:"maq-cocina-5",momento:"otro",estado:"con_fallas",temperatura:null,observacion:"Una resistencia no calienta; tarda el doble en cocinar.",mantenimiento:"Cambio de resistencia",mantenimientoPor:"Electro Bogado (técnico)"}));const Ka=[["chiperia",["chiperia"]],["chipitas",["chipitas"]],["panaderia",["panaderia"]],["cocina",$%2?["cocina","lavadero"]:["cocina","buffet"]]];for(const[de,$e]of Ka)for(const Ke of $e){const Oo=$o.get(de).find(Ue=>Ue.id===Ke);if(!Oo)continue;const To=Oo.tareas.filter(Ue=>Ue.activo).map((Ue,ta)=>{const fo=Te&&ta%3===0?"XX":i()<.06?"-":"X";return{tareaId:Ue.id,marca:fo,numero:Ue.pideNumero?String(1+ta%2):null}}),ia=await u(W,15.5,()=>n(m[de],"POST","/limpiezas",{areaId:Ke,marcas:To,comentario:To.some(Ue=>Ue.marca==="-")?"Faltó producto de limpieza.":""}));ia&&$>=2&&await u(W,19,()=>n(m.admin,"POST",`/limpiezas/${ia.id}/control`))}if($===4){await u(W,16,()=>n(m.admin,"POST","/ajustes",{sector:"cocina",productoId:"prod-cocina-10",tipo:"merma",cantidad:2,motivo:"Se rompieron al sacarlas del freezer"}));const $e=(await n(m.admin,"GET","/stock?sector=chiperia")).find(Ke=>Ke.productoId==="prod-chiperia-02")?.lotes.find(Ke=>(Ke.porDeposito.frio??0)>0);$e&&await u(W,16.2,()=>n(m.admin,"POST","/ajustes",{sector:"chiperia",productoId:"prod-chiperia-02",lote:$e.lote,tipo:"vencimiento",depositoId:"frio",cantidad:Math.min(10,$e.porDeposito.frio??0),motivo:"Pasó la fecha de consumo en el congelador"}))}if($===2){const[de]=await n(m.admin,"GET",`/producciones?sector=cocina&desde=${W}&hasta=${W}`),$e=de?.items[0];$e&&await u(W,20,()=>n(m.admin,"PATCH",`/producciones/${de.id}`,{items:[{productoId:$e.productoId,cocinado:$e.cocinado+2,guardado:$e.guardado}]}))}}d("DELETE FROM sesiones")}const A_="968fd00b39ce499c36235cb0514e8fdebac06bf132f80b3693d5c95da62d3fc5";async function w_(e){if(e.size>5e5)throw new Error("Archivo demasiado grande");const o=await e.arrayBuffer(),a=new Uint8Array(await crypto.subtle.digest("SHA-256",o));if(Array.from(a,i=>i.toString(16).padStart(2,"0")).join("")!==A_)throw new Error("No es el catálogo aprobado");return JSON.parse(new TextDecoder().decode(o))}async function C_(e,o){const a=await Vt(e),i=new Date().toISOString(),t=Be(i),n=[a.prepare("DELETE FROM productos WHERE por_kilo=0")];if(o.forEach(([s,d,u,p,E,m,f,T,g,A,U,C,D,h],L)=>{const B=`catalogo-${String(L+1).padStart(4,"0")}`;n.push(a.prepare(`INSERT INTO productos(id,codigo,nombre,categoria_id,unidad,precio_venta,precio_comedor,
      precio_mayorista,precio_eventos,cantidad_alerta,iva,tipo,deposito_default_id,sector,sin_stock,orden)
      VALUES(?,?,?,(SELECT id FROM categorias WHERE nombre=? AND activo=1),?,?,?,?,?,?,?,?,
      (SELECT id FROM depositos WHERE codigo=? AND activo=1),?,?,?)`).bind(B,s,d,u,p,E,m,f,T,A,U,C,D,h,+(D===null),L+1)),g&&n.push(a.prepare(`INSERT INTO movimientos(id,sector,producto_id,deposito_id,tipo,cantidad,usuario_id,fecha,dia,motivo)
      SELECT ?,sector,id,deposito_default_id,'stock_inicial',?,'usr-admin',?,?,'Saldo inicial del catálogo' FROM productos WHERE id=?`).bind("apertura-"+B,g,i,t,B))}),await a.batch(n),await Yc(a),a.db.exec("PRAGMA foreign_key_check").length||a.db.exec("SELECT 1 FROM productos WHERE por_kilo=0 AND sin_stock != (deposito_default_id IS NULL)").length)throw new Error("Revisá las referencias del catálogo");return a}const D_="chipa-tia-dev-demo-catalogo-v1",uo="base",bi="sqlite",Qr="version-ejemplo",y_=7;function An(){return new Promise((e,o)=>{const a=indexedDB.open(D_,1);a.onupgradeneeded=()=>a.result.createObjectStore(uo),a.onsuccess=()=>e(a.result),a.onerror=()=>o(a.error)})}async function U_(e){try{const o=await An();return await new Promise(a=>{const i=o.transaction(uo).objectStore(uo).get(e);i.onsuccess=()=>a(i.result),i.onerror=()=>a(void 0)})}catch{return}}async function zt(){const e=await U_(bi);return e instanceof Uint8Array?e:void 0}async function H_(e){if(!e)return!!await zt();const o=await w_(e),a=await cs({locateFile:()=>us}),i=await C_(a,o),t=i.exportar();i.db.close();const n=await An();return await new Promise((s,d)=>{const u=n.transaction(uo,"readwrite");u.oncomplete=()=>s(),u.onabort=()=>d(u.error),u.objectStore(uo).add(t,bi)}),!!await zt()}async function Kc(e){try{const o=await An();await new Promise(a=>{const i=o.transaction(uo,"readwrite");e?(i.objectStore(uo).put(e,bi),i.objectStore(uo).put(y_,Qr)):(i.objectStore(uo).delete(bi),i.objectStore(uo).delete(Qr)),i.oncomplete=()=>a(),i.onerror=()=>a()})}catch{}}let Zr=null,Ot=null,It=!1,Jc=null;function Qc(e){if(Ot){It=!0;return}Ot=Kc(e.exportar()).finally(()=>{Ot=null,It&&Jc===e&&(It=!1,Qc(e))})}async function M_(){const e=await cs({locateFile:()=>us}),o=await zt();if(!o)throw new Error("Falta activar el catálogo de DEV");let a=null;if(o)try{a=await Vt(e,o),await a.prepare("SELECT 1 FROM configuracion LIMIT 1").all()}catch(i){throw i}return a||(a=await Vt(e),await I_(a),await Kc(a.exportar())),Jc=a,a.alEscribir=()=>Qc(a),{app:kc(),env:{DB:a,MODO_DEMO:"1"},d1:a}}async function P_(e){Zr??=M_();const{app:o,env:a}=await Zr;return o.fetch(e,a)}export{y_ as VERSION_EJEMPLO,P_ as fetchDemo,H_ as prepararCatalogo};
