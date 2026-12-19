import{d as sa,o as Hn,S as Sa,e as Ft,p as pe,a as Tu,m as ci,T as Nu,N as Pn,D as Se,c as wo,b as $n,f as Wn,M as hu,U as Xn,g as lo,t as Bn,h as na,i as fu,j as xn,k as vu,l as Vn,n as kr,q as bu,s as Re,r as gu,u as zn,v as xa,w as Lu,C as Ru,I as Su,x as Ou,y as Iu,z as Au,A as wu,B as Cu,E as Du,F as yu,G as Uu,H as Mu,J as qu,K as ju,L as kn,R as gt}from"./index-BrJM8aJr.js";function Fu(e){return e&&e.__esModule&&Object.prototype.hasOwnProperty.call(e,"default")?e.default:e}var ct={exports:{}},Gr;function Hu(){return Gr||(Gr=1,(function(e,a){var o=void 0,i=function(t){return o||(o=new Promise(function(r,s){var u=typeof t<"u"?t:{},c=u.onAbort;u.onAbort=function(n){s(new Error(n)),c&&c(n)},u.postRun=u.postRun||[],u.postRun.push(function(){r(u)}),e=void 0;var p;p||=typeof u<"u"?u:{};var E=!!globalThis.window,m=!!globalThis.WorkerGlobalScope;p.onRuntimeInitialized=function(){function n(v,I){switch(typeof I){case"boolean":Eu(v,I?1:0);break;case"number":lu(v,I);break;case"string":pu(v,I,-1,-1);break;case"object":if(I===null)Br(v);else if(I.length!=null){var z=oi(I.length);V.set(I,z),mu(v,z,I.length,-1),go(z)}else ti(v,"Wrong API use : tried to return a value of an unknown type ("+I+").",-1);break;default:Br(v)}}function d(v,I){for(var z=[],J=0;J<v;J+=1){var oe=$e(I+4*J,"i32"),le=nu(oe);if(le===1||le===2)oe=uu(oe);else if(le===3)oe=du(oe);else if(le===4){le=oe,oe=su(le),le=cu(le);for(var Ye=new Uint8Array(oe),xe=0;xe<oe;xe+=1)Ye[xe]=V[le+xe];oe=Ye}else oe=null;z.push(oe)}return z}function l(v,I){this.Qa=v,this.db=I,this.Oa=1,this.yb=[]}function _(v,I){if(this.db=I,this.ob=ai(v),this.ob===null)throw Error("Unable to allocate memory for the SQL string");this.ub=this.ob,this.gb=this.Fb=null}function f(v){if(this.filename="dbfile_"+(4294967295*Math.random()>>>0),v!=null){var I=this.filename,z="/",J=I;if(z&&(z=typeof z=="string"?z:Ki(z),J=I?Ta(z+"/"+I):z),I=mr(!0,!0),J=qc(J,I),v){if(typeof v=="string"){z=Array(v.length);for(var oe=0,le=v.length;oe<le;++oe)z[oe]=v.charCodeAt(oe);v=z}Jo(J,I|146),z=no(J,577),Cr(z,v,0,v.length,0),ot(z),Jo(J,I)}}this.handleError(Q(this.filename,g)),this.db=$e(g,"i32"),Vr(this.db),this.pb={},this.Sa={}}var g=Wa(4),O=p.cwrap,Q=O("sqlite3_open","number",["string","number"]),Te=O("sqlite3_close_v2","number",["number"]),ie=O("sqlite3_exec","number",["number","string","number","number","number"]),fe=O("sqlite3_changes","number",["number"]),ye=O("sqlite3_prepare_v2","number",["number","string","number","number","number"]),Hr=O("sqlite3_sql","string",["number"]),Bc=O("sqlite3_normalized_sql","string",["number"]),Pr=O("sqlite3_prepare_v2","number",["number","number","number","number","number"]),xc=O("sqlite3_bind_text","number",["number","number","number","number","number"]),$r=O("sqlite3_bind_blob","number",["number","number","number","number","number"]),Vc=O("sqlite3_bind_double","number",["number","number","number"]),zc=O("sqlite3_bind_int","number",["number","number","number"]),kc=O("sqlite3_bind_parameter_index","number",["number","string"]),Gc=O("sqlite3_step","number",["number"]),Yc=O("sqlite3_errmsg","string",["number"]),Kc=O("sqlite3_column_count","number",["number"]),Jc=O("sqlite3_data_count","number",["number"]),Qc=O("sqlite3_column_double","number",["number","number"]),Wr=O("sqlite3_column_text","string",["number","number"]),Zc=O("sqlite3_column_blob","number",["number","number"]),eu=O("sqlite3_column_bytes","number",["number","number"]),au=O("sqlite3_column_type","number",["number","number"]),ou=O("sqlite3_column_name","string",["number","number"]),iu=O("sqlite3_reset","number",["number"]),tu=O("sqlite3_clear_bindings","number",["number"]),ru=O("sqlite3_finalize","number",["number"]),Xr=O("sqlite3_create_function_v2","number","number string number number number number number number number".split(" ")),nu=O("sqlite3_value_type","number",["number"]),su=O("sqlite3_value_bytes","number",["number"]),du=O("sqlite3_value_text","string",["number"]),cu=O("sqlite3_value_blob","number",["number"]),uu=O("sqlite3_value_double","number",["number"]),lu=O("sqlite3_result_double","",["number","number"]),Br=O("sqlite3_result_null","",["number"]),pu=O("sqlite3_result_text","",["number","string","number","number"]),mu=O("sqlite3_result_blob","",["number","number","number","number"]),Eu=O("sqlite3_result_int","",["number","number"]),ti=O("sqlite3_result_error","",["number","string","number"]),xr=O("sqlite3_aggregate_context","number",["number","number"]),Vr=O("RegisterExtensionFunctions","number",["number"]),zr=O("sqlite3_update_hook","number",["number","number","number"]);l.prototype.bind=function(v){if(!this.Qa)throw"Statement closed";return this.reset(),Array.isArray(v)?this.Wb(v):v!=null&&typeof v=="object"?this.Xb(v):!0},l.prototype.step=function(){if(!this.Qa)throw"Statement closed";this.Oa=1;var v=Gc(this.Qa);switch(v){case 100:return!0;case 101:return!1;default:throw this.db.handleError(v)}},l.prototype.Pb=function(v){return v==null&&(v=this.Oa,this.Oa+=1),Qc(this.Qa,v)},l.prototype.hc=function(v){if(v==null&&(v=this.Oa,this.Oa+=1),v=Wr(this.Qa,v),typeof BigInt!="function")throw Error("BigInt is not supported");return BigInt(v)},l.prototype.mc=function(v){return v==null&&(v=this.Oa,this.Oa+=1),Wr(this.Qa,v)},l.prototype.getBlob=function(v){v==null&&(v=this.Oa,this.Oa+=1);var I=eu(this.Qa,v);v=Zc(this.Qa,v);for(var z=new Uint8Array(I),J=0;J<I;J+=1)z[J]=V[v+J];return z},l.prototype.get=function(v,I){I=I||{},v!=null&&this.bind(v)&&this.step(),v=[];for(var z=Jc(this.Qa),J=0;J<z;J+=1)switch(au(this.Qa,J)){case 1:var oe=I.useBigInt?this.hc(J):this.Pb(J);v.push(oe);break;case 2:v.push(this.Pb(J));break;case 3:v.push(this.mc(J));break;case 4:v.push(this.getBlob(J));break;default:v.push(null)}return v},l.prototype.Db=function(){for(var v=[],I=Kc(this.Qa),z=0;z<I;z+=1)v.push(ou(this.Qa,z));return v},l.prototype.Ob=function(v,I){v=this.get(v,I),I=this.Db();for(var z={},J=0;J<I.length;J+=1)z[I[J]]=v[J];return z},l.prototype.lc=function(){return Hr(this.Qa)},l.prototype.ic=function(){return Bc(this.Qa)},l.prototype.Jb=function(v){return v!=null&&this.bind(v),this.step(),this.reset()},l.prototype.Lb=function(v,I){I==null&&(I=this.Oa,this.Oa+=1),v=ai(v),this.yb.push(v),this.db.handleError(xc(this.Qa,I,v,-1,0))},l.prototype.Vb=function(v,I){I==null&&(I=this.Oa,this.Oa+=1);var z=oi(v.length);V.set(v,z),this.yb.push(z),this.db.handleError($r(this.Qa,I,z,v.length,0))},l.prototype.Kb=function(v,I){I==null&&(I=this.Oa,this.Oa+=1),this.db.handleError((v===(v|0)?zc:Vc)(this.Qa,I,v))},l.prototype.Yb=function(v){v==null&&(v=this.Oa,this.Oa+=1),$r(this.Qa,v,0,0,0)},l.prototype.Mb=function(v,I){switch(I==null&&(I=this.Oa,this.Oa+=1),typeof v){case"string":this.Lb(v,I);return;case"number":this.Kb(v,I);return;case"bigint":this.Lb(v.toString(),I);return;case"boolean":this.Kb(v+0,I);return;case"object":if(v===null){this.Yb(I);return}if(v.length!=null){this.Vb(v,I);return}}throw"Wrong API use : tried to bind a value of an unknown type ("+v+")."},l.prototype.Xb=function(v){var I=this;return Object.keys(v).forEach(function(z){var J=kc(I.Qa,z);J!==0&&I.Mb(v[z],J)}),!0},l.prototype.Wb=function(v){for(var I=0;I<v.length;I+=1)this.Mb(v[I],I+1);return!0},l.prototype.reset=function(){return this.Cb(),tu(this.Qa)===0&&iu(this.Qa)===0},l.prototype.Cb=function(){for(var v;(v=this.yb.pop())!==void 0;)go(v)},l.prototype.cb=function(){this.Cb();var v=ru(this.Qa)===0;return delete this.db.pb[this.Qa],this.Qa=0,v},_.prototype.next=function(){if(this.ob===null)return{done:!0};if(this.gb!==null&&(this.gb.cb(),this.gb=null),!this.db.db)throw this.Ab(),Error("Database closed");var v=Ro(),I=Wa(4);qa(g),qa(I);try{this.db.handleError(Pr(this.db.db,this.ub,-1,g,I)),this.ub=$e(I,"i32");var z=$e(g,"i32");return z===0?(this.Ab(),{done:!0}):(this.gb=new l(z,this.db),this.db.pb[z]=this.gb,{value:this.gb,done:!1})}catch(J){throw this.Fb=ue(this.ub),this.Ab(),J}finally{Lo(v)}},_.prototype.Ab=function(){go(this.ob),this.ob=null},_.prototype.jc=function(){return this.Fb!==null?this.Fb:ue(this.ub)},typeof Symbol=="function"&&typeof Symbol.iterator=="symbol"&&(_.prototype[Symbol.iterator]=function(){return this}),f.prototype.Jb=function(v,I){if(!this.db)throw"Database closed";if(I){v=this.Gb(v,I);try{v.step()}finally{v.cb()}}else this.handleError(ie(this.db,v,0,0,g));return this},f.prototype.exec=function(v,I,z){if(!this.db)throw"Database closed";var J=Ro(),oe=null,le=null,Ye=null;try{Ye=le=ai(v);var xe=Wa(4);for(v=[];$e(Ye,"i8")!==0;){qa(g),qa(xe),this.handleError(Pr(this.db,Ye,-1,g,xe));var ea=$e(g,"i32");if(Ye=$e(xe,"i32"),ea!==0){var Xe=null;for(oe=new l(ea,this),I!=null&&oe.bind(I);oe.step();)Xe===null&&(Xe={columns:oe.Db(),values:[]},v.push(Xe)),Xe.values.push(oe.get(null,z));oe.cb()}}return v}catch(So){throw oe&&oe.cb(),So}finally{le&&go(le),Lo(J)}},f.prototype.ec=function(v,I,z,J,oe){typeof I=="function"&&(J=z,z=I,I=void 0),v=this.Gb(v,I);try{for(;v.step();)z(v.Ob(null,oe))}finally{v.cb()}if(typeof J=="function")return J()},f.prototype.Gb=function(v,I){if(qa(g),this.handleError(ye(this.db,v,-1,g,0)),v=$e(g,"i32"),v===0)throw"Nothing to prepare";var z=new l(v,this);return I!=null&&z.bind(I),this.pb[v]=z},f.prototype.pc=function(v){return new _(v,this)},f.prototype.fc=function(){Object.values(this.pb).forEach(function(I){I.cb()}),Object.values(this.Sa).forEach(fa),this.Sa={},this.handleError(Te(this.db));var v=jc(this.filename);return this.handleError(Q(this.filename,g)),this.db=$e(g,"i32"),Vr(this.db),v},f.prototype.close=function(){this.db!==null&&(Object.values(this.pb).forEach(function(v){v.cb()}),Object.values(this.Sa).forEach(fa),this.Sa={},this.fb&&(fa(this.fb),this.fb=void 0),this.handleError(Te(this.db)),Sr("/"+this.filename),this.db=null)},f.prototype.handleError=function(v){if(v===0)return null;throw v=Yc(this.db),Error(v)},f.prototype.kc=function(){return fe(this.db)},f.prototype.bc=function(v,I){Object.prototype.hasOwnProperty.call(this.Sa,v)&&(fa(this.Sa[v]),delete this.Sa[v]);var z=bo(function(J,oe,le){oe=d(oe,le);try{var Ye=I.apply(null,oe)}catch(xe){ti(J,xe,-1);return}n(J,Ye)},"viii");return this.Sa[v]=z,this.handleError(Xr(this.db,v,I.length,1,0,z,0,0,0)),this},f.prototype.ac=function(v,I){var z=I.init||function(){return null},J=I.finalize||function(ea){return ea},oe=I.step;if(!oe)throw"An aggregate function must have a step function in "+v;var le={};Object.hasOwnProperty.call(this.Sa,v)&&(fa(this.Sa[v]),delete this.Sa[v]),I=v+"__finalize",Object.hasOwnProperty.call(this.Sa,I)&&(fa(this.Sa[I]),delete this.Sa[I]);var Ye=bo(function(ea,Xe,So){var Xa=xr(ea,1);Object.hasOwnProperty.call(le,Xa)||(le[Xa]=z()),Xe=d(Xe,So),Xe=[le[Xa]].concat(Xe);try{le[Xa]=oe.apply(null,Xe)}catch(_u){delete le[Xa],ti(ea,_u,-1)}},"viii"),xe=bo(function(ea){var Xe=xr(ea,1);try{var So=J(le[Xe])}catch(Xa){delete le[Xe],ti(ea,Xa,-1);return}n(ea,So),delete le[Xe]},"vi");return this.Sa[v]=Ye,this.Sa[I]=xe,this.handleError(Xr(this.db,v,oe.length-1,1,0,0,Ye,xe,0)),this},f.prototype.vc=function(v){return this.fb&&(zr(this.db,0,0),fa(this.fb),this.fb=void 0),v?(this.fb=bo(function(I,z,J,oe,le){switch(z){case 18:I="insert";break;case 23:I="update";break;case 9:I="delete";break;default:throw"unknown operationCode in updateHook callback: "+z}if(J=ue(J),oe=ue(oe),le>Number.MAX_SAFE_INTEGER)throw"rowId too big to fit inside a Number";v(I,J,oe,Number(le))},"viiiij"),zr(this.db,this.fb,0),this):this},l.prototype.bind=l.prototype.bind,l.prototype.step=l.prototype.step,l.prototype.get=l.prototype.get,l.prototype.getColumnNames=l.prototype.Db,l.prototype.getAsObject=l.prototype.Ob,l.prototype.getSQL=l.prototype.lc,l.prototype.getNormalizedSQL=l.prototype.ic,l.prototype.run=l.prototype.Jb,l.prototype.reset=l.prototype.reset,l.prototype.freemem=l.prototype.Cb,l.prototype.free=l.prototype.cb,_.prototype.next=_.prototype.next,_.prototype.getRemainingSQL=_.prototype.jc,f.prototype.run=f.prototype.Jb,f.prototype.exec=f.prototype.exec,f.prototype.each=f.prototype.ec,f.prototype.prepare=f.prototype.Gb,f.prototype.iterateStatements=f.prototype.pc,f.prototype.export=f.prototype.fc,f.prototype.close=f.prototype.close,f.prototype.handleError=f.prototype.handleError,f.prototype.getRowsModified=f.prototype.kc,f.prototype.create_function=f.prototype.bc,f.prototype.create_aggregate=f.prototype.ac,f.prototype.updateHook=f.prototype.vc,p.Database=f};var b="./this.program",h=globalThis.document?.currentScript?.src;m&&(h=self.location.href);var L="",C,j;if(E||m){try{L=new URL(".",h).href}catch{}m&&(j=n=>{var d=new XMLHttpRequest;return d.open("GET",n,!1),d.responseType="arraybuffer",d.send(null),new Uint8Array(d.response)}),C=async n=>{if(n=await fetch(n,{credentials:"same-origin"}),n.ok)return n.arrayBuffer();throw Error(n.status+" : "+n.url)}}var U=console.log.bind(console),D=console.error.bind(console),N,w=!1,Y,V,S,X,x,G,M,re,Le;function Ma(){var n=ii.buffer;V=new Int8Array(n),X=new Int16Array(n),S=new Uint8Array(n),x=new Int32Array(n),G=new Uint32Array(n),M=new Float32Array(n),re=new Float64Array(n),Le=new BigInt64Array(n),new BigUint64Array(n)}function ia(n){throw p.onAbort?.(n),n="Aborted("+n+")",D(n),w=!0,new WebAssembly.RuntimeError(n+". Build with -sASSERTIONS for more info.")}var y;async function P(n){if(!N)try{var d=await C(n);return new Uint8Array(d)}catch{}if(n==y&&N)n=new Uint8Array(N);else if(j)n=j(n);else throw"both async and sync fetching of the wasm failed";return n}async function me(n,d){try{var l=await P(n);return await WebAssembly.instantiate(l,d)}catch(_){D(`failed to asynchronously prepare wasm: ${_}`),ia(_)}}async function se(n){var d=y;if(!N)try{var l=fetch(d,{credentials:"same-origin"});return await WebAssembly.instantiateStreaming(l,n)}catch(_){D(`wasm streaming compile failed: ${_}`),D("falling back to ArrayBuffer instantiation")}return me(d,n)}class Ne{name="ExitStatus";constructor(d){this.message=`Program terminated with exit(${d})`,this.status=d}}var qe=n=>{for(;0<n.length;)n.shift()(p)},Ce=[],Be=[],ho=()=>{var n=p.preRun.shift();Be.push(n)},be=0,ke=null;function $e(n,d="i8"){switch(d.endsWith("*")&&(d="*"),d){case"i1":return V[n];case"i8":return V[n];case"i16":return X[n>>1];case"i32":return x[n>>2];case"i64":return Le[n>>3];case"float":return M[n>>2];case"double":return re[n>>3];case"*":return G[n>>2];default:ia(`invalid type for getValue: ${d}`)}}var ao=!0;function qa(n){var d="i32";switch(d.endsWith("*")&&(d="*"),d){case"i1":V[n]=0;break;case"i8":V[n]=0;break;case"i16":X[n>>1]=0;break;case"i32":x[n>>2]=0;break;case"i64":Le[n>>3]=BigInt(0);break;case"float":M[n>>2]=0;break;case"double":re[n>>3]=0;break;case"*":G[n>>2]=0;break;default:ia(`invalid type for setValue: ${d}`)}}var De=new TextDecoder,Fe=(n,d,l,_)=>{if(l=d+l,_)return l;for(;n[d]&&!(d>=l);)++d;return d},ue=(n,d,l)=>n?De.decode(S.subarray(n,Fe(S,n,d,l))):"",_a=(n,d)=>{for(var l=0,_=n.length-1;0<=_;_--){var f=n[_];f==="."?n.splice(_,1):f===".."?(n.splice(_,1),l++):l&&(n.splice(_,1),l--)}if(d)for(;l;l--)n.unshift("..");return n},Ta=n=>{var d=n.charAt(0)==="/",l=n.slice(-1)==="/";return(n=_a(n.split("/").filter(_=>!!_),!d).join("/"))||d||(n="."),n&&l&&(n+="/"),(d?"/":"")+n},ja=n=>{var d=/^(\/?|)([\s\S]*?)((?:\.{1,2}|[^\/]+?|)(\.[^.\/]*|))(?:[\/]*)$/.exec(n).slice(1);return n=d[0],d=d[1],!n&&!d?".":(d&&=d.slice(0,-1),n+d)},Oe=n=>n&&n.match(/([^\/]+|\/)\/*$/)[1],oo=()=>n=>crypto.getRandomValues(n),Fa=n=>{(Fa=oo())(n)},zo=(...n)=>{for(var d="",l=!1,_=n.length-1;-1<=_&&!l;_--){if(l=0<=_?n[_]:"/",typeof l!="string")throw new TypeError("Arguments to path.resolve must be strings");if(!l)return"";d=l+"/"+d,l=l.charAt(0)==="/"}return d=_a(d.split("/").filter(f=>!!f),!l).join("/"),(l?"/":"")+d||"."},ko=n=>{var d=Fe(n,0);return De.decode(n.buffer?n.subarray(0,d):new Uint8Array(n.slice(0,d)))},Gi=[],io=n=>{for(var d=0,l=0;l<n.length;++l){var _=n.charCodeAt(l);127>=_?d++:2047>=_?d+=2:55296<=_&&57343>=_?(d+=4,++l):d+=3}return d},ta=(n,d,l,_)=>{if(!(0<_))return 0;var f=l;_=l+_-1;for(var g=0;g<n.length;++g){var O=n.codePointAt(g);if(127>=O){if(l>=_)break;d[l++]=O}else if(2047>=O){if(l+1>=_)break;d[l++]=192|O>>6,d[l++]=128|O&63}else if(65535>=O){if(l+2>=_)break;d[l++]=224|O>>12,d[l++]=128|O>>6&63,d[l++]=128|O&63}else{if(l+3>=_)break;d[l++]=240|O>>18,d[l++]=128|O>>12&63,d[l++]=128|O>>6&63,d[l++]=128|O&63,g++}}return d[l]=0,l-f},lr=[];function pr(n,d){lr[n]={input:[],output:[],kb:d},et(n,Ic)}var Ic={open(n){var d=lr[n.node.nb];if(!d)throw new q(43);n.Va=d,n.seekable=!1},close(n){n.Va.kb.lb(n.Va)},lb(n){n.Va.kb.lb(n.Va)},read(n,d,l,_){if(!n.Va||!n.Va.kb.Qb)throw new q(60);for(var f=0,g=0;g<_;g++){try{var O=n.Va.kb.Qb(n.Va)}catch{throw new q(29)}if(O===void 0&&f===0)throw new q(6);if(O==null)break;f++,d[l+g]=O}return f&&(n.node.$a=Date.now()),f},write(n,d,l,_){if(!n.Va||!n.Va.kb.Hb)throw new q(60);try{for(var f=0;f<_;f++)n.Va.kb.Hb(n.Va,d[l+f])}catch{throw new q(29)}return _&&(n.node.Ua=n.node.Ta=Date.now()),f}},Ac={Qb(){e:{if(!Gi.length){var n=null;if(globalThis.window?.prompt&&(n=window.prompt("Input: "),n!==null&&(n+=`
`)),!n){var d=null;break e}d=Array(io(n)+1),n=ta(n,d,0,d.length),d.length=n,Gi=d}d=Gi.shift()}return d},Hb(n,d){d===null||d===10?(U(ko(n.output)),n.output=[]):d!=0&&n.output.push(d)},lb(n){0<n.output?.length&&(U(ko(n.output)),n.output=[])},Dc(){return{yc:25856,Ac:5,xc:191,zc:35387,wc:[3,28,127,21,4,0,1,0,17,19,26,0,18,15,23,22,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]}},Ec(){return 0},Fc(){return[24,80]}},wc={Hb(n,d){d===null||d===10?(D(ko(n.output)),n.output=[]):d!=0&&n.output.push(d)},lb(n){0<n.output?.length&&(D(ko(n.output)),n.output=[])}},ae={Za:null,ab(){return ae.createNode(null,"/",16895,0)},createNode(n,d,l,_){if((l&61440)===24576||(l&61440)===4096)throw new q(63);return ae.Za||(ae.Za={dir:{node:{Wa:ae.La.Wa,Xa:ae.La.Xa,mb:ae.La.mb,rb:ae.La.rb,Tb:ae.La.Tb,xb:ae.La.xb,vb:ae.La.vb,Ib:ae.La.Ib,wb:ae.La.wb},stream:{Ya:ae.Ma.Ya}},file:{node:{Wa:ae.La.Wa,Xa:ae.La.Xa},stream:{Ya:ae.Ma.Ya,read:ae.Ma.read,write:ae.Ma.write,sb:ae.Ma.sb,tb:ae.Ma.tb}},link:{node:{Wa:ae.La.Wa,Xa:ae.La.Xa,eb:ae.La.eb},stream:{}},Nb:{node:{Wa:ae.La.Wa,Xa:ae.La.Xa},stream:Mc}}),l=hr(n,d,l,_),We(l.mode)?(l.La=ae.Za.dir.node,l.Ma=ae.Za.dir.stream,l.Na={}):(l.mode&61440)===32768?(l.La=ae.Za.file.node,l.Ma=ae.Za.file.stream,l.Ra=0,l.Na=null):(l.mode&61440)===40960?(l.La=ae.Za.link.node,l.Ma=ae.Za.link.stream):(l.mode&61440)===8192&&(l.La=ae.Za.Nb.node,l.Ma=ae.Za.Nb.stream),l.$a=l.Ua=l.Ta=Date.now(),n&&(n.Na[d]=l,n.$a=n.Ua=n.Ta=l.$a),l},Cc(n){return n.Na?n.Na.subarray?n.Na.subarray(0,n.Ra):new Uint8Array(n.Na):new Uint8Array(0)},La:{Wa(n){var d={};return d.cc=(n.mode&61440)===8192?n.id:1,d.oc=n.id,d.mode=n.mode,d.rc=1,d.uid=0,d.nc=0,d.nb=n.nb,We(n.mode)?d.size=4096:(n.mode&61440)===32768?d.size=n.Ra:(n.mode&61440)===40960?d.size=n.link.length:d.size=0,d.$a=new Date(n.$a),d.Ua=new Date(n.Ua),d.Ta=new Date(n.Ta),d.Zb=4096,d.$b=Math.ceil(d.size/d.Zb),d},Xa(n,d){for(var l of["mode","atime","mtime","ctime"])d[l]!=null&&(n[l]=d[l]);d.size!==void 0&&(d=d.size,n.Ra!=d&&(d==0?(n.Na=null,n.Ra=0):(l=n.Na,n.Na=new Uint8Array(d),l&&n.Na.set(l.subarray(0,Math.min(d,n.Ra))),n.Ra=d)))},mb(){throw ae.zb||(ae.zb=new q(44),ae.zb.stack="<generic error, no stack>"),ae.zb},rb(n,d,l,_){return ae.createNode(n,d,l,_)},Tb(n,d,l){try{var _=Ha(d,l)}catch{}if(_){if(We(n.mode))for(var f in _.Na)throw new q(55);Qi(_)}delete n.parent.Na[n.name],d.Na[l]=n,n.name=l,d.Ta=d.Ua=n.parent.Ta=n.parent.Ua=Date.now()},xb(n,d){delete n.Na[d],n.Ta=n.Ua=Date.now()},vb(n,d){var l=Ha(n,d),_;for(_ in l.Na)throw new q(55);delete n.Na[d],n.Ta=n.Ua=Date.now()},Ib(n){return[".","..",...Object.keys(n.Na)]},wb(n,d,l){return n=ae.createNode(n,d,41471,0),n.link=l,n},eb(n){if((n.mode&61440)!==40960)throw new q(28);return n.link}},Ma:{read(n,d,l,_,f){var g=n.node.Na;if(f>=n.node.Ra)return 0;if(n=Math.min(n.node.Ra-f,_),8<n&&g.subarray)d.set(g.subarray(f,f+n),l);else for(_=0;_<n;_++)d[l+_]=g[f+_];return n},write(n,d,l,_,f,g){if(d.buffer===V.buffer&&(g=!1),!_)return 0;if(n=n.node,n.Ua=n.Ta=Date.now(),d.subarray&&(!n.Na||n.Na.subarray)){if(g)return n.Na=d.subarray(l,l+_),n.Ra=_;if(n.Ra===0&&f===0)return n.Na=d.slice(l,l+_),n.Ra=_;if(f+_<=n.Ra)return n.Na.set(d.subarray(l,l+_),f),_}g=f+_;var O=n.Na?n.Na.length:0;if(O>=g||(g=Math.max(g,O*(1048576>O?2:1.125)>>>0),O!=0&&(g=Math.max(g,256)),O=n.Na,n.Na=new Uint8Array(g),0<n.Ra&&n.Na.set(O.subarray(0,n.Ra),0)),n.Na.subarray&&d.subarray)n.Na.set(d.subarray(l,l+_),f);else for(g=0;g<_;g++)n.Na[f+g]=d[l+g];return n.Ra=Math.max(n.Ra,f+_),_},Ya(n,d,l){if(l===1?d+=n.position:l===2&&(n.node.mode&61440)===32768&&(d+=n.node.Ra),0>d)throw new q(28);return d},sb(n,d,l,_,f){if((n.node.mode&61440)!==32768)throw new q(43);if(n=n.node.Na,f&2||!n||n.buffer!==V.buffer){f=!0,_=65536*Math.ceil(d/65536);var g=jr(65536,_);if(g&&S.fill(0,g,g+_),_=g,!_)throw new q(48);n&&((0<l||l+d<n.length)&&(n.subarray?n=n.subarray(l,l+d):n=Array.prototype.slice.call(n,l,l+d)),V.set(n,_))}else f=!1,_=n.byteOffset;return{tc:_,Ub:f}},tb(n,d,l,_){return ae.Ma.write(n,d,0,_,l,!1),0}}},mr=(n,d)=>{var l=0;return n&&(l|=365),d&&(l|=146),l},Yi=null,Er={},to=[],Cc=1,Na=null,_r=!1,Tr=!0,Nr={},q=class{name="ErrnoError";constructor(n){this.Pa=n}},Dc=class{qb={};node=null;get flags(){return this.qb.flags}set flags(n){this.qb.flags=n}get position(){return this.qb.position}set position(n){this.qb.position=n}},yc=class{La={};Ma={};ib=null;constructor(n,d,l,_){n||=this,this.parent=n,this.ab=n.ab,this.id=Cc++,this.name=d,this.mode=l,this.nb=_,this.$a=this.Ua=this.Ta=Date.now()}get read(){return(this.mode&365)===365}set read(n){n?this.mode|=365:this.mode&=-366}get write(){return(this.mode&146)===146}set write(n){n?this.mode|=146:this.mode&=-147}};function Ge(n,d={}){if(!n)throw new q(44);d.Bb??(d.Bb=!0),n.charAt(0)==="/"||(n="//"+n);var l=0;e:for(;40>l;l++){n=n.split("/").filter(Q=>!!Q);for(var _=Yi,f="/",g=0;g<n.length;g++){var O=g===n.length-1;if(O&&d.parent)break;if(n[g]!==".")if(n[g]==="..")if(f=ja(f),_===_.parent){n=f+"/"+n.slice(g+1).join("/"),l--;continue e}else _=_.parent;else{f=Ta(f+"/"+n[g]);try{_=Ha(_,n[g])}catch(Q){if(Q?.Pa===44&&O&&d.sc)return{path:f};throw Q}if(!_.ib||O&&!d.Bb||(_=_.ib.root),(_.mode&61440)===40960&&(!O||d.hb)){if(!_.La.eb)throw new q(52);_=_.La.eb(_),_.charAt(0)==="/"||(_=ja(f)+"/"+_),n=_+"/"+n.slice(g+1).join("/");continue e}}}return{path:f,node:_}}throw new q(32)}function Ki(n){for(var d;;){if(n===n.parent)return n=n.ab.Sb,d?n[n.length-1]!=="/"?`${n}/${d}`:n+d:n;d=d?`${n.name}/${d}`:n.name,n=n.parent}}function Ji(n,d){for(var l=0,_=0;_<d.length;_++)l=(l<<5)-l+d.charCodeAt(_)|0;return(n+l>>>0)%Na.length}function Qi(n){var d=Ji(n.parent.id,n.name);if(Na[d]===n)Na[d]=n.jb;else for(d=Na[d];d;){if(d.jb===n){d.jb=n.jb;break}d=d.jb}}function Ha(n,d){var l=We(n.mode)?(l=ro(n,"x"))?l:n.La.mb?0:2:54;if(l)throw new q(l);for(l=Na[Ji(n.id,d)];l;l=l.jb){var _=l.name;if(l.parent.id===n.id&&_===d)return l}return n.La.mb(n,d)}function hr(n,d,l,_){return n=new yc(n,d,l,_),d=Ji(n.parent.id,n.name),n.jb=Na[d],Na[d]=n}function We(n){return(n&61440)===16384}function fr(n){var d=["r","w","rw"][n&3];return n&512&&(d+="w"),d}function ro(n,d){if(Tr)return 0;if(!d.includes("r")||n.mode&292){if(d.includes("w")&&!(n.mode&146)||d.includes("x")&&!(n.mode&73))return 2}else return 2;return 0}function vr(n,d){if(!We(n.mode))return 54;try{return Ha(n,d),20}catch{}return ro(n,"wx")}function br(n,d,l){try{var _=Ha(n,d)}catch(f){return f.Pa}if(n=ro(n,"wx"))return n;if(l){if(!We(_.mode))return 54;if(_===_.parent||Ki(_)==="/")return 10}else if(We(_.mode))return 31;return 0}function Go(n){if(!n)throw new q(63);return n}function He(n){if(n=to[n],!n)throw new q(8);return n}function gr(n,d=-1){if(n=Object.assign(new Dc,n),d==-1)e:{for(d=0;4096>=d;d++)if(!to[d])break e;throw new q(33)}return n.bb=d,to[d]=n}function Uc(n,d=-1){return n=gr(n,d),n.Ma?.Bc?.(n),n}function Zi(n,d,l){var _=n?.Ma.Xa;n=_?n:d,_??=d.La.Xa,Go(_),_(n,l)}var Mc={open(n){n.Ma=Er[n.node.nb].Ma,n.Ma.open?.(n)},Ya(){throw new q(70)}};function et(n,d){Er[n]={Ma:d}}function Lr(n,d){var l=d==="/";if(l&&Yi)throw new q(10);if(!l&&d){var _=Ge(d,{Bb:!1});if(d=_.path,_=_.node,_.ib)throw new q(10);if(!We(_.mode))throw new q(54)}d={type:n,Gc:{},Sb:d,qc:[]},n=n.ab(d),n.ab=d,d.root=n,l?Yi=n:_&&(_.ib=d,_.ab&&_.ab.qc.push(d))}function Yo(n,d,l){var _=Ge(n,{parent:!0}).node;if(n=Oe(n),!n)throw new q(28);if(n==="."||n==="..")throw new q(20);var f=vr(_,n);if(f)throw new q(f);if(!_.La.rb)throw new q(63);return _.La.rb(_,n,d,l)}function qc(n,d=438){return Yo(n,d&4095|32768,0)}function ra(n,d=511){return Yo(n,d&1023|16384,0)}function Ko(n,d,l){typeof l>"u"&&(l=d,d=438),Yo(n,d|8192,l)}function at(n,d){if(!zo(n))throw new q(44);var l=Ge(d,{parent:!0}).node;if(!l)throw new q(44);d=Oe(d);var _=vr(l,d);if(_)throw new q(_);if(!l.La.wb)throw new q(63);l.La.wb(l,d,n)}function Rr(n){var d=Ge(n,{parent:!0}).node;n=Oe(n);var l=Ha(d,n),_=br(d,n,!0);if(_)throw new q(_);if(!d.La.vb)throw new q(63);if(l.ib)throw new q(10);d.La.vb(d,n),Qi(l)}function Sr(n){var d=Ge(n,{parent:!0}).node;if(!d)throw new q(44);n=Oe(n);var l=Ha(d,n),_=br(d,n,!1);if(_)throw new q(_);if(!d.La.xb)throw new q(63);if(l.ib)throw new q(10);d.La.xb(d,n),Qi(l)}function fo(n,d){return n=Ge(n,{hb:!d}).node,Go(n.La.Wa)(n)}function Or(n,d,l,_){Zi(n,d,{mode:l&4095|d.mode&-4096,Ta:Date.now(),dc:_})}function Jo(n,d){n=typeof n=="string"?Ge(n,{hb:!0}).node:n,Or(null,n,d)}function Ir(n,d,l){if(We(d.mode))throw new q(31);if((d.mode&61440)!==32768)throw new q(28);var _=ro(d,"w");if(_)throw new q(_);Zi(n,d,{size:l,timestamp:Date.now()})}function no(n,d,l=438){if(n==="")throw new q(44);if(typeof d=="string"){var _={r:0,"r+":2,w:577,"w+":578,a:1089,"a+":1090}[d];if(typeof _>"u")throw Error(`Unknown file open mode: ${d}`);d=_}if(l=d&64?l&4095|32768:0,typeof n=="object")_=n;else{var f=n.endsWith("/");n=Ge(n,{hb:!(d&131072),sc:!0}),_=n.node,n=n.path}var g=!1;if(d&64)if(_){if(d&128)throw new q(20)}else{if(f)throw new q(31);_=Yo(n,l|511,0),g=!0}if(!_)throw new q(44);if((_.mode&61440)===8192&&(d&=-513),d&65536&&!We(_.mode))throw new q(54);if(!g&&(f=_?(_.mode&61440)===40960?32:We(_.mode)&&(fr(d)!=="r"||d&576)?31:ro(_,fr(d)):44))throw new q(f);return d&512&&!g&&(f=_,f=typeof f=="string"?Ge(f,{hb:!0}).node:f,Ir(null,f,0)),d&=-131713,f=gr({node:_,path:Ki(_),flags:d,seekable:!0,position:0,Ma:_.Ma,uc:[],error:!1}),f.Ma.open&&f.Ma.open(f),g&&Jo(_,l&511),!p.logReadFiles||d&1||n in Nr||(Nr[n]=1),f}function ot(n){if(n.bb===null)throw new q(8);n.Eb&&(n.Eb=null);try{n.Ma.close&&n.Ma.close(n)}catch(d){throw d}finally{to[n.bb]=null}n.bb=null}function Ar(n,d,l){if(n.bb===null)throw new q(8);if(!n.seekable||!n.Ma.Ya)throw new q(70);if(l!=0&&l!=1&&l!=2)throw new q(28);n.position=n.Ma.Ya(n,d,l),n.uc=[]}function wr(n,d,l,_,f){if(0>_||0>f)throw new q(28);if(n.bb===null)throw new q(8);if((n.flags&2097155)===1)throw new q(8);if(We(n.node.mode))throw new q(31);if(!n.Ma.read)throw new q(28);var g=typeof f<"u";if(!g)f=n.position;else if(!n.seekable)throw new q(70);return d=n.Ma.read(n,d,l,_,f),g||(n.position+=d),d}function Cr(n,d,l,_,f){if(0>_||0>f)throw new q(28);if(n.bb===null)throw new q(8);if((n.flags&2097155)===0)throw new q(8);if(We(n.node.mode))throw new q(31);if(!n.Ma.write)throw new q(28);n.seekable&&n.flags&1024&&Ar(n,0,2);var g=typeof f<"u";if(!g)f=n.position;else if(!n.seekable)throw new q(70);return d=n.Ma.write(n,d,l,_,f,void 0),g||(n.position+=d),d}function jc(n){var d=d||0;d=no(n,d),n=fo(n).size;var l=new Uint8Array(n);return wr(d,l,0,n,0),ot(d),l}function ha(n,d,l){n=Ta("/dev/"+n);var _=mr(!!d,!!l);ha.Rb??(ha.Rb=64);var f=ha.Rb++<<8|0;et(f,{open(g){g.seekable=!1},close(){l?.buffer?.length&&l(10)},read(g,O,Q,Te){for(var ie=0,fe=0;fe<Te;fe++){try{var ye=d()}catch{throw new q(29)}if(ye===void 0&&ie===0)throw new q(6);if(ye==null)break;ie++,O[Q+fe]=ye}return ie&&(g.node.$a=Date.now()),ie},write(g,O,Q,Te){for(var ie=0;ie<Te;ie++)try{l(O[Q+ie])}catch{throw new q(29)}return Te&&(g.node.Ua=g.node.Ta=Date.now()),ie}}),Ko(n,_,f)}var he={};function Pa(n,d,l){if(d.charAt(0)==="/")return d;if(n=n===-100?"/":He(n).path,d.length==0){if(!l)throw new q(44);return n}return n+"/"+d}function Qo(n,d){G[n>>2]=d.cc,G[n+4>>2]=d.mode,G[n+8>>2]=d.rc,G[n+12>>2]=d.uid,G[n+16>>2]=d.nc,G[n+20>>2]=d.nb,Le[n+24>>3]=BigInt(d.size),x[n+32>>2]=4096,x[n+36>>2]=d.$b;var l=d.$a.getTime(),_=d.Ua.getTime(),f=d.Ta.getTime();return Le[n+40>>3]=BigInt(Math.floor(l/1e3)),G[n+48>>2]=l%1e3*1e6,Le[n+56>>3]=BigInt(Math.floor(_/1e3)),G[n+64>>2]=_%1e3*1e6,Le[n+72>>3]=BigInt(Math.floor(f/1e3)),G[n+80>>2]=f%1e3*1e6,Le[n+88>>3]=BigInt(d.oc),0}var Zo=void 0,ei=()=>{var n=x[+Zo>>2];return Zo+=4,n},it=0,Fc=[0,31,60,91,121,152,182,213,244,274,305,335],Hc=[0,31,59,90,120,151,181,212,243,273,304,334],vo={},Dr=n=>{if(!(n instanceof Ne||n=="unwind"))throw n},yr=n=>{throw Y=n,ao||0<it||(p.onExit?.(n),w=!0),new Ne(n)},Pc=n=>{if(!w)try{n()}catch(d){Dr(d)}finally{if(!(ao||0<it))try{Y=n=Y,yr(n)}catch(d){Dr(d)}}},tt={},Ur=()=>{if(!rt){var n={USER:"web_user",LOGNAME:"web_user",PATH:"/",PWD:"/",HOME:"/home/web_user",LANG:(globalThis.navigator?.language??"C").replace("-","_")+".UTF-8",_:b||"./this.program"},d;for(d in tt)tt[d]===void 0?delete n[d]:n[d]=tt[d];var l=[];for(d in n)l.push(`${d}=${n[d]}`);rt=l}return rt},rt,$c=(n,d,l,_)=>{var f={string:ie=>{var fe=0;if(ie!=null&&ie!==0){fe=io(ie)+1;var ye=Wa(fe);ta(ie,S,ye,fe),fe=ye}return fe},array:ie=>{var fe=Wa(ie.length);return V.set(ie,fe),fe}};n=p["_"+n];var g=[],O=0;if(_)for(var Q=0;Q<_.length;Q++){var Te=f[l[Q]];Te?(O===0&&(O=Ro()),g[Q]=Te(_[Q])):g[Q]=_[Q]}return l=n(...g),l=(function(ie){return O!==0&&Lo(O),d==="string"?ue(ie):d==="boolean"?!!ie:ie})(l)},ai=n=>{var d=io(n)+1,l=oi(d);return l&&ta(n,S,l,d),l},$a,nt=[],fa=n=>{$a.delete(va.get(n)),va.set(n,null),nt.push(n)},Mr=n=>{const d=n.length;return[d%128|128,d>>7,...n]},Wc={i:127,p:127,j:126,f:125,d:124,e:111},qr=n=>Mr(Array.from(n,d=>Wc[d])),bo=(n,d)=>{if(!$a){$a=new WeakMap;var l=va.length;if($a)for(var _=0;_<0+l;_++){var f=va.get(_);f&&$a.set(f,_)}}if(l=$a.get(n)||0)return l;l=nt.length?nt.pop():va.grow(1);try{va.set(l,n)}catch(g){if(!(g instanceof TypeError))throw g;d=Uint8Array.of(0,97,115,109,1,0,0,0,1,...Mr([1,96,...qr(d.slice(1)),...qr(d[0]==="v"?"":d[0])]),2,7,1,1,101,1,102,0,0,7,5,1,1,102,0,0),d=new WebAssembly.Module(d),d=new WebAssembly.Instance(d,{e:{f:n}}).exports.f,va.set(l,d)}return $a.set(n,l),l};if(Na=Array(4096),Lr(ae,"/"),ra("/tmp"),ra("/home"),ra("/home/web_user"),(function(){ra("/dev"),et(259,{read:()=>0,write:(_,f,g,O)=>O,Ya:()=>0}),Ko("/dev/null",259),pr(1280,Ac),pr(1536,wc),Ko("/dev/tty",1280),Ko("/dev/tty1",1536);var n=new Uint8Array(1024),d=0,l=()=>(d===0&&(Fa(n),d=n.byteLength),n[--d]);ha("random",l),ha("urandom",l),ra("/dev/shm"),ra("/dev/shm/tmp")})(),(function(){ra("/proc");var n=ra("/proc/self");ra("/proc/self/fd"),Lr({ab(){var d=hr(n,"fd",16895,73);return d.Ma={Ya:ae.Ma.Ya},d.La={mb(l,_){l=+_;var f=He(l);return l={parent:null,ab:{Sb:"fake"},La:{eb:()=>f.path},id:l+1},l.parent=l},Ib(){return Array.from(to.entries()).filter(([,l])=>l).map(([l])=>l.toString())}},d}},"/proc/self/fd")})(),p.noExitRuntime&&(ao=p.noExitRuntime),p.print&&(U=p.print),p.printErr&&(D=p.printErr),p.wasmBinary&&(N=p.wasmBinary),p.thisProgram&&(b=p.thisProgram),p.preInit)for(typeof p.preInit=="function"&&(p.preInit=[p.preInit]);0<p.preInit.length;)p.preInit.shift()();p.stackSave=()=>Ro(),p.stackRestore=n=>Lo(n),p.stackAlloc=n=>Wa(n),p.cwrap=(n,d,l,_)=>{var f=!l||l.every(g=>g==="number"||g==="boolean");return d!=="string"&&f&&!_?p["_"+n]:(...g)=>$c(n,d,l,g)},p.addFunction=bo,p.removeFunction=fa,p.UTF8ToString=ue,p.stringToNewUTF8=ai,p.writeArrayToMemory=(n,d)=>{V.set(n,d)};var oi,go,jr,Fr,Lo,Wa,Ro,ii,va,Xc={a:(n,d,l,_)=>ia(`Assertion failed: ${ue(n)}, at: `+[d?ue(d):"unknown filename",l,_?ue(_):"unknown function"]),i:function(n,d){try{return n=ue(n),Jo(n,d),0}catch(l){if(typeof he>"u"||l.name!=="ErrnoError")throw l;return-l.Pa}},L:function(n,d,l){try{if(d=ue(d),d=Pa(n,d),l&-8)return-28;var _=Ge(d,{hb:!0}).node;return _?(n="",l&4&&(n+="r"),l&2&&(n+="w"),l&1&&(n+="x"),n&&ro(_,n)?-2:0):-44}catch(f){if(typeof he>"u"||f.name!=="ErrnoError")throw f;return-f.Pa}},j:function(n,d){try{var l=He(n);return Or(l,l.node,d,!1),0}catch(_){if(typeof he>"u"||_.name!=="ErrnoError")throw _;return-_.Pa}},h:function(n){try{var d=He(n);return Zi(d,d.node,{timestamp:Date.now(),dc:!1}),0}catch(l){if(typeof he>"u"||l.name!=="ErrnoError")throw l;return-l.Pa}},b:function(n,d,l){Zo=l;try{var _=He(n);switch(d){case 0:var f=ei();if(0>f)break;for(;to[f];)f++;return Uc(_,f).bb;case 1:case 2:return 0;case 3:return _.flags;case 4:return f=ei(),_.flags|=f,0;case 12:return f=ei(),X[f+0>>1]=2,0;case 13:case 14:return 0}return-28}catch(g){if(typeof he>"u"||g.name!=="ErrnoError")throw g;return-g.Pa}},g:function(n,d){try{var l=He(n),_=l.node,f=l.Ma.Wa;n=f?l:_,f??=_.La.Wa,Go(f);var g=f(n);return Qo(d,g)}catch(O){if(typeof he>"u"||O.name!=="ErrnoError")throw O;return-O.Pa}},H:function(n,d){d=-9007199254740992>d||9007199254740992<d?NaN:Number(d);try{if(isNaN(d))return-61;var l=He(n);if(0>d||(l.flags&2097155)===0)throw new q(28);return Ir(l,l.node,d),0}catch(_){if(typeof he>"u"||_.name!=="ErrnoError")throw _;return-_.Pa}},G:function(n,d){try{if(d===0)return-28;var l=io("/")+1;return d<l?-68:(ta("/",S,n,d),l)}catch(_){if(typeof he>"u"||_.name!=="ErrnoError")throw _;return-_.Pa}},K:function(n,d){try{return n=ue(n),Qo(d,fo(n,!0))}catch(l){if(typeof he>"u"||l.name!=="ErrnoError")throw l;return-l.Pa}},C:function(n,d,l){try{return d=ue(d),d=Pa(n,d),ra(d,l),0}catch(_){if(typeof he>"u"||_.name!=="ErrnoError")throw _;return-_.Pa}},J:function(n,d,l,_){try{d=ue(d);var f=_&256;return d=Pa(n,d,_&4096),Qo(l,f?fo(d,!0):fo(d))}catch(g){if(typeof he>"u"||g.name!=="ErrnoError")throw g;return-g.Pa}},x:function(n,d,l,_){Zo=_;try{d=ue(d),d=Pa(n,d);var f=_?ei():0;return no(d,l,f).bb}catch(g){if(typeof he>"u"||g.name!=="ErrnoError")throw g;return-g.Pa}},v:function(n,d,l,_){try{if(d=ue(d),d=Pa(n,d),0>=_)return-28;var f=Ge(d).node;if(!f)throw new q(44);if(!f.La.eb)throw new q(28);var g=f.La.eb(f),O=Math.min(_,io(g)),Q=V[l+O];return ta(g,S,l,_+1),V[l+O]=Q,O}catch(Te){if(typeof he>"u"||Te.name!=="ErrnoError")throw Te;return-Te.Pa}},u:function(n){try{return n=ue(n),Rr(n),0}catch(d){if(typeof he>"u"||d.name!=="ErrnoError")throw d;return-d.Pa}},f:function(n,d){try{return n=ue(n),Qo(d,fo(n))}catch(l){if(typeof he>"u"||l.name!=="ErrnoError")throw l;return-l.Pa}},r:function(n,d,l){try{if(d=ue(d),d=Pa(n,d),l)if(l===512)Rr(d);else return-28;else Sr(d);return 0}catch(_){if(typeof he>"u"||_.name!=="ErrnoError")throw _;return-_.Pa}},q:function(n,d,l){try{d=ue(d),d=Pa(n,d,!0);var _=Date.now(),f,g;if(l){var O=G[l>>2]+4294967296*x[l+4>>2],Q=x[l+8>>2];Q==1073741823?f=_:Q==1073741822?f=null:f=1e3*O+Q/1e6,l+=16,O=G[l>>2]+4294967296*x[l+4>>2],Q=x[l+8>>2],Q==1073741823?g=_:Q==1073741822?g=null:g=1e3*O+Q/1e6}else g=f=_;if((g??f)!==null){n=f;var Te=Ge(d,{hb:!0}).node;Go(Te.La.Xa)(Te,{$a:n,Ua:g})}return 0}catch(ie){if(typeof he>"u"||ie.name!=="ErrnoError")throw ie;return-ie.Pa}},m:()=>ia(""),l:()=>{ao=!1,it=0},A:function(n,d){n=-9007199254740992>n||9007199254740992<n?NaN:Number(n),n=new Date(1e3*n),x[d>>2]=n.getSeconds(),x[d+4>>2]=n.getMinutes(),x[d+8>>2]=n.getHours(),x[d+12>>2]=n.getDate(),x[d+16>>2]=n.getMonth(),x[d+20>>2]=n.getFullYear()-1900,x[d+24>>2]=n.getDay();var l=n.getFullYear();x[d+28>>2]=(l%4!==0||l%100===0&&l%400!==0?Hc:Fc)[n.getMonth()]+n.getDate()-1|0,x[d+36>>2]=-(60*n.getTimezoneOffset()),l=new Date(n.getFullYear(),6,1).getTimezoneOffset();var _=new Date(n.getFullYear(),0,1).getTimezoneOffset();x[d+32>>2]=(l!=_&&n.getTimezoneOffset()==Math.min(_,l))|0},y:function(n,d,l,_,f,g,O){f=-9007199254740992>f||9007199254740992<f?NaN:Number(f);try{var Q=He(_);if((d&2)!==0&&(l&2)===0&&(Q.flags&2097155)!==2)throw new q(2);if((Q.flags&2097155)===1)throw new q(2);if(!Q.Ma.sb)throw new q(43);if(!n)throw new q(28);var Te=Q.Ma.sb(Q,n,f,d,l),ie=Te.tc;return x[g>>2]=Te.Ub,G[O>>2]=ie,0}catch(fe){if(typeof he>"u"||fe.name!=="ErrnoError")throw fe;return-fe.Pa}},z:function(n,d,l,_,f,g){g=-9007199254740992>g||9007199254740992<g?NaN:Number(g);try{var O=He(f);if(l&2){if((O.node.mode&61440)!==32768)throw new q(43);_&2||O.Ma.tb&&O.Ma.tb(O,S.slice(n,n+d),g,d,_)}}catch(Q){if(typeof he>"u"||Q.name!=="ErrnoError")throw Q;return-Q.Pa}},n:(n,d)=>{if(vo[n]&&(clearTimeout(vo[n].id),delete vo[n]),!d)return 0;var l=setTimeout(()=>{delete vo[n],Pc(()=>Fr(n,performance.now()))},d);return vo[n]={id:l,Hc:d},0},B:(n,d,l,_)=>{var f=new Date().getFullYear(),g=new Date(f,0,1).getTimezoneOffset();f=new Date(f,6,1).getTimezoneOffset(),G[n>>2]=60*Math.max(g,f),x[d>>2]=+(g!=f),d=O=>{var Q=Math.abs(O);return`UTC${0<=O?"-":"+"}${String(Math.floor(Q/60)).padStart(2,"0")}${String(Q%60).padStart(2,"0")}`},n=d(g),d=d(f),f<g?(ta(n,S,l,17),ta(d,S,_,17)):(ta(n,S,_,17),ta(d,S,l,17))},d:()=>Date.now(),s:()=>2147483648,c:()=>performance.now(),o:n=>{var d=S.length;if(n>>>=0,2147483648<n)return!1;for(var l=1;4>=l;l*=2){var _=d*(1+.2/l);_=Math.min(_,n+100663296);e:{_=(Math.min(2147483648,65536*Math.ceil(Math.max(n,_)/65536))-ii.buffer.byteLength+65535)/65536|0;try{ii.grow(_),Ma();var f=1;break e}catch{}f=void 0}if(f)return!0}return!1},E:(n,d)=>{var l=0,_=0,f;for(f of Ur()){var g=d+l;G[n+_>>2]=g,l+=ta(f,S,g,1/0)+1,_+=4}return 0},F:(n,d)=>{var l=Ur();G[n>>2]=l.length,n=0;for(var _ of l)n+=io(_)+1;return G[d>>2]=n,0},e:function(n){try{var d=He(n);return ot(d),0}catch(l){if(typeof he>"u"||l.name!=="ErrnoError")throw l;return l.Pa}},p:function(n,d){try{var l=He(n);return V[d]=l.Va?2:We(l.mode)?3:(l.mode&61440)===40960?7:4,X[d+2>>1]=0,Le[d+8>>3]=BigInt(0),Le[d+16>>3]=BigInt(0),0}catch(_){if(typeof he>"u"||_.name!=="ErrnoError")throw _;return _.Pa}},w:function(n,d,l,_){try{e:{var f=He(n);n=d;for(var g,O=d=0;O<l;O++){var Q=G[n>>2],Te=G[n+4>>2];n+=8;var ie=wr(f,V,Q,Te,g);if(0>ie){var fe=-1;break e}if(d+=ie,ie<Te)break;typeof g<"u"&&(g+=ie)}fe=d}return G[_>>2]=fe,0}catch(ye){if(typeof he>"u"||ye.name!=="ErrnoError")throw ye;return ye.Pa}},D:function(n,d,l,_){d=-9007199254740992>d||9007199254740992<d?NaN:Number(d);try{if(isNaN(d))return 61;var f=He(n);return Ar(f,d,l),Le[_>>3]=BigInt(f.position),f.Eb&&d===0&&l===0&&(f.Eb=null),0}catch(g){if(typeof he>"u"||g.name!=="ErrnoError")throw g;return g.Pa}},I:function(n){try{var d=He(n);return d.Ma?.lb?.(d)}catch(l){if(typeof he>"u"||l.name!=="ErrnoError")throw l;return l.Pa}},t:function(n,d,l,_){try{e:{var f=He(n);n=d;for(var g,O=d=0;O<l;O++){var Q=G[n>>2],Te=G[n+4>>2];n+=8;var ie=Cr(f,V,Q,Te,g);if(0>ie){var fe=-1;break e}if(d+=ie,ie<Te)break;typeof g<"u"&&(g+=ie)}fe=d}return G[_>>2]=fe,0}catch(ye){if(typeof he>"u"||ye.name!=="ErrnoError")throw ye;return ye.Pa}},k:yr};function st(){function n(){if(p.calledRun=!0,!w){if(!p.noFSInit&&!_r){var d,l;_r=!0,d??=p.stdin,l??=p.stdout,_??=p.stderr,d?ha("stdin",d):at("/dev/tty","/dev/stdin"),l?ha("stdout",null,l):at("/dev/tty","/dev/stdout"),_?ha("stderr",null,_):at("/dev/tty1","/dev/stderr"),no("/dev/stdin",0),no("/dev/stdout",1),no("/dev/stderr",1)}if(dt.N(),Tr=!1,p.onRuntimeInitialized?.(),p.postRun)for(typeof p.postRun=="function"&&(p.postRun=[p.postRun]);p.postRun.length;){var _=p.postRun.shift();Ce.push(_)}qe(Ce)}}if(0<be)ke=st;else{if(p.preRun)for(typeof p.preRun=="function"&&(p.preRun=[p.preRun]);p.preRun.length;)ho();qe(Be),0<be?ke=st:p.setStatus?(p.setStatus("Running..."),setTimeout(()=>{setTimeout(()=>p.setStatus(""),1),n()},1)):n()}}var dt;return(async function(){function n(l){return l=dt=l.exports,p._sqlite3_free=l.P,p._sqlite3_value_text=l.Q,p._sqlite3_prepare_v2=l.R,p._sqlite3_step=l.S,p._sqlite3_reset=l.T,p._sqlite3_exec=l.U,p._sqlite3_finalize=l.V,p._sqlite3_column_name=l.W,p._sqlite3_column_text=l.X,p._sqlite3_column_type=l.Y,p._sqlite3_errmsg=l.Z,p._sqlite3_clear_bindings=l._,p._sqlite3_value_blob=l.$,p._sqlite3_value_bytes=l.aa,p._sqlite3_value_double=l.ba,p._sqlite3_value_int=l.ca,p._sqlite3_value_type=l.da,p._sqlite3_result_blob=l.ea,p._sqlite3_result_double=l.fa,p._sqlite3_result_error=l.ga,p._sqlite3_result_int=l.ha,p._sqlite3_result_int64=l.ia,p._sqlite3_result_null=l.ja,p._sqlite3_result_text=l.ka,p._sqlite3_aggregate_context=l.la,p._sqlite3_column_count=l.ma,p._sqlite3_data_count=l.na,p._sqlite3_column_blob=l.oa,p._sqlite3_column_bytes=l.pa,p._sqlite3_column_double=l.qa,p._sqlite3_bind_blob=l.ra,p._sqlite3_bind_double=l.sa,p._sqlite3_bind_int=l.ta,p._sqlite3_bind_text=l.ua,p._sqlite3_bind_parameter_index=l.va,p._sqlite3_sql=l.wa,p._sqlite3_normalized_sql=l.xa,p._sqlite3_changes=l.ya,p._sqlite3_close_v2=l.za,p._sqlite3_create_function_v2=l.Aa,p._sqlite3_update_hook=l.Ba,p._sqlite3_open=l.Ca,oi=p._malloc=l.Da,go=p._free=l.Ea,p._RegisterExtensionFunctions=l.Fa,jr=l.Ga,Fr=l.Ha,Lo=l.Ia,Wa=l.Ja,Ro=l.Ka,ii=l.M,va=l.O,Ma(),be--,p.monitorRunDependencies?.(be),be==0&&ke&&(l=ke,ke=null,l()),dt}be++,p.monitorRunDependencies?.(be);var d={a:Xc};return p.instantiateWasm?new Promise(l=>{p.instantiateWasm(d,(_,f)=>{l(n(_))})}):(y??=p.locateFile?p.locateFile("sql-wasm-browser.wasm",L):L+"sql-wasm-browser.wasm",n((await se(d)).instance))})(),st(),u}),o)};e.exports=i,e.exports.default=i})(ct)),ct.exports}var Pu=Hu();const $u=Fu(Pu),Wu=""+new URL("sql-wasm-browser-DfANybxk.wasm",import.meta.url).href,Gn=Symbol(),Xu=(e,a)=>new Response(e,{headers:{"Content-Type":a.replace(/^[^;]+/,o=>o.toLowerCase())}}).formData(),Bu=1e4,si=e=>"headers"in e,xu=async(e,a=Object.create(null))=>{const{all:o=!1,dot:i=!1}=a,t=(si(e)?e.headers:e.raw.headers).get("Content-Type")?.split(";")[0].trim().toLowerCase();return t==="multipart/form-data"||t==="application/x-www-form-urlencoded"?Vu(e,{all:o,dot:i}):{}};async function Vu(e,a){if(!si(e)&&e.bodyCache.formData)return Yr(await e.bodyCache.formData,a);const o=si(e)?e.headers:e.raw.headers,i=await e.arrayBuffer(),t=Xu(i,o.get("Content-Type")||"");si(e)||(e.bodyCache.formData=t);const r=await t;return r?Yr(r,a):{}}function Yr(e,a){const o=Object.create(null),i={count:0};return e.forEach((t,r)=>{a.all||r.endsWith("[]")?zu(o,r,t):o[r]=t}),a.dot&&Object.entries(o).forEach(([t,r])=>{t.includes(".")&&(ku(o,t,r,i),delete o[t])}),o}const zu=(e,a,o)=>{e[a]!==void 0?Array.isArray(e[a])?e[a].push(o):e[a]=[e[a],o]:a.endsWith("[]")?e[a]=[o]:e[a]=o},ku=(e,a,o,i)=>{if(/(?:^|\.)__proto__\./.test(a))return;let t=e;const r=a.split(".",34);r.length>33&&Kr(),r.forEach((s,u)=>{u===r.length-1?t[s]=o:((!t[s]||typeof t[s]!="object"||Array.isArray(t[s])||t[s]instanceof File)&&(i.count++>=Bu&&Kr(),t[s]=Object.create(null)),t=t[s])})},Kr=()=>{throw new Error("Nesting limit exceeded")},Yn=e=>{const a=e.split("/");return a[0]===""&&a.shift(),a},Kn=e=>{const{groups:a,path:o}=Gu(e),i=Yn(o);return Yu(i,a)},Gu=e=>{const a=[];return e=e.replace(/\{[^}]+\}/g,(o,i)=>{const t=`@${i}`;return a.push([t,o]),t}),{groups:a,path:e}},Yu=(e,a)=>{for(let o=a.length-1;o>=0;o--){const[i]=a[o];for(let t=e.length-1;t>=0;t--)if(e[t].includes(i)){e[t]=e[t].replace(i,a[o][1]);break}}return e},ri={},Jn=(e,a)=>{if(e==="*")return"*";const o=e.match(/^\:([^\{\}]+)(?:\{(.+)\})?$/);if(o){const i=`${e}#${a}`;return ri[i]||(o[2]?ri[i]=a&&a[0]!==":"&&a[0]!=="*"?[i,o[1],new RegExp(`^${o[2]}(?=/${a})`)]:[e,o[1],new RegExp(`^${o[2]}$`)]:ri[i]=[e,o[1],!0]),ri[i]}return null},Qn=(e,a)=>{try{return a(e)}catch{return e.replace(/(?:%[0-9A-Fa-f]{2})+/g,o=>{try{return a(o)}catch{return o}})}},Ku=e=>Qn(e,decodeURI),Zn=e=>{const a=e.url,o=a.indexOf("/",a.indexOf(":")+4);let i=o;for(;i<a.length;i++){const t=a.charCodeAt(i);if(t===37){const r=a.indexOf("?",i),s=a.indexOf("#",i),u=r===-1?s===-1?void 0:s:s===-1?r:Math.min(r,s),c=a.slice(o,u);return Ku(c.includes("%25")?c.replace(/%25/g,"%2525"):c)}else if(t===63||t===35)break}return a.slice(o,i)},Ju=e=>{const a=Zn(e);return a.length>1&&a.at(-1)==="/"?a.slice(0,-1):a},Qu=(e,a,o)=>{e.at(-1)==="/"&&a.at(-1)!=="/"&&(e=e.slice(0,-1));let i=0;for(let t=a.indexOf("/");t!==-1&&t<o;t=a.indexOf("/",t+1))if(i=e.indexOf("/",i+1),i===-1)return"/";return e.slice(i)||"/"},La=(e,a,...o)=>(o.length&&(a=La(a,...o)),`${e?.[0]==="/"?"":"/"}${e}${a==="/"?"":`${e?.at(-1)==="/"?"":"/"}${a?.[0]==="/"?a.slice(1):a}`}`),es=e=>{if(e.charCodeAt(e.length-1)!==63||!e.includes(":"))return null;const a=e.split("/"),o=[];let i="";return a.forEach(t=>{if(t!==""&&!/\:/.test(t))i+="/"+t;else if(/\:/.test(t))if(t.charCodeAt(t.length-1)===63){o.length===0&&i===""?o.push("/"):o.push(i);const r=t.slice(0,-1);i+="/"+r,o.push(i)}else i+="/"+t}),o.filter((t,r,s)=>s.indexOf(t)===r)},Lt=e=>e.indexOf("%")!==-1?Qn(e,al):e,ut=e=>(e.indexOf("+")!==-1&&(e=e.replace(/\+/g," ")),Lt(e)),as=(e,a,o)=>{const i=e.indexOf("#",8);i!==-1&&(e=e.slice(0,i));let t;if(!o&&a&&!/[%+&=]/.test(a)){const u=e.indexOf("?",8);let c=u;if(c===-1)return;for(e.startsWith(a,c+1)||(c=e.indexOf(`&${a}`,c+1));c!==-1;){const p=e.charCodeAt(c+a.length+1);if(p===61||p===38||isNaN(p)){if(c>u&&/(?:^|&)[^=&]*[%+]/.test(e.slice(u+1,c)))break;if(p===61){const E=c+a.length+2,m=e.indexOf("&",E);return ut(e.slice(E,m===-1?void 0:m))}return""}c=e.indexOf(`&${a}`,c+1)}if(t=/[%+]/.test(e),!t)return}const r=Object.create(null);t??=/[%+]/.test(e);let s=e.indexOf("?",8);for(;s!==-1;){const u=e.indexOf("&",s+1);let c=e.indexOf("=",s);c>u&&u!==-1&&(c=-1);let p=e.slice(s+1,c===-1?u===-1?void 0:u:c);if(t&&(p=ut(p)),s=u,p==="")continue;let E;c===-1?E="":(E=e.slice(c+1,u===-1?void 0:u),t&&(E=ut(E))),o?(r[p]&&Array.isArray(r[p])||(r[p]=[]),r[p].push(E)):r[p]??=E}return a?r[a]:r},Zu=as,el=(e,a)=>as(e,a,!0),al=decodeURIComponent;var ol=class{raw;#a;#e;routeIndex=0;path;bodyCache={};constructor(e,a="/",o=[[]]){this.raw=e,this.path=a,this.#e=o}param(e){return e?this.#o(e):this.#r()}#o(e){const a=this.#e[0][this.routeIndex]?.[1][e],o=this.#t(a);return o&&Lt(o)}#r(){const e={},a=Object.keys(this.#e[0][this.routeIndex]?.[1]??{});for(const o of a){const i=this.#t(this.#e[0][this.routeIndex][1][o]);i!==void 0&&(e[o]=Lt(i))}return e}#t(e){return this.#e[1]?this.#e[1][e]:e}query(e){return Zu(this.url,e)}queries(e){return el(this.url,e)}header(e){if(e)return this.raw.headers.get(e)??void 0;const a=Object.create(null);return this.raw.headers.forEach((o,i)=>{a[i]=o}),a}async parseBody(e){return xu(this,e)}#i=e=>{const{bodyCache:a,raw:o}=this,i=a[e];if(i)return i;for(const t in a)return a[t].then(r=>{t==="json"&&(r=JSON.stringify(r));const s=t==="formData"?void 0:o.headers.get("content-type");return new Response(r,{headers:s?{"Content-Type":s}:void 0})[e]()});return a[e]=o[e]()};json(){return this.#i("text").then(e=>JSON.parse(e))}text(){return this.#i("text")}arrayBuffer(){return this.#i("arrayBuffer")}bytes(){return this.#i("arrayBuffer").then(e=>new Uint8Array(e))}blob(){return this.#i("blob")}formData(){return this.#i("formData")}addValidatedData(e,a){(this.#a??={})[e]=a}valid(e){return this.#a?.[e]}get url(){return this.raw.url}get method(){return this.raw.method}get[Gn](){return this.#e}get matchedRoutes(){return this.#e[0].map(([[,e]])=>e)}get routePath(){return this.#e[0].map(([[,e]])=>e)[this.routeIndex].path}};const il={Stringify:1},os=async(e,a,o,i,t)=>{typeof e=="object"&&!(e instanceof String)&&(e instanceof Promise||(e=e.toString()),e instanceof Promise&&(e=await e));const r=e.callbacks;return r?.length?(t?t[0]+=e:t=[e],Promise.all(r.map(u=>u({phase:a,buffer:t,context:i}))).then(u=>Promise.all(u.filter(Boolean).map(c=>os(c,a,!1,i,t))).then(()=>t[0]))):Promise.resolve(e)},tl="text/plain; charset=UTF-8",lt=(e,a)=>({"Content-Type":e,...a}),Oo=(e,a)=>new Response(e,a);var rl=class{#a;#e;env={};#o;finalized=!1;error;#r;#t;#i;#u;#d;#c;#s;#l;#p;constructor(e,a){this.#a=e,a&&(this.#t=a.executionCtx,this.env=a.env,this.#c=a.notFoundHandler,this.#p=a.path,this.#l=a.matchResult)}get req(){return this.#e??=new ol(this.#a,this.#p,this.#l),this.#e}get event(){if(this.#t&&"respondWith"in this.#t)return this.#t;throw Error("This context has no FetchEvent")}get executionCtx(){if(this.#t)return this.#t;throw Error("This context has no ExecutionContext")}get res(){return this.#i||=Oo(null,{headers:this.#s??=new Headers})}set res(e){if(this.#i&&e){e=Oo(e.body,e);for(const[a,o]of this.#i.headers.entries())if(a!=="content-type")if(a==="set-cookie"){const i=this.#i.headers.getSetCookie();e.headers.delete("set-cookie");for(const t of i)e.headers.append("set-cookie",t)}else e.headers.set(a,o)}this.#i=e,this.finalized=!0}render=(...e)=>(this.#d??=a=>this.html(a),this.#d(...e));setLayout=e=>this.#u=e;getLayout=()=>this.#u;setRenderer=e=>{this.#d=e};header=(e,a,o)=>{this.finalized&&!this.#i.bodyUsed&&(this.#i=Oo(this.#i.body,this.#i));const i=this.#i?this.#i.headers:this.#s??=new Headers;a===void 0?i.delete(e):o?.append?i.append(e,a):i.set(e,a)};status=e=>{this.#r=e};set=(e,a)=>{this.#o??=new Map,this.#o.set(e,a)};get=e=>this.#o?this.#o.get(e):void 0;get var(){return this.#o?Object.fromEntries(this.#o):{}}#n(e,a,o){let i=this.#i?new Headers(this.#i.headers):this.#s;if(typeof a=="object"&&a.headers){i??=new Headers;for(const[r,s]of new Headers(a.headers))r==="set-cookie"?i.append(r,s):i.set(r,s)}if(o){if(!i){let r=0;for(const s in o)if(++r>1||typeof o[s]!="string"){i=new Headers;break}}if(i)for(const r in o){const s=o[r];if(typeof s=="string")i.set(r,s);else{i.delete(r);for(const u of s)i.append(r,u)}}}const t=typeof a=="number"?a:a?.status??this.#r;return Oo(e,{status:t,headers:i??o})}newResponse=(...e)=>this.#n(...e);body=(e,a,o)=>this.#n(e,a,o);text=(e,a,o)=>!this.#s&&!this.#r&&!a&&!o&&!this.finalized?new Response(e):this.#n(e,a,lt(tl,o));json=(e,a,o)=>this.#n(JSON.stringify(e),a,lt("application/json",o));html=(e,a,o)=>{const i=t=>this.#n(t,a,lt("text/html; charset=UTF-8",o));return typeof e=="object"?os(e,il.Stringify,!1,{}).then(i):i(e)};redirect=(e,a)=>{const o=String(e);return this.header("Location",/[^\x00-\xFF]/.test(o)?encodeURI(o):o),this.newResponse(null,a??302)};notFound=()=>(this.#c??=()=>Oo(),this.#c(this))};const Jr=(e,a,o)=>(i,t)=>{let r=-1;return s(0);async function s(u){if(u<=r)throw new Error("next() called multiple times");r=u;let c,p=!1,E;if(e[u]?(E=e[u][0][0],i.req.routeIndex=u):E=u===e.length&&t||void 0,E)try{c=await E(i,()=>s(u+1))}catch(m){if(m instanceof Error&&a)i.error=m,c=await a(m,i),p=!0;else throw m}else i.finalized===!1&&o&&(c=await o(i));return c&&(i.finalized===!1||p)&&(i.res=c),i}},nl=["get","post","put","delete","options","patch","query"],is="Can not add a route since the matcher is already built.";var ts=class extends Error{};const sl="__COMPOSED_HANDLER",dl=(e,a,o)=>{if(!/[:*]/.test(a))return a.length;const i=e.req.path,t=e.req[Gn],r=new Set;let s=0;for(const u of Kn(a)){const c=Jn(u);if(c&&c!=="*"){const p=c[1];if(r.has(p))throw new Error(`mount(): Duplicate path parameter "${p}" in "${o}".`);r.add(p)}if(c&&c!=="*"&&c[2]!==!0){const p=t.length===2?t[1][t[0][e.req.routeIndex][1][c[1]]]:t[0][e.req.routeIndex][1][c[1]];s+=p.length+1}else if(c||u.endsWith("*")){const p=i.indexOf("/",s+1);s=p===-1?i.length:p}else s+=u.length+1}return s},cl=(e,a,o)=>{if(/[^/]\*$/.test(o))throw new Error(`mount(): Wildcard must follow "/" in "${o}".`);const i=new URL(e.req.raw.url);return i.pathname=Qu(i.pathname,e.req.path,dl(e,a,o)),new Request(i,e.req.raw)},ul=e=>e.text("404 Not Found",404),Qr=(e,a)=>{if("getResponse"in e){const o=e.getResponse();return a.newResponse(o.body,o)}return console.error(e),a.text("Internal Server Error",500)};var ll=class rs{get;post;put;delete;options;patch;query;all;on;use;router;getPath;_basePath="/";#a="/";routes=[];constructor(a={}){[...nl,"all"].forEach(t=>{this[t]=(r,...s)=>{const u=t.toUpperCase();return typeof r=="string"?this.#a=r:this.#r(u,this.#a,r),s.forEach(c=>{this.#r(u,this.#a,c)}),this}}),this.on=(t,r,...s)=>{for(const u of[r].flat()){this.#a=u;for(const c of[t].flat()){const p=c.toUpperCase();for(const E of s)this.#r(p,this.#a,E)}}return this},this.use=(t,...r)=>(typeof t=="string"?this.#a=t:(this.#a="*",r.unshift(t)),r.forEach(s=>{this.#r("ALL",this.#a,s)}),this);const{strict:o,...i}=a;Object.assign(this,i),this.getPath=o??!0?a.getPath??Zn:Ju}#e(){const a=new rs({router:this.router,getPath:this.getPath});return a.errorHandler=this.errorHandler,a.#o=this.#o,a.routes=this.routes,a}#o=ul;errorHandler=Qr;route(a,o){const i=this.basePath(a);return o.routes.map(t=>{let r;o.errorHandler===Qr?r=t.handler:(r=async(s,u)=>(await Jr([],o.errorHandler)(s,()=>t.handler(s,u))).res,r[sl]=t.handler),i.#r(t.method,t.path,r,t.basePath)}),this}basePath(a){const o=this.#e();return o._basePath=La(this._basePath,a),o}onError=a=>(this.errorHandler=a,this);notFound=a=>(this.#o=a,this);mount(a,o,i){let t,r;i&&(typeof i=="function"?r=i:(r=i.optionHandler,i.replaceRequest===!1?t=E=>E:t=i.replaceRequest));const s=r?E=>{const m=r(E);return Array.isArray(m)?m:[m]}:E=>{let m;try{m=E.executionCtx}catch{}return[E.env,m]},u=La(this._basePath,a),c=E=>cl(E,u.replace(/\/$/,""),La(u,"*")),p=async(E,m)=>{const b=await o(t?t(E.req.raw):c(E),...s(E));if(b)return b;await m()};return this.#r("ALL",La(a,"*"),p),this}#r(a,o,i,t){o=La(this._basePath,o);const r={basePath:t!==void 0?La(this._basePath,t):this._basePath,path:o,method:a,handler:i};this.router.add(a,o,[i,r]),this.routes.push(r)}#t(a,o){if(a instanceof Error)return this.errorHandler(a,o);throw a}#i(a,o,i,t){if(t==="HEAD")return(async()=>new Response(null,await this.#i(a,o,i,"GET")))();const r=this.getPath(a,{env:i}),s=this.router.match(t,r),u=new rl(a,{path:r,matchResult:s,env:i,executionCtx:o,notFoundHandler:this.#o});if(s[0].length===1){let p;try{p=s[0][0][0][0](u,async()=>{u.res=await this.#o(u)})}catch(E){return this.#t(E,u)}return p instanceof Promise?p.then(E=>E||(u.finalized?u.res:this.#o(u))).catch(E=>this.#t(E,u)):p??this.#o(u)}const c=Jr(s[0],this.errorHandler,this.#o);return(async()=>{try{const p=await c(u);if(!p.finalized)throw new Error("Context is not finalized. Did you forget to return a Response object or `await next()`?");return p.res}catch(p){return this.#t(p,u)}})()}fetch=(a,...o)=>this.#i(a,o[1],o[0],a.method);request=(a,o,i,t)=>a instanceof Request?this.fetch(o?new Request(a,o):a,i,t):(a=a.toString(),this.fetch(new Request(/^https?:\/\//.test(a)?a:`http://localhost${La("/",a)}`,o),i,t));fire=()=>{addEventListener("fetch",a=>{a.respondWith(this.#i(a.request,a,void 0,a.request.method))})}};const la=()=>Object.create(null),ns=[];function pl(e,a){const o=this.buildAllMatchers(),i=((t,r)=>{const s=o[t]||o.ALL,u=s[2][r];if(u)return u;const c=r.match(s[0]);if(!c)return[[],ns];const p=c.indexOf("",1);return[s[1][p],c]});return this.match=i,i(e,a)}const ml="[^/]+",El="[^]*",_l="(?:|/[^]*)",Ba=Symbol(),Zr=new Set(".\\+*[^]$()");function Tl(e,a){return e.length===1?a.length===1?e<a?-1:1:-1:a.length===1?1:e==="[^]*"||e==="(?:|/[^]*)"?a==="[^]*"?-1:1:a==="[^]*"||a==="(?:|/[^]*)"?-1:e==="[^/]+"?1:a==="[^/]+"?-1:e.length===a.length?e<a?-1:1:a.length-e.length}var Nl=class Rt{#a;#e;#o=la();insert(a,o,i,t,r){let s=this;for(let u=0,c=a.length;u<c;u++){const p=a[u],E=p.length===1?p==="*"?u===c-1?["","",El]:["","",ml]:null:p==="/*"?["","",_l]:p.match(/^\:([^\{\}]+)(?:\{(.+)\})?$/);let m;if(E){const b=E[1];let h=E[2]||"[^/]+";if(b&&E[2]&&(new RegExp(h).test("")||(h=h.replace(/^\((?!\?:)(?=[^)]+\)$)/,"(?:"),/\((?!\?:)/.test(h))||h.length===1&&Zr.has(h)))throw Ba;if(r.push(h),m=s.#o[h],!m){if(h!=="[^]*"&&h!=="(?:|/[^]*)"){for(const L in s.#o)if((h.length>1||L.length>1)&&L!=="[^]*"&&L!=="(?:|/[^]*)")throw Ba}m=s.#o[h]=new Rt}b!==""&&(m.#e??=t.varIndex++,i.push([b,m.#e]))}else if(r.push(p),m=s.#o[p],!m){for(const b in s.#o)if(b.length>1&&b!=="[^]*"&&b!=="(?:|/[^]*)")throw Ba;m=s.#o[p]=new Rt}s=m}if(s.#a!==void 0)throw Ba;s.#a=o}buildRegExpStr(){const a=Object.keys(this.#o).sort(Tl).map(o=>{const i=this.#o[o],t=i.buildRegExpStr();return t===""?"":(typeof i.#e=="number"?`(${o})@${i.#e}`:Zr.has(o)?`\\${o}`:o)+t}).filter(Boolean);return typeof this.#a=="number"&&this.#a!==-1&&a.unshift(`#${this.#a}`),a.length===0?"":a.length===1?a[0]:"(?:"+a.join("|")+")"}},en=class{#a={varIndex:0};#e=new Nl;#o=0;paths=la();insert(e,a){const o=[];if(a){this.#e.insert(e.split(""),-1,[],this.#a,o),this.paths[e]=[-1,[],o];return}const i=[],t=[];let r=e;for(let u=0;;){let c=!1;if(r=r.replace(/\{(?:\{[\d,]+\}|[^}])+\}/g,p=>{const E=`@\\${u}`;return t[u]=[E,p],u++,c=!0,E}),!c)break}const s=r.match(/(?::[^\/]+)|(?:\/\*$)|./gs)||[];for(let u=t.length-1;u>=0;u--){const[c]=t[u];for(let p=s.length-1;p>=0;p--)if(s[p].indexOf(c)!==-1){s[p]=s[p].replace(c,t[u][1]);break}}this.#e.insert(s,this.#o,i,this.#a,o),this.paths[e]=[this.#o++,i,o]}buildRegExp(){let e=this.#e.buildRegExpStr();if(e==="")return[/^$/,[],[]];let a=0;const o=[],i=[];return e=e.replace(/#(\d+)|@(\d+)|\.\*\$/g,(t,r,s)=>r!==void 0?(o[++a]=Number(r),"$()"):(s!==void 0&&(i[Number(s)]=++a),"")),[new RegExp(`^${e}`),o,i]}};function hl(e){const a=e[e.length-1];return a==="[^]*"||a==="(?:|/[^]*)"}function fl(e,a){const o=e.length-1;for(let i=0;i<o;i++)if(e[i]!==a[i])return!1;return e[o]==="[^]*"||a.length===o||a[o]==="/"}var vl=class{name="RegExpRouter";#a;#e;constructor(){this.#a={ALL:[]},this.#e={ALL:new en}}#o(e,a){try{this.#e[e].insert(a,!/\*|\/:/.test(a))}catch(o){throw o===Ba?new ts(a):o}}add(e,a,o){const i=this.#a;if(!i)throw new Error(is);const t=this.#e;if(!i[e]){t[e]=new en,i[e]=[...i.ALL];for(const u in t.ALL.paths)this.#o(e,u)}a==="/*"&&(a="*");const r=e==="ALL"?Object.keys(i):[e],s=es(a)||[a];for(const u of s)for(const c of r)t[c].paths[u]||this.#o(c,u),i[c].push([o,u])}match=pl;buildAllMatchers(){const e=la();for(const a of Object.keys(this.#a))e[a]=this.#r(a);return this.#a=this.#e=void 0,e}#r(e){const a=this.#a[e],o=this.#e[e],i=la(),t=[],[r,s,u]=o.buildRegExp(),c=la(),p=a.map(([m,b],h)=>((c[b]??=[]).push(h),[m,o.paths[b][1].reduceRight((L,[C,j])=>(L[C]=u[j],L),la())])),E=Object.keys(c).filter(m=>hl(o.paths[m][2]));for(const m in o.paths){const[b,,h]=o.paths[m],L=[...c[m]];for(const j of E)j!==m&&fl(o.paths[j][2],h)&&L.push(...c[j]);const C=L.sort((j,U)=>j-U).map(j=>p[j]);if(b===-1){const j=Math.max(-1,...C.flatMap(([,U])=>Object.values(U)));i[m]=[C,j===-1?ns:m.match(r).slice(0,j+1)]}else t[b]=C}return[r,s.map(m=>t[m]),i]}},bl=class{name="SmartRouter";#a=[];#e=[];constructor(e){this.#a=e.routers}add(e,a,o){if(!this.#e)throw new Error(is);this.#e.push([e,a,o])}match(e,a){if(!this.#e)throw new Error("Fatal error");const o=this.#a,i=this.#e,t=o.length;let r=0,s;for(;r<t;r++){const u=o[r];try{for(let c=0,p=i.length;c<p;c++)u.add(...i[c]);s=u.match(e,a)}catch(c){if(c instanceof ts)continue;throw c}this.match=u.match.bind(u),this.#a=[u],this.#e=void 0;break}if(r===t)throw new Error("Fatal error");return this.name=`SmartRouter + ${this.activeRouter.name}`,s}get activeRouter(){if(this.#e||this.#a.length!==1)throw new Error("No active router has been determined yet.");return this.#a[0]}};const pt=la();let gl=0;var Ll=class ss{#a=[];#e=la();#o=[];#r;#t=pt;insert(a,o,i){let t=this;const r=Kn(o),s=new Set;let u=0;for(const c of r){const p=r[++u],E=Jn(c,p)||(p===void 0&&c&&c.indexOf("*")===c.length-1?c:null),m=Array.isArray(E),b=m?E[0]:E||c,h=t.#e[b]||=new ss;E&&!h.#r&&(h.#r=E,t.#o.push(h)),t=h,m&&s.add(E[1])}t.#a.push({[a]:{handler:i,possibleKeys:[...s],score:++gl}})}#i(a,o,i,t,r){for(let s=0,u=o.#a.length;s<u;s++){const c=o.#a[s],p=c[i]||c.ALL;if(p){p.params=la(),a.push(p);for(let E=0,m=p.possibleKeys.length;E<m;E++){const b=p.possibleKeys[E];p.params[b]=r?.[b]&&!E?r[b]:t[b]??r?.[b]}}}}search(a,o){const i=[];this.#t=pt;let t=[this];const r=Yn(o),s=[],u=r.length;let c=null;for(let p=0;p<u;p++){const E=r[p],m=p===u-1,b=[];for(let L=0,C=t.length;L<C;L++){const j=t[L],U=j.#e[E];U&&(U.#t=j.#t,m?(U.#e["*"]&&this.#i(i,U.#e["*"],a,j.#t),this.#i(i,U,a,j.#t)):b.push(U));for(const D of j.#o){const N=D.#r,w=j.#t===pt?{}:{...j.#t};if(typeof N=="string"){(N==="*"||E.startsWith(N.slice(0,-1)))&&(this.#i(i,D,a,j.#t),N==="*"&&(D.#t=w,b.push(D)));continue}const[,Y,V]=N;if(!(!E&&V===!0)){if(V!==!0){if(!c){c=[];let x=o[0]==="/"?1:0;for(let G=0;G<u;G++)c[G]=x,x+=r[G].length+1}const S=o.slice(c[p]),X=V.exec(S);if(X){Object.hasOwn(w,Y)||(w[Y]=X[0]),this.#i(i,D,a,j.#t,w),X[0].length===S.length&&D.#e["*"]&&this.#i(i,D.#e["*"],a,j.#t,w);for(const x in D.#e){D.#t=w;const G=X[0].match(/\//g)?.length??0;(s[G]||=[]).push(D);break}continue}}(V===!0||V.test(E))&&(Object.hasOwn(w,Y)||(w[Y]=E),m?(this.#i(i,D,a,w,j.#t),D.#e["*"]&&this.#i(i,D.#e["*"],a,w,j.#t)):(D.#t=w,b.push(D)))}}}const h=s.shift();t=h?b.concat(h):b}return i[1]&&i.sort((p,E)=>p.score-E.score),[i.map(({handler:p,params:E})=>[p,E])]}},Rl=class{name="TrieRouter";#a=new Ll;add(e,a,o){for(const i of es(a)||[a])this.#a.insert(e,i,o)}match(e,a){return this.#a.search(e,a)}},Ae=class extends ll{constructor(e={}){super(e),this.router=e.router??new bl({routers:[new vl,new Rl]})}};class aa extends Error{constructor(a,o,i){super(i),this.estado=a,this.codigo=o}estado;codigo}const an=(e="Tenés que iniciar sesión.")=>new aa(401,"no_autorizado",e),te=(e="No tenés permiso para esto.")=>new aa(403,"prohibido",e),Z=(e="No se encontró lo que buscás.")=>new aa(404,"no_encontrado",e),T=e=>new aa(400,"datos_invalidos",e),F=(e,a)=>new aa(409,e,a);function hi(e){return e instanceof Error&&e.message.includes("STOCK_INSUFICIENTE")}function Sl(e){return e instanceof Error&&e.message.includes("SALDO_LOTE_INSUFICIENTE")}const Ol=e=>e.map(a=>a===void 0?null:typeof a=="boolean"?a?1:0:a);function R(e,a,...o){const i=e.prepare(a);return o.length?i.bind(...Ol(o)):i}async function A(e,a,...o){return(await R(e,a,...o).all()).results}async function H(e,a,...o){return R(e,a,...o).first()}async function Ho(e,a,...o){return R(e,a,...o).run()}const k=()=>crypto.randomUUID();function K(){const e=new Date;return{fecha:e.toISOString(),dia:sa(e)}}async function ve(e,a,o){return a.length?A(e,o("SELECT value FROM json_each(?)"),JSON.stringify(a)):[]}const fi="id, nombre, usuario, rol, activo, debe_cambiar_clave, creado_en, (SELECT GROUP_CONCAT(a.alcance) FROM usuarios_alcance a WHERE a.usuario_id = usuarios.id) AS alcance";function ds(e,a){const o=(a??"").split(",");return{sectores:e==="productor"?Sa.filter(i=>o.includes(i)):[],puntos:e==="vendedor"?Hn(o.filter(i=>i&&!Sa.includes(i))):[]}}const vi=e=>e==="admin"||e==="dev",bi=e=>({id:e.id,nombre:e.nombre,usuario:e.usuario,rol:e.rol,...ds(e.rol,e.alcance),activo:!!e.activo,debeCambiarClave:!!e.debe_cambiar_clave&&vi(e.rol),creadoEn:e.creado_en}),St=1e4,Co=e=>[...new Uint8Array(e)].map(a=>a.toString(16).padStart(2,"0")).join(""),Il=e=>new Uint8Array(e.match(/.{2}/g).map(a=>parseInt(a,16)));async function cs(e,a,o){const i=await crypto.subtle.importKey("raw",new TextEncoder().encode(e),"PBKDF2",!1,["deriveBits"]);return crypto.subtle.deriveBits({name:"PBKDF2",hash:"SHA-256",salt:a,iterations:o},i,256)}async function gi(e){const a=crypto.getRandomValues(new Uint8Array(16));return`pbkdf2$${St}$${Co(a)}$${Co(await cs(e,a,St))}`}async function Ht(e,a){const[o,i,t,r]=a.split("$");if(o!=="pbkdf2"||!t||!r)return!1;const s=Co(await cs(e,Il(t),Number(i)));let u=s.length^r.length;for(let c=0;c<Math.min(s.length,r.length);c++)u|=s.charCodeAt(c)^r.charCodeAt(c);return u===0}async function Pt(e){return Co(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(e)))}function Al(){return Co(crypto.getRandomValues(new Uint8Array(32)))}const ui=6,wl=`pbkdf2$${St}$${"0".repeat(32)}$${"0".repeat(64)}`,Cl=30;async function us(e,a){const o=Al(),i=new Date,t=new Date(i.getTime()+Cl*864e5);return await Ho(e,"INSERT INTO sesiones (token_hash, usuario_id, creada_en, vence_en) VALUES (?, ?, ?, ?)",await Pt(o),a,i.toISOString(),t.toISOString()),o}async function Dl(e,a){await Ho(e,"DELETE FROM sesiones WHERE token_hash = ?",await Pt(a))}async function yl(e,a){await Ho(e,"DELETE FROM sesiones WHERE usuario_id = ?",a)}function ls(e){const a=e.req.header("Authorization");return a?.startsWith("Bearer ")&&a.slice(7).trim()||null}const Ul="X-Sector",Li=async(e,a)=>{const o=ls(e);if(!o)throw an();const i=await H(e.env.DB,`SELECT u.id, u.nombre, u.usuario, u.rol, u.activo, u.debe_cambiar_clave, s.vence_en,
            (SELECT GROUP_CONCAT(a.alcance) FROM usuarios_alcance a WHERE a.usuario_id = u.id) AS alcance
       FROM sesiones s JOIN usuarios u ON u.id = s.usuario_id
      WHERE s.token_hash = ?`,await Pt(o)),t=new Date().toISOString();if(!i||!i.activo||i.vence_en<t)throw an("Tu sesión venció. Volvé a entrar.");const{sectores:r,puntos:s}=ds(i.rol,i.alcance);if(i.rol==="productor"&&!r.length)throw te("Tu usuario no tiene ningún sector asignado. Pedíselo al administrador.");if(i.rol==="vendedor"&&!s.length)throw te("Tu usuario no tiene ninguna caja asignada. Pedíselo al administrador.");const u=e.req.header(Ul);e.set("usuario",{id:i.id,nombre:i.nombre,usuario:i.usuario,rol:i.rol,sectores:r,puntos:s,sector:i.rol==="productor"?r.find(c=>c===u)??r[0]:null,debeCambiarClave:!!i.debe_cambiar_clave&&vi(i.rol)}),await a()},Ml=async(e,a)=>{if(e.get("usuario").debeCambiarClave)throw new aa(403,"debe_cambiar_clave","Antes de seguir, cambiá tu contraseña.");await a()},ma=async(e,a)=>{if(!Ft(e.get("usuario")))throw te("Esto lo hace solo el usuario Dev.");await a()};function $(e,a="No tenés permiso para esto."){return async(o,i)=>{if(!pe(o.get("usuario"),e))throw te(a);await i()}}const ps=(e,a)=>pe(e,a);function po(e){return typeof e=="string"&&Sa.includes(e)}function we(e,a,o=!1){const i=a===""||a===void 0||a===null?null:a;if(e.sector){if(i===null)return e.sector;if(!e.sectores.includes(i))throw te("Solo podés ver y cargar datos de tu sector.");return i}if(i===null){if(o)throw T("Indicá el sector.");return null}if(!po(i))throw T("Sector desconocido.");return i}function ee(e,a){return R(e,"INSERT INTO auditoria (id, tabla, registro_id, accion, usuario_id, fecha, antes, despues) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",k(),a.tabla,a.registroId,a.accion,a.usuarioId,K().fecha,a.antes===void 0?null:JSON.stringify(a.antes),a.despues===void 0?null:JSON.stringify(a.despues))}function ql(e,a,o,...i){return R(e,`INSERT INTO auditoria (id, tabla, registro_id, accion, usuario_id, fecha, antes, despues)
       SELECT ?, ?, ?, ?, ?, ?, ?, ? WHERE EXISTS (${o})`,k(),a.tabla,a.registroId,a.accion,a.usuarioId,K().fecha,a.antes===void 0?null:JSON.stringify(a.antes),a.despues===void 0?null:JSON.stringify(a.despues),...i)}const on=3*1024*1024,tn=()=>new aa(413,"demasiado_grande","El pedido es demasiado grande.");async function B(e){if(Number(e.req.header("Content-Length"))>on)throw tn();const a=await e.req.text().catch(()=>"");if(a.length>on)throw tn();try{const o=JSON.parse(a);if(!o||typeof o!="object")throw new Error;return o}catch{throw T("El pedido no tiene un JSON válido.")}}function W(e,a,{min:o=1,max:i=200,recortar:t=!0}={}){if(typeof e!="string")throw T(`Falta ${a}.`);const r=t?e.trim():e;if(r.length<o)throw T(o===1?`Falta ${a}.`:`${a} debe tener al menos ${o} caracteres.`);if(r.length>i)throw T(`${a} es demasiado largo (máximo ${i} caracteres).`);return r}function de(e,a,o=500){return e==null||e===""?null:W(e,a,{min:0,max:o})||null}function Do(e,a,{min:o=0,max:i=1e6}={}){if(typeof e!="number"||!Number.isInteger(e))throw T(`${a} debe ser un número entero.`);if(e<o||e>i)throw T(`${a} debe estar entre ${ci(o)} y ${ci(i)}.`);return e}function $t(e,a,{min:o=-1e6,max:i=1e6}={}){if(typeof e!="number"||!Number.isFinite(e))throw T(`${a} debe ser un número.`);if(e<o||e>i)throw T(`${a} debe estar entre ${ci(o)} y ${ci(i)}.`);return e}function Me(e,a){if(typeof e!="boolean")throw T(`${a} debe ser verdadero o falso.`);return e}function yo(e,a,o){if(typeof e!="string"||!a.includes(e))throw T(`${o} no es válido.`);return e}function Uo(e,a){if(!Tu(e))throw T(`${a} debe ser una fecha AAAA-MM-DD.`);return e}function ce(e,a){return e==null||e===""?null:Uo(e,a)}function jl(e,a,{min:o=0,max:i=500}={}){if(!Array.isArray(e))throw T(`${a} debe ser una lista.`);if(e.length<o)throw T(`Falta ${a}.`);if(e.length>i)throw T(`${a} tiene demasiados elementos.`);return e}const Ri=new Ae,ms=e=>`(${e} = 'comedor' OR ${e} LIKE 'comedor-%')`;async function wa(e){return(await A(e,`SELECT p.id, p.nombre, p.tipo, p.activo, p.orden,
            EXISTS (SELECT 1 FROM cajas c WHERE c.punto = p.id AND c.cerrada_en IS NULL) AS abierta
       FROM puntos_venta p ORDER BY p.orden, p.nombre`)).map(o=>({id:o.id,nombre:o.nombre,tipo:o.tipo,activo:!!o.activo,orden:o.orden,cajaAbierta:!!o.abierta}))}async function Ot(e,a){const o=(await wa(e)).find(i=>i.id===a);if(!o)throw Z("No se encontró ese punto de venta.");return o}async function Wt(e,a,o){const i=await wa(e),t=a.rol==="vendedor"?i.filter(s=>a.puntos.includes(s.id)):i;if(typeof o=="string"&&o!==""){const s=i.find(u=>u.id===o);if(!s)throw T("Ese punto de venta no existe. Recargá la página.");if(!t.includes(s))throw te(`Eso es de la caja ${s.nombre}.`);return s}const r=t.find(s=>s.activo)??t[0];if(!r)throw te("Tu usuario no tiene ninguna caja asignada. Pedíselo al administrador.");return r}function Es(e,a){if(e.rol==="vendedor"&&!e.puntos.includes(a.id))throw te(`Eso es de la caja ${a.nombre}.`)}async function Fl(e,a){const o=new Set((await wa(e)).map(i=>i.id));if(!Array.isArray(a)||a.some(i=>typeof i!="string"||!o.has(i)))throw T("Elegí las cajas en las que vende.");return Hn([...new Set(a)])}Ri.get("/puntos-venta",async e=>e.json(await wa(e.env.DB)));const _s=e=>e instanceof Error&&/UNIQUE/i.test(e.message)&&/puntos_venta/i.test(e.message),Ts=e=>W(e,"el nombre de la caja",{max:40}).replace(/\s+/g," ");Ri.post("/puntos-venta",ma,async e=>{const a=e.env.DB,o=await B(e),i=Ts(o.nombre);if(!Nu.includes(o.tipo))throw T("Elegí el tipo: Frente o Comedor.");const t=o.tipo,r=await wa(a),s=new Set(r.map(E=>E.id));let u=2;for(;s.has(`${t}-${u}`);)u++;const c=s.has(t)?`${t}-${u}`:t,p=Math.max(0,...r.map(E=>E.orden))+1;try{await a.batch([R(a,"INSERT INTO puntos_venta (id, nombre, tipo, activo, orden, creado_en) VALUES (?, ?, ?, 1, ?, ?)",c,i,t,p,K().fecha),ee(a,{tabla:"puntos_venta",registroId:c,accion:"crear",usuarioId:e.get("usuario").id,despues:{nombre:i,tipo:Pn[t]}})])}catch(E){throw _s(E)?F("nombre_repetido",`Ya hay una caja «${i}».`):E}return e.json(await Ot(a,c))});Ri.patch("/puntos-venta/:id",ma,async e=>{const a=e.env.DB,o=await B(e),i=await Ot(a,e.req.param("id")),t=o.nombre===void 0?i.nombre:Ts(o.nombre),r=o.activo===void 0?i.activo:Me(o.activo,"activo");if(!r&&i.cajaAbierta)throw F("caja_abierta",`La caja ${i.nombre} está abierta: cerrala antes de desactivarla.`);if(!r&&i.activo&&!(await wa(a)).filter(u=>u.activo&&u.id!==i.id).length)throw F("ultimo_punto","Tiene que quedar al menos una caja activa.");try{await a.batch([R(a,"UPDATE puntos_venta SET nombre = ?, activo = ? WHERE id = ?",t,r?1:0,i.id),ee(a,{tabla:"puntos_venta",registroId:i.id,accion:r===i.activo?"editar":r?"activar":"desactivar",usuarioId:e.get("usuario").id,antes:{nombre:i.nombre,activo:i.activo},despues:{nombre:t,activo:r}})])}catch(s){throw _s(s)?F("nombre_repetido",`Ya hay una caja «${t}».`):s}return e.json(await Ot(a,i.id))});function Si(e,a){return{sql:`((${e}.tipo = 'elaborado' AND ${e}.sector = ?) OR (${e}.tipo <> 'elaborado' AND EXISTS (
            SELECT 1 FROM categorias_sectores x JOIN categorias k ON k.id = x.categoria_id
             WHERE x.categoria_id = ${e}.categoria_id AND x.sector = ? AND k.activo = 1)))`,params:[a,a]}}function Hl(e,a,o){const i=Si(e,o);return{sql:`((${e}.tipo = 'elaborado' AND ${e}.sector = ?) OR (${e}.tipo <> 'elaborado'
            AND EXISTS (SELECT 1 FROM usuarios_alcance ua WHERE ua.usuario_id = ${a}.id AND ua.alcance = ?) AND ${i.sql}))`,params:[o,o,...i.params]}}class Oi{partes=[];params=[];si(a,o,...i){return a&&(this.partes.push(o),this.params.push(...i)),this}get where(){return this.partes.length?`WHERE ${this.partes.join(" AND ")}`:""}}const je=e=>e!=null&&e!=="",rn=e=>Math.round(e*1e3)/1e3;function Ns(e){return`${e.insumo} · ${e.codigo??e.proveedor}`}function nn(e){const a=!!e.bloqueado,o=rn(e.consumido??0),i=Math.max(0,rn(e.cantidad-o));return{id:e.id,codigo:e.codigo??"",insumo:e.insumo,proveedor:e.proveedor,proveedorId:e.proveedor_id??null,fechaIngreso:e.fecha_ingreso,cantidad:e.cantidad,unidad:e.unidad,bloqueado:a,consumido:o,saldo:i,agotado:i<=0,disponible:!a&&i>0,descripcion:Ns(e),creadoEn:e.creado_en,productoId:e.producto_id??null,compraId:e.compra_id??null}}const sn=`SELECT mp.*, COALESCE((SELECT SUM(r.cantidad) FROM lote_mp_usos r WHERE r.lote_mp_id = mp.id), 0) AS consumido
    FROM lotes_mp mp`;async function Po(e,a={}){if(a.ids)return a.ids.length?(await ve(e,a.ids,s=>`${sn} WHERE mp.id IN (${s})`)).map(nn).filter(s=>!a.disponibles||s.disponible).sort((s,u)=>u.fechaIngreso.localeCompare(s.fechaIngreso)||u.creadoEn.localeCompare(s.creadoEn)):[];const o=new Oi().si(!!a.disponibles,"mp.bloqueado = 0").si(je(a.productoId),"mp.producto_id = ?",a.productoId??null),i=a.productoId?"ORDER BY mp.fecha_ingreso, mp.creado_en":"ORDER BY mp.fecha_ingreso DESC, mp.creado_en DESC";return(await A(e,`${sn} ${o.where} ${i}`,...o.params)).map(nn).filter(r=>!a.disponibles||r.disponible)}async function mo(e,a={}){const o=`SELECT l.id, l.codigo, l.produccion_id, l.amasada, l.dia, l.sector,
      COALESCE((SELECT SUM(i.cocinado) FROM produccion_items i WHERE i.produccion_id = l.produccion_id), 0) AS horno,
      COALESCE((SELECT SUM(i.guardado) FROM produccion_items i WHERE i.produccion_id = l.produccion_id), 0) AS congelador,
      COALESCE((SELECT SUM(m.cantidad) FROM movimientos m WHERE m.sector = l.sector AND m.lote = l.codigo
         AND m.deposito_id IN (SELECT id FROM depositos WHERE tipo = 'almacen')), 0) AS stock
    FROM lotes_chipa l`,i="ORDER BY l.dia DESC, l.amasada DESC";let t;const r=a.ids?["l.id",a.ids]:a.codigos?["l.codigo",a.codigos]:a.produccionIds?["l.produccion_id",a.produccionIds]:null;if(r){const[c,p]=r;if(!p.length)return[];t=await ve(e,p,E=>`${o} WHERE ${c} IN (${E})`),t.sort((E,m)=>m.dia.localeCompare(E.dia)||m.amasada-E.amasada)}else{const c=new Oi().si(je(a.loteMpId),"l.produccion_id IN (SELECT produccion_id FROM lote_mp_usos WHERE lote_mp_id = ?)",a.loteMpId??null).si(je(a.desde),"l.dia >= ?",a.desde??null).si(je(a.hasta),"l.dia <= ?",a.hasta??null);t=await A(e,`${o} ${c.where} ${i}`,...c.params)}if(!t.length)return[];const s=t.map(c=>c.produccion_id).filter(c=>!!c),u=s.length?await ve(e,s,c=>`SELECT r.produccion_id, r.cantidad AS uso, mp.* FROM lote_mp_usos r JOIN lotes_mp mp ON mp.id = r.lote_mp_id
             WHERE r.produccion_id IN (${c}) ORDER BY mp.insumo, mp.fecha_ingreso`):[];return t.map(c=>({id:c.id,codigo:c.codigo,produccionId:c.produccion_id,amasada:c.amasada,dia:c.dia,horno:c.horno,congelador:c.congelador,stock:c.stock,sector:c.sector,lotesMP:u.filter(p=>p.produccion_id===c.produccion_id).map(p=>({id:p.id,descripcion:Ns(p),cantidad:p.uso,unidad:p.unidad}))}))}async function Xt(e,a={}){const o=`SELECT p.id, p.sector, p.usuario_id, u.nombre AS usuario_nombre, p.fecha, p.dia, p.turno,
      p.corregido_por, c.nombre AS corregido_por_nombre, p.corregido_en, p.deposito_venta_id
    FROM producciones p JOIN usuarios u ON u.id = p.usuario_id LEFT JOIN usuarios c ON c.id = p.corregido_por`;let i;if(a.ids){if(!a.ids.length)return[];i=await ve(e,a.ids,c=>`${o} WHERE p.id IN (${c})`),i.sort((c,p)=>p.fecha.localeCompare(c.fecha))}else{const c=new Oi().si(je(a.sector),"p.sector = ?",a.sector??null).si(je(a.desde),"p.dia >= ?",a.desde??null).si(je(a.hasta),"p.dia <= ?",a.hasta??null);i=await A(e,`${o} ${c.where} ORDER BY p.fecha DESC LIMIT ?`,...c.params,a.limite??1e3)}if(!i.length)return[];const t=i.map(c=>c.id),r=await ve(e,t,c=>`SELECT i.produccion_id, i.producto_id, pr.nombre, i.cocinado, i.guardado, i.deposito_id, i.deposito_venta_id
              FROM produccion_items i JOIN productos pr ON pr.id = i.producto_id
             WHERE i.produccion_id IN (${c}) ORDER BY pr.orden, pr.nombre`),s=await ve(e,t,c=>`SELECT m.produccion_id, m.producto_id, pr.nombre, pr.unidad, -SUM(m.cantidad) AS cantidad
              FROM movimientos m JOIN productos pr ON pr.id = m.producto_id
             WHERE m.produccion_id IN (${c}) AND m.tipo = 'produccion' AND m.deposito_id = 'materia_prima'
             GROUP BY m.produccion_id, m.producto_id ORDER BY pr.nombre`),u=i.length?await mo(e,{produccionIds:i.map(c=>c.id)}):[];return i.map(c=>({id:c.id,sector:c.sector,usuarioId:c.usuario_id,usuarioNombre:c.usuario_nombre,fecha:c.fecha,dia:c.dia,turno:c.turno,items:r.filter(p=>p.produccion_id===c.id).map(p=>({productoId:p.producto_id,productoNombre:p.nombre,cocinado:p.cocinado,guardado:p.guardado,depositoId:p.deposito_id,depositoVentaId:p.deposito_venta_id??c.deposito_venta_id})),lote:u.find(p=>p.produccionId===c.id)??null,materiaPrima:s.filter(p=>p.produccion_id===c.id&&p.cantidad>0).map(p=>({productoId:p.producto_id,productoNombre:p.nombre,cantidad:Math.round(p.cantidad*1e3)/1e3,unidad:p.unidad})),corregidoPor:c.corregido_por,corregidoPorNombre:c.corregido_por_nombre,corregidoEn:c.corregido_en,depositoVentaId:c.deposito_venta_id}))}const dn=e=>({id:e.id,sector:e.sector,productoId:e.producto_id,productoNombre:e.producto_nombre,lote:e.lote,tipo:e.tipo,cantidad:e.cantidad,depositoId:e.deposito_id,depositoNombre:e.deposito_nombre,motivo:e.motivo,sucursalId:e.sucursal_id,sucursalNombre:e.sucursal_nombre,envioId:e.envio_id,produccionId:e.produccion_id,usuarioId:e.usuario_id,usuarioNombre:e.usuario_nombre,fecha:e.fecha,dia:e.dia});async function $o(e,a={}){const o=`SELECT m.id, m.sector, m.producto_id, p.nombre AS producto_nombre, m.lote, m.tipo, m.cantidad, m.deposito_id, d.nombre AS deposito_nombre, m.motivo,
      m.sucursal_id, s.nombre AS sucursal_nombre, m.envio_id, m.produccion_id, m.usuario_id, u.nombre AS usuario_nombre,
      m.fecha, m.dia
    FROM movimientos m
    JOIN productos p ON p.id = m.producto_id
    JOIN usuarios u ON u.id = m.usuario_id
    JOIN depositos d ON d.id = m.deposito_id
    LEFT JOIN sucursales s ON s.id = m.sucursal_id`;if(a.ids||a.lotes){const[u,c]=a.ids?["m.id",a.ids]:["m.lote",a.lotes];return c.length?(await ve(e,c,E=>`${o} WHERE ${u} IN (${E})`)).sort((E,m)=>m.fecha.localeCompare(E.fecha)).map(dn):[]}const i=a.tipos??[],t=a.sector?Hl("p","u",a.sector):{sql:"",params:[]},r=new Oi().si(je(a.sector),t.sql,...t.params).si(je(a.desde),"m.dia >= ?",a.desde??null).si(je(a.hasta),"m.dia <= ?",a.hasta??null).si(je(a.sucursal),"m.sucursal_id = ?",a.sucursal??null).si(je(a.producto),"m.producto_id = ?",a.producto??null).si(i.length>0,`m.tipo IN (${i.map(()=>"?").join(", ")})`,...i).si(je(a.lote),"m.lote = ?",a.lote??null).si(je(a.deposito),"m.deposito_id = ?",a.deposito??null).si(!!a.sinEntradasDePares,"NOT (m.tipo IN ('salida_venta', 'transferencia') AND m.cantidad > 0)").si(je(a.envioId),"m.envio_id = ?",a.envioId??null).si(je(a.produccionId),"m.produccion_id = ?",a.produccionId??null);return(await A(e,`${o} ${r.where} ORDER BY m.fecha DESC, m.id LIMIT ?`,...r.params,a.limite??2e3)).map(dn)}async function Bt(e,a=!1){const[o,i]=await Promise.all([A(e,`SELECT d.id, d.nombre, d.descripcion, d.sistema, d.activo, d.tipo, d.maquina_id, m.nombre AS maquina_nombre, m.temp_min, m.temp_max,
              l.fecha AS l_fecha, l.temperatura AS l_temperatura, l.estado AS l_estado, l.fuera_de_rango AS l_fuera, u.nombre AS l_usuario
         FROM depositos d
         LEFT JOIN maquinas m ON m.id = d.maquina_id
         LEFT JOIN lecturas l ON l.id = (SELECT x.id FROM lecturas x WHERE x.maquina_id = d.maquina_id ORDER BY x.fecha DESC, x.id LIMIT 1)
         LEFT JOIN usuarios u ON u.id = l.usuario_id
        WHERE d.borrado_en IS NULL AND (? OR d.id <> 'materia_prima')
        ORDER BY d.orden, d.nombre`,a?1:0),A(e,`SELECT dc.deposito_id, dc.categoria_id FROM deposito_categorias dc JOIN categorias c ON c.id = dc.categoria_id
        ORDER BY c.orden, c.nombre`)]);return o.map(t=>({id:t.id,nombre:t.nombre,descripcion:t.descripcion,sistema:!!t.sistema,activo:!!t.activo,tipo:t.tipo,maquina:t.maquina_id?{id:t.maquina_id,nombre:t.maquina_nombre??"",tempMin:t.temp_min,tempMax:t.temp_max,ultima:t.l_fecha?{fecha:t.l_fecha,temperatura:t.l_temperatura,estado:t.l_estado,fueraDeRango:!!t.l_fuera,usuarioNombre:t.l_usuario??""}:null}:null,categorias:t.tipo==="venta"?i.filter(r=>r.deposito_id===t.id).map(r=>r.categoria_id):[]}))}const ca=new Ae,Pl=["produccion","stock_inicial","salida_venta","envio","merma","vencimiento","ajuste","transferencia","compra","venta"],$l=["merma","vencimiento","ajuste","stock_inicial"],Wl=1e6,hs=100,Xl=40,Ve=e=>e==null||e==="";async function Oa(e,a,o,i="el depósito",t,r=!1){if(Ve(a)&&!o)throw T(`Elegí ${i}.`);const s=Ve(a)?o:W(a,i,{max:100}),u=await H(e,"SELECT id, nombre, activo, tipo FROM depositos WHERE id = ?",s);if(!u||u.id===Se.materiaPrima&&!r)throw T("Ese depósito no existe. Recargá la página y probá de nuevo.");if(!u.activo)throw T(`El depósito ${u.nombre} ya no existe. Elegí otro.`);if(t&&u.tipo!==t)throw T(t==="venta"?`«${u.nombre}» no es un depósito de venta. Elegí Venta frente o Venta comedor.`:`«${u.nombre}» no es un depósito frío. Elegí uno.`);return{id:u.id,nombre:u.nombre}}async function Bl(e,a,o){const i=await H(e,`SELECT p.nombre, c.nombre AS categoria FROM productos p LEFT JOIN categorias c ON c.id = p.categoria_id
      WHERE p.id IN (SELECT value FROM json_each(?)) AND NOT EXISTS (
        SELECT 1 FROM deposito_categorias dc WHERE dc.deposito_id = ?
          AND dc.categoria_id = COALESCE(p.categoria_id, (SELECT id FROM categorias WHERE sistema = 1 ORDER BY orden LIMIT 1))
      ) LIMIT 1`,JSON.stringify(o),a.id);if(i)throw T(`«${a.nombre}» no recibe productos de la categoría ${i.categoria??"Otros"}, así que ${i.nombre} no va ahí. Elegí otro depósito, o pedile al administrador que sume esa categoría al depósito.`)}async function Wo(e){return(await H(e,"SELECT id FROM depositos WHERE tipo = 'almacen' AND activo = 1 AND id <> ? ORDER BY id = ? DESC, orden LIMIT 1",Se.materiaPrima,Se.frio))?.id??Se.frio}async function fs(e,a){return!!(await H(e,"SELECT con_lotes FROM sectores WHERE id = ?",a))?.con_lotes}function Ii(e,a="La cantidad"){if(Ve(e)||e===0)throw T("Cargá una cantidad mayor que cero.");if(typeof e!="number"||!Number.isInteger(e))throw T(`${a} tiene que ser un número entero.`);if(e<1)throw T("Cargá una cantidad mayor que cero.");if(e>Wl)throw T(`${a} es demasiado grande.`);return e}async function Ai(e,a,o){const i=[...new Set(a)],t=o?Si("p",o):{sql:"1",params:[]};if(!i.length)return new Map;const r=await A(e,`SELECT p.id, p.sector, p.nombre, p.activo, p.sin_stock, p.tipo, CASE WHEN ${t.sql} THEN 1 ELSE 0 END AS del_sector
       FROM productos p WHERE p.id IN (SELECT value FROM json_each(?))`,...t.params,JSON.stringify(i));return new Map(r.map(s=>[s.id,s]))}function wi(e,a){const o=e.get(a);if(!o)throw T("Ese producto no existe. Recargá la página y probá de nuevo.");if(!o.del_sector)throw te(`${o.nombre} no es de tu sector: lo mueve el sector que lo usa o el administrador.`);if(o.sin_stock)throw T(`${o.nombre} no lleva stock: solo se registran sus ventas.`);return o}const Ci=(e,a)=>(Ve(a)||we(e,a),e.sector);function Mo(e){if(Ve(e))throw T("Elegí el producto.");return W(e,"el producto",{max:100})}function Di(e,a,o,i){if(!a)return null;if(Ve(e)){if(i&&i.tipo!=="elaborado")return null;throw T(o)}if(typeof e!="string"||!e.trim())throw T(o);return W(e,"El lote",{max:Xl}).toUpperCase()}async function vs(e,a,o,i,t){return(await H(e,`SELECT COALESCE(SUM(cantidad), 0) AS total FROM movimientos
      WHERE sector = ? AND producto_id = ? ${i===null?"":"AND lote = ?"} ${t?"AND deposito_id = ?":""}`,a,o,...i===null?[]:[i],...t?[t]:[]))?.total??0}const It=e=>e?` del lote ${e}`:"";async function yi(e,a,o){try{await e.batch(a)}catch(i){if(!hi(i))throw i;for(const t of o){const r=o.filter(u=>u.productoId===t.productoId&&u.deposito.id===t.deposito.id&&(t.lote===null||u.lote===t.lote)).reduce((u,c)=>u+c.sale,0),s=Math.max(0,await vs(e,t.sector,t.productoId,t.lote,t.deposito.id));if(r>s){const u=await H(e,"SELECT tipo FROM depositos WHERE id = ?",t.deposito.id),c=t.deposito.id===Se.materiaPrima?[]:await A(e,`SELECT d.nombre, SUM(m.cantidad) AS total FROM movimientos m JOIN depositos d ON d.id = m.deposito_id
            WHERE m.sector = ? AND m.producto_id = ? ${t.lote===null?"":"AND m.lote = ?"} AND m.deposito_id <> ?
              AND d.tipo = 'almacen' AND d.id <> '${Se.materiaPrima}'
            GROUP BY d.id HAVING SUM(m.cantidad) > 0 ORDER BY d.orden`,t.sector,t.productoId,...t.lote===null?[]:[t.lote],t.deposito.id),p=u?.tipo==="venta"?"pasalo a la venta con «Sacar para la venta»":"pasalo con «Transferir» en Depósitos",E=c.length?` En ${c.map(m=>`«${m.nombre}» hay ${wo(m.total)}`).join(" y en ")}: ${p} si querés usarlo.`:"";throw F("stock_insuficiente",(s===0?`No hay stock de ${t.nombre}${It(t.lote)} en «${t.deposito.nombre}».`:`No hay stock suficiente en «${t.deposito.nombre}»: de ${t.nombre}${It(t.lote)} hay ${wo(s)} y querés sacar ${wo(r)}.`)+E)}}throw F("stock_insuficiente","No hay stock suficiente para esa salida.")}}function Va(e,a){return R(e,`INSERT INTO movimientos (id, sector, producto_id, deposito_id, lote, tipo, cantidad, motivo, sucursal_id, envio_id, produccion_id,
                              compra_id, venta_id, usuario_id, fecha, dia)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,a.id,a.sector,a.productoId,a.depositoId,a.lote,a.tipo,a.cantidad,a.motivo,a.sucursalId??null,a.envioId??null,a.produccionId??null,a.compraId??null,a.ventaId??null,a.usuarioId,a.fecha,a.dia)}async function Ui(e,a){const o=new Map((await $o(e,{ids:a})).map(i=>[i.id,i]));return a.map(i=>o.get(i)).filter(Boolean)}function xl(e){let a=e.lote_dia,o=e.amasada;if(!a){const i=/^[A-Z]{2}-(\d{2})(\d{2})(\d{2})-(\d+)$/i.exec(e.lote);i&&(a=`20${i[1]}-${i[2]}-${i[3]}`,o=Number(i[4]))}return{dia:a??e.primera_dia,amasada:o??0,primera:e.primera}}async function xt(e,a,o){const i=await A(e,`SELECT m.producto_id, m.lote, m.deposito_id, SUM(m.cantidad) AS cantidad, MIN(m.dia) AS primera_dia, MIN(m.fecha) AS primera,
            (SELECT l.dia FROM lotes_chipa l WHERE l.codigo = m.lote) AS lote_dia,
            (SELECT l.amasada FROM lotes_chipa l WHERE l.codigo = m.lote) AS amasada
       FROM movimientos m
      WHERE m.sector = ? AND m.lote IS NOT NULL ${o?"AND m.producto_id = ?":""}
      GROUP BY m.producto_id, m.lote, m.deposito_id`,a,...o?[o]:[]),t=new Map;for(const r of i){const s=`${r.producto_id}|${r.lote}`,u=t.get(s)??{...r,cantidad:0,porDeposito:{}};u.cantidad+=r.cantidad,r.cantidad!==0&&(u.porDeposito[r.deposito_id]=r.cantidad),r.primera_dia<u.primera_dia&&(u.primera_dia=r.primera_dia),r.primera<u.primera&&(u.primera=r.primera),t.set(s,u)}return[...t.values()].filter(r=>r.cantidad>0).map(r=>({f:r,k:xl(r)})).sort((r,s)=>r.k.dia.localeCompare(s.k.dia)||r.k.amasada-s.k.amasada||r.k.primera.localeCompare(s.k.primera)||r.f.lote.localeCompare(s.f.lote)).map(({f:r})=>r)}async function Vl(e,a,o,i,t){const r=[];let s=t;for(const u of await xt(e,a,o)){const c=u.porDeposito[i]??0;if(c<=0||s<=0)continue;const p=Math.min(c,s);r.push({lote:u.lote,cantidad:p}),s-=p}return s>0&&r.push({lote:null,cantidad:s}),r}async function bs(e,a,o=new Map){const i=(await xt(e,a.sector,a.productoId)).map(s=>({lote:s.lote,hay:(s.porDeposito[a.deposito.id]??0)-(o.get(`${a.productoId}|${s.lote}`)??0)})).filter(s=>s.hay>0);if(a.primero){const s=i.findIndex(u=>u.lote===a.primero);if(s<0)throw F("stock_insuficiente",`No hay stock de ${a.nombre} del lote ${a.primero} en «${a.deposito.nombre}».`);i.unshift(...i.splice(s,1))}const t=[];let r=a.cantidad;for(const s of i){if(r<=0)break;const u=Math.min(s.hay,r);t.push({lote:s.lote,cantidad:u}),r-=u}if(r>0){const s=a.cantidad-r;throw F("stock_insuficiente",s===0?`No hay stock de ${a.nombre} en «${a.deposito.nombre}».`:`No hay stock suficiente en «${a.deposito.nombre}»: de ${a.nombre} hay ${wo(s)} sumando todos los lotes y querés sacar ${wo(a.cantidad)}.`)}for(const s of t)o.set(`${a.productoId}|${s.lote}`,(o.get(`${a.productoId}|${s.lote}`)??0)+s.cantidad);return t}ca.get("/stock",$("stock.ver"),async e=>{const a=e.env.DB,o=e.get("usuario"),i=e.req.query(),t=i.todos==="1"||Ve(i.sector)?null:we(o,i.sector),r=t?Si("p",t):null,[s,u,c]=await Promise.all([A(a,`SELECT p.id, p.nombre, p.activo, p.sector, p.categoria_id, p.subcategoria, p.unidad
         FROM productos p JOIN sectores s ON s.id = p.sector
        WHERE p.sin_stock = 0 ${r?`AND ${r.sql}`:""}
        ORDER BY s.orden, p.orden, p.nombre`,...r?.params??[]),A(a,`SELECT m.producto_id, m.deposito_id, SUM(m.cantidad) AS total FROM movimientos m
        ${r?`JOIN productos p ON p.id = m.producto_id WHERE ${r.sql}`:""}
        GROUP BY m.producto_id, m.deposito_id HAVING SUM(m.cantidad) <> 0`,...r?.params??[]),A(a,`SELECT id FROM sectores WHERE con_lotes = 1 ${t?"AND id = ?":""}`,...t?[t]:[])]),p=(await Promise.all(c.map(m=>xt(a,m.id)))).flat(),E=s.map(m=>{const b={};for(const h of u)h.producto_id===m.id&&(b[h.deposito_id]=h.total);return{p:m,porDeposito:b,total:Object.values(b).reduce((h,L)=>h+L,0)}}).filter(({p:m,porDeposito:b})=>m.activo||Object.keys(b).length>0).map(({p:m,porDeposito:b,total:h})=>({productoId:m.id,productoNombre:m.nombre,sector:m.sector,categoriaId:m.categoria_id,subcategoria:m.subcategoria,unidad:m.unidad,activo:!!m.activo,total:h,porDeposito:b,lotes:p.filter(L=>L.producto_id===m.id).map(L=>({lote:L.lote,cantidad:L.cantidad,porDeposito:L.porDeposito}))}));return e.json(E)});ca.get("/stock/caja",$("stock.ver_caja"),async e=>{const a=e.env.DB,o=(await Wt(a,e.get("usuario"),e.req.query("punto"))).tipo==="comedor"?Se.comedor:Se.venta,[i,t]=await Promise.all([H(a,"SELECT id, nombre FROM depositos WHERE id = ?",o),A(a,`SELECT * FROM (
         SELECT p.id, p.nombre, c.nombre AS categoria, p.unidad, s.orden AS so, p.orden AS po, p.activo,
                COALESCE((SELECT SUM(m.cantidad) FROM movimientos m WHERE m.producto_id = p.id AND m.deposito_id = ?), 0) AS cantidad,
                EXISTS (SELECT 1 FROM deposito_categorias dc WHERE dc.deposito_id = ?
                  AND dc.categoria_id = COALESCE(p.categoria_id, (SELECT id FROM categorias WHERE sistema = 1 ORDER BY orden LIMIT 1))) AS recibe
           FROM productos p JOIN sectores s ON s.id = p.sector LEFT JOIN categorias c ON c.id = p.categoria_id
          WHERE p.sin_stock = 0 AND p.tipo <> 'materia_prima'
       ) WHERE cantidad <> 0 OR (activo = 1 AND recibe)
       ORDER BY so, po, nombre`,o,o)]);return e.json({deposito:{id:o,nombre:i?.nombre??o},filas:t.map(r=>({productoId:r.id,productoNombre:r.nombre,categoria:r.categoria,unidad:r.unidad,cantidad:r.cantidad}))})});ca.get("/stock/vendido",$("stock.ver"),async e=>{const a=e.req.query(),o=K().dia,i=ce(a.desde,"La fecha desde")??o,t=ce(a.hasta,"La fecha hasta")??o;if(i>t)throw T("La fecha desde no puede ser posterior a la fecha hasta.");const r=await A(e.env.DB,`SELECT i.producto_id, p.nombre AS producto_nombre,
            CASE WHEN ${ms("k.punto")} THEN '${Se.comedor}' ELSE '${Se.venta}' END AS deposito_id,
            SUM(i.cantidad) AS cantidad
       FROM venta_items i JOIN ventas v ON v.id = i.venta_id JOIN cajas k ON k.id = v.caja_id JOIN productos p ON p.id = i.producto_id
      WHERE v.anulada_en IS NULL AND v.dia >= ? AND v.dia <= ?
      GROUP BY i.producto_id, deposito_id`,i,t);return e.json(r.map(s=>({productoId:s.producto_id,productoNombre:s.producto_nombre,depositoId:s.deposito_id,cantidad:s.cantidad})))});ca.get("/envios",$("stock.ver"),async e=>{const a=e.req.query(),o=ce(a.desde,"La fecha desde"),i=ce(a.hasta,"La fecha hasta");if(o&&i&&o>i)throw T("La fecha desde no puede ser posterior a la fecha hasta.");const t=await A(e.env.DB,`SELECT m.sucursal_id, su.nombre AS sucursal_nombre, m.producto_id, p.nombre AS producto_nombre, -SUM(m.cantidad) AS cantidad,
            COUNT(DISTINCT m.envio_id) AS envios, MAX(m.dia) AS ultimo
       FROM movimientos m JOIN sucursales su ON su.id = m.sucursal_id JOIN productos p ON p.id = m.producto_id
      WHERE m.tipo = 'envio' ${o?"AND m.dia >= ?":""} ${i?"AND m.dia <= ?":""}
      GROUP BY m.sucursal_id, m.producto_id
      ORDER BY su.nombre, p.nombre`,...o?[o]:[],...i?[i]:[]);return e.json(t.map(r=>({sucursalId:r.sucursal_id,sucursalNombre:r.sucursal_nombre,productoId:r.producto_id,productoNombre:r.producto_nombre,cantidad:r.cantidad,envios:r.envios,ultimo:r.ultimo})))});ca.post("/salidas",$("stock.mover"),async e=>{const a=e.env.DB,o=e.get("usuario"),i=await B(e),t=i.items!==void 0,r=t?i.items:[i];if(!Array.isArray(r)||!r.length||r.length>hs)throw T("Revisá la lista de productos para sacar.");const s=r.map(N=>N&&typeof N=="object"?N:{}),u=s.map(N=>Mo(N.productoId));if(new Set(u).size!==u.length)throw T("Juntá las cantidades de cada producto en una sola fila.");const c=await Ai(a,u,Ci(o,i.sector)),p=u.map(N=>wi(c,N)),E=await Oa(a,i.desde,t?null:await Wo(a),"de qué depósito sale","almacen"),m=await Oa(a,i.hacia,Se.venta,"a qué venta va","venta");await Bl(a,m,u);const b=new Set((await A(a,"SELECT id FROM sectores WHERE con_lotes = 1")).map(N=>N.id)),{fecha:h,dia:L}=K(),C=[],j=[],U=[];for(const[N,w]of p.entries()){const{sector:Y,id:V,nombre:S}=w,X=s[N],x=b.has(Y),G=x&&X.seguir===!0&&w.tipo==="elaborado",M=G&&Ve(X.lote)?null:Di(X.lote,x,"Elegí de qué lote sale.",w),re=Ii(X.cantidad),Le=G?await bs(a,{sector:Y,productoId:V,nombre:S,deposito:E,cantidad:re,primero:M}):[{lote:M,cantidad:re}],Ma={sector:Y,productoId:V,tipo:"salida_venta",motivo:`De «${E.nombre}» a «${m.nombre}»`,usuarioId:o.id,fecha:h,dia:L};for(const[ia,y]of Le.entries()){const P=k();ia===0&&U.push({id:P,partes:Le}),C.push(Va(a,{...Ma,lote:y.lote,id:P,depositoId:E.id,cantidad:-y.cantidad}),Va(a,{...Ma,lote:y.lote,id:k(),depositoId:m.id,cantidad:y.cantidad})),j.push({sector:Y,productoId:V,nombre:S,lote:y.lote,deposito:E,sale:y.cantidad})}}if(await yi(a,C,j),t)return e.json({productos:U.length});const[D]=await Ui(a,[U[0].id]);return e.json({...D,partes:U[0].partes})});ca.post("/envios",$("stock.mover"),async e=>{const a=e.env.DB,o=e.get("usuario"),i=await B(e),t=Ci(o,i.sector);if(Ve(i.sucursalId))throw T("Elegí la sucursal.");const r=W(i.sucursalId,"la sucursal",{max:100}),s=await H(a,"SELECT nombre, activo FROM sucursales WHERE id = ?",r);if(!s)throw T("Esa sucursal no existe. Recargá la página y probá de nuevo.");if(!s.activo)throw T(`La sucursal ${s.nombre} está desactivada. Elegí otra.`);const u=await Oa(a,i.desde,await Wo(a),"de qué depósito sale","almacen");if(!Array.isArray(i.items)||i.items.length===0)throw T("Cargá al menos un producto para enviar.");if(i.items.length>hs)throw T("Son demasiados productos en un solo envío.");const c=i.items.map(N=>N&&typeof N=="object"?N:{}),p=await Ai(a,c.map(N=>Mo(N.productoId)),t),E=new Set((await A(a,"SELECT id FROM sectores WHERE con_lotes = 1")).map(N=>N.id)),m=new Set,b=c.map(N=>{const w=Mo(N.productoId),Y=wi(p,w),V=Y.sector,S=E.has(V)&&N.seguir===!0&&Y.tipo==="elaborado",X=S&&Ve(N.lote)?null:Di(N.lote,E.has(V),`Elegí el lote de ${Y.nombre}.`,Y),x=Ii(N.cantidad,`La cantidad de ${Y.nombre}`),G=S?`${w}|*`:`${w}|${X??""}`;if(m.has(G))throw T(`${Y.nombre}${S?"":It(X)} está repetido en el envío: juntá las cantidades en una sola línea.`);return m.add(G),{sector:V,productoId:w,nombre:Y.nombre,lote:X,cantidad:x,seguir:S}}),h=new Map;for(const N of b)!N.seguir&&N.lote&&h.set(`${N.productoId}|${N.lote}`,(h.get(`${N.productoId}|${N.lote}`)??0)+N.cantidad);const L=[];for(const N of b){if(!N.seguir){L.push(N);continue}const w=await bs(a,{...N,deposito:u,primero:N.lote},h);for(const Y of w)L.push({...N,lote:Y.lote,cantidad:Y.cantidad})}const C=k(),{fecha:j,dia:U}=K(),D=L.map(()=>k());return await yi(a,L.map((N,w)=>Va(a,{id:D[w],sector:N.sector,productoId:N.productoId,depositoId:u.id,lote:N.lote,tipo:"envio",cantidad:-N.cantidad,motivo:null,sucursalId:r,envioId:C,usuarioId:o.id,fecha:j,dia:U})),L.map(N=>({sector:N.sector,productoId:N.productoId,nombre:N.nombre,lote:N.lote,deposito:u,sale:N.cantidad}))),e.json({envioId:C,movimientos:await Ui(a,D)})});ca.post("/ajustes",async(e,a)=>{if(!pe(e.get("usuario"),"stock.merma")&&!pe(e.get("usuario"),"stock.ajustar"))throw te("Las mermas las registran el administrador y el supervisor.");await a()},async e=>{const a=e.env.DB,o=e.get("usuario"),i=await B(e);if(Ve(i.tipo))throw T("Elegí si es merma, vencimiento, ajuste o stock inicial.");if(!$l.includes(i.tipo))throw T("El tipo de ajuste no es válido.");const t=i.tipo;if(!pe(o,t==="merma"||t==="vencimiento"?"stock.merma":"stock.ajustar"))throw te("Los ajustes y el stock inicial los hace el administrador. Vos podés registrar mermas y vencimientos.");const s=Mo(i.productoId),u=wi(await Ai(a,[s],Ci(o,i.sector)),s),c=u.sector,p=await fs(a,c),E=Di(i.lote,p,"Indicá el lote.",u),m=Ii(i.cantidad),b=await Oa(a,i.depositoId,await Wo(a),"el depósito",void 0,!0);let h;if(t==="ajuste"){if(i.sentido!==1&&i.sentido!==-1)throw T("Elegí si el ajuste suma o resta.");h=i.sentido}else h=t==="stock_inicial"?1:-1;if(Ve(i.motivo)||typeof i.motivo=="string"&&!i.motivo.trim())throw T("Escribí el motivo.");const L=W(i.motivo,"El motivo",{max:300}),C=k(),{fecha:j,dia:U}=K(),D=await vs(a,c,s,E,b.id),N=h*m;await yi(a,[Va(a,{id:C,sector:c,productoId:s,depositoId:b.id,lote:E,tipo:t,cantidad:N,motivo:L,usuarioId:o.id,fecha:j,dia:U}),ee(a,{tabla:"movimientos",registroId:C,accion:"ajustar",usuarioId:o.id,antes:{sector:c,productoId:s,producto:u.nombre,lote:E,deposito:b.nombre,stock:D},despues:{sector:c,productoId:s,producto:u.nombre,lote:E,deposito:b.nombre,stock:D+N,tipo:t,cantidad:N,motivo:L}})],h<0?[{sector:c,productoId:s,nombre:u.nombre,lote:E,deposito:b,sale:m}]:[]);const[w]=await Ui(a,[C]);return e.json(w)});ca.post("/transferencias",$("stock.mover"),async e=>{const a=e.env.DB,o=e.get("usuario"),i=await B(e),t=Mo(i.productoId),r=wi(await Ai(a,[t],Ci(o,i.sector)),t),s=r.sector,u=await fs(a,s),c=Di(i.lote,u,"Elegí de qué lote.",r),p=Ii(i.cantidad),E=await Oa(a,i.desde,null,"de qué depósito sale"),m=await Oa(a,i.hacia,null,"a qué depósito va"),b=await A(a,"SELECT id, tipo FROM depositos WHERE id IN (?, ?)",E.id,m.id),h=N=>b.find(w=>w.id===N)?.tipo;if(h(E.id)==="venta")throw T(`Lo que está en «${E.nombre}» ya está a la venta: solo se vende o, si se perdió, se registra como merma.`);if(h(m.id)==="venta")throw T(`Para pasar a «${m.nombre}» usá «Sacar para la venta».`);if(E.id===m.id)throw T("El depósito de origen y el de destino son el mismo. Elegí otro destino.");const L=`De «${E.nombre}» a «${m.nombre}»`,C=[k(),k()],{fecha:j,dia:U}=K(),D={sector:s,productoId:t,lote:c,tipo:"transferencia",motivo:L,usuarioId:o.id,fecha:j,dia:U};return await yi(a,[Va(a,{...D,id:C[0],depositoId:E.id,cantidad:-p}),Va(a,{...D,id:C[1],depositoId:m.id,cantidad:p})],[{sector:s,productoId:t,nombre:r.nombre,lote:c,deposito:E,sale:p}]),e.json(await Ui(a,C))});ca.get("/movimientos",$("historial.ver","El historial de salidas lo ven el administrador, el supervisor y cada sector."),async e=>{const a=e.req.query(),o=e.get("usuario"),i=a.todos==="1"&&!o.sector?null:we(o,a.todos==="1"?void 0:a.sector),t=ce(a.desde,"La fecha desde"),r=ce(a.hasta,"La fecha hasta");if(t&&r&&t>r)throw T("La fecha desde no puede ser posterior a la fecha hasta.");const s=(a.tipo??"").split(",").map(c=>c.trim()).filter(Boolean);for(const c of s)if(!Pl.includes(c))throw T("El tipo de movimiento no es válido.");const u=(c,p)=>{if(Ve(c))return null;if(c.length>100)throw T(`${p} no es válido.`);return c};return e.json(await $o(e.env.DB,{sector:i,desde:t,hasta:r,sucursal:u(a.sucursal,"La sucursal"),producto:u(a.producto,"El producto"),tipos:s,lote:u(a.lote,"El lote"),deposito:u(a.deposito,"El depósito"),sinEntradasDePares:!0}))});const ge=new Ae,zl=100,kl=1e12,Je=e=>e==null||e==="",Ke=e=>`Gs. ${Math.round(e).toLocaleString("es-PY")}`;function Ea(e,a,o=1){const i=a[0].toUpperCase()+a.slice(1);if(Je(e))throw T(`Falta ${a}.`);if(typeof e!="number"||!Number.isInteger(e))throw T(`${i} tiene que ser un número entero de guaraníes.`);if(e<o)throw T(o>0?`${i} tiene que ser mayor que cero.`:`${i} no puede ser negativo.`);if(e>kl)throw T(`${i} es demasiado grande.`);return e}function so(e){if(Je(e))throw T("Elegí el medio de pago.");if(!lo.includes(e))throw T("El medio de pago no es válido.");return e}const cn=10;function li(e){if(!Array.isArray(e)||e.length===0)throw T("Cargá al menos una parte del pago (medio e importe).");if(e.length>cn)throw T(`Son demasiadas partes en un solo pago (como mucho ${cn}).`);return e.map((a,o)=>{const i=a&&typeof a=="object"?a:{},t=e.length>1?` de la parte ${o+1}`:"",r=so(i.medio),s=Ea(i.importe,`el importe${t}`),u=vu[r]?de(i.banco,`El banco${t}`,60)??"":"";if(r==="cheque"&&!u)throw T(`Falta el banco del cheque${t}.`);const c=r==="cheque"?de(i.chequeNumero,`El número del cheque${t}`,30)??"":"";return{medio:r,importe:s,banco:u,chequeNumero:c}})}const gs=e=>e.reduce((a,o)=>o.importe>a.importe?o:a,e[0]).medio,Ya=e=>e instanceof Error&&e.message.includes("CAJA_CERRADA"),oa=()=>F("caja_cerrada","La caja está cerrada. Abrila para seguir."),Vt=e=>e.dia<K().dia;function Ls(e,a="vender hoy"){if(Vt(e))throw F("caja_de_otro_dia",`Esta caja se abrió el ${na(e.dia).slice(0,5)}. Cerrala (contá el efectivo) y abrí una nueva para ${a}.`)}const pa=e=>Wt(e.env.DB,e.get("usuario"),e.req.query("punto"));async function da(e,a="frente"){return H(e,"SELECT id, dia FROM cajas WHERE cerrada_en IS NULL AND punto = ? LIMIT 1",a)}function zt(e,a){return R(e,`INSERT INTO caja_movimientos (id, caja_id, tipo, medio, importe, concepto, origen, origen_id, usuario_id, fecha, dia)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,a.id,a.cajaId,a.tipo,a.medio,a.importe,a.concepto,a.origen,a.origenId,a.usuarioId,a.fecha,a.dia)}async function Rs(e,a,o,i){if(!a)return[];if((await H(e,"SELECT c.cerrada_en FROM caja_movimientos m JOIN cajas c ON c.id = m.caja_id WHERE m.id = ?",a))?.cerrada_en)throw F("caja_cerrada","Ese movimiento salió de una caja que ya se cerró: no se puede anular. Cargá un ajuste en Ingresos y egresos.");return[R(e,"UPDATE caja_movimientos SET anulado_por = ?, anulado_en = ? WHERE id = ? AND anulado_en IS NULL",o,i,a)]}const Gl=`SELECT c.id, c.punto, pv.nombre AS punto_nombre, a.nombre AS abierta_por_nombre, c.abierta_en, c.dia, c.fondo_inicial, z.nombre AS cerrada_por_nombre,
    c.cerrada_en, c.contado_efectivo, c.esperado_efectivo, c.diferencia, c.nota_cierre
  FROM cajas c JOIN usuarios a ON a.id = c.abierta_por LEFT JOIN usuarios z ON z.id = c.cerrada_por LEFT JOIN puntos_venta pv ON pv.id = c.punto`;async function Yl(e,a){const o=a.map(u=>u.id),[i,t,r]=await Promise.all([ve(e,o,u=>`SELECT v.caja_id, p.medio, SUM(p.importe) AS total
                FROM venta_pagos p JOIN ventas v ON v.id = p.venta_id
               WHERE v.anulada_en IS NULL AND v.caja_id IN (${u}) GROUP BY v.caja_id, p.medio`),ve(e,o,u=>`SELECT caja_id, SUM(CASE WHEN total > 0 THEN 1 ELSE 0 END) AS cantidad, SUM(CASE WHEN total > 0 THEN 0 ELSE 1 END) AS sin_cobro,
                     SUM(total) AS total FROM ventas
               WHERE anulada_en IS NULL AND caja_id IN (${u}) GROUP BY caja_id`),ve(e,o,u=>`SELECT caja_id, medio, tipo, SUM(importe) AS total FROM caja_movimientos
               WHERE anulado_en IS NULL AND caja_id IN (${u}) GROUP BY caja_id, medio, tipo`)]),s=new Map;for(const u of a){const c=lo.map(E=>{const m=i.find(L=>L.caja_id===u.id&&L.medio===E)?.total??0,b=r.find(L=>L.caja_id===u.id&&L.medio===E&&L.tipo==="ingreso")?.total??0,h=r.find(L=>L.caja_id===u.id&&L.medio===E&&L.tipo==="retiro")?.total??0;return{medio:E,ventas:m,ingresos:b,retiros:h,esperado:(E==="efectivo"?u.fondo_inicial:0)+m+b-h}}),p=t.find(E=>E.caja_id===u.id);s.set(u.id,{totales:c,cantidad:p?.cantidad??0,sinCobro:p?.sin_cobro??0,ventas:p?.total??0})}return s}async function Xo(e,a="",...o){const i=await A(e,`${Gl} ${a} ORDER BY c.abierta_en DESC LIMIT 500`,...o),t=await Yl(e,i);return i.map(r=>{const s=t.get(r.id),u=s.totales.find(c=>c.medio==="efectivo").esperado;return{id:r.id,punto:r.punto,puntoNombre:r.punto_nombre??r.punto,tipo:Bn(r.punto),abierta:r.cerrada_en===null,abiertaPorNombre:r.abierta_por_nombre,abiertaEn:r.abierta_en,dia:r.dia,fondoInicial:r.fondo_inicial,cerradaPorNombre:r.cerrada_por_nombre,cerradaEn:r.cerrada_en,cantidadVentas:s.cantidad,ventasSinCobro:s.sinCobro,totalVentas:s.ventas,totales:s.totales.filter(c=>c.medio==="efectivo"||c.ventas||c.ingresos||c.retiros),esperadoEfectivo:r.esperado_efectivo??u,contadoEfectivo:r.contado_efectivo,diferencia:r.diferencia,notaCierre:r.nota_cierre}})}async function Eo(e,a){const[o]=await Xo(e,"WHERE c.id = ?",a);if(!o)throw Z("No se encontró esa caja.");const[i,t]=await Promise.all([A(e,`SELECT m.id, m.tipo, m.medio, m.importe, m.concepto, m.origen, u.nombre AS usuario_nombre, m.fecha, m.anulado_en, m.motivo_anulacion
         FROM caja_movimientos m JOIN usuarios u ON u.id = m.usuario_id WHERE m.caja_id = ? ORDER BY m.fecha DESC`,a),A(e,`SELECT a.id, u.nombre AS usuario_nombre, a.fecha, a.esperado, a.contado, a.diferencia, a.nota, a.es_cierre
         FROM arqueos a JOIN usuarios u ON u.id = a.usuario_id WHERE a.caja_id = ? ORDER BY a.fecha DESC`,a)]);return o.movimientos=i.map(r=>({id:r.id,tipo:r.tipo,medio:r.medio,importe:r.importe,concepto:r.concepto,origen:r.origen,usuarioNombre:r.usuario_nombre,fecha:r.fecha,anulado:r.anulado_en!==null,motivoAnulacion:r.motivo_anulacion})),o.arqueos=t.map(r=>({id:r.id,usuarioNombre:r.usuario_nombre,fecha:r.fecha,esperado:r.esperado,contado:r.contado,diferencia:r.diferencia,nota:r.nota,esCierre:!!r.es_cierre})),o}async function kt(e,a){const o=await da(e,typeof a=="string"?a:a.id);if(!o)throw oa();return o}async function Kl(e,a){const o=await A(e,`SELECT mc.id, m.nombre, mc.caja_id,
            COALESCE((SELECT SUM(i.subtotal) FROM mesa_items i WHERE i.cuenta_id = mc.id AND i.quitado_en IS NULL), 0) AS total,
            COALESCE((SELECT SUM(p.importe) FROM mesa_pagos p WHERE p.cuenta_id = mc.id AND p.anulado_en IS NULL), 0) AS pagado,
            COALESCE((SELECT SUM(p.importe) FROM mesa_pagos p WHERE p.cuenta_id = mc.id AND p.anulado_en IS NULL AND p.caja_id = ?), 0) AS pagado_aca
       FROM mesa_cuentas mc JOIN mesas m ON m.id = mc.mesa_id
      WHERE mc.cerrada_en IS NULL AND (mc.caja_id = ? OR EXISTS (SELECT 1 FROM mesa_pagos p WHERE p.cuenta_id = mc.id AND p.anulado_en IS NULL AND p.caja_id = ?))
      ORDER BY m.orden, m.nombre`,a,a,a);if(!o.length)return[];const i=o.filter(s=>s.pagado_aca>0);if(i.length){const s=i.map(u=>u.nombre).join(", ");throw F("mesas_abiertas",i.length===1?`No se puede cerrar la caja: la ${s} sigue abierta con un pago parcial de ${Ke(i[0].pagado_aca)} cobrado en esta caja (faltan ${Ke(i[0].total-i[0].pagado)}). Terminá de cobrarla acá, o anulá ese pago, antes de cerrar.`:`No se puede cerrar la caja: ${i.length} mesas (${s}) siguen abiertas con pagos parciales cobrados en esta caja. Terminá de cobrarlas acá, o anulá esos pagos, antes de cerrar.`)}const t=await H(e,`SELECT c.id FROM cajas c WHERE c.cerrada_en IS NULL AND c.id <> ? AND ${ms("c.punto")}
      ORDER BY c.abierta_en LIMIT 1`,a);if(t)return[R(e,"UPDATE mesa_cuentas SET caja_id = ? WHERE caja_id = ? AND cerrada_en IS NULL",t.id,a)];const r=o.map(s=>s.nombre).join(", ");throw F("mesas_abiertas",o.length===1?`No se puede cerrar la caja: la ${r} sigue abierta. Cobrala o liberala antes de cerrar.`:`No se puede cerrar la caja: hay ${o.length} mesas abiertas (${r}). Cobralas o liberalas antes de cerrar.`)}const Ka="La caja la manejan los vendedores y el administrador.";ge.get("/caja",$("caja.operar",Ka),async e=>{const a=await da(e.env.DB,(await pa(e)).id);return e.json(a?{...await Eo(e.env.DB,a.id),deOtroDia:Vt(a)}:null)});ge.post("/caja/abrir",$("caja.operar",Ka),async e=>{const a=e.env.DB,o=e.get("usuario"),i=await B(e),t=Ea(i.fondoInicial??0,"el fondo inicial",0),r=await pa(e);if(!r.activo)throw F("punto_inactivo",`La caja ${r.nombre} está desactivada.`);if(await da(a,r.id))throw F("caja_abierta","La caja ya está abierta.");const s=k(),{fecha:u,dia:c}=K();try{await a.batch([R(a,"INSERT INTO cajas (id, punto, abierta_por, abierta_en, dia, fondo_inicial) VALUES (?, ?, ?, ?, ?, ?)",s,r.id,o.id,u,c,t)])}catch(p){throw p instanceof Error&&/UNIQUE/i.test(p.message)?F("caja_abierta","La caja ya está abierta."):p}return e.json(await Eo(a,s))});ge.post("/caja/movimientos",$("caja.operar",Ka),async e=>{const a=e.env.DB,o=e.get("usuario"),i=await B(e),t=await kt(a,await pa(e));if(i.tipo!=="ingreso"&&i.tipo!=="retiro")throw T("Elegí si es un ingreso o un retiro.");const r=Ea(i.importe,"el importe"),s=Je(i.medio)?"efectivo":so(i.medio),u=W(i.concepto,"el concepto",{max:200});if(i.tipo==="retiro"&&s==="efectivo"){const[E]=await Xo(a,"WHERE c.id = ?",t.id);if(r>E.esperadoEfectivo)throw T(`En la caja hay ${Ke(Math.max(0,E.esperadoEfectivo))}. No se pueden retirar ${Ke(r)}. Revisá el importe.`)}const{fecha:c,dia:p}=K();try{await a.batch([zt(a,{id:k(),cajaId:t.id,tipo:i.tipo,medio:s,importe:r,concepto:u,origen:"manual",origenId:null,usuarioId:o.id,fecha:c,dia:p})])}catch(E){throw Ya(E)?oa():E}return e.json(await Eo(a,t.id))});ge.post("/caja/movimientos/:id/anular",$("caja.operar",Ka),async e=>{const a=e.env.DB,o=e.get("usuario"),i=await H(a,`SELECT m.caja_id, m.origen, m.anulado_en, c.cerrada_en, c.punto, pv.nombre AS punto_nombre
       FROM caja_movimientos m JOIN cajas c ON c.id = m.caja_id LEFT JOIN puntos_venta pv ON pv.id = c.punto WHERE m.id = ?`,e.req.param("id"));if(!i)throw Z("No se encontró ese movimiento.");if(Es(o,{id:i.punto,nombre:i.punto_nombre??i.punto}),i.origen!=="manual")throw F("movimiento_automatico","Ese movimiento viene de otro módulo: anulalo desde ahí (pago a proveedor o Ingresos y egresos).");if(i.cerrada_en)throw oa();if(i.anulado_en)throw F("ya_anulado","Ese movimiento ya está anulado.");const t=W((await B(e)).motivo,"el motivo",{max:300});return await a.batch([R(a,"UPDATE caja_movimientos SET anulado_por = ?, anulado_en = ?, motivo_anulacion = ? WHERE id = ? AND anulado_en IS NULL",o.id,K().fecha,t,e.req.param("id"))]),e.json(await Eo(a,i.caja_id))});async function Ss(e,a,o,i,t){const r=await kt(e,a);if(Je(i.contado))throw T("Cargá cuánto efectivo contaste.");const s=Ea(i.contado,"el efectivo contado",0),u=t&&a.tipo==="comedor"?await Kl(e,r.id):[],c=de(i.nota,"La nota",300)??"",[p]=await Xo(e,"WHERE c.id = ?",r.id),E=p.esperadoEfectivo,m=s-E,{fecha:b}=K(),h=[R(e,"INSERT INTO arqueos (id, caja_id, usuario_id, fecha, esperado, contado, diferencia, nota, es_cierre) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",k(),r.id,o,b,E,s,m,c,t)];t&&h.push(R(e,`UPDATE cajas SET cerrada_por = ?, cerrada_en = ?, esperado_efectivo = ?, contado_efectivo = ?, diferencia = ?, resumen_cierre = ?, nota_cierre = ?
          WHERE id = ? AND cerrada_en IS NULL`,o,b,E,s,m,JSON.stringify(p.totales),c,r.id),...u,ee(e,{tabla:"cajas",registroId:r.id,accion:"cerrar",usuarioId:o,antes:p,despues:{esperado:E,contado:s,diferencia:m,nota:c}}));try{await e.batch(h)}catch(L){throw Ya(L)?oa():L}return Eo(e,r.id)}ge.post("/caja/arqueos",$("caja.operar",Ka),async e=>e.json(await Ss(e.env.DB,await pa(e),e.get("usuario").id,await B(e),!1)));ge.post("/caja/cerrar",$("caja.operar",Ka),async e=>e.json(await Ss(e.env.DB,await pa(e),e.get("usuario").id,await B(e),!0)));ge.get("/cajas",$("reportes.detallados","El historial de cajas lo ve el administrador."),async e=>{const a=e.req.query(),o=ce(a.desde,"La fecha desde"),i=ce(a.hasta,"La fecha hasta"),t=[],r=[];return o&&(t.push("c.dia >= ?"),r.push(o)),i&&(t.push("c.dia <= ?"),r.push(i)),e.json(await Xo(e.env.DB,t.length?`WHERE ${t.join(" AND ")}`:"",...r))});ge.get("/cajas/:id",$("caja.operar",Ka),async e=>e.json(await Eo(e.env.DB,e.req.param("id"))));async function Jl(e,a){const o=(await wa(e)).filter(s=>a.rol!=="vendedor"||a.puntos.includes(s.id)),i=o.length>1,t=K().dia,r=[];for(const s of o){const u=await da(e,s.id);if(!u||u.dia>=t)continue;const c=i?`La caja ${s.nombre}`:"La caja";r.push({tipo:"caja_sin_cerrar",sector:null,texto:`${c} está abierta desde el ${na(u.dia)}: arqueala y cerrala.`,enlace:i&&s.id!==o[0].id?`/caja?punto=${encodeURIComponent(s.id)}`:"/caja"})}return r}const un=e=>`CASE p.tipo WHEN 'materia_prima' THEN '${Se.materiaPrima}' ELSE '${e==="comedor"?Se.comedor:Se.venta}' END`,Os=e=>e==="comedor"?"p.precio_comedor":"p.precio_venta",Is=e=>`SELECT p.id, p.codigo, p.nombre, p.sector, s.nombre AS sector_nombre, ${Os(e)} AS precio_venta, p.iva, p.activo, s.con_lotes, p.sin_stock, p.por_kilo,
    ${un(e)} AS deposito_id,
    ${e==="comedor"?"1":"p.por_kilo = 0"} AS en_esta_caja,
    (SELECT nombre FROM categorias WHERE id = p.categoria_id) AS categoria,
    COALESCE((SELECT SUM(m.cantidad) FROM movimientos m WHERE m.sector = p.sector AND m.producto_id = p.id AND m.deposito_id = ${un(e)}), 0) AS stock
  FROM productos p JOIN sectores s ON s.id = p.sector`;async function Gt(e,a,o){return new Map((await ve(e,o,i=>`${Is(a)} WHERE p.id IN (${i})`)).map(i=>[i.id,i]))}function As(e,a){if(!e.activo)throw T(`${e.nombre} está desactivado.`);if(a==="frente"&&e.por_kilo)throw T(`${e.nombre} se cobra por kilo en la caja del comedor.`);if(e.precio_venta===null)throw T(`${e.nombre} no tiene precio para las cajas del ${Pn[a].toLowerCase()}, así que no se vende acá. Pedile al administrador que lo cargue en Productos.`)}function ws(e){if(typeof e!="number"||!Number.isInteger(e)||e<=0)throw T("Escribí el peso que marca la balanza, en gramos (por ejemplo 452) o en kilos (0,452).");if(e>fu)throw T(`Un plato de ${(e/1e3).toLocaleString("es-PY")} kg es demasiado. Revisá el peso (¿un cero de más?).`);return e}async function Cs(e,a){const o=a.lineas.reduce((s,u)=>s+u.subtotal,0),i=o-a.descuento,t=new Map;for(const s of a.lineas){if(s.p.sin_stock||s.pesoGramos!==null)continue;const u=t.get(s.p.id)??{p:s.p,cantidad:0};u.cantidad+=s.cantidad,t.set(s.p.id,u)}const r=(await Promise.all([...t.values()].map(async s=>(s.p.con_lotes?await Vl(e,s.p.sector,s.p.id,s.p.deposito_id,s.cantidad):[{lote:null,cantidad:s.cantidad}]).map(u=>({p:s.p,...u}))))).flat();return[R(e,`INSERT INTO ventas (id, numero, caja_id, cliente_nombre, cliente_ruc, cliente_direccion, subtotal, descuento, motivo_descuento, total, medio, recibido, usuario_id, fecha, dia)
       VALUES (?, (SELECT COALESCE(MAX(numero), 0) + 1 FROM ventas), ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,a.id,a.cajaId,a.cliente.nombre,a.cliente.ruc,a.cliente.direccion,o,a.descuento,a.motivoDescuento,i,a.medio,a.recibido,a.usuarioId,a.fecha,a.dia),...a.partes.map((s,u)=>R(e,"INSERT INTO venta_pagos (id, venta_id, orden, medio, importe, banco, cheque_numero) VALUES (?, ?, ?, ?, ?, ?, ?)",k(),a.id,u,s.medio,s.importe,s.banco,s.chequeNumero)),...a.lineas.map((s,u)=>R(e,"INSERT INTO venta_items (id, venta_id, orden, producto_id, nombre, cantidad, precio_unitario, subtotal, iva, peso_gramos, comensal) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",k(),a.id,u,s.p.id,s.nombre??s.p.nombre,s.cantidad,s.precioUnitario,s.subtotal,s.iva??s.p.iva,s.pesoGramos,s.comensal)),...r.map(s=>Va(e,{id:k(),sector:s.p.sector,productoId:s.p.id,depositoId:s.p.deposito_id,lote:s.lote,tipo:"venta",cantidad:-s.cantidad,motivo:"Venta en caja",ventaId:a.id,usuarioId:a.usuarioId,fecha:a.fecha,dia:a.dia}))]}function Ds(e,a){const o=a===0?[]:Je(e.pagos)?li([{medio:so(e.medio),importe:a}]):li(e.pagos),i=o.reduce((u,c)=>u+c.importe,0);if(i!==a)throw T(i<a?`Las partes del cobro suman ${Ke(i)}: faltan ${Ke(a-i)} para el total (${Ke(a)}).`:`Las partes del cobro suman ${Ke(i)}: pasan el total (${Ke(a)}) por ${Ke(i-a)}.`);const t=o.length?gs(o):Je(e.medio)?"efectivo":so(e.medio),r=o.filter(u=>u.medio==="efectivo").reduce((u,c)=>u+c.importe,0);let s=null;if(r>0&&!Je(e.recibido)){s=Ea(e.recibido,"lo que entregó el cliente",0);const u=r===a?"el total":"la parte en efectivo";if(s<r)throw T(`Lo que entregó el cliente (${Ke(s)}) no alcanza para ${u} (${Ke(r)}).`)}return{partes:o,medio:t,recibido:s}}const ys=e=>({nombre:de(e.clienteNombre,"El nombre del cliente",120)??"",ruc:de(e.clienteRuc,"El RUC o CI del cliente",30)??"",direccion:de(e.clienteDireccion,"La dirección del cliente",120)??""}),Us=async(e,a)=>{const o=e.get("usuario");if(!pe(o,"ventas.registrar")&&!pe(o,"reportes.detallados"))throw te();await a()};ge.get("/ventas/productos",$("ventas.registrar"),async e=>{const{tipo:a}=await pa(e),o=await A(e.env.DB,`${Is(a)} WHERE p.activo = 1 AND ${Os(a)} IS NOT NULL AND en_esta_caja ORDER BY s.orden, p.orden, p.nombre`);return e.json(o.map(i=>({id:i.id,codigo:i.codigo,nombre:i.nombre,sector:i.sector,sectorNombre:i.sector_nombre,precio:i.precio_venta,iva:i.iva,stock:i.stock,sinStock:!!i.sin_stock,porKilo:!!i.por_kilo})))});const Ql=`SELECT v.id, v.numero, v.caja_id, v.cliente_nombre, v.cliente_ruc, v.cliente_direccion, v.subtotal, v.descuento, v.motivo_descuento, v.total, v.medio, v.recibido,
    v.usuario_id, u.nombre AS usuario_nombre, k.punto, pv.nombre AS punto_nombre, v.fecha, v.dia, v.anulada_en, v.motivo_anulacion,
    (SELECT me.nombre FROM mesa_cuentas mc JOIN mesas me ON me.id = mc.mesa_id WHERE mc.venta_id = v.id) AS mesa
  FROM ventas v JOIN usuarios u ON u.id = v.usuario_id JOIN cajas k ON k.id = v.caja_id LEFT JOIN puntos_venta pv ON pv.id = k.punto`,Ms=(e,a)=>`${e}-${String(a).padStart(7,"0")}`;async function Yt(e,a="",...o){const i=await A(e,`${Ql} ${a} ORDER BY v.numero DESC LIMIT 2000`,...o),t=i.map(c=>c.id),[r,s,u]=await Promise.all([ve(e,t,c=>`SELECT i.venta_id, i.producto_id, i.nombre, i.cantidad, i.precio_unitario, i.subtotal, i.iva, p.codigo, i.peso_gramos, i.comensal
        FROM venta_items i LEFT JOIN productos p ON p.id = i.producto_id WHERE i.venta_id IN (${c}) ORDER BY i.orden`),ve(e,t,c=>`${Xs} WHERE venta_id IN (${c})`),ve(e,t,c=>`SELECT venta_id, medio, importe, banco, cheque_numero FROM venta_pagos WHERE venta_id IN (${c}) ORDER BY venta_id, orden`)]);return i.map(c=>{const p=s.find(E=>E.venta_id===c.id);return{id:c.id,numero:c.numero,cajaId:c.caja_id,clienteNombre:c.cliente_nombre,clienteRuc:c.cliente_ruc,clienteDireccion:c.cliente_direccion,subtotal:c.subtotal,descuento:c.descuento,motivoDescuento:c.motivo_descuento,total:c.total,medio:c.medio,pagos:u.filter(E=>E.venta_id===c.id).map(E=>({medio:E.medio,importe:E.importe,banco:E.banco,chequeNumero:E.cheque_numero})),recibido:c.recibido,vuelto:c.recibido!==null?c.recibido-(u.some(E=>E.venta_id===c.id)?u.filter(E=>E.venta_id===c.id&&E.medio==="efectivo").reduce((E,m)=>E+m.importe,0):c.total):null,usuarioId:c.usuario_id,usuarioNombre:c.usuario_nombre,punto:c.punto,puntoNombre:c.punto_nombre??c.punto,fecha:c.fecha,dia:c.dia,anulada:c.anulada_en!==null,anuladaEn:c.anulada_en,motivoAnulacion:c.motivo_anulacion,mesa:c.mesa,items:r.filter(E=>E.venta_id===c.id).map(E=>({productoId:E.producto_id,nombre:E.nombre,cantidad:E.cantidad,precioUnitario:E.precio_unitario,subtotal:E.subtotal,iva:E.iva,codigo:E.codigo??"",pesoGramos:E.peso_gramos,comensal:E.comensal})),factura:p?Bs(p):null}})}async function Ia(e,a){const[o]=await Yt(e,"WHERE v.id = ?",a);if(!o)throw Z("No se encontró esa venta.");return o}ge.get("/ventas",Us,async e=>{const a=e.req.query(),o=e.env.DB,i=[],t=[];if(!Je(a.caja))i.push("v.caja_id = ?"),t.push(W(a.caja,"la caja",{max:100}));else if(!pe(e.get("usuario"),"reportes.detallados")){const p=await da(o,(await pa(e)).id);if(!p)return e.json([]);i.push("v.caja_id = ?"),t.push(p.id)}const r=ce(a.desde,"La fecha desde"),s=ce(a.hasta,"La fecha hasta");r&&(i.push("v.dia >= ?"),t.push(r)),s&&(i.push("v.dia <= ?"),t.push(s)),pe(e.get("usuario"),"reportes.detallados")&&(Je(a.usuario)||(i.push("v.usuario_id = ?"),t.push(W(a.usuario,"el usuario",{max:100}))),Je(a.cajaDe)||(i.push("k.punto = ?"),t.push(W(a.cajaDe,"la caja",{max:100}))));const u=await Yt(o,i.length?`WHERE ${i.join(" AND ")}`:"",...t),c=e.get("usuario");if(pe(c,"ventas.anular_propia")&&!pe(c,"ventas.anular")){const p=await da(o,(await pa(e)).id),E=p?await qs(o,p.id,c.id):null;for(const m of u)m.anulableHasta=m.cajaId===p?.id?$n(m,E):null}return e.json(u)});async function qs(e,a,o){return(await H(e,"SELECT id FROM ventas WHERE caja_id = ? AND usuario_id = ? ORDER BY numero DESC LIMIT 1",a,o))?.id??null}const Zl=`Solo podés anular tu última venta durante ${hu} minutos. Pedile al administrador que la anule.`,ep=async(e,a)=>{const o=e.get("usuario");if(!pe(o,"ventas.anular")&&!pe(o,"ventas.anular_propia"))throw te("Una venta mal hecha la anula el administrador: pedíselo.");await a()};ge.get("/ventas/:id",Us,async e=>e.json(await Ia(e.env.DB,e.req.param("id"))));ge.post("/ventas",$("ventas.registrar"),async e=>{const a=e.env.DB,o=e.get("usuario"),i=await B(e),t=await pa(e),r=await kt(a,t);if(Ls(r),!Array.isArray(i.items)||i.items.length===0)throw T("Agregá al menos un producto a la venta.");if(i.items.length>zl)throw T("Son demasiados productos en una sola venta.");const s=i.items.map(S=>S&&typeof S=="object"?S:{}),u=s.map(S=>W(S.productoId,"el producto",{max:100})),c=await Gt(a,t.tipo,u),p=new Map,E=[];s.forEach((S,X)=>{const x=c.get(u[X]);if(!x)throw T("Ese producto no existe. Recargá la página y probá de nuevo.");if(As(x,t.tipo),x.por_kilo){const M=ws(S.pesoGramos);E.push({p:x,cantidad:1,precioUnitario:x.precio_venta,subtotal:Wn(M,x.precio_venta),pesoGramos:M,comensal:""});return}if(!Je(S.pesoGramos))throw T(`${x.nombre} se vende por unidad, no por peso.`);const G=S.cantidad;if(typeof G!="number"||!Number.isInteger(G)||G<1||G>1e5)throw T(`La cantidad de ${x.nombre} tiene que ser un número entero mayor que cero.`);p.set(x.id,(p.get(x.id)??0)+G)});const m=[...p.entries()].map(([S,X])=>{const x=c.get(S);return{p:x,cantidad:X,precioUnitario:x.precio_venta,subtotal:X*x.precio_venta,pesoGramos:null,comensal:""}}).concat(E),b=m.reduce((S,X)=>S+X.subtotal,0),h=Je(i.descuento)?0:Ea(i.descuento,"el descuento",0);if(h>b)throw T("El descuento no puede ser mayor que el total.");const L=b-h,C=de(i.motivoDescuento,"El motivo del descuento",200)??"";if(L===0&&!C)throw T("Una venta de Gs. 0 necesita un motivo (por ejemplo, «cortesía de la casa»).");if(h>0&&!C)throw T("Escribí el motivo del descuento.");const{partes:j,medio:U,recibido:D}=Ds(i,L),N=k(),{fecha:w,dia:Y}=K(),V=await Cs(a,{id:N,cajaId:r.id,usuarioId:o.id,fecha:w,dia:Y,lineas:m,descuento:h,motivoDescuento:C,partes:j,medio:U,recibido:D,cliente:ys(i)});try{await a.batch(V)}catch(S){throw Ya(S)?oa():S}return e.json(await Ia(a,N))});ge.post("/ventas/:id/anular",ep,async e=>{const a=e.env.DB,o=e.get("usuario"),i=await B(e),t=W(i.motivo,"el motivo",{max:300}),r=await Ia(a,e.req.param("id"));if(r.anulada)throw F("venta_anulada","Esa venta ya está anulada.");const s=await H(a,"SELECT c.cerrada_en, c.punto, pv.nombre AS punto_nombre FROM cajas c LEFT JOIN puntos_venta pv ON pv.id = c.punto WHERE c.id = ?",r.cajaId);if(s&&Es(o,{id:s.punto,nombre:s.punto_nombre??s.punto}),s?.cerrada_en)throw F("caja_cerrada","Esa venta es de una caja que ya se cerró: no se puede anular.");if(!pe(o,"ventas.anular")&&!$n(r,await qs(a,r.cajaId,o.id)))throw te(Zl);const u=await A(a,"SELECT sector, producto_id, deposito_id, lote, cantidad FROM movimientos WHERE venta_id = ? AND tipo = 'venta'",r.id),{fecha:c,dia:p}=K();return await a.batch([...u.filter(E=>E.cantidad<0).map(E=>R(a,`INSERT INTO movimientos (id, sector, producto_id, deposito_id, lote, tipo, cantidad, motivo, venta_id, usuario_id, fecha, dia)
       SELECT ?, ?, ?, ?, ?, 'venta', ?, ?, ?, ?, ?, ?
        WHERE EXISTS (SELECT 1 FROM ventas WHERE id = ? AND anulada_en IS NULL)`,k(),E.sector,E.producto_id,E.deposito_id,E.lote,-E.cantidad,`Anulación de la venta N° ${r.numero}`,r.id,o.id,c,p,r.id)),R(a,"UPDATE ventas SET anulada_por = ?, anulada_en = ?, motivo_anulacion = ? WHERE id = ? AND anulada_en IS NULL",o.id,c,t,r.id),R(a,"UPDATE facturas SET anulada_en = ? WHERE venta_id = ? AND anulada_en IS NULL",c,r.id),ee(a,{tabla:"ventas",registroId:r.id,accion:"anular",usuarioId:o.id,antes:r,despues:{anulada:!0,motivo:t}})]),e.json(await Ia(a,r.id))});const di={version:4,anchoHoja:216,altoHoja:330,margenIzquierdo:0,margenSuperior:0,tamanoLetra:9,duplicado:{x:0,y:165},contado:{x:163,y:41.6},fecha:{x:42.7,y:41.8},ruc:{x:168.7,y:51.1},cliente:{x:30.9,y:50.9},direccion:{x:31.9,y:58.4},detalle:{x:0,y:76.3},altoRenglon:4.8,maxRenglones:10,columnaCodigo:11.1,columnaCantidad:35.4,columnaDescripcion:38.5,columnaPrecio:145.7,columnaExentas:165.6,columna5:185.5,columna10:204.9,subtotales:{x:0,y:125.1},total:{x:204.9,y:132.3},totalLetras:{x:65.3,y:132.3},iva5:{x:76.1,y:140.1},iva10:{x:119.8,y:140.1},totalIva:{x:176.4,y:140.1}},ap={frente:{...di,talonario:"frente",timbrado:"",prefijo:"001-001",numeroInicial:1,numeroFinal:0,venceTimbrado:""},comedor:{...di,talonario:"comedor",timbrado:"18980642",prefijo:"001-002",numeroInicial:1775,numeroFinal:2e3,venceTimbrado:"2027-07-31"},chipasticks:{...di,contado:{x:167.5,y:41.6},ruc:{x:173,y:51.1},talonario:"chipasticks",timbrado:"18116748",prefijo:"001-001",numeroInicial:828,numeroFinal:900,venceTimbrado:""}},op={frente:"frente",comedor:"comedor",chipitas:"chipasticks",envios:"frente"},ip={anchoHoja:216,altoHoja:330},js=e=>e==="comedor"?"factura":`factura:${e}`,At="factura:usos";function Fs(e){if(e==null||e==="")return"comedor";if(!xn.includes(e))throw T("Ese talonario no existe.");return e}async function za(e,a="comedor"){return{...await tp(e,a),...ip}}async function tp(e,a){const o=ap[a],i=await H(e,"SELECT valor FROM configuracion WHERE clave = ?",js(a));if(!i)return{...o};try{const t=JSON.parse(i.valor);if((t.version??1)>=o.version)return{...o,...t,talonario:a};if(!t.timbrado)return{...o};const r={timbrado:t.timbrado,prefijo:t.prefijo,numeroInicial:t.numeroInicial,numeroFinal:t.numeroFinal,venceTimbrado:t.venceTimbrado};return{...o,...Object.fromEntries(Object.entries(r).filter(([,s])=>s!==void 0)),talonario:a}}catch{return{...o}}}async function Mi(e){const a=await H(e,"SELECT valor FROM configuracion WHERE clave = ?",At),o={...op};if(!a)return o;try{const i=JSON.parse(a.valor);for(const t of Xn)xn.includes(i[t])&&(o[t]=i[t])}catch{}return o}async function rp(e,a){const o=await H(e,"SELECT MAX(numero) AS n FROM facturas WHERE talonario = ? AND prefijo = ?",a.talonario,a.prefijo);return Math.max(o?.n??0,a.numeroInicial-1)+1}function ni(e,a,o=400){if(typeof e!="number"||!Number.isFinite(e)||e<-50||e>o)throw T(`${a} tiene que ser un número de milímetros entre -50 y ${o}.`);return Math.round(e*10)/10}function np(e,a){const o={...a};if(e.timbrado!==void 0&&(o.timbrado=de(e.timbrado,"El timbrado",20)??""),e.prefijo!==void 0){const i=W(e.prefijo,"el establecimiento y punto de expedición",{max:7});if(!/^\d{3}-\d{3}$/.test(i))throw T("El establecimiento y punto de expedición va como 001-001.");o.prefijo=i}if(e.numeroInicial!==void 0){if(typeof e.numeroInicial!="number"||!Number.isInteger(e.numeroInicial)||e.numeroInicial<1||e.numeroInicial>9999999)throw T("El número inicial tiene que estar entre 1 y 9.999.999.");o.numeroInicial=e.numeroInicial}if(e.numeroFinal!==void 0){if(typeof e.numeroFinal!="number"||!Number.isInteger(e.numeroFinal)||e.numeroFinal<0||e.numeroFinal>9999999)throw T("El último número del talonario tiene que estar entre 0 (sin límite) y 9.999.999.");o.numeroFinal=e.numeroFinal}if(e.venceTimbrado!==void 0){const i=de(e.venceTimbrado,"El vencimiento del timbrado",10)??"";if(i&&!/^\d{4}-\d{2}-\d{2}$/.test(i))throw T("El vencimiento del timbrado va como fecha (AAAA-MM-DD).");o.venceTimbrado=i}for(const i of["margenIzquierdo","margenSuperior","altoRenglon","columnaCodigo","columnaCantidad","columnaDescripcion","columnaPrecio","columnaExentas","columna5","columna10"])e[i]!==void 0&&(o[i]=ni(e[i],i));if(e.tamanoLetra!==void 0&&(o.tamanoLetra=ni(e.tamanoLetra,"El tamaño de letra",30)),e.maxRenglones!==void 0){if(typeof e.maxRenglones!="number"||!Number.isInteger(e.maxRenglones)||e.maxRenglones<1||e.maxRenglones>60)throw T("Los renglones tienen que estar entre 1 y 60.");o.maxRenglones=e.maxRenglones}for(const i of["duplicado","fecha","contado","cliente","ruc","direccion","detalle","subtotales","total","totalLetras","iva5","iva10","totalIva"]){if(e[i]===void 0)continue;const t=e[i]&&typeof e[i]=="object"?e[i]:{};o[i]={x:ni(t.x,`${i} x`),y:ni(t.y,`${i} y`)}}return o.version=di.version,o}const Kt=e=>Fs(e.req.query("talonario"));ge.get("/factura/config",$("facturas.generar"),async e=>e.json(await za(e.env.DB,Kt(e))));ge.get("/factura/proxima",$("facturas.configurar"),async e=>{const a=await za(e.env.DB,Kt(e)),o=await rp(e.env.DB,a);return e.json({numero:o,numeroCompleto:Ms(a.prefijo,o)})});ge.put("/factura/config",$("facturas.configurar","El formato de la factura lo configura el administrador."),async e=>{const a=e.env.DB,o=Kt(e),i=await za(a,o),t=np(await B(e),i);t.talonario=o;const r=js(o);return await a.batch([R(a,"INSERT INTO configuracion (clave, valor) VALUES (?, ?) ON CONFLICT(clave) DO UPDATE SET valor = excluded.valor",r,JSON.stringify(t)),ee(a,{tabla:"configuracion",registroId:r,accion:"editar",usuarioId:e.get("usuario").id,antes:i,despues:t})]),e.json(t)});ge.get("/factura/usos",$("facturas.generar"),async e=>e.json(await Mi(e.env.DB)));ge.put("/factura/usos",$("facturas.configurar","Qué talonario usa cada caja lo elige el administrador."),async e=>{const a=e.env.DB,o=await B(e),i=await Mi(a),t={...i};for(const r of Xn)o[r]!==void 0&&(t[r]=Fs(o[r]));return await a.batch([R(a,"INSERT INTO configuracion (clave, valor) VALUES (?, ?) ON CONFLICT(clave) DO UPDATE SET valor = excluded.valor",At,JSON.stringify(t)),ee(a,{tabla:"configuracion",registroId:At,accion:"editar",usuarioId:e.get("usuario").id,antes:i,despues:t})]),e.json(t)});async function Hs(e,a,o,i){const{fecha:t}=K(),r="ventaId"in o?o.ventaId:null,s="envioId"in o?o.envioId:null;for(let u=0;;u++)try{await e.batch([R(e,`INSERT INTO facturas (id, talonario, venta_id, envio_id, prefijo, numero, timbrado, usuario_id, fecha)
         VALUES (?, ?, ?, ?, ?, MAX(COALESCE((SELECT MAX(numero) FROM facturas WHERE talonario = ? AND prefijo = ?), 0), ? - 1) + 1, ?, ?, ?)`,k(),a.talonario,r,s,a.prefijo,a.talonario,a.prefijo,a.numeroInicial,a.timbrado,i,t)]);return}catch(c){if(u<2&&c instanceof Error&&/UNIQUE/i.test(c.message)&&!/venta_id|envio_id/.test(c.message))continue;if(c instanceof Error&&/UNIQUE/i.test(c.message)&&/venta_id|envio_id/.test(c.message))return;throw c}}async function Ps(e,a){if(a.factura)return za(e,a.factura.talonario);const o=await H(e,"SELECT punto FROM cajas WHERE id = ?",a.cajaId);return za(e,(await Mi(e))[Bn(o?.punto??"frente")])}ge.get("/ventas/:id/factura",$("facturas.generar"),async e=>{const a=await Ia(e.env.DB,e.req.param("id"));if(a.anulada)throw F("venta_anulada","Esa venta está anulada: no se le puede imprimir factura.");return e.json({venta:a,config:await Ps(e.env.DB,a)})});ge.post("/ventas/:id/factura",$("facturas.generar"),async e=>{const a=e.env.DB,o=e.get("usuario"),i=await Ia(a,e.req.param("id"));if(i.anulada)throw F("venta_anulada","Esa venta está anulada: no se le puede imprimir factura.");const t=await Ps(a,i);return i.factura?await a.batch([R(a,"UPDATE facturas SET impresiones = impresiones + 1 WHERE id = ?",i.factura.id)]):await Hs(a,t,{ventaId:i.id},o.id),e.json({venta:await Ia(a,i.id),config:t})});const $s=async(e,a)=>{const o=e.get("usuario");if(!pe(o,"stock.mover")&&!pe(o,"facturas.generar"))throw te("No tenés permiso para facturar envíos.");await a()};async function Ws(e,a,o){if(o.factura)return za(e,o.factura.talonario);const i=await Mi(e),t=await A(e,"SELECT DISTINCT sector FROM movimientos WHERE envio_id = ? AND tipo = 'envio'",a);return za(e,t.length&&t.every(r=>r.sector==="chipitas")?i.chipitas:i.envios)}ge.get("/envios/:id/factura",$s,async e=>{const a=await wt(e.env.DB,e.req.param("id"));return e.json({venta:a,config:await Ws(e.env.DB,e.req.param("id"),a)})});ge.post("/envios/:id/factura",$s,async e=>{const a=e.env.DB,o=e.get("usuario"),i=e.req.param("id");let t=await wt(a,i);const r=await Ws(a,i,t);return t.factura?await a.batch([R(a,"UPDATE facturas SET impresiones = impresiones + 1 WHERE id = ?",t.factura.id)]):await Hs(a,r,{envioId:i},o.id),t=await wt(a,i),e.json({venta:t,config:r})});const Xs="SELECT id, talonario, venta_id, envio_id, prefijo, numero, timbrado, fecha, impresiones, anulada_en FROM facturas",Bs=e=>({id:e.id,talonario:e.talonario,prefijo:e.prefijo,numero:e.numero,numeroCompleto:Ms(e.prefijo,e.numero),timbrado:e.timbrado,fecha:e.fecha,impresiones:e.impresiones,anulada:e.anulada_en!==null});async function wt(e,a){const o=await A(e,`SELECT m.producto_id, p.nombre, p.codigo, p.precio_venta, p.iva, -SUM(m.cantidad) AS cantidad, su.nombre AS sucursal, us.nombre AS usuario, MIN(m.fecha) AS fecha, MIN(m.dia) AS dia
       FROM movimientos m JOIN productos p ON p.id = m.producto_id JOIN sucursales su ON su.id = m.sucursal_id JOIN usuarios us ON us.id = m.usuario_id
      WHERE m.envio_id = ? AND m.tipo = 'envio'
      GROUP BY m.producto_id ORDER BY MIN(m.rowid)`,a);if(!o.length)throw Z("No se encontró ese envío.");const i=o.map(s=>{const u=s.precio_venta??0;return{productoId:s.producto_id,nombre:s.nombre,codigo:s.codigo??"",cantidad:s.cantidad,precioUnitario:u,subtotal:Math.round(u*s.cantidad),iva:s.iva}}),t=i.reduce((s,u)=>s+u.subtotal,0),r=await H(e,`${Xs} WHERE envio_id = ?`,a);return{id:a,numero:0,cajaId:"",clienteNombre:o[0].sucursal,clienteRuc:"",clienteDireccion:"",subtotal:t,descuento:0,total:t,medio:"efectivo",pagos:[],recibido:null,vuelto:null,usuarioId:"",usuarioNombre:o[0].usuario,punto:"",puntoNombre:"",fecha:o[0].fecha,dia:o[0].dia,anulada:!1,anuladaEn:null,motivoAnulacion:null,items:i,factura:r?Bs(r):null}}const ka="prov-sin-nombre",pi="VAR",mt=9,Et=e=>e.slice(2).replaceAll("-","");async function xs(e,a,o){const i=await H(e,"SELECT id, nombre, codigo FROM proveedores WHERE id = ?",a);if(!i)throw T("Ese proveedor no existe. Recargá la página y probá de nuevo.");if(i.id===ka||i.codigo===pi){const u=`${pi}-${Et(o)}`;return{codigo:u,sentencias:[R(e,"INSERT OR IGNORE INTO lotes_proveedor (codigo, proveedor_id, dia, numero) VALUES (?, ?, ?, 0)",u,i.id,o)]}}if(!i.codigo)throw T(`${i.nombre} no tiene código de lote (3 letras). Pedile al administrador o al supervisor que se lo ponga en Proveedores.`);const r=(await A(e,"SELECT numero FROM lotes_proveedor WHERE proveedor_id = ? AND dia = ?",i.id,o)).reduce((u,c)=>Math.max(u,c.numero),0)+1;if(r>mt)throw F("lotes_proveedor_completos",`${i.nombre} ya tiene ${mt} lotes hoy (${i.codigo}-${Et(o)}-1 a -${mt}), que es el máximo por día.`);const s=`${i.codigo}-${Et(o)}-${r}`;return{codigo:s,sentencias:[R(e,"INSERT INTO lotes_proveedor (codigo, proveedor_id, dia, numero) VALUES (?, ?, ?, ?)",s,i.id,o,r)]}}const Vs=e=>e instanceof Error&&e.message.includes("UNIQUE")&&e.message.includes("lotes_proveedor"),zs=()=>F("lote_proveedor_repetido","Otra carga del mismo proveedor se guardó recién con el mismo número de lote. Probá de nuevo."),ze=new Ae,sp=100,ks=1e9,dp=1e6,ln=500,Jt="Los pagos a proveedores los marcan el supervisor o el administrador.",Ue=e=>e==null||e==="",cp=(e,a)=>e.localeCompare(a,"es",{sensitivity:"base"})===0,Ct=e=>bu(e);function up(e,a){if(!a.some(o=>e[o]!==void 0))throw T("No hay nada para cambiar.")}function lp(e,a,o=0){if(Ue(e))throw T(`Falta ${a}.`);if(typeof e!="number"||!Number.isInteger(e))throw T(`${a[0].toUpperCase()}${a.slice(1)} tiene que ser un número entero de guaraníes.`);if(e<o)throw T(o>0?`${a[0].toUpperCase()}${a.slice(1)} tiene que ser mayor que cero.`:`${a[0].toUpperCase()}${a.slice(1)} no puede ser negativo.`);if(e>ks*1e3)throw T(`${a[0].toUpperCase()}${a.slice(1)} es demasiado grande.`);return e}function pp(e){if(Ue(e))throw T("Elegí el medio de pago.");if(!lo.includes(e))throw T("El medio de pago no es válido.");return e}function Gs(e,a,o){const i=ce(e,a)??o;if(i>o)throw T(`${a} no puede ser posterior a hoy.`);return i}const Qt=(e,a)=>({id:e.id,nombre:e.nombre,codigo:e.codigo??"",ruc:e.ruc,telefono:e.telefono,notas:e.notas,activo:!!e.activo,saldo:a?e.saldo??0:null}),Zt="(c.total - COALESCE((SELECT SUM(g.importe) FROM pagos_proveedor g WHERE g.compra_id = c.id AND g.anulado_en IS NULL), 0))",Ys=`SELECT p.id, p.nombre, p.codigo, p.ruc, p.telefono, p.notas, p.activo,
    COALESCE((SELECT SUM(${Zt}) FROM compras c WHERE c.proveedor_id = p.id AND c.anulada_en IS NULL), 0) AS saldo
  FROM proveedores p`;async function Ks(e,a){const o=await H(e,`${Ys} WHERE p.id = ?`,a);if(!o)throw Z("No se encontró ese proveedor.");return o}async function Js(e,a,o){const i=(await A(e,"SELECT id, nombre, activo FROM proveedores")).find(t=>t.id!==o&&cp(t.nombre,a));if(i)throw F("nombre_repetido",i.activo?`Ya hay un proveedor «${i.nombre}».`:`Ya hay un proveedor «${i.nombre}», desactivado. Activalo en vez de crear otro.`)}const mp=e=>pe(e,"compras.registrar")||pe(e,"proveedores.gestionar");ze.get("/proveedores",async e=>{const a=e.get("usuario");if(!mp(a))throw te();const i=pe(a,"proveedores.gestionar")&&["1","true"].includes(e.req.query("todos")??""),t=await A(Qe(e),`${Ys} WHERE p.id <> ? ${i?"":"AND p.activo = 1"}`,ka);return t.sort((r,s)=>r.nombre.localeCompare(s.nombre,"es")),e.json(t.map(r=>Qt(r,pe(a,"compras.pagar"))))});function pn(e){if(Ue(e))throw T("Falta el código de 3 letras del proveedor (va en sus lotes: LAC-261218-1).");const a=W(e,"el código del proveedor",{max:3}).toUpperCase();if(!/^[A-Z]{3}$/.test(a))throw T("El código del proveedor son 3 letras, de la A a la Z (sin Ñ ni acentos). Por ejemplo, LAC.");if(a===pi)throw T("VAR es el código de las compras sin proveedor. Elegí otro.");return a}async function Ep(e,a){const i=(a.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toUpperCase().replace(/[^A-Z]/g,"")+"XXX").slice(0,3),t=new Set((await A(e,"SELECT codigo FROM proveedores WHERE codigo IS NOT NULL")).map(r=>r.codigo));t.add(pi);for(const r of[i,..."ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").map(s=>i.slice(0,2)+s)])if(!t.has(r))return r;throw T("No se encontró un código libre para ese proveedor: escribí uno de 3 letras.")}async function Qs(e,a,o){const i=await H(e,"SELECT id, nombre FROM proveedores WHERE codigo = ? AND id <> ?",a,o??"");if(i)throw F("codigo_repetido",`El código ${a} ya es de «${i.nombre}». Elegí otro.`)}function Zs(e,a){return{nombre:e.nombre!==void 0||!a?W(e.nombre,"el nombre del proveedor",{max:100}):a.nombre,codigo:a?e.codigo!==void 0||!a.codigo?pn(e.codigo):a.codigo:Ue(e.codigo)?"":pn(e.codigo),ruc:e.ruc!==void 0?de(e.ruc,"El RUC",30)??"":a?.ruc??"",telefono:e.telefono!==void 0?de(e.telefono,"El teléfono",40)??"":a?.telefono??"",notas:e.notas!==void 0?de(e.notas,"Las notas",300)??"":a?.notas??""}}ze.post("/proveedores",$("proveedores.gestionar","Los proveedores los cargan el supervisor o el administrador."),async e=>{const a=await B(e),o=Qe(e),i=Zs(a);await Js(o,i.nombre,null),i.codigo||(i.codigo=await Ep(o,i.nombre)),await Qs(o,i.codigo,null);const t={id:k(),...i,activo:!0,saldo:0};return await o.batch([R(o,"INSERT INTO proveedores (id, nombre, codigo, ruc, telefono, notas, activo, creado_en) VALUES (?, ?, ?, ?, ?, ?, 1, ?)",t.id,i.nombre,i.codigo,i.ruc,i.telefono,i.notas,K().fecha),ee(o,{tabla:"proveedores",registroId:t.id,accion:"crear",usuarioId:e.get("usuario").id,despues:t})]),e.json(t)});ze.patch("/proveedores/:id",$("proveedores.gestionar","Los proveedores los editan el supervisor o el administrador."),async e=>{const a=await B(e),o=Qe(e);if(up(a,["nombre","codigo","ruc","telefono","notas","activo"]),e.req.param("id")===ka)throw T("«Sin nombre» es fijo: no se puede editar.");const i=Qt(await Ks(o,e.req.param("id")),!0),t={...i,...Zs(a,i)};return a.activo!==void 0&&(t.activo=Me(a.activo,"activo")),t.nombre!==i.nombre&&await Js(o,t.nombre,i.id),t.codigo!==i.codigo&&await Qs(o,t.codigo,i.id),await o.batch([R(o,"UPDATE proveedores SET nombre = ?, codigo = ?, ruc = ?, telefono = ?, notas = ?, activo = ? WHERE id = ?",t.nombre,t.codigo,t.ruc,t.telefono,t.notas,t.activo,i.id),ee(o,{tabla:"proveedores",registroId:i.id,accion:i.activo&&!t.activo?"desactivar":!i.activo&&t.activo?"activar":"editar",usuarioId:e.get("usuario").id,antes:i,despues:t})]),e.json(t)});ze.get("/proveedores/:id/cuenta",$("compras.pagar",Jt),async e=>{const a=Qe(e),o=Qt(await Ks(a,e.req.param("id")),!0),[i,t]=await Promise.all([A(a,`SELECT c.id, c.dia_compra, c.fecha, c.comprobante, c.total, (SELECT COUNT(*) FROM compra_items i WHERE i.compra_id = c.id) AS renglones
         FROM compras c WHERE c.proveedor_id = ? AND c.anulada_en IS NULL`,o.id),A(a,`SELECT g.id, g.compra_id, g.dia_pago, g.fecha, c.comprobante, g.importe, g.medio, g.banco, g.cheque_numero
         FROM pagos_proveedor g JOIN compras c ON c.id = g.compra_id
        WHERE g.proveedor_id = ? AND g.anulado_en IS NULL AND c.anulada_en IS NULL`,o.id)]),r=[...i.map(E=>({tipo:"compra",id:E.id,compraId:E.id,dia:E.dia_compra,fecha:E.fecha,comprobante:E.comprobante,detalle:`Compra${E.comprobante?` ${E.comprobante}`:""} (${E.renglones} ${E.renglones===1?"renglón":"renglones"})`,importe:E.total})),...t.map(E=>({tipo:"pago",id:E.id,compraId:E.compra_id,dia:E.dia_pago,fecha:E.fecha,comprobante:E.comprobante,detalle:`Pago en ${Vn({medio:E.medio,banco:E.banco,chequeNumero:E.cheque_numero}).replace(kr[E.medio],kr[E.medio].toLowerCase())}${E.comprobante?` de la compra ${E.comprobante}`:""}`,importe:E.importe}))].sort((E,m)=>E.dia.localeCompare(m.dia)||(E.tipo===m.tipo?0:E.tipo==="compra"?-1:1)||E.fecha.localeCompare(m.fecha));let s=0;const u=r.map(E=>(s+=E.tipo==="compra"?E.importe:-E.importe,{...E,saldo:s})),c=i.reduce((E,m)=>E+m.total,0),p=t.reduce((E,m)=>E+m.importe,0);return e.json({proveedor:o,totalComprado:c,totalPagado:p,saldo:c-p,movimientos:u})});async function ed(e,a){const o=new Map;if(!a.length)return o;const i=await A(e,`SELECT p.id AS producto_id, d.id, d.nombre
       FROM productos p
       LEFT JOIN (SELECT id FROM categorias WHERE sistema = 1 ORDER BY orden LIMIT 1) o ON 1 = 1
       JOIN deposito_categorias dc ON dc.categoria_id = COALESCE(p.categoria_id, o.id)
       JOIN depositos d ON d.id = dc.deposito_id AND d.tipo = 'venta' AND d.activo = 1
      WHERE p.id IN (SELECT value FROM json_each(?))
      ORDER BY d.orden, d.nombre`,JSON.stringify([...new Set(a)]));for(const t of i)o.set(t.producto_id,[...o.get(t.producto_id)??[],{id:t.id,nombre:t.nombre}]);return o}const _p=e=>e.find(a=>a.id===Se.venta)?.id??e[0]?.id??Se.venta,Dt=e=>e.tipo==="materia_prima";async function ad(e,a,o){const i=`SELECT p.id, p.nombre, p.unidad, p.codigo, p.sector, s.con_lotes, p.activo, p.tipo, p.categoria_id,
        k.nombre AS categoria_nombre,
        ${a.sector?`CASE WHEN k.activo = 1 AND EXISTS (
               SELECT 1 FROM categorias_sectores x WHERE x.categoria_id = p.categoria_id AND x.sector = ?) THEN 1 ELSE 0 END`:"1"} AS habilitado
      FROM productos p
      JOIN sectores s ON s.id = p.sector
      LEFT JOIN categorias k ON k.id = p.categoria_id`,t=a.sector?[a.sector]:[];return o?o.length?A(e,`${i} WHERE p.id IN (SELECT value FROM json_each(?))`,...t,JSON.stringify([...new Set(o)])):[]:(await A(e,`${i} WHERE p.activo = 1 AND p.tipo <> 'elaborado' ORDER BY s.orden, k.orden, p.orden, p.nombre`,...t)).filter(s=>s.habilitado)}ze.get("/compras/productos",$("compras.registrar"),async e=>{const a=Qe(e),o=await ad(a,e.get("usuario")),i=await ed(a,o.filter(t=>t.tipo==="reventa").map(t=>t.id));return e.json(o.map(t=>({id:t.id,nombre:t.nombre,unidad:t.unidad,codigo:t.codigo,conLotes:Dt(t),loteMP:Dt(t),tipo:t.tipo,categoriaId:t.categoria_id,categoriaNombre:t.categoria_nombre,...t.tipo==="reventa"?{depositosVenta:i.get(t.id)??[]}:{}})))});async function Tp(e,a){const o=a.filter(r=>r.reventa&&r.producto_id);if(!o.length)return;const i=await ve(e,[...new Set(o.map(r=>r.compra_id))],r=>`SELECT m.compra_id, m.producto_id, m.cantidad, d.nombre FROM movimientos m JOIN depositos d ON d.id = m.deposito_id
             WHERE m.compra_id IN (${r}) AND m.tipo = 'compra' AND m.cantidad > 0 ORDER BY m.rowid`),t=new Map;for(const r of i){const s=`${r.compra_id}|${r.producto_id}`;t.set(s,[...t.get(s)??[],{cantidad:r.cantidad,nombre:r.nombre}])}for(const r of o){const s=t.get(`${r.compra_id}|${r.producto_id}`)??[],u=Math.max(s.findIndex(c=>c.cantidad===r.cantidad),0);s.length&&(r.deposito_venta=s[u].nombre,s.splice(u,1))}}const Np=`SELECT c.id, c.proveedor_id, p.nombre AS proveedor_nombre, c.sector, c.comprobante, c.dia_compra, c.vencimiento,
    c.total, COALESCE((SELECT SUM(g.importe) FROM pagos_proveedor g WHERE g.compra_id = c.id AND g.anulado_en IS NULL), 0) AS pagado,
    c.nota, c.usuario_id, u.nombre AS usuario_nombre, c.fecha, c.anulada_en, a.nombre AS anulada_por_nombre, c.motivo_anulacion
  FROM compras c
  JOIN proveedores p ON p.id = c.proveedor_id
  JOIN usuarios u ON u.id = c.usuario_id
  LEFT JOIN usuarios a ON a.id = c.anulada_por`,hp=`SELECT g.id, g.compra_id, g.proveedor_id, p.nombre AS proveedor_nombre, c.comprobante, g.dia_pago, g.importe, g.medio,
    g.banco, g.cheque_numero, g.registro, g.nota, g.usuario_id, u.nombre AS usuario_nombre, g.fecha, g.anulado_en, g.motivo_anulacion
  FROM pagos_proveedor g
  JOIN compras c ON c.id = g.compra_id
  JOIN proveedores p ON p.id = g.proveedor_id
  JOIN usuarios u ON u.id = g.usuario_id`,fp=e=>({id:e.id,compraId:e.compra_id,proveedorId:e.proveedor_id,proveedorNombre:e.proveedor_nombre,comprobante:e.comprobante,diaPago:e.dia_pago,importe:e.importe,medio:e.medio,banco:e.banco,chequeNumero:e.cheque_numero,registro:e.registro??e.id,nota:e.nota,usuarioId:e.usuario_id,usuarioNombre:e.usuario_nombre,fecha:e.fecha,anulado:e.anulado_en!==null,motivoAnulacion:e.motivo_anulacion});function od(e){return e.anulada_en?"anulada":e.pagado>=e.total?"pagada":e.pagado>0?"parcial":"pendiente"}function vp(e,a,o){const i=od(e),t=i==="anulada"?0:e.total-e.pagado;return{id:e.id,proveedorId:e.proveedor_id,proveedorNombre:e.proveedor_nombre,sector:e.sector,comprobante:e.comprobante,diaCompra:e.dia_compra,vencimiento:e.vencimiento,total:e.total,pagado:e.pagado,saldo:t,estado:i,vencida:t>0&&e.vencimiento!==null&&e.vencimiento<o,nota:e.nota,usuarioId:e.usuario_id,usuarioNombre:e.usuario_nombre,fecha:e.fecha,anuladaEn:e.anulada_en,anuladaPorNombre:e.anulada_por_nombre,motivoAnulacion:e.motivo_anulacion,items:a.filter(r=>r.compra_id===e.id).map(r=>({id:r.id,productoId:r.producto_id,productoNombre:r.producto_nombre,sector:r.sector,detalle:r.detalle,cantidad:r.cantidad,precioUnitario:r.precio_unitario,subtotal:r.subtotal,lote:r.lote,vencimiento:r.vencimiento,depositoVenta:r.deposito_venta??null}))}}async function qo(e,a={}){const o=[],i=[],t=(p,E,...m)=>{p&&(o.push(E),i.push(...m))};if(a.ids){if(!a.ids.length)return[];t(!0,"c.id IN (SELECT value FROM json_each(?))",JSON.stringify(a.ids))}t(!!a.sector,"c.sector = ?",a.sector??null),t(!!a.desde,"c.dia_compra >= ?",a.desde??null),t(!!a.hasta,"c.dia_compra <= ?",a.hasta??null),t(!!a.proveedor,"c.proveedor_id = ?",a.proveedor??null);const r=o.length?`WHERE ${o.join(" AND ")}`:"";let s=await A(e,`${Np} ${r} ORDER BY c.dia_compra DESC, c.fecha DESC LIMIT ?`,...i,ln*4);a.estados?.length&&(s=s.filter(p=>a.estados.includes(od(p)))),s=s.slice(0,ln);const u=await ve(e,s.map(p=>p.id),p=>`SELECT i.id, i.compra_id, i.producto_id, p.nombre AS producto_nombre, p.sector, i.detalle, i.cantidad, i.precio_unitario,
                   i.subtotal, i.lote, i.vencimiento, p.tipo = 'reventa' AS reventa, NULL AS deposito_venta
              FROM compra_items i LEFT JOIN productos p ON p.id = i.producto_id
             WHERE i.compra_id IN (${p}) ORDER BY i.compra_id, i.orden`);await Tp(e,u);const c=K().dia;return s.map(p=>vp(p,u,c))}async function er(e,a,...o){return(await A(e,`${hp} ${a} ORDER BY g.dia_pago DESC, g.fecha DESC`,...o)).map(fp)}async function Bo(e,a,o){const[i]=await qo(e,{ids:[o]});if(!i||a.sector&&i.sector!==a.sector)throw Z("No se encontró esa compra.");return pe(a,"compras.pagar")&&(i.pagos=await er(e,"WHERE g.compra_id = ?",o)),i}const bp=["pendiente","parcial","pagada","anulada"];ze.get("/compras",$("compras.registrar"),async e=>{const a=e.get("usuario"),o=e.req.query(),i=ce(o.desde,"La fecha desde"),t=ce(o.hasta,"La fecha hasta");if(i&&t&&i>t)throw T("La fecha desde no puede ser posterior a la fecha hasta.");const r=(o.estado??"").split(",").map(c=>c.trim()).filter(Boolean);if(!r.every(c=>bp.includes(c)))throw T("El estado no es válido.");let s=null;if(a.sector){if(!Ue(o.sector)&&o.sector!==a.sector)throw te("Solo podés ver las compras de tu sector.");s=a.sector}else if(!Ue(o.sector)){if(!po(o.sector))throw T("Sector desconocido.");s=o.sector}const u=Ue(o.proveedor)?null:W(o.proveedor,"el proveedor",{max:100});return e.json(await qo(Qe(e),{sector:s,desde:i,hasta:t,proveedor:u,estados:r}))});ze.get("/compras/:id",$("compras.registrar"),async e=>e.json(await Bo(Qe(e),e.get("usuario"),e.req.param("id"))));function mn(e,a,o){if(Ue(e)||e===0)throw T(`Cargá la cantidad de ${o}.`);if(typeof e!="number"||!Number.isFinite(e))throw T(`La cantidad de ${o} tiene que ser un número.`);if(e<=0)throw T(`La cantidad de ${o} tiene que ser mayor que cero.`);if(e>dp)throw T(`La cantidad de ${o} es demasiado grande.`);if(a&&!Number.isInteger(e))throw T(`${o} se vende por unidad: la cantidad tiene que ser un número entero.`);const i=Math.round(e*1e3)/1e3;if(i<=0)throw T(`La cantidad de ${o} tiene que ser mayor que cero.`);return i}function En(e,a){if(Ue(e))throw T(`Cargá el precio de ${a}.`);if(typeof e!="number"||!Number.isInteger(e))throw T(`El precio de ${a} tiene que ser un número entero de guaraníes.`);if(e<0)throw T(`El precio de ${a} no puede ser negativo.`);if(e>ks)throw T(`El precio de ${a} es demasiado grande.`);return e}async function gp(e,a,o){if(!Array.isArray(o)||o.length===0)throw T("Cargá al menos un renglón en la compra.");if(o.length>sp)throw T("Son demasiados renglones en una sola compra.");const i=o.map(c=>c&&typeof c=="object"?c:{}),t=i.filter(c=>!Ue(c.productoId)).map(c=>W(c.productoId,"el producto",{max:100})),r=new Map((await ad(e,a,t)).map(c=>[c.id,c])),s=await ed(e,[...r.values()].filter(c=>c.tipo==="reventa").map(c=>c.id)),u=new Set;return i.map((c,p)=>{if(Ue(c.productoId)){if(a.sector)throw T("Elegí un producto en cada renglón.");const D=W(c.detalle,`el detalle del renglón ${p+1}`,{max:200}),N=mn(c.cantidad??1,!1,D),w=En(c.precioUnitario,D);return{id:k(),productoId:null,sector:null,nombre:D,detalle:D,cantidad:N,precio:w,subtotal:Math.round(N*w),lote:null,loteMP:null,depositoId:null}}const m=r.get(c.productoId);if(!m)throw T("Ese producto no existe. Recargá la página y probá de nuevo.");if(!m.activo)throw T(`${m.nombre} está desactivado.`);if(m.tipo==="elaborado")throw T(`${m.nombre} se elabora, no se compra. Solo se compran materias primas y productos de venta directa (se marca en Catálogos).`);if(!m.habilitado)throw te(m.categoria_nombre?`Tu sector no tiene habilitadas las compras de «${m.categoria_nombre}». Pedíselo al administrador o al supervisor.`:`${m.nombre} no tiene categoría de compras: lo compran el supervisor o el administrador.`);const b=mn(c.cantidad,m.tipo!=="materia_prima",m.nombre),h=En(c.precioUnitario,m.nombre),L=de(c.detalle,"El detalle",200)??"",C=Dt(m)?{unidad:m.unidad}:null;let j=null;if(m.tipo==="reventa"){const D=s.get(m.id)??[];if(Ue(c.depositoId))j=_p(D);else{const N=D.find(w=>w.id===c.depositoId);if(!N)throw T(D.length?`${m.nombre} no puede entrar en ese depósito: elegí ${D.map(w=>w.nombre).join(" o ")}.`:`${m.nombre} no puede entrar en ese depósito: ningún depósito de venta recibe su categoría.`);j=N.id}}else if(!Ue(c.depositoId))throw T(`${m.nombre} es materia prima: entra en el depósito de materia prima, no se elige.`);const U=`${m.id}|${j??""}`;if(u.has(U)){const N=(s.get(m.id)?.length??0)>1?s.get(m.id).find(w=>w.id===j)?.nombre:null;throw T(N?`${m.nombre} está dos veces para ${N}: juntá las cantidades en un solo renglón o elegí otro depósito en «Entra en».`:`${m.nombre} está repetido en la compra: juntá las cantidades en un solo renglón.`)}return u.add(U),{id:k(),productoId:m.id,sector:m.sector,nombre:m.nombre,detalle:L,cantidad:b,precio:h,subtotal:Math.round(b*h),lote:null,loteMP:C,depositoId:j}})}const Lp=(e,a,o,i,t,r,s)=>R(e,`INSERT INTO movimientos (id, sector, producto_id, lote, tipo, cantidad, deposito_id, motivo, usuario_id, fecha, dia, compra_id)
     SELECT ?, ?, ?, ?, 'compra', ?,
             COALESCE(?, CASE (SELECT p.tipo FROM productos p WHERE p.id = ?) WHEN 'reventa' THEN '${Se.venta}' ELSE '${Se.materiaPrima}' END),
             ?, ?, ?, ?, ?`,k(),a.sector,a.productoId,a.lote,a.cantidad,a.depositoId,a.productoId,i,t,r,s,o);async function Rp(e,a,o,i,t,r){return(await A(e,`SELECT sector, producto_id, lote, cantidad, deposito_id FROM movimientos
      WHERE compra_id = ? AND tipo = 'compra' AND cantidad > 0 ORDER BY rowid`,a)).map(u=>R(e,`INSERT INTO movimientos (id, sector, producto_id, lote, tipo, cantidad, deposito_id, motivo, usuario_id, fecha, dia, compra_id)
     SELECT ?, ?, ?, ?, 'compra', ?, ?, ?, ?, ?, ?, ?
      WHERE EXISTS (SELECT 1 FROM compras WHERE id = ? AND anulada_en IS NULL)`,k(),u.sector,u.producto_id,u.lote,-u.cantidad,u.deposito_id,o,i,t,r,a,a))}async function Sp(e,a){const o=Ue(a)?ka:W(a,"el proveedor",{max:100}),i=await H(e,"SELECT id, nombre, activo FROM proveedores WHERE id = ?",o);if(!i)throw T("Ese proveedor no existe. Recargá la página y probá de nuevo.");if(!i.activo)throw T(`El proveedor ${i.nombre} está desactivado.`);return i}async function Op(e,a){const o=a.desdeCaja&&a.partes.some(r=>r.medio==="efectivo"),i=o?await da(e):null;if(o&&!i)throw F("caja_cerrada","La caja está cerrada: no puede salir el pago de ella. Desmarcá «sale de la caja» o pedí que la abran.");const t=k();return a.partes.flatMap(r=>{const s=k(),u=i&&r.medio==="efectivo"?k():null;return[...u?[zt(e,{id:u,cajaId:i.id,tipo:"retiro",medio:r.medio,importe:r.importe,concepto:`Pago a ${a.proveedorNombre}`,origen:"proveedor",origenId:s,usuarioId:a.usuarioId,fecha:a.fecha,dia:a.dia})]:[],R(e,`INSERT INTO pagos_proveedor (id, compra_id, proveedor_id, dia_pago, importe, medio, banco, cheque_numero, registro, nota, usuario_id, fecha, dia, caja_movimiento_id)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,s,a.compraId,a.proveedorId,a.diaPago,r.importe,r.medio,r.banco,r.chequeNumero,t,a.nota,a.usuarioId,a.fecha,a.dia,u)]})}const Ip=e=>e instanceof Error&&e.message.includes("PAGO_EXCEDE_SALDO");ze.post("/compras",$("compras.registrar"),async e=>{const a=e.get("usuario"),o=Qe(e),i=await B(e),{fecha:t,dia:r}=K(),s=await Sp(o,i.proveedorId),u=de(i.comprobante,"El comprobante",60)??"",c=Gs(i.diaCompra,"La fecha de la compra",r),p=ce(i.vencimiento,"El vencimiento");if(p&&p<c)throw T("El vencimiento no puede ser anterior a la fecha de la compra.");const E=de(i.nota,"La nota",300)??"",m=await gp(o,a,i.items),b=m.some(U=>U.loteMP)?await xs(o,s.id,r):null;for(const U of m)U.loteMP&&(U.lote=b.codigo);const h=m.reduce((U,D)=>U+D.subtotal,0);if(h<=0)throw T("El total de la compra tiene que ser mayor que cero.");if(!Ue(i.pago))throw T("La compra se carga sin pago. El pago se marca después, en Pendientes de pago.");const L=k(),C=`Compra a ${s.nombre}${u?` (${u})`:""}`,j=[R(o,`INSERT INTO compras (id, proveedor_id, sector, comprobante, dia_compra, vencimiento, total, nota, usuario_id, fecha, dia)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,L,s.id,a.sector,u,c,p,h,E,a.id,t,r),...b?.sentencias??[],...m.map((U,D)=>R(o,`INSERT INTO compra_items (id, compra_id, orden, producto_id, detalle, cantidad, precio_unitario, subtotal, lote, vencimiento)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,U.id,L,D,U.productoId,U.detalle,U.cantidad,U.precio,U.subtotal,U.lote,null)),...m.filter(U=>U.loteMP).map(U=>R(o,`INSERT INTO lotes_mp (id, codigo, insumo, proveedor, proveedor_id, numero_lote, fecha_ingreso, cantidad, unidad, vencimiento, bloqueado,
                             usuario_id, creado_en, producto_id, compra_id)
       VALUES (?, ?, ?, ?, ?, '', ?, ?, ?, '', 0, ?, ?, ?, ?)`,k(),U.lote,U.nombre,s.id===ka?"Varios":s.nombre,s.id,r,U.cantidad,U.loteMP.unidad,a.id,t,U.productoId,L)),...m.filter(U=>U.productoId).map(U=>Lp(o,U,L,C,a.id,t,r))];try{await o.batch(j)}catch(U){throw Ya(U)?oa():Vs(U)?zs():U}return e.json(await Bo(o,a,L))});async function id(e,a){const[o]=await qo(e,{ids:[a]});if(!o)throw Z("No se encontró esa compra.");return o}ze.post("/compras/:id/pagos",$("compras.pagar",Jt),async e=>{const a=e.get("usuario"),o=Qe(e),i=await B(e),t=await id(o,e.req.param("id"));if(t.estado==="anulada")throw F("compra_anulada","Esa compra está anulada: no se le pueden cargar pagos.");if(t.saldo<=0)throw F("compra_pagada","Esa compra ya está pagada.");const{fecha:r,dia:s}=K(),u=i.partes!==void 0?li(i.partes):li([{medio:pp(i.medio),importe:i.total===!0?t.saldo:lp(i.importe,"el importe",1),banco:i.banco,chequeNumero:i.chequeNumero}]),c=u.reduce((E,m)=>E+m.importe,0);if(c>t.saldo)throw T(`Estás pagando ${Ct(c-t.saldo)} de más: la deuda es de ${Ct(t.saldo)}.`);const p=Gs(i.diaPago,"La fecha del pago",s);try{await o.batch(await Op(o,{compraId:t.id,proveedorId:t.proveedorId,proveedorNombre:t.proveedorNombre,diaPago:p,partes:u,nota:de(i.nota,"La nota",300)??"",usuarioId:a.id,fecha:r,dia:s,desdeCaja:i.desdeCaja===!0}))}catch(E){throw Ya(E)?oa():Ip(E)?F("pago_excede_saldo","Ese pago supera lo que falta pagar. Recargá la página: puede que otro pago se haya cargado recién."):E}return e.json(await Bo(o,a,t.id))});ze.post("/pagos-proveedor/:id/anular",$("compras.pagar",Jt),async e=>{const a=e.get("usuario"),o=Qe(e),i=await B(e),t=W(i.motivo,"el motivo",{max:300}),[r]=await er(o,"WHERE g.id = ?",e.req.param("id"));if(!r)throw Z("No se encontró ese pago.");if(r.anulado)throw F("pago_anulado","Ese pago ya está anulado.");const{fecha:s}=K(),u=await H(o,"SELECT caja_movimiento_id FROM pagos_proveedor WHERE id = ?",r.id);if((await o.batch([ql(o,{tabla:"pagos_proveedor",registroId:r.id,accion:"anular",usuarioId:a.id,antes:r,despues:{...r,anulado:!0,motivoAnulacion:t}},"SELECT 1 FROM pagos_proveedor WHERE id = ? AND anulado_en IS NULL",r.id),R(o,"UPDATE pagos_proveedor SET anulado_por = ?, anulado_en = ?, motivo_anulacion = ? WHERE id = ? AND anulado_en IS NULL",a.id,s,t,r.id),...await Rs(o,u?.caja_movimiento_id??null,a.id,s)]))[1].meta.changes===0)throw F("pago_anulado","Ese pago ya está anulado.");return e.json(await Bo(o,a,r.compraId))});ze.post("/compras/:id/anular",$("compras.pagar","Las compras las anulan el supervisor o el administrador."),async e=>{const a=e.get("usuario"),o=Qe(e),i=await B(e),t=W(i.motivo,"el motivo",{max:300}),r=await id(o,e.req.param("id"));if(r.estado==="anulada")throw F("compra_anulada","Esa compra ya está anulada.");if(r.pagado>0)throw F("compra_con_pagos","Esa compra tiene pagos: anulá primero los pagos y después la compra.");const s=await H(o,`SELECT mp.insumo AS descripcion FROM lotes_mp mp WHERE mp.compra_id = ?
        AND EXISTS (SELECT 1 FROM lote_mp_usos r WHERE r.lote_mp_id = mp.id) LIMIT 1`,r.id);if(s)throw F("lote_mp_usado",`No se puede anular: el lote de ${s.descripcion} de esta compra ya se usó en una producción. Si hay que sacarlo, que el administrador lo bloquee en «Materia prima y lotes».`);const{fecha:u,dia:c}=K(),p=`Anulación de la compra a ${r.proveedorNombre}${r.comprobante?` (${r.comprobante})`:""}`,E=await Rp(o,r.id,p,a.id,u,c);try{await o.batch([...E,R(o,"UPDATE compras SET anulada_por = ?, anulada_en = ?, motivo_anulacion = ? WHERE id = ? AND anulada_en IS NULL",a.id,u,t,r.id),R(o,"DELETE FROM lotes_mp WHERE compra_id = ? AND NOT EXISTS (SELECT 1 FROM lote_mp_usos r WHERE r.lote_mp_id = lotes_mp.id)",r.id),ee(o,{tabla:"compras",registroId:r.id,accion:"anular",usuarioId:a.id,antes:r,despues:{estado:"anulada",motivo:t}})])}catch(m){throw hi(m)?F("stock_insuficiente","No se puede anular: ya se usó parte de lo comprado y el stock quedaría en negativo. Corregí el stock con un ajuste y después anulá la compra."):m}return e.json(await Bo(o,a,r.id))});const Ap=3;async function wp(e){const a=K().dia;return(await A(e,`SELECT * FROM (
       SELECT p.nombre AS proveedor, c.comprobante, c.vencimiento, ${Zt} AS saldo
         FROM compras c JOIN proveedores p ON p.id = c.proveedor_id
        WHERE c.anulada_en IS NULL AND c.vencimiento IS NOT NULL AND c.vencimiento <= ?
     ) WHERE saldo > 0 ORDER BY vencimiento, proveedor`,Re(a,Ap))).map(i=>{const t=i.vencimiento<a,r=t?`venció el ${na(i.vencimiento)}`:i.vencimiento===a?"vence hoy":`vence el ${na(i.vencimiento)}`;return{tipo:t?"compra_vencida":"compra_por_vencer",sector:null,texto:`Compra a ${i.proveedor}${i.comprobante?` (${i.comprobante})`:""} ${r}: faltan ${Ct(i.saldo)}.`,enlace:"/compras"}})}async function td(e,a,o){const i=K().dia,t=(await qo(e,{desde:a,hasta:o})).filter(h=>h.estado!=="anulada"),r=await er(e,"WHERE g.dia_pago >= ? AND g.dia_pago <= ? AND g.anulado_en IS NULL AND c.anulada_en IS NULL",a,o),s=await A(e,`SELECT ${Zt} AS saldo, c.vencimiento FROM compras c WHERE c.anulada_en IS NULL`),u=await A(e,`SELECT p.categoria_id, k.nombre AS categoria_nombre, SUM(i.subtotal) AS importe
       FROM compra_items i
       JOIN compras c ON c.id = i.compra_id
       LEFT JOIN productos p ON p.id = i.producto_id
       LEFT JOIN categorias k ON k.id = p.categoria_id
      WHERE c.anulada_en IS NULL AND c.dia_compra >= ? AND c.dia_compra <= ?
      GROUP BY p.categoria_id ORDER BY importe DESC`,a,o),c=new Map,p=(h,L)=>(c.has(h)||c.set(h,{proveedorId:h,proveedorNombre:L,comprado:0,pagado:0,saldo:0}),c.get(h));for(const h of t){const L=p(h.proveedorId,h.proveedorNombre);L.comprado+=h.total,L.saldo+=h.saldo}for(const h of r)p(h.proveedorId,h.proveedorNombre).pagado+=h.importe;const E=lo.map(h=>({medio:h,importe:r.filter(L=>L.medio===h).reduce((L,C)=>L+C.importe,0)})).filter(h=>h.importe>0),m=Re(i,7),b=(await qo(e,{estados:["pendiente","parcial"]})).filter(h=>h.vencimiento!==null&&h.vencimiento<=m).sort((h,L)=>h.vencimiento.localeCompare(L.vencimiento));return{desde:a,hasta:o,cantidadCompras:t.length,totalComprado:t.reduce((h,L)=>h+L.total,0),totalPagado:r.reduce((h,L)=>h+L.importe,0),pendientePeriodo:t.reduce((h,L)=>h+L.saldo,0),deudaTotal:s.reduce((h,L)=>h+Math.max(0,L.saldo),0),deudaVencida:s.filter(h=>h.vencimiento!==null&&h.vencimiento<i).reduce((h,L)=>h+Math.max(0,L.saldo),0),porProveedor:[...c.values()].sort((h,L)=>L.comprado-h.comprado||h.proveedorNombre.localeCompare(L.proveedorNombre,"es")),porCategoria:u.map(h=>({categoriaId:h.categoria_id,categoriaNombre:h.categoria_nombre??"Sin categoría (texto libre o producto sin categoría)",importe:h.importe})),porMedio:E,pagos:r,porVencer:b}}ze.get("/reportes/compras",$("reportes.compras","Este reporte lo ven el supervisor y el administrador."),async e=>{const a=e.req.query(),o=K().dia,i=Ue(a.desde)?`${o.slice(0,8)}01`:Uo(a.desde,"La fecha desde"),t=Ue(a.hasta)?o:Uo(a.hasta,"La fecha hasta");if(i>t)throw T("La fecha desde no puede ser posterior a la fecha hasta.");return e.json(await td(Qe(e),i,t))});function Qe(e){return e.env.DB}const ua=new Ae,Ca="Ingresos y egresos los maneja el administrador.",jo=e=>e==null||e==="",rd={ingreso:["Otros ingresos","Aporte de socios","Devolución","Intereses"],egreso:["Servicios (luz, agua, internet)","Alquiler","Impuestos","Mantenimiento","Limpieza","Transporte","Sueldos","Otros gastos"]};function nd(e){const a=K().dia,o=jo(e.desde)?gu(a):Uo(e.desde,"La fecha desde"),i=jo(e.hasta)?a:Uo(e.hasta,"La fecha hasta");if(o>i)throw T("La fecha desde no puede ser posterior a la fecha hasta.");return{desde:o,hasta:i}}const sd=e=>({id:e.id,nombre:e.nombre,categoria:e.categoria,importe:e.importe,diaDelMes:e.dia_del_mes,esSueldo:!!e.es_sueldo,activo:!!e.activo});function dd(e){if(jo(e))return K().dia.slice(0,7);if(typeof e!="string"||!/^\d{4}-(0[1-9]|1[0-2])$/.test(e))throw T("El mes va como AAAA-MM.");return e}function Cp(e,a){const[o,i]=e.split("-").map(Number),t=new Date(Date.UTC(o,i,0)).getUTCDate();return`${e}-${String(Math.min(a,t)).padStart(2,"0")}`}async function qi(e,a){return(await A(e,`SELECT g.*, m.id AS movimiento_id, m.importe AS importe_pagado
       FROM gastos_fijos g
       LEFT JOIN ie_movimientos m ON m.gasto_fijo_id = g.id AND m.periodo = ? AND m.anulado_en IS NULL
      WHERE g.activo = 1 OR m.id IS NOT NULL
      ORDER BY g.es_sueldo DESC, g.dia_del_mes, g.nombre`,a)).map(i=>({...sd(i),periodo:a,pagado:i.movimiento_id!==null,movimientoId:i.movimiento_id,importePagado:i.importe_pagado,vence:Cp(a,i.dia_del_mes)}))}function cd(e,a){const o=e.esSueldo!==void 0?Me(e.esSueldo,"Sueldo"):a?.esSueldo??!1,i=e.diaDelMes!==void 0?e.diaDelMes:a?.diaDelMes??1;if(typeof i!="number"||!Number.isInteger(i)||i<1||i>31)throw T("El día del mes tiene que estar entre 1 y 31.");return{nombre:e.nombre!==void 0?W(e.nombre,"el nombre",{max:100}):a.nombre,categoria:e.categoria!==void 0?W(e.categoria,"la categoría",{max:60}):a?.categoria??(o?"Sueldos":"Otros gastos"),importe:e.importe!==void 0?Ea(e.importe,"el importe",0):a.importe,diaDelMes:i,esSueldo:o}}ua.get("/gastos-fijos",$("ie.completo",Ca),async e=>e.json(await qi(e.env.DB,dd(e.req.query("periodo")))));ua.post("/gastos-fijos",$("ie.completo",Ca),async e=>{const a=e.env.DB,o=await B(e);o.esSueldo&&jo(o.categoria)&&(o.categoria="Sueldos");const i={id:k(),...cd(o),activo:!0};return await a.batch([R(a,"INSERT INTO gastos_fijos (id, nombre, categoria, importe, dia_del_mes, es_sueldo, activo, creado_en) VALUES (?, ?, ?, ?, ?, ?, 1, ?)",i.id,i.nombre,i.categoria,i.importe,i.diaDelMes,i.esSueldo,K().fecha),ee(a,{tabla:"gastos_fijos",registroId:i.id,accion:"crear",usuarioId:e.get("usuario").id,despues:i})]),e.json(i)});ua.patch("/gastos-fijos/:id",$("ie.completo",Ca),async e=>{const a=e.env.DB,o=await B(e),i=await H(a,"SELECT * FROM gastos_fijos WHERE id = ?",e.req.param("id"));if(!i)throw Z("No se encontró ese gasto fijo.");const t=sd(i),r={...t,...cd(o,t)};return o.activo!==void 0&&(r.activo=Me(o.activo,"activo")),await a.batch([R(a,"UPDATE gastos_fijos SET nombre = ?, categoria = ?, importe = ?, dia_del_mes = ?, es_sueldo = ?, activo = ? WHERE id = ?",r.nombre,r.categoria,r.importe,r.diaDelMes,r.esSueldo,r.activo,t.id),ee(a,{tabla:"gastos_fijos",registroId:t.id,accion:"editar",usuarioId:e.get("usuario").id,antes:t,despues:r})]),e.json(r)});async function ud(e,a){const{fecha:o,dia:i}=K();let t=null;const r=[];if(a.desdeCaja){const s=await da(e);if(!s)throw F("caja_cerrada","La caja está cerrada: no puede salir (ni entrar) dinero de ella. Desmarcá «desde la caja» o abrila.");t=k(),r.push(zt(e,{id:t,cajaId:s.id,tipo:a.tipo==="egreso"?"retiro":"ingreso",medio:a.medio,importe:a.importe,concepto:a.concepto,origen:"ie",origenId:a.id,usuarioId:a.usuarioId,fecha:o,dia:i}))}return[...r,R(e,`INSERT INTO ie_movimientos (id, tipo, dia_mov, concepto, categoria, importe, medio, gasto_fijo_id, periodo, caja_movimiento_id, usuario_id, fecha, dia)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,a.id,a.tipo,a.diaMov,a.concepto,a.categoria,a.importe,a.medio,a.gastoFijoId,a.periodo,t,a.usuarioId,o,i)]}async function ld(e,a){try{await e.batch(a)}catch(o){throw Ya(o)?oa():o instanceof Error&&/UNIQUE/i.test(o.message)&&/ie_movimientos/.test(o.message)?F("ya_pagado","Ese gasto fijo ya está pagado en ese mes."):o}}ua.post("/gastos-fijos/:id/pagar",$("ie.completo",Ca),async e=>{const a=e.env.DB,o=e.get("usuario"),i=await B(e),t=await H(a,"SELECT * FROM gastos_fijos WHERE id = ?",e.req.param("id"));if(!t)throw Z("No se encontró ese gasto fijo.");const r=dd(i.periodo);if(await H(a,"SELECT id FROM ie_movimientos WHERE gasto_fijo_id = ? AND periodo = ? AND anulado_en IS NULL",t.id,r))throw F("ya_pagado","Ese gasto fijo ya está pagado en ese mes.");const u=jo(i.importe)?t.importe:Ea(i.importe,"el importe");if(u<=0)throw T("El importe tiene que ser mayor que cero.");const c=K().dia,p=ce(i.dia,"La fecha")??c,[E,m]=r.split("-");return await ld(a,await ud(a,{id:k(),tipo:"egreso",diaMov:p,concepto:`${t.nombre} (${m}/${E})`,categoria:t.es_sueldo?"Sueldos":t.categoria,importe:u,medio:so(i.medio??"transferencia"),gastoFijoId:t.id,periodo:r,desdeCaja:i.desdeCaja===!0,usuarioId:o.id})),e.json(await qi(a,r))});async function Dp(e){const a=K().dia;return(await qi(e,a.slice(0,7))).filter(o=>o.activo&&!o.pagado&&o.vence<=a&&o.importe>0).map(o=>({tipo:"gasto_fijo_pendiente",sector:null,texto:`${o.nombre} venció el ${na(o.vence)} y no está marcado como pagado.`,enlace:"/finanzas?ver=fijos"}))}ua.post("/ie",$("ie.completo",Ca),async e=>{const a=e.env.DB,o=await B(e);if(o.tipo!=="ingreso"&&o.tipo!=="egreso")throw T("Elegí si es un ingreso o un egreso.");const i=K().dia,t=ce(o.dia,"La fecha")??i;if(t>i)throw T("La fecha no puede ser posterior a hoy.");const r=k(),s=W(o.concepto,"el concepto",{max:200});if(typeof o.categoria!="string"||!o.categoria.trim())throw T(`Elegí una categoría: ${rd[o.tipo].join(", ")}.`);return await ld(a,await ud(a,{id:r,tipo:o.tipo,diaMov:t,concepto:s,categoria:W(o.categoria,"la categoría",{max:60}),importe:Ea(o.importe,"el importe"),medio:so(o.medio),gastoFijoId:null,periodo:null,desdeCaja:o.desdeCaja===!0,usuarioId:e.get("usuario").id})),e.json({id:r})});ua.post("/ie/:id/anular",$("ie.completo",Ca),async e=>{const a=e.env.DB,o=e.get("usuario"),i=await B(e),t=W(i.motivo,"el motivo",{max:300}),r=await H(a,"SELECT id, anulado_en, caja_movimiento_id FROM ie_movimientos WHERE id = ?",e.req.param("id"));if(!r)throw Z("No se encontró ese movimiento.");if(r.anulado_en)throw F("ya_anulado","Ese movimiento ya está anulado.");const{fecha:s}=K();return await a.batch([...await Rs(a,r.caja_movimiento_id,o.id,s),R(a,"UPDATE ie_movimientos SET anulado_por = ?, anulado_en = ?, motivo_anulacion = ? WHERE id = ?",o.id,s,t,r.id)]),e.json({id:r.id})});async function pd(e,a,o,i){const r=(await A(e,`SELECT g.id, g.dia_pago, g.importe, g.medio, g.banco, g.cheque_numero, p.nombre AS proveedor, c.comprobante, u.nombre AS usuario
       FROM pagos_proveedor g JOIN compras c ON c.id = g.compra_id JOIN proveedores p ON p.id = g.proveedor_id JOIN usuarios u ON u.id = g.usuario_id
      WHERE g.anulado_en IS NULL AND c.anulada_en IS NULL AND g.dia_pago >= ? AND g.dia_pago <= ?`,a,o)).map(m=>({id:m.id,tipo:"egreso",dia:m.dia_pago,concepto:`Pago a ${m.proveedor}${m.comprobante?` (${m.comprobante})`:""}${m.banco?` · ${Vn({medio:m.medio,banco:m.banco,chequeNumero:m.cheque_numero})}`:""}`,categoria:"Pagos a proveedores",importe:m.importe,medio:m.medio,origen:"proveedor",usuarioNombre:m.usuario,anulado:!1,desdeCaja:!1}));if(!i){const[m,b]=await Promise.all([A(e,`SELECT v.dia, p.medio, SUM(p.importe) AS total, COUNT(DISTINCT v.id) AS cantidad
           FROM venta_pagos p JOIN ventas v ON v.id = p.venta_id
          WHERE v.anulada_en IS NULL AND v.dia >= ? AND v.dia <= ? GROUP BY v.dia, p.medio`,a,o),A(e,`SELECT m.id, m.tipo, m.dia_mov, m.concepto, m.categoria, m.importe, m.medio, m.gasto_fijo_id, u.nombre AS usuario, m.anulado_en, m.caja_movimiento_id
           FROM ie_movimientos m JOIN usuarios u ON u.id = m.usuario_id
          WHERE m.dia_mov >= ? AND m.dia_mov <= ?`,a,o)]);r.push(...m.map(h=>({id:`ventas-${h.dia}-${h.medio}`,tipo:"ingreso",dia:h.dia,concepto:`Ventas del día (${h.cantidad} ${h.cantidad===1?"venta":"ventas"})`,categoria:"Ventas",importe:h.total,medio:h.medio,origen:"venta",usuarioNombre:null,anulado:!1,desdeCaja:!1})),...b.map(h=>({id:h.id,tipo:h.tipo,dia:h.dia_mov,concepto:h.concepto,categoria:h.categoria,importe:h.importe,medio:h.medio,origen:h.gasto_fijo_id?"gasto_fijo":"manual",usuarioNombre:h.usuario,anulado:h.anulado_en!==null,desdeCaja:h.caja_movimiento_id!==null})))}r.sort((m,b)=>b.dia.localeCompare(m.dia)||m.tipo.localeCompare(b.tipo));const s=r.filter(m=>!m.anulado),u=m=>s.filter(b=>b.tipo===m).reduce((b,h)=>b+h.importe,0),c=new Map;for(const m of s){const b=`${m.tipo}|${m.categoria}`;c.has(b)||c.set(b,{tipo:m.tipo,categoria:m.categoria,importe:0}),c.get(b).importe+=m.importe}const p=u("ingreso"),E=u("egreso");return{desde:a,hasta:o,soloProveedores:i,ingresos:p,egresos:E,resultado:p-E,porCategoria:[...c.values()].sort((m,b)=>m.tipo.localeCompare(b.tipo)||b.importe-m.importe),porMedio:lo.map(m=>({medio:m,ingresos:s.filter(b=>b.medio===m&&b.tipo==="ingreso").reduce((b,h)=>b+h.importe,0),egresos:s.filter(b=>b.medio===m&&b.tipo==="egreso").reduce((b,h)=>b+h.importe,0)})).filter(m=>m.ingresos||m.egresos),movimientos:r}}ua.get("/ie",async e=>{const a=e.get("usuario"),o=pe(a,"ie.completo");if(!o&&!pe(a,"ie.egresos_proveedores"))throw te(Ca);const{desde:i,hasta:t}=nd(e.req.query());return e.json(await pd(e.env.DB,i,t,!o))});ua.get("/ie/categorias",$("ie.completo",Ca),async e=>{const a=await A(e.env.DB,"SELECT DISTINCT tipo, categoria FROM ie_movimientos"),o=i=>[...new Set([...rd[i],...a.filter(t=>t.tipo===i).map(t=>t.categoria)])];return e.json({ingreso:o("ingreso"),egreso:o("egreso")})});function yp(e,a){const o=[];let[i,t]=e.slice(0,7).split("-").map(Number);const r=a.slice(0,7);for(;;){const s=`${i}-${String(t).padStart(2,"0")}`;if(o.push(s),s>=r||o.length>36)return o;t++,t>12&&(t=1,i++)}}ua.get("/reportes/detallado",$("reportes.detallados","El reporte detallado lo ve el administrador."),async e=>{const a=e.env.DB,{desde:o,hasta:i}=nd(e.req.query()),[t,r,s,u]=await Promise.all([Yt(a,"WHERE v.dia >= ? AND v.dia <= ?",o,i),Xo(a,"WHERE c.dia >= ? AND c.dia <= ?",o,i),pd(a,o,i,!1),td(a,o,i)]),c=t.filter(S=>!S.anulada),p=c.filter(S=>S.total>0),E=c.reduce((S,X)=>S+X.total,0),m=new Map;for(const S of c)for(const X of S.items){m.has(X.productoId)||m.set(X.productoId,{productoId:X.productoId,nombre:X.nombre,cantidad:0,importe:0});const x=m.get(X.productoId);x.cantidad+=X.cantidad,x.importe+=X.subtotal}const b=new Map;for(const S of c)b.has(S.dia)||b.set(S.dia,{dia:S.dia,cantidad:0,importe:0}),S.total>0&&b.get(S.dia).cantidad++,b.get(S.dia).importe+=S.total;const h=(await Promise.all(yp(o,i).map(S=>qi(a,S)))).flat(),L=h.filter(S=>S.esSueldo),C=h.filter(S=>!S.esSueldo),j=S=>S.filter(X=>X.pagado).reduce((X,x)=>X+(x.importePagado??0),0),U=S=>S.filter(X=>!X.pagado&&X.activo).reduce((X,x)=>X+x.importe,0),{movimientos:D,soloProveedores:N,desde:w,hasta:Y,...V}=s;return e.json({desde:o,hasta:i,ventas:{cantidad:p.length,bruto:c.reduce((S,X)=>S+X.subtotal,0),descuentos:c.reduce((S,X)=>S+X.descuento,0),total:E,anuladas:t.length-c.length,ticketPromedio:p.length?Math.round(E/p.length):0,porMedio:lo.map(S=>{const X=c.filter(x=>x.pagos.some(G=>G.medio===S));return{medio:S,cantidad:X.length,importe:X.reduce((x,G)=>x+G.pagos.filter(M=>M.medio===S).reduce((M,re)=>M+re.importe,0),0)}}).filter(S=>S.cantidad),porDia:[...b.values()].sort((S,X)=>S.dia.localeCompare(X.dia)),porProducto:[...m.values()].sort((S,X)=>X.importe-S.importe),facturas:c.filter(S=>S.factura).length},cajas:r,diferenciasCaja:r.reduce((S,X)=>S+(X.diferencia??0),0),ie:V,sueldos:{pagados:j(L),pendientes:U(L),detalle:L},gastosFijos:{pagados:j(C),pendientes:U(C)},compras:{total:u.totalComprado,pagado:u.totalPagado,deudaTotal:u.deudaTotal}})});const ji=new Ae,Up=["falla","incidencia"],Mp="No tenés permiso para reportar fallas de máquinas.",qp="Las fallas e incidencias las marcan como resueltas el supervisor o el administrador.",jp=`SELECT i.id, i.maquina_id, m.nombre AS maquina_nombre, m.numero AS maquina_numero, m.sector, i.tipo,
    i.descripcion, i.usuario_id, u.nombre AS usuario_nombre, i.fecha, i.dia, i.resuelta_en, i.resuelta_por,
    r.nombre AS resuelta_por_nombre, i.resolucion
  FROM incidencias i
  JOIN maquinas m ON m.id = i.maquina_id
  JOIN usuarios u ON u.id = i.usuario_id
  LEFT JOIN usuarios r ON r.id = i.resuelta_por`,Fp=e=>({id:e.id,maquinaId:e.maquina_id,maquinaNombre:e.maquina_nombre,maquinaNumero:e.maquina_numero,sector:e.sector,tipo:e.tipo,descripcion:e.descripcion,usuarioId:e.usuario_id,usuarioNombre:e.usuario_nombre,fecha:e.fecha,dia:e.dia,resueltaEn:e.resuelta_en,resueltaPor:e.resuelta_por,resueltaPorNombre:e.resuelta_por_nombre,resolucion:e.resolucion});async function co(e,a={}){const o=[],i=[],t=(u,c,...p)=>{u&&(o.push(c),i.push(...p))};t(a.id,"i.id = ?",a.id??null),t(a.sector,"m.sector = ?",a.sector??null),t(a.maquina,"i.maquina_id = ?",a.maquina??null),t(a.desde,"i.dia >= ?",a.desde??null),t(a.hasta,"i.dia <= ?",a.hasta??null),t(a.soloAbiertas,"i.resuelta_en IS NULL");const r=o.length?`WHERE ${o.join(" AND ")}`:"";return(await A(e,`${jp} ${r} ORDER BY i.fecha DESC, i.id LIMIT 2000`,...i)).map(Fp)}async function Hp(e,a){return(await co(e,{sector:a,soloAbiertas:!0})).map(i=>({tipo:"incidencia_maquina",sector:i.sector,texto:`${zn[i.tipo]} en N° ${i.maquinaNumero} · ${i.maquinaNombre}: ${i.descripcion}`,enlace:`/maquinas?maquina=${i.maquinaId}`}))}ji.get("/incidencias",$("maquinas.ver"),async e=>{const a=e.req.query(),o=we(e.get("usuario"),a.sector),i=ce(a.desde,"La fecha desde"),t=ce(a.hasta,"La fecha hasta");if(i&&t&&i>t)throw T("La fecha desde no puede ser posterior a la fecha hasta.");if(a.maquina&&a.maquina.length>100)throw T("La máquina no es válida.");return e.json(await co(e.env.DB,{sector:o,maquina:a.maquina||null,desde:i,hasta:t,soloAbiertas:a.abiertas==="1"||a.abiertas==="true"}))});ji.post("/incidencias",$("maquinas.reportar",Mp),async e=>{const a=await B(e),o=e.get("usuario"),i=e.env.DB,t=W(a.maquinaId,"la máquina",{max:100}),r=await H(i,"SELECT id, sector, activo FROM maquinas WHERE id = ?",t);if(!r)throw Z("No se encontró esa máquina.");if(o.sector&&o.sector!==r.sector)throw te("Solo podés reportar fallas de las máquinas de tu sector.");if(!r.activo)throw T("Esa máquina está dada de baja. Elegí otra.");const s=yo(a.tipo,Up,"El tipo (falla o incidencia)"),u=W(a.descripcion,"qué pasó",{max:500}),c=k(),{fecha:p,dia:E}=K();await i.batch([R(i,"INSERT INTO incidencias (id, maquina_id, usuario_id, fecha, dia, tipo, descripcion) VALUES (?, ?, ?, ?, ?, ?, ?)",c,r.id,o.id,p,E,s,u),ee(i,{tabla:"incidencias",registroId:c,accion:"crear",usuarioId:o.id,despues:{maquinaId:t,tipo:s,descripcion:u}})]);const[m]=await co(i,{id:c});return e.json(m)});ji.post("/incidencias/:id/resolver",$("maquinas.incidencia",qp),async e=>{const a=e.env.DB,o=e.get("usuario"),i=await B(e).catch(()=>({})),[t]=await co(a,{id:e.req.param("id")});if(!t)throw Z("No se encontró esa incidencia.");if(o.sector&&o.sector!==t.sector)throw te("Solo podés ver y cargar datos de tu sector.");if(t.resueltaEn)throw F("ya_resuelta",`Esta incidencia ya la resolvió ${t.resueltaPorNombre??"otra persona"}.`);const r=de(i.resolucion,"Qué se hizo",500),{fecha:s}=K(),[u]=await a.batch([R(a,"UPDATE incidencias SET resuelta_por = ?, resuelta_en = ?, resolucion = ? WHERE id = ? AND resuelta_en IS NULL",o.id,s,r,t.id),ee(a,{tabla:"incidencias",registroId:t.id,accion:"resolver",usuarioId:o.id,antes:{resueltaEn:null},despues:{resueltaPor:o.id,resueltaEn:s,resolucion:r}})]);if(u.meta.changes===0)throw F("ya_resuelta","Esta incidencia ya la resolvió otra persona.");const[c]=await co(a,{id:t.id});return e.json(c)});const md=e=>{let a="";for(let o=0;o<e.length;o+=32768)a+=String.fromCharCode(...e.subarray(o,o+32768));return btoa(a)},Ed=e=>Uint8Array.from(atob(e),a=>a.charCodeAt(0));async function Fi(e,a,o,i){e.ARCHIVOS?await e.ARCHIVOS.put(a,o,{httpMetadata:{contentType:i}}):await Ho(e.DB,"INSERT OR REPLACE INTO archivos (clave, tipo, datos, bytes, creado_en) VALUES (?, ?, ?, ?, ?)",a,i,md(o),o.length,new Date().toISOString())}async function Hi(e,a){if(e.ARCHIVOS){const i=await e.ARCHIVOS.get(a);return i?{datos:new Uint8Array(await i.arrayBuffer()),tipo:i.httpMetadata?.contentType??"application/octet-stream"}:null}const o=await H(e.DB,"SELECT tipo, datos FROM archivos WHERE clave = ?",a);return o?{datos:Ed(o.datos),tipo:o.tipo}:null}const _t=(e,a,o)=>String.fromCharCode(...e.subarray(a,o)),Pp={"image/jpeg":e=>e[0]===255&&e[1]===216&&e[2]===255,"image/png":e=>_t(e,0,8)===`PNG\r

`,"image/webp":e=>_t(e,0,4)==="RIFF"&&_t(e,8,12)==="WEBP"};function $p(e){const a=/^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(e);if(!a)return null;let o;try{o=Ed(a[2])}catch{return null}return Pp[a[1]](o)?{tipo:a[1],datos:o}:null}function ar(e,a){return`data:${a};base64,${md(e)}`}const _n=1.5*1024*1024,Wp={"image/jpeg":"jpg","image/png":"png","image/webp":"webp"};function or(e){if(e==null||e==="")return null;if(typeof e!="string")throw T("La foto no es una imagen válida.");if(Math.floor((e.length-e.indexOf(",")-1)*3/4)>_n+2)throw T("La foto es muy pesada. Sacala de nuevo o elegí otra.");const a=$p(e);if(!a)throw T("La foto no es una imagen válida (JPEG, PNG o WEBP).");if(a.datos.length>_n)throw T("La foto es muy pesada. Sacala de nuevo o elegí otra.");return{...a,extension:Wp[a.tipo]}}const Ja=new Ae,Xp=["X","XX","-"],Tn=`SELECT l.id, l.area_id, a.nombre AS area_nombre, l.sector, l.usuario_id, u.nombre AS usuario_nombre,
    l.fecha, l.dia, l.comentario, l.controlado_por, c.nombre AS controlado_por_nombre, l.controlado_en, l.foto_clave,
    l.anulada_en, n.nombre AS anulada_por_nombre, l.motivo_anulacion
  FROM limpiezas l
  JOIN areas_limpieza a ON a.id = l.area_id
  JOIN usuarios u ON u.id = l.usuario_id
  LEFT JOIN usuarios c ON c.id = l.controlado_por
  LEFT JOIN usuarios n ON n.id = l.anulada_por`;async function uo(e,a={}){let o;if(a.ids){if(!a.ids.length)return[];o=await ve(e,a.ids,t=>`${Tn} WHERE l.id IN (${t})`),o.sort((t,r)=>r.fecha.localeCompare(t.fecha))}else{const t=[],r=[],s=(c,p,...E)=>{c&&(t.push(p),r.push(...E))};s(a.sector,"l.sector = ?",a.sector??null),s(a.area,"l.area_id = ?",a.area??null),s(a.desde,"l.dia >= ?",a.desde??null),s(a.hasta,"l.dia <= ?",a.hasta??null),s(a.sinControlar,"l.controlado_por IS NULL AND l.anulada_en IS NULL");const u=t.length?`WHERE ${t.join(" AND ")}`:"";o=await A(e,`${Tn} ${u} ORDER BY l.fecha DESC, l.id LIMIT ?`,...r,a.limite??1e3)}if(!o.length)return[];const i=await ve(e,o.map(t=>t.id),t=>`SELECT lm.limpieza_id, lm.tarea_id, t.nombre, lm.marca, lm.numero
              FROM limpieza_marcas lm JOIN tareas_limpieza t ON t.id = lm.tarea_id
             WHERE lm.limpieza_id IN (${t}) ORDER BY t.orden, t.nombre`);return o.map(t=>({id:t.id,areaId:t.area_id,areaNombre:t.area_nombre,sector:t.sector,usuarioId:t.usuario_id,usuarioNombre:t.usuario_nombre,fecha:t.fecha,dia:t.dia,comentario:t.comentario,marcas:i.filter(r=>r.limpieza_id===t.id).map(r=>({tareaId:r.tarea_id,tareaNombre:r.nombre,marca:r.marca,numero:r.numero})),controladoPor:t.controlado_por,controladoPorNombre:t.controlado_por_nombre,controladoEn:t.controlado_en,tieneFoto:!!t.foto_clave,anuladaEn:t.anulada_en,anuladaPorNombre:t.anulada_por_nombre,motivoAnulacion:t.motivo_anulacion}))}function Bp(e){const a=e.slice(0,3),o=e.length-a.length;return o>0?`${a.join(", ")} y ${o} más`:a.length>1?`${a.slice(0,-1).join(", ")} y ${a[a.length-1]}`:a[0]}const xp=864e5,Vp=(e,a)=>Math.round((Date.parse(`${a}T00:00:00Z`)-Date.parse(`${e}T00:00:00Z`))/xp);async function _d(e,a,o=sa()){const i=await A(e,`SELECT a.nombre, a.frecuencia_dias,
            (SELECT GROUP_CONCAT(x.sector) FROM areas_sectores x WHERE x.area_id = a.id) AS sectores,
            (SELECT MAX(l.dia) FROM limpiezas l WHERE l.area_id = a.id AND l.anulada_en IS NULL) AS ultimo
       FROM areas_limpieza a
      WHERE a.activo = 1 AND a.frecuencia_dias IS NOT NULL
        ${a?"AND a.id IN (SELECT area_id FROM areas_sectores WHERE sector = ?)":""}
      ORDER BY a.orden, a.nombre`,...a?[a]:[]),t=[];for(const r of i){const s=r.frecuencia_dias===1?"todos los días":`cada ${r.frecuencia_dias} días`,u=r.ultimo?Vp(r.ultimo,o):null;if(u!==null&&u<=r.frecuencia_dias)continue;const c=(r.sectores??"").split(",").filter(po);t.push({tipo:"limpieza_atrasada",sector:a??(c.length===1?c[0]:null),texto:u===null?`${r.nombre}: todavía no tiene limpiezas registradas (se pide limpiar ${s}).`:`${r.nombre}: hace ${u} días que no se limpia (se pide limpiar ${s}).`,enlace:"/limpieza"})}return t}Ja.get("/limpieza/alertas",$("limpieza.ver"),async e=>{const a=we(e.get("usuario"),e.req.query("sector"));return e.json(await _d(e.env.DB,a))});Ja.get("/limpiezas",$("limpieza.ver"),async e=>{const a=e.req.query(),o=we(e.get("usuario"),a.sector);return e.json(await uo(e.env.DB,{sector:o,area:a.area||null,desde:ce(a.desde,"Desde"),hasta:ce(a.hasta,"Hasta"),sinControlar:a.sinControlar==="1"||a.sinControlar==="true"}))});Ja.post("/limpiezas",$("limpieza.cargar"),async e=>{const a=await B(e),o=e.get("usuario"),i=e.env.DB,t=W(a.areaId,"el área",{max:100}),r=await H(i,"SELECT id, nombre, activo FROM areas_limpieza WHERE id = ?",t);if(!r)throw Z("No se encontró esa área de limpieza.");const s=(await A(i,"SELECT sector FROM areas_sectores WHERE area_id = ?",r.id)).map(N=>N.sector);let u;if(o.sector){if(u=we(o,a.sector,!0),!s.includes(u))throw te("Esa área no es de tu sector.")}else if(a.sector!==void 0&&a.sector!==null&&a.sector!==""){if(!po(a.sector))throw T("Sector desconocido.");if(!s.includes(a.sector))throw T("Esa área no la carga ese sector.");u=a.sector}else if(s.length===1)u=s[0];else throw T("Indicá el sector: esta área la cargan varios sectores.");if(!r.activo)throw T("Esa área está dada de baja. Elegí otra.");const c=await A(i,"SELECT id, nombre, pide_numero FROM tareas_limpieza WHERE area_id = ? AND activo = 1 ORDER BY orden, nombre",r.id);if(!c.length)throw T("Esta área no tiene tareas para marcar.");const p=jl(a.marcas,"marcar las tareas",{min:1,max:300}),E=new Map;for(const N of p){if(!N||typeof N!="object")throw T("Las marcas no son válidas.");const w=c.find(S=>S.id===N.tareaId);if(!w)throw T("Hay una tarea que no es de esta área o ya no está activa. Volvé a abrir la lista.");if(E.has(w.id))throw T(`«${w.nombre}» está marcada dos veces.`);if(typeof N.marca!="string"||!Xp.includes(N.marca))throw T(`Elegí X, XX o - para «${w.nombre}».`);const Y=N.marca,V=de(N.numero,`El N° de equipo de «${w.nombre}»`,30);if(V&&!w.pide_numero)throw T(`«${w.nombre}» no lleva N° de equipo.`);E.set(w.id,{marca:Y,numero:Y==="-"?null:V})}const m=c.filter(N=>!E.has(N.id));if(m.length)throw T(m.length===1?`Falta marcar «${m[0].nombre}» (X, XX o -).`:`Faltan marcar ${m.length} tareas: ${Bp(m.map(N=>N.nombre))}.`);const b=de(a.comentario,"El comentario",500)??"",h=or(a.foto),L=k(),{fecha:C,dia:j}=K();let U=null;h&&(U=`fotos/limpieza/${L}.${h.extension}`,await Fi(e.env,U,h.datos,h.tipo)),await i.batch([R(i,"INSERT INTO limpiezas (id, area_id, sector, usuario_id, fecha, dia, comentario, foto_clave) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",L,r.id,u,o.id,C,j,b,U),...c.map(N=>{const w=E.get(N.id);return R(i,"INSERT INTO limpieza_marcas (limpieza_id, tarea_id, marca, numero) VALUES (?, ?, ?, ?)",L,N.id,w.marca,w.numero)})]);const[D]=await uo(i,{ids:[L]});return e.json(D)});Ja.post("/limpiezas/:id/control",$("limpieza.controlar","Solo el administrador o el supervisor pueden controlar la limpieza."),async e=>{const a=e.env.DB,o=e.get("usuario"),[i]=await uo(a,{ids:[e.req.param("id")]});if(!i)throw Z("No se encontró esa limpieza.");if(i.anuladaEn)throw F("ya_anulada","Esta limpieza está anulada: no se controla.");if(i.controladoPor)throw F("ya_controlada",`Esta limpieza ya la controló ${i.controladoPorNombre??"otra persona"}.`);const{fecha:t}=K(),[r]=await a.batch([R(a,"UPDATE limpiezas SET controlado_por = ?, controlado_en = ? WHERE id = ? AND controlado_por IS NULL",o.id,t,i.id),ee(a,{tabla:"limpiezas",registroId:i.id,accion:"controlar",usuarioId:o.id,antes:{controladoPor:null,controladoEn:null},despues:{controladoPor:o.id,controladoEn:t}})]);if(r.meta.changes===0)throw F("ya_controlada","Esta limpieza ya la controló otra persona.");const[s]=await uo(a,{ids:[i.id]});return e.json(s)});Ja.post("/limpiezas/:id/anular",$("limpieza.controlar","Solo el administrador o el supervisor pueden anular una limpieza."),async e=>{const a=e.env.DB,o=e.get("usuario"),i=await B(e),t=W(i.motivo,"el motivo",{max:300}),[r]=await uo(a,{ids:[e.req.param("id")]});if(!r)throw Z("No se encontró esa limpieza.");if(r.anuladaEn)throw F("ya_anulada",`Esta limpieza ya la anuló ${r.anuladaPorNombre??"otra persona"}.`);const{fecha:s}=K(),[u]=await a.batch([R(a,"UPDATE limpiezas SET anulada_por = ?, anulada_en = ?, motivo_anulacion = ? WHERE id = ? AND anulada_en IS NULL",o.id,s,t,r.id),ee(a,{tabla:"limpiezas",registroId:r.id,accion:"anular",usuarioId:o.id,antes:{anuladaEn:null},despues:{anuladaPor:o.id,anuladaEn:s,motivo:t}})]);if(u.meta.changes===0)throw F("ya_anulada","Esta limpieza ya la anuló otra persona.");const[c]=await uo(a,{ids:[r.id]});return e.json(c)});Ja.get("/limpiezas/:id/foto",$("limpieza.ver"),async e=>{const a=await H(e.env.DB,"SELECT foto_clave, sector FROM limpiezas WHERE id = ?",e.req.param("id"));if(!a)throw Z("No se encontró esa limpieza.");const o=e.get("usuario");if(o.sector&&o.sector!==a.sector)throw te("Solo podés ver y cargar datos de tu sector.");if(!a.foto_clave)throw Z("Este reporte no tiene foto.");const i=await Hi(e.env,a.foto_clave);if(!i)throw Z("No se encontró la foto.");return e.json({dataUrl:ar(i.datos,i.tipo)})});const Pi=new Ae,zp=["inicio","fin","inicial","intermedia","otro"],kp=["funciona","con_fallas","fuera_de_servicio"];function Gp(e,a){return a===null?!1:e.tempMin!==null&&a<e.tempMin||e.tempMax!==null&&a>e.tempMax}const Nn=`SELECT l.id, l.maquina_id, m.nombre AS maquina_nombre, m.numero AS maquina_numero, m.sector,
    l.usuario_id, u.nombre AS usuario_nombre, l.fecha, l.dia, l.momento, l.estado, l.temperatura, l.fuera_de_rango,
    l.observacion, l.mantenimiento, l.mantenimiento_por, l.foto_clave
  FROM lecturas l JOIN maquinas m ON m.id = l.maquina_id JOIN usuarios u ON u.id = l.usuario_id`,hn=e=>({id:e.id,maquinaId:e.maquina_id,maquinaNombre:e.maquina_nombre,maquinaNumero:e.maquina_numero,sector:e.sector,usuarioId:e.usuario_id,usuarioNombre:e.usuario_nombre,fecha:e.fecha,dia:e.dia,momento:e.momento,estado:e.estado,temperatura:e.temperatura,fueraDeRango:!!e.fuera_de_rango,observacion:e.observacion,mantenimiento:e.mantenimiento,mantenimientoPor:e.mantenimiento_por,tieneFoto:!!e.foto_clave});async function ir(e,a={}){if(a.ids)return a.ids.length?(await ve(e,a.ids,c=>`${Nn} WHERE l.id IN (${c})`)).sort((c,p)=>p.fecha.localeCompare(c.fecha)).map(hn):[];const o=[],i=[],t=(u,c,...p)=>{u&&(o.push(c),i.push(...p))};t(a.sector,"m.sector = ?",a.sector??null),t(a.maquina,"l.maquina_id = ?",a.maquina??null),t(a.desde,"l.dia >= ?",a.desde??null),t(a.hasta,"l.dia <= ?",a.hasta??null),t(a.fueraDeRango,"l.fuera_de_rango = 1"),t(a.conFallas,"l.estado IN ('con_fallas', 'fuera_de_servicio')"),t(a.paraReporte,"(l.fuera_de_rango = 1 OR l.estado IN ('con_fallas', 'fuera_de_servicio'))");const r=o.length?`WHERE ${o.join(" AND ")}`:"";return(await A(e,`${Nn} ${r} ORDER BY l.fecha DESC, l.id LIMIT ?`,...i,a.limite??2e3)).map(hn)}const Ao=e=>`${String(e).replace("-","−").replace(".",",")} °C`;function Yp(e,a){return e!==null&&a!==null?`${Ao(e).replace(" °C","")} a ${Ao(a)}`:e!==null?`≥ ${Ao(e)}`:`≤ ${Ao(a)}`}async function Kp(e,a,o=sa()){return(await A(e,`SELECT m.id, m.numero, m.nombre, m.sector, m.temp_min, m.temp_max, l.temperatura,
        (SELECT MIN(x.fecha) FROM lecturas x WHERE x.maquina_id = m.id AND x.fuera_de_rango = 1
           AND x.fecha > COALESCE((SELECT MAX(y.fecha) FROM lecturas y WHERE y.maquina_id = m.id AND y.fuera_de_rango = 0), '')) AS desde
      FROM maquinas m
      JOIN sectores s ON s.id = m.sector
      JOIN lecturas l ON l.id = (SELECT u.id FROM lecturas u WHERE u.maquina_id = m.id ORDER BY u.fecha DESC, u.id LIMIT 1)
      WHERE m.activo = 1 AND l.fuera_de_rango = 1 ${a?"AND m.sector = ?":""}
      ORDER BY s.orden, m.numero`,...a?[a]:[])).map(t=>{const r=Math.round((Date.parse(o)-Date.parse(sa(t.desde)))/864e5),s=r<=0?"":r===1?" Lleva 1 día así.":` Lleva ${r} días así.`;return{tipo:"temperatura_fuera_de_rango",sector:t.sector,texto:`N° ${t.numero} · ${t.nombre}: ${Ao(t.temperatura)}, fuera de rango (${Yp(t.temp_min,t.temp_max)}) desde el ${xa(t.desde)}.${s} Revisá la máquina y cargá una lectura nueva.`,enlace:`/maquinas?maquina=${t.id}`}})}const fn=e=>e==="1"||e==="true";Pi.get("/lecturas",$("maquinas.ver"),async e=>{const a=e.req.query(),o=we(e.get("usuario"),a.sector);return e.json(await ir(e.env.DB,{sector:o,maquina:a.maquina||null,desde:ce(a.desde,"Desde"),hasta:ce(a.hasta,"Hasta"),fueraDeRango:fn(a.fueraDeRango),conFallas:fn(a.conFallas)}))});Pi.post("/lecturas",$("maquinas.lectura","El estado y la temperatura los carga el sector. Podés reportar una falla o incidencia."),async e=>{const a=await B(e),o=e.get("usuario"),i=e.env.DB,t=W(a.maquinaId,"la máquina",{max:100}),r=await H(i,"SELECT id, sector, nombre, tipo, temp_min, temp_max, activo FROM maquinas WHERE id = ?",t);if(!r)throw Z("No se encontró esa máquina.");if(we(o,r.sector,!0),!r.activo)throw T("Esa máquina está dada de baja. Elegí otra.");const s=yo(a.momento,zp,"El momento de la lectura"),u=yo(a.estado,kp,"El estado de la máquina");let c=null;if(a.temperatura!==void 0&&a.temperatura!==null&&a.temperatura!==""){if(typeof a.temperatura!="number"||!Number.isFinite(a.temperatura))throw T("La temperatura tiene que ser un número.");if(a.temperatura<-60||a.temperatura>300)throw T("Revisá la temperatura: tiene que estar entre −60 °C y 300 °C.");c=Math.round(a.temperatura*10)/10}const p={tempMin:r.temp_min,tempMax:r.temp_max};if((p.tempMin!==null||p.tempMax!==null)&&c===null&&u!=="fuera_de_servicio")throw T("Cargá la temperatura actual: en esta máquina es obligatoria.");const m=de(a.observacion,"La observación",500)??"",b=de(a.mantenimiento,"El mantenimiento",500),h=de(a.mantenimientoPor,"Quién hizo el mantenimiento",120);if(h&&!b)throw T("Contá qué mantenimiento se hizo.");const L=or(a.foto),C=k(),{fecha:j,dia:U}=K();let D=null;L&&(D=`fotos/${C}.${L.extension}`,await Fi(e.env,D,L.datos,L.tipo)),await R(i,`INSERT INTO lecturas (id, maquina_id, usuario_id, fecha, dia, momento, estado, temperatura, fuera_de_rango,
       observacion, mantenimiento, mantenimiento_por, foto_clave)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,C,r.id,o.id,j,U,s,u,c,Gp(p,c),m,b,b?h:null,D).run();const[N]=await ir(i,{ids:[C]});return e.json(N)});Pi.get("/lecturas/:id/foto",$("maquinas.ver"),async e=>{const a=await H(e.env.DB,"SELECT l.foto_clave, m.sector FROM lecturas l JOIN maquinas m ON m.id = l.maquina_id WHERE l.id = ?",e.req.param("id"));if(!a)throw Z("No se encontró esa lectura.");const o=e.get("usuario");if(o.sector&&o.sector!==a.sector)throw te("Solo podés ver y cargar datos de tu sector.");if(!a.foto_clave)throw Z("Esta lectura no tiene foto.");const i=await Hi(e.env,a.foto_clave);if(!i)throw Z("No se encontró la foto.");return e.json({dataUrl:ar(i.datos,i.tipo)})});const Td=new Ae,Jp={rol:"admin",sectores:[],puntos:[]};async function Nd(e,a,o=Jp){const i=b=>pe(o,b),t=Promise.resolve([]),[r,s,u,c,p,E]=await Promise.all([i("caja.operar")?Jl(e,o):t,i("ie.completo")?Dp(e):t,i("compras.pagar")?wp(e):t,i("limpieza.ver")?_d(e,a):t,i("maquinas.ver")?Hp(e,a):t,i("maquinas.ver")?Kp(e,a):t]),m=[...r,...s,...u,...E,...p,...c];return a?m.filter(b=>b.sector===a):m}Td.get("/alertas",async e=>{const a=e.get("usuario"),o=we(a,e.req.query("sector"));return e.json(await Nd(e.env.DB,o,a))});const Da=new Ae;Da.post("/login",async e=>{const a=await B(e),o=W(a.usuario,"el usuario",{max:60}).toLowerCase(),i=W(a.clave,"la contraseña",{max:200,recortar:!1}),t=await H(e.env.DB,`SELECT ${fi}, clave_hash FROM usuarios WHERE usuario = ?`,o),r=await Ht(i,t?.clave_hash??wl)&&!!t;if(!t||!r)throw new aa(401,"credenciales","Usuario o contraseña incorrectos.");if(!t.activo)throw new aa(403,"usuario_inactivo","Este usuario está desactivado. Hablá con el administrador.");const s=bi(t);if(s.rol==="productor"&&!s.sectores.length||s.rol==="vendedor"&&!s.puntos.length)throw new aa(403,"sin_alcance",`Tu usuario no tiene ${s.rol==="productor"?"ningún sector":"ninguna caja"} asignad${s.rol==="productor"?"o":"a"}. Hablá con el administrador.`);const u=await us(e.env.DB,t.id);return e.json({token:u,usuario:s})});Da.use("/yo",Li);Da.get("/yo",async e=>{const a=await H(e.env.DB,`SELECT ${fi} FROM usuarios WHERE id = ?`,e.get("usuario").id);return e.json(bi(a))});Da.use("/logout",Li);Da.post("/logout",async e=>(await Dl(e.env.DB,ls(e)),e.json({ok:!0})));Da.use("/clave",Li);Da.post("/clave",async e=>{const a=await B(e),o=e.get("usuario");if(!vi(o.rol))throw te("Tu contraseña la cambia el administrador.");const i=W(a.actual,"la contraseña actual",{max:200,recortar:!1}),t=W(a.nueva,"la contraseña nueva",{min:0,max:200,recortar:!1});if(/^\s|\s$/.test(t))throw T("La contraseña no puede empezar ni terminar con espacios.");if(t.length<ui)throw T(`La contraseña nueva tiene que tener al menos ${ui} caracteres.`);const r=await H(e.env.DB,"SELECT clave_hash FROM usuarios WHERE id = ?",o.id);if(!r||!await Ht(i,r.clave_hash))throw T("La contraseña actual no es correcta.");if(i===t)throw T("La contraseña nueva tiene que ser distinta de la actual.");await Ho(e.env.DB,"UPDATE usuarios SET clave_hash = ?, debe_cambiar_clave = 0 WHERE id = ?",await gi(t),o.id),await yl(e.env.DB,o.id);const s=await us(e.env.DB,o.id);return e.json({token:s})});const Pe=$("catalogos.editar","Solo el administrador puede hacer esto."),$i=$("productos.editar","Solo el administrador o el supervisor pueden cambiar productos."),hd="El precio de venta y el IVA los define solo el administrador.",Ee=new Ae,xo=e=>e.get("usuario").sector===null&&["1","true"].includes(e.req.query("todos")??"");function Qa(e,a){if(!a.some(o=>e[o]!==void 0))throw T("No hay nada para cambiar.")}const _o=(e,a)=>e&&!a?"desactivar":!e&&a?"activar":"editar",Qp=(e,a)=>e.localeCompare(a,"es",{sensitivity:"base"})===0;function Aa(e,a,o,i,t=""){const r=e.find(s=>s.id!==o&&Qp(s.nombre,a));if(r)throw F("nombre_repetido",r.activo?`Ya hay ${i} «${r.nombre}»${t}.`:`Ya hay ${i} «${r.nombre}»${t}, desactivado. Activalo en vez de crear otro.`)}async function fd(e,a){return(await H(e,"SELECT nombre FROM sectores WHERE id = ?",a))?.nombre??a}function Wi(e){const a=e.filter(([o])=>o);return{where:a.length?`WHERE ${a.map(([,o])=>o).join(" AND ")}`:"",params:a.flatMap(([,,...o])=>o)}}const vd=e=>({id:e.id,nombre:e.nombre,conLotes:!!e.con_lotes,prefijoLote:e.prefijo_lote??null});Ee.get("/sectores",async e=>{const a=await A(e.env.DB,"SELECT id, nombre, con_lotes, prefijo_lote FROM sectores ORDER BY orden");return e.json(a.map(vd))});Ee.patch("/sectores/:id",Pe,async e=>{const a=await B(e),o=e.env.DB,i=await H(o,"SELECT id, nombre, con_lotes, prefijo_lote FROM sectores WHERE id = ?",e.req.param("id"));if(!i)throw Z("No se encontró ese sector.");const t=W(a.nombre,"el nombre",{max:40}),r=await A(o,"SELECT id, nombre, 1 AS activo FROM sectores");Aa(r,t,i.id,"un sector");const s=vd(i),u={...s,nombre:t};return await o.batch([R(o,"UPDATE sectores SET nombre = ? WHERE id = ?",t,i.id),ee(o,{tabla:"sectores",registroId:i.id,accion:"editar",usuarioId:e.get("usuario").id,antes:s,despues:u})]),e.json(u)});const Xi=e=>({id:e.id,sector:e.sector,nombre:e.nombre,unidad:e.unidad,activo:!!e.activo,categoriaId:e.categoria_id,subcategoria:e.subcategoria,sinStock:!!e.sin_stock,precioVenta:e.precio_venta,precioComedor:e.precio_comedor,imagen:e.imagen_clave,iva:e.iva,codigo:e.codigo,tipo:e.tipo}),mi="p.id, p.sector, p.nombre, p.unidad, p.activo, p.categoria_id, p.precio_venta, p.precio_comedor, p.imagen_clave, p.iva, p.codigo, p.tipo, p.subcategoria, p.sin_stock";function Ei(e){if(e==null||typeof e=="string"&&!e.trim())return null;const a=typeof e=="string"&&/^[\d.\s]+$/.test(e.trim())?Number(e.replace(/[.\s]/g,"")):e;return Do(a,"El precio de venta",{max:1e9})}function bd(e){const a=typeof e=="string"?Number(e):e;if(!Su.includes(a))throw T("El IVA tiene que ser 10, 5 o 0 (exenta).");return a}async function gd(e,a,o){if(a==null||a==="")return(o==="materia_prima"?await H(e,"SELECT id FROM categorias WHERE id = ? AND activo = 1",Ru):null)?.id??(await H(e,"SELECT id FROM categorias WHERE sistema = 1 ORDER BY orden LIMIT 1"))?.id??null;const i=W(a,"la categoría",{max:100}),t=await H(e,"SELECT id, nombre, activo FROM categorias WHERE id = ?",i);if(!t)throw T("Esa categoría no existe. Recargá la página y probá de nuevo.");return t.id}function Ld(e){if(!Lu.includes(e))throw T("El tipo de producto no es válido.");return e}async function Bi(e,a){const o=await H(e,`SELECT ${mi} FROM productos p WHERE p.id = ?`,a);if(!o)throw Z("No se encontró ese producto.");return o}async function Rd(e,a,o,i,t){if(o==="elaborado"){const s=await A(e,`SELECT ${mi} FROM productos p WHERE p.sector = ? AND p.tipo = 'elaborado'`,a);return Aa(s,i,t,"un producto",` en ${await fd(e,a)}`)}const r=await A(e,`SELECT ${mi} FROM productos p WHERE p.tipo <> 'elaborado'`);Aa(r,i,t,"un producto"," entre lo que se compra")}Ee.get("/productos",async e=>{const a=we(e.get("usuario"),e.req.query("sector")),o=a?Si("p",a):{sql:"",params:[]};a&&e.req.query("materiaPrima")==="todas"&&(o.sql=`(${o.sql} OR p.tipo = 'materia_prima')`);const i=Wi([[a!==null,o.sql,...o.params],[!xo(e),"p.activo = 1"]]),t=await A(e.env.DB,`SELECT ${mi} FROM productos p JOIN sectores s ON s.id = p.sector ${i.where}
      ORDER BY s.orden, p.orden, p.nombre`,...i.params);return e.json(t.map(Xi))});async function Sd(e,a,o){if(a.codigo){const i=await H(e,"SELECT nombre FROM productos WHERE trim(codigo) = ? COLLATE NOCASE AND id <> ? LIMIT 1",a.codigo,a.id);if(i)throw F("codigo_producto_repetido",`El código «${a.codigo}» ya lo usa «${i.nombre}».`)}try{await e.batch(o)}catch(i){throw i instanceof Error&&i.message.includes("CODIGO_PRODUCTO_REPETIDO")?F("codigo_producto_repetido","Otro producto ya usa ese código. Elegí otro o dejalo vacío."):i}}Ee.post("/productos",$i,async e=>{const a=await B(e),o=e.env.DB,i=we(e.get("usuario"),a.sector,!0),t=W(a.nombre,"el nombre del producto",{max:100}),r=de(a.unidad,"La unidad",30)??"unidades",s=a.tipo===void 0?"elaborado":Ld(a.tipo);await Rd(o,i,s,t,null);const u=await gd(o,a.categoriaId,s),c=Ei(a.precioVenta),p=Ei(a.precioComedor),E=a.iva===void 0?10:bd(a.iva);if((c!==null||p!==null)&&!ps(e.get("usuario"),"catalogos.editar"))throw te(hd);const m=de(a.codigo,"El código",30)??"",b=de(a.subcategoria,"La subcategoría",60)??"",h=a.sinStock===void 0?!1:Me(a.sinStock,"sin stock"),L={id:k(),sector:i,nombre:t,unidad:r,activo:!0,categoriaId:u,subcategoria:b,sinStock:h,precioVenta:c,precioComedor:p,imagen:null,iva:E,codigo:m,tipo:s};return await Sd(o,L,[R(o,`INSERT INTO productos (id, sector, nombre, unidad, activo, categoria_id, subcategoria, sin_stock, precio_venta, precio_comedor, iva, codigo, tipo, orden)
       VALUES (?, ?, ?, ?, 1, ?, ?, ?, ?, ?, ?, ?, ?, (SELECT COALESCE(MAX(orden), -1) + 1 FROM productos WHERE sector = ?))`,L.id,i,t,r,u,b,h?1:0,c,p,E,m,s,i),ee(o,{tabla:"productos",registroId:L.id,accion:"crear",usuarioId:e.get("usuario").id,despues:L})]),e.json(L)});Ee.patch("/productos/:id",$i,async e=>{const a=await B(e),o=e.env.DB;Qa(a,["nombre","unidad","activo","categoriaId","subcategoria","sinStock","precioVenta","precioComedor","iva","codigo","tipo"]);const i=Xi(await Bi(o,e.req.param("id"))),t={...i};if(a.nombre!==void 0&&(t.nombre=W(a.nombre,"el nombre del producto",{max:100})),a.unidad!==void 0&&(t.unidad=W(a.unidad,"la unidad",{max:30})),a.activo!==void 0&&(t.activo=Me(a.activo,"activo")),a.categoriaId!==void 0&&(t.categoriaId=await gd(o,a.categoriaId)),a.precioVenta!==void 0&&(t.precioVenta=Ei(a.precioVenta)),a.precioComedor!==void 0&&(t.precioComedor=Ei(a.precioComedor)),a.iva!==void 0&&(t.iva=bd(a.iva)),a.codigo!==void 0&&(t.codigo=de(a.codigo,"El código",30)??""),a.tipo!==void 0&&(t.tipo=Ld(a.tipo)),a.subcategoria!==void 0&&(t.subcategoria=de(a.subcategoria,"La subcategoría",60)??""),a.sinStock!==void 0&&(t.sinStock=Me(a.sinStock,"sin stock")),(t.precioVenta!==i.precioVenta||t.precioComedor!==i.precioComedor||t.iva!==i.iva)&&!ps(e.get("usuario"),"catalogos.editar"))throw te(hd);if(t.sinStock&&!i.sinStock&&(await H(o,"SELECT COUNT(*) AS n FROM (SELECT deposito_id FROM movimientos WHERE producto_id = ? GROUP BY deposito_id HAVING SUM(cantidad) <> 0)",i.id))?.n)throw F("producto_con_stock",`${i.nombre} todavía tiene stock en algún depósito. Dejalo en 0 antes de marcarlo «sin stock».`);return(t.nombre!==i.nombre||t.tipo!==i.tipo)&&await Rd(o,i.sector,t.tipo,t.nombre,i.id),await Sd(o,t,[R(o,`UPDATE productos SET nombre = ?, unidad = ?, activo = ?, categoria_id = ?, subcategoria = ?, sin_stock = ?, precio_venta = ?, precio_comedor = ?, iva = ?,
              codigo = ?, tipo = ? WHERE id = ?`,t.nombre,t.unidad,t.activo,t.categoriaId,t.subcategoria,t.sinStock?1:0,t.precioVenta,t.precioComedor,t.iva,t.codigo,t.tipo,i.id),ee(o,{tabla:"productos",registroId:i.id,accion:_o(i.activo,t.activo),usuarioId:e.get("usuario").id,antes:i,despues:t})]),e.json(t)});Ee.put("/productos/:id/imagen",$i,async e=>{const a=e.env.DB,o=await Bi(a,e.req.param("id")),i=or((await B(e)).foto);if(!i)throw T("Elegí una foto.");const t=`fotos/productos/${o.id}-${k()}.${i.extension}`;return await Fi(e.env,t,i.datos,i.tipo),await a.batch([R(a,"UPDATE productos SET imagen_clave = ? WHERE id = ?",t,o.id),ee(a,{tabla:"productos",registroId:o.id,accion:"editar",usuarioId:e.get("usuario").id,antes:{imagen:o.imagen_clave?"con foto":"sin foto"},despues:{imagen:"foto nueva"}})]),e.json(Xi({...o,imagen_clave:t}))});Ee.delete("/productos/:id/imagen",$i,async e=>{const a=e.env.DB,o=await Bi(a,e.req.param("id"));return o.imagen_clave&&await a.batch([R(a,"UPDATE productos SET imagen_clave = NULL WHERE id = ?",o.id),ee(a,{tabla:"productos",registroId:o.id,accion:"editar",usuarioId:e.get("usuario").id,antes:{imagen:"con foto"},despues:{imagen:"sin foto"}})]),e.json(Xi({...o,imagen_clave:null}))});Ee.get("/productos/:id/imagen",async e=>{const a=await Bi(e.env.DB,e.req.param("id"));if(!a.imagen_clave)throw Z("Este producto no tiene foto.");const o=await Hi(e.env,a.imagen_clave);if(!o)throw Z("No se encontró la foto.");return e.json({dataUrl:ar(o.datos,o.tipo)})});const Zp=Object.keys(Iu),Od=e=>({id:e.id,sector:e.sector,numero:e.numero,nombre:e.nombre,tipo:e.tipo,tempMin:e.temp_min,tempMax:e.temp_max,activo:!!e.activo}),Id="m.id, m.sector, m.numero, m.nombre, m.tipo, m.temp_min, m.temp_max, m.activo";function Ad(e){if(typeof e!="string"||!Zp.includes(e))throw T("Elegí el tipo de máquina.");return e}function vn(e,a){if(e==null||e==="")return null;if(typeof e!="number"||!Number.isFinite(e))throw T(`${a} tiene que ser un número.`);if(e<-60||e>300)throw T(`${a} tiene que estar entre -60 °C y 300 °C.`);return Math.round(e*10)/10}function wd(e,a,o){if(e==="otra")return{tempMin:null,tempMax:null};const i=vn(a,"La temperatura mínima"),t=vn(o,"La temperatura máxima");if(i===null&&t===null)throw T("Indicá la temperatura mínima, la máxima o las dos. Si la máquina no controla temperatura, elegí el tipo «Otra».");if(i!==null&&t!==null&&i>t)throw T("La temperatura mínima no puede ser mayor que la máxima.");return{tempMin:i,tempMax:t}}const Cd=e=>Do(e,"El N° de máquina",{min:1,max:999});async function em(e,a){const o=await H(e,`SELECT ${Id} FROM maquinas m WHERE m.id = ?`,a);if(!o)throw Z("No se encontró esa máquina.");return o}async function Dd(e,a,o,i){const t=await H(e,"SELECT nombre FROM maquinas WHERE sector = ? AND numero = ? AND activo = 1 AND id <> ?",a,o,i??"");if(t)throw F("numero_repetido",`Ya hay una máquina con el N° ${o} en ${await fd(e,a)} (${t.nombre}). Usá otro número.`)}Ee.get("/maquinas",async e=>{const a=we(e.get("usuario"),e.req.query("sector")),o=Wi([[a!==null,"m.sector = ?",a],[!xo(e),"m.activo = 1"]]),i=await A(e.env.DB,`SELECT ${Id} FROM maquinas m JOIN sectores s ON s.id = m.sector ${o.where}
      ORDER BY s.orden, m.numero, m.nombre`,...o.params);return e.json(i.map(Od))});Ee.post("/maquinas",Pe,ma,async e=>{const a=await B(e),o=e.env.DB,i=we(e.get("usuario"),a.sector,!0),t=W(a.nombre,"el nombre de la máquina",{max:80}),r=Ad(a.tipo),s=wd(r,a.tempMin,a.tempMax),u=a.numero===void 0||a.numero===null||a.numero===""?(await H(o,"SELECT COALESCE(MAX(numero), 0) + 1 AS n FROM maquinas WHERE sector = ?",i)).n:Cd(a.numero);await Dd(o,i,u,null);const c={id:k(),sector:i,numero:u,nombre:t,tipo:r,...s,activo:!0};return await o.batch([R(o,"INSERT INTO maquinas (id, sector, numero, nombre, tipo, temp_min, temp_max, activo) VALUES (?, ?, ?, ?, ?, ?, ?, 1)",c.id,i,u,t,r,s.tempMin,s.tempMax),ee(o,{tabla:"maquinas",registroId:c.id,accion:"crear",usuarioId:e.get("usuario").id,despues:c})]),e.json(c)});Ee.patch("/maquinas/:id",Pe,async e=>{const a=await B(e),o=e.env.DB;Qa(a,["numero","nombre","tipo","tempMin","tempMax","activo"]);const i=Od(await em(o,e.req.param("id"))),t={...i};if(a.numero!==void 0&&(t.numero=Cd(a.numero)),a.nombre!==void 0&&(t.nombre=W(a.nombre,"el nombre de la máquina",{max:80})),a.tipo!==void 0&&(t.tipo=Ad(a.tipo)),a.activo!==void 0&&(t.activo=Me(a.activo,"activo")),t.activo!==i.activo&&!Ft(e.get("usuario")))throw te("Desactivar o reactivar una máquina lo hace solo el usuario Dev.");return Object.assign(t,wd(t.tipo,a.tempMin!==void 0?a.tempMin:i.tempMin,a.tempMax!==void 0?a.tempMax:i.tempMax)),t.activo&&(t.numero!==i.numero||!i.activo)&&await Dd(o,i.sector,t.numero,i.id),await o.batch([R(o,"UPDATE maquinas SET numero = ?, nombre = ?, tipo = ?, temp_min = ?, temp_max = ?, activo = ? WHERE id = ?",t.numero,t.nombre,t.tipo,t.tempMin,t.tempMax,t.activo,i.id),ee(o,{tabla:"maquinas",registroId:i.id,accion:_o(i.activo,t.activo),usuarioId:e.get("usuario").id,antes:i,despues:t})]),e.json(t)});const yd=e=>({id:e.id,areaId:e.area_id,nombre:e.nombre,pideNumero:!!e.pide_numero,activo:!!e.activo});async function Ud(e,a){const o=Wi([[!!a.id,"a.id = ?",a.id??null],[!!a.sector,"a.id IN (SELECT area_id FROM areas_sectores WHERE sector = ?)",a.sector??null],[!a.todos,"a.activo = 1"]]),i=await A(e,`SELECT a.id, a.nombre, a.codigo, a.activo, a.frecuencia_dias FROM areas_limpieza a ${o.where} ORDER BY a.orden, a.nombre`,...o.params);if(!i.length)return[];const t=i.map(u=>u.id),r=await ve(e,t,u=>`SELECT x.area_id, x.sector FROM areas_sectores x JOIN sectores s ON s.id = x.sector
             WHERE x.area_id IN (${u}) ORDER BY s.orden`),s=await ve(e,t,u=>`SELECT id, area_id, nombre, pide_numero, activo, orden FROM tareas_limpieza WHERE area_id IN (${u})`);return s.sort((u,c)=>u.orden-c.orden||u.nombre.localeCompare(c.nombre,"es")),i.map(u=>({id:u.id,nombre:u.nombre,codigo:u.codigo,activo:!!u.activo,frecuenciaDias:u.frecuencia_dias,sectores:r.filter(c=>c.area_id===u.id).map(c=>c.sector),tareas:s.filter(c=>c.area_id===u.id&&(a.todos||c.activo)).map(yd)}))}async function Md(e,a){const[o]=await Ud(e,{id:a,todos:!0});if(!o)throw Z("No se encontró esa área de limpieza.");return o}function qd(e){if(!Array.isArray(e)||e.length===0)throw T("Elegí al menos un sector que cargue esta área.");if(!e.every(po))throw T("Sector desconocido.");return Sa.filter(a=>e.includes(a))}async function jd(e,a,o){const i=await A(e,"SELECT id, nombre, codigo, activo, frecuencia_dias FROM areas_limpieza");Aa(i,a,o,"un área")}const Fd=(e,a,o)=>[R(e,"DELETE FROM areas_sectores WHERE area_id = ?",a),...o.map(i=>R(e,"INSERT INTO areas_sectores (area_id, sector) VALUES (?, ?)",a,i))];Ee.get("/areas",async e=>{const a=we(e.get("usuario"),e.req.query("sector"));return e.json(await Ud(e.env.DB,{sector:a,todos:xo(e)}))});Ee.post("/areas",Pe,async e=>{const a=await B(e),o=e.env.DB,i=W(a.nombre,"el nombre del área",{max:80}),t=de(a.codigo,"El código",30)??"",r=qd(a.sectores);await jd(o,i,null);const s={id:k(),nombre:i,codigo:t,sectores:r,activo:!0,frecuenciaDias:null,tareas:[]};return await o.batch([R(o,`INSERT INTO areas_limpieza (id, nombre, codigo, activo, orden)
       VALUES (?, ?, ?, 1, (SELECT COALESCE(MAX(orden), -1) + 1 FROM areas_limpieza))`,s.id,i,t),...Fd(o,s.id,r),ee(o,{tabla:"areas_limpieza",registroId:s.id,accion:"crear",usuarioId:e.get("usuario").id,despues:s})]),e.json(s)});Ee.patch("/areas/:id",Pe,async e=>{const a=await B(e),o=e.env.DB;Qa(a,["nombre","codigo","sectores","activo","frecuenciaDias"]);const i=await Md(o,e.req.param("id")),{tareas:t,...r}=i,s={...r};return a.nombre!==void 0&&(s.nombre=W(a.nombre,"el nombre del área",{max:80})),a.codigo!==void 0&&(s.codigo=de(a.codigo,"El código",30)??""),a.sectores!==void 0&&(s.sectores=qd(a.sectores)),a.activo!==void 0&&(s.activo=Me(a.activo,"activo")),a.frecuenciaDias!==void 0&&(s.frecuenciaDias=a.frecuenciaDias===null?null:Do(a.frecuenciaDias,"La frecuencia de limpieza",{min:1,max:365})),s.nombre!==r.nombre&&await jd(o,s.nombre,r.id),await o.batch([R(o,"UPDATE areas_limpieza SET nombre = ?, codigo = ?, activo = ?, frecuencia_dias = ? WHERE id = ?",s.nombre,s.codigo,s.activo,s.frecuenciaDias,r.id),...a.sectores!==void 0?Fd(o,r.id,s.sectores):[],ee(o,{tabla:"areas_limpieza",registroId:r.id,accion:_o(r.activo,s.activo),usuarioId:e.get("usuario").id,antes:r,despues:s})]),e.json({...s,tareas:t})});async function am(e,a){const o=await H(e,"SELECT id, area_id, nombre, pide_numero, activo FROM tareas_limpieza WHERE id = ?",a);if(!o)throw Z("No se encontró esa tarea de limpieza.");return o}async function Hd(e,a,o,i){const t=await A(e,"SELECT id, area_id, nombre, pide_numero, activo FROM tareas_limpieza WHERE area_id = ?",a);Aa(t,o,i,"una tarea"," en esta área")}Ee.post("/areas/:id/tareas",Pe,async e=>{const a=await B(e),o=e.env.DB,i=await Md(o,e.req.param("id")),t=W(a.nombre,"el nombre de la tarea",{max:100}),r=a.pideNumero===void 0||a.pideNumero===null?!1:Me(a.pideNumero,"pideNumero");await Hd(o,i.id,t,null);const s={id:k(),areaId:i.id,nombre:t,pideNumero:r,activo:!0};return await o.batch([R(o,`INSERT INTO tareas_limpieza (id, area_id, nombre, pide_numero, activo, orden)
       VALUES (?, ?, ?, ?, 1, (SELECT COALESCE(MAX(orden), -1) + 1 FROM tareas_limpieza WHERE area_id = ?))`,s.id,i.id,t,r,i.id),ee(o,{tabla:"tareas_limpieza",registroId:s.id,accion:"crear",usuarioId:e.get("usuario").id,despues:s})]),e.json(s)});Ee.patch("/tareas/:id",Pe,async e=>{const a=await B(e),o=e.env.DB;Qa(a,["nombre","pideNumero","activo"]);const i=yd(await am(o,e.req.param("id"))),t={...i};return a.nombre!==void 0&&(t.nombre=W(a.nombre,"el nombre de la tarea",{max:100})),a.pideNumero!==void 0&&(t.pideNumero=Me(a.pideNumero,"pideNumero")),a.activo!==void 0&&(t.activo=Me(a.activo,"activo")),t.nombre!==i.nombre&&await Hd(o,i.areaId,t.nombre,i.id),await o.batch([R(o,"UPDATE tareas_limpieza SET nombre = ?, pide_numero = ?, activo = ? WHERE id = ?",t.nombre,t.pideNumero,t.activo,i.id),ee(o,{tabla:"tareas_limpieza",registroId:i.id,accion:_o(i.activo,t.activo),usuarioId:e.get("usuario").id,antes:i,despues:t})]),e.json(t)});const tr=e=>({id:e.id,nombre:e.nombre,activo:!!e.activo});async function Pd(e,a,o){Aa(await A(e,"SELECT id, nombre, activo FROM sucursales"),a,o,"una sucursal")}Ee.get("/sucursales",async e=>{const a=Wi([[!xo(e),"activo = 1"]]),o=await A(e.env.DB,`SELECT id, nombre, activo FROM sucursales ${a.where}`,...a.params);return o.sort((i,t)=>i.nombre.localeCompare(t.nombre,"es")),e.json(o.map(tr))});Ee.post("/sucursales",Pe,ma,async e=>{const a=await B(e),o=e.env.DB,i=W(a.nombre,"el nombre de la sucursal",{max:80});await Pd(o,i,null);const t={id:k(),nombre:i,activo:!0};return await o.batch([R(o,"INSERT INTO sucursales (id, nombre, activo) VALUES (?, ?, 1)",t.id,i),ee(o,{tabla:"sucursales",registroId:t.id,accion:"crear",usuarioId:e.get("usuario").id,despues:t})]),e.json(t)});Ee.patch("/sucursales/:id",Pe,async e=>{const a=await B(e),o=e.env.DB;Qa(a,["nombre","activo"]);const i=await H(o,"SELECT id, nombre, activo FROM sucursales WHERE id = ?",e.req.param("id"));if(!i)throw Z("No se encontró esa sucursal.");const t=tr(i),r={...t};if(a.nombre!==void 0&&(r.nombre=W(a.nombre,"el nombre de la sucursal",{max:80})),a.activo!==void 0&&(r.activo=Me(a.activo,"activo")),r.activo!==t.activo&&!Ft(e.get("usuario")))throw te("Esto lo hace solo el usuario Dev.");return r.nombre!==t.nombre&&await Pd(o,r.nombre,t.id),await o.batch([R(o,"UPDATE sucursales SET nombre = ?, activo = ? WHERE id = ?",r.nombre,r.activo,t.id),ee(o,{tabla:"sucursales",registroId:t.id,accion:_o(t.activo,r.activo),usuarioId:e.get("usuario").id,antes:t,despues:r})]),e.json(r)});Ee.delete("/sucursales/:id",Pe,ma,async e=>{const a=e.env.DB,o=await H(a,"SELECT id, nombre, activo FROM sucursales WHERE id = ?",e.req.param("id"));if(!o)throw Z("No se encontró esa sucursal.");const i=await H(a,"SELECT COUNT(*) AS n FROM movimientos WHERE sucursal_id = ?",o.id);return await a.batch([i?.n?R(a,"UPDATE sucursales SET activo = 0 WHERE id = ?",o.id):R(a,"DELETE FROM sucursales WHERE id = ?",o.id),ee(a,{tabla:"sucursales",registroId:o.id,accion:"borrar",usuarioId:e.get("usuario").id,antes:tr(o)})]),e.json({ok:!0})});const om="id, nombre, descripcion, sistema, activo, tipo";async function $d(e,a,o){Aa(await A(e,`SELECT ${om} FROM depositos WHERE borrado_en IS NULL`),a,o,"un depósito")}async function _i(e,a){const o=(await Bt(e)).find(i=>i.id===a);if(!o)throw Z("No se encontró ese depósito.");return o}async function Wd(e,a,o=null){if(a===null||a==="")return null;const i=W(a,"la máquina",{max:100}),t=await H(e,"SELECT id, activo, nombre, tipo FROM maquinas WHERE id = ?",i);if(!t)throw T("Esa máquina no existe. Recargá la página y probá de nuevo.");if(t.id===o)return t.id;if(!t.activo)throw T(`La máquina ${t.nombre} está desactivada. Elegí otra.`);if(!Ou.includes(t.tipo))throw T(`${t.nombre} no guarda mercadería en frío. Elegí una heladera, un freezer o una cámara.`);return t.id}async function im(e,a){if(!Array.isArray(a)||a.some(t=>typeof t!="string"))throw T("Las categorías no son válidas.");const o=[...new Set(a)];if(o.length>200)throw T("Las categorías no son válidas.");if((await ve(e,o,t=>`SELECT id FROM categorias WHERE id IN (${t})`)).length!==o.length)throw T("Alguna categoría ya no existe. Recargá la página y probá de nuevo.");return o}Ee.get("/depositos",async e=>e.json(await Bt(e.env.DB)));Ee.post("/depositos",Pe,ma,async e=>{const a=await B(e),o=e.env.DB,i=W(a.nombre,"el nombre del depósito",{max:60}),t=de(a.descripcion,"La descripción",200)??"",r=a.maquinaId===void 0?null:await Wd(o,a.maquinaId);await $d(o,i,null);const s=k();return await o.batch([R(o,`INSERT INTO depositos (id, nombre, descripcion, sistema, activo, orden, tipo, maquina_id)
       VALUES (?, ?, ?, 0, 1, (SELECT COALESCE(MAX(orden), 0) + 1 FROM depositos WHERE tipo = 'almacen' AND id <> 'materia_prima'), 'almacen', ?)`,s,i,t,r),ee(o,{tabla:"depositos",registroId:s,accion:"crear",usuarioId:e.get("usuario").id,despues:{id:s,nombre:i,descripcion:t,tipo:"almacen",maquinaId:r}})]),e.json(await _i(o,s))});Ee.patch("/depositos/:id",Pe,async e=>{const a=await B(e),o=e.env.DB;Qa(a,["nombre","descripcion","maquinaId","categorias"]);const i=await _i(o,e.req.param("id"));let t=i.nombre,r=i.descripcion,s=i.maquina?.id??null,u=i.categorias;if(a.nombre!==void 0&&(t=W(a.nombre,"el nombre del depósito",{max:60})),a.descripcion!==void 0&&(r=de(a.descripcion,"La descripción",200)??""),a.maquinaId!==void 0){if(i.tipo!=="almacen")throw T("Solo a un depósito frío se le vincula una máquina.");s=await Wd(o,a.maquinaId,i.maquina?.id??null)}if(a.categorias!==void 0){if(i.tipo!=="venta")throw T("Las categorías se eligen solo en los depósitos de venta directa.");u=await im(o,a.categorias)}t!==i.nombre&&await $d(o,t,i.id);const c=p=>p;return await o.batch([R(o,"UPDATE depositos SET nombre = ?, descripcion = ?, maquina_id = ? WHERE id = ?",t,r,s,i.id),...a.categorias===void 0?[]:[R(o,"DELETE FROM deposito_categorias WHERE deposito_id = ?",i.id),...u.map(p=>R(o,"INSERT INTO deposito_categorias (deposito_id, categoria_id) VALUES (?, ?)",i.id,p))],ee(o,{tabla:"depositos",registroId:i.id,accion:"editar",usuarioId:e.get("usuario").id,antes:c({nombre:i.nombre,descripcion:i.descripcion,maquinaId:i.maquina?.id??null,categorias:i.categorias}),despues:c({nombre:t,descripcion:r,maquinaId:s,categorias:u})})]),e.json(await _i(o,i.id))});Ee.delete("/depositos/:id",Pe,ma,async e=>{const a=e.env.DB,o=await _i(a,e.req.param("id"));if(o.sistema||o.tipo!=="almacen")throw F("deposito_del_sistema",`«${o.nombre}» es un depósito fijo: se le puede cambiar el nombre, pero no se borra.`);if(!(await H(a,"SELECT COUNT(*) AS n FROM depositos WHERE tipo = 'almacen' AND sistema = 0 AND borrado_en IS NULL AND id <> ?",o.id))?.n)throw F("ultimo_almacen",`«${o.nombre}» es el único depósito frío para guardar producción: creá otro antes de borrarlo.`);if((await H(a,"SELECT COUNT(*) AS n FROM (SELECT producto_id FROM movimientos WHERE deposito_id = ? GROUP BY producto_id, lote HAVING SUM(cantidad) <> 0)",o.id))?.n)throw F("deposito_con_stock",`«${o.nombre}» todavía tiene stock. Pasalo a otro depósito con «Transferir» antes de borrarlo.`);const r=await H(a,"SELECT (SELECT COUNT(*) FROM movimientos WHERE deposito_id = ?) + (SELECT COUNT(*) FROM produccion_items WHERE deposito_id = ?) AS n",o.id,o.id);return await a.batch([r?.n?R(a,"UPDATE depositos SET activo = 0, borrado_en = ? WHERE id = ?",new Date().toISOString(),o.id):R(a,"DELETE FROM depositos WHERE id = ?",o.id),ee(a,{tabla:"depositos",registroId:o.id,accion:"borrar",usuarioId:e.get("usuario").id,antes:{id:o.id,nombre:o.nombre,descripcion:o.descripcion,tipo:o.tipo,maquinaId:o.maquina?.id??null}})]),e.json({ok:!0})});async function Xd(e,a){const o=await A(e,`SELECT id, nombre, activo, sistema FROM categorias ${a?"":"WHERE activo = 1"} ORDER BY orden, nombre`),i=await A(e,"SELECT x.categoria_id, x.sector FROM categorias_sectores x JOIN sectores s ON s.id = x.sector ORDER BY s.orden");return o.map(t=>({id:t.id,nombre:t.nombre,activo:!!t.activo,sistema:!!t.sistema,sectores:i.filter(r=>r.categoria_id===t.id).map(r=>r.sector)}))}function Bd(e){if(e==null)return[];if(!Array.isArray(e))throw T("Los sectores deben ser una lista.");if(!e.every(po))throw T("Sector desconocido.");return Sa.filter(a=>e.includes(a))}const xd=(e,a,o)=>[R(e,"DELETE FROM categorias_sectores WHERE categoria_id = ?",a),...o.map(i=>R(e,"INSERT INTO categorias_sectores (categoria_id, sector) VALUES (?, ?)",a,i))];async function Vd(e,a,o){Aa(await A(e,"SELECT id, nombre, activo, sistema FROM categorias"),a,o,"una categoría")}Ee.get("/categorias",async e=>e.json(await Xd(e.env.DB,xo(e))));Ee.post("/categorias",Pe,async e=>{const a=await B(e),o=e.env.DB,i=W(a.nombre,"el nombre de la categoría",{max:60});await Vd(o,i,null);const t=Bd(a.sectores),r={id:k(),nombre:i,activo:!0,sectores:t,sistema:!1};return await o.batch([R(o,"INSERT INTO categorias (id, nombre, activo, orden) VALUES (?, ?, 1, (SELECT COALESCE(MAX(orden), -1) + 1 FROM categorias WHERE sistema = 0))",r.id,i),...xd(o,r.id,t),R(o,"INSERT INTO deposito_categorias (deposito_id, categoria_id) SELECT id, ? FROM depositos WHERE id = 'venta'",r.id),ee(o,{tabla:"categorias",registroId:r.id,accion:"crear",usuarioId:e.get("usuario").id,despues:r})]),e.json(r)});Ee.patch("/categorias/:id",Pe,async e=>{const a=await B(e),o=e.env.DB;Qa(a,["nombre","activo","sectores"]);const i=(await Xd(o,!0)).find(r=>r.id===e.req.param("id"));if(!i)throw Z("No se encontró esa categoría.");const t={...i};if(a.nombre!==void 0&&(t.nombre=W(a.nombre,"el nombre de la categoría",{max:60})),a.activo!==void 0&&(t.activo=Me(a.activo,"activo")),i.sistema&&!t.activo)throw F("categoria_del_sistema",`«${i.nombre}» es la categoría de los productos que no entran en ninguna otra: no se desactiva.`);return a.sectores!==void 0&&(t.sectores=Bd(a.sectores)),t.nombre!==i.nombre&&await Vd(o,t.nombre,i.id),await o.batch([R(o,"UPDATE categorias SET nombre = ?, activo = ? WHERE id = ?",t.nombre,t.activo,i.id),...a.sectores!==void 0?xd(o,i.id,t.sectores):[],ee(o,{tabla:"categorias",registroId:i.id,accion:_o(i.activo,t.activo),usuarioId:e.get("usuario").id,antes:i,despues:t})]),e.json(t)});const Za=$("datos.gestionar","Solo el administrador puede hacer esto."),ya=new Ae,tm=["correoReportes","urlPublica"],bn=5;async function rr(e){const a=await A(e,"SELECT clave, valor FROM configuracion"),o=i=>a.find(t=>t.clave===i)?.valor??"";return{correoReportes:o("correoReportes"),urlPublica:o("urlPublica")}}const rm=/^[^\s@,;<>()"']+@[^\s@,;<>()"']+\.[^\s@,;<>()"']{2,}$/;function nm(e){if(e==null)return"";if(typeof e!="string")throw T("El correo de reportes no es válido.");const a=e.split(/[\s,;]+/).map(o=>o.trim().toLowerCase()).filter(Boolean);if(a.length>bn)throw T(`Cargá hasta ${bn} correos.`);for(const o of a)if(o.length>120||!rm.test(o))throw T(`Revisá el correo «${o}»: tiene que ser como nombre@dominio.com.`);return[...new Set(a)].join(", ")}function sm(e){if(e==null)return"";if(typeof e!="string")throw T("La dirección pública no es válida.");const a=e.trim();if(!a)return"";let o;try{o=new URL(a)}catch{throw T("Revisá la dirección pública: tiene que empezar con https:// (por ejemplo https://chipatia.com).")}if(o.protocol!=="https:"&&o.protocol!=="http:")throw T("Revisá la dirección pública: tiene que empezar con https:// (por ejemplo https://chipatia.com).");if(o.username||o.password)throw T("La dirección pública no puede llevar usuario ni contraseña.");const i=`${o.origin}${o.pathname}`.replace(/\/+$/,"");if(i.length>300)throw T("La dirección pública es demasiado larga.");return i}ya.get("/config",Za,async e=>e.json(await rr(e.env.DB)));ya.patch("/config",Za,async e=>{const a=await B(e),o=e.env.DB,i=await rr(o),t={...i};"correoReportes"in a&&(t.correoReportes=nm(a.correoReportes)),"urlPublica"in a&&(t.urlPublica=sm(a.urlPublica));const r=tm.filter(s=>t[s]!==i[s]);return r.length&&await o.batch(r.flatMap(s=>[R(o,"INSERT INTO configuracion (clave, valor) VALUES (?, ?) ON CONFLICT (clave) DO UPDATE SET valor = excluded.valor",s,t[s]),ee(o,{tabla:"configuracion",registroId:s,accion:"editar",usuarioId:e.get("usuario").id,antes:{[s]:i[s]},despues:{[s]:t[s]}})])),e.json(t)});const Tt=["sectores","usuarios","categorias","categorias_sectores","productos","maquinas","areas_limpieza","areas_sectores","tareas_limpieza","sucursales","depositos","deposito_categorias","lotes_mp","producciones","produccion_items","lotes_chipa","lote_mp_usos","movimientos","lecturas","incidencias","limpiezas","limpieza_marcas","proveedores","lotes_proveedor","compras","compra_items","pagos_proveedor","cajas","caja_movimientos","arqueos","ventas","venta_items","venta_pagos","facturas","gastos_fijos","ie_movimientos","auditoria","copias","configuracion","archivos"],dm=new Set(["sesiones"]),gn={usuarios:["clave_hash"],archivos:["datos"]};async function cm(e){let a=[];try{a=(await A(e,`SELECT name FROM sqlite_master WHERE type = 'table'
         AND name NOT LIKE 'sqlite\\_%' ESCAPE '\\' AND name NOT LIKE '\\_cf\\_%' ESCAPE '\\' AND name NOT LIKE 'd1\\_%' ESCAPE '\\'`)).map(t=>t.name)}catch{}const o=a.filter(t=>!Tt.includes(t)).sort();return[...a.length?Tt.filter(t=>a.includes(t)):Tt,...o].filter(t=>!dm.has(t)&&/^[a-z0-9_]+$/i.test(t))}const Ln=8;async function um(e,a){const o=Object.fromEntries(a.map(i=>[i,[]]));try{const i=await A(e,`SELECT m.name AS tabla, p.name AS columna FROM sqlite_master m JOIN pragma_table_info(m.name) p
        WHERE m.type = 'table' ORDER BY m.name, p.cid`),t=r=>i.filter(s=>s.tabla===r&&!(gn[r]??[]).includes(s.columna)).map(s=>s.columna);if(a.some(r=>!t(r).length||t(r).some(s=>!/^[a-z0-9_]+$/i.test(s))))throw new Error("columnas desconocidas");for(let r=0;r<a.length;r+=Ln){const s=a.slice(r,r+Ln),u=s.map((p,E)=>`SELECT ${E} AS o, rowid AS r, json_object(${t(p).map(m=>`'${m}', "${m}"`).join(", ")}) AS f FROM "${p}"`),c=await A(e,`SELECT o, f FROM (${u.join(" UNION ALL ")}) ORDER BY o, r`);for(const p of c)o[s[p.o]].push(JSON.parse(p.f))}return o}catch{for(const i of a){const t=await A(e,`SELECT * FROM "${i}" ORDER BY rowid`).catch(()=>A(e,`SELECT * FROM "${i}"`)),r=gn[i]??[];o[i]=r.length?t.map(s=>Object.fromEntries(Object.entries(s).filter(([u])=>!r.includes(u)))):t}return o}}async function zd(e){return{generadoEn:new Date().toISOString(),tablas:await um(e,await cm(e))}}const lm=new Intl.DateTimeFormat("en-GB",{timeZone:"America/Asuncion",hour:"2-digit",minute:"2-digit",second:"2-digit",hour12:!1});function Rn(e){const a=lm.format(e).replace(/\D/g,"").replace(/^24/,"00");return`copias/${sa(e)}T${a}.json`}async function pm(e,a,o){const i=await zd(e.DB),{fecha:t,dia:r}=K();let s=Rn(new Date(t));for(let E=2;await H(e.DB,"SELECT 1 AS x FROM copias WHERE clave = ?",s);E++)s=`${Rn(new Date(t)).replace(/\.json$/,"")}-${E}.json`;const u=new TextEncoder().encode(JSON.stringify({...i,copia:{clave:s,origen:a}}));await Fi(e,s,u,"application/json");const c={clave:s,fecha:t,dia:r,bytes:u.length,origen:a},p=R(e.DB,"INSERT INTO copias (clave, fecha, dia, bytes, origen) VALUES (?, ?, ?, ?, ?)",s,t,r,u.length,a);return o?await e.DB.batch([p,ee(e.DB,{tabla:"copias",registroId:s,accion:"crear",usuarioId:o,despues:c})]):await p.run(),c}ya.get("/exportar",Za,async e=>e.json(await zd(e.env.DB)));ya.get("/copias",Za,async e=>{const a=await A(e.env.DB,"SELECT clave, fecha, dia, bytes, origen FROM copias ORDER BY fecha DESC, clave DESC LIMIT 500");return e.json(a)});ya.post("/copias",Za,async e=>e.json(await pm(e.env,"manual",e.get("usuario").id)));ya.get("/copias/:clave{.+}",Za,async e=>{let a=e.req.param("clave");try{a=decodeURIComponent(a)}catch{throw Z("No se encontró esa copia.")}a.startsWith("copias/")||(a=`copias/${a}`);const o=await H(e.env.DB,"SELECT clave FROM copias WHERE clave = ?",a);if(!o)throw Z("No se encontró esa copia.");const i=await Hi(e.env,o.clave);if(!i)throw Z("El archivo de esa copia no está. Hacé una copia nueva.");return e.body(i.datos,200,{"Content-Type":"application/json; charset=utf-8","Content-Disposition":`attachment; filename="chipa-tia-${o.clave.slice(7)}"`})});const Sn=500;ya.get("/auditoria",Za,async e=>{const a=e.req.query(),o=ce(a.desde,"Desde"),i=ce(a.hasta,"Hasta");if(o&&i&&o>i)throw T("La fecha desde no puede ser posterior a la fecha hasta.");const t=a.tabla?.trim()||null,r=[],s=[];t&&(r.push("a.tabla = ?"),s.push(t)),o&&(r.push("a.fecha >= ?"),s.push(`${Re(o,-1)}T00:00:00.000Z`)),i&&(r.push("a.fecha < ?"),s.push(`${Re(i,2)}T00:00:00.000Z`));const u=r.length?`WHERE ${r.join(" AND ")}`:"",p=(await A(e.env.DB,`SELECT a.id, a.tabla, a.registro_id, a.accion, a.usuario_id, u.nombre AS usuario_nombre, a.fecha, a.antes, a.despues
       FROM auditoria a LEFT JOIN usuarios u ON u.id = a.usuario_id
       ${u}
      ORDER BY a.fecha DESC, a.id
      LIMIT ?`,...s,Sn+200)).filter(E=>(!o||sa(E.fecha)>=o)&&(!i||sa(E.fecha)<=i)).slice(0,Sn).map(E=>({id:E.id,tabla:E.tabla,registroId:E.registro_id,accion:E.accion,usuarioId:E.usuario_id,usuarioNombre:E.usuario_nombre??E.usuario_id,fecha:E.fecha,antes:E.antes,despues:E.despues}));return e.json(p)});const Ua=new Ae,mm=1e6,kd="Los lotes y la trazabilidad son de Chipería, Chipitas y Panadería.",xi=$("lotes.ver",kd),nr=$("trazabilidad.ver",kd),Em=$("lotes.cargar","Los lotes de materia prima los cargan los sectores con lotes."),Nt=e=>e==null||e==="",_m=e=>e==="1"||e==="true";function Gd(e){const a=ce(e.desde,"La fecha desde"),o=ce(e.hasta,"La fecha hasta");if(a&&o&&a>o)throw T("La fecha desde no puede ser posterior a la fecha hasta.");return{desde:a,hasta:o}}async function Ti(e,a){const[o]=await Po(e,{ids:[a]});if(!o)throw Z("No se encontró ese lote de materia prima.");return o}const sr=async e=>new Set((await A(e,"SELECT id FROM sectores WHERE prefijo_lote IS NOT NULL")).map(a=>a.id));Ua.get("/lotes-mp",xi,async e=>e.json(await Po(e.env.DB,{disponibles:_m(e.req.query("disponibles"))})));Ua.post("/lotes-mp",xi,Em,async e=>{const a=e.env.DB,o=e.get("usuario"),i=await B(e);if(Nt(i.productoId))throw T("Elegí la materia prima.");const t=await H(a,"SELECT id, nombre, sector, unidad, tipo, activo FROM productos WHERE id = ?",W(i.productoId,"la materia prima",{max:100}));if(!t)throw T("Esa materia prima no existe. Recargá la página y probá de nuevo.");if(t.tipo!=="materia_prima")throw T(`${t.nombre} no es materia prima.`);if(!t.activo)throw T(`${t.nombre} está desactivado.`);const r=Nt(i.proveedorId)?ka:W(i.proveedorId,"el proveedor",{max:100}),s=await H(a,"SELECT id, nombre, activo FROM proveedores WHERE id = ?",r);if(!s)throw T("Ese proveedor no existe. Recargá la página y probá de nuevo.");if(!s.activo)throw T(`El proveedor ${s.nombre} está desactivado.`);if(Nt(i.cantidad))throw T("Cargá la cantidad que ingresó.");if(typeof i.cantidad=="number"&&i.cantidad<=0)throw T("La cantidad tiene que ser mayor que cero.");const u=$t(i.cantidad,"La cantidad",{min:0,max:mm}),{fecha:c,dia:p}=K(),E=await xs(a,s.id,p),m=k(),b=s.id===ka?"Varios":s.nombre;try{await a.batch([...E.sentencias,R(a,`INSERT INTO lotes_mp (id, codigo, insumo, proveedor, proveedor_id, numero_lote, fecha_ingreso, cantidad, unidad, vencimiento, bloqueado,
                               usuario_id, creado_en, producto_id)
         VALUES (?, ?, ?, ?, ?, '', ?, ?, ?, '', 0, ?, ?, ?)`,m,E.codigo,t.nombre,b,s.id,p,u,t.unidad,o.id,c,t.id),R(a,`INSERT INTO movimientos (id, sector, producto_id, lote, tipo, cantidad, deposito_id, motivo, usuario_id, fecha, dia)
         VALUES (?, ?, ?, ?, 'stock_inicial', ?, '${Se.materiaPrima}', ?, ?, ?, ?)`,k(),t.sector,t.id,E.codigo,u,`Lote ${E.codigo} de ${b}`,o.id,c,p)])}catch(h){throw Vs(h)?zs():h}return e.json(await Ti(a,m))});Ua.patch("/lotes-mp/:id",xi,$("lotes.bloquear","Solo el administrador puede hacer esto."),async e=>{const a=e.env.DB,o=e.get("usuario"),i=await B(e),t=await Ti(a,e.req.param("id"));if(i.bloqueado===void 0)throw T("No hay nada para cambiar.");const r=Me(i.bloqueado,"El bloqueo");return r===t.bloqueado?e.json(t):(await a.batch([R(a,"UPDATE lotes_mp SET bloqueado = ? WHERE id = ?",r,t.id),ee(a,{tabla:"lotes_mp",registroId:t.id,accion:r?"bloquear":"desbloquear",usuarioId:o.id,antes:{lote:t.descripcion,bloqueado:t.bloqueado},despues:{lote:t.descripcion,bloqueado:r}})]),e.json(await Ti(a,t.id)))});Ua.get("/lotes-chipa",xi,async e=>e.json(await mo(e.env.DB,Gd(e.req.query()))));Ua.get("/trazabilidad/mp/:id",nr,async e=>{const a=e.env.DB,o=await Ti(a,e.req.param("id")),i=await mo(a,{loteMpId:o.id}),t=await $o(a,{lotes:i.map(s=>s.codigo)}),r=await sr(a);return e.json({loteMP:o,lotesChipa:i,envios:t.filter(s=>r.has(s.sector)&&s.tipo==="envio")})});Ua.get("/trazabilidad/lote/:codigo",nr,async e=>{const a=e.env.DB,o=e.req.param("codigo").trim();if(!o)throw T("Escribí el código del lote.");const i=[...new Set([o,o.toUpperCase()])],[t]=await mo(a,{codigos:i}),r=t?.codigo??o,s=await sr(a),u=(await $o(a,{lotes:t?[r]:i})).filter(E=>t?E.sector===t.sector:s.has(E.sector));let c=t;if(!c){if(!u.length)throw Z(`No hay ningún lote con el código ${o}.`);const E=u[u.length-1];c={id:"",codigo:E.lote??o,produccionId:null,amasada:0,dia:E.dia,sector:E.sector,horno:0,congelador:0,stock:u.reduce((m,b)=>m+b.cantidad,0),lotesMP:[]}}const[p]=c.produccionId?await Xt(a,{ids:[c.produccionId]}):[];return e.json({lote:c,produccion:p??null,envios:u.filter(E=>E.tipo==="envio"),otrosMovimientos:u.filter(E=>E.tipo!=="envio"&&E.tipo!=="produccion"&&E.tipo!=="transferencia"&&!(E.tipo==="salida_venta"&&E.cantidad>0))})});Ua.get("/trazabilidad/sucursal/:id",nr,async e=>{const a=e.env.DB,{desde:o,hasta:i}=Gd(e.req.query()),t=await H(a,"SELECT id, nombre, activo FROM sucursales WHERE id = ?",e.req.param("id"));if(!t)throw Z("No se encontró esa sucursal.");const r={id:t.id,nombre:t.nombre,activo:!!t.activo},s=await sr(a),u=(await $o(a,{sucursal:r.id,tipos:["envio"],desde:o,hasta:i})).filter(b=>s.has(b.sector)),c=[...new Set(u.map(b=>b.lote).filter(b=>!!b))],p=await mo(a,{codigos:c}),E=[...new Set(p.flatMap(b=>b.lotesMP.map(h=>h.id)))],m=await Po(a,{ids:E});return e.json({sucursal:r,envios:u,lotesChipa:p,lotesMP:m})});const Ze=new Ae,Tm=30,dr=async(e,a)=>{const o=e.get("usuario");if(!pe(o,"mesas.operar")&&!pe(o,"reportes.detallados"))throw te("Las mesas las maneja la caja del comedor.");await a()},To=$("mesas.operar","Las mesas las cobra la caja del comedor."),Yd=$("catalogos.editar","Solo el administrador puede hacer esto."),Kd=e=>e instanceof Error&&e.message.includes("MESA_CERRADA"),Jd=()=>F("mesa_cerrada","Esa mesa ya se cobró o se liberó. Recargá el tablero.");function cr(e){return(de(e,"El nombre de la persona",Tm)??"").replace(/\s+/g," ")}async function Nm(e){return{productos:(await A(e,"SELECT id, nombre, precio_comedor AS precio_venta, iva, activo FROM productos WHERE por_kilo = 1 ORDER BY orden, nombre")).map(o=>({id:o.id,nombre:o.nombre,precioKilo:o.precio_venta,iva:o.iva,activo:!!o.activo}))}}Ze.get("/comedor/config",dr,async e=>e.json(await Nm(e.env.DB)));async function Qd(e,a,o){const i=await A(e,`SELECT m.id, m.nombre, m.orden, m.activa, mc.id AS cuenta_id, mc.abierta_en, u.nombre AS abierta_por,
            COALESCE((SELECT SUM(i.subtotal) FROM mesa_items i WHERE i.cuenta_id = mc.id AND i.quitado_en IS NULL), 0) AS total,
            COALESCE((SELECT COUNT(*) FROM mesa_items i WHERE i.cuenta_id = mc.id AND i.quitado_en IS NULL), 0) AS renglones,
            COALESCE((SELECT SUM(p.importe) FROM mesa_pagos p WHERE p.cuenta_id = mc.id AND p.anulado_en IS NULL), 0) AS pagado
       FROM mesas m
       LEFT JOIN mesa_cuentas mc ON mc.mesa_id = m.id AND mc.cerrada_en IS NULL
       LEFT JOIN usuarios u ON u.id = mc.abierta_por
      WHERE ${o?"m.id = ?":a?"1":"m.activa = 1"}
      ORDER BY m.activa DESC, m.orden, m.nombre`,...o?[o]:[]),t=i.map(s=>s.cuenta_id).filter(s=>!!s),r=await ve(e,t,s=>`SELECT cuenta_id, comensal FROM mesa_items WHERE cuenta_id IN (${s}) AND quitado_en IS NULL AND comensal <> ''
             GROUP BY cuenta_id, comensal ORDER BY MIN(orden)`);return i.map(s=>({id:s.id,nombre:s.nombre,orden:s.orden,activa:!!s.activa,cuenta:s.cuenta_id?{id:s.cuenta_id,abiertaEn:s.abierta_en,abiertaPorNombre:s.abierta_por??"",total:s.total,pagado:s.pagado,renglones:s.renglones,comensales:r.filter(u=>u.cuenta_id===s.cuenta_id).map(u=>u.comensal)}:null}))}async function Ga(e,a){const[o]=await Qd(e,!0,a);if(!o)throw Z("No se encontró esa mesa.");return o}Ze.get("/mesas",dr,async e=>e.json(await Qd(e.env.DB,e.req.query("todas")==="1")));function Zd(e){return W(e,"el nombre de la mesa",{max:30}).replace(/\s+/g," ")}const ec=e=>e instanceof Error&&/UNIQUE/i.test(e.message)&&/mesas/i.test(e.message);Ze.post("/mesas",Yd,ma,async e=>{const a=e.env.DB,o=await B(e),i=Zd(o.nombre),t=k(),{fecha:r}=K();try{await a.batch([R(a,"INSERT INTO mesas (id, nombre, orden, activa, creada_en) VALUES (?, ?, (SELECT COALESCE(MAX(orden), 0) + 1 FROM mesas), 1, ?)",t,i,r),ee(a,{tabla:"mesas",registroId:t,accion:"crear",usuarioId:e.get("usuario").id,despues:{nombre:i}})])}catch(s){throw ec(s)?F("nombre_repetido",`Ya hay una mesa «${i}».`):s}return e.json(await Ga(a,t))});Ze.patch("/mesas/:id",Yd,ma,async e=>{const a=e.env.DB,o=await B(e),i=await Ga(a,e.req.param("id")),t=o.nombre===void 0?i.nombre:Zd(o.nombre),r=o.activa===void 0?i.activa:Me(o.activa,"activa");if(!r&&i.cuenta)throw F("mesa_ocupada",`La ${i.nombre} tiene una cuenta abierta: cobrala o liberala antes de desactivarla.`);try{await a.batch([R(a,"UPDATE mesas SET nombre = ?, activa = ? WHERE id = ?",t,r?1:0,i.id),ee(a,{tabla:"mesas",registroId:i.id,accion:r===i.activa?"editar":r?"activar":"desactivar",usuarioId:e.get("usuario").id,antes:{nombre:i.nombre,activa:i.activa},despues:{nombre:t,activa:r}})])}catch(s){throw ec(s)?F("nombre_repetido",`Ya hay una mesa «${t}».`):s}return e.json(await Ga(a,i.id))});async function ac(e,a){return H(e,"SELECT id, caja_id FROM mesa_cuentas WHERE mesa_id = ? AND cerrada_en IS NULL",a)}async function eo(e,a){const o=await H(e,`SELECT mc.id, mc.mesa_id, m.nombre AS mesa, mc.abierta_en, u.nombre AS abierta_por
       FROM mesa_cuentas mc JOIN mesas m ON m.id = mc.mesa_id JOIN usuarios u ON u.id = mc.abierta_por WHERE mc.id = ?`,a);if(!o)throw Z("No se encontró esa cuenta.");const[i,t]=await Promise.all([A(e,`SELECT i.id, i.producto_id, i.nombre, i.cantidad, i.peso_gramos, i.precio_unitario, i.subtotal, i.iva, i.comensal, u.nombre AS usuario, i.fecha
         FROM mesa_items i JOIN usuarios u ON u.id = i.usuario_id WHERE i.cuenta_id = ? AND i.quitado_en IS NULL ORDER BY i.orden`,a),A(e,`SELECT p.registro, p.comensal, p.medio, p.importe, p.banco, p.cheque_numero, p.recibido, u.nombre AS usuario, p.fecha
         FROM mesa_pagos p JOIN usuarios u ON u.id = p.usuario_id WHERE p.cuenta_id = ? AND p.anulado_en IS NULL ORDER BY p.fecha, p.orden`,a)]),r=[];for(const c of t){let p=r.find(E=>E.registro===c.registro);p||(p={registro:c.registro,comensal:c.comensal,partes:[],total:0,recibido:null,vuelto:null,usuarioNombre:c.usuario,fecha:c.fecha},r.push(p)),p.partes.push({medio:c.medio,importe:c.importe,banco:c.banco,chequeNumero:c.cheque_numero}),p.total+=c.importe,c.recibido!==null&&(p.recibido=c.recibido)}for(const c of r){const p=c.partes.filter(E=>E.medio==="efectivo").reduce((E,m)=>E+m.importe,0);c.vuelto=c.recibido!==null?c.recibido-p:null}const s=i.map(c=>({id:c.id,productoId:c.producto_id,nombre:c.nombre,cantidad:c.cantidad,pesoGramos:c.peso_gramos,precioUnitario:c.precio_unitario,subtotal:c.subtotal,iva:c.iva,comensal:c.comensal,usuarioNombre:c.usuario,fecha:c.fecha})),u=Au(s,r);return{id:o.id,mesaId:o.mesa_id,mesaNombre:o.mesa,abiertaEn:o.abierta_en,abiertaPorNombre:o.abierta_por,total:u.total,pagado:u.pagado,falta:u.falta,renglones:s.length,comensales:u.porComensal.map(c=>c.comensal),porComensal:u.porComensal,sinAsignar:u.sinAsignar,items:s,pagos:r}}Ze.get("/mesas/:id/cuenta",dr,async e=>{const a=await Ga(e.env.DB,e.req.param("id"));return e.json(a.cuenta?await eo(e.env.DB,a.cuenta.id):null)});async function oc(e){const a=e.env.DB,o=e.get("usuario"),i=e.req.query("punto");if(i){const t=await Wt(a,o,i);if(t.tipo!=="comedor")throw T("Las mesas se cargan y se cobran en una caja del comedor.");return da(a,t.id)}for(const t of await wa(a)){if(t.tipo!=="comedor"||o.rol==="vendedor"&&!o.puntos.includes(t.id))continue;const r=await da(a,t.id);if(r)return r}return null}async function Vi(e,a){await Ga(e,a);const o=await ac(e,a);if(!o)throw F("mesa_libre","Esa mesa está libre: no tiene nada cargado.");return eo(e,o.id)}Ze.post("/mesas/:id/items",To,async e=>{const a=e.env.DB,o=e.get("usuario"),i=await B(e),t=await Ga(a,e.req.param("id"));if(!t.activa)throw F("mesa_inactiva",`La ${t.nombre} está desactivada.`);const r=await oc(e);if(!r)throw oa();Ls(r,"cargar las mesas de hoy");const s=cr(i.comensal),u=i.pesoGramos!==void 0&&i.pesoGramos!==null;if(u&&(i.productoId===void 0||i.productoId===null||i.productoId===""))throw T("Elegí qué se pesa: Buffet general, Buffet Asados o Ensaladas.");const c=W(i.productoId,"el producto",{max:100}),p=(await Gt(a,"comedor",[c])).get(c);if(!p)throw T("Ese producto no existe. Recargá la página y probá de nuevo.");As(p,"comedor");let E;if(u){if(!p.por_kilo)throw T(`${p.nombre} se vende por unidad, no por peso.`);const C=ws(i.pesoGramos);E={cantidad:1,peso:C,precio:p.precio_venta,subtotal:Wn(C,p.precio_venta)}}else{if(p.por_kilo)throw T(`${p.nombre} se carga pesando el plato.`);const C=i.cantidad??1;if(typeof C!="number"||!Number.isInteger(C)||C<1||C>100)throw T(`La cantidad de ${p.nombre} tiene que ser un número entero entre 1 y 100.`);E={cantidad:C,peso:null,precio:p.precio_venta,subtotal:C*p.precio_venta}}const{fecha:m}=K(),b=await ac(a,t.id),h=b?.id??k(),L=[];b||L.push(R(a,"INSERT INTO mesa_cuentas (id, mesa_id, caja_id, abierta_por, abierta_en) VALUES (?, ?, ?, ?, ?)",h,t.id,r.id,o.id,m)),L.push(R(a,`INSERT INTO mesa_items (id, cuenta_id, orden, producto_id, nombre, cantidad, peso_gramos, precio_unitario, subtotal, iva, comensal, usuario_id, fecha)
     VALUES (?, ?, (SELECT COALESCE(MAX(orden), -1) + 1 FROM mesa_items WHERE cuenta_id = ?), ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,k(),h,h,p.id,p.nombre,E.cantidad,E.peso,E.precio,E.subtotal,p.iva,s,o.id,m));try{await a.batch(L)}catch(C){throw C instanceof Error&&/UNIQUE/i.test(C.message)?F("mesa_ocupada","Alguien acaba de abrir esa mesa. Probá de nuevo."):Kd(C)?Jd():C}return e.json(await eo(a,h))});function ic(e,a,o){if(e.total-a.subtotal<e.pagado)throw F("ya_pagado",`No se puede ${o}: la mesa quedaría debiendo menos de lo que ya pagó. Anulá primero el pago.`);if(!a.comensal)return;const i=e.porComensal.find(t=>t.comensal===a.comensal);if(i&&i.pagado>i.total-a.subtotal)throw F("ya_pagado",`${a.comensal} ya pagó lo suyo: no se puede ${o}. Si hace falta, anulá primero su pago.`)}async function tc(e,a,o){const i=await Vi(e,a),t=i.items.find(r=>r.id===o);if(!t)throw Z("Ese renglón ya no está en la mesa. Recargá el tablero.");return{cuenta:i,item:t}}Ze.patch("/mesas/:id/items/:item",To,async e=>{const a=e.env.DB,o=await B(e),{cuenta:i,item:t}=await tc(a,e.req.param("id"),e.req.param("item")),r=cr(o.comensal);return r!==t.comensal&&(ic(i,t,"pasar ese renglón a otra persona"),await a.batch([R(a,"UPDATE mesa_items SET comensal = ? WHERE id = ? AND quitado_en IS NULL",r,t.id)])),e.json(await eo(a,i.id))});Ze.post("/mesas/:id/items/:item/quitar",To,async e=>{const a=e.env.DB,o=e.get("usuario"),{cuenta:i,item:t}=await tc(a,e.req.param("id"),e.req.param("item"));ic(i,t,"quitar ese renglón");const{fecha:r}=K();return await a.batch([R(a,"UPDATE mesa_items SET quitado_por = ?, quitado_en = ? WHERE id = ? AND quitado_en IS NULL",o.id,r,t.id),ee(a,{tabla:"mesa_items",registroId:t.id,accion:"quitar",usuarioId:o.id,antes:{mesa:i.mesaNombre,...t}})]),e.json(await eo(a,i.id))});Ze.post("/mesas/:id/liberar",To,async e=>{const a=e.env.DB,o=await Vi(a,e.req.param("id"));if(o.items.length||o.pagos.length)throw F("mesa_con_cuenta","La mesa tiene cosas cargadas o pagos: cobrala, o quitá cada renglón y anulá los pagos antes de liberarla.");return await a.batch([R(a,"UPDATE mesa_cuentas SET cerrada_en = ?, estado = 'liberada' WHERE id = ? AND cerrada_en IS NULL",K().fecha,o.id)]),e.json(await Ga(a,o.mesaId))});Ze.post("/mesas/:id/pagos",To,async e=>{const a=e.env.DB,o=e.get("usuario"),i=await B(e),t=await Vi(a,e.req.param("id"));if(!t.items.length)throw T("La mesa no tiene nada cargado para cobrar.");const r=await oc(e);if(!r)throw oa();const s=await H(a,`SELECT COALESCE(pv.nombre, k.punto) AS nombre FROM mesa_pagos p JOIN cajas k ON k.id = p.caja_id LEFT JOIN puntos_venta pv ON pv.id = k.punto
      WHERE p.cuenta_id = ? AND p.anulado_en IS NULL AND p.caja_id <> ? LIMIT 1`,t.id,r.id);if(s)throw F("mesa_en_otra_caja",`La ${t.mesaNombre} ya tiene pagos cobrados en la caja ${s.nombre}: terminá de cobrarla ahí.`);const u=cr(i.comensal),c=u?t.porComensal.find(N=>N.comensal===u):null;if(u&&!c)throw T(`No hay nada cargado a nombre de ${u}.`);const p=c?c.debe:t.falta;if(p<=0)throw T(u?`${u} ya pagó lo suyo.`:"La mesa ya está paga.");const{partes:E,recibido:m}=Ds(i,p),b=k(),{fecha:h,dia:L}=K(),C=Vt(r)?r.dia:L,j=E.map((N,w)=>R(a,`INSERT INTO mesa_pagos (id, cuenta_id, caja_id, registro, orden, comensal, medio, importe, banco, cheque_numero, recibido, usuario_id, fecha)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,k(),t.id,r.id,b,w,u,N.medio,N.importe,N.banco,N.chequeNumero,w===0?m:null,o.id,h));j.push(R(a,"UPDATE mesa_cuentas SET caja_id = ? WHERE id = ? AND cerrada_en IS NULL",r.id,t.id));const U=t.pagado+p===t.total;let D=null;if(U){const N=await Gt(a,"comedor",[...new Set(t.items.map(S=>S.productoId))]),w=t.items.map(S=>{const X=N.get(S.productoId);if(!X)throw T(`${S.nombre} ya no existe en el catálogo.`);return{p:X,nombre:S.nombre,iva:S.iva,cantidad:S.cantidad,precioUnitario:S.precioUnitario,subtotal:S.subtotal,pesoGramos:S.pesoGramos,comensal:S.comensal}}),Y=[...t.pagos.flatMap(S=>S.partes),...E];D=k();const V=t.pagos.length===0;j.push(...await Cs(a,{id:D,cajaId:r.id,usuarioId:o.id,fecha:h,dia:C,lineas:w,descuento:0,motivoDescuento:"",partes:Y,medio:gs(Y),recibido:V?m:null,cliente:ys(i)}),R(a,"UPDATE mesa_cuentas SET cerrada_en = ?, estado = 'cobrada', venta_id = ? WHERE id = ? AND cerrada_en IS NULL",h,D,t.id))}try{await a.batch(j)}catch(N){throw Kd(N)?Jd():Ya(N)?oa():N}return e.json(D?{cuenta:null,venta:await Ia(a,D)}:{cuenta:await eo(a,t.id),venta:null})});Ze.post("/mesas/:id/pagos/:registro/anular",To,async e=>{const a=e.env.DB,o=e.get("usuario"),i=await B(e),t=W(i.motivo,"el motivo",{max:300}),r=await Vi(a,e.req.param("id")),s=r.pagos.find(c=>c.registro===e.req.param("registro"));if(!s)throw Z("Ese pago ya no está en la mesa. Recargá el tablero.");const{fecha:u}=K();return await a.batch([R(a,"UPDATE mesa_pagos SET anulado_por = ?, anulado_en = ?, motivo_anulacion = ? WHERE cuenta_id = ? AND registro = ? AND anulado_en IS NULL",o.id,u,t,r.id,s.registro),ee(a,{tabla:"mesa_pagos",registroId:s.registro,accion:"anular",usuarioId:o.id,antes:{mesa:r.mesaNombre,...s},despues:{motivo:t}})]),e.json(await eo(a,r.id))});const zi=new Ae,hm=["dia","noche"],fm=300,rc=1e6,vm="Corrección de producción";function nc(e){if(!Array.isArray(e)||e.length===0)throw T("Cargá al menos una cantidad.");if(e.length>fm)throw T("Son demasiados productos en un solo registro.");const a=new Set;return e.map(o=>{const i=o&&typeof o=="object"?o:{},t=W(i.productoId,"el producto",{max:100});if(a.has(t))throw T("Cada producto va una sola vez en el registro.");return a.add(t),{productoId:t,cocinado:Do(i.cocinado??0,"La cantidad cocinada"),guardado:Do(i.guardado??0,"La cantidad guardada"),depositoId:i.depositoId===void 0||i.depositoId===null||i.depositoId===""?null:W(i.depositoId,"el depósito",{max:100}),depositoVentaId:i.depositoVentaId===void 0||i.depositoVentaId===null||i.depositoVentaId===""?null:W(i.depositoVentaId,"el depósito de venta",{max:100})}})}async function sc(e,a){const o=[...new Set(a)];if(!o.length)return;const i=await ve(e,o,t=>`SELECT id, nombre, activo, tipo FROM depositos WHERE id IN (${t})`);for(const t of o){const r=i.find(s=>s.id===t);if(!r)throw T("Ese depósito no existe. Recargá la página y probá de nuevo.");if(!r.activo)throw T(`El depósito ${r.nombre} ya no existe. Elegí otro.`);if(r.tipo!=="almacen")throw T(`Lo guardado va a un almacén, no a «${r.nombre}».`)}}async function dc(e,a){const o=await ve(e,a,i=>`SELECT id, sector, nombre, activo, tipo, sin_stock FROM productos WHERE id IN (${i})`);return new Map(o.map(i=>[i.id,i]))}function cc(e,a,o,i=new Set){for(const t of e){const r=a.get(t.productoId);if(!r)throw T("Uno de los productos no existe. Recargá la página y probá de nuevo.");if(r.sector!==o)throw T(`${r.nombre} no es un producto de este sector.`);if(!r.activo&&!i.has(r.id))throw T(`${r.nombre} está desactivado y no se puede cargar.`);if(r.tipo!=="elaborado"&&!i.has(r.id))throw T(`${r.nombre} no se produce: es de compra.`)}}async function uc(e,a,o,i){if(!o.length)return;const t=await A(e,`SELECT p.id, p.nombre, COALESCE(c.nombre, o.nombre, 'Otros') AS categoria, COALESCE(p.categoria_id, o.id) AS categoria_id,
            EXISTS (SELECT 1 FROM deposito_categorias dc WHERE dc.deposito_id = ? AND dc.categoria_id = COALESCE(p.categoria_id, o.id)) AS admite
       FROM productos p
       LEFT JOIN categorias c ON c.id = p.categoria_id
       LEFT JOIN (SELECT id, nombre FROM categorias WHERE sistema = 1 ORDER BY orden LIMIT 1) o ON 1 = 1
      WHERE p.id IN (SELECT value FROM json_each(?))`,a.id,JSON.stringify(o));if(!t.find(E=>!E.admite))return;const s=[...new Set(t.filter(E=>!E.admite).map(E=>E.categoria))],u=[...new Set(t.filter(E=>!E.admite).map(E=>E.categoria_id))],c=await A(e,`SELECT d.nombre FROM depositos d
      WHERE d.tipo = 'venta' AND d.activo = 1 AND d.id <> ?
        AND (SELECT COUNT(*) FROM deposito_categorias dc WHERE dc.deposito_id = d.id AND dc.categoria_id IN (SELECT value FROM json_each(?))) = ?
      ORDER BY d.orden`,a.id,JSON.stringify(u),u.length),p=s.length===1?s[0]:`${s.slice(0,-1).join(", ")} ni ${s[s.length-1]}`;throw T(i?Du(a.nombre,p,t.filter(E=>!E.admite).length,c[0]?.nombre??null,i.conLotes):c.length?`${a.nombre} no recibe ${p}. Elegí ${c[0].nombre}.`:`${a.nombre} no recibe ${p}, y ningún otro depósito de venta los recibe. Pedile al administrador que sume la categoría a un depósito de venta.`)}const bm=new Intl.NumberFormat("es-PY",{maximumFractionDigits:3}),On=(e,a)=>`${bm.format(e)} ${a}`;async function gm(e,a){if(a!=null&&!Array.isArray(a))throw T("Los lotes de materia prima no son válidos.");const o=a??[];if(!o.length)return[];if(o.length>50)throw T("Son demasiados lotes de materia prima.");const i=new Set,t=o.map(s=>{const u=s&&typeof s=="object"?s:{},c=W(u.id,"el lote de materia prima",{max:100});if(i.has(c))throw T("Cada lote de materia prima va una sola vez en el registro.");if(i.add(c),u.cantidad===void 0||u.cantidad===null||u.cantidad==="")throw T("Cargá cuánto usaste de cada lote de materia prima.");if(typeof u.cantidad=="number"&&u.cantidad<=0)throw T("La cantidad usada de cada lote tiene que ser mayor que cero.");return{id:c,cantidad:$t(u.cantidad,"La cantidad usada de un lote de materia prima",{min:0,max:rc})}}),r=new Map((await Po(e,{ids:t.map(s=>s.id)})).map(s=>[s.id,s]));if(r.size!==t.length)throw F("lote_mp_no_disponible","Uno de los lotes de materia prima ya no existe. Recargá la página y elegí de nuevo.");return t.map(s=>{const u=r.get(s.id);if(!u.disponible){const c=u.bloqueado?"está bloqueado":u.agotado?"ya no tiene saldo":"está vencido";throw F("lote_mp_no_disponible",`El lote ${u.descripcion} ${c}. Elegí otro.`)}if(s.cantidad>u.saldo+5e-4)throw T(`Del lote ${u.descripcion} solo quedan ${On(u.saldo,u.unidad)} y cargaste ${On(s.cantidad,u.unidad)}.`);return{id:u.id,cantidad:s.cantidad,productoId:u.productoId,codigo:u.codigo,unidad:u.unidad}})}async function Lm(e,a){if(a==null)return[];if(!Array.isArray(a))throw T("La materia prima usada no es válida.");if(a.length>50)throw T("Son demasiadas materias primas.");const o=a.map(r=>{const s=r&&typeof r=="object"?r:{},u=W(s.productoId,"la materia prima",{max:100});if(s.cantidad===void 0||s.cantidad===null||s.cantidad==="")throw T("Cargá cuánto usaste de cada materia prima.");const c=$t(s.cantidad,"La cantidad de materia prima usada",{min:0,max:rc});return{productoId:u,cantidad:Math.round(c*1e3)/1e3}}).filter(r=>r.cantidad>0);if(new Set(o.map(r=>r.productoId)).size!==o.length)throw T("Cada materia prima va una sola vez.");if(!o.length)return[];const i=await A(e,"SELECT id, nombre, sector, tipo FROM productos WHERE id IN (SELECT value FROM json_each(?))",JSON.stringify(o.map(r=>r.productoId))),t=new Map(i.map(r=>[r.id,r]));return o.map(r=>{const s=t.get(r.productoId);if(!s)throw T("Esa materia prima no existe. Recargá la página y probá de nuevo.");if(s.tipo!=="materia_prima")throw T(`${s.nombre} no es materia prima.`);return{...r,sector:s.sector,nombre:s.nombre}})}async function Rm(e,a,o,i){const t=await Po(e,{productoId:a,disponibles:!0}),r=[];let s=o;for(const u of t){if(s<=5e-4)break;const c=Math.round((u.saldo-(i.get(u.id)??0))*1e3)/1e3;if(c<=0)continue;const p=Math.min(c,s);r.push({loteId:u.id,codigo:u.codigo,cantidad:Math.round(p*1e3)/1e3}),i.set(u.id,(i.get(u.id)??0)+p),s=Math.round((s-p)*1e3)/1e3}return s>5e-4&&r.push({loteId:null,codigo:null,cantidad:s}),r}async function Sm(e,a){return(await H(e,"SELECT prefijo_lote FROM sectores WHERE id = ?",a))?.prefijo_lote??null}const Om=(e,a)=>R(e,`INSERT INTO movimientos (id, sector, producto_id, lote, tipo, cantidad, deposito_id, motivo, sucursal_id, envio_id, produccion_id, usuario_id, fecha, dia)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, NULL, NULL, ?, ?, ?, ?)`,k(),a.sector,a.productoId,a.lote,a.tipo,a.cantidad,a.depositoId,a.motivo,a.produccionId,a.usuarioId,a.fecha,a.dia);async function yt(e,a){const[o]=await Xt(e,{ids:[a]});if(!o)throw Z("No se encontró ese registro de producción.");return o}zi.get("/producciones",$("produccion.ver"),async e=>{const a=e.get("usuario"),o=e.req.query(),i=we(a,o.sector),t=ce(o.desde,"La fecha desde"),r=ce(o.hasta,"La fecha hasta");if(t&&r&&t>r)throw T("La fecha desde no puede ser posterior a la fecha hasta.");return e.json(await Xt(e.env.DB,{sector:i,desde:t,hasta:r}))});zi.post("/producciones",$("produccion.cargar","La producción la registra cada sector con su usuario."),async e=>{const a=e.env.DB,o=e.get("usuario"),i=await B(e),t=we(o,i.sector,!0);if(i.turno===void 0||i.turno===null||i.turno==="")throw T("Elegí el turno.");const r=yo(i.turno,hm,"El turno"),s=await Wo(a),u=nc(i.items).filter(M=>M.cocinado+M.guardado>0).map(M=>({...M,depositoId:M.depositoId??s}));if(!u.length)throw T("Cargá al menos una cantidad.");const c=await Oa(a,i.depositoVentaId,Se.venta,"a qué venta va lo del horno","venta"),p=new Map([[c.id,c]]);for(const M of new Set(u.filter(re=>re.cocinado>0).map(re=>re.depositoVentaId).filter(re=>!!re)))p.has(M)||p.set(M,await Oa(a,M,null,"a qué venta va lo del horno","venta"));const E=M=>M.cocinado>0&&M.depositoVentaId||c.id,m=p.get(E(u.find(M=>M.cocinado>0)??{cocinado:0,depositoVentaId:null}));await sc(a,u.filter(M=>M.guardado>0).map(M=>M.depositoId));const b=await dc(a,u.map(M=>M.productoId));cc(u,b,t);for(const M of p.values())await uc(a,M,u.filter(re=>re.cocinado>0&&E(re)===M.id&&!b.get(re.productoId).sin_stock).map(re=>re.productoId));const h=await Sm(a,t),L=await gm(a,i.lotesMP),C=await Lm(a,i.materiaPrima);if(!L.length&&!C.length)throw T(h?"Elegí los lotes de materia prima usados.":"Cargá lo usado: al menos una materia prima con su cantidad.");const j=new Map(L.map(M=>[M.id,M.cantidad])),U=[];for(const M of C)U.push({...M,partes:await Rm(a,M.productoId,M.cantidad,j)});const D=k(),{fecha:N,dia:w}=K(),Y=[R(a,"INSERT INTO producciones (id, sector, usuario_id, fecha, dia, turno, deposito_venta_id) VALUES (?, ?, ?, ?, ?, ?, ?)",D,t,o.id,N,w,r,m.id),...u.map(M=>R(a,"INSERT INTO produccion_items (produccion_id, producto_id, cocinado, guardado, deposito_id, deposito_venta_id) VALUES (?, ?, ?, ?, ?, ?)",D,M.productoId,M.cocinado,M.guardado,M.depositoId,E(M)))],V=h?k():null;V&&Y.push(R(a,`INSERT INTO lotes_chipa (id, codigo, produccion_id, amasada, dia, sector)
       SELECT ?, ? || n, ?, n, ?, ? FROM (SELECT COALESCE(MAX(amasada), 0) + 1 AS n FROM lotes_chipa WHERE dia = ? AND sector = ?)`,V,`${h}-${w.slice(2).replaceAll("-","")}-`,D,w,t,w,t));const S=V?`'Usado en el lote ' || (SELECT codigo FROM lotes_chipa WHERE id = '${V}')`:"'Usado en la producción'",X=(M,re)=>R(a,"INSERT INTO lote_mp_usos (produccion_id, lote_mp_id, cantidad) VALUES (?, ?, ?)",D,M,re),x=(M,re,Le)=>R(a,`INSERT INTO movimientos (id, sector, producto_id, lote, tipo, cantidad, deposito_id, motivo, produccion_id, usuario_id, fecha, dia)
     SELECT ?, p.sector, p.id, ?, 'produccion', ?, '${Se.materiaPrima}', ${S}, ?, ?, ?, ?
       FROM productos p WHERE p.id = ?`,k(),re,-Le,D,o.id,N,w,M);for(const M of L)Y.push(X(M.id,M.cantidad)),M.productoId&&Y.push(x(M.productoId,M.codigo||null,M.cantidad));for(const M of U)for(const re of M.partes)re.loteId&&Y.push(X(re.loteId,re.cantidad)),Y.push(x(M.productoId,re.codigo,re.cantidad));const G=(M,re,Le)=>R(a,`INSERT INTO movimientos (id, sector, producto_id, lote, tipo, cantidad, deposito_id, motivo, sucursal_id, envio_id, produccion_id, usuario_id, fecha, dia)
       VALUES (?, ?, ?, ${V?"(SELECT codigo FROM lotes_chipa WHERE id = ?)":"?"}, 'produccion', ?, ?, NULL, NULL, NULL, ?, ?, ?, ?)`,k(),t,M,V,re,Le,D,o.id,N,w);for(const M of u)b.get(M.productoId).sin_stock||(M.cocinado>0&&Y.push(G(M.productoId,M.cocinado,E(M))),M.guardado>0&&Y.push(G(M.productoId,M.guardado,M.depositoId)));try{await a.batch(Y)}catch(M){throw Sl(M)?F("lote_mp_sin_saldo","Otra carga acaba de usar parte de ese lote y ya no alcanza. Recargá la página y revisá las cantidades."):M}return e.json(await yt(a,D))});zi.patch("/producciones/:id",async e=>{if(!pe(e.get("usuario"),"produccion.corregir")&&!pe(e.get("usuario"),"produccion.corregir_propia"))throw te("Solo el administrador puede hacer esto.");const a=e.env.DB,o=e.get("usuario"),i=e.req.param("id"),t=await B(e),r=await yt(a,i);if(!pe(o,"produccion.corregir")){if(r.sector!==o.sector||r.usuarioId!==o.id)throw te("Solo podés corregir lo que cargaste vos. Para corregir otra carga, avisale al administrador.");if(!wu(r,o.id))throw te(`Pasó el plazo para corregir esta carga (el mismo día, hasta ${Cu/60} horas después de cargarla). Avisale al administrador.`)}const s=nc(t.items),u=new Map(r.items.map(N=>[N.productoId,N])),c=await dc(a,s.map(N=>N.productoId));cc(s,c,r.sector,new Set(u.keys()));const p=N=>u.get(N)?.depositoVentaId??r.depositoVentaId,E=s.filter(N=>!u.get(N.productoId)?.cocinado&&N.cocinado>0&&!c.get(N.productoId).sin_stock);for(const N of new Set(E.map(w=>p(w.productoId)))){const w=await H(a,"SELECT id, nombre FROM depositos WHERE id = ?",N);await uc(a,w??{id:N,nombre:"El depósito de venta"},E.filter(Y=>p(Y.productoId)===N).map(Y=>Y.productoId),{conLotes:!!r.lote})}const m=N=>{const w=u.get(N.productoId);return w&&w.guardado>0?w.depositoId:N.depositoId??w?.depositoId??b},b=await Wo(a);await sc(a,s.filter(N=>!u.get(N.productoId)?.guardado).filter(N=>N.guardado>0).map(m));const h=new Map(u);for(const N of s)h.set(N.productoId,{productoId:N.productoId,productoNombre:c.get(N.productoId).nombre,cocinado:N.cocinado,guardado:N.guardado,depositoId:m(N),depositoVentaId:p(N.productoId)});const L=s.filter(N=>{const w=u.get(N.productoId);return w?w.cocinado!==N.cocinado||w.guardado!==N.guardado:N.cocinado+N.guardado>0});if(!L.length)throw T("No hay cambios para guardar.");if(![...h.values()].some(N=>N.cocinado+N.guardado>0))throw T("El registro tiene que quedar con al menos una cantidad.");const{fecha:C,dia:j}=K(),U=r.lote?.codigo??null,D=[];for(const N of L){const w=u.get(N.productoId);D.push(w?R(a,"UPDATE produccion_items SET cocinado = ?, guardado = ?, deposito_id = ? WHERE produccion_id = ? AND producto_id = ?",N.cocinado,N.guardado,m(N),i,N.productoId):R(a,"INSERT INTO produccion_items (produccion_id, producto_id, cocinado, guardado, deposito_id, deposito_venta_id) VALUES (?, ?, ?, ?, ?, ?)",i,N.productoId,N.cocinado,N.guardado,m(N),p(N.productoId)));const Y=[[N.cocinado-(w?.cocinado??0),p(N.productoId)],[N.guardado-(w?.guardado??0),m(N)]];for(const[V,S]of Y)V===0||c.get(N.productoId)?.sin_stock||D.push(Om(a,{sector:r.sector,productoId:N.productoId,lote:U,tipo:"ajuste",cantidad:V,depositoId:S,motivo:vm,produccionId:i,usuarioId:o.id,fecha:C,dia:j}))}D.push(R(a,"UPDATE producciones SET corregido_por = ?, corregido_en = ? WHERE id = ?",o.id,C,i),ee(a,{tabla:"producciones",registroId:i,accion:"corregir",usuarioId:o.id,antes:{items:r.items},despues:{items:[...h.values()]}}));try{await a.batch(D)}catch(N){throw hi(N)?F("stock_insuficiente","No se puede bajar esa cantidad: parte de esa producción ya salió del stock (se vendió, se envió o se pasó a otro depósito). Revisá el stock antes de corregir."):N}return e.json(await yt(a,i))});function ht(e,a){const o=[a.desde,a.hasta];let i=`${e}.dia >= ? AND ${e}.dia <= ?`;return a.sector&&(i+=` AND ${e}.sector = ?`,o.push(a.sector)),{sql:i,params:o}}async function lc(e,a){const o=ht("p",a),i=ht("m",a),t=ht("l",a),r=a.sector?"WHERE m.sector = ?":"",s=!a.sector||yu.includes(a.sector),[u,c,p,E,m,b,h,L,C]=await Promise.all([A(e,`SELECT p.sector, i.producto_id, pr.nombre, SUM(i.cocinado) AS cocinado, SUM(i.guardado) AS guardado
         FROM produccion_items i
         JOIN producciones p ON p.id = i.produccion_id
         JOIN productos pr ON pr.id = i.producto_id
         JOIN sectores s ON s.id = p.sector
        WHERE ${o.sql}
        GROUP BY p.sector, i.producto_id
        ORDER BY s.orden, pr.orden, pr.nombre`,...o.params),H(e,`SELECT COUNT(*) AS n FROM producciones p WHERE ${o.sql}`,...o.params),A(e,`SELECT m.sector, m.producto_id, pr.nombre, pr.unidad, pr.tipo = 'materia_prima' AS materia_prima, m.deposito_id, SUM(m.cantidad) AS total
         FROM movimientos m
         JOIN productos pr ON pr.id = m.producto_id
         JOIN sectores s ON s.id = m.sector
        ${r}
        GROUP BY m.sector, m.producto_id, m.deposito_id
       HAVING SUM(m.cantidad) <> 0
        ORDER BY s.orden, pr.orden, pr.nombre`,...a.sector?[a.sector]:[]),A(e,`SELECT m.sucursal_id, su.nombre AS sucursal_nombre, pr.nombre AS producto_nombre, m.sector, -SUM(m.cantidad) AS cantidad
         FROM movimientos m
         JOIN sucursales su ON su.id = m.sucursal_id
         JOIN productos pr ON pr.id = m.producto_id
         JOIN sectores s ON s.id = m.sector
        WHERE m.tipo = 'envio' AND ${i.sql}
        GROUP BY m.sucursal_id, m.producto_id
        ORDER BY su.nombre, s.orden, pr.orden, pr.nombre`,...i.params),A(e,`SELECT m.sector, m.tipo, -SUM(m.cantidad) AS cantidad, pr.unidad, pr.tipo = 'materia_prima' AS materia_prima
         FROM movimientos m
         JOIN sectores s ON s.id = m.sector
         JOIN productos pr ON pr.id = m.producto_id
        WHERE m.cantidad < 0 AND m.tipo NOT IN ('transferencia', 'compra') AND NOT (m.tipo = 'ajuste' AND m.produccion_id IS NOT NULL)
          AND NOT (m.tipo = 'venta' AND m.venta_id IN (SELECT v.id FROM ventas v WHERE v.anulada_en IS NOT NULL))
          AND ${i.sql}
        GROUP BY m.sector, m.tipo, pr.tipo = 'materia_prima', pr.unidad
        ORDER BY s.orden, pr.tipo = 'materia_prima',
          CASE m.tipo WHEN 'venta' THEN 0 WHEN 'salida_venta' THEN 1 WHEN 'envio' THEN 2 WHEN 'merma' THEN 3 WHEN 'vencimiento' THEN 4 ELSE 5 END, pr.unidad`,...i.params),A(e,`SELECT l.sector, a.nombre AS area_nombre, COUNT(*) AS cantidad,
              SUM(CASE WHEN l.controlado_por IS NULL THEN 1 ELSE 0 END) AS sin_controlar,
              SUM((SELECT COUNT(*) FROM limpieza_marcas lm WHERE lm.limpieza_id = l.id AND lm.marca = '-')) AS tareas_no_hechas
         FROM limpiezas l
         JOIN areas_limpieza a ON a.id = l.area_id
         JOIN sectores s ON s.id = l.sector
        WHERE ${t.sql} AND l.anulada_en IS NULL
        GROUP BY l.sector, l.area_id
        ORDER BY s.orden, a.orden, a.nombre`,...t.params),s?mo(e,{desde:a.desde,hasta:a.hasta}).then(N=>N.filter(w=>!a.sector||w.sector===a.sector)):Promise.resolve([]),ir(e,{sector:a.sector,desde:a.desde,hasta:a.hasta,paraReporte:!0}),co(e,{sector:a.sector,hasta:a.hasta}).then(N=>N.filter(w=>w.dia>=a.desde||!w.resueltaEn))]),j=L.filter(N=>N.fueraDeRango),U=L.filter(N=>N.estado==="con_fallas"||N.estado==="fuera_de_servicio"),D=(N,w)=>N.reduce((Y,V)=>Y+w(V),0);return{desde:a.desde,hasta:a.hasta,generadoEn:new Date().toISOString(),produccion:u.map(N=>({sector:N.sector,productoId:N.producto_id,productoNombre:N.nombre,cocinado:N.cocinado,guardado:N.guardado})),stock:Im(p),depositos:await Bt(e,!0),envios:E.map(N=>({sucursalId:N.sucursal_id,sucursalNombre:N.sucursal_nombre,productoNombre:N.producto_nombre,sector:N.sector,cantidad:N.cantidad})),salidas:m.map(N=>({sector:N.sector,tipo:N.tipo,cantidad:Ut(N.cantidad),unidad:N.unidad,materiaPrima:!!N.materia_prima})),lotesChipa:h,temperaturasFueraDeRango:j,maquinasConFallas:U,incidencias:C,limpiezas:b.map(N=>({sector:N.sector,areaNombre:N.area_nombre,cantidad:N.cantidad,sinControlar:N.sin_controlar,tareasNoHechas:N.tareas_no_hechas})),totales:{cargasProduccion:c?.n??0,unidadesCocinadas:D(u,N=>N.cocinado),unidadesGuardadas:D(u,N=>N.guardado),unidadesEnviadas:D(E,N=>N.cantidad),temperaturasFueraDeRango:j.length,limpiezas:D(b,N=>N.cantidad),limpiezasSinControlar:D(b,N=>N.sin_controlar)}}}const Ut=e=>Math.round(e*1e3)/1e3;function Im(e){const a=new Map;for(const o of e){const i=a.get(o.producto_id)??{sector:o.sector,productoId:o.producto_id,productoNombre:o.nombre,total:0,porDeposito:{},unidad:o.unidad,materiaPrima:!!o.materia_prima};i.total=Ut(i.total+o.total),i.porDeposito[o.deposito_id]=Ut(o.total),a.set(o.producto_id,i)}return[...a.values()].filter(o=>o.total!==0||Object.keys(o.porDeposito).length>0)}const Am=["lunes","martes","miércoles","jueves","viernes","sábado","domingo"],wm=["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"],pc={hoy:"de hoy",diario:"diario",semanal:"semanal",mensual:"mensual"},ne=e=>String(e??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;"),Ie=e=>String(e).replace(/\B(?=(\d{3})+(?!\d))/g,"."),Cm=e=>e===null?"sin temperatura":`${String(e).replace(".",",")} °C`,ft=e=>`${Am[kn(e)]} ${na(e)}`;function Mt(e,a,o){return e==="mensual"&&a.endsWith("-01")&&a.slice(0,7)===o.slice(0,7)?`${wm[Number(a.slice(5,7))-1]} de ${a.slice(0,4)}`:a===o?ft(a):`del ${ft(a)} al ${ft(o)}`}function Dm(e,a,o){return e?`${e.replace(/\/+$/,"")}/#/admin/reportes?desde=${a}&hasta=${o}`:null}const mc=e=>xa(e.generadoEn).slice(-5);function Ec(e,a){const o=e==="hoy"?`hasta las ${mc(a)}`:e==="diario"?`del ${na(a.desde)}`:e==="semanal"?`del ${a.desde.slice(0,4)===a.hasta.slice(0,4)?na(a.desde).slice(0,5):na(a.desde)} al ${na(a.hasta)}`:`de ${Mt("mensual",a.desde,a.hasta)}`,i=a.totales.temperaturasFueraDeRango,t=i?` · ${i} ${i===1?"temperatura fuera de rango":"temperaturas fuera de rango"}`:"";return`Chipa Tía · Resumen ${pc[e]} ${o}${t}`}const _e={marca:"#8a4b12",texto:"#2b1d0e",suave:"#75644f",borde:"#e4d8c6",fondo:"#faf6f0",rojo:"#c62828",rojoFondo:"#fdecea"},ym=(e="left",a="")=>`style="padding:6px 5px;border-bottom:1px solid ${_e.borde};text-align:${e};vertical-align:top;${a}"`,Um=(e="left")=>`style="padding:6px 5px;border-bottom:2px solid ${_e.borde};text-align:${e};font-size:12px;color:${_e.suave};font-weight:600"`;function ba(e,a,o=!1){return`<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;font-size:14px;margin:0 0 8px">
<tr>${e.map(([i,t])=>`<th ${Um(t)}>${ne(i)}</th>`).join("")}</tr>
${a.map(i=>`<tr>${i.map((t,r)=>`<td ${ym(e[r][1],o?`color:${_e.rojo};background:${_e.rojoFondo};`:"")}>${t}</td>`).join("")}</tr>`).join(`
`)}
</table>`}const ga=(e,a=!1)=>`<h2 style="font-size:16px;margin:22px 0 8px;color:${a?_e.rojo:_e.texto}">${ne(e)}</h2>`,Io=e=>`<p style="margin:0 0 8px;color:${_e.suave};font-size:14px">${ne(e)}</p>`;function Mm(e){const{reporte:a,enlace:o}=e,i=m=>ne(e.sectores[m]??m),t=a.totales,r=[[Ie(t.cargasProduccion),"cargas de producción",!1],[Ie(t.unidadesCocinadas),"unidades cocinadas (venta)",!1],[Ie(t.unidadesGuardadas),"unidades guardadas en frío",!1],[Ie(t.unidadesEnviadas),"unidades enviadas a sucursales",!1],[Ie(t.temperaturasFueraDeRango),"temperaturas fuera de rango",t.temperaturasFueraDeRango>0],[`${Ie(t.limpiezas)}`,`limpiezas (${Ie(t.limpiezasSinControlar)} sin controlar)`,!1]],s=([m,b,h])=>`<td width="50%" style="padding:4px"><div style="border:1px solid ${h?_e.rojo:_e.borde};border-radius:8px;padding:10px;background:${h?_e.rojoFondo:"#ffffff"};color:${h?_e.rojo:_e.texto}">
<div style="font-size:22px;font-weight:700">${m}</div><div style="font-size:12px;color:${h?_e.rojo:_e.suave}">${ne(b)}</div></div></td>`,u=[];u.push(`<table role="presentation" width="100%" cellpadding="0" cellspacing="0">${[0,2,4].map(m=>`<tr>${s(r[m])}${s(r[m+1])}</tr>`).join("")}</table>`),e.alertas?.length&&(u.push(ga("Avisos",!0)),u.push(ba([["Sector","left"],["Aviso","left"]],e.alertas.map(m=>[m.sector?i(m.sector):"",ne(m.texto)])))),a.temperaturasFueraDeRango.length&&(u.push(ga("Temperaturas fuera de rango",!0)),u.push(ba([["Fecha y hora","left"],["Máquina","left"],["Temperatura","right"]],a.temperaturasFueraDeRango.map(m=>[ne(xa(m.fecha)),`${ne(m.maquinaNombre)} (N° ${m.maquinaNumero}) · ${i(m.sector)}${m.observacion?`<br><span style="font-size:12px">${ne(m.observacion)}</span>`:""}`,ne(Cm(m.temperatura))]),!0))),(a.maquinasConFallas.length||a.incidencias.length)&&(u.push(ga("Máquinas con fallas",!0)),u.push(ba([["Fecha y hora","left"],["Máquina","left"],["Estado","left"]],[...a.incidencias.map(m=>[ne(xa(m.fecha)),`${ne(m.maquinaNombre)} (N° ${m.maquinaNumero}) · ${i(m.sector)}<br><span style="font-size:12px">${ne(zn[m.tipo])}: ${ne(m.descripcion)}</span>`,m.resueltaEn?`Resuelta el ${ne(xa(m.resueltaEn))}`:"<strong>Sin resolver</strong>"]),...a.maquinasConFallas.map(m=>[ne(xa(m.fecha)),`${ne(m.maquinaNombre)} (N° ${m.maquinaNumero}) · ${i(m.sector)}${m.observacion?`<br><span style="font-size:12px">${ne(m.observacion)}</span>`:""}${m.mantenimiento?`<br><span style="font-size:12px">Mantenimiento: ${ne(m.mantenimiento)}${m.mantenimientoPor?` · ${ne(m.mantenimientoPor)}`:""}</span>`:""}`,ne(Mu[m.estado])])]))),u.push(ga("Producción por producto")),u.push(a.produccion.length?ba([["Producto","left"],["Cocinado","right"],["Guardado","right"]],a.produccion.map(m=>[`${ne(m.productoNombre)}<br><span style="font-size:12px;color:${_e.suave}">${i(m.sector)}</span>`,Ie(m.cocinado),Ie(m.guardado)])):Io("No se cargó producción en el período.")),u.push(ga("Envíos por sucursal"));const c=new Map;for(const m of a.envios){const b=c.get(m.sucursalId)??{nombre:m.sucursalNombre,total:0,detalle:[]};b.total+=m.cantidad,b.detalle.push(`${ne(m.productoNombre)}: ${Ie(m.cantidad)}`),c.set(m.sucursalId,b)}u.push(c.size?ba([["Sucursal","left"],["Unidades","right"]],[...c.values()].map(m=>[`${ne(m.nombre)}<br><span style="font-size:12px;color:${_e.suave}">${m.detalle.join(" · ")}</span>`,Ie(m.total)])):Io("No hubo envíos en el período.")),a.lotesChipa.length&&(u.push(ga("Lotes de producción")),u.push(ba([["Lote","left"],["Horno","right"],["Congelador","right"],["Queda","right"]],a.lotesChipa.slice(0,15).map(b=>[ne(b.codigo),Ie(b.horno),Ie(b.congelador),Ie(b.stock)]))),a.lotesChipa.length>15&&u.push(Io(`Y ${a.lotesChipa.length-15} lotes más en el reporte completo.`)));const p=a.salidas.filter(m=>m.tipo==="merma"||m.tipo==="vencimiento");p.length&&(u.push(ga("Mermas y vencimientos")),u.push(ba([["Sector","left"],["Tipo","left"],["Cantidad","right"]],p.map(m=>[i(m.sector),ne(qu(m)),m.materiaPrima?ne(ju(m.cantidad,m.unidad)):Ie(m.cantidad)])))),u.push(ga("Limpiezas")),u.push(a.limpiezas.length?ba([["Área","left"],["Reportes","right"],["Sin controlar","right"],["Tareas sin hacer","right"]],a.limpiezas.map(m=>[`${ne(m.areaNombre)}<br><span style="font-size:12px;color:${_e.suave}">${i(m.sector)}</span>`,Ie(m.cantidad),Ie(m.sinControlar),Ie(m.tareasNoHechas)])):Io("No se reportaron limpiezas en el período."));const E=o?`<p style="margin:24px 0 8px;text-align:center"><a href="${ne(o)}" style="display:inline-block;background:${_e.marca};color:#ffffff;text-decoration:none;font-weight:600;padding:12px 20px;border-radius:8px">Ver el reporte completo</a></p>
<p style="margin:0 0 8px;text-align:center;font-size:12px;color:${_e.suave}">Si el botón no abre, copiá esta dirección: ${ne(o)}</p>`:Io("Para que el correo traiga el enlace al reporte completo, cargá la dirección pública en Datos → Configuración.");return`<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${ne(Ec(e.periodo,a))}</title></head>
<body style="margin:0;padding:0;background:${_e.fondo};font-family:Arial,Helvetica,sans-serif;color:${_e.texto}">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${_e.fondo}"><tr><td align="center" style="padding:12px 4px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:640px;background:#ffffff;border:1px solid ${_e.borde};border-radius:12px">
<tr><td style="background:${_e.marca};color:#ffffff;padding:16px 14px;border-radius:12px 12px 0 0">
<div style="font-size:20px;font-weight:700">Chipa Tía</div>
<div style="font-size:14px">${e.periodo==="hoy"?`Resumen parcial de hoy · ${ne(Mt("hoy",a.desde,a.hasta))} · lo cargado hasta las ${mc(a)}`:`Resumen ${pc[e.periodo]} · ${ne(Mt(e.periodo,a.desde,a.hasta))}`}</div>
</td></tr>
<tr><td style="padding:16px 12px">
<p style="margin:0 0 12px;font-size:13px;color:${_e.suave}">Todos los sectores · fechas y horas de Paraguay</p>
${u.join(`
`)}
${E}
<p style="margin:20px 0 0;font-size:12px;color:${_e.suave}">Generado el ${ne(xa(a.generadoEn))} (hora de Paraguay) por el sistema de producción de Chipa Tía.</p>
</td></tr></table>
</td></tr></table>
</body></html>`}async function qm(e,a,o,i){const{desde:t,hasta:r}=a==="hoy"?{desde:o,hasta:o}:Uu(a,o),[s,u,c,p]=await Promise.all([rr(e.DB),lc(e.DB,{desde:t,hasta:r,sector:null}),A(e.DB,"SELECT id, nombre FROM sectores ORDER BY orden"),Nd(e.DB,null)]),E=Dm(s.urlPublica,t,r);return{destino:s.correoReportes,asunto:Ec(a,u),html:Mm({periodo:a,reporte:u,sectores:Object.fromEntries(c.map(m=>[m.id,m.nombre])),enlace:E,alertas:p}),enlace:E,reporte:u}}async function jm(e,a,o,i){const t=await qm(e,a,o),r={destino:t.destino,asunto:t.asunto,html:t.html},s=e.MODO_DEMO?"Es la demo: no se envían correos. Así se vería el resumen.":t.destino?e.RESEND_API_KEY?e.CORREO_REMITENTE?null:"Falta el remitente de los correos (CORREO_REMITENTE en wrangler.jsonc).":"Falta la clave de Resend (RESEND_API_KEY) en Cloudflare. Ver docs/despliegue.md.":"Falta el correo que recibe los resúmenes: cargalo en Datos → Configuración.";if(s)return{enviado:!1,...r,motivo:s};try{const u=await fetch("https://api.resend.com/emails",{method:"POST",headers:{Authorization:`Bearer ${e.RESEND_API_KEY}`,"Content-Type":"application/json"},body:JSON.stringify({from:e.CORREO_REMITENTE,to:t.destino.split(/\s*,\s*/).filter(Boolean),subject:t.asunto,html:t.html})});if(!u.ok){const c=await u.json().catch(()=>null);return{enviado:!1,...r,motivo:`Resend no aceptó el correo (${u.status}${c?.message?`: ${c.message}`:""}).`}}return{enviado:!0,...r}}catch{return{enviado:!1,...r,motivo:"No se pudo conectar con Resend. Probá de nuevo en un rato."}}}const Fm=()=>({cocinado:0,guardado:0,enviado:0,vendido:0});async function Hm(e,a){const[o,i]=await Promise.all([A(e,`SELECT p.dia, p.sector, SUM(i.cocinado) AS cocinado, SUM(i.guardado) AS guardado
         FROM produccion_items i
         JOIN producciones p ON p.id = i.produccion_id
         JOIN productos pr ON pr.id = i.producto_id
         JOIN sectores s ON s.id = p.sector
        WHERE p.dia >= ? AND p.dia <= ?
        GROUP BY p.dia, p.sector`,a.desde,a.hasta),A(e,`SELECT m.dia, m.sector,
              -SUM(CASE WHEN m.tipo = 'envio' AND m.sucursal_id IS NOT NULL THEN m.cantidad ELSE 0 END) AS enviado,
              -SUM(CASE WHEN m.tipo = 'salida_venta' AND m.cantidad < 0 THEN m.cantidad ELSE 0 END) AS vendido
         FROM movimientos m
         JOIN productos pr ON pr.id = m.producto_id
         JOIN sectores s ON s.id = m.sector
        WHERE m.tipo IN ('envio', 'salida_venta') AND m.dia >= ? AND m.dia <= ?
        GROUP BY m.dia, m.sector`,a.desde,a.hasta)]),t=new Map;for(let r=a.desde;r<=a.hasta;r=Re(r,1))t.set(r,{dia:r,sectores:Object.fromEntries(Sa.map(s=>[s,Fm()]))});for(const r of o){const s=t.get(r.dia)?.sectores[r.sector];s&&Object.assign(s,{cocinado:r.cocinado,guardado:r.guardado})}for(const r of i){const s=t.get(r.dia)?.sectores[r.sector];s&&Object.assign(s,{enviado:r.enviado,vendido:r.vendido})}return{desde:a.desde,hasta:a.hasta,dias:[...t.values()]}}const ki=new Ae,Pm=["hoy","diario","semanal","mensual"],$m=1100,Wm=(e,a)=>(Date.parse(`${a}T00:00:00Z`)-Date.parse(`${e}T00:00:00Z`))/864e5;function _c(e){const a=sa(),o=ce(e.desde,"Desde")??a,i=ce(e.hasta,"Hasta")??(e.desde?o:a);if(o>i)throw T("La fecha desde no puede ser posterior a la fecha hasta.");if(Wm(o,i)>$m)throw T("Elegí un período de hasta tres años.");return{desde:o,hasta:i}}ki.get("/reportes",$("reportes.ver"),async e=>{const a=e.req.query(),{desde:o,hasta:i}=_c(a),t=we(e.get("usuario"),a.sector);return e.json(await lc(e.env.DB,{desde:o,hasta:i,sector:t}))});ki.get("/reportes/serie",$("reportes.ver"),async e=>e.json(await Hm(e.env.DB,_c(e.req.query()))));ki.post("/reportes/enviar",$("reportes.correo","Solo el administrador puede hacer esto."),async e=>{const a=await B(e),o=a.periodo===void 0?"diario":yo(a.periodo,Pm,"El período del resumen");return e.json(await jm(e.env,o,sa()))});const Vo=$("usuarios.gestionar","Solo el administrador puede hacer esto."),No=new Ae,Xm=/^[\p{Ll}\p{N}._-]{2,40}$/u;function Bm(e){const a=W(e,"el usuario",{max:40}).toLowerCase();if(/\s/.test(a))throw T("El usuario no puede tener espacios.");if(!Xm.test(a))throw T("El usuario tiene que tener entre 2 y 40 letras o números (se permiten punto y guion).");return a}function Tc(e,a){if(typeof e!="string"||!gt.includes(e)||e==="dev"&&a.rol!=="dev")throw T("Elegí el rol.");return e}async function Nc(e,a,o,i){if(a==="productor"){const t=o.sectores??(i?.rol==="productor"?i.sectores:void 0);if(!Array.isArray(t)||t.some(s=>!Sa.includes(s)))throw T("Elegí los sectores en los que trabaja.");const r=Sa.filter(s=>t.includes(s));if(!r.length)throw T("Elegí al menos un sector.");return{sectores:r,puntos:[]}}if(a==="vendedor"){const t=o.puntos??(i?.rol==="vendedor"?i.puntos:void 0),r=await Fl(e,t);if(r.length!==1)throw T("Elegí la caja de este vendedor: cada vendedor tiene una sola.");return{sectores:[],puntos:r}}return{sectores:[],puntos:[]}}function hc(e,a,o){return[R(e,"DELETE FROM usuarios_alcance WHERE usuario_id = ?",a),...[...o.sectores,...o.puntos].map(i=>R(e,"INSERT INTO usuarios_alcance (usuario_id, alcance) VALUES (?, ?)",a,i))]}const In=(e,a)=>e.length===a.length&&e.every((o,i)=>o===a[i]),xm=/^\s|\s$/,ur=vi;function fc(e){if(typeof e!="string"||!e)throw T("Escribí la contraseña.");if(xm.test(e))throw T("La contraseña no puede empezar ni terminar con espacios.");if(e.length<ui)throw T(`La contraseña tiene que tener al menos ${ui} caracteres.`);if(e.length>200)throw T("La contraseña es demasiado larga.");return e}async function Fo(e,a,o){const i=await H(e,`SELECT ${fi} FROM usuarios WHERE id = ? AND borrado_en IS NULL`,a);if(!i||o&&i.rol==="dev"&&o.rol!=="dev")throw Z("No se encontró ese usuario.");return bi(i)}const Vm=e=>e instanceof Error&&/UNIQUE/i.test(e.message),An=e=>F("usuario_repetido",`Ya existe el usuario «${e}». Elegí otro.`);No.get("/usuarios",Vo,async e=>{const a=e.get("usuario"),i=(await A(e.env.DB,`SELECT ${fi} FROM usuarios WHERE borrado_en IS NULL`)).map(bi).filter(t=>t.rol!=="dev"||a.rol==="dev").sort((t,r)=>Number(r.activo)-Number(t.activo)||gt.indexOf(t.rol)-gt.indexOf(r.rol)||t.nombre.localeCompare(r.nombre,"es"));return e.json(i)});No.post("/usuarios",Vo,async e=>{const a=await B(e),o=e.get("usuario"),i=W(a.nombre,"el nombre",{max:80}),t=Bm(a.usuario),r=Tc(a.rol,o),s=await Nc(e.env.DB,r,a),u=await gi(fc(a.clave));if(await H(e.env.DB,"SELECT id FROM usuarios WHERE usuario = ?",t))throw An(t);const c=k(),p={id:c,nombre:i,usuario:t,rol:r,...s,activo:!0,debeCambiarClave:ur(r),creadoEn:K().fecha};try{await e.env.DB.batch([R(e.env.DB,"INSERT INTO usuarios (id, nombre, usuario, clave_hash, rol, activo, debe_cambiar_clave, creado_en) VALUES (?, ?, ?, ?, ?, 1, ?, ?)",c,i,t,u,r,Number(p.debeCambiarClave),p.creadoEn),...hc(e.env.DB,c,s),ee(e.env.DB,{tabla:"usuarios",registroId:c,accion:"crear",usuarioId:o.id,despues:p})])}catch(E){throw Vm(E)?An(t):E}return e.json(await Fo(e.env.DB,c))});No.patch("/usuarios/:id",Vo,async e=>{const a=await B(e),o=e.get("usuario"),i=e.env.DB,t=await Fo(i,e.req.param("id"),o),r={...t};if(a.nombre!==void 0&&(r.nombre=W(a.nombre,"el nombre",{max:80})),a.rol!==void 0&&(r.rol=Tc(a.rol,o)),a.activo!==void 0&&(r.activo=Me(a.activo,"activo")),a.nombre===void 0&&a.rol===void 0&&a.activo===void 0&&a.sectores===void 0&&a.puntos===void 0)throw T("No hay nada para cambiar.");if(Object.assign(r,await Nc(e.env.DB,r.rol,a,t)),t.id===o.id){if(!r.activo)throw te("No podés desactivar tu propio usuario.");if(r.rol!==t.rol)throw te(`No podés quitarte el rol de ${t.rol==="dev"?"Dev":"administrador"}.`)}const s=!In(t.sectores,r.sectores)||!In(t.puntos,r.puntos),u=[R(i,"UPDATE usuarios SET nombre = ?, rol = ?, activo = ? WHERE id = ?",r.nombre,r.rol,r.activo,t.id),...s?hc(i,t.id,r):[]];t.debeCambiarClave&&!ur(r.rol)&&(r.debeCambiarClave=!1,u.push(R(i,"UPDATE usuarios SET debe_cambiar_clave = 0 WHERE id = ?",t.id))),(!r.activo||r.rol!==t.rol||s)&&u.push(R(i,"DELETE FROM sesiones WHERE usuario_id = ?",t.id));const c=t.activo&&!r.activo?"desactivar":!t.activo&&r.activo?"activar":"editar";return u.push(ee(i,{tabla:"usuarios",registroId:t.id,accion:c,usuarioId:o.id,antes:t,despues:r})),await i.batch(u),e.json(await Fo(i,t.id))});No.post("/usuarios/:id/clave",Vo,async e=>{const a=await B(e),o=e.get("usuario"),i=e.env.DB,t=await Fo(i,e.req.param("id"),o);if(t.id===o.id)throw T("Para cambiar tu propia contraseña usá «Configuración → Cambiar mi contraseña».");const r=await gi(fc(a.clave)),s=ur(t.rol);return await i.batch([R(i,"UPDATE usuarios SET clave_hash = ?, debe_cambiar_clave = ? WHERE id = ?",r,Number(s),t.id),R(i,"DELETE FROM sesiones WHERE usuario_id = ?",t.id),ee(i,{tabla:"usuarios",registroId:t.id,accion:"restablecer_clave",usuarioId:o.id,antes:{debeCambiarClave:t.debeCambiarClave},despues:{debeCambiarClave:s}})]),e.json({ok:!0})});No.post("/usuarios/borrar",Vo,async e=>{const a=await B(e),o=e.get("usuario"),i=e.env.DB;if(!Array.isArray(a.ids)||a.ids.length===0)throw T("Elegí al menos un usuario.");if(a.ids.length>100)throw T("Demasiados usuarios de una vez.");const t=[...new Set(a.ids.map(c=>W(c,"el usuario",{max:60})))];if(typeof a.clave!="string"||!a.clave)throw T("Escribí tu contraseña para confirmar.");const r=await H(i,"SELECT clave_hash FROM usuarios WHERE id = ?",o.id);if(!r||!await Ht(a.clave,r.clave_hash))throw T("La contraseña no es correcta.");const s=await Promise.all(t.map(c=>Fo(i,c,o)));if(s.some(c=>c.rol==="admin"||c.rol==="dev"))throw te("No se puede borrar un administrador.");const u=K().fecha;return await i.batch(s.flatMap(c=>[R(i,"UPDATE usuarios SET activo = 0, borrado_en = ?, usuario = usuario || '~' || id WHERE id = ?",u,c.id),R(i,"DELETE FROM sesiones WHERE usuario_id = ?",c.id),ee(i,{tabla:"usuarios",registroId:c.id,accion:"borrar",usuarioId:o.id,antes:c})])),e.json({borrados:s.length})});function vc(){const e=new Ae().basePath("/api");return e.onError((a,o)=>a instanceof aa?o.json({error:{codigo:a.codigo,mensaje:a.message}},a.estado):hi(a)?o.json({error:{codigo:"stock_insuficiente",mensaje:"No hay stock suficiente para esa salida."}},409):(console.error(a),o.json({error:{codigo:"error_interno",mensaje:"Ocurrió un error inesperado. Probá de nuevo."}},500))),e.notFound(a=>a.json({error:{codigo:"no_encontrado",mensaje:"Ruta desconocida."}},404)),e.get("/salud",a=>a.json({ok:!0})),e.route("/auth",Da),e.use("*",Li,Ml),e.route("/",No),e.route("/",Ee),e.route("/",zi),e.route("/",ca),e.route("/",Ua),e.route("/",Pi),e.route("/",ji),e.route("/",ze),e.route("/",Ri),e.route("/",ge),e.route("/",Ze),e.route("/",ua),e.route("/",Ja),e.route("/",ki),e.route("/",ya),e.route("/",Td),e}const zm=`-- Esquema inicial de la base (Cloudflare D1 / SQLite).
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
`,km=`-- Catálogo inicial (generado con \`npm run catalogo\` desde src/server/semilla.ts; no editar a mano).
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
`,Gm=`-- Índices para las consultas que crecen con los años de datos (D1 lee cada fila que no encuentra por índice).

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
`,Ym=`-- Solo el administrador cambia contraseñas: a los operadores ya no se les pide que elijan la suya al entrar.
UPDATE usuarios SET debe_cambiar_clave = 0 WHERE rol <> 'admin';
`,Km=`-- Usuarios borrados por el administrador: dejan de aparecer y de poder entrar, pero sus registros quedan en el
-- historial con su nombre. El nombre de usuario se libera para poder volver a usarlo.
ALTER TABLE usuarios ADD COLUMN borrado_en TEXT;
`,Jm=`-- G06: foto opcional en los reportes de limpieza (clave del archivo en R2 o en \`archivos\`,
-- como \`lecturas.foto_clave\`; las fotos no se borran automáticamente por antigüedad).
ALTER TABLE limpiezas ADD COLUMN foto_clave TEXT;

-- G08: cada cuántos días como máximo hay que limpiar un área (1 = todos los días, 7 = una vez por semana).
-- NULL = sin exigencia.
ALTER TABLE areas_limpieza ADD COLUMN frecuencia_dias INTEGER;

-- Índices históricos para consultas por fecha entre los registros que tienen foto.
CREATE INDEX lecturas_con_foto ON lecturas(fecha) WHERE foto_clave IS NOT NULL;
CREATE INDEX limpiezas_con_foto ON limpiezas(fecha) WHERE foto_clave IS NOT NULL;
`,Qm=`-- C05: finalidad del stock en frío. Cada unidad guardada es para «reposicion» (reponer la venta del propio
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
`,Zm=`-- E03: cantidad que cada lote de chipa consumió de cada lote de materia prima, en la unidad del lote de materia prima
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
`,eE=`-- Etapa 1 de la ampliación (2026-11-15): roles nuevos, stock obligatorio por producto e incidencias de máquinas.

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
`,aE=`-- Etapa 2 de la ampliación (M10): categorías de productos, proveedores, compras y pagos a proveedores.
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
`,oE=`-- Etapa 3 de la ampliación (M11–M14): precios de venta, caja, ventas, factura preimpresa e ingresos y egresos.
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
`,iE=`-- Compras sin proveedor y código de producto.
-- 1) Proveedor fijo «Sin nombre», para las compras a proveedores locales que no dan nombre ni factura (huevo, queso).
--    No se edita ni se lista entre los proveedores; sus compras y pagos funcionan igual que los demás.
INSERT INTO proveedores (id, nombre, ruc, telefono, notas, activo, creado_en)
VALUES ('prov-sin-nombre', 'Sin nombre', '', '', 'Compras sin proveedor identificado', 1, '2026-11-15T00:00:00.000Z');

-- 2) Código del producto (opcional), para buscarlo por código además de por nombre.
ALTER TABLE productos ADD COLUMN codigo TEXT NOT NULL DEFAULT '';
CREATE INDEX productos_codigo ON productos(codigo) WHERE codigo <> '';
`,tE=`-- Tipo de producto. Las compras son solo de materias primas (queso Paraguay, carne fileteada, harina 000) y de productos
-- de venta directa (gaseosas, cerveza, agua); lo que se elabora (chipa, sopa, marinera) no se compra.
-- Todos los productos que ya había son elaborados.
ALTER TABLE productos ADD COLUMN tipo TEXT NOT NULL DEFAULT 'elaborado' CHECK (tipo IN ('elaborado', 'materia_prima', 'reventa'));
`,rE=`-- Stock por depósitos (Mati, 2026-11-21). El stock deja de tener «finalidad» (reponer venta / sucursales) y pasa a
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
`,nE=`-- Depósitos como los pidió Mati (2026-11-21, segunda vuelta):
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
`,sE=`-- La materia prima de Chipería que entra con una compra crea su lote de materia prima (E01) sola, sin cargarlo dos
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
`,dE=`-- Categorías de productos nuevas (Mati, 2026-11-21). Reemplazan a Chipería, Chipitas y Heladería:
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
`,cE=`-- «Minutas» (Mati, 2026-11-21): subcategoría dentro de «Chipas y bocaditos» para las comidas rápidas que se hacen al
-- momento (hamburguesa, sándwiches, pollo frito; milanesa o lomito si se agregan). Solo se tocan los productos del
-- catálogo que siguen en esa categoría y sin subcategoría: si el administrador ya les puso otra, se respeta.
UPDATE productos SET subcategoria = 'Minutas'
 WHERE subcategoria = ''
   AND categoria_id IN (SELECT id FROM categorias WHERE lower(nombre) = lower('Chipas y bocaditos'))
   AND nombre IN ('Hamburguesa', 'Sándwich de milanesa', 'Sándwich de pollo', 'Sándwich de JyQ', 'Sándwich de verdura',
                  'Pollo muslo (frito)');
`,uE=`-- Depósitos por tipo (Mati, 2026-11-21, tercera vuelta). Arriba de la pantalla van los TIPOS de depósito y, en cada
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
`,lE=`-- Factura preimpresa de Chipa Tía (M12): la hoja trae «Dirección» del cliente.
ALTER TABLE ventas ADD COLUMN cliente_direccion TEXT NOT NULL DEFAULT '';
`,pE=`-- Qué categorías compra cada sector (Mati, 2026-11-21). El administrador y el supervisor compran todo; el cajero no compra.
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
`,mE=`-- Pagos en varias partes (pagos híbridos): una factura se paga, en un mismo registro, con partes de distintos medios.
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
`,EE=`-- Rol Caja Comedor (Mati, 2026-11-21): vende y factura como el cajero, pero en su propia caja, y lo que vende sale del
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
`,_E=`-- La materia prima no es un depósito (Mati, 2026-11-23). Lo comprado para producir (queso, harina) sigue guardado con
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
`,TE=`-- Planilla RE-09.10 «Registro de Limpieza: Transporte y Mantenimiento» (fotos de Mati, 2026-11-23), que faltaba.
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
`,NE=`-- Tres talonarios de factura (Mati, 2026-11-24): Chipa Tía (frente), Chipa Tía Comedor y ChipaSticks, cada uno con su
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
`,hE=`-- Una planilla de limpieza mal cargada no se borra: el supervisor o el administrador la anula con un motivo
-- (Mati, 2026-11-23). Queda en el historial como anulada y deja de contar para el visto bueno, los reportes y
-- las alertas de áreas sin limpiar.
ALTER TABLE limpiezas ADD COLUMN anulada_por TEXT REFERENCES usuarios(id);
ALTER TABLE limpiezas ADD COLUMN anulada_en TEXT;
ALTER TABLE limpiezas ADD COLUMN motivo_anulacion TEXT;
`,fE=`-- Un solo número para la materia prima (revisión 2026-11-30, C2). Los lotes de materia prima cargados a mano en Lotes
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
`,vE=`-- Caja del comedor: mesas y pesaje (acordado con Mati). Buffet por kilo, autoservicio, sin mozos ni comandas: la caja del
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
`,bE=`-- Cinco roles (Mati, 2026-12-18): Dev, Admin, Supervisor, Vendedor y Productor. Los tres primeros tienen alcance global;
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
`,gE=`-- Categorías separadas y un precio para cada caja (Mati, 2026-12-18).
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
`,LE=`-- Producción en dos tablas (Mati, 2026-12-18): en «Sale» cada fila elige su destino, así que lo cocinado de cada
-- producto puede ir a un depósito de venta distinto (la chipa a Venta frente, el postre a Venta comedor). Hasta ahora el
-- depósito de venta era uno por carga (\`producciones.deposito_venta_id\`), que queda como el de la carga (el del primer
-- producto). Las cargas anteriores toman el de su carga.
ALTER TABLE produccion_items ADD COLUMN deposito_venta_id TEXT REFERENCES depositos(id);
UPDATE produccion_items SET deposito_venta_id = (SELECT p.deposito_venta_id FROM producciones p WHERE p.id = produccion_items.produccion_id);
`,RE=`-- Foto de cada producto (Mati, 2026-12-18): en Producción cada producto se muestra con su foto y el nombre abajo; sin
-- foto, con sus iniciales. Clave del archivo en R2 o en \`archivos\`, como las fotos de limpieza; NULL = sin foto.
-- La clave cambia en cada foto nueva, así la app sabe que tiene que volver a pedirla.
ALTER TABLE productos ADD COLUMN imagen_clave TEXT;
`,SE=`-- Lotes por proveedor y por sector (Mati, 2026-12-18). Borrón y cuenta nueva: los lotes anteriores se borran.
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
`,OE=`-- Varios puntos de venta de cada tipo (Mati, 2026-12-18). Hasta ahora había dos cajas fijas: la del frente y la del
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
`,IE=`-- Conservar el id de la primera cámara: no se mueven saldos, lotes ni máquinas.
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
`,AE=`-- Los códigos vacíos no se reservan. Las bases antiguas pueden tener duplicados:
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
`;class Ni{constructor(a,o,i=[]){this.d1=a,this.sql=o,this.valores=i}d1;sql;valores;bind(...a){if(a.some(o=>o===void 0))throw new Error("D1_TYPE_ERROR: undefined no es un valor válido");return new Ni(this.d1,this.sql,a)}ejecutar(){const a=this.d1.db.prepare(this.sql);try{a.bind(this.valores);const o=[];for(;a.step();)o.push(a.getAsObject());return{results:o,success:!0,meta:{changes:this.d1.db.getRowsModified()}}}finally{a.free()}}async first(){return this.ejecutar().results[0]??null}async all(){return this.ejecutar()}async run(){const a=this.ejecutar();return this.d1.alEscribir?.(),a}}class wn{constructor(a){this.db=a,a.run("PRAGMA foreign_keys = ON")}db;alEscribir;prepare(a){return new Ni(this,a)}async batch(a){this.db.run("SAVEPOINT lote");let o;try{o=a.map(i=>{if(!(i instanceof Ni))throw new Error("Sentencia ajena en batch");return i.ejecutar()})}catch(i){throw this.db.run("ROLLBACK TO lote"),this.db.run("RELEASE lote"),i}return this.db.run("RELEASE lote"),this.alEscribir?.(),o}exportar(){const a=this.db.export();return this.db.run("PRAGMA foreign_keys = ON"),a}exec(a){this.db.exec(a)}}const Cn=Object.assign({"../../migrations/0001_inicial.sql":zm,"../../migrations/0002_catalogo.sql":km,"../../migrations/0003_indices.sql":Gm,"../../migrations/0004_claves_solo_admin.sql":Ym,"../../migrations/0005_usuarios_borrados.sql":Km,"../../migrations/0006_fotos_limpieza.sql":Jm,"../../migrations/0007_stock_finalidad.sql":Qm,"../../migrations/0008_consumo_lotes.sql":Zm,"../../migrations/0009_roles_stock_obligatorio.sql":eE,"../../migrations/0010_compras.sql":aE,"../../migrations/0011_ventas_caja.sql":oE,"../../migrations/0012_compras_sin_proveedor.sql":iE,"../../migrations/0013_tipo_producto.sql":tE,"../../migrations/0014_depositos.sql":rE,"../../migrations/0015_depositos_venta_almacenes.sql":nE,"../../migrations/0016_lote_mp_desde_compra.sql":sE,"../../migrations/0017_categorias_nuevas.sql":dE,"../../migrations/0018_minutas.sql":cE,"../../migrations/0019_tipos_deposito.sql":uE,"../../migrations/0020_factura_direccion.sql":lE,"../../migrations/0021_compras_por_sector.sql":pE,"../../migrations/0021_pagos_en_partes.sql":mE,"../../migrations/0022_caja_comedor.sql":EE,"../../migrations/0023_materia_prima_sin_deposito.sql":_E,"../../migrations/0024_limpieza_transporte.sql":TE,"../../migrations/0025_talonarios.sql":NE,"../../migrations/0026_limpiezas_anuladas.sql":hE,"../../migrations/0027_lotes_mp_al_stock.sql":fE,"../../migrations/0028_mesas.sql":vE,"../../migrations/0029_cinco_roles.sql":bE,"../../migrations/0030_categorias_precio_comedor.sql":gE,"../../migrations/0031_produccion_venta_por_producto.sql":LE,"../../migrations/0032_imagen_producto.sql":RE,"../../migrations/0033_lotes_proveedor.sql":SE,"../../migrations/0034_puntos_venta.sql":OE,"../../migrations/0035_depositos_y_camaras.sql":IE,"../../migrations/0036_codigo_producto_unico.sql":AE}),bc="1234",Dn=[{id:"usr-chiperia",nombre:"Encargado Chipería",usuario:"chiperia",rol:"productor",alcance:["chiperia"]},{id:"usr-chipitas",nombre:"Encargado Chipitas",usuario:"sticks",rol:"productor",alcance:["chipitas"]},{id:"usr-panaderia",nombre:"Encargado Panadería",usuario:"panaderia",rol:"productor",alcance:["panaderia"]},{id:"usr-cocina",nombre:"Encargado Cocina",usuario:"cocina",rol:"productor",alcance:["cocina"]},{id:"usr-supervisor",nombre:"Supervisión",usuario:"supervisor",rol:"supervisor",alcance:[]},{id:"usr-cajero",nombre:"Caja",usuario:"cajero",rol:"vendedor",alcance:["frente"]},{id:"usr-comedor",nombre:"Caja Comedor 1",usuario:"comedor",rol:"vendedor",alcance:["comedor"]},{id:"usr-comedor2",nombre:"Caja Comedor 2",usuario:"comedor2",rol:"vendedor",alcance:["comedor-2"]},{id:"usr-admin",nombre:"Administración",usuario:"admin",rol:"admin",alcance:[]},{id:"usr-dev",nombre:"Dev",usuario:"dev",rol:"dev",alcance:[]}],wE=[{id:"suc-centro",nombre:"Sucursal Centro"},{id:"suc-ruta1",nombre:"Sucursal Ruta 1"},{id:"suc-encarnacion",nombre:"Sucursal Encarnación"}];let yn=null;function Un(e){const a=Object.keys(Cn).sort(),o=Number(e.db.exec("PRAGMA user_version")[0]?.values[0][0]??0),i=e.db.exec("SELECT 1 FROM sqlite_master WHERE name = 'usuarios'").length>0,t=o===0&&i?4:o;for(const r of a.slice(t))e.exec(Cn[r]);e.db.exec(`PRAGMA user_version = ${a.length}`)}async function Mn(e,a){if(a){const s=new wn(new e.Database(a));return Un(s),s}const o=new wn(new e.Database);Un(o),yn??=gi(bc);const i=await yn,t=new Date().toISOString(),r=[...Dn.map(s=>o.prepare("INSERT INTO usuarios (id, nombre, usuario, clave_hash, rol, activo, debe_cambiar_clave, creado_en) VALUES (?, ?, ?, ?, ?, 1, 0, ?)").bind(s.id,s.nombre,s.usuario,i,s.rol,t)),...Dn.flatMap(s=>s.alcance.map(u=>o.prepare("INSERT INTO usuarios_alcance (usuario_id, alcance) VALUES (?, ?)").bind(s.id,u))),...wE.map(s=>o.prepare("INSERT INTO sucursales (id, nombre, activo) VALUES (?, ?, 1)").bind(s.id,s.nombre))];return await o.batch(r),o}const qn=14;function CE(e){return()=>{e|=0,e=e+1831565813|0;let a=Math.imul(e^e>>>15,1|e);return a=a+Math.imul(a^a>>>7,61|a)^a,((a^a>>>14)>>>0)/4294967296}}const DE=(e,a)=>new Date(Date.parse(`${e}T00:00:00-03:00`)+Math.round(a*3600)*1e3).toISOString();async function yE(e){const a=vc(),o={DB:e,MODO_DEMO:"1"},i=CE(20261009),t=(y,P)=>y+Math.floor(i()*(P-y+1));async function r(y,P,me,se){const Ne=await a.fetch(new Request(`http://demo.local/api${me}`,{method:P,headers:{Authorization:`Bearer ${y}`,...se===void 0?{}:{"Content-Type":"application/json"}},body:se===void 0?void 0:JSON.stringify(se)}),o),qe=await Ne.json();if(!Ne.ok)throw new Error(`${P} ${me}: ${JSON.stringify(qe)}`);return qe}async function s(y){return(await(await a.fetch(new Request("http://demo.local/api/auth/login",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({usuario:y,clave:bc})}),o)).json()).token}const u=(y,...P)=>e.db.run(y,P);u("UPDATE depositos SET maquina_id = 'maq-cocina-2' WHERE id = 'frio'"),u("UPDATE depositos SET maquina_id = 'maq-chiperia-1' WHERE id = 'c2'");async function c(y,P,me){const se=DE(y,P);if(se>new Date(Date.now()-6e4).toISOString())return null;const Ne=new Date(Date.now()-1).toISOString(),qe=await me();for(const be of["producciones","movimientos","lecturas","limpiezas","compras","pagos_proveedor"])u(`UPDATE ${be} SET fecha = ?, dia = ? WHERE fecha >= ?`,se,y,Ne);u("UPDATE limpiezas SET controlado_en = ? WHERE controlado_en >= ?",se,Ne),u("UPDATE producciones SET corregido_en = ? WHERE corregido_en >= ?",se,Ne);const Ce=e.db.exec("SELECT id, antes, despues FROM auditoria WHERE fecha >= ?",[Ne])[0]?.values??[],Be=be=>typeof be=="string"?be.replace(/\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?Z/g,ke=>ke>=Ne?se:ke):be;for(const[be,ke,$e]of Ce)u("UPDATE auditoria SET fecha = ?, antes = ?, despues = ? WHERE id = ?",se,Be(ke),Be($e),be);const ho=(e.db.exec("SELECT DISTINCT codigo FROM lotes_mp WHERE creado_en >= ? AND codigo IS NOT NULL",[Ne])[0]?.values??[]).map(be=>be[0]);for(const be of ho)p(be,y);return u("UPDATE lotes_mp SET fecha_ingreso = ? WHERE creado_en >= ?",y,Ne),u("UPDATE lotes_mp SET creado_en = ? WHERE creado_en >= ?",se,Ne),qe}function p(y,P){const me=e.db.exec("SELECT proveedor_id, numero FROM lotes_proveedor WHERE codigo = ?",[y])[0]?.values[0];if(!me)return;const[se,Ne]=me,qe=y.slice(0,3);let Ce;if(Ne===0)Ce=`${qe}-${P.slice(2).replaceAll("-","")}`,Ce!==y&&(u("DELETE FROM lotes_proveedor WHERE codigo = ?",y),u("INSERT OR IGNORE INTO lotes_proveedor (codigo, proveedor_id, dia, numero) VALUES (?, ?, ?, 0)",Ce,se,P));else{const Be=e.db.exec("SELECT COALESCE(MAX(numero), 0) + 1 FROM lotes_proveedor WHERE proveedor_id = ? AND dia = ? AND codigo <> ?",[se,P,y])[0]?.values[0][0]??1;Ce=`${qe}-${P.slice(2).replaceAll("-","")}-${Be}`,u("UPDATE lotes_proveedor SET codigo = ?, dia = ?, numero = ? WHERE codigo = ?",Ce,P,Be,y)}u("UPDATE lotes_mp SET codigo = ? WHERE codigo = ?",Ce,y),u("UPDATE movimientos SET lote = ? WHERE lote = ?",Ce,y),u("UPDATE compra_items SET lote = ? WHERE lote = ?",Ce,y)}function E(y,P){if(!y?.lote)return null;const me=e.db.exec("SELECT COALESCE(MAX(amasada), 0) + 1 FROM lotes_chipa WHERE dia = ? AND sector = ? AND id <> ?",[P,y.sector,y.lote.id])[0]?.values[0][0]??1,se=`${y.lote.codigo.slice(0,2)}-${P.slice(2).replaceAll("-","")}-${me}`;return u("UPDATE lotes_chipa SET codigo = ?, dia = ?, amasada = ? WHERE id = ?",se,P,me,y.lote.id),u("UPDATE movimientos SET lote = ? WHERE lote = ?",se,y.lote.codigo),se}const m={admin:await s("admin"),supervisor:await s("supervisor"),chiperia:await s("chiperia"),chipitas:await s("sticks"),panaderia:await s("panaderia"),cocina:await s("cocina")},b=sa(),h=Re(b,-qn),L=typeof location>"u"?"https://darkronier.github.io/Chipa-Tia-IS":location.href.split("#")[0].replace(/\/$/,"");await r(m.admin,"PATCH","/config",{correoReportes:"administracion@chipatia.com.py",urlPublica:L}).catch(()=>{}),await c(h,6,async()=>{for(const[y,P]of[["prod-cocina-10",24],["prod-cocina-15",10],["prod-cocina-04",18]])await r(m.admin,"POST","/ajustes",{sector:"cocina",productoId:y,tipo:"stock_inicial",cantidad:P,motivo:"Stock existente al empezar a usar el sistema"})});for(const[y,P,me]of[["prod-chiperia-01",3e3,null],["prod-chiperia-02",3500,null],["prod-chiperia-03",4e3,null],["prod-chiperia-04",4500,null],["prod-chiperia-05",5e3,null],["prod-chipitas-01",6e3,null],["prod-panaderia-01",1e3,null],["prod-cocina-04",5e3,null],["prod-cocina-10",6e3,null],["prod-cocina-15",7e3,null],["prod-cocina-02",6e3,7e3],["prod-cocina-03",4e3,5e3],["prod-cocina-25",null,35e3],["prod-cocina-26",null,15e3]])await r(m.admin,"PATCH",`/productos/${y}`,{precioVenta:P,precioComedor:me});const C=new Map;for(const[y,P,me,se,Ne,qe,Ce=Ne]of[["chiperia","Queso Paraguay","kg","materia_prima",null,null],["chiperia","Almidón de mandioca","kg","materia_prima",null,null],["panaderia","Harina 000","kg","materia_prima",null,null],["cocina","Carne fileteada","kg","materia_prima",null,null],["cocina","Leche entera 1 L","unidades","materia_prima",9e3,null,null],["cocina","Gaseosa 500 ml","unidades","reventa",8e3,"cat-bebidas"],["cocina","Cerveza 1 L","unidades","reventa",15e3,"cat-bebidas"],["cocina","Agua 500 ml","unidades","reventa",5e3,"cat-bebidas"],["cocina","Helado Amandau 1 L","unidades","reventa",35e3,"cat-amandau",null],["cocina","Cucurucho Amandau","unidades","reventa",8e3,"cat-amandau",null],["cocina","Flan casero","unidades","elaborado",7e3,"cat-postres",8e3]]){const Be=await r(m.admin,"POST","/productos",{sector:y,nombre:P,unidad:me,tipo:se,precioVenta:Ne,precioComedor:Ce,categoriaId:qe});C.set(P,Be.id)}await c(h,6.1,async()=>{for(const[y,P,me]of[["cocina","Carne fileteada",300],["panaderia","Harina 000",600],["chiperia","Almidón de mandioca",500]])await r(m.admin,"POST","/ajustes",{sector:y,productoId:C.get(P),depositoId:"materia_prima",tipo:"stock_inicial",cantidad:me,motivo:"Stock existente al empezar a usar el sistema"})});for(let y=1;y<=8;y++)u("INSERT INTO mesas (id, nombre, orden, activa, creada_en) VALUES (?, ?, ?, 1, ?)",`mesa-demo-${y}`,`Mesa ${y}`,y,new Date().toISOString());await c(h,6.2,async()=>{for(const[y,P]of[["prod-cocina-02",40],["prod-cocina-03",40],[C.get("Flan casero"),24],[C.get("Gaseosa 500 ml"),48],[C.get("Cerveza 1 L"),24],[C.get("Agua 500 ml"),36]])await r(m.admin,"POST","/ajustes",{sector:"cocina",productoId:y,depositoId:"comedor",tipo:"stock_inicial",cantidad:P,motivo:"Stock existente al empezar a usar el sistema"})});const j=async(y,P,me,se,Ne="")=>(await r(m.admin,"POST","/proveedores",{nombre:y,codigo:P,ruc:me,telefono:se,notas:Ne})).id,U=await j("Lácteos Tatiana","LAC","80023456-1","0981 222 333","Queso Paraguay fresco y leche. Entrega martes y viernes."),D=await j("Molinos del Sur","MOL","80034567-2","0971 444 555","Harina 000 y 0000 en bolsas de 25 y 50 kg."),N=await j("Distribuidora Central","DIC","80045678-3","021 600 700","Gaseosas, agua y jugos. Pedido mínimo: 5 cajones."),w=await j("Codipsa","COD","80056789-4","0983 111 222","Almidón de mandioca en bolsas de 25 kg."),Y=await j("Lácteos Don Cayo","LDC","80090123-8","0976 555 666","Leche, manteca y queso Paraguay. Paga a 15 días.");for(const[y,P,me,se,Ne]of[["Frigorífico San Lorenzo","FRI","80067890-5","021 580 900","Carne vacuna y de cerdo. Pedido por WhatsApp hasta las 16:00."],["Granja Avícola Itauguá","GRA","80078901-6","0985 333 444","Huevos por maple de 30 y pollo entero."],["Cervecería del Este","CER","80089012-7","061 570 300","Cerveza en lata y retornable. Pasa los jueves."],["Mercado 4 · Puesto Doña Rosa","MER","4567890-1","0991 777 888","Verduras, cebolla y locote. Solo contado."],["Distribuidora Guaraní","DIG","80001234-9","021 290 450","Aceite, azúcar, sal y descartables."]])await j(y,P,me,se,Ne);const V=(y,P,me,se)=>c(P,me,()=>r(y,"POST","/compras",{diaCompra:P,...se}));await r(m.admin,"POST","/gastos-fijos",{nombre:"Alquiler del local",categoria:"Alquiler",importe:45e5,diaDelMes:5}),await r(m.admin,"POST","/gastos-fijos",{nombre:"Sueldo de cajera",importe:28e5,diaDelMes:30,esSueldo:!0});const S=async(y,P,me,se)=>await c(me,6.5,()=>r(m.chiperia,"POST","/lotes-mp",{productoId:C.get(y),proveedorId:P,cantidad:se})),X=await S("Queso Paraguay",U,h,120),x=await S("Almidón de mandioca",w,h,800),G=await S("Harina 000",D,h,600),M=await V(m.chiperia,Re(h,7),6.5,{proveedorId:U,comprobante:"001-002-0004512",vencimiento:Re(h,22),items:[{productoId:C.get("Queso Paraguay"),cantidad:120,precioUnitario:32e3}]}),re={id:e.db.exec("SELECT id FROM lotes_mp WHERE compra_id = ?",[M.id])[0].values[0][0]};await V(m.supervisor,Re(h,7),9,{proveedorId:U,comprobante:"001-002-0004519",items:[{productoId:C.get("Leche entera 1 L"),cantidad:60,precioUnitario:6500}]});const Le=await V(m.panaderia,Re(h,3),8,{proveedorId:D,comprobante:"001-001-0019876",items:[{productoId:C.get("Harina 000"),cantidad:200,precioUnitario:4500}]});await V(m.supervisor,Re(b,-2),10,{proveedorId:N,comprobante:"001-003-0000731",vencimiento:Re(b,12),items:[{productoId:C.get("Gaseosa 500 ml"),cantidad:48,precioUnitario:5200},{productoId:C.get("Agua 500 ml"),cantidad:24,precioUnitario:2800}]}),await V(m.supervisor,Re(h,1),7,{proveedorId:null,items:[{productoId:C.get("Carne fileteada"),cantidad:15,precioUnitario:38e3}]}),Le&&await c(Re(h,5),11,()=>r(m.supervisor,"POST",`/compras/${Le.id}/pagos`,{total:!0,medio:"transferencia",diaPago:Re(h,5)})),M&&await c(Re(h,10),11,()=>r(m.supervisor,"POST",`/compras/${M.id}/pagos`,{importe:192e4,medio:"efectivo",diaPago:Re(h,10)})),await S("Leche entera 1 L",null,Re(b,-2),24);const Ma=await S("Queso Paraguay",Y,Re(h,9),40);await c(Re(h,10),9,()=>r(m.admin,"PATCH",`/lotes-mp/${Ma.id}`,{bloqueado:!0}));const ia=new Map;for(const y of["chiperia","chipitas","panaderia","cocina"])ia.set(y,await r(m[y],"GET","/areas"));for(let y=qn-1;y>=0;y--){const P=Re(b,-y),me=kn(P)===0,se=y>7?X.id:re.id,Ne=await c(P,5.5,()=>r(m.chiperia,"POST","/producciones",{turno:"dia",lotesMP:[{id:se,cantidad:3},{id:x.id,cantidad:5}],items:[{productoId:"prod-chiperia-01",cocinado:t(180,240),guardado:t(140,200)},{productoId:"prod-chiperia-03",cocinado:t(80,120),guardado:t(60,90)},{productoId:"prod-chiperia-09",cocinado:t(40,60),guardado:0}]})),qe=E(Ne,P),Ce=await c(P,9,()=>r(m.chiperia,"POST","/producciones",{turno:"dia",lotesMP:[{id:se,cantidad:3},{id:x.id,cantidad:5},{id:G.id,cantidad:8}],items:[{productoId:"prod-chiperia-02",cocinado:t(100,140),guardado:t(80,110)},{productoId:"prod-chiperia-05",cocinado:t(30,50),guardado:t(20,40)}]})),Be=E(Ce,P);qe&&Be&&(await c(P,10.5,()=>r(m.chiperia,"POST","/envios",{sucursalId:y%2?"suc-ruta1":"suc-centro",items:[{productoId:"prod-chiperia-01",lote:qe,cantidad:100},{productoId:"prod-chiperia-02",lote:Be,cantidad:50}]})),await c(P,14,()=>r(m.chiperia,"POST","/salidas",{productoId:"prod-chiperia-03",lote:qe,cantidad:30}))),await c(P,6,()=>r(m.cocina,"POST","/producciones",{turno:"dia",items:[{productoId:"prod-cocina-10",cocinado:t(28,40),guardado:t(8,14)},{productoId:"prod-cocina-15",cocinado:t(12,18),guardado:t(4,8)},{productoId:"prod-cocina-16",cocinado:t(15,25),guardado:0},{productoId:"prod-cocina-19",cocinado:t(10,16),guardado:0},{productoId:"prod-cocina-25",cocinado:t(30,45),guardado:0}],materiaPrima:[{productoId:C.get("Carne fileteada"),cantidad:t(6,9)},{productoId:C.get("Harina 000"),cantidad:4}]})),await c(P,17,()=>r(m.cocina,"POST","/producciones",{turno:"noche",items:[{productoId:"prod-cocina-04",cocinado:t(20,30),guardado:t(6,10)},{productoId:"prod-cocina-07",cocinado:t(15,25),guardado:t(4,8)}],materiaPrima:[{productoId:C.get("Carne fileteada"),cantidad:t(3,5)},{productoId:C.get("Harina 000"),cantidad:3}]})),await c(P,11,()=>r(m.cocina,"POST","/salidas",{productoId:"prod-cocina-04",cantidad:t(3,6)})),await c(P,12,()=>r(m.cocina,"POST","/envios",{sucursalId:["suc-centro","suc-ruta1","suc-encarnacion"][y%3],items:[{productoId:"prod-cocina-10",cantidad:t(4,6)},{productoId:"prod-cocina-15",cantidad:t(2,4)}]}));const ho=await c(P,7,()=>r(m.chipitas,"POST","/producciones",{turno:"dia",items:[{productoId:"prod-chipitas-01",cocinado:t(150,250),guardado:t(250,350)},{productoId:"prod-chipitas-02",cocinado:t(40,80),guardado:t(80,120)}],materiaPrima:[{productoId:C.get("Almidón de mandioca"),cantidad:t(15,25)},{productoId:C.get("Harina 000"),cantidad:t(3,5)}]})),be=E(ho,P);be&&await c(P,13,()=>r(m.chipitas,"POST","/envios",{sucursalId:y%2?"suc-encarnacion":"suc-centro",items:[{productoId:"prod-chipitas-01",lote:be,cantidad:t(150,220)},{productoId:"prod-chipitas-02",lote:be,cantidad:t(40,70)}]}));const ke=await c(P,4.5,()=>r(m.panaderia,"POST","/producciones",{turno:"dia",items:[{productoId:"prod-panaderia-01",cocinado:t(300,450),guardado:0},{productoId:"prod-panaderia-02",cocinado:t(80,120),guardado:t(20,40)},{productoId:"prod-panaderia-03",cocinado:t(50,80),guardado:t(30,50)}],materiaPrima:[{productoId:C.get("Harina 000"),cantidad:12.5}]})),$e=E(ke,P);$e&&await c(P,8,()=>r(m.panaderia,"POST","/envios",{sucursalId:"suc-ruta1",items:[{productoId:"prod-panaderia-02",lote:$e,cantidad:t(10,20)}]}));const ao=[["cocina","maq-cocina-1","inicio",2,4],["cocina","maq-cocina-2","inicio",-21,-18],["cocina","maq-cocina-3","inicio",-22,-18],["cocina","maq-cocina-4","inicio",-24,-19],["cocina","maq-cocina-6","inicial",3,7],["cocina","maq-cocina-7","inicial",65,72],["chiperia","maq-chiperia-1","inicio",-22,-18],["chiperia","maq-chiperia-2","inicio",-25,-19]];for(const[De,[Fe,ue,_a,Ta,ja]]of ao.entries())for(const[Oe,oo]of[[0,_a],[1,_a==="inicial"?"intermedia":"fin"]]){let Fa=t(Ta*10,ja*10)/10;const zo=y===3&&De===0&&Oe===1||y===8&&De===1&&Oe===0||y===5&&De===5&&Oe===1||y===1&&De===6&&Oe===1;zo&&(Fa=De===0?9:De===5?58:-14),await c(P,Oe?18:5.2+De*.05,()=>r(m[Fe],"POST","/lecturas",{maquinaId:ue,momento:oo,estado:"funciona",temperatura:Fa,observacion:zo?"Se avisó al encargado y se revisó la puerta.":""}))}y===6&&await c(P,10,()=>r(m.cocina,"POST","/lecturas",{maquinaId:"maq-cocina-5",momento:"otro",estado:"con_fallas",temperatura:null,observacion:"Una resistencia no calienta; tarda el doble en cocinar.",mantenimiento:"Cambio de resistencia",mantenimientoPor:"Electro Bogado (técnico)"}));const qa=[["chiperia",["chiperia"]],["chipitas",["chipitas"]],["panaderia",["panaderia"]],["cocina",y%2?["cocina","lavadero"]:["cocina","buffet"]]];for(const[De,Fe]of qa)for(const ue of Fe){const _a=ia.get(De).find(Oe=>Oe.id===ue);if(!_a)continue;const Ta=_a.tareas.filter(Oe=>Oe.activo).map((Oe,oo)=>{const Fa=me&&oo%3===0?"XX":i()<.06?"-":"X";return{tareaId:Oe.id,marca:Fa,numero:Oe.pideNumero?String(1+oo%2):null}}),ja=await c(P,15.5,()=>r(m[De],"POST","/limpiezas",{areaId:ue,marcas:Ta,comentario:Ta.some(Oe=>Oe.marca==="-")?"Faltó producto de limpieza.":""}));ja&&y>=2&&await c(P,19,()=>r(m.admin,"POST",`/limpiezas/${ja.id}/control`))}if(y===4){await c(P,16,()=>r(m.admin,"POST","/ajustes",{sector:"cocina",productoId:"prod-cocina-10",tipo:"merma",cantidad:2,motivo:"Se rompieron al sacarlas del freezer"}));const Fe=(await r(m.admin,"GET","/stock?sector=chiperia")).find(ue=>ue.productoId==="prod-chiperia-02")?.lotes.find(ue=>(ue.porDeposito.frio??0)>0);Fe&&await c(P,16.2,()=>r(m.admin,"POST","/ajustes",{sector:"chiperia",productoId:"prod-chiperia-02",lote:Fe.lote,tipo:"vencimiento",depositoId:"frio",cantidad:Math.min(10,Fe.porDeposito.frio??0),motivo:"Pasó la fecha de consumo en el congelador"}))}if(y===2){const[De]=await r(m.admin,"GET",`/producciones?sector=cocina&desde=${P}&hasta=${P}`),Fe=De?.items[0];Fe&&await c(P,20,()=>r(m.admin,"PATCH",`/producciones/${De.id}`,{items:[{productoId:Fe.productoId,cocinado:Fe.cocinado+2,guardado:Fe.guardado}]}))}}u("DELETE FROM sesiones")}const UE="chipa-tia-dev-demo",Ra="base",qt="sqlite",jt="version-ejemplo",gc=7;function Lc(){return new Promise((e,a)=>{const o=indexedDB.open(UE,1);o.onupgradeneeded=()=>o.result.createObjectStore(Ra),o.onsuccess=()=>e(o.result),o.onerror=()=>a(o.error)})}async function jn(e){try{const a=await Lc();return await new Promise(o=>{const i=a.transaction(Ra).objectStore(Ra).get(e);i.onsuccess=()=>o(i.result),i.onerror=()=>o(void 0)})}catch{return}}async function ME(){if(await jn(jt)!==gc)return;const e=await jn(qt);return e instanceof Uint8Array?e:void 0}async function Rc(e){try{const a=await Lc();await new Promise(o=>{const i=a.transaction(Ra,"readwrite");e?(i.objectStore(Ra).put(e,qt),i.objectStore(Ra).put(gc,jt)):(i.objectStore(Ra).delete(qt),i.objectStore(Ra).delete(jt)),i.oncomplete=()=>o(),i.onerror=()=>o()})}catch{}}let Fn=null,vt=null,bt=!1,Sc=null;function Oc(e){if(vt){bt=!0;return}vt=Rc(e.exportar()).finally(()=>{vt=null,bt&&Sc===e&&(bt=!1,Oc(e))})}async function qE(){const e=await $u({locateFile:()=>Wu}),a=await ME();let o=null;if(a)try{o=await Mn(e,a),await o.prepare("SELECT 1 FROM configuracion LIMIT 1").all()}catch{o=null}return o||(o=await Mn(e),await yE(o),await Rc(o.exportar())),Sc=o,o.alEscribir=()=>Oc(o),{app:vc(),env:{DB:o,MODO_DEMO:"1"},d1:o}}async function FE(e){Fn??=qE();const{app:a,env:o}=await Fn;return a.fetch(e,o)}export{gc as VERSION_EJEMPLO,FE as fetchDemo};
