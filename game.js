"use strict";(()=>{var d0=Object.create;var Ql=Object.defineProperty;var f0=Object.getOwnPropertyDescriptor;var p0=Object.getOwnPropertyNames;var m0=Object.getPrototypeOf,g0=Object.prototype.hasOwnProperty;var y0=(i,e)=>()=>{try{return e||i((e={exports:{}}).exports,e),e.exports}catch(t){throw e=0,t}},ro=(i,e)=>{for(var t in e)Ql(i,t,{get:e[t],enumerable:!0})},x0=(i,e,t,n)=>{if(e&&typeof e=="object"||typeof e=="function")for(let s of p0(e))!g0.call(i,s)&&s!==t&&Ql(i,s,{get:()=>e[s],enumerable:!(n=f0(e,s))||n.enumerable});return i};var nf=(i,e,t)=>(t=i!=null?d0(m0(i)):{},x0(e||!i||!i.__esModule?Ql(t,"default",{value:i,enumerable:!0}):t,i));var td=y0((TT,ed)=>{"use strict";var j={};j.generateIdentifier=function(){return Math.random().toString(36).substring(2,12)};j.localCName=j.generateIdentifier();j.splitLines=function(i){return i.trim().split(`
`).map(e=>e.trim())};j.splitSections=function(i){return i.split(`
m=`).map((t,n)=>(n>0?"m="+t:t).trim()+`\r
`)};j.getDescription=function(i){let e=j.splitSections(i);return e&&e[0]};j.getMediaSections=function(i){let e=j.splitSections(i);return e.shift(),e};j.matchPrefix=function(i,e){return j.splitLines(i).filter(t=>t.indexOf(e)===0)};j.parseCandidate=function(i){let e;i.indexOf("a=candidate:")===0?e=i.substring(12).split(" "):e=i.substring(10).split(" ");let t={foundation:e[0],component:{1:"rtp",2:"rtcp"}[e[1]]||e[1],protocol:e[2].toLowerCase(),priority:parseInt(e[3],10),ip:e[4],address:e[4],port:parseInt(e[5],10),type:e[7]};for(let n=8;n<e.length;n+=2)switch(e[n]){case"raddr":t.relatedAddress=e[n+1];break;case"rport":t.relatedPort=parseInt(e[n+1],10);break;case"tcptype":t.tcpType=e[n+1];break;case"ufrag":t.ufrag=e[n+1],t.usernameFragment=e[n+1];break;default:t[e[n]]===void 0&&(t[e[n]]=e[n+1]);break}return t};j.writeCandidate=function(i){let e=[];e.push(i.foundation);let t=i.component;t==="rtp"?e.push(1):t==="rtcp"?e.push(2):e.push(t),e.push(i.protocol.toUpperCase()),e.push(i.priority),e.push(i.address||i.ip),e.push(i.port);let n=i.type;return e.push("typ"),e.push(n),n!=="host"&&i.relatedAddress&&i.relatedPort!==void 0&&(e.push("raddr"),e.push(i.relatedAddress),e.push("rport"),e.push(i.relatedPort)),i.tcpType&&i.protocol.toLowerCase()==="tcp"&&(e.push("tcptype"),e.push(i.tcpType)),(i.usernameFragment||i.ufrag)&&(e.push("ufrag"),e.push(i.usernameFragment||i.ufrag)),"candidate:"+e.join(" ")};j.parseIceOptions=function(i){return i.substring(14).split(" ")};j.parseRtpMap=function(i){let e=i.substring(9).split(" "),t={payloadType:parseInt(e.shift(),10)};return e=e[0].split("/"),t.name=e[0],t.clockRate=parseInt(e[1],10),t.channels=e.length===3?parseInt(e[2],10):1,t.numChannels=t.channels,t};j.writeRtpMap=function(i){let e=i.payloadType;i.preferredPayloadType!==void 0&&(e=i.preferredPayloadType);let t=i.channels||i.numChannels||1;return"a=rtpmap:"+e+" "+i.name+"/"+i.clockRate+(t!==1?"/"+t:"")+`\r
`};j.parseExtmap=function(i){let e=i.substring(9).split(" ");return{id:parseInt(e[0],10),direction:e[0].indexOf("/")>0?e[0].split("/")[1]:"sendrecv",uri:e[1],attributes:e.slice(2).join(" ")}};j.writeExtmap=function(i){return"a=extmap:"+(i.id||i.preferredId)+(i.direction&&i.direction!=="sendrecv"?"/"+i.direction:"")+" "+i.uri+(i.attributes?" "+i.attributes:"")+`\r
`};j.parseFmtp=function(i){let e={},t=i.substring(i.indexOf(" ")+1).split(";");for(let n=0;n<t.length;n++){let[s,...r]=t[n].trim().split("=");e[s.trim()]=r.length?r.join("="):void 0}return e};j.writeFmtp=function(i){let e="",t=i.payloadType;if(i.preferredPayloadType!==void 0&&(t=i.preferredPayloadType),i.parameters&&Object.keys(i.parameters).length){let n=[];Object.keys(i.parameters).forEach(s=>{i.parameters[s]!==void 0?n.push(s+"="+i.parameters[s]):n.push(s)}),e+="a=fmtp:"+t+" "+n.join(";")+`\r
`}return e};j.parseRtcpFb=function(i){let e=i.substring(i.indexOf(" ")+1).split(" ");return{type:e.shift(),parameter:e.join(" ")}};j.writeRtcpFb=function(i){let e="",t=i.payloadType;return i.preferredPayloadType!==void 0&&(t=i.preferredPayloadType),i.rtcpFeedback&&i.rtcpFeedback.length&&i.rtcpFeedback.forEach(n=>{e+="a=rtcp-fb:"+t+" "+n.type+(n.parameter&&n.parameter.length?" "+n.parameter:"")+`\r
`}),e};j.parseSsrcMedia=function(i){let e=i.indexOf(" "),t={ssrc:parseInt(i.substring(7,e),10)},n=i.indexOf(":",e);return n>-1?(t.attribute=i.substring(e+1,n),t.value=i.substring(n+1)):t.attribute=i.substring(e+1),t};j.parseSsrcGroup=function(i){let e=i.substring(13).split(" ");return{semantics:e.shift(),ssrcs:e.map(t=>parseInt(t,10))}};j.getMid=function(i){let e=j.matchPrefix(i,"a=mid:")[0];if(e)return e.substring(6)};j.parseFingerprint=function(i){let e=i.substring(14).split(" ");return{algorithm:e[0].toLowerCase(),value:e[1].toUpperCase()}};j.getDtlsParameters=function(i,e){return{role:"auto",fingerprints:j.matchPrefix(i+e,"a=fingerprint:").map(j.parseFingerprint)}};j.writeDtlsParameters=function(i,e){let t="a=setup:"+e+`\r
`;return i.fingerprints.forEach(n=>{t+="a=fingerprint:"+n.algorithm+" "+n.value+`\r
`}),t};j.parseCryptoLine=function(i){let e=i.substring(9).split(" ");return{tag:parseInt(e[0],10),cryptoSuite:e[1],keyParams:e[2],sessionParams:e.slice(3)}};j.writeCryptoLine=function(i){return"a=crypto:"+i.tag+" "+i.cryptoSuite+" "+(typeof i.keyParams=="object"?j.writeCryptoKeyParams(i.keyParams):i.keyParams)+(i.sessionParams?" "+i.sessionParams.join(" "):"")+`\r
`};j.parseCryptoKeyParams=function(i){if(i.indexOf("inline:")!==0)return null;let e=i.substring(7).split("|");return{keyMethod:"inline",keySalt:e[0],lifeTime:e[1],mkiValue:e[2]?e[2].split(":")[0]:void 0,mkiLength:e[2]?e[2].split(":")[1]:void 0}};j.writeCryptoKeyParams=function(i){return i.keyMethod+":"+i.keySalt+(i.lifeTime?"|"+i.lifeTime:"")+(i.mkiValue&&i.mkiLength?"|"+i.mkiValue+":"+i.mkiLength:"")};j.getCryptoParameters=function(i,e){return j.matchPrefix(i+e,"a=crypto:").map(j.parseCryptoLine)};j.getIceParameters=function(i,e){let t=j.matchPrefix(i+e,"a=ice-ufrag:")[0],n=j.matchPrefix(i+e,"a=ice-pwd:")[0];return t&&n?{usernameFragment:t.substring(12),password:n.substring(10)}:null};j.writeIceParameters=function(i){let e="a=ice-ufrag:"+i.usernameFragment+`\r
a=ice-pwd:`+i.password+`\r
`;return i.iceLite&&(e+=`a=ice-lite\r
`),e};j.parseRtpParameters=function(i){let e={codecs:[],headerExtensions:[],fecMechanisms:[],rtcp:[]},n=j.splitLines(i)[0].split(" ");e.profile=n[2];for(let r=3;r<n.length;r++){let a=n[r],o=j.matchPrefix(i,"a=rtpmap:"+a+" ")[0];if(o){let c=j.parseRtpMap(o),l=j.matchPrefix(i,"a=fmtp:"+a+" ");switch(c.parameters=l.length?j.parseFmtp(l[0]):{},c.rtcpFeedback=j.matchPrefix(i,"a=rtcp-fb:"+a+" ").map(j.parseRtcpFb),e.codecs.push(c),c.name.toUpperCase()){case"RED":case"ULPFEC":e.fecMechanisms.push(c.name.toUpperCase());break;default:break}}}j.matchPrefix(i,"a=extmap:").forEach(r=>{e.headerExtensions.push(j.parseExtmap(r))});let s=j.matchPrefix(i,"a=rtcp-fb:* ").map(j.parseRtcpFb);return e.codecs.forEach(r=>{s.forEach(a=>{r.rtcpFeedback.find(c=>c.type===a.type&&c.parameter===a.parameter)||r.rtcpFeedback.push(a)})}),e};j.writeRtpDescription=function(i,e){let t="";t+="m="+i+" ",t+=e.codecs.length>0?"9":"0",t+=" "+(e.profile||"UDP/TLS/RTP/SAVPF")+" ",t+=e.codecs.map(s=>s.preferredPayloadType!==void 0?s.preferredPayloadType:s.payloadType).join(" ")+`\r
`,t+=`c=IN IP4 0.0.0.0\r
`,t+=`a=rtcp:9 IN IP4 0.0.0.0\r
`,e.codecs.forEach(s=>{t+=j.writeRtpMap(s),t+=j.writeFmtp(s),t+=j.writeRtcpFb(s)});let n=0;return e.codecs.forEach(s=>{s.maxptime>n&&(n=s.maxptime)}),n>0&&(t+="a=maxptime:"+n+`\r
`),e.headerExtensions&&e.headerExtensions.forEach(s=>{t+=j.writeExtmap(s)}),t};j.parseRtpEncodingParameters=function(i){let e=[],t=j.parseRtpParameters(i),n=t.fecMechanisms.indexOf("RED")!==-1,s=t.fecMechanisms.indexOf("ULPFEC")!==-1,r=j.matchPrefix(i,"a=ssrc:").map(h=>j.parseSsrcMedia(h)).filter(h=>h.attribute==="cname"),a=r.length>0&&r[0].ssrc,o,c=j.matchPrefix(i,"a=ssrc-group:FID").map(h=>h.substring(17).split(" ").map(d=>parseInt(d,10)));c.length>0&&c[0].length>1&&c[0][0]===a&&(o=c[0][1]),t.codecs.forEach(h=>{if(h.name.toUpperCase()==="RTX"&&h.parameters.apt){let u={ssrc:a,codecPayloadType:parseInt(h.parameters.apt,10)};a&&o&&(u.rtx={ssrc:o}),e.push(u),n&&(u=JSON.parse(JSON.stringify(u)),u.fec={ssrc:a,mechanism:s?"red+ulpfec":"red"},e.push(u))}}),e.length===0&&a&&e.push({ssrc:a});let l=j.matchPrefix(i,"b=");return l.length&&(l[0].indexOf("b=TIAS:")===0?l=parseInt(l[0].substring(7),10):l[0].indexOf("b=AS:")===0?l=parseInt(l[0].substring(5),10)*1e3*.95-2e3*8:l=void 0,e.forEach(h=>{h.maxBitrate=l})),e};j.parseRtcpParameters=function(i){let e={},t=j.matchPrefix(i,"a=ssrc:").map(r=>j.parseSsrcMedia(r)).filter(r=>r.attribute==="cname")[0];t&&(e.cname=t.value,e.ssrc=t.ssrc);let n=j.matchPrefix(i,"a=rtcp-rsize");e.reducedSize=n.length>0,e.compound=n.length===0;let s=j.matchPrefix(i,"a=rtcp-mux");return e.mux=s.length>0,e};j.writeRtcpParameters=function(i){let e="";return i.reducedSize&&(e+=`a=rtcp-rsize\r
`),i.mux&&(e+=`a=rtcp-mux\r
`),i.ssrc!==void 0&&i.cname&&(e+="a=ssrc:"+i.ssrc+" cname:"+i.cname+`\r
`),e};j.parseMsid=function(i){let e,t=j.matchPrefix(i,"a=msid:");if(t.length===1)return e=t[0].substring(7).split(" "),{stream:e[0],track:e[1]};let n=j.matchPrefix(i,"a=ssrc:").map(s=>j.parseSsrcMedia(s)).filter(s=>s.attribute==="msid");if(n.length>0)return e=n[0].value.split(" "),{stream:e[0],track:e[1]}};j.parseSctpDescription=function(i){let e=j.parseMLine(i),t=j.matchPrefix(i,"a=max-message-size:"),n;t.length>0&&(n=parseInt(t[0].substring(19),10)),isNaN(n)&&(n=65536);let s=j.matchPrefix(i,"a=sctp-port:");if(s.length>0)return{port:parseInt(s[0].substring(12),10),protocol:e.fmt,maxMessageSize:n};let r=j.matchPrefix(i,"a=sctpmap:");if(r.length>0){let a=r[0].substring(10).split(" ");return{port:parseInt(a[0],10),protocol:a[1],maxMessageSize:n}}};j.writeSctpDescription=function(i,e){let t=[];return i.protocol!=="DTLS/SCTP"?t=["m="+i.kind+" 9 "+i.protocol+" "+e.protocol+`\r
`,`c=IN IP4 0.0.0.0\r
`,"a=sctp-port:"+e.port+`\r
`]:t=["m="+i.kind+" 9 "+i.protocol+" "+e.port+`\r
`,`c=IN IP4 0.0.0.0\r
`,"a=sctpmap:"+e.port+" "+e.protocol+` 65535\r
`],e.maxMessageSize!==void 0&&t.push("a=max-message-size:"+e.maxMessageSize+`\r
`),t.join("")};j.generateSessionId=function(){return Math.random().toString().substr(2,22)};j.writeSessionBoilerplate=function(i,e,t){let n,s=e!==void 0?e:2;return i?n=i:n=j.generateSessionId(),`v=0\r
o=`+(t||"thisisadapterortc")+" "+n+" "+s+` IN IP4 127.0.0.1\r
s=-\r
t=0 0\r
`};j.getDirection=function(i,e){let t=j.splitLines(i);for(let n=0;n<t.length;n++)switch(t[n]){case"a=sendrecv":case"a=sendonly":case"a=recvonly":case"a=inactive":return t[n].substring(2);default:}return e?j.getDirection(e):"sendrecv"};j.getKind=function(i){return j.splitLines(i)[0].split(" ")[0].substring(2)};j.isRejected=function(i){return i.split(" ",2)[1]==="0"};j.parseMLine=function(i){let t=j.splitLines(i)[0].substring(2).split(" ");return{kind:t[0],port:parseInt(t[1],10),protocol:t[2],fmt:t.slice(3).join(" ")}};j.parseOLine=function(i){let t=j.matchPrefix(i,"o=")[0].substring(2).split(" ");return{username:t[0],sessionId:t[1],sessionVersion:parseInt(t[2],10),netType:t[3],addressType:t[4],address:t[5]}};j.isValidSDP=function(i){if(typeof i!="string"||i.length===0)return!1;let e=j.splitLines(i);for(let t=0;t<e.length;t++)if(e[t].length<2||e[t].charAt(1)!=="=")return!1;return!0};typeof ed=="object"&&(ed.exports=j)});var Cf=0,Dh=1,Af=2;var Uh=1,Jo=2,vi=3,Ni=0,en=1,Hn=2,Fi=0,Ss=1,Nh=2,kh=3,Fh=4,Rf=5,is=100,Pf=101,If=102,Lf=103,Df=104,Uf=200,Nf=201,kf=202,Ff=203,Co=204,Ao=205,Of=206,Bf=207,zf=208,Hf=209,Vf=210,Gf=211,Wf=212,qf=213,Xf=214,Zo=0,jo=1,Ko=2,Ts=3,Qo=4,ec=5,tc=6,nc=7,da=0,$f=1,Yf=2,Oi=0,Jf=1,Zf=2,jf=3,Kf=4,Qf=5,ep=6,tp=7;var Oh=300,Ps=301,Is=302,ic=303,sc=304,fa=306,ss=1e3,ns=1001,Ro=1002,an=1003,np=1004;var pa=1005;var ii=1006,rc=1007;var cs=1008;var oi=1009,Bh=1010,zh=1011,gr=1012,ac=1013,ls=1014,ci=1015,yr=1016,oc=1017,cc=1018,xr=1020,Hh=35902,Vh=35899,Gh=1021,Wh=1022,Vn=1023,cr=1026,vr=1027,lc=1028,hc=1029,qh=1030,uc=1031;var dc=1033,ma=33776,ga=33777,ya=33778,xa=33779,fc=35840,pc=35841,mc=35842,gc=35843,yc=36196,xc=37492,vc=37496,_c=37808,bc=37809,Mc=37810,Sc=37811,Tc=37812,Ec=37813,wc=37814,Cc=37815,Ac=37816,Rc=37817,Pc=37818,Ic=37819,Lc=37820,Dc=37821,Uc=36492,Nc=36494,kc=36495,Fc=36283,Oc=36284,Bc=36285,zc=36286;var qr=2300,Po=2301,wo=2302,Th=2400,Eh=2401,wh=2402;var ip=3200,sp=3201;var va=0,rp=1,Bi="",Pt="srgb",Es="srgb-linear",Xr="linear",rt="srgb";var Ms=7680;var Ch=519,ap=512,op=513,cp=514,Xh=515,lp=516,hp=517,up=518,dp=519,Ah=35044;var $h="300 es",ni=2e3,$r=2001;var ki=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n===void 0?!1:n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let s=n[e];if(s!==void 0){let r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let s=n.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,e);e.target=null}}},sn=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var eh=Math.PI/180,Io=180/Math.PI;function _a(){let i=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(sn[i&255]+sn[i>>8&255]+sn[i>>16&255]+sn[i>>24&255]+"-"+sn[e&255]+sn[e>>8&255]+"-"+sn[e>>16&15|64]+sn[e>>24&255]+"-"+sn[t&63|128]+sn[t>>8&255]+"-"+sn[t>>16&255]+sn[t>>24&255]+sn[n&255]+sn[n>>8&255]+sn[n>>16&255]+sn[n>>24&255]).toLowerCase()}function Ke(i,e,t){return Math.max(e,Math.min(t,i))}function v0(i,e){return(i%e+e)%e}function th(i,e,t){return(1-t)*i+t*e}function Or(i,e){switch(e.constructor){case Float32Array:return i;case Uint32Array:return i/4294967295;case Uint16Array:return i/65535;case Uint8Array:return i/255;case Int32Array:return Math.max(i/2147483647,-1);case Int16Array:return Math.max(i/32767,-1);case Int8Array:return Math.max(i/127,-1);default:throw new Error("Invalid component type.")}}function Mn(i,e){switch(e.constructor){case Float32Array:return i;case Uint32Array:return Math.round(i*4294967295);case Uint16Array:return Math.round(i*65535);case Uint8Array:return Math.round(i*255);case Int32Array:return Math.round(i*2147483647);case Int16Array:return Math.round(i*32767);case Int8Array:return Math.round(i*127);default:throw new Error("Invalid component type.")}}var qe=class i{constructor(e=0,t=0){i.prototype.isVector2=!0,this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,s=e.elements;return this.x=s[0]*t+s[3]*n+s[6],this.y=s[1]*t+s[4]*n+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=Ke(this.x,e.x,t.x),this.y=Ke(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=Ke(this.x,e,t),this.y=Ke(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Ke(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(Ke(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),s=Math.sin(t),r=this.x-e.x,a=this.y-e.y;return this.x=r*n-a*s+e.x,this.y=r*s+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},In=class{constructor(e=0,t=0,n=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=s}static slerpFlat(e,t,n,s,r,a,o){let c=n[s+0],l=n[s+1],h=n[s+2],u=n[s+3],d=r[a+0],f=r[a+1],y=r[a+2],g=r[a+3];if(o===0){e[t+0]=c,e[t+1]=l,e[t+2]=h,e[t+3]=u;return}if(o===1){e[t+0]=d,e[t+1]=f,e[t+2]=y,e[t+3]=g;return}if(u!==g||c!==d||l!==f||h!==y){let m=1-o,p=c*d+l*f+h*y+u*g,E=p>=0?1:-1,S=1-p*p;if(S>Number.EPSILON){let _=Math.sqrt(S),w=Math.atan2(_,p*E);m=Math.sin(m*w)/_,o=Math.sin(o*w)/_}let x=o*E;if(c=c*m+d*x,l=l*m+f*x,h=h*m+y*x,u=u*m+g*x,m===1-o){let _=1/Math.sqrt(c*c+l*l+h*h+u*u);c*=_,l*=_,h*=_,u*=_}}e[t]=c,e[t+1]=l,e[t+2]=h,e[t+3]=u}static multiplyQuaternionsFlat(e,t,n,s,r,a){let o=n[s],c=n[s+1],l=n[s+2],h=n[s+3],u=r[a],d=r[a+1],f=r[a+2],y=r[a+3];return e[t]=o*y+h*u+c*f-l*d,e[t+1]=c*y+h*d+l*u-o*f,e[t+2]=l*y+h*f+o*d-c*u,e[t+3]=h*y-o*u-c*d-l*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,s){return this._x=e,this._y=t,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,s=e._y,r=e._z,a=e._order,o=Math.cos,c=Math.sin,l=o(n/2),h=o(s/2),u=o(r/2),d=c(n/2),f=c(s/2),y=c(r/2);switch(a){case"XYZ":this._x=d*h*u+l*f*y,this._y=l*f*u-d*h*y,this._z=l*h*y+d*f*u,this._w=l*h*u-d*f*y;break;case"YXZ":this._x=d*h*u+l*f*y,this._y=l*f*u-d*h*y,this._z=l*h*y-d*f*u,this._w=l*h*u+d*f*y;break;case"ZXY":this._x=d*h*u-l*f*y,this._y=l*f*u+d*h*y,this._z=l*h*y+d*f*u,this._w=l*h*u-d*f*y;break;case"ZYX":this._x=d*h*u-l*f*y,this._y=l*f*u+d*h*y,this._z=l*h*y-d*f*u,this._w=l*h*u+d*f*y;break;case"YZX":this._x=d*h*u+l*f*y,this._y=l*f*u+d*h*y,this._z=l*h*y-d*f*u,this._w=l*h*u-d*f*y;break;case"XZY":this._x=d*h*u-l*f*y,this._y=l*f*u-d*h*y,this._z=l*h*y+d*f*u,this._w=l*h*u+d*f*y;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,s=Math.sin(n);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],s=t[4],r=t[8],a=t[1],o=t[5],c=t[9],l=t[2],h=t[6],u=t[10],d=n+o+u;if(d>0){let f=.5/Math.sqrt(d+1);this._w=.25/f,this._x=(h-c)*f,this._y=(r-l)*f,this._z=(a-s)*f}else if(n>o&&n>u){let f=2*Math.sqrt(1+n-o-u);this._w=(h-c)/f,this._x=.25*f,this._y=(s+a)/f,this._z=(r+l)/f}else if(o>u){let f=2*Math.sqrt(1+o-n-u);this._w=(r-l)/f,this._x=(s+a)/f,this._y=.25*f,this._z=(c+h)/f}else{let f=2*Math.sqrt(1+u-n-o);this._w=(a-s)/f,this._x=(r+l)/f,this._y=(c+h)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(Ke(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let s=Math.min(1,t/n);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,s=e._y,r=e._z,a=e._w,o=t._x,c=t._y,l=t._z,h=t._w;return this._x=n*h+a*o+s*l-r*c,this._y=s*h+a*c+r*o-n*l,this._z=r*h+a*l+n*c-s*o,this._w=a*h-n*o-s*c-r*l,this._onChangeCallback(),this}slerp(e,t){if(t===0)return this;if(t===1)return this.copy(e);let n=this._x,s=this._y,r=this._z,a=this._w,o=a*e._w+n*e._x+s*e._y+r*e._z;if(o<0?(this._w=-e._w,this._x=-e._x,this._y=-e._y,this._z=-e._z,o=-o):this.copy(e),o>=1)return this._w=a,this._x=n,this._y=s,this._z=r,this;let c=1-o*o;if(c<=Number.EPSILON){let f=1-t;return this._w=f*a+t*this._w,this._x=f*n+t*this._x,this._y=f*s+t*this._y,this._z=f*r+t*this._z,this.normalize(),this}let l=Math.sqrt(c),h=Math.atan2(l,o),u=Math.sin((1-t)*h)/l,d=Math.sin(t*h)/l;return this._w=a*u+this._w*d,this._x=n*u+this._x*d,this._y=s*u+this._y*d,this._z=r*u+this._z*d,this._onChangeCallback(),this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},D=class i{constructor(e=0,t=0,n=0){i.prototype.isVector3=!0,this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(sf.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(sf.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6]*s,this.y=r[1]*t+r[4]*n+r[7]*s,this.z=r[2]*t+r[5]*n+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,s=this.z,r=e.elements,a=1/(r[3]*t+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*n+r[8]*s+r[12])*a,this.y=(r[1]*t+r[5]*n+r[9]*s+r[13])*a,this.z=(r[2]*t+r[6]*n+r[10]*s+r[14])*a,this}applyQuaternion(e){let t=this.x,n=this.y,s=this.z,r=e.x,a=e.y,o=e.z,c=e.w,l=2*(a*s-o*n),h=2*(o*t-r*s),u=2*(r*n-a*t);return this.x=t+c*l+a*u-o*h,this.y=n+c*h+o*l-r*u,this.z=s+c*u+r*h-a*l,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*n+r[8]*s,this.y=r[1]*t+r[5]*n+r[9]*s,this.z=r[2]*t+r[6]*n+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=Ke(this.x,e.x,t.x),this.y=Ke(this.y,e.y,t.y),this.z=Ke(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=Ke(this.x,e,t),this.y=Ke(this.y,e,t),this.z=Ke(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Ke(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,s=e.y,r=e.z,a=t.x,o=t.y,c=t.z;return this.x=s*c-r*o,this.y=r*a-n*c,this.z=n*o-s*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return nh.copy(this).projectOnVector(e),this.sub(nh)}reflect(e){return this.sub(nh.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(Ke(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,s=this.z-e.z;return t*t+n*n+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let s=Math.sin(t)*e;return this.x=s*Math.sin(n),this.y=Math.cos(t)*e,this.z=s*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},nh=new D,sf=new In,He=class i{constructor(e,t,n,s,r,a,o,c,l){i.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,a,o,c,l)}set(e,t,n,s,r,a,o,c,l){let h=this.elements;return h[0]=e,h[1]=s,h[2]=o,h[3]=t,h[4]=r,h[5]=c,h[6]=n,h[7]=a,h[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,s=t.elements,r=this.elements,a=n[0],o=n[3],c=n[6],l=n[1],h=n[4],u=n[7],d=n[2],f=n[5],y=n[8],g=s[0],m=s[3],p=s[6],E=s[1],S=s[4],x=s[7],_=s[2],w=s[5],A=s[8];return r[0]=a*g+o*E+c*_,r[3]=a*m+o*S+c*w,r[6]=a*p+o*x+c*A,r[1]=l*g+h*E+u*_,r[4]=l*m+h*S+u*w,r[7]=l*p+h*x+u*A,r[2]=d*g+f*E+y*_,r[5]=d*m+f*S+y*w,r[8]=d*p+f*x+y*A,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],c=e[6],l=e[7],h=e[8];return t*a*h-t*o*l-n*r*h+n*o*c+s*r*l-s*a*c}invert(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],c=e[6],l=e[7],h=e[8],u=h*a-o*l,d=o*c-h*r,f=l*r-a*c,y=t*u+n*d+s*f;if(y===0)return this.set(0,0,0,0,0,0,0,0,0);let g=1/y;return e[0]=u*g,e[1]=(s*l-h*n)*g,e[2]=(o*n-s*a)*g,e[3]=d*g,e[4]=(h*t-s*c)*g,e[5]=(s*r-o*t)*g,e[6]=f*g,e[7]=(n*c-l*t)*g,e[8]=(a*t-n*r)*g,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,s,r,a,o){let c=Math.cos(r),l=Math.sin(r);return this.set(n*c,n*l,-n*(c*a+l*o)+a+e,-s*l,s*c,-s*(-l*a+c*o)+o+t,0,0,1),this}scale(e,t){return this.premultiply(ih.makeScale(e,t)),this}rotate(e){return this.premultiply(ih.makeRotation(-e)),this}translate(e,t){return this.premultiply(ih.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let s=0;s<9;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},ih=new He;function Yh(i){for(let e=i.length-1;e>=0;--e)if(i[e]>=65535)return!0;return!1}function Yr(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function fp(){let i=Yr("canvas");return i.style.display="block",i}var rf={};function lr(i){i in rf||(rf[i]=!0,console.warn(i))}function pp(i,e,t){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(e,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:n()}}setTimeout(r,t)})}var af=new He().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),of=new He().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function _0(){let i={enabled:!0,workingColorSpace:Es,spaces:{},convert:function(s,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===rt&&(s.r=Ui(s.r),s.g=Ui(s.g),s.b=Ui(s.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===rt&&(s.r=or(s.r),s.g=or(s.g),s.b=or(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===Bi?Xr:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,a){return s.copy(this.spaces[r].toXYZ).multiply(this.spaces[a].fromXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(s,r){return lr("THREE.ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),i.workingToColorSpace(s,r)},toWorkingColorSpace:function(s,r){return lr("THREE.ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),i.colorSpaceToWorking(s,r)}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[Es]:{primaries:e,whitePoint:n,transfer:Xr,toXYZ:af,fromXYZ:of,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:Pt},outputColorSpaceConfig:{drawingBufferColorSpace:Pt}},[Pt]:{primaries:e,whitePoint:n,transfer:rt,toXYZ:af,fromXYZ:of,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:Pt}}}),i}var Qe=_0();function Ui(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function or(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var Ys,Lo=class{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{Ys===void 0&&(Ys=Yr("canvas")),Ys.width=e.width,Ys.height=e.height;let s=Ys.getContext("2d");e instanceof ImageData?s.putImageData(e,0,0):s.drawImage(e,0,0,e.width,e.height),n=Ys}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=Yr("canvas");t.width=e.width,t.height=e.height;let n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);let s=n.getImageData(0,0,e.width,e.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=Ui(r[a]/255)*255;return n.putImageData(s,0,0),t}else if(e.data){let t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(Ui(t[n]/255)*255):t[n]=Ui(t[n]);return{data:t,width:e.width,height:e.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},b0=0,hr=class{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:b0++}),this.uuid=_a(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):t instanceof VideoFrame?e.set(t.displayHeight,t.displayWidth,0):t!==null?e.set(t.width,t.height,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push(sh(s[a].image)):r.push(sh(s[a]))}else r=sh(s);n.url=r}return t||(e.images[this.uuid]=n),n}};function sh(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?Lo.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}var M0=0,rh=new D,pn=class i extends ki{constructor(e=i.DEFAULT_IMAGE,t=i.DEFAULT_MAPPING,n=ns,s=ns,r=ii,a=cs,o=Vn,c=oi,l=i.DEFAULT_ANISOTROPY,h=Bi){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:M0++}),this.uuid=_a(),this.name="",this.source=new hr(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=l,this.format=o,this.internalFormat=null,this.type=c,this.offset=new qe(0,0),this.repeat=new qe(1,1),this.center=new qe(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new He,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0}get width(){return this.source.getSize(rh).x}get height(){return this.source.getSize(rh).y}get depth(){return this.source.getSize(rh).z}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){console.warn(`THREE.Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){console.warn(`THREE.Texture.setValues(): property '${t}' does not exist.`);continue}s&&n&&s.isVector2&&n.isVector2||s&&n&&s.isVector3&&n.isVector3||s&&n&&s.isMatrix3&&n.isMatrix3?s.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==Oh)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case ss:e.x=e.x-Math.floor(e.x);break;case ns:e.x=e.x<0?0:1;break;case Ro:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case ss:e.y=e.y-Math.floor(e.y);break;case ns:e.y=e.y<0?0:1;break;case Ro:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};pn.DEFAULT_IMAGE=null;pn.DEFAULT_MAPPING=Oh;pn.DEFAULT_ANISOTROPY=1;var Et=class i{constructor(e=0,t=0,n=0,s=1){i.prototype.isVector4=!0,this.x=e,this.y=t,this.z=n,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,s){return this.x=e,this.y=t,this.z=n,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,s=this.z,r=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*s+a[12]*r,this.y=a[1]*t+a[5]*n+a[9]*s+a[13]*r,this.z=a[2]*t+a[6]*n+a[10]*s+a[14]*r,this.w=a[3]*t+a[7]*n+a[11]*s+a[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,s,r,c=e.elements,l=c[0],h=c[4],u=c[8],d=c[1],f=c[5],y=c[9],g=c[2],m=c[6],p=c[10];if(Math.abs(h-d)<.01&&Math.abs(u-g)<.01&&Math.abs(y-m)<.01){if(Math.abs(h+d)<.1&&Math.abs(u+g)<.1&&Math.abs(y+m)<.1&&Math.abs(l+f+p-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let S=(l+1)/2,x=(f+1)/2,_=(p+1)/2,w=(h+d)/4,A=(u+g)/4,I=(y+m)/4;return S>x&&S>_?S<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(S),s=w/n,r=A/n):x>_?x<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(x),n=w/s,r=I/s):_<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(_),n=A/r,s=I/r),this.set(n,s,r,t),this}let E=Math.sqrt((m-y)*(m-y)+(u-g)*(u-g)+(d-h)*(d-h));return Math.abs(E)<.001&&(E=1),this.x=(m-y)/E,this.y=(u-g)/E,this.z=(d-h)/E,this.w=Math.acos((l+f+p-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=Ke(this.x,e.x,t.x),this.y=Ke(this.y,e.y,t.y),this.z=Ke(this.z,e.z,t.z),this.w=Ke(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=Ke(this.x,e,t),this.y=Ke(this.y,e,t),this.z=Ke(this.z,e,t),this.w=Ke(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Ke(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},Do=class extends ki{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:ii,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new Et(0,0,e,t),this.scissorTest=!1,this.viewport=new Et(0,0,e,t);let s={width:e,height:t,depth:n.depth},r=new pn(s);this.textures=[];let a=n.count;for(let o=0;o<a;o++)this.textures[o]=r.clone(),this.textures[o].isRenderTargetTexture=!0,this.textures[o].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview}_setTextureOptions(e={}){let t={minFilter:ii,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),e!==null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=e,this.textures[s].image.height=t,this.textures[s].image.depth=n,this.textures[s].isArrayTexture=this.textures[s].image.depth>1;this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let s=Object.assign({},e.textures[t].image);this.textures[t].source=new hr(s)}return this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}},Sn=class extends Do{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},Jr=class extends pn{constructor(e=null,t=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=an,this.minFilter=an,this.wrapR=ns,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}};var Uo=class extends pn{constructor(e=null,t=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=an,this.minFilter=an,this.wrapR=ns,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var mi=class{constructor(e=new D(1/0,1/0,1/0),t=new D(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(Qn.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(Qn.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=Qn.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0)for(let a=0,o=r.count;a<o;a++)e.isMesh===!0?e.getVertexPosition(a,Qn):Qn.fromBufferAttribute(r,a),Qn.applyMatrix4(e.matrixWorld),this.expandByPoint(Qn);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),ao.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),ao.copy(n.boundingBox)),ao.applyMatrix4(e.matrixWorld),this.union(ao)}let s=e.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,Qn),Qn.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(Br),oo.subVectors(this.max,Br),Js.subVectors(e.a,Br),Zs.subVectors(e.b,Br),js.subVectors(e.c,Br),Ji.subVectors(Zs,Js),Zi.subVectors(js,Zs),xs.subVectors(Js,js);let t=[0,-Ji.z,Ji.y,0,-Zi.z,Zi.y,0,-xs.z,xs.y,Ji.z,0,-Ji.x,Zi.z,0,-Zi.x,xs.z,0,-xs.x,-Ji.y,Ji.x,0,-Zi.y,Zi.x,0,-xs.y,xs.x,0];return!ah(t,Js,Zs,js,oo)||(t=[1,0,0,0,1,0,0,0,1],!ah(t,Js,Zs,js,oo))?!1:(co.crossVectors(Ji,Zi),t=[co.x,co.y,co.z],ah(t,Js,Zs,js,oo))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,Qn).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(Qn).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(Ri[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),Ri[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),Ri[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),Ri[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),Ri[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),Ri[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),Ri[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),Ri[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(Ri),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},Ri=[new D,new D,new D,new D,new D,new D,new D,new D],Qn=new D,ao=new mi,Js=new D,Zs=new D,js=new D,Ji=new D,Zi=new D,xs=new D,Br=new D,oo=new D,co=new D,vs=new D;function ah(i,e,t,n,s){for(let r=0,a=i.length-3;r<=a;r+=3){vs.fromArray(i,r);let o=s.x*Math.abs(vs.x)+s.y*Math.abs(vs.y)+s.z*Math.abs(vs.z),c=e.dot(vs),l=t.dot(vs),h=n.dot(vs);if(Math.max(-Math.max(c,l,h),Math.min(c,l,h))>o)return!1}return!0}var S0=new mi,zr=new D,oh=new D,gi=class{constructor(e=new D,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t!==void 0?n.copy(t):S0.setFromPoints(e).getCenter(n);let s=0;for(let r=0,a=e.length;r<a;r++)s=Math.max(s,n.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;zr.subVectors(e,this.center);let t=zr.lengthSq();if(t>this.radius*this.radius){let n=Math.sqrt(t),s=(n-this.radius)*.5;this.center.addScaledVector(zr,s/n),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(oh.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(zr.copy(e.center).add(oh)),this.expandByPoint(zr.copy(e.center).sub(oh))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},Pi=new D,ch=new D,lo=new D,ji=new D,lh=new D,ho=new D,hh=new D,Zr=class{constructor(e=new D,t=new D(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Pi)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=Pi.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(Pi.copy(this.origin).addScaledVector(this.direction,t),Pi.distanceToSquared(e))}distanceSqToSegment(e,t,n,s){ch.copy(e).add(t).multiplyScalar(.5),lo.copy(t).sub(e).normalize(),ji.copy(this.origin).sub(ch);let r=e.distanceTo(t)*.5,a=-this.direction.dot(lo),o=ji.dot(this.direction),c=-ji.dot(lo),l=ji.lengthSq(),h=Math.abs(1-a*a),u,d,f,y;if(h>0)if(u=a*c-o,d=a*o-c,y=r*h,u>=0)if(d>=-y)if(d<=y){let g=1/h;u*=g,d*=g,f=u*(u+a*d+2*o)+d*(a*u+d+2*c)+l}else d=r,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*c)+l;else d=-r,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*c)+l;else d<=-y?(u=Math.max(0,-(-a*r+o)),d=u>0?-r:Math.min(Math.max(-r,-c),r),f=-u*u+d*(d+2*c)+l):d<=y?(u=0,d=Math.min(Math.max(-r,-c),r),f=d*(d+2*c)+l):(u=Math.max(0,-(a*r+o)),d=u>0?r:Math.min(Math.max(-r,-c),r),f=-u*u+d*(d+2*c)+l);else d=a>0?-r:r,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*c)+l;return n&&n.copy(this.origin).addScaledVector(this.direction,u),s&&s.copy(ch).addScaledVector(lo,d),f}intersectSphere(e,t){Pi.subVectors(e.center,this.origin);let n=Pi.dot(this.direction),s=Pi.dot(Pi)-n*n,r=e.radius*e.radius;if(s>r)return null;let a=Math.sqrt(r-s),o=n-a,c=n+a;return c<0?null:o<0?this.at(c,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,s,r,a,o,c,l=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,d=this.origin;return l>=0?(n=(e.min.x-d.x)*l,s=(e.max.x-d.x)*l):(n=(e.max.x-d.x)*l,s=(e.min.x-d.x)*l),h>=0?(r=(e.min.y-d.y)*h,a=(e.max.y-d.y)*h):(r=(e.max.y-d.y)*h,a=(e.min.y-d.y)*h),n>a||r>s||((r>n||isNaN(n))&&(n=r),(a<s||isNaN(s))&&(s=a),u>=0?(o=(e.min.z-d.z)*u,c=(e.max.z-d.z)*u):(o=(e.max.z-d.z)*u,c=(e.min.z-d.z)*u),n>c||o>s)||((o>n||n!==n)&&(n=o),(c<s||s!==s)&&(s=c),s<0)?null:this.at(n>=0?n:s,t)}intersectsBox(e){return this.intersectBox(e,Pi)!==null}intersectTriangle(e,t,n,s,r){lh.subVectors(t,e),ho.subVectors(n,e),hh.crossVectors(lh,ho);let a=this.direction.dot(hh),o;if(a>0){if(s)return null;o=1}else if(a<0)o=-1,a=-a;else return null;ji.subVectors(this.origin,e);let c=o*this.direction.dot(ho.crossVectors(ji,ho));if(c<0)return null;let l=o*this.direction.dot(lh.cross(ji));if(l<0||c+l>a)return null;let h=-o*ji.dot(hh);return h<0?null:this.at(h/a,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},at=class i{constructor(e,t,n,s,r,a,o,c,l,h,u,d,f,y,g,m){i.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,a,o,c,l,h,u,d,f,y,g,m)}set(e,t,n,s,r,a,o,c,l,h,u,d,f,y,g,m){let p=this.elements;return p[0]=e,p[4]=t,p[8]=n,p[12]=s,p[1]=r,p[5]=a,p[9]=o,p[13]=c,p[2]=l,p[6]=h,p[10]=u,p[14]=d,p[3]=f,p[7]=y,p[11]=g,p[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new i().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){let t=this.elements,n=e.elements,s=1/Ks.setFromMatrixColumn(e,0).length(),r=1/Ks.setFromMatrixColumn(e,1).length(),a=1/Ks.setFromMatrixColumn(e,2).length();return t[0]=n[0]*s,t[1]=n[1]*s,t[2]=n[2]*s,t[3]=0,t[4]=n[4]*r,t[5]=n[5]*r,t[6]=n[6]*r,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,s=e.y,r=e.z,a=Math.cos(n),o=Math.sin(n),c=Math.cos(s),l=Math.sin(s),h=Math.cos(r),u=Math.sin(r);if(e.order==="XYZ"){let d=a*h,f=a*u,y=o*h,g=o*u;t[0]=c*h,t[4]=-c*u,t[8]=l,t[1]=f+y*l,t[5]=d-g*l,t[9]=-o*c,t[2]=g-d*l,t[6]=y+f*l,t[10]=a*c}else if(e.order==="YXZ"){let d=c*h,f=c*u,y=l*h,g=l*u;t[0]=d+g*o,t[4]=y*o-f,t[8]=a*l,t[1]=a*u,t[5]=a*h,t[9]=-o,t[2]=f*o-y,t[6]=g+d*o,t[10]=a*c}else if(e.order==="ZXY"){let d=c*h,f=c*u,y=l*h,g=l*u;t[0]=d-g*o,t[4]=-a*u,t[8]=y+f*o,t[1]=f+y*o,t[5]=a*h,t[9]=g-d*o,t[2]=-a*l,t[6]=o,t[10]=a*c}else if(e.order==="ZYX"){let d=a*h,f=a*u,y=o*h,g=o*u;t[0]=c*h,t[4]=y*l-f,t[8]=d*l+g,t[1]=c*u,t[5]=g*l+d,t[9]=f*l-y,t[2]=-l,t[6]=o*c,t[10]=a*c}else if(e.order==="YZX"){let d=a*c,f=a*l,y=o*c,g=o*l;t[0]=c*h,t[4]=g-d*u,t[8]=y*u+f,t[1]=u,t[5]=a*h,t[9]=-o*h,t[2]=-l*h,t[6]=f*u+y,t[10]=d-g*u}else if(e.order==="XZY"){let d=a*c,f=a*l,y=o*c,g=o*l;t[0]=c*h,t[4]=-u,t[8]=l*h,t[1]=d*u+g,t[5]=a*h,t[9]=f*u-y,t[2]=y*u-f,t[6]=o*h,t[10]=g*u+d}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(T0,e,E0)}lookAt(e,t,n){let s=this.elements;return Rn.subVectors(e,t),Rn.lengthSq()===0&&(Rn.z=1),Rn.normalize(),Ki.crossVectors(n,Rn),Ki.lengthSq()===0&&(Math.abs(n.z)===1?Rn.x+=1e-4:Rn.z+=1e-4,Rn.normalize(),Ki.crossVectors(n,Rn)),Ki.normalize(),uo.crossVectors(Rn,Ki),s[0]=Ki.x,s[4]=uo.x,s[8]=Rn.x,s[1]=Ki.y,s[5]=uo.y,s[9]=Rn.y,s[2]=Ki.z,s[6]=uo.z,s[10]=Rn.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,s=t.elements,r=this.elements,a=n[0],o=n[4],c=n[8],l=n[12],h=n[1],u=n[5],d=n[9],f=n[13],y=n[2],g=n[6],m=n[10],p=n[14],E=n[3],S=n[7],x=n[11],_=n[15],w=s[0],A=s[4],I=s[8],M=s[12],b=s[1],P=s[5],k=s[9],O=s[13],H=s[2],$=s[6],W=s[10],ee=s[14],V=s[3],re=s[7],he=s[11],be=s[15];return r[0]=a*w+o*b+c*H+l*V,r[4]=a*A+o*P+c*$+l*re,r[8]=a*I+o*k+c*W+l*he,r[12]=a*M+o*O+c*ee+l*be,r[1]=h*w+u*b+d*H+f*V,r[5]=h*A+u*P+d*$+f*re,r[9]=h*I+u*k+d*W+f*he,r[13]=h*M+u*O+d*ee+f*be,r[2]=y*w+g*b+m*H+p*V,r[6]=y*A+g*P+m*$+p*re,r[10]=y*I+g*k+m*W+p*he,r[14]=y*M+g*O+m*ee+p*be,r[3]=E*w+S*b+x*H+_*V,r[7]=E*A+S*P+x*$+_*re,r[11]=E*I+S*k+x*W+_*he,r[15]=E*M+S*O+x*ee+_*be,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],s=e[8],r=e[12],a=e[1],o=e[5],c=e[9],l=e[13],h=e[2],u=e[6],d=e[10],f=e[14],y=e[3],g=e[7],m=e[11],p=e[15];return y*(+r*c*u-s*l*u-r*o*d+n*l*d+s*o*f-n*c*f)+g*(+t*c*f-t*l*d+r*a*d-s*a*f+s*l*h-r*c*h)+m*(+t*l*u-t*o*f-r*a*u+n*a*f+r*o*h-n*l*h)+p*(-s*o*h-t*c*u+t*o*d+s*a*u-n*a*d+n*c*h)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],c=e[6],l=e[7],h=e[8],u=e[9],d=e[10],f=e[11],y=e[12],g=e[13],m=e[14],p=e[15],E=u*m*l-g*d*l+g*c*f-o*m*f-u*c*p+o*d*p,S=y*d*l-h*m*l-y*c*f+a*m*f+h*c*p-a*d*p,x=h*g*l-y*u*l+y*o*f-a*g*f-h*o*p+a*u*p,_=y*u*c-h*g*c-y*o*d+a*g*d+h*o*m-a*u*m,w=t*E+n*S+s*x+r*_;if(w===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let A=1/w;return e[0]=E*A,e[1]=(g*d*r-u*m*r-g*s*f+n*m*f+u*s*p-n*d*p)*A,e[2]=(o*m*r-g*c*r+g*s*l-n*m*l-o*s*p+n*c*p)*A,e[3]=(u*c*r-o*d*r-u*s*l+n*d*l+o*s*f-n*c*f)*A,e[4]=S*A,e[5]=(h*m*r-y*d*r+y*s*f-t*m*f-h*s*p+t*d*p)*A,e[6]=(y*c*r-a*m*r-y*s*l+t*m*l+a*s*p-t*c*p)*A,e[7]=(a*d*r-h*c*r+h*s*l-t*d*l-a*s*f+t*c*f)*A,e[8]=x*A,e[9]=(y*u*r-h*g*r-y*n*f+t*g*f+h*n*p-t*u*p)*A,e[10]=(a*g*r-y*o*r+y*n*l-t*g*l-a*n*p+t*o*p)*A,e[11]=(h*o*r-a*u*r-h*n*l+t*u*l+a*n*f-t*o*f)*A,e[12]=_*A,e[13]=(h*g*s-y*u*s+y*n*d-t*g*d-h*n*m+t*u*m)*A,e[14]=(y*o*s-a*g*s-y*n*c+t*g*c+a*n*m-t*o*m)*A,e[15]=(a*u*s-h*o*s+h*n*c-t*u*c-a*n*d+t*o*d)*A,this}scale(e){let t=this.elements,n=e.x,s=e.y,r=e.z;return t[0]*=n,t[4]*=s,t[8]*=r,t[1]*=n,t[5]*=s,t[9]*=r,t[2]*=n,t[6]*=s,t[10]*=r,t[3]*=n,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,s))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),s=Math.sin(t),r=1-n,a=e.x,o=e.y,c=e.z,l=r*a,h=r*o;return this.set(l*a+n,l*o-s*c,l*c+s*o,0,l*o+s*c,h*o+n,h*c-s*a,0,l*c-s*o,h*c+s*a,r*c*c+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,s,r,a){return this.set(1,n,r,0,e,1,a,0,t,s,1,0,0,0,0,1),this}compose(e,t,n){let s=this.elements,r=t._x,a=t._y,o=t._z,c=t._w,l=r+r,h=a+a,u=o+o,d=r*l,f=r*h,y=r*u,g=a*h,m=a*u,p=o*u,E=c*l,S=c*h,x=c*u,_=n.x,w=n.y,A=n.z;return s[0]=(1-(g+p))*_,s[1]=(f+x)*_,s[2]=(y-S)*_,s[3]=0,s[4]=(f-x)*w,s[5]=(1-(d+p))*w,s[6]=(m+E)*w,s[7]=0,s[8]=(y+S)*A,s[9]=(m-E)*A,s[10]=(1-(d+g))*A,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,n){let s=this.elements,r=Ks.set(s[0],s[1],s[2]).length(),a=Ks.set(s[4],s[5],s[6]).length(),o=Ks.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),e.x=s[12],e.y=s[13],e.z=s[14],ei.copy(this);let l=1/r,h=1/a,u=1/o;return ei.elements[0]*=l,ei.elements[1]*=l,ei.elements[2]*=l,ei.elements[4]*=h,ei.elements[5]*=h,ei.elements[6]*=h,ei.elements[8]*=u,ei.elements[9]*=u,ei.elements[10]*=u,t.setFromRotationMatrix(ei),n.x=r,n.y=a,n.z=o,this}makePerspective(e,t,n,s,r,a,o=ni,c=!1){let l=this.elements,h=2*r/(t-e),u=2*r/(n-s),d=(t+e)/(t-e),f=(n+s)/(n-s),y,g;if(c)y=r/(a-r),g=a*r/(a-r);else if(o===ni)y=-(a+r)/(a-r),g=-2*a*r/(a-r);else if(o===$r)y=-a/(a-r),g=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return l[0]=h,l[4]=0,l[8]=d,l[12]=0,l[1]=0,l[5]=u,l[9]=f,l[13]=0,l[2]=0,l[6]=0,l[10]=y,l[14]=g,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(e,t,n,s,r,a,o=ni,c=!1){let l=this.elements,h=2/(t-e),u=2/(n-s),d=-(t+e)/(t-e),f=-(n+s)/(n-s),y,g;if(c)y=1/(a-r),g=a/(a-r);else if(o===ni)y=-2/(a-r),g=-(a+r)/(a-r);else if(o===$r)y=-1/(a-r),g=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return l[0]=h,l[4]=0,l[8]=0,l[12]=d,l[1]=0,l[5]=u,l[9]=0,l[13]=f,l[2]=0,l[6]=0,l[10]=y,l[14]=g,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let s=0;s<16;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},Ks=new D,ei=new at,T0=new D(0,0,0),E0=new D(1,1,1),Ki=new D,uo=new D,Rn=new D,cf=new at,lf=new In,on=class i{constructor(e=0,t=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,s=this._order){return this._x=e,this._y=t,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let s=e.elements,r=s[0],a=s[4],o=s[8],c=s[1],l=s[5],h=s[9],u=s[2],d=s[6],f=s[10];switch(t){case"XYZ":this._y=Math.asin(Ke(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,f),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(d,l),this._z=0);break;case"YXZ":this._x=Math.asin(-Ke(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin(Ke(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-a,l)):(this._y=0,this._z=Math.atan2(c,r));break;case"ZYX":this._y=Math.asin(-Ke(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(c,r)):(this._x=0,this._z=Math.atan2(-a,l));break;case"YZX":this._z=Math.asin(Ke(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-h,l),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(o,f));break;case"XZY":this._z=Math.asin(-Ke(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,l),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-h,f),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return cf.makeRotationFromQuaternion(e),this.setFromRotationMatrix(cf,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return lf.setFromEuler(this),this.setFromQuaternion(lf,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};on.DEFAULT_ORDER="XYZ";var ur=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},w0=0,hf=new D,Qs=new In,Ii=new at,fo=new D,Hr=new D,C0=new D,A0=new In,uf=new D(1,0,0),df=new D(0,1,0),ff=new D(0,0,1),pf={type:"added"},R0={type:"removed"},er={type:"childadded",child:null},uh={type:"childremoved",child:null},cn=class i extends ki{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:w0++}),this.uuid=_a(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let e=new D,t=new on,n=new In,s=new D(1,1,1);function r(){n.setFromEuler(t,!1)}function a(){t.setFromQuaternion(n,void 0,!1)}t._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new at},normalMatrix:{value:new He}}),this.matrix=new at,this.matrixWorld=new at,this.matrixAutoUpdate=i.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=i.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new ur,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return Qs.setFromAxisAngle(e,t),this.quaternion.multiply(Qs),this}rotateOnWorldAxis(e,t){return Qs.setFromAxisAngle(e,t),this.quaternion.premultiply(Qs),this}rotateX(e){return this.rotateOnAxis(uf,e)}rotateY(e){return this.rotateOnAxis(df,e)}rotateZ(e){return this.rotateOnAxis(ff,e)}translateOnAxis(e,t){return hf.copy(e).applyQuaternion(this.quaternion),this.position.add(hf.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(uf,e)}translateY(e){return this.translateOnAxis(df,e)}translateZ(e){return this.translateOnAxis(ff,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Ii.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?fo.copy(e):fo.set(e,t,n);let s=this.parent;this.updateWorldMatrix(!0,!1),Hr.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Ii.lookAt(Hr,fo,this.up):Ii.lookAt(fo,Hr,this.up),this.quaternion.setFromRotationMatrix(Ii),s&&(Ii.extractRotation(s.matrixWorld),Qs.setFromRotationMatrix(Ii),this.quaternion.premultiply(Qs.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(pf),er.child=e,this.dispatchEvent(er),er.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(R0),uh.child=e,this.dispatchEvent(uh),uh.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Ii.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Ii.multiply(e.parent.matrixWorld)),e.applyMatrix4(Ii),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(pf),er.child=e,this.dispatchEvent(er),er.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,s=this.children.length;n<s;n++){let a=this.children[n].getObjectByProperty(e,t);if(a!==void 0)return a}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Hr,e,C0),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Hr,A0,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t){let n=this.parent;if(e===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),t===!0){let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].updateWorldMatrix(!1,!0)}}toJSON(e){let t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(o=>({...o})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(e),s.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(o,c){return o[c.uuid]===void 0&&(o[c.uuid]=c.toJSON(e)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let c=o.shapes;if(Array.isArray(c))for(let l=0,h=c.length;l<h;l++){let u=c[l];r(e.shapes,u)}else r(e.shapes,c)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let c=0,l=this.material.length;c<l;c++)o.push(r(e.materials,this.material[c]));s.material=o}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){let c=this.animations[o];s.animations.push(r(e.animations,c))}}if(t){let o=a(e.geometries),c=a(e.materials),l=a(e.textures),h=a(e.images),u=a(e.shapes),d=a(e.skeletons),f=a(e.animations),y=a(e.nodes);o.length>0&&(n.geometries=o),c.length>0&&(n.materials=c),l.length>0&&(n.textures=l),h.length>0&&(n.images=h),u.length>0&&(n.shapes=u),d.length>0&&(n.skeletons=d),f.length>0&&(n.animations=f),y.length>0&&(n.nodes=y)}return n.object=s,n;function a(o){let c=[];for(let l in o){let h=o[l];delete h.metadata,c.push(h)}return c}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){let s=e.children[n];this.add(s.clone())}return this}};cn.DEFAULT_UP=new D(0,1,0);cn.DEFAULT_MATRIX_AUTO_UPDATE=!0;cn.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var ti=new D,Li=new D,dh=new D,Di=new D,tr=new D,nr=new D,mf=new D,fh=new D,ph=new D,mh=new D,gh=new Et,yh=new Et,xh=new Et,ts=class i{constructor(e=new D,t=new D,n=new D){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,s){s.subVectors(n,t),ti.subVectors(e,t),s.cross(ti);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,n,s,r){ti.subVectors(s,t),Li.subVectors(n,t),dh.subVectors(e,t);let a=ti.dot(ti),o=ti.dot(Li),c=ti.dot(dh),l=Li.dot(Li),h=Li.dot(dh),u=a*l-o*o;if(u===0)return r.set(0,0,0),null;let d=1/u,f=(l*c-o*h)*d,y=(a*h-o*c)*d;return r.set(1-f-y,y,f)}static containsPoint(e,t,n,s){return this.getBarycoord(e,t,n,s,Di)===null?!1:Di.x>=0&&Di.y>=0&&Di.x+Di.y<=1}static getInterpolation(e,t,n,s,r,a,o,c){return this.getBarycoord(e,t,n,s,Di)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(r,Di.x),c.addScaledVector(a,Di.y),c.addScaledVector(o,Di.z),c)}static getInterpolatedAttribute(e,t,n,s,r,a){return gh.setScalar(0),yh.setScalar(0),xh.setScalar(0),gh.fromBufferAttribute(e,t),yh.fromBufferAttribute(e,n),xh.fromBufferAttribute(e,s),a.setScalar(0),a.addScaledVector(gh,r.x),a.addScaledVector(yh,r.y),a.addScaledVector(xh,r.z),a}static isFrontFacing(e,t,n,s){return ti.subVectors(n,t),Li.subVectors(e,t),ti.cross(Li).dot(s)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,s){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,n,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return ti.subVectors(this.c,this.b),Li.subVectors(this.a,this.b),ti.cross(Li).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return i.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return i.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,s,r){return i.getInterpolation(e,this.a,this.b,this.c,t,n,s,r)}containsPoint(e){return i.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return i.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,s=this.b,r=this.c,a,o;tr.subVectors(s,n),nr.subVectors(r,n),fh.subVectors(e,n);let c=tr.dot(fh),l=nr.dot(fh);if(c<=0&&l<=0)return t.copy(n);ph.subVectors(e,s);let h=tr.dot(ph),u=nr.dot(ph);if(h>=0&&u<=h)return t.copy(s);let d=c*u-h*l;if(d<=0&&c>=0&&h<=0)return a=c/(c-h),t.copy(n).addScaledVector(tr,a);mh.subVectors(e,r);let f=tr.dot(mh),y=nr.dot(mh);if(y>=0&&f<=y)return t.copy(r);let g=f*l-c*y;if(g<=0&&l>=0&&y<=0)return o=l/(l-y),t.copy(n).addScaledVector(nr,o);let m=h*y-f*u;if(m<=0&&u-h>=0&&f-y>=0)return mf.subVectors(r,s),o=(u-h)/(u-h+(f-y)),t.copy(s).addScaledVector(mf,o);let p=1/(m+g+d);return a=g*p,o=d*p,t.copy(n).addScaledVector(tr,a).addScaledVector(nr,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},mp={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Qi={h:0,s:0,l:0},po={h:0,s:0,l:0};function vh(i,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?i+(e-i)*6*t:t<1/2?e:t<2/3?i+(e-i)*6*(2/3-t):i}var ve=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=Pt){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,Qe.colorSpaceToWorking(this,t),this}setRGB(e,t,n,s=Qe.workingColorSpace){return this.r=e,this.g=t,this.b=n,Qe.colorSpaceToWorking(this,s),this}setHSL(e,t,n,s=Qe.workingColorSpace){if(e=v0(e,1),t=Ke(t,0,1),n=Ke(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,a=2*n-r;this.r=vh(a,r,e+1/3),this.g=vh(a,r,e),this.b=vh(a,r,e-1/3)}return Qe.colorSpaceToWorking(this,s),this}setStyle(e,t=Pt){function n(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r,a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,t);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:console.warn("THREE.Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){let r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(a===6)return this.setHex(parseInt(r,16),t);console.warn("THREE.Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=Pt){let n=mp[e.toLowerCase()];return n!==void 0?this.setHex(n,t):console.warn("THREE.Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Ui(e.r),this.g=Ui(e.g),this.b=Ui(e.b),this}copyLinearToSRGB(e){return this.r=or(e.r),this.g=or(e.g),this.b=or(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=Pt){return Qe.workingToColorSpace(rn.copy(this),e),Math.round(Ke(rn.r*255,0,255))*65536+Math.round(Ke(rn.g*255,0,255))*256+Math.round(Ke(rn.b*255,0,255))}getHexString(e=Pt){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=Qe.workingColorSpace){Qe.workingToColorSpace(rn.copy(this),t);let n=rn.r,s=rn.g,r=rn.b,a=Math.max(n,s,r),o=Math.min(n,s,r),c,l,h=(o+a)/2;if(o===a)c=0,l=0;else{let u=a-o;switch(l=h<=.5?u/(a+o):u/(2-a-o),a){case n:c=(s-r)/u+(s<r?6:0);break;case s:c=(r-n)/u+2;break;case r:c=(n-s)/u+4;break}c/=6}return e.h=c,e.s=l,e.l=h,e}getRGB(e,t=Qe.workingColorSpace){return Qe.workingToColorSpace(rn.copy(this),t),e.r=rn.r,e.g=rn.g,e.b=rn.b,e}getStyle(e=Pt){Qe.workingToColorSpace(rn.copy(this),e);let t=rn.r,n=rn.g,s=rn.b;return e!==Pt?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(e,t,n){return this.getHSL(Qi),this.setHSL(Qi.h+e,Qi.s+t,Qi.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(Qi),e.getHSL(po);let n=th(Qi.h,po.h,t),s=th(Qi.s,po.s,t),r=th(Qi.l,po.l,t);return this.setHSL(n,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*n+r[6]*s,this.g=r[1]*t+r[4]*n+r[7]*s,this.b=r[2]*t+r[5]*n+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},rn=new ve;ve.NAMES=mp;var P0=0,yi=class extends ki{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:P0++}),this.uuid=_a(),this.name="",this.type="Material",this.blending=Ss,this.side=Ni,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Co,this.blendDst=Ao,this.blendEquation=is,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new ve(0,0,0),this.blendAlpha=0,this.depthFunc=Ts,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Ch,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Ms,this.stencilZFail=Ms,this.stencilZPass=Ms,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){console.warn(`THREE.Material: parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){console.warn(`THREE.Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==Ss&&(n.blending=this.blending),this.side!==Ni&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==Co&&(n.blendSrc=this.blendSrc),this.blendDst!==Ao&&(n.blendDst=this.blendDst),this.blendEquation!==is&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==Ts&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==Ch&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==Ms&&(n.stencilFail=this.stencilFail),this.stencilZFail!==Ms&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==Ms&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){let a=[];for(let o in r){let c=r[o];delete c.metadata,a.push(c)}return a}if(t){let r=s(e.textures),a=s(e.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let s=t.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}},Yt=class extends yi{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new ve(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new on,this.combine=da,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}};var Ft=new D,mo=new qe,I0=0,It=class{constructor(e,t,n=!1){if(Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:I0++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=Ah,this.updateRanges=[],this.gpuType=ci,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[n+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)mo.fromBufferAttribute(this,t),mo.applyMatrix3(e),this.setXY(t,mo.x,mo.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)Ft.fromBufferAttribute(this,t),Ft.applyMatrix3(e),this.setXYZ(t,Ft.x,Ft.y,Ft.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)Ft.fromBufferAttribute(this,t),Ft.applyMatrix4(e),this.setXYZ(t,Ft.x,Ft.y,Ft.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Ft.fromBufferAttribute(this,t),Ft.applyNormalMatrix(e),this.setXYZ(t,Ft.x,Ft.y,Ft.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Ft.fromBufferAttribute(this,t),Ft.transformDirection(e),this.setXYZ(t,Ft.x,Ft.y,Ft.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=Or(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=Mn(n,this.array)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=Or(t,this.array)),t}setX(e,t){return this.normalized&&(t=Mn(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=Or(t,this.array)),t}setY(e,t){return this.normalized&&(t=Mn(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=Or(t,this.array)),t}setZ(e,t){return this.normalized&&(t=Mn(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=Or(t,this.array)),t}setW(e,t){return this.normalized&&(t=Mn(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=Mn(t,this.array),n=Mn(n,this.array)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,s){return e*=this.itemSize,this.normalized&&(t=Mn(t,this.array),n=Mn(n,this.array),s=Mn(s,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e*=this.itemSize,this.normalized&&(t=Mn(t,this.array),n=Mn(n,this.array),s=Mn(s,this.array),r=Mn(r,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(e.name=this.name),this.usage!==Ah&&(e.usage=this.usage),e}};var jr=class extends It{constructor(e,t,n){super(new Uint16Array(e),t,n)}};var Kr=class extends It{constructor(e,t,n){super(new Uint32Array(e),t,n)}};var pt=class extends It{constructor(e,t,n){super(new Float32Array(e),t,n)}},L0=0,Fn=new at,_h=new cn,ir=new D,Pn=new mi,Vr=new mi,$t=new D,Qt=class i extends ki{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:L0++}),this.uuid=_a(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(Yh(e)?Kr:jr)(e,1):this.index=e,this}setIndirect(e){return this.indirect=e,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new He().getNormalMatrix(e);n.applyNormalMatrix(r),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return Fn.makeRotationFromQuaternion(e),this.applyMatrix4(Fn),this}rotateX(e){return Fn.makeRotationX(e),this.applyMatrix4(Fn),this}rotateY(e){return Fn.makeRotationY(e),this.applyMatrix4(Fn),this}rotateZ(e){return Fn.makeRotationZ(e),this.applyMatrix4(Fn),this}translate(e,t,n){return Fn.makeTranslation(e,t,n),this.applyMatrix4(Fn),this}scale(e,t,n){return Fn.makeScale(e,t,n),this.applyMatrix4(Fn),this}lookAt(e){return _h.lookAt(e),_h.updateMatrix(),this.applyMatrix4(_h.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(ir).negate(),this.translate(ir.x,ir.y,ir.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let n=[];for(let s=0,r=e.length;s<r;s++){let a=e[s];n.push(a.x,a.y,a.z||0)}this.setAttribute("position",new pt(n,3))}else{let n=Math.min(e.length,t.count);for(let s=0;s<n;s++){let r=e[s];t.setXYZ(s,r.x,r.y,r.z||0)}e.length>t.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new mi);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new D(-1/0,-1/0,-1/0),new D(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,s=t.length;n<s;n++){let r=t[n];Pn.setFromBufferAttribute(r),this.morphTargetsRelative?($t.addVectors(this.boundingBox.min,Pn.min),this.boundingBox.expandByPoint($t),$t.addVectors(this.boundingBox.max,Pn.max),this.boundingBox.expandByPoint($t)):(this.boundingBox.expandByPoint(Pn.min),this.boundingBox.expandByPoint(Pn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new gi);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new D,1/0);return}if(e){let n=this.boundingSphere.center;if(Pn.setFromBufferAttribute(e),t)for(let r=0,a=t.length;r<a;r++){let o=t[r];Vr.setFromBufferAttribute(o),this.morphTargetsRelative?($t.addVectors(Pn.min,Vr.min),Pn.expandByPoint($t),$t.addVectors(Pn.max,Vr.max),Pn.expandByPoint($t)):(Pn.expandByPoint(Vr.min),Pn.expandByPoint(Vr.max))}Pn.getCenter(n);let s=0;for(let r=0,a=e.count;r<a;r++)$t.fromBufferAttribute(e,r),s=Math.max(s,n.distanceToSquared($t));if(t)for(let r=0,a=t.length;r<a;r++){let o=t[r],c=this.morphTargetsRelative;for(let l=0,h=o.count;l<h;l++)$t.fromBufferAttribute(o,l),c&&(ir.fromBufferAttribute(e,l),$t.add(ir)),s=Math.max(s,n.distanceToSquared($t))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=t.position,s=t.normal,r=t.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new It(new Float32Array(4*n.count),4));let a=this.getAttribute("tangent"),o=[],c=[];for(let I=0;I<n.count;I++)o[I]=new D,c[I]=new D;let l=new D,h=new D,u=new D,d=new qe,f=new qe,y=new qe,g=new D,m=new D;function p(I,M,b){l.fromBufferAttribute(n,I),h.fromBufferAttribute(n,M),u.fromBufferAttribute(n,b),d.fromBufferAttribute(r,I),f.fromBufferAttribute(r,M),y.fromBufferAttribute(r,b),h.sub(l),u.sub(l),f.sub(d),y.sub(d);let P=1/(f.x*y.y-y.x*f.y);isFinite(P)&&(g.copy(h).multiplyScalar(y.y).addScaledVector(u,-f.y).multiplyScalar(P),m.copy(u).multiplyScalar(f.x).addScaledVector(h,-y.x).multiplyScalar(P),o[I].add(g),o[M].add(g),o[b].add(g),c[I].add(m),c[M].add(m),c[b].add(m))}let E=this.groups;E.length===0&&(E=[{start:0,count:e.count}]);for(let I=0,M=E.length;I<M;++I){let b=E[I],P=b.start,k=b.count;for(let O=P,H=P+k;O<H;O+=3)p(e.getX(O+0),e.getX(O+1),e.getX(O+2))}let S=new D,x=new D,_=new D,w=new D;function A(I){_.fromBufferAttribute(s,I),w.copy(_);let M=o[I];S.copy(M),S.sub(_.multiplyScalar(_.dot(M))).normalize(),x.crossVectors(w,M);let P=x.dot(c[I])<0?-1:1;a.setXYZW(I,S.x,S.y,S.z,P)}for(let I=0,M=E.length;I<M;++I){let b=E[I],P=b.start,k=b.count;for(let O=P,H=P+k;O<H;O+=3)A(e.getX(O+0)),A(e.getX(O+1)),A(e.getX(O+2))}}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new It(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let d=0,f=n.count;d<f;d++)n.setXYZ(d,0,0,0);let s=new D,r=new D,a=new D,o=new D,c=new D,l=new D,h=new D,u=new D;if(e)for(let d=0,f=e.count;d<f;d+=3){let y=e.getX(d+0),g=e.getX(d+1),m=e.getX(d+2);s.fromBufferAttribute(t,y),r.fromBufferAttribute(t,g),a.fromBufferAttribute(t,m),h.subVectors(a,r),u.subVectors(s,r),h.cross(u),o.fromBufferAttribute(n,y),c.fromBufferAttribute(n,g),l.fromBufferAttribute(n,m),o.add(h),c.add(h),l.add(h),n.setXYZ(y,o.x,o.y,o.z),n.setXYZ(g,c.x,c.y,c.z),n.setXYZ(m,l.x,l.y,l.z)}else for(let d=0,f=t.count;d<f;d+=3)s.fromBufferAttribute(t,d+0),r.fromBufferAttribute(t,d+1),a.fromBufferAttribute(t,d+2),h.subVectors(a,r),u.subVectors(s,r),h.cross(u),n.setXYZ(d+0,h.x,h.y,h.z),n.setXYZ(d+1,h.x,h.y,h.z),n.setXYZ(d+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)$t.fromBufferAttribute(e,t),$t.normalize(),e.setXYZ(t,$t.x,$t.y,$t.z)}toNonIndexed(){function e(o,c){let l=o.array,h=o.itemSize,u=o.normalized,d=new l.constructor(c.length*h),f=0,y=0;for(let g=0,m=c.length;g<m;g++){o.isInterleavedBufferAttribute?f=c[g]*o.data.stride+o.offset:f=c[g]*h;for(let p=0;p<h;p++)d[y++]=l[f++]}return new It(d,h,u)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new i,n=this.index.array,s=this.attributes;for(let o in s){let c=s[o],l=e(c,n);t.setAttribute(o,l)}let r=this.morphAttributes;for(let o in r){let c=[],l=r[o];for(let h=0,u=l.length;h<u;h++){let d=l[h],f=e(d,n);c.push(f)}t.morphAttributes[o]=c}t.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,c=a.length;o<c;o++){let l=a[o];t.addGroup(l.start,l.count,l.materialIndex)}return t}toJSON(){let e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.type,this.name!==""&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){let c=this.parameters;for(let l in c)c[l]!==void 0&&(e[l]=c[l]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let c in n){let l=n[c];e.data.attributes[c]=l.toJSON(e.data)}let s={},r=!1;for(let c in this.morphAttributes){let l=this.morphAttributes[c],h=[];for(let u=0,d=l.length;u<d;u++){let f=l[u];h.push(f.toJSON(e.data))}h.length>0&&(s[c]=h,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let s=e.attributes;for(let l in s){let h=s[l];this.setAttribute(l,h.clone(t))}let r=e.morphAttributes;for(let l in r){let h=[],u=r[l];for(let d=0,f=u.length;d<f;d++)h.push(u[d].clone(t));this.morphAttributes[l]=h}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let l=0,h=a.length;l<h;l++){let u=a[l];this.addGroup(u.start,u.count,u.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let c=e.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},gf=new at,_s=new Zr,go=new gi,yf=new D,yo=new D,xo=new D,vo=new D,bh=new D,_o=new D,xf=new D,bo=new D,Oe=class extends cn{constructor(e=new Qt,t=new Yt){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(e,t){let n=this.geometry,s=n.attributes.position,r=n.morphAttributes.position,a=n.morphTargetsRelative;t.fromBufferAttribute(s,e);let o=this.morphTargetInfluences;if(r&&o){_o.set(0,0,0);for(let c=0,l=r.length;c<l;c++){let h=o[c],u=r[c];h!==0&&(bh.fromBufferAttribute(u,e),a?_o.addScaledVector(bh,h):_o.addScaledVector(bh.sub(t),h))}t.add(_o)}return t}raycast(e,t){let n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),go.copy(n.boundingSphere),go.applyMatrix4(r),_s.copy(e.ray).recast(e.near),!(go.containsPoint(_s.origin)===!1&&(_s.intersectSphere(go,yf)===null||_s.origin.distanceToSquared(yf)>(e.far-e.near)**2))&&(gf.copy(r).invert(),_s.copy(e.ray).applyMatrix4(gf),!(n.boundingBox!==null&&_s.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,_s)))}_computeIntersections(e,t,n){let s,r=this.geometry,a=this.material,o=r.index,c=r.attributes.position,l=r.attributes.uv,h=r.attributes.uv1,u=r.attributes.normal,d=r.groups,f=r.drawRange;if(o!==null)if(Array.isArray(a))for(let y=0,g=d.length;y<g;y++){let m=d[y],p=a[m.materialIndex],E=Math.max(m.start,f.start),S=Math.min(o.count,Math.min(m.start+m.count,f.start+f.count));for(let x=E,_=S;x<_;x+=3){let w=o.getX(x),A=o.getX(x+1),I=o.getX(x+2);s=Mo(this,p,e,n,l,h,u,w,A,I),s&&(s.faceIndex=Math.floor(x/3),s.face.materialIndex=m.materialIndex,t.push(s))}}else{let y=Math.max(0,f.start),g=Math.min(o.count,f.start+f.count);for(let m=y,p=g;m<p;m+=3){let E=o.getX(m),S=o.getX(m+1),x=o.getX(m+2);s=Mo(this,a,e,n,l,h,u,E,S,x),s&&(s.faceIndex=Math.floor(m/3),t.push(s))}}else if(c!==void 0)if(Array.isArray(a))for(let y=0,g=d.length;y<g;y++){let m=d[y],p=a[m.materialIndex],E=Math.max(m.start,f.start),S=Math.min(c.count,Math.min(m.start+m.count,f.start+f.count));for(let x=E,_=S;x<_;x+=3){let w=x,A=x+1,I=x+2;s=Mo(this,p,e,n,l,h,u,w,A,I),s&&(s.faceIndex=Math.floor(x/3),s.face.materialIndex=m.materialIndex,t.push(s))}}else{let y=Math.max(0,f.start),g=Math.min(c.count,f.start+f.count);for(let m=y,p=g;m<p;m+=3){let E=m,S=m+1,x=m+2;s=Mo(this,a,e,n,l,h,u,E,S,x),s&&(s.faceIndex=Math.floor(m/3),t.push(s))}}}};function D0(i,e,t,n,s,r,a,o){let c;if(e.side===en?c=n.intersectTriangle(a,r,s,!0,o):c=n.intersectTriangle(s,r,a,e.side===Ni,o),c===null)return null;bo.copy(o),bo.applyMatrix4(i.matrixWorld);let l=t.ray.origin.distanceTo(bo);return l<t.near||l>t.far?null:{distance:l,point:bo.clone(),object:i}}function Mo(i,e,t,n,s,r,a,o,c,l){i.getVertexPosition(o,yo),i.getVertexPosition(c,xo),i.getVertexPosition(l,vo);let h=D0(i,e,t,n,yo,xo,vo,xf);if(h){let u=new D;ts.getBarycoord(xf,yo,xo,vo,u),s&&(h.uv=ts.getInterpolatedAttribute(s,o,c,l,u,new qe)),r&&(h.uv1=ts.getInterpolatedAttribute(r,o,c,l,u,new qe)),a&&(h.normal=ts.getInterpolatedAttribute(a,o,c,l,u,new D),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));let d={a:o,b:c,c:l,normal:new D,materialIndex:0};ts.getNormal(yo,xo,vo,d.normal),h.face=d,h.barycoord=u}return h}var Tn=class i extends Qt{constructor(e=1,t=1,n=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:s,heightSegments:r,depthSegments:a};let o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);let c=[],l=[],h=[],u=[],d=0,f=0;y("z","y","x",-1,-1,n,t,e,a,r,0),y("z","y","x",1,-1,n,t,-e,a,r,1),y("x","z","y",1,1,e,n,t,s,a,2),y("x","z","y",1,-1,e,n,-t,s,a,3),y("x","y","z",1,-1,e,t,n,s,r,4),y("x","y","z",-1,-1,e,t,-n,s,r,5),this.setIndex(c),this.setAttribute("position",new pt(l,3)),this.setAttribute("normal",new pt(h,3)),this.setAttribute("uv",new pt(u,2));function y(g,m,p,E,S,x,_,w,A,I,M){let b=x/A,P=_/I,k=x/2,O=_/2,H=w/2,$=A+1,W=I+1,ee=0,V=0,re=new D;for(let he=0;he<W;he++){let be=he*P-O;for(let Ve=0;Ve<$;Ve++){let ot=Ve*b-k;re[g]=ot*E,re[m]=be*S,re[p]=H,l.push(re.x,re.y,re.z),re[g]=0,re[m]=0,re[p]=w>0?1:-1,h.push(re.x,re.y,re.z),u.push(Ve/A),u.push(1-he/I),ee+=1}}for(let he=0;he<I;he++)for(let be=0;be<A;be++){let Ve=d+be+$*he,ot=d+be+$*(he+1),ct=d+(be+1)+$*(he+1),et=d+(be+1)+$*he;c.push(Ve,ot,et),c.push(ot,ct,et),V+=6}o.addGroup(f,V,M),f+=V,d+=ee}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}};function Ls(i){let e={};for(let t in i){e[t]={};for(let n in i[t]){let s=i[t][n];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=s.clone():Array.isArray(s)?e[t][n]=s.slice():e[t][n]=s}}return e}function hn(i){let e={};for(let t=0;t<i.length;t++){let n=Ls(i[t]);for(let s in n)e[s]=n[s]}return e}function U0(i){let e=[];for(let t=0;t<i.length;t++)e.push(i[t].clone());return e}function Jh(i){let e=i.getRenderTarget();return e===null?i.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:Qe.workingColorSpace}var gp={clone:Ls,merge:hn},N0=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,k0=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,si=class extends yi{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=N0,this.fragmentShader=k0,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=Ls(e.uniforms),this.uniformsGroups=U0(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let s in this.uniforms){let a=this.uniforms[s].value;a&&a.isTexture?t.uniforms[s]={type:"t",value:a.toJSON(e).uuid}:a&&a.isColor?t.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?t.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?t.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?t.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?t.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?t.uniforms[s]={type:"m4",value:a.toArray()}:t.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}},Qr=class extends cn{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new at,this.projectionMatrix=new at,this.projectionMatrixInverse=new at,this.coordinateSystem=ni,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(e,t){super.updateWorldMatrix(e,t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},es=new D,vf=new qe,_f=new qe,Ct=class extends Qr{constructor(e=50,t=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=Io*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(eh*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return Io*2*Math.atan(Math.tan(eh*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){es.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(es.x,es.y).multiplyScalar(-e/es.z),es.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(es.x,es.y).multiplyScalar(-e/es.z)}getViewSize(e,t){return this.getViewBounds(e,vf,_f),t.subVectors(_f,vf)}setViewOffset(e,t,n,s,r,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(eh*.5*this.fov)/this.zoom,n=2*t,s=this.aspect*n,r=-.5*s,a=this.view;if(this.view!==null&&this.view.enabled){let c=a.fullWidth,l=a.fullHeight;r+=a.offsetX*s/c,t-=a.offsetY*n/l,s*=a.width/c,n*=a.height/l}let o=this.filmOffset;o!==0&&(r+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},sr=-90,rr=1,No=class extends cn{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new Ct(sr,rr,e,t);s.layers=this.layers,this.add(s);let r=new Ct(sr,rr,e,t);r.layers=this.layers,this.add(r);let a=new Ct(sr,rr,e,t);a.layers=this.layers,this.add(a);let o=new Ct(sr,rr,e,t);o.layers=this.layers,this.add(o);let c=new Ct(sr,rr,e,t);c.layers=this.layers,this.add(c);let l=new Ct(sr,rr,e,t);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,s,r,a,o,c]=t;for(let l of t)this.remove(l);if(e===ni)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(e===$r)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let l of t)this.add(l),l.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[r,a,o,c,l,h]=this.children,u=e.getRenderTarget(),d=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),y=e.xr.enabled;e.xr.enabled=!1;let g=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,e.setRenderTarget(n,0,s),e.render(t,r),e.setRenderTarget(n,1,s),e.render(t,a),e.setRenderTarget(n,2,s),e.render(t,o),e.setRenderTarget(n,3,s),e.render(t,c),e.setRenderTarget(n,4,s),e.render(t,l),n.texture.generateMipmaps=g,e.setRenderTarget(n,5,s),e.render(t,h),e.setRenderTarget(u,d,f),e.xr.enabled=y,n.texture.needsPMREMUpdate=!0}},ea=class extends pn{constructor(e=[],t=Ps,n,s,r,a,o,c,l,h){super(e,t,n,s,r,a,o,c,l,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},ko=class extends Sn{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},s=[n,n,n,n,n,n];this.texture=new ea(s),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new Tn(5,5,5),r=new si({name:"CubemapFromEquirect",uniforms:Ls(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:en,blending:Fi});r.uniforms.tEquirect.value=t;let a=new Oe(s,r),o=t.minFilter;return t.minFilter===cs&&(t.minFilter=ii),new No(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,s=!0){let r=e.getRenderTarget();for(let a=0;a<6;a++)e.setRenderTarget(this,a),e.clear(t,n,s);e.setRenderTarget(r)}},xt=class extends cn{constructor(){super(),this.isGroup=!0,this.type="Group"}},F0={type:"move"},dr=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new xt,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new xt,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new D,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new D),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new xt,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new D,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new D),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let s=null,r=null,a=null,o=this._targetRay,c=this._grip,l=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(l&&e.hand){a=!0;for(let g of e.hand.values()){let m=t.getJointPose(g,n),p=this._getHandJoint(l,g);m!==null&&(p.matrix.fromArray(m.transform.matrix),p.matrix.decompose(p.position,p.rotation,p.scale),p.matrixWorldNeedsUpdate=!0,p.jointRadius=m.radius),p.visible=m!==null}let h=l.joints["index-finger-tip"],u=l.joints["thumb-tip"],d=h.position.distanceTo(u.position),f=.02,y=.005;l.inputState.pinching&&d>f+y?(l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!l.inputState.pinching&&d<=f-y&&(l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else c!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,n),r!==null&&(c.matrix.fromArray(r.transform.matrix),c.matrix.decompose(c.position,c.rotation,c.scale),c.matrixWorldNeedsUpdate=!0,r.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(r.linearVelocity)):c.hasLinearVelocity=!1,r.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(r.angularVelocity)):c.hasAngularVelocity=!1));o!==null&&(s=t.getPose(e.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(F0)))}return o!==null&&(o.visible=s!==null),c!==null&&(c.visible=r!==null),l!==null&&(l.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new xt;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}};var ta=class i{constructor(e,t=1,n=1e3){this.isFog=!0,this.name="",this.color=new ve(e),this.near=t,this.far=n}clone(){return new i(this.color,this.near,this.far)}toJSON(){return{type:"Fog",name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}},ri=class extends cn{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new on,this.environmentIntensity=1,this.environmentRotation=new on,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(t.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(t.object.backgroundIntensity=this.backgroundIntensity),t.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(t.object.environmentIntensity=this.environmentIntensity),t.object.environmentRotation=this.environmentRotation.toArray(),t}};var fr=class extends pn{constructor(e=null,t=1,n=1,s,r,a,o,c,l=an,h=an,u,d){super(null,a,o,c,l,h,s,r,u,d),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var pr=class extends It{constructor(e,t,n,s=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},ar=new at,bf=new at,So=[],Mf=new mi,O0=new at,Gr=new Oe,Wr=new gi,na=class extends Oe{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new pr(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,O0)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new mi),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,ar),Mf.copy(e.boundingBox).applyMatrix4(ar),this.boundingBox.union(Mf)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new gi),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,ar),Wr.copy(e.boundingSphere).applyMatrix4(ar),this.boundingSphere.union(Wr)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),e.morphTexture!==null&&(this.morphTexture=e.morphTexture.clone()),e.instanceColor!==null&&(this.instanceColor=e.instanceColor.clone()),this.count=e.count,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}getColorAt(e,t){t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let n=t.morphTargetInfluences,s=this.morphTexture.source.data.data,r=n.length+1,a=e*r+1;for(let o=0;o<n.length;o++)n[o]=s[a+o]}raycast(e,t){let n=this.matrixWorld,s=this.count;if(Gr.geometry=this.geometry,Gr.material=this.material,Gr.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Wr.copy(this.boundingSphere),Wr.applyMatrix4(n),e.ray.intersectsSphere(Wr)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,ar),bf.multiplyMatrices(n,ar),Gr.matrixWorld=bf,Gr.raycast(e,So);for(let a=0,o=So.length;a<o;a++){let c=So[a];c.instanceId=r,c.object=this,t.push(c)}So.length=0}}setColorAt(e,t){this.instanceColor===null&&(this.instanceColor=new pr(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3)}setMatrixAt(e,t){t.toArray(this.instanceMatrix.array,e*16)}setMorphAt(e,t){let n=t.morphTargetInfluences,s=n.length+1;this.morphTexture===null&&(this.morphTexture=new fr(new Float32Array(s*this.count),s,this.count,lc,ci));let r=this.morphTexture.source.data.data,a=0;for(let l=0;l<n.length;l++)a+=n[l];let o=this.geometry.morphTargetsRelative?1:1-a,c=s*e;r[c]=o,r.set(n,c+1)}updateMorphTargets(){}dispose(){this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}},Mh=new D,B0=new D,z0=new He,On=class{constructor(e=new D(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,s){return this.normal.set(e,t,n),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let s=Mh.subVectors(n,t).cross(B0.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t){let n=e.delta(Mh),s=this.normal.dot(n);if(s===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let r=-(e.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:t.copy(e.start).addScaledVector(n,r)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||z0.getNormalMatrix(e),s=this.coplanarPoint(Mh).applyMatrix4(e),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}},bs=new gi,H0=new qe(.5,.5),To=new D,mr=class{constructor(e=new On,t=new On,n=new On,s=new On,r=new On,a=new On){this.planes=[e,t,n,s,r,a]}set(e,t,n,s,r,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=ni,n=!1){let s=this.planes,r=e.elements,a=r[0],o=r[1],c=r[2],l=r[3],h=r[4],u=r[5],d=r[6],f=r[7],y=r[8],g=r[9],m=r[10],p=r[11],E=r[12],S=r[13],x=r[14],_=r[15];if(s[0].setComponents(l-a,f-h,p-y,_-E).normalize(),s[1].setComponents(l+a,f+h,p+y,_+E).normalize(),s[2].setComponents(l+o,f+u,p+g,_+S).normalize(),s[3].setComponents(l-o,f-u,p-g,_-S).normalize(),n)s[4].setComponents(c,d,m,x).normalize(),s[5].setComponents(l-c,f-d,p-m,_-x).normalize();else if(s[4].setComponents(l-c,f-d,p-m,_-x).normalize(),t===ni)s[5].setComponents(l+c,f+d,p+m,_+x).normalize();else if(t===$r)s[5].setComponents(c,d,m,x).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),bs.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),bs.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(bs)}intersectsSprite(e){bs.center.set(0,0,0);let t=H0.distanceTo(e.center);return bs.radius=.7071067811865476+t,bs.applyMatrix4(e.matrixWorld),this.intersectsSphere(bs)}intersectsSphere(e){let t=this.planes,n=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let s=t[n];if(To.x=s.normal.x>0?e.max.x:e.min.x,To.y=s.normal.y>0?e.max.y:e.min.y,To.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(To)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};var ws=class extends pn{constructor(e,t,n,s,r,a,o,c,l){super(e,t,n,s,r,a,o,c,l),this.isCanvasTexture=!0,this.needsUpdate=!0}},ia=class extends pn{constructor(e,t,n=ls,s,r,a,o=an,c=an,l,h=cr,u=1){if(h!==cr&&h!==vr)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let d={width:e,height:t,depth:u};super(d,s,r,a,o,c,h,n,l),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new hr(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return this.compareFunction!==null&&(t.compareFunction=this.compareFunction),t}},sa=class extends pn{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},ra=class i extends Qt{constructor(e=1,t=1,n=4,s=8,r=1){super(),this.type="CapsuleGeometry",this.parameters={radius:e,height:t,capSegments:n,radialSegments:s,heightSegments:r},t=Math.max(0,t),n=Math.max(1,Math.floor(n)),s=Math.max(3,Math.floor(s)),r=Math.max(1,Math.floor(r));let a=[],o=[],c=[],l=[],h=t/2,u=Math.PI/2*e,d=t,f=2*u+d,y=n*2+r,g=s+1,m=new D,p=new D;for(let E=0;E<=y;E++){let S=0,x=0,_=0,w=0;if(E<=n){let M=E/n,b=M*Math.PI/2;x=-h-e*Math.cos(b),_=e*Math.sin(b),w=-e*Math.cos(b),S=M*u}else if(E<=n+r){let M=(E-n)/r;x=-h+M*t,_=e,w=0,S=u+M*d}else{let M=(E-n-r)/n,b=M*Math.PI/2;x=h+e*Math.sin(b),_=e*Math.cos(b),w=e*Math.sin(b),S=u+d+M*u}let A=Math.max(0,Math.min(1,S/f)),I=0;E===0?I=.5/s:E===y&&(I=-.5/s);for(let M=0;M<=s;M++){let b=M/s,P=b*Math.PI*2,k=Math.sin(P),O=Math.cos(P);p.x=-_*O,p.y=x,p.z=_*k,o.push(p.x,p.y,p.z),m.set(-_*O,w,_*k),m.normalize(),c.push(m.x,m.y,m.z),l.push(b+I,A)}if(E>0){let M=(E-1)*g;for(let b=0;b<s;b++){let P=M+b,k=M+b+1,O=E*g+b,H=E*g+b+1;a.push(P,k,O),a.push(k,H,O)}}}this.setIndex(a),this.setAttribute("position",new pt(o,3)),this.setAttribute("normal",new pt(c,3)),this.setAttribute("uv",new pt(l,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.height,e.capSegments,e.radialSegments,e.heightSegments)}};var xi=class i extends Qt{constructor(e=1,t=1,n=1,s=32,r=1,a=!1,o=0,c=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:s,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:c};let l=this;s=Math.floor(s),r=Math.floor(r);let h=[],u=[],d=[],f=[],y=0,g=[],m=n/2,p=0;E(),a===!1&&(e>0&&S(!0),t>0&&S(!1)),this.setIndex(h),this.setAttribute("position",new pt(u,3)),this.setAttribute("normal",new pt(d,3)),this.setAttribute("uv",new pt(f,2));function E(){let x=new D,_=new D,w=0,A=(t-e)/n;for(let I=0;I<=r;I++){let M=[],b=I/r,P=b*(t-e)+e;for(let k=0;k<=s;k++){let O=k/s,H=O*c+o,$=Math.sin(H),W=Math.cos(H);_.x=P*$,_.y=-b*n+m,_.z=P*W,u.push(_.x,_.y,_.z),x.set($,A,W).normalize(),d.push(x.x,x.y,x.z),f.push(O,1-b),M.push(y++)}g.push(M)}for(let I=0;I<s;I++)for(let M=0;M<r;M++){let b=g[M][I],P=g[M+1][I],k=g[M+1][I+1],O=g[M][I+1];(e>0||M!==0)&&(h.push(b,P,O),w+=3),(t>0||M!==r-1)&&(h.push(P,k,O),w+=3)}l.addGroup(p,w,0),p+=w}function S(x){let _=y,w=new qe,A=new D,I=0,M=x===!0?e:t,b=x===!0?1:-1;for(let k=1;k<=s;k++)u.push(0,m*b,0),d.push(0,b,0),f.push(.5,.5),y++;let P=y;for(let k=0;k<=s;k++){let H=k/s*c+o,$=Math.cos(H),W=Math.sin(H);A.x=M*W,A.y=m*b,A.z=M*$,u.push(A.x,A.y,A.z),d.push(0,b,0),w.x=$*.5+.5,w.y=W*.5*b+.5,f.push(w.x,w.y),y++}for(let k=0;k<s;k++){let O=_+k,H=P+k;x===!0?h.push(H,H+1,O):h.push(H+1,H,O),I+=3}l.addGroup(p,I,x===!0?1:2),p+=I}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}},aa=class i extends xi{constructor(e=1,t=1,n=32,s=1,r=!1,a=0,o=Math.PI*2){super(0,e,t,n,s,r,a,o),this.type="ConeGeometry",this.parameters={radius:e,height:t,radialSegments:n,heightSegments:s,openEnded:r,thetaStart:a,thetaLength:o}}static fromJSON(e){return new i(e.radius,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}};var ln=class i extends Qt{constructor(e=1,t=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:s};let r=e/2,a=t/2,o=Math.floor(n),c=Math.floor(s),l=o+1,h=c+1,u=e/o,d=t/c,f=[],y=[],g=[],m=[];for(let p=0;p<h;p++){let E=p*d-a;for(let S=0;S<l;S++){let x=S*u-r;y.push(x,-E,0),g.push(0,0,1),m.push(S/o),m.push(1-p/c)}}for(let p=0;p<c;p++)for(let E=0;E<o;E++){let S=E+l*p,x=E+l*(p+1),_=E+1+l*(p+1),w=E+1+l*p;f.push(S,x,w),f.push(x,_,w)}this.setIndex(f),this.setAttribute("position",new pt(y,3)),this.setAttribute("normal",new pt(g,3)),this.setAttribute("uv",new pt(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.widthSegments,e.heightSegments)}},oa=class i extends Qt{constructor(e=.5,t=1,n=32,s=1,r=0,a=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:e,outerRadius:t,thetaSegments:n,phiSegments:s,thetaStart:r,thetaLength:a},n=Math.max(3,n),s=Math.max(1,s);let o=[],c=[],l=[],h=[],u=e,d=(t-e)/s,f=new D,y=new qe;for(let g=0;g<=s;g++){for(let m=0;m<=n;m++){let p=r+m/n*a;f.x=u*Math.cos(p),f.y=u*Math.sin(p),c.push(f.x,f.y,f.z),l.push(0,0,1),y.x=(f.x/t+1)/2,y.y=(f.y/t+1)/2,h.push(y.x,y.y)}u+=d}for(let g=0;g<s;g++){let m=g*(n+1);for(let p=0;p<n;p++){let E=p+m,S=E,x=E+n+1,_=E+n+2,w=E+1;o.push(S,x,w),o.push(x,_,w)}}this.setIndex(o),this.setAttribute("position",new pt(c,3)),this.setAttribute("normal",new pt(l,3)),this.setAttribute("uv",new pt(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.innerRadius,e.outerRadius,e.thetaSegments,e.phiSegments,e.thetaStart,e.thetaLength)}};var Bn=class i extends Qt{constructor(e=1,t=32,n=16,s=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:s,phiLength:r,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let c=Math.min(a+o,Math.PI),l=0,h=[],u=new D,d=new D,f=[],y=[],g=[],m=[];for(let p=0;p<=n;p++){let E=[],S=p/n,x=0;p===0&&a===0?x=.5/t:p===n&&c===Math.PI&&(x=-.5/t);for(let _=0;_<=t;_++){let w=_/t;u.x=-e*Math.cos(s+w*r)*Math.sin(a+S*o),u.y=e*Math.cos(a+S*o),u.z=e*Math.sin(s+w*r)*Math.sin(a+S*o),y.push(u.x,u.y,u.z),d.copy(u).normalize(),g.push(d.x,d.y,d.z),m.push(w+x,1-S),E.push(l++)}h.push(E)}for(let p=0;p<n;p++)for(let E=0;E<t;E++){let S=h[p][E+1],x=h[p][E],_=h[p+1][E],w=h[p+1][E+1];(p!==0||a>0)&&f.push(S,x,w),(p!==n-1||c<Math.PI)&&f.push(x,_,w)}this.setIndex(f),this.setAttribute("position",new pt(y,3)),this.setAttribute("normal",new pt(g,3)),this.setAttribute("uv",new pt(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}};var Cs=class i extends Qt{constructor(e=1,t=.4,n=12,s=48,r=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:e,tube:t,radialSegments:n,tubularSegments:s,arc:r},n=Math.floor(n),s=Math.floor(s);let a=[],o=[],c=[],l=[],h=new D,u=new D,d=new D;for(let f=0;f<=n;f++)for(let y=0;y<=s;y++){let g=y/s*r,m=f/n*Math.PI*2;u.x=(e+t*Math.cos(m))*Math.cos(g),u.y=(e+t*Math.cos(m))*Math.sin(g),u.z=t*Math.sin(m),o.push(u.x,u.y,u.z),h.x=e*Math.cos(g),h.y=e*Math.sin(g),d.subVectors(u,h).normalize(),c.push(d.x,d.y,d.z),l.push(y/s),l.push(f/n)}for(let f=1;f<=n;f++)for(let y=1;y<=s;y++){let g=(s+1)*f+y-1,m=(s+1)*(f-1)+y-1,p=(s+1)*(f-1)+y,E=(s+1)*f+y;a.push(g,m,E),a.push(m,p,E)}this.setIndex(a),this.setAttribute("position",new pt(o,3)),this.setAttribute("normal",new pt(c,3)),this.setAttribute("uv",new pt(l,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.tube,e.radialSegments,e.tubularSegments,e.arc)}};var rs=class extends yi{constructor(e){super(),this.isMeshPhongMaterial=!0,this.type="MeshPhongMaterial",this.color=new ve(16777215),this.specular=new ve(1118481),this.shininess=30,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new ve(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=va,this.normalScale=new qe(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new on,this.combine=da,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.specular.copy(e.specular),this.shininess=e.shininess,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},ca=class extends yi{constructor(e){super(),this.isMeshToonMaterial=!0,this.defines={TOON:""},this.type="MeshToonMaterial",this.color=new ve(16777215),this.map=null,this.gradientMap=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new ve(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=va,this.normalScale=new qe(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.alphaMap=null,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.gradientMap=e.gradientMap,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.alphaMap=e.alphaMap,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}};var Lt=class extends yi{constructor(e){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new ve(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new ve(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=va,this.normalScale=new qe(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new on,this.combine=da,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},Fo=class extends yi{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=ip,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},Oo=class extends yi{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function Eo(i,e){return!i||i.constructor===e?i:typeof e.BYTES_PER_ELEMENT=="number"?new e(i):Array.prototype.slice.call(i)}function V0(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}var As=class{constructor(e,t,n,s){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new t.constructor(n),this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,s=t[n],r=t[n-1];e:{t:{let a;n:{i:if(!(e<s)){for(let o=n+2;;){if(s===void 0){if(e<r)break i;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===o)break;if(r=s,s=t[++n],e<s)break t}a=t.length;break n}if(!(e>=r)){let o=t[1];e<o&&(n=2,r=o);for(let c=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===c)break;if(s=r,r=t[--n-1],e>=r)break t}a=n,n=0;break n}break e}for(;n<a;){let o=n+a>>>1;e<t[o]?a=o:n=o+1}if(s=t[n],r=t[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,e,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=e*s;for(let a=0;a!==s;++a)t[a]=n[r+a];return t}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},Bo=class extends As{constructor(e,t,n,s){super(e,t,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Th,endingEnd:Th}}intervalChanged_(e,t,n){let s=this.parameterPositions,r=e-2,a=e+1,o=s[r],c=s[a];if(o===void 0)switch(this.getSettings_().endingStart){case Eh:r=e,o=2*t-n;break;case wh:r=s.length-2,o=t+s[r]-s[r+1];break;default:r=e,o=n}if(c===void 0)switch(this.getSettings_().endingEnd){case Eh:a=e,c=2*n-t;break;case wh:a=1,c=n+s[1]-s[0];break;default:a=e-1,c=t}let l=(n-t)*.5,h=this.valueSize;this._weightPrev=l/(t-o),this._weightNext=l/(c-n),this._offsetPrev=r*h,this._offsetNext=a*h}interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=e*o,l=c-o,h=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,f=this._weightNext,y=(n-t)/(s-t),g=y*y,m=g*y,p=-d*m+2*d*g-d*y,E=(1+d)*m+(-1.5-2*d)*g+(-.5+d)*y+1,S=(-1-f)*m+(1.5+f)*g+.5*y,x=f*m-f*g;for(let _=0;_!==o;++_)r[_]=p*a[h+_]+E*a[l+_]+S*a[c+_]+x*a[u+_];return r}},zo=class extends As{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=e*o,l=c-o,h=(n-t)/(s-t),u=1-h;for(let d=0;d!==o;++d)r[d]=a[l+d]*u+a[c+d]*h;return r}},Ho=class extends As{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e){return this.copySampleValue_(e-1)}},Ln=class{constructor(e,t,n,s){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=Eo(t,this.TimeBufferType),this.values=Eo(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:Eo(e.times,Array),values:Eo(e.values,Array)};let s=e.getInterpolation();s!==e.DefaultInterpolation&&(n.interpolation=s)}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new Ho(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new zo(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new Bo(this.times,this.values,this.getValueSize(),e)}setInterpolation(e){let t;switch(e){case qr:t=this.InterpolantFactoryMethodDiscrete;break;case Po:t=this.InterpolantFactoryMethodLinear;break;case wo:t=this.InterpolantFactoryMethodSmooth;break}if(t===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return console.warn("THREE.KeyframeTrack:",n),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return qr;case this.InterpolantFactoryMethodLinear:return Po;case this.InterpolantFactoryMethodSmooth:return wo}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]+=e}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]*=e}return this}trim(e,t){let n=this.times,s=n.length,r=0,a=s-1;for(;r!==s&&n[r]<e;)++r;for(;a!==-1&&n[a]>t;)--a;if(++a,r!==0||a!==s){r>=a&&(a=Math.max(a,1),r=a-1);let o=this.getValueSize();this.times=n.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),e=!1);let n=this.times,s=this.values,r=n.length;r===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),e=!1);let a=null;for(let o=0;o!==r;o++){let c=n[o];if(typeof c=="number"&&isNaN(c)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,o,c),e=!1;break}if(a!==null&&a>c){console.error("THREE.KeyframeTrack: Out of order keys.",this,o,c,a),e=!1;break}a=c}if(s!==void 0&&V0(s))for(let o=0,c=s.length;o!==c;++o){let l=s[o];if(isNaN(l)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,o,l),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===wo,r=e.length-1,a=1;for(let o=1;o<r;++o){let c=!1,l=e[o],h=e[o+1];if(l!==h&&(o!==1||l!==e[0]))if(s)c=!0;else{let u=o*n,d=u-n,f=u+n;for(let y=0;y!==n;++y){let g=t[u+y];if(g!==t[d+y]||g!==t[f+y]){c=!0;break}}}if(c){if(o!==a){e[a]=e[o];let u=o*n,d=a*n;for(let f=0;f!==n;++f)t[d+f]=t[u+f]}++a}}if(r>0){e[a]=e[r];for(let o=r*n,c=a*n,l=0;l!==n;++l)t[c+l]=t[o+l];++a}return a!==e.length?(this.times=e.slice(0,a),this.values=t.slice(0,a*n)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=this.constructor,s=new n(this.name,e,t);return s.createInterpolant=this.createInterpolant,s}};Ln.prototype.ValueTypeName="";Ln.prototype.TimeBufferType=Float32Array;Ln.prototype.ValueBufferType=Float32Array;Ln.prototype.DefaultInterpolation=Po;var as=class extends Ln{constructor(e,t,n){super(e,t,n)}};as.prototype.ValueTypeName="bool";as.prototype.ValueBufferType=Array;as.prototype.DefaultInterpolation=qr;as.prototype.InterpolantFactoryMethodLinear=void 0;as.prototype.InterpolantFactoryMethodSmooth=void 0;var Vo=class extends Ln{constructor(e,t,n,s){super(e,t,n,s)}};Vo.prototype.ValueTypeName="color";var Go=class extends Ln{constructor(e,t,n,s){super(e,t,n,s)}};Go.prototype.ValueTypeName="number";var Wo=class extends As{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=(n-t)/(s-t),l=e*o;for(let h=l+o;l!==h;l+=4)In.slerpFlat(r,0,a,l-o,a,l,c);return r}},la=class extends Ln{constructor(e,t,n,s){super(e,t,n,s)}InterpolantFactoryMethodLinear(e){return new Wo(this.times,this.values,this.getValueSize(),e)}};la.prototype.ValueTypeName="quaternion";la.prototype.InterpolantFactoryMethodSmooth=void 0;var os=class extends Ln{constructor(e,t,n){super(e,t,n)}};os.prototype.ValueTypeName="string";os.prototype.ValueBufferType=Array;os.prototype.DefaultInterpolation=qr;os.prototype.InterpolantFactoryMethodLinear=void 0;os.prototype.InterpolantFactoryMethodSmooth=void 0;var qo=class extends Ln{constructor(e,t,n,s){super(e,t,n,s)}};qo.prototype.ValueTypeName="vector";var Xo=class{constructor(e,t,n){let s=this,r=!1,a=0,o=0,c,l=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this.abortController=new AbortController,this.itemStart=function(h){o++,r===!1&&s.onStart!==void 0&&s.onStart(h,a,o),r=!0},this.itemEnd=function(h){a++,s.onProgress!==void 0&&s.onProgress(h,a,o),a===o&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(h){s.onError!==void 0&&s.onError(h)},this.resolveURL=function(h){return c?c(h):h},this.setURLModifier=function(h){return c=h,this},this.addHandler=function(h,u){return l.push(h,u),this},this.removeHandler=function(h){let u=l.indexOf(h);return u!==-1&&l.splice(u,2),this},this.getHandler=function(h){for(let u=0,d=l.length;u<d;u+=2){let f=l[u],y=l[u+1];if(f.global&&(f.lastIndex=0),f.test(h))return y}return null},this.abort=function(){return this.abortController.abort(),this.abortController=new AbortController,this}}},yp=new Xo,$o=class{constructor(e){this.manager=e!==void 0?e:yp,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(e,t){let n=this;return new Promise(function(s,r){n.load(e,s,t,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}abort(){return this}};$o.DEFAULT_MATERIAL_NAME="__DEFAULT";var ha=class extends cn{constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new ve(e),this.intensity=t}dispose(){}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,this.groundColor!==void 0&&(t.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(t.object.distance=this.distance),this.angle!==void 0&&(t.object.angle=this.angle),this.decay!==void 0&&(t.object.decay=this.decay),this.penumbra!==void 0&&(t.object.penumbra=this.penumbra),this.shadow!==void 0&&(t.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(t.object.target=this.target.uuid),t}},ai=class extends ha{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(cn.DEFAULT_UP),this.updateMatrix(),this.groundColor=new ve(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}},Sh=new at,Sf=new D,Tf=new D,Rh=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new qe(512,512),this.mapType=oi,this.map=null,this.mapPass=null,this.matrix=new at,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new mr,this._frameExtents=new qe(1,1),this._viewportCount=1,this._viewports=[new Et(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera,n=this.matrix;Sf.setFromMatrixPosition(e.matrixWorld),t.position.copy(Sf),Tf.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(Tf),t.updateMatrixWorld(),Sh.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Sh,t.coordinateSystem,t.reversedDepth),t.reversedDepth?n.set(.5,0,0,.5,0,.5,0,.5,0,0,1,0,0,0,0,1):n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(Sh)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return this.intensity!==1&&(e.intensity=this.intensity),this.bias!==0&&(e.bias=this.bias),this.normalBias!==0&&(e.normalBias=this.normalBias),this.radius!==1&&(e.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(e.mapSize=this.mapSize.toArray()),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}};var ua=class extends Qr{constructor(e=-1,t=1,n=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=n-e,a=n+e,o=s+t,c=s-t;if(this.view!==null&&this.view.enabled){let l=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=l*this.view.offsetX,a=r+l*this.view.width,o-=h*this.view.offsetY,c=o-h*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,c,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},Ph=class extends Rh{constructor(){super(new ua(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},zn=class extends ha{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(cn.DEFAULT_UP),this.updateMatrix(),this.target=new cn,this.shadow=new Ph}dispose(){this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}};var Yo=class extends Ct{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e}};var Zh="\\[\\]\\.:\\/",G0=new RegExp("["+Zh+"]","g"),jh="[^"+Zh+"]",W0="[^"+Zh.replace("\\.","")+"]",q0=/((?:WC+[\/:])*)/.source.replace("WC",jh),X0=/(WCOD+)?/.source.replace("WCOD",W0),$0=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",jh),Y0=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",jh),J0=new RegExp("^"+q0+X0+$0+Y0+"$"),Z0=["material","materials","bones","map"],Ih=class{constructor(e,t,n){let s=n||yt.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,s)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},yt=class i{constructor(e,t,n){this.path=t,this.parsedPath=n||i.parseTrackName(t),this.node=i.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,n){return e&&e.isAnimationObjectGroup?new i.Composite(e,t,n):new i(e,t,n)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(G0,"")}static parseTrackName(e){let t=J0.exec(e);if(t===null)throw new Error("PropertyBinding: Cannot parse trackName: "+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=n.nodeName.substring(s+1);Z0.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+e);return n}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(r){for(let a=0;a<r.length;a++){let o=r[a];if(o.name===t||o.uuid===t)return o;let c=n(o.children);if(c)return c}return null},s=n(e.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)e[t++]=n[s]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,n=t.objectName,s=t.propertyName,r=t.propertyIndex;if(e||(e=i.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let l=t.objectIndex;switch(n){case"materials":if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let h=0;h<e.length;h++)if(e[h].name===l){l=h;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[n]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[n]}if(l!==void 0){if(e[l]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[l]}}let a=e[s];if(a===void 0){let l=t.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+l+"."+s+" but it wasn't found.",e);return}let o=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?o=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!e.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[r]!==void 0&&(r=e.morphTargetDictionary[r])}c=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(c=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=s;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};yt.Composite=Ih;yt.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};yt.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};yt.prototype.GetterByBindingType=[yt.prototype._getValue_direct,yt.prototype._getValue_array,yt.prototype._getValue_arrayElement,yt.prototype._getValue_toArray];yt.prototype.SetterByBindingTypeAndVersioning=[[yt.prototype._setValue_direct,yt.prototype._setValue_direct_setNeedsUpdate,yt.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[yt.prototype._setValue_array,yt.prototype._setValue_array_setNeedsUpdate,yt.prototype._setValue_array_setMatrixWorldNeedsUpdate],[yt.prototype._setValue_arrayElement,yt.prototype._setValue_arrayElement_setNeedsUpdate,yt.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[yt.prototype._setValue_fromArray,yt.prototype._setValue_fromArray_setNeedsUpdate,yt.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var Ab=new Float32Array(1);var Ef=new at,Rs=class{constructor(e,t,n=0,s=1/0){this.ray=new Zr(e,t),this.near=n,this.far=s,this.camera=null,this.layers=new ur,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,(t.near+t.far)/(t.near-t.far)).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):console.error("THREE.Raycaster: Unsupported camera type: "+t.type)}setFromXRController(e){return Ef.identity().extractRotation(e.matrixWorld),this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(Ef),this}intersectObject(e,t=!0,n=[]){return Lh(e,this,n,t),n.sort(wf),n}intersectObjects(e,t=!0,n=[]){for(let s=0,r=e.length;s<r;s++)Lh(e[s],this,n,t);return n.sort(wf),n}};function wf(i,e){return i.distance-e.distance}function Lh(i,e,t,n){let s=!0;if(i.layers.test(e.layers)&&i.raycast(e,t)===!1&&(s=!1),s===!0&&n===!0){let r=i.children;for(let a=0,o=r.length;a<o;a++)Lh(r[a],e,t,!0)}}function Kh(i,e,t,n){let s=j0(n);switch(t){case Gh:return i*e;case lc:return i*e/s.components*s.byteLength;case hc:return i*e/s.components*s.byteLength;case qh:return i*e*2/s.components*s.byteLength;case uc:return i*e*2/s.components*s.byteLength;case Wh:return i*e*3/s.components*s.byteLength;case Vn:return i*e*4/s.components*s.byteLength;case dc:return i*e*4/s.components*s.byteLength;case ma:case ga:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case ya:case xa:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case pc:case gc:return Math.max(i,16)*Math.max(e,8)/4;case fc:case mc:return Math.max(i,8)*Math.max(e,8)/2;case yc:case xc:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case vc:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case _c:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case bc:return Math.floor((i+4)/5)*Math.floor((e+3)/4)*16;case Mc:return Math.floor((i+4)/5)*Math.floor((e+4)/5)*16;case Sc:return Math.floor((i+5)/6)*Math.floor((e+4)/5)*16;case Tc:return Math.floor((i+5)/6)*Math.floor((e+5)/6)*16;case Ec:return Math.floor((i+7)/8)*Math.floor((e+4)/5)*16;case wc:return Math.floor((i+7)/8)*Math.floor((e+5)/6)*16;case Cc:return Math.floor((i+7)/8)*Math.floor((e+7)/8)*16;case Ac:return Math.floor((i+9)/10)*Math.floor((e+4)/5)*16;case Rc:return Math.floor((i+9)/10)*Math.floor((e+5)/6)*16;case Pc:return Math.floor((i+9)/10)*Math.floor((e+7)/8)*16;case Ic:return Math.floor((i+9)/10)*Math.floor((e+9)/10)*16;case Lc:return Math.floor((i+11)/12)*Math.floor((e+9)/10)*16;case Dc:return Math.floor((i+11)/12)*Math.floor((e+11)/12)*16;case Uc:case Nc:case kc:return Math.ceil(i/4)*Math.ceil(e/4)*16;case Fc:case Oc:return Math.ceil(i/4)*Math.ceil(e/4)*8;case Bc:case zc:return Math.ceil(i/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function j0(i){switch(i){case oi:case Bh:return{byteLength:1,components:1};case gr:case zh:case yr:return{byteLength:2,components:1};case oc:case cc:return{byteLength:2,components:4};case ls:case ac:case ci:return{byteLength:4,components:1};case Hh:case Vh:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"180"}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="180");function Hp(){let i=null,e=!1,t=null,n=null;function s(r,a){t(r,a),n=i.requestAnimationFrame(s)}return{start:function(){e!==!0&&t!==null&&(n=i.requestAnimationFrame(s),e=!0)},stop:function(){i.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){i=r}}}function sg(i){let e=new WeakMap;function t(o,c){let l=o.array,h=o.usage,u=l.byteLength,d=i.createBuffer();i.bindBuffer(c,d),i.bufferData(c,l,h),o.onUploadCallback();let f;if(l instanceof Float32Array)f=i.FLOAT;else if(typeof Float16Array<"u"&&l instanceof Float16Array)f=i.HALF_FLOAT;else if(l instanceof Uint16Array)o.isFloat16BufferAttribute?f=i.HALF_FLOAT:f=i.UNSIGNED_SHORT;else if(l instanceof Int16Array)f=i.SHORT;else if(l instanceof Uint32Array)f=i.UNSIGNED_INT;else if(l instanceof Int32Array)f=i.INT;else if(l instanceof Int8Array)f=i.BYTE;else if(l instanceof Uint8Array)f=i.UNSIGNED_BYTE;else if(l instanceof Uint8ClampedArray)f=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+l);return{buffer:d,type:f,bytesPerElement:l.BYTES_PER_ELEMENT,version:o.version,size:u}}function n(o,c,l){let h=c.array,u=c.updateRanges;if(i.bindBuffer(l,o),u.length===0)i.bufferSubData(l,0,h);else{u.sort((f,y)=>f.start-y.start);let d=0;for(let f=1;f<u.length;f++){let y=u[d],g=u[f];g.start<=y.start+y.count+1?y.count=Math.max(y.count,g.start+g.count-y.start):(++d,u[d]=g)}u.length=d+1;for(let f=0,y=u.length;f<y;f++){let g=u[f];i.bufferSubData(l,g.start*h.BYTES_PER_ELEMENT,h,g.start,g.count)}c.clearUpdateRanges()}c.onUploadCallback()}function s(o){return o.isInterleavedBufferAttribute&&(o=o.data),e.get(o)}function r(o){o.isInterleavedBufferAttribute&&(o=o.data);let c=e.get(o);c&&(i.deleteBuffer(c.buffer),e.delete(o))}function a(o,c){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){let h=e.get(o);(!h||h.version<o.version)&&e.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}let l=e.get(o);if(l===void 0)e.set(o,t(o,c));else if(l.version<o.version){if(l.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(l.buffer,o,c),l.version=o.version}}return{get:s,remove:r,update:a}}var rg=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,ag=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,og=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,cg=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,lg=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,hg=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,ug=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,dg=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,fg=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,pg=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,mg=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,gg=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,yg=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,xg=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,vg=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,_g=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,bg=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Mg=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Sg=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Tg=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,Eg=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,wg=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,Cg=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,Ag=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,Rg=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,Pg=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,Ig=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Lg=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Dg=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Ug=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Ng="gl_FragColor = linearToOutputTexel( gl_FragColor );",kg=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Fg=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,Og=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,Bg=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,zg=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Hg=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,Vg=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Gg=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Wg=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,qg=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Xg=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,$g=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Yg=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Jg=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Zg=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,jg=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,Kg=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Qg=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,ey=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,ty=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,ny=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,iy=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,sy=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,ry=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,ay=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,oy=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,cy=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,ly=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,hy=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,uy=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,dy=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,fy=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,py=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,my=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,gy=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,yy=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,xy=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,vy=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,_y=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,by=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,My=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,Sy=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,Ty=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Ey=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,wy=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,Cy=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,Ay=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Ry=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Py=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Iy=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Ly=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Dy=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,Uy=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Ny=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,ky=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Fy=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Oy=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,By=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,zy=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		float depth = unpackRGBAToDepth( texture2D( depths, uv ) );
		#ifdef USE_REVERSED_DEPTH_BUFFER
			return step( depth, compare );
		#else
			return step( compare, depth );
		#endif
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow( sampler2D shadow, vec2 uv, float compare ) {
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		#ifdef USE_REVERSED_DEPTH_BUFFER
			float hard_shadow = step( distribution.x, compare );
		#else
			float hard_shadow = step( compare, distribution.x );
		#endif
		if ( hard_shadow != 1.0 ) {
			float distance = compare - distribution.x;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,Hy=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,Vy=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,Gy=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,Wy=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,qy=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,Xy=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,$y=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,Yy=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Jy=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Zy=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,jy=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,Ky=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,Qy=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,ex=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,tx=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,nx=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,ix=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,sx=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,rx=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,ax=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,ox=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,cx=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,lx=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,hx=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,ux=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,dx=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,fx=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,px=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,mx=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,gx=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,yx=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,xx=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,vx=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,_x=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,bx=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Mx=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,Sx=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Tx=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,Ex=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,wx=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Cx=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Ax=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,Rx=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Px=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Ix=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Lx=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,Dx=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Ux=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Nx=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,kx=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Fx=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Xe={alphahash_fragment:rg,alphahash_pars_fragment:ag,alphamap_fragment:og,alphamap_pars_fragment:cg,alphatest_fragment:lg,alphatest_pars_fragment:hg,aomap_fragment:ug,aomap_pars_fragment:dg,batching_pars_vertex:fg,batching_vertex:pg,begin_vertex:mg,beginnormal_vertex:gg,bsdfs:yg,iridescence_fragment:xg,bumpmap_pars_fragment:vg,clipping_planes_fragment:_g,clipping_planes_pars_fragment:bg,clipping_planes_pars_vertex:Mg,clipping_planes_vertex:Sg,color_fragment:Tg,color_pars_fragment:Eg,color_pars_vertex:wg,color_vertex:Cg,common:Ag,cube_uv_reflection_fragment:Rg,defaultnormal_vertex:Pg,displacementmap_pars_vertex:Ig,displacementmap_vertex:Lg,emissivemap_fragment:Dg,emissivemap_pars_fragment:Ug,colorspace_fragment:Ng,colorspace_pars_fragment:kg,envmap_fragment:Fg,envmap_common_pars_fragment:Og,envmap_pars_fragment:Bg,envmap_pars_vertex:zg,envmap_physical_pars_fragment:jg,envmap_vertex:Hg,fog_vertex:Vg,fog_pars_vertex:Gg,fog_fragment:Wg,fog_pars_fragment:qg,gradientmap_pars_fragment:Xg,lightmap_pars_fragment:$g,lights_lambert_fragment:Yg,lights_lambert_pars_fragment:Jg,lights_pars_begin:Zg,lights_toon_fragment:Kg,lights_toon_pars_fragment:Qg,lights_phong_fragment:ey,lights_phong_pars_fragment:ty,lights_physical_fragment:ny,lights_physical_pars_fragment:iy,lights_fragment_begin:sy,lights_fragment_maps:ry,lights_fragment_end:ay,logdepthbuf_fragment:oy,logdepthbuf_pars_fragment:cy,logdepthbuf_pars_vertex:ly,logdepthbuf_vertex:hy,map_fragment:uy,map_pars_fragment:dy,map_particle_fragment:fy,map_particle_pars_fragment:py,metalnessmap_fragment:my,metalnessmap_pars_fragment:gy,morphinstance_vertex:yy,morphcolor_vertex:xy,morphnormal_vertex:vy,morphtarget_pars_vertex:_y,morphtarget_vertex:by,normal_fragment_begin:My,normal_fragment_maps:Sy,normal_pars_fragment:Ty,normal_pars_vertex:Ey,normal_vertex:wy,normalmap_pars_fragment:Cy,clearcoat_normal_fragment_begin:Ay,clearcoat_normal_fragment_maps:Ry,clearcoat_pars_fragment:Py,iridescence_pars_fragment:Iy,opaque_fragment:Ly,packing:Dy,premultiplied_alpha_fragment:Uy,project_vertex:Ny,dithering_fragment:ky,dithering_pars_fragment:Fy,roughnessmap_fragment:Oy,roughnessmap_pars_fragment:By,shadowmap_pars_fragment:zy,shadowmap_pars_vertex:Hy,shadowmap_vertex:Vy,shadowmask_pars_fragment:Gy,skinbase_vertex:Wy,skinning_pars_vertex:qy,skinning_vertex:Xy,skinnormal_vertex:$y,specularmap_fragment:Yy,specularmap_pars_fragment:Jy,tonemapping_fragment:Zy,tonemapping_pars_fragment:jy,transmission_fragment:Ky,transmission_pars_fragment:Qy,uv_pars_fragment:ex,uv_pars_vertex:tx,uv_vertex:nx,worldpos_vertex:ix,background_vert:sx,background_frag:rx,backgroundCube_vert:ax,backgroundCube_frag:ox,cube_vert:cx,cube_frag:lx,depth_vert:hx,depth_frag:ux,distanceRGBA_vert:dx,distanceRGBA_frag:fx,equirect_vert:px,equirect_frag:mx,linedashed_vert:gx,linedashed_frag:yx,meshbasic_vert:xx,meshbasic_frag:vx,meshlambert_vert:_x,meshlambert_frag:bx,meshmatcap_vert:Mx,meshmatcap_frag:Sx,meshnormal_vert:Tx,meshnormal_frag:Ex,meshphong_vert:wx,meshphong_frag:Cx,meshphysical_vert:Ax,meshphysical_frag:Rx,meshtoon_vert:Px,meshtoon_frag:Ix,points_vert:Lx,points_frag:Dx,shadow_vert:Ux,shadow_frag:Nx,sprite_vert:kx,sprite_frag:Fx},ae={common:{diffuse:{value:new ve(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new He},alphaMap:{value:null},alphaMapTransform:{value:new He},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new He}},envmap:{envMap:{value:null},envMapRotation:{value:new He},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new He}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new He}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new He},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new He},normalScale:{value:new qe(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new He},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new He}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new He}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new He}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new ve(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new ve(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new He},alphaTest:{value:0},uvTransform:{value:new He}},sprite:{diffuse:{value:new ve(16777215)},opacity:{value:1},center:{value:new qe(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new He},alphaMap:{value:null},alphaMapTransform:{value:new He},alphaTest:{value:0}}},_i={basic:{uniforms:hn([ae.common,ae.specularmap,ae.envmap,ae.aomap,ae.lightmap,ae.fog]),vertexShader:Xe.meshbasic_vert,fragmentShader:Xe.meshbasic_frag},lambert:{uniforms:hn([ae.common,ae.specularmap,ae.envmap,ae.aomap,ae.lightmap,ae.emissivemap,ae.bumpmap,ae.normalmap,ae.displacementmap,ae.fog,ae.lights,{emissive:{value:new ve(0)}}]),vertexShader:Xe.meshlambert_vert,fragmentShader:Xe.meshlambert_frag},phong:{uniforms:hn([ae.common,ae.specularmap,ae.envmap,ae.aomap,ae.lightmap,ae.emissivemap,ae.bumpmap,ae.normalmap,ae.displacementmap,ae.fog,ae.lights,{emissive:{value:new ve(0)},specular:{value:new ve(1118481)},shininess:{value:30}}]),vertexShader:Xe.meshphong_vert,fragmentShader:Xe.meshphong_frag},standard:{uniforms:hn([ae.common,ae.envmap,ae.aomap,ae.lightmap,ae.emissivemap,ae.bumpmap,ae.normalmap,ae.displacementmap,ae.roughnessmap,ae.metalnessmap,ae.fog,ae.lights,{emissive:{value:new ve(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Xe.meshphysical_vert,fragmentShader:Xe.meshphysical_frag},toon:{uniforms:hn([ae.common,ae.aomap,ae.lightmap,ae.emissivemap,ae.bumpmap,ae.normalmap,ae.displacementmap,ae.gradientmap,ae.fog,ae.lights,{emissive:{value:new ve(0)}}]),vertexShader:Xe.meshtoon_vert,fragmentShader:Xe.meshtoon_frag},matcap:{uniforms:hn([ae.common,ae.bumpmap,ae.normalmap,ae.displacementmap,ae.fog,{matcap:{value:null}}]),vertexShader:Xe.meshmatcap_vert,fragmentShader:Xe.meshmatcap_frag},points:{uniforms:hn([ae.points,ae.fog]),vertexShader:Xe.points_vert,fragmentShader:Xe.points_frag},dashed:{uniforms:hn([ae.common,ae.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Xe.linedashed_vert,fragmentShader:Xe.linedashed_frag},depth:{uniforms:hn([ae.common,ae.displacementmap]),vertexShader:Xe.depth_vert,fragmentShader:Xe.depth_frag},normal:{uniforms:hn([ae.common,ae.bumpmap,ae.normalmap,ae.displacementmap,{opacity:{value:1}}]),vertexShader:Xe.meshnormal_vert,fragmentShader:Xe.meshnormal_frag},sprite:{uniforms:hn([ae.sprite,ae.fog]),vertexShader:Xe.sprite_vert,fragmentShader:Xe.sprite_frag},background:{uniforms:{uvTransform:{value:new He},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Xe.background_vert,fragmentShader:Xe.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new He}},vertexShader:Xe.backgroundCube_vert,fragmentShader:Xe.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Xe.cube_vert,fragmentShader:Xe.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Xe.equirect_vert,fragmentShader:Xe.equirect_frag},distanceRGBA:{uniforms:hn([ae.common,ae.displacementmap,{referencePosition:{value:new D},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Xe.distanceRGBA_vert,fragmentShader:Xe.distanceRGBA_frag},shadow:{uniforms:hn([ae.lights,ae.fog,{color:{value:new ve(0)},opacity:{value:1}}]),vertexShader:Xe.shadow_vert,fragmentShader:Xe.shadow_frag}};_i.physical={uniforms:hn([_i.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new He},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new He},clearcoatNormalScale:{value:new qe(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new He},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new He},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new He},sheen:{value:0},sheenColor:{value:new ve(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new He},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new He},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new He},transmissionSamplerSize:{value:new qe},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new He},attenuationDistance:{value:0},attenuationColor:{value:new ve(0)},specularColor:{value:new ve(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new He},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new He},anisotropyVector:{value:new qe},anisotropyMap:{value:null},anisotropyMapTransform:{value:new He}}]),vertexShader:Xe.meshphysical_vert,fragmentShader:Xe.meshphysical_frag};var Hc={r:0,b:0,g:0},Ds=new on,Ox=new at;function Bx(i,e,t,n,s,r,a){let o=new ve(0),c=r===!0?0:1,l,h,u=null,d=0,f=null;function y(S){let x=S.isScene===!0?S.background:null;return x&&x.isTexture&&(x=(S.backgroundBlurriness>0?t:e).get(x)),x}function g(S){let x=!1,_=y(S);_===null?p(o,c):_&&_.isColor&&(p(_,1),x=!0);let w=i.xr.getEnvironmentBlendMode();w==="additive"?n.buffers.color.setClear(0,0,0,1,a):w==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,a),(i.autoClear||x)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function m(S,x){let _=y(x);_&&(_.isCubeTexture||_.mapping===fa)?(h===void 0&&(h=new Oe(new Tn(1,1,1),new si({name:"BackgroundCubeMaterial",uniforms:Ls(_i.backgroundCube.uniforms),vertexShader:_i.backgroundCube.vertexShader,fragmentShader:_i.backgroundCube.fragmentShader,side:en,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(w,A,I){this.matrixWorld.copyPosition(I.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(h)),Ds.copy(x.backgroundRotation),Ds.x*=-1,Ds.y*=-1,Ds.z*=-1,_.isCubeTexture&&_.isRenderTargetTexture===!1&&(Ds.y*=-1,Ds.z*=-1),h.material.uniforms.envMap.value=_,h.material.uniforms.flipEnvMap.value=_.isCubeTexture&&_.isRenderTargetTexture===!1?-1:1,h.material.uniforms.backgroundBlurriness.value=x.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=x.backgroundIntensity,h.material.uniforms.backgroundRotation.value.setFromMatrix4(Ox.makeRotationFromEuler(Ds)),h.material.toneMapped=Qe.getTransfer(_.colorSpace)!==rt,(u!==_||d!==_.version||f!==i.toneMapping)&&(h.material.needsUpdate=!0,u=_,d=_.version,f=i.toneMapping),h.layers.enableAll(),S.unshift(h,h.geometry,h.material,0,0,null)):_&&_.isTexture&&(l===void 0&&(l=new Oe(new ln(2,2),new si({name:"BackgroundMaterial",uniforms:Ls(_i.background.uniforms),vertexShader:_i.background.vertexShader,fragmentShader:_i.background.fragmentShader,side:Ni,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(l)),l.material.uniforms.t2D.value=_,l.material.uniforms.backgroundIntensity.value=x.backgroundIntensity,l.material.toneMapped=Qe.getTransfer(_.colorSpace)!==rt,_.matrixAutoUpdate===!0&&_.updateMatrix(),l.material.uniforms.uvTransform.value.copy(_.matrix),(u!==_||d!==_.version||f!==i.toneMapping)&&(l.material.needsUpdate=!0,u=_,d=_.version,f=i.toneMapping),l.layers.enableAll(),S.unshift(l,l.geometry,l.material,0,0,null))}function p(S,x){S.getRGB(Hc,Jh(i)),n.buffers.color.setClear(Hc.r,Hc.g,Hc.b,x,a)}function E(){h!==void 0&&(h.geometry.dispose(),h.material.dispose(),h=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0)}return{getClearColor:function(){return o},setClearColor:function(S,x=1){o.set(S),c=x,p(o,c)},getClearAlpha:function(){return c},setClearAlpha:function(S){c=S,p(o,c)},render:g,addToRenderList:m,dispose:E}}function zx(i,e){let t=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=d(null),r=s,a=!1;function o(b,P,k,O,H){let $=!1,W=u(O,k,P);r!==W&&(r=W,l(r.object)),$=f(b,O,k,H),$&&y(b,O,k,H),H!==null&&e.update(H,i.ELEMENT_ARRAY_BUFFER),($||a)&&(a=!1,x(b,P,k,O),H!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,e.get(H).buffer))}function c(){return i.createVertexArray()}function l(b){return i.bindVertexArray(b)}function h(b){return i.deleteVertexArray(b)}function u(b,P,k){let O=k.wireframe===!0,H=n[b.id];H===void 0&&(H={},n[b.id]=H);let $=H[P.id];$===void 0&&($={},H[P.id]=$);let W=$[O];return W===void 0&&(W=d(c()),$[O]=W),W}function d(b){let P=[],k=[],O=[];for(let H=0;H<t;H++)P[H]=0,k[H]=0,O[H]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:P,enabledAttributes:k,attributeDivisors:O,object:b,attributes:{},index:null}}function f(b,P,k,O){let H=r.attributes,$=P.attributes,W=0,ee=k.getAttributes();for(let V in ee)if(ee[V].location>=0){let he=H[V],be=$[V];if(be===void 0&&(V==="instanceMatrix"&&b.instanceMatrix&&(be=b.instanceMatrix),V==="instanceColor"&&b.instanceColor&&(be=b.instanceColor)),he===void 0||he.attribute!==be||be&&he.data!==be.data)return!0;W++}return r.attributesNum!==W||r.index!==O}function y(b,P,k,O){let H={},$=P.attributes,W=0,ee=k.getAttributes();for(let V in ee)if(ee[V].location>=0){let he=$[V];he===void 0&&(V==="instanceMatrix"&&b.instanceMatrix&&(he=b.instanceMatrix),V==="instanceColor"&&b.instanceColor&&(he=b.instanceColor));let be={};be.attribute=he,he&&he.data&&(be.data=he.data),H[V]=be,W++}r.attributes=H,r.attributesNum=W,r.index=O}function g(){let b=r.newAttributes;for(let P=0,k=b.length;P<k;P++)b[P]=0}function m(b){p(b,0)}function p(b,P){let k=r.newAttributes,O=r.enabledAttributes,H=r.attributeDivisors;k[b]=1,O[b]===0&&(i.enableVertexAttribArray(b),O[b]=1),H[b]!==P&&(i.vertexAttribDivisor(b,P),H[b]=P)}function E(){let b=r.newAttributes,P=r.enabledAttributes;for(let k=0,O=P.length;k<O;k++)P[k]!==b[k]&&(i.disableVertexAttribArray(k),P[k]=0)}function S(b,P,k,O,H,$,W){W===!0?i.vertexAttribIPointer(b,P,k,H,$):i.vertexAttribPointer(b,P,k,O,H,$)}function x(b,P,k,O){g();let H=O.attributes,$=k.getAttributes(),W=P.defaultAttributeValues;for(let ee in $){let V=$[ee];if(V.location>=0){let re=H[ee];if(re===void 0&&(ee==="instanceMatrix"&&b.instanceMatrix&&(re=b.instanceMatrix),ee==="instanceColor"&&b.instanceColor&&(re=b.instanceColor)),re!==void 0){let he=re.normalized,be=re.itemSize,Ve=e.get(re);if(Ve===void 0)continue;let ot=Ve.buffer,ct=Ve.type,et=Ve.bytesPerElement,X=ct===i.INT||ct===i.UNSIGNED_INT||re.gpuType===ac;if(re.isInterleavedBufferAttribute){let J=re.data,ue=J.stride,Pe=re.offset;if(J.isInstancedInterleavedBuffer){for(let Me=0;Me<V.locationSize;Me++)p(V.location+Me,J.meshPerAttribute);b.isInstancedMesh!==!0&&O._maxInstanceCount===void 0&&(O._maxInstanceCount=J.meshPerAttribute*J.count)}else for(let Me=0;Me<V.locationSize;Me++)m(V.location+Me);i.bindBuffer(i.ARRAY_BUFFER,ot);for(let Me=0;Me<V.locationSize;Me++)S(V.location+Me,be/V.locationSize,ct,he,ue*et,(Pe+be/V.locationSize*Me)*et,X)}else{if(re.isInstancedBufferAttribute){for(let J=0;J<V.locationSize;J++)p(V.location+J,re.meshPerAttribute);b.isInstancedMesh!==!0&&O._maxInstanceCount===void 0&&(O._maxInstanceCount=re.meshPerAttribute*re.count)}else for(let J=0;J<V.locationSize;J++)m(V.location+J);i.bindBuffer(i.ARRAY_BUFFER,ot);for(let J=0;J<V.locationSize;J++)S(V.location+J,be/V.locationSize,ct,he,be*et,be/V.locationSize*J*et,X)}}else if(W!==void 0){let he=W[ee];if(he!==void 0)switch(he.length){case 2:i.vertexAttrib2fv(V.location,he);break;case 3:i.vertexAttrib3fv(V.location,he);break;case 4:i.vertexAttrib4fv(V.location,he);break;default:i.vertexAttrib1fv(V.location,he)}}}}E()}function _(){I();for(let b in n){let P=n[b];for(let k in P){let O=P[k];for(let H in O)h(O[H].object),delete O[H];delete P[k]}delete n[b]}}function w(b){if(n[b.id]===void 0)return;let P=n[b.id];for(let k in P){let O=P[k];for(let H in O)h(O[H].object),delete O[H];delete P[k]}delete n[b.id]}function A(b){for(let P in n){let k=n[P];if(k[b.id]===void 0)continue;let O=k[b.id];for(let H in O)h(O[H].object),delete O[H];delete k[b.id]}}function I(){M(),a=!0,r!==s&&(r=s,l(r.object))}function M(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:o,reset:I,resetDefaultState:M,dispose:_,releaseStatesOfGeometry:w,releaseStatesOfProgram:A,initAttributes:g,enableAttribute:m,disableUnusedAttributes:E}}function Hx(i,e,t){let n;function s(l){n=l}function r(l,h){i.drawArrays(n,l,h),t.update(h,n,1)}function a(l,h,u){u!==0&&(i.drawArraysInstanced(n,l,h,u),t.update(h,n,u))}function o(l,h,u){if(u===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,l,0,h,0,u);let f=0;for(let y=0;y<u;y++)f+=h[y];t.update(f,n,1)}function c(l,h,u,d){if(u===0)return;let f=e.get("WEBGL_multi_draw");if(f===null)for(let y=0;y<l.length;y++)a(l[y],h[y],d[y]);else{f.multiDrawArraysInstancedWEBGL(n,l,0,h,0,d,0,u);let y=0;for(let g=0;g<u;g++)y+=h[g]*d[g];t.update(y,n,1)}}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=o,this.renderMultiDrawInstances=c}function Vx(i,e,t,n){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){let A=e.get("EXT_texture_filter_anisotropic");s=i.getParameter(A.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(A){return!(A!==Vn&&n.convert(A)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(A){let I=A===yr&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(A!==oi&&n.convert(A)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE)&&A!==ci&&!I)}function c(A){if(A==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";A="mediump"}return A==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let l=t.precision!==void 0?t.precision:"highp",h=c(l);h!==l&&(console.warn("THREE.WebGLRenderer:",l,"not supported, using",h,"instead."),l=h);let u=t.logarithmicDepthBuffer===!0,d=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),f=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),y=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),g=i.getParameter(i.MAX_TEXTURE_SIZE),m=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),p=i.getParameter(i.MAX_VERTEX_ATTRIBS),E=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),S=i.getParameter(i.MAX_VARYING_VECTORS),x=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),_=y>0,w=i.getParameter(i.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:c,textureFormatReadable:a,textureTypeReadable:o,precision:l,logarithmicDepthBuffer:u,reversedDepthBuffer:d,maxTextures:f,maxVertexTextures:y,maxTextureSize:g,maxCubemapSize:m,maxAttributes:p,maxVertexUniforms:E,maxVaryings:S,maxFragmentUniforms:x,vertexTextures:_,maxSamples:w}}function Gx(i){let e=this,t=null,n=0,s=!1,r=!1,a=new On,o=new He,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(u,d){let f=u.length!==0||d||n!==0||s;return s=d,n=u.length,f},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,d){t=h(u,d,0)},this.setState=function(u,d,f){let y=u.clippingPlanes,g=u.clipIntersection,m=u.clipShadows,p=i.get(u);if(!s||y===null||y.length===0||r&&!m)r?h(null):l();else{let E=r?0:n,S=E*4,x=p.clippingState||null;c.value=x,x=h(y,d,S,f);for(let _=0;_!==S;++_)x[_]=t[_];p.clippingState=x,this.numIntersection=g?this.numPlanes:0,this.numPlanes+=E}};function l(){c.value!==t&&(c.value=t,c.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0}function h(u,d,f,y){let g=u!==null?u.length:0,m=null;if(g!==0){if(m=c.value,y!==!0||m===null){let p=f+g*4,E=d.matrixWorldInverse;o.getNormalMatrix(E),(m===null||m.length<p)&&(m=new Float32Array(p));for(let S=0,x=f;S!==g;++S,x+=4)a.copy(u[S]).applyMatrix4(E,o),a.normal.toArray(m,x),m[x+3]=a.constant}c.value=m,c.needsUpdate=!0}return e.numPlanes=g,e.numIntersection=0,m}}function Wx(i){let e=new WeakMap;function t(a,o){return o===ic?a.mapping=Ps:o===sc&&(a.mapping=Is),a}function n(a){if(a&&a.isTexture){let o=a.mapping;if(o===ic||o===sc)if(e.has(a)){let c=e.get(a).texture;return t(c,a.mapping)}else{let c=a.image;if(c&&c.height>0){let l=new ko(c.height);return l.fromEquirectangularTexture(i,a),e.set(a,l),a.addEventListener("dispose",s),t(l.texture,a.mapping)}else return null}}return a}function s(a){let o=a.target;o.removeEventListener("dispose",s);let c=e.get(o);c!==void 0&&(e.delete(o),c.dispose())}function r(){e=new WeakMap}return{get:n,dispose:r}}var br=4,xp=[.125,.215,.35,.446,.526,.582],ks=20,Qh=new ua,vp=new ve,eu=null,tu=0,nu=0,iu=!1,Ns=(1+Math.sqrt(5))/2,_r=1/Ns,_p=[new D(-Ns,_r,0),new D(Ns,_r,0),new D(-_r,0,Ns),new D(_r,0,Ns),new D(0,Ns,-_r),new D(0,Ns,_r),new D(-1,1,-1),new D(1,1,-1),new D(-1,1,1),new D(1,1,1)],qx=new D,Wc=class{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(e,t=0,n=.1,s=100,r={}){let{size:a=256,position:o=qx}=r;eu=this._renderer.getRenderTarget(),tu=this._renderer.getActiveCubeFace(),nu=this._renderer.getActiveMipmapLevel(),iu=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(a);let c=this._allocateTargets();return c.depthBuffer=!0,this._sceneToCubeUV(e,n,s,c,o),t>0&&this._blur(c,0,0,t),this._applyPMREM(c),this._cleanup(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Sp(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Mp(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodPlanes.length;e++)this._lodPlanes[e].dispose()}_cleanup(e){this._renderer.setRenderTarget(eu,tu,nu),this._renderer.xr.enabled=iu,e.scissorTest=!1,Vc(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===Ps||e.mapping===Is?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),eu=this._renderer.getRenderTarget(),tu=this._renderer.getActiveCubeFace(),nu=this._renderer.getActiveMipmapLevel(),iu=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let n=t||this._allocateTargets();return this._textureToCubeUV(e,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){let e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,n={magFilter:ii,minFilter:ii,generateMipmaps:!1,type:yr,format:Vn,colorSpace:Es,depthBuffer:!1},s=bp(e,t,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=bp(e,t,n);let{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=Xx(r)),this._blurMaterial=$x(r,e,t)}return s}_compileMaterial(e){let t=new Oe(this._lodPlanes[0],e);this._renderer.compile(t,Qh)}_sceneToCubeUV(e,t,n,s,r){let c=new Ct(90,1,t,n),l=[1,-1,1,1,1,1],h=[1,1,1,-1,-1,-1],u=this._renderer,d=u.autoClear,f=u.toneMapping;u.getClearColor(vp),u.toneMapping=Oi,u.autoClear=!1,u.state.buffers.depth.getReversed()&&(u.setRenderTarget(s),u.clearDepth(),u.setRenderTarget(null));let g=new Yt({name:"PMREM.Background",side:en,depthWrite:!1,depthTest:!1}),m=new Oe(new Tn,g),p=!1,E=e.background;E?E.isColor&&(g.color.copy(E),e.background=null,p=!0):(g.color.copy(vp),p=!0);for(let S=0;S<6;S++){let x=S%3;x===0?(c.up.set(0,l[S],0),c.position.set(r.x,r.y,r.z),c.lookAt(r.x+h[S],r.y,r.z)):x===1?(c.up.set(0,0,l[S]),c.position.set(r.x,r.y,r.z),c.lookAt(r.x,r.y+h[S],r.z)):(c.up.set(0,l[S],0),c.position.set(r.x,r.y,r.z),c.lookAt(r.x,r.y,r.z+h[S]));let _=this._cubeSize;Vc(s,x*_,S>2?_:0,_,_),u.setRenderTarget(s),p&&u.render(m,c),u.render(e,c)}m.geometry.dispose(),m.material.dispose(),u.toneMapping=f,u.autoClear=d,e.background=E}_textureToCubeUV(e,t){let n=this._renderer,s=e.mapping===Ps||e.mapping===Is;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=Sp()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Mp());let r=s?this._cubemapMaterial:this._equirectMaterial,a=new Oe(this._lodPlanes[0],r),o=r.uniforms;o.envMap.value=e;let c=this._cubeSize;Vc(t,0,0,3*c,2*c),n.setRenderTarget(t),n.render(a,Qh)}_applyPMREM(e){let t=this._renderer,n=t.autoClear;t.autoClear=!1;let s=this._lodPlanes.length;for(let r=1;r<s;r++){let a=Math.sqrt(this._sigmas[r]*this._sigmas[r]-this._sigmas[r-1]*this._sigmas[r-1]),o=_p[(s-r-1)%_p.length];this._blur(e,r-1,r,a,o)}t.autoClear=n}_blur(e,t,n,s,r){let a=this._pingPongRenderTarget;this._halfBlur(e,a,t,n,s,"latitudinal",r),this._halfBlur(a,e,n,n,s,"longitudinal",r)}_halfBlur(e,t,n,s,r,a,o){let c=this._renderer,l=this._blurMaterial;a!=="latitudinal"&&a!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");let h=3,u=new Oe(this._lodPlanes[s],l),d=l.uniforms,f=this._sizeLods[n]-1,y=isFinite(r)?Math.PI/(2*f):2*Math.PI/(2*ks-1),g=r/y,m=isFinite(r)?1+Math.floor(h*g):ks;m>ks&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${m} samples when the maximum is set to ${ks}`);let p=[],E=0;for(let A=0;A<ks;++A){let I=A/g,M=Math.exp(-I*I/2);p.push(M),A===0?E+=M:A<m&&(E+=2*M)}for(let A=0;A<p.length;A++)p[A]=p[A]/E;d.envMap.value=e.texture,d.samples.value=m,d.weights.value=p,d.latitudinal.value=a==="latitudinal",o&&(d.poleAxis.value=o);let{_lodMax:S}=this;d.dTheta.value=y,d.mipInt.value=S-n;let x=this._sizeLods[s],_=3*x*(s>S-br?s-S+br:0),w=4*(this._cubeSize-x);Vc(t,_,w,3*x,2*x),c.setRenderTarget(t),c.render(u,Qh)}};function Xx(i){let e=[],t=[],n=[],s=i,r=i-br+1+xp.length;for(let a=0;a<r;a++){let o=Math.pow(2,s);t.push(o);let c=1/o;a>i-br?c=xp[a-i+br-1]:a===0&&(c=0),n.push(c);let l=1/(o-2),h=-l,u=1+l,d=[h,h,u,h,u,u,h,h,u,u,h,u],f=6,y=6,g=3,m=2,p=1,E=new Float32Array(g*y*f),S=new Float32Array(m*y*f),x=new Float32Array(p*y*f);for(let w=0;w<f;w++){let A=w%3*2/3-1,I=w>2?0:-1,M=[A,I,0,A+2/3,I,0,A+2/3,I+1,0,A,I,0,A+2/3,I+1,0,A,I+1,0];E.set(M,g*y*w),S.set(d,m*y*w);let b=[w,w,w,w,w,w];x.set(b,p*y*w)}let _=new Qt;_.setAttribute("position",new It(E,g)),_.setAttribute("uv",new It(S,m)),_.setAttribute("faceIndex",new It(x,p)),e.push(_),s>br&&s--}return{lodPlanes:e,sizeLods:t,sigmas:n}}function bp(i,e,t){let n=new Sn(i,e,t);return n.texture.mapping=fa,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function Vc(i,e,t,n,s){i.viewport.set(e,t,n,s),i.scissor.set(e,t,n,s)}function $x(i,e,t){let n=new Float32Array(ks),s=new D(0,1,0);return new si({name:"SphericalGaussianBlur",defines:{n:ks,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:fu(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:Fi,depthTest:!1,depthWrite:!1})}function Mp(){return new si({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:fu(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:Fi,depthTest:!1,depthWrite:!1})}function Sp(){return new si({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:fu(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:Fi,depthTest:!1,depthWrite:!1})}function fu(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function Yx(i){let e=new WeakMap,t=null;function n(o){if(o&&o.isTexture){let c=o.mapping,l=c===ic||c===sc,h=c===Ps||c===Is;if(l||h){let u=e.get(o),d=u!==void 0?u.texture.pmremVersion:0;if(o.isRenderTargetTexture&&o.pmremVersion!==d)return t===null&&(t=new Wc(i)),u=l?t.fromEquirectangular(o,u):t.fromCubemap(o,u),u.texture.pmremVersion=o.pmremVersion,e.set(o,u),u.texture;if(u!==void 0)return u.texture;{let f=o.image;return l&&f&&f.height>0||h&&f&&s(f)?(t===null&&(t=new Wc(i)),u=l?t.fromEquirectangular(o):t.fromCubemap(o),u.texture.pmremVersion=o.pmremVersion,e.set(o,u),o.addEventListener("dispose",r),u.texture):null}}}return o}function s(o){let c=0,l=6;for(let h=0;h<l;h++)o[h]!==void 0&&c++;return c===l}function r(o){let c=o.target;c.removeEventListener("dispose",r);let l=e.get(c);l!==void 0&&(e.delete(c),l.dispose())}function a(){e=new WeakMap,t!==null&&(t.dispose(),t=null)}return{get:n,dispose:a}}function Jx(i){let e={};function t(n){if(e[n]!==void 0)return e[n];let s;switch(n){case"WEBGL_depth_texture":s=i.getExtension("WEBGL_depth_texture")||i.getExtension("MOZ_WEBGL_depth_texture")||i.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":s=i.getExtension("EXT_texture_filter_anisotropic")||i.getExtension("MOZ_EXT_texture_filter_anisotropic")||i.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":s=i.getExtension("WEBGL_compressed_texture_s3tc")||i.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":s=i.getExtension("WEBGL_compressed_texture_pvrtc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:s=i.getExtension(n)}return e[n]=s,s}return{has:function(n){return t(n)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(n){let s=t(n);return s===null&&lr("THREE.WebGLRenderer: "+n+" extension not supported."),s}}}function Zx(i,e,t,n){let s={},r=new WeakMap;function a(u){let d=u.target;d.index!==null&&e.remove(d.index);for(let y in d.attributes)e.remove(d.attributes[y]);d.removeEventListener("dispose",a),delete s[d.id];let f=r.get(d);f&&(e.remove(f),r.delete(d)),n.releaseStatesOfGeometry(d),d.isInstancedBufferGeometry===!0&&delete d._maxInstanceCount,t.memory.geometries--}function o(u,d){return s[d.id]===!0||(d.addEventListener("dispose",a),s[d.id]=!0,t.memory.geometries++),d}function c(u){let d=u.attributes;for(let f in d)e.update(d[f],i.ARRAY_BUFFER)}function l(u){let d=[],f=u.index,y=u.attributes.position,g=0;if(f!==null){let E=f.array;g=f.version;for(let S=0,x=E.length;S<x;S+=3){let _=E[S+0],w=E[S+1],A=E[S+2];d.push(_,w,w,A,A,_)}}else if(y!==void 0){let E=y.array;g=y.version;for(let S=0,x=E.length/3-1;S<x;S+=3){let _=S+0,w=S+1,A=S+2;d.push(_,w,w,A,A,_)}}else return;let m=new(Yh(d)?Kr:jr)(d,1);m.version=g;let p=r.get(u);p&&e.remove(p),r.set(u,m)}function h(u){let d=r.get(u);if(d){let f=u.index;f!==null&&d.version<f.version&&l(u)}else l(u);return r.get(u)}return{get:o,update:c,getWireframeAttribute:h}}function jx(i,e,t){let n;function s(d){n=d}let r,a;function o(d){r=d.type,a=d.bytesPerElement}function c(d,f){i.drawElements(n,f,r,d*a),t.update(f,n,1)}function l(d,f,y){y!==0&&(i.drawElementsInstanced(n,f,r,d*a,y),t.update(f,n,y))}function h(d,f,y){if(y===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,f,0,r,d,0,y);let m=0;for(let p=0;p<y;p++)m+=f[p];t.update(m,n,1)}function u(d,f,y,g){if(y===0)return;let m=e.get("WEBGL_multi_draw");if(m===null)for(let p=0;p<d.length;p++)l(d[p]/a,f[p],g[p]);else{m.multiDrawElementsInstancedWEBGL(n,f,0,r,d,0,g,0,y);let p=0;for(let E=0;E<y;E++)p+=f[E]*g[E];t.update(p,n,1)}}this.setMode=s,this.setIndex=o,this.render=c,this.renderInstances=l,this.renderMultiDraw=h,this.renderMultiDrawInstances=u}function Kx(i){let e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,a,o){switch(t.calls++,a){case i.TRIANGLES:t.triangles+=o*(r/3);break;case i.LINES:t.lines+=o*(r/2);break;case i.LINE_STRIP:t.lines+=o*(r-1);break;case i.LINE_LOOP:t.lines+=o*r;break;case i.POINTS:t.points+=o*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",a);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:n}}function Qx(i,e,t){let n=new WeakMap,s=new Et;function r(a,o,c){let l=a.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=h!==void 0?h.length:0,d=n.get(o);if(d===void 0||d.count!==u){let M=function(){A.dispose(),n.delete(o),o.removeEventListener("dispose",M)};d!==void 0&&d.texture.dispose();let f=o.morphAttributes.position!==void 0,y=o.morphAttributes.normal!==void 0,g=o.morphAttributes.color!==void 0,m=o.morphAttributes.position||[],p=o.morphAttributes.normal||[],E=o.morphAttributes.color||[],S=0;f===!0&&(S=1),y===!0&&(S=2),g===!0&&(S=3);let x=o.attributes.position.count*S,_=1;x>e.maxTextureSize&&(_=Math.ceil(x/e.maxTextureSize),x=e.maxTextureSize);let w=new Float32Array(x*_*4*u),A=new Jr(w,x,_,u);A.type=ci,A.needsUpdate=!0;let I=S*4;for(let b=0;b<u;b++){let P=m[b],k=p[b],O=E[b],H=x*_*4*b;for(let $=0;$<P.count;$++){let W=$*I;f===!0&&(s.fromBufferAttribute(P,$),w[H+W+0]=s.x,w[H+W+1]=s.y,w[H+W+2]=s.z,w[H+W+3]=0),y===!0&&(s.fromBufferAttribute(k,$),w[H+W+4]=s.x,w[H+W+5]=s.y,w[H+W+6]=s.z,w[H+W+7]=0),g===!0&&(s.fromBufferAttribute(O,$),w[H+W+8]=s.x,w[H+W+9]=s.y,w[H+W+10]=s.z,w[H+W+11]=O.itemSize===4?s.w:1)}}d={count:u,texture:A,size:new qe(x,_)},n.set(o,d),o.addEventListener("dispose",M)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)c.getUniforms().setValue(i,"morphTexture",a.morphTexture,t);else{let f=0;for(let g=0;g<l.length;g++)f+=l[g];let y=o.morphTargetsRelative?1:1-f;c.getUniforms().setValue(i,"morphTargetBaseInfluence",y),c.getUniforms().setValue(i,"morphTargetInfluences",l)}c.getUniforms().setValue(i,"morphTargetsTexture",d.texture,t),c.getUniforms().setValue(i,"morphTargetsTextureSize",d.size)}return{update:r}}function ev(i,e,t,n){let s=new WeakMap;function r(c){let l=n.render.frame,h=c.geometry,u=e.get(c,h);if(s.get(u)!==l&&(e.update(u),s.set(u,l)),c.isInstancedMesh&&(c.hasEventListener("dispose",o)===!1&&c.addEventListener("dispose",o),s.get(c)!==l&&(t.update(c.instanceMatrix,i.ARRAY_BUFFER),c.instanceColor!==null&&t.update(c.instanceColor,i.ARRAY_BUFFER),s.set(c,l))),c.isSkinnedMesh){let d=c.skeleton;s.get(d)!==l&&(d.update(),s.set(d,l))}return u}function a(){s=new WeakMap}function o(c){let l=c.target;l.removeEventListener("dispose",o),t.remove(l.instanceMatrix),l.instanceColor!==null&&t.remove(l.instanceColor)}return{update:r,dispose:a}}var Vp=new pn,Tp=new ia(1,1),Gp=new Jr,Wp=new Uo,qp=new ea,Ep=[],wp=[],Cp=new Float32Array(16),Ap=new Float32Array(9),Rp=new Float32Array(4);function Sr(i,e,t){let n=i[0];if(n<=0||n>0)return i;let s=e*t,r=Ep[s];if(r===void 0&&(r=new Float32Array(s),Ep[s]=r),e!==0){n.toArray(r,0);for(let a=1,o=0;a!==e;++a)o+=t,i[a].toArray(r,o)}return r}function zt(i,e){if(i.length!==e.length)return!1;for(let t=0,n=i.length;t<n;t++)if(i[t]!==e[t])return!1;return!0}function Ht(i,e){for(let t=0,n=e.length;t<n;t++)i[t]=e[t]}function Xc(i,e){let t=wp[e];t===void 0&&(t=new Int32Array(e),wp[e]=t);for(let n=0;n!==e;++n)t[n]=i.allocateTextureUnit();return t}function tv(i,e){let t=this.cache;t[0]!==e&&(i.uniform1f(this.addr,e),t[0]=e)}function nv(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(zt(t,e))return;i.uniform2fv(this.addr,e),Ht(t,e)}}function iv(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(i.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(zt(t,e))return;i.uniform3fv(this.addr,e),Ht(t,e)}}function sv(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(zt(t,e))return;i.uniform4fv(this.addr,e),Ht(t,e)}}function rv(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(zt(t,e))return;i.uniformMatrix2fv(this.addr,!1,e),Ht(t,e)}else{if(zt(t,n))return;Rp.set(n),i.uniformMatrix2fv(this.addr,!1,Rp),Ht(t,n)}}function av(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(zt(t,e))return;i.uniformMatrix3fv(this.addr,!1,e),Ht(t,e)}else{if(zt(t,n))return;Ap.set(n),i.uniformMatrix3fv(this.addr,!1,Ap),Ht(t,n)}}function ov(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(zt(t,e))return;i.uniformMatrix4fv(this.addr,!1,e),Ht(t,e)}else{if(zt(t,n))return;Cp.set(n),i.uniformMatrix4fv(this.addr,!1,Cp),Ht(t,n)}}function cv(i,e){let t=this.cache;t[0]!==e&&(i.uniform1i(this.addr,e),t[0]=e)}function lv(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(zt(t,e))return;i.uniform2iv(this.addr,e),Ht(t,e)}}function hv(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(zt(t,e))return;i.uniform3iv(this.addr,e),Ht(t,e)}}function uv(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(zt(t,e))return;i.uniform4iv(this.addr,e),Ht(t,e)}}function dv(i,e){let t=this.cache;t[0]!==e&&(i.uniform1ui(this.addr,e),t[0]=e)}function fv(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(zt(t,e))return;i.uniform2uiv(this.addr,e),Ht(t,e)}}function pv(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(zt(t,e))return;i.uniform3uiv(this.addr,e),Ht(t,e)}}function mv(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(zt(t,e))return;i.uniform4uiv(this.addr,e),Ht(t,e)}}function gv(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?(Tp.compareFunction=Xh,r=Tp):r=Vp,t.setTexture2D(e||r,s)}function yv(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture3D(e||Wp,s)}function xv(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTextureCube(e||qp,s)}function vv(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture2DArray(e||Gp,s)}function _v(i){switch(i){case 5126:return tv;case 35664:return nv;case 35665:return iv;case 35666:return sv;case 35674:return rv;case 35675:return av;case 35676:return ov;case 5124:case 35670:return cv;case 35667:case 35671:return lv;case 35668:case 35672:return hv;case 35669:case 35673:return uv;case 5125:return dv;case 36294:return fv;case 36295:return pv;case 36296:return mv;case 35678:case 36198:case 36298:case 36306:case 35682:return gv;case 35679:case 36299:case 36307:return yv;case 35680:case 36300:case 36308:case 36293:return xv;case 36289:case 36303:case 36311:case 36292:return vv}}function bv(i,e){i.uniform1fv(this.addr,e)}function Mv(i,e){let t=Sr(e,this.size,2);i.uniform2fv(this.addr,t)}function Sv(i,e){let t=Sr(e,this.size,3);i.uniform3fv(this.addr,t)}function Tv(i,e){let t=Sr(e,this.size,4);i.uniform4fv(this.addr,t)}function Ev(i,e){let t=Sr(e,this.size,4);i.uniformMatrix2fv(this.addr,!1,t)}function wv(i,e){let t=Sr(e,this.size,9);i.uniformMatrix3fv(this.addr,!1,t)}function Cv(i,e){let t=Sr(e,this.size,16);i.uniformMatrix4fv(this.addr,!1,t)}function Av(i,e){i.uniform1iv(this.addr,e)}function Rv(i,e){i.uniform2iv(this.addr,e)}function Pv(i,e){i.uniform3iv(this.addr,e)}function Iv(i,e){i.uniform4iv(this.addr,e)}function Lv(i,e){i.uniform1uiv(this.addr,e)}function Dv(i,e){i.uniform2uiv(this.addr,e)}function Uv(i,e){i.uniform3uiv(this.addr,e)}function Nv(i,e){i.uniform4uiv(this.addr,e)}function kv(i,e,t){let n=this.cache,s=e.length,r=Xc(t,s);zt(n,r)||(i.uniform1iv(this.addr,r),Ht(n,r));for(let a=0;a!==s;++a)t.setTexture2D(e[a]||Vp,r[a])}function Fv(i,e,t){let n=this.cache,s=e.length,r=Xc(t,s);zt(n,r)||(i.uniform1iv(this.addr,r),Ht(n,r));for(let a=0;a!==s;++a)t.setTexture3D(e[a]||Wp,r[a])}function Ov(i,e,t){let n=this.cache,s=e.length,r=Xc(t,s);zt(n,r)||(i.uniform1iv(this.addr,r),Ht(n,r));for(let a=0;a!==s;++a)t.setTextureCube(e[a]||qp,r[a])}function Bv(i,e,t){let n=this.cache,s=e.length,r=Xc(t,s);zt(n,r)||(i.uniform1iv(this.addr,r),Ht(n,r));for(let a=0;a!==s;++a)t.setTexture2DArray(e[a]||Gp,r[a])}function zv(i){switch(i){case 5126:return bv;case 35664:return Mv;case 35665:return Sv;case 35666:return Tv;case 35674:return Ev;case 35675:return wv;case 35676:return Cv;case 5124:case 35670:return Av;case 35667:case 35671:return Rv;case 35668:case 35672:return Pv;case 35669:case 35673:return Iv;case 5125:return Lv;case 36294:return Dv;case 36295:return Uv;case 36296:return Nv;case 35678:case 36198:case 36298:case 36306:case 35682:return kv;case 35679:case 36299:case 36307:return Fv;case 35680:case 36300:case 36308:case 36293:return Ov;case 36289:case 36303:case 36311:case 36292:return Bv}}var ru=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=_v(t.type)}},au=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=zv(t.type)}},ou=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let s=this.seq;for(let r=0,a=s.length;r!==a;++r){let o=s[r];o.setValue(e,t[o.id],n)}}},su=/(\w+)(\])?(\[|\.)?/g;function Pp(i,e){i.seq.push(e),i.map[e.id]=e}function Hv(i,e,t){let n=i.name,s=n.length;for(su.lastIndex=0;;){let r=su.exec(n),a=su.lastIndex,o=r[1],c=r[2]==="]",l=r[3];if(c&&(o=o|0),l===void 0||l==="["&&a+2===s){Pp(t,l===void 0?new ru(o,i,e):new au(o,i,e));break}else{let u=t.map[o];u===void 0&&(u=new ou(o),Pp(t,u)),t=u}}}var Mr=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let s=0;s<n;++s){let r=e.getActiveUniform(t,s),a=e.getUniformLocation(t,r.name);Hv(r,a,this)}}setValue(e,t,n,s){let r=this.map[t];r!==void 0&&r.setValue(e,n,s)}setOptional(e,t,n){let s=t[n];s!==void 0&&this.setValue(e,n,s)}static upload(e,t,n,s){for(let r=0,a=t.length;r!==a;++r){let o=t[r],c=n[o.id];c.needsUpdate!==!1&&o.setValue(e,c.value,s)}}static seqWithValue(e,t){let n=[];for(let s=0,r=e.length;s!==r;++s){let a=e[s];a.id in t&&n.push(a)}return n}};function Ip(i,e,t){let n=i.createShader(e);return i.shaderSource(n,t),i.compileShader(n),n}var Vv=37297,Gv=0;function Wv(i,e){let t=i.split(`
`),n=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let a=s;a<r;a++){let o=a+1;n.push(`${o===e?">":" "} ${o}: ${t[a]}`)}return n.join(`
`)}var Lp=new He;function qv(i){Qe._getMatrix(Lp,Qe.workingColorSpace,i);let e=`mat3( ${Lp.elements.map(t=>t.toFixed(4))} )`;switch(Qe.getTransfer(i)){case Xr:return[e,"LinearTransferOETF"];case rt:return[e,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",i),[e,"LinearTransferOETF"]}}function Dp(i,e,t){let n=i.getShaderParameter(e,i.COMPILE_STATUS),r=(i.getShaderInfoLog(e)||"").trim();if(n&&r==="")return"";let a=/ERROR: 0:(\d+)/.exec(r);if(a){let o=parseInt(a[1]);return t.toUpperCase()+`

`+r+`

`+Wv(i.getShaderSource(e),o)}else return r}function Xv(i,e){let t=qv(e);return[`vec4 ${i}( vec4 value ) {`,`	return ${t[1]}( vec4( value.rgb * ${t[0]}, value.a ) );`,"}"].join(`
`)}function $v(i,e){let t;switch(e){case Jf:t="Linear";break;case Zf:t="Reinhard";break;case jf:t="Cineon";break;case Kf:t="ACESFilmic";break;case ep:t="AgX";break;case tp:t="Neutral";break;case Qf:t="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",e),t="Linear"}return"vec3 "+i+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}var Gc=new D;function Yv(){Qe.getLuminanceCoefficients(Gc);let i=Gc.x.toFixed(4),e=Gc.y.toFixed(4),t=Gc.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function Jv(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(ba).join(`
`)}function Zv(i){let e=[];for(let t in i){let n=i[t];n!==!1&&e.push("#define "+t+" "+n)}return e.join(`
`)}function jv(i,e){let t={},n=i.getProgramParameter(e,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){let r=i.getActiveAttrib(e,s),a=r.name,o=1;r.type===i.FLOAT_MAT2&&(o=2),r.type===i.FLOAT_MAT3&&(o=3),r.type===i.FLOAT_MAT4&&(o=4),t[a]={type:r.type,location:i.getAttribLocation(e,a),locationSize:o}}return t}function ba(i){return i!==""}function Up(i,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return i.replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows)}function Np(i,e){return i.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var Kv=/^[ \t]*#include +<([\w\d./]+)>/gm;function cu(i){return i.replace(Kv,e_)}var Qv=new Map;function e_(i,e){let t=Xe[e];if(t===void 0){let n=Qv.get(e);if(n!==void 0)t=Xe[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',e,n);else throw new Error("Can not resolve #include <"+e+">")}return cu(t)}var t_=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function kp(i){return i.replace(t_,n_)}function n_(i,e,t,n){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function Fp(i){let e=`precision ${i.precision} float;
	precision ${i.precision} int;
	precision ${i.precision} sampler2D;
	precision ${i.precision} samplerCube;
	precision ${i.precision} sampler3D;
	precision ${i.precision} sampler2DArray;
	precision ${i.precision} sampler2DShadow;
	precision ${i.precision} samplerCubeShadow;
	precision ${i.precision} sampler2DArrayShadow;
	precision ${i.precision} isampler2D;
	precision ${i.precision} isampler3D;
	precision ${i.precision} isamplerCube;
	precision ${i.precision} isampler2DArray;
	precision ${i.precision} usampler2D;
	precision ${i.precision} usampler3D;
	precision ${i.precision} usamplerCube;
	precision ${i.precision} usampler2DArray;
	`;return i.precision==="highp"?e+=`
#define HIGH_PRECISION`:i.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}function i_(i){let e="SHADOWMAP_TYPE_BASIC";return i.shadowMapType===Uh?e="SHADOWMAP_TYPE_PCF":i.shadowMapType===Jo?e="SHADOWMAP_TYPE_PCF_SOFT":i.shadowMapType===vi&&(e="SHADOWMAP_TYPE_VSM"),e}function s_(i){let e="ENVMAP_TYPE_CUBE";if(i.envMap)switch(i.envMapMode){case Ps:case Is:e="ENVMAP_TYPE_CUBE";break;case fa:e="ENVMAP_TYPE_CUBE_UV";break}return e}function r_(i){let e="ENVMAP_MODE_REFLECTION";return i.envMap&&i.envMapMode===Is&&(e="ENVMAP_MODE_REFRACTION"),e}function a_(i){let e="ENVMAP_BLENDING_NONE";if(i.envMap)switch(i.combine){case da:e="ENVMAP_BLENDING_MULTIPLY";break;case $f:e="ENVMAP_BLENDING_MIX";break;case Yf:e="ENVMAP_BLENDING_ADD";break}return e}function o_(i){let e=i.envMapCubeUVHeight;if(e===null)return null;let t=Math.log2(e)-2,n=1/e;return{texelWidth:1/(3*Math.max(Math.pow(2,t),112)),texelHeight:n,maxMip:t}}function c_(i,e,t,n){let s=i.getContext(),r=t.defines,a=t.vertexShader,o=t.fragmentShader,c=i_(t),l=s_(t),h=r_(t),u=a_(t),d=o_(t),f=Jv(t),y=Zv(r),g=s.createProgram(),m,p,E=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(m=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,y].filter(ba).join(`
`),m.length>0&&(m+=`
`),p=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,y].filter(ba).join(`
`),p.length>0&&(p+=`
`)):(m=[Fp(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,y,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+h:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(ba).join(`
`),p=[Fp(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,y,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+l:"",t.envMap?"#define "+h:"",t.envMap?"#define "+u:"",d?"#define CUBEUV_TEXEL_WIDTH "+d.texelWidth:"",d?"#define CUBEUV_TEXEL_HEIGHT "+d.texelHeight:"",d?"#define CUBEUV_MAX_MIP "+d.maxMip+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor||t.batchingColor?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==Oi?"#define TONE_MAPPING":"",t.toneMapping!==Oi?Xe.tonemapping_pars_fragment:"",t.toneMapping!==Oi?$v("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",Xe.colorspace_pars_fragment,Xv("linearToOutputTexel",t.outputColorSpace),Yv(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(ba).join(`
`)),a=cu(a),a=Up(a,t),a=Np(a,t),o=cu(o),o=Up(o,t),o=Np(o,t),a=kp(a),o=kp(o),t.isRawShaderMaterial!==!0&&(E=`#version 300 es
`,m=[f,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+m,p=["#define varying in",t.glslVersion===$h?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===$h?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+p);let S=E+m+a,x=E+p+o,_=Ip(s,s.VERTEX_SHADER,S),w=Ip(s,s.FRAGMENT_SHADER,x);s.attachShader(g,_),s.attachShader(g,w),t.index0AttributeName!==void 0?s.bindAttribLocation(g,0,t.index0AttributeName):t.morphTargets===!0&&s.bindAttribLocation(g,0,"position"),s.linkProgram(g);function A(P){if(i.debug.checkShaderErrors){let k=s.getProgramInfoLog(g)||"",O=s.getShaderInfoLog(_)||"",H=s.getShaderInfoLog(w)||"",$=k.trim(),W=O.trim(),ee=H.trim(),V=!0,re=!0;if(s.getProgramParameter(g,s.LINK_STATUS)===!1)if(V=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,g,_,w);else{let he=Dp(s,_,"vertex"),be=Dp(s,w,"fragment");console.error("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(g,s.VALIDATE_STATUS)+`

Material Name: `+P.name+`
Material Type: `+P.type+`

Program Info Log: `+$+`
`+he+`
`+be)}else $!==""?console.warn("THREE.WebGLProgram: Program Info Log:",$):(W===""||ee==="")&&(re=!1);re&&(P.diagnostics={runnable:V,programLog:$,vertexShader:{log:W,prefix:m},fragmentShader:{log:ee,prefix:p}})}s.deleteShader(_),s.deleteShader(w),I=new Mr(s,g),M=jv(s,g)}let I;this.getUniforms=function(){return I===void 0&&A(this),I};let M;this.getAttributes=function(){return M===void 0&&A(this),M};let b=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return b===!1&&(b=s.getProgramParameter(g,Vv)),b},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(g),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=Gv++,this.cacheKey=e,this.usedTimes=1,this.program=g,this.vertexShader=_,this.fragmentShader=w,this}var l_=0,lu=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e){let t=e.vertexShader,n=e.fragmentShader,s=this._getShaderStage(t),r=this._getShaderStage(n),a=this._getShaderCacheForMaterial(e);return a.has(s)===!1&&(a.add(s),s.usedTimes++),a.has(r)===!1&&(a.add(r),r.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderID(e){return this._getShaderStage(e.vertexShader).id}getFragmentShaderID(e){return this._getShaderStage(e.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new hu(e),t.set(e,n)),n}},hu=class{constructor(e){this.id=l_++,this.code=e,this.usedTimes=0}};function h_(i,e,t,n,s,r,a){let o=new ur,c=new lu,l=new Set,h=[],u=s.logarithmicDepthBuffer,d=s.vertexTextures,f=s.precision,y={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function g(M){return l.add(M),M===0?"uv":`uv${M}`}function m(M,b,P,k,O){let H=k.fog,$=O.geometry,W=M.isMeshStandardMaterial?k.environment:null,ee=(M.isMeshStandardMaterial?t:e).get(M.envMap||W),V=ee&&ee.mapping===fa?ee.image.height:null,re=y[M.type];M.precision!==null&&(f=s.getMaxPrecision(M.precision),f!==M.precision&&console.warn("THREE.WebGLProgram.getParameters:",M.precision,"not supported, using",f,"instead."));let he=$.morphAttributes.position||$.morphAttributes.normal||$.morphAttributes.color,be=he!==void 0?he.length:0,Ve=0;$.morphAttributes.position!==void 0&&(Ve=1),$.morphAttributes.normal!==void 0&&(Ve=2),$.morphAttributes.color!==void 0&&(Ve=3);let ot,ct,et,X;if(re){let nt=_i[re];ot=nt.vertexShader,ct=nt.fragmentShader}else ot=M.vertexShader,ct=M.fragmentShader,c.update(M),et=c.getVertexShaderID(M),X=c.getFragmentShaderID(M);let J=i.getRenderTarget(),ue=i.state.buffers.depth.getReversed(),Pe=O.isInstancedMesh===!0,Me=O.isBatchedMesh===!0,Ye=!!M.map,kt=!!M.matcap,R=!!ee,bt=!!M.aoMap,ze=!!M.lightMap,De=!!M.bumpMap,ye=!!M.normalMap,Mt=!!M.displacementMap,xe=!!M.emissiveMap,We=!!M.metalnessMap,Xt=!!M.roughnessMap,Rt=M.anisotropy>0,C=M.clearcoat>0,v=M.dispersion>0,F=M.iridescence>0,q=M.sheen>0,Z=M.transmission>0,G=Rt&&!!M.anisotropyMap,Ee=C&&!!M.clearcoatMap,ie=C&&!!M.clearcoatNormalMap,_e=C&&!!M.clearcoatRoughnessMap,Se=F&&!!M.iridescenceMap,te=F&&!!M.iridescenceThicknessMap,le=q&&!!M.sheenColorMap,Ie=q&&!!M.sheenRoughnessMap,Te=!!M.specularMap,oe=!!M.specularColorMap,Ge=!!M.specularIntensityMap,L=Z&&!!M.transmissionMap,ne=Z&&!!M.thicknessMap,se=!!M.gradientMap,fe=!!M.alphaMap,K=M.alphaTest>0,Y=!!M.alphaHash,ge=!!M.extensions,Be=Oi;M.toneMapped&&(J===null||J.isXRRenderTarget===!0)&&(Be=i.toneMapping);let ft={shaderID:re,shaderType:M.type,shaderName:M.name,vertexShader:ot,fragmentShader:ct,defines:M.defines,customVertexShaderID:et,customFragmentShaderID:X,isRawShaderMaterial:M.isRawShaderMaterial===!0,glslVersion:M.glslVersion,precision:f,batching:Me,batchingColor:Me&&O._colorsTexture!==null,instancing:Pe,instancingColor:Pe&&O.instanceColor!==null,instancingMorph:Pe&&O.morphTexture!==null,supportsVertexTextures:d,outputColorSpace:J===null?i.outputColorSpace:J.isXRRenderTarget===!0?J.texture.colorSpace:Es,alphaToCoverage:!!M.alphaToCoverage,map:Ye,matcap:kt,envMap:R,envMapMode:R&&ee.mapping,envMapCubeUVHeight:V,aoMap:bt,lightMap:ze,bumpMap:De,normalMap:ye,displacementMap:d&&Mt,emissiveMap:xe,normalMapObjectSpace:ye&&M.normalMapType===rp,normalMapTangentSpace:ye&&M.normalMapType===va,metalnessMap:We,roughnessMap:Xt,anisotropy:Rt,anisotropyMap:G,clearcoat:C,clearcoatMap:Ee,clearcoatNormalMap:ie,clearcoatRoughnessMap:_e,dispersion:v,iridescence:F,iridescenceMap:Se,iridescenceThicknessMap:te,sheen:q,sheenColorMap:le,sheenRoughnessMap:Ie,specularMap:Te,specularColorMap:oe,specularIntensityMap:Ge,transmission:Z,transmissionMap:L,thicknessMap:ne,gradientMap:se,opaque:M.transparent===!1&&M.blending===Ss&&M.alphaToCoverage===!1,alphaMap:fe,alphaTest:K,alphaHash:Y,combine:M.combine,mapUv:Ye&&g(M.map.channel),aoMapUv:bt&&g(M.aoMap.channel),lightMapUv:ze&&g(M.lightMap.channel),bumpMapUv:De&&g(M.bumpMap.channel),normalMapUv:ye&&g(M.normalMap.channel),displacementMapUv:Mt&&g(M.displacementMap.channel),emissiveMapUv:xe&&g(M.emissiveMap.channel),metalnessMapUv:We&&g(M.metalnessMap.channel),roughnessMapUv:Xt&&g(M.roughnessMap.channel),anisotropyMapUv:G&&g(M.anisotropyMap.channel),clearcoatMapUv:Ee&&g(M.clearcoatMap.channel),clearcoatNormalMapUv:ie&&g(M.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:_e&&g(M.clearcoatRoughnessMap.channel),iridescenceMapUv:Se&&g(M.iridescenceMap.channel),iridescenceThicknessMapUv:te&&g(M.iridescenceThicknessMap.channel),sheenColorMapUv:le&&g(M.sheenColorMap.channel),sheenRoughnessMapUv:Ie&&g(M.sheenRoughnessMap.channel),specularMapUv:Te&&g(M.specularMap.channel),specularColorMapUv:oe&&g(M.specularColorMap.channel),specularIntensityMapUv:Ge&&g(M.specularIntensityMap.channel),transmissionMapUv:L&&g(M.transmissionMap.channel),thicknessMapUv:ne&&g(M.thicknessMap.channel),alphaMapUv:fe&&g(M.alphaMap.channel),vertexTangents:!!$.attributes.tangent&&(ye||Rt),vertexColors:M.vertexColors,vertexAlphas:M.vertexColors===!0&&!!$.attributes.color&&$.attributes.color.itemSize===4,pointsUvs:O.isPoints===!0&&!!$.attributes.uv&&(Ye||fe),fog:!!H,useFog:M.fog===!0,fogExp2:!!H&&H.isFogExp2,flatShading:M.flatShading===!0&&M.wireframe===!1,sizeAttenuation:M.sizeAttenuation===!0,logarithmicDepthBuffer:u,reversedDepthBuffer:ue,skinning:O.isSkinnedMesh===!0,morphTargets:$.morphAttributes.position!==void 0,morphNormals:$.morphAttributes.normal!==void 0,morphColors:$.morphAttributes.color!==void 0,morphTargetsCount:be,morphTextureStride:Ve,numDirLights:b.directional.length,numPointLights:b.point.length,numSpotLights:b.spot.length,numSpotLightMaps:b.spotLightMap.length,numRectAreaLights:b.rectArea.length,numHemiLights:b.hemi.length,numDirLightShadows:b.directionalShadowMap.length,numPointLightShadows:b.pointShadowMap.length,numSpotLightShadows:b.spotShadowMap.length,numSpotLightShadowsWithMaps:b.numSpotLightShadowsWithMaps,numLightProbes:b.numLightProbes,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:M.dithering,shadowMapEnabled:i.shadowMap.enabled&&P.length>0,shadowMapType:i.shadowMap.type,toneMapping:Be,decodeVideoTexture:Ye&&M.map.isVideoTexture===!0&&Qe.getTransfer(M.map.colorSpace)===rt,decodeVideoTextureEmissive:xe&&M.emissiveMap.isVideoTexture===!0&&Qe.getTransfer(M.emissiveMap.colorSpace)===rt,premultipliedAlpha:M.premultipliedAlpha,doubleSided:M.side===Hn,flipSided:M.side===en,useDepthPacking:M.depthPacking>=0,depthPacking:M.depthPacking||0,index0AttributeName:M.index0AttributeName,extensionClipCullDistance:ge&&M.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(ge&&M.extensions.multiDraw===!0||Me)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:M.customProgramCacheKey()};return ft.vertexUv1s=l.has(1),ft.vertexUv2s=l.has(2),ft.vertexUv3s=l.has(3),l.clear(),ft}function p(M){let b=[];if(M.shaderID?b.push(M.shaderID):(b.push(M.customVertexShaderID),b.push(M.customFragmentShaderID)),M.defines!==void 0)for(let P in M.defines)b.push(P),b.push(M.defines[P]);return M.isRawShaderMaterial===!1&&(E(b,M),S(b,M),b.push(i.outputColorSpace)),b.push(M.customProgramCacheKey),b.join()}function E(M,b){M.push(b.precision),M.push(b.outputColorSpace),M.push(b.envMapMode),M.push(b.envMapCubeUVHeight),M.push(b.mapUv),M.push(b.alphaMapUv),M.push(b.lightMapUv),M.push(b.aoMapUv),M.push(b.bumpMapUv),M.push(b.normalMapUv),M.push(b.displacementMapUv),M.push(b.emissiveMapUv),M.push(b.metalnessMapUv),M.push(b.roughnessMapUv),M.push(b.anisotropyMapUv),M.push(b.clearcoatMapUv),M.push(b.clearcoatNormalMapUv),M.push(b.clearcoatRoughnessMapUv),M.push(b.iridescenceMapUv),M.push(b.iridescenceThicknessMapUv),M.push(b.sheenColorMapUv),M.push(b.sheenRoughnessMapUv),M.push(b.specularMapUv),M.push(b.specularColorMapUv),M.push(b.specularIntensityMapUv),M.push(b.transmissionMapUv),M.push(b.thicknessMapUv),M.push(b.combine),M.push(b.fogExp2),M.push(b.sizeAttenuation),M.push(b.morphTargetsCount),M.push(b.morphAttributeCount),M.push(b.numDirLights),M.push(b.numPointLights),M.push(b.numSpotLights),M.push(b.numSpotLightMaps),M.push(b.numHemiLights),M.push(b.numRectAreaLights),M.push(b.numDirLightShadows),M.push(b.numPointLightShadows),M.push(b.numSpotLightShadows),M.push(b.numSpotLightShadowsWithMaps),M.push(b.numLightProbes),M.push(b.shadowMapType),M.push(b.toneMapping),M.push(b.numClippingPlanes),M.push(b.numClipIntersection),M.push(b.depthPacking)}function S(M,b){o.disableAll(),b.supportsVertexTextures&&o.enable(0),b.instancing&&o.enable(1),b.instancingColor&&o.enable(2),b.instancingMorph&&o.enable(3),b.matcap&&o.enable(4),b.envMap&&o.enable(5),b.normalMapObjectSpace&&o.enable(6),b.normalMapTangentSpace&&o.enable(7),b.clearcoat&&o.enable(8),b.iridescence&&o.enable(9),b.alphaTest&&o.enable(10),b.vertexColors&&o.enable(11),b.vertexAlphas&&o.enable(12),b.vertexUv1s&&o.enable(13),b.vertexUv2s&&o.enable(14),b.vertexUv3s&&o.enable(15),b.vertexTangents&&o.enable(16),b.anisotropy&&o.enable(17),b.alphaHash&&o.enable(18),b.batching&&o.enable(19),b.dispersion&&o.enable(20),b.batchingColor&&o.enable(21),b.gradientMap&&o.enable(22),M.push(o.mask),o.disableAll(),b.fog&&o.enable(0),b.useFog&&o.enable(1),b.flatShading&&o.enable(2),b.logarithmicDepthBuffer&&o.enable(3),b.reversedDepthBuffer&&o.enable(4),b.skinning&&o.enable(5),b.morphTargets&&o.enable(6),b.morphNormals&&o.enable(7),b.morphColors&&o.enable(8),b.premultipliedAlpha&&o.enable(9),b.shadowMapEnabled&&o.enable(10),b.doubleSided&&o.enable(11),b.flipSided&&o.enable(12),b.useDepthPacking&&o.enable(13),b.dithering&&o.enable(14),b.transmission&&o.enable(15),b.sheen&&o.enable(16),b.opaque&&o.enable(17),b.pointsUvs&&o.enable(18),b.decodeVideoTexture&&o.enable(19),b.decodeVideoTextureEmissive&&o.enable(20),b.alphaToCoverage&&o.enable(21),M.push(o.mask)}function x(M){let b=y[M.type],P;if(b){let k=_i[b];P=gp.clone(k.uniforms)}else P=M.uniforms;return P}function _(M,b){let P;for(let k=0,O=h.length;k<O;k++){let H=h[k];if(H.cacheKey===b){P=H,++P.usedTimes;break}}return P===void 0&&(P=new c_(i,b,M,r),h.push(P)),P}function w(M){if(--M.usedTimes===0){let b=h.indexOf(M);h[b]=h[h.length-1],h.pop(),M.destroy()}}function A(M){c.remove(M)}function I(){c.dispose()}return{getParameters:m,getProgramCacheKey:p,getUniforms:x,acquireProgram:_,releaseProgram:w,releaseShaderCache:A,programs:h,dispose:I}}function u_(){let i=new WeakMap;function e(a){return i.has(a)}function t(a){let o=i.get(a);return o===void 0&&(o={},i.set(a,o)),o}function n(a){i.delete(a)}function s(a,o,c){i.get(a)[o]=c}function r(){i=new WeakMap}return{has:e,get:t,remove:n,update:s,dispose:r}}function d_(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.material.id!==e.material.id?i.material.id-e.material.id:i.z!==e.z?i.z-e.z:i.id-e.id}function Op(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.z!==e.z?e.z-i.z:i.id-e.id}function Bp(){let i=[],e=0,t=[],n=[],s=[];function r(){e=0,t.length=0,n.length=0,s.length=0}function a(u,d,f,y,g,m){let p=i[e];return p===void 0?(p={id:u.id,object:u,geometry:d,material:f,groupOrder:y,renderOrder:u.renderOrder,z:g,group:m},i[e]=p):(p.id=u.id,p.object=u,p.geometry=d,p.material=f,p.groupOrder=y,p.renderOrder=u.renderOrder,p.z=g,p.group=m),e++,p}function o(u,d,f,y,g,m){let p=a(u,d,f,y,g,m);f.transmission>0?n.push(p):f.transparent===!0?s.push(p):t.push(p)}function c(u,d,f,y,g,m){let p=a(u,d,f,y,g,m);f.transmission>0?n.unshift(p):f.transparent===!0?s.unshift(p):t.unshift(p)}function l(u,d){t.length>1&&t.sort(u||d_),n.length>1&&n.sort(d||Op),s.length>1&&s.sort(d||Op)}function h(){for(let u=e,d=i.length;u<d;u++){let f=i[u];if(f.id===null)break;f.id=null,f.object=null,f.geometry=null,f.material=null,f.group=null}}return{opaque:t,transmissive:n,transparent:s,init:r,push:o,unshift:c,finish:h,sort:l}}function f_(){let i=new WeakMap;function e(n,s){let r=i.get(n),a;return r===void 0?(a=new Bp,i.set(n,[a])):s>=r.length?(a=new Bp,r.push(a)):a=r[s],a}function t(){i=new WeakMap}return{get:e,dispose:t}}function p_(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"DirectionalLight":t={direction:new D,color:new ve};break;case"SpotLight":t={position:new D,direction:new D,color:new ve,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new D,color:new ve,distance:0,decay:0};break;case"HemisphereLight":t={direction:new D,skyColor:new ve,groundColor:new ve};break;case"RectAreaLight":t={color:new ve,position:new D,halfWidth:new D,halfHeight:new D};break}return i[e.id]=t,t}}}function m_(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new qe};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new qe};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new qe,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[e.id]=t,t}}}var g_=0;function y_(i,e){return(e.castShadow?2:0)-(i.castShadow?2:0)+(e.map?1:0)-(i.map?1:0)}function x_(i){let e=new p_,t=m_(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let l=0;l<9;l++)n.probe.push(new D);let s=new D,r=new at,a=new at;function o(l){let h=0,u=0,d=0;for(let M=0;M<9;M++)n.probe[M].set(0,0,0);let f=0,y=0,g=0,m=0,p=0,E=0,S=0,x=0,_=0,w=0,A=0;l.sort(y_);for(let M=0,b=l.length;M<b;M++){let P=l[M],k=P.color,O=P.intensity,H=P.distance,$=P.shadow&&P.shadow.map?P.shadow.map.texture:null;if(P.isAmbientLight)h+=k.r*O,u+=k.g*O,d+=k.b*O;else if(P.isLightProbe){for(let W=0;W<9;W++)n.probe[W].addScaledVector(P.sh.coefficients[W],O);A++}else if(P.isDirectionalLight){let W=e.get(P);if(W.color.copy(P.color).multiplyScalar(P.intensity),P.castShadow){let ee=P.shadow,V=t.get(P);V.shadowIntensity=ee.intensity,V.shadowBias=ee.bias,V.shadowNormalBias=ee.normalBias,V.shadowRadius=ee.radius,V.shadowMapSize=ee.mapSize,n.directionalShadow[f]=V,n.directionalShadowMap[f]=$,n.directionalShadowMatrix[f]=P.shadow.matrix,E++}n.directional[f]=W,f++}else if(P.isSpotLight){let W=e.get(P);W.position.setFromMatrixPosition(P.matrixWorld),W.color.copy(k).multiplyScalar(O),W.distance=H,W.coneCos=Math.cos(P.angle),W.penumbraCos=Math.cos(P.angle*(1-P.penumbra)),W.decay=P.decay,n.spot[g]=W;let ee=P.shadow;if(P.map&&(n.spotLightMap[_]=P.map,_++,ee.updateMatrices(P),P.castShadow&&w++),n.spotLightMatrix[g]=ee.matrix,P.castShadow){let V=t.get(P);V.shadowIntensity=ee.intensity,V.shadowBias=ee.bias,V.shadowNormalBias=ee.normalBias,V.shadowRadius=ee.radius,V.shadowMapSize=ee.mapSize,n.spotShadow[g]=V,n.spotShadowMap[g]=$,x++}g++}else if(P.isRectAreaLight){let W=e.get(P);W.color.copy(k).multiplyScalar(O),W.halfWidth.set(P.width*.5,0,0),W.halfHeight.set(0,P.height*.5,0),n.rectArea[m]=W,m++}else if(P.isPointLight){let W=e.get(P);if(W.color.copy(P.color).multiplyScalar(P.intensity),W.distance=P.distance,W.decay=P.decay,P.castShadow){let ee=P.shadow,V=t.get(P);V.shadowIntensity=ee.intensity,V.shadowBias=ee.bias,V.shadowNormalBias=ee.normalBias,V.shadowRadius=ee.radius,V.shadowMapSize=ee.mapSize,V.shadowCameraNear=ee.camera.near,V.shadowCameraFar=ee.camera.far,n.pointShadow[y]=V,n.pointShadowMap[y]=$,n.pointShadowMatrix[y]=P.shadow.matrix,S++}n.point[y]=W,y++}else if(P.isHemisphereLight){let W=e.get(P);W.skyColor.copy(P.color).multiplyScalar(O),W.groundColor.copy(P.groundColor).multiplyScalar(O),n.hemi[p]=W,p++}}m>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=ae.LTC_FLOAT_1,n.rectAreaLTC2=ae.LTC_FLOAT_2):(n.rectAreaLTC1=ae.LTC_HALF_1,n.rectAreaLTC2=ae.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=u,n.ambient[2]=d;let I=n.hash;(I.directionalLength!==f||I.pointLength!==y||I.spotLength!==g||I.rectAreaLength!==m||I.hemiLength!==p||I.numDirectionalShadows!==E||I.numPointShadows!==S||I.numSpotShadows!==x||I.numSpotMaps!==_||I.numLightProbes!==A)&&(n.directional.length=f,n.spot.length=g,n.rectArea.length=m,n.point.length=y,n.hemi.length=p,n.directionalShadow.length=E,n.directionalShadowMap.length=E,n.pointShadow.length=S,n.pointShadowMap.length=S,n.spotShadow.length=x,n.spotShadowMap.length=x,n.directionalShadowMatrix.length=E,n.pointShadowMatrix.length=S,n.spotLightMatrix.length=x+_-w,n.spotLightMap.length=_,n.numSpotLightShadowsWithMaps=w,n.numLightProbes=A,I.directionalLength=f,I.pointLength=y,I.spotLength=g,I.rectAreaLength=m,I.hemiLength=p,I.numDirectionalShadows=E,I.numPointShadows=S,I.numSpotShadows=x,I.numSpotMaps=_,I.numLightProbes=A,n.version=g_++)}function c(l,h){let u=0,d=0,f=0,y=0,g=0,m=h.matrixWorldInverse;for(let p=0,E=l.length;p<E;p++){let S=l[p];if(S.isDirectionalLight){let x=n.directional[u];x.direction.setFromMatrixPosition(S.matrixWorld),s.setFromMatrixPosition(S.target.matrixWorld),x.direction.sub(s),x.direction.transformDirection(m),u++}else if(S.isSpotLight){let x=n.spot[f];x.position.setFromMatrixPosition(S.matrixWorld),x.position.applyMatrix4(m),x.direction.setFromMatrixPosition(S.matrixWorld),s.setFromMatrixPosition(S.target.matrixWorld),x.direction.sub(s),x.direction.transformDirection(m),f++}else if(S.isRectAreaLight){let x=n.rectArea[y];x.position.setFromMatrixPosition(S.matrixWorld),x.position.applyMatrix4(m),a.identity(),r.copy(S.matrixWorld),r.premultiply(m),a.extractRotation(r),x.halfWidth.set(S.width*.5,0,0),x.halfHeight.set(0,S.height*.5,0),x.halfWidth.applyMatrix4(a),x.halfHeight.applyMatrix4(a),y++}else if(S.isPointLight){let x=n.point[d];x.position.setFromMatrixPosition(S.matrixWorld),x.position.applyMatrix4(m),d++}else if(S.isHemisphereLight){let x=n.hemi[g];x.direction.setFromMatrixPosition(S.matrixWorld),x.direction.transformDirection(m),g++}}}return{setup:o,setupView:c,state:n}}function zp(i){let e=new x_(i),t=[],n=[];function s(h){l.camera=h,t.length=0,n.length=0}function r(h){t.push(h)}function a(h){n.push(h)}function o(){e.setup(t)}function c(h){e.setupView(t,h)}let l={lightsArray:t,shadowsArray:n,camera:null,lights:e,transmissionRenderTarget:{}};return{init:s,state:l,setupLights:o,setupLightsView:c,pushLight:r,pushShadow:a}}function v_(i){let e=new WeakMap;function t(s,r=0){let a=e.get(s),o;return a===void 0?(o=new zp(i),e.set(s,[o])):r>=a.length?(o=new zp(i),a.push(o)):o=a[r],o}function n(){e=new WeakMap}return{get:t,dispose:n}}var __=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,b_=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function M_(i,e,t){let n=new mr,s=new qe,r=new qe,a=new Et,o=new Fo({depthPacking:sp}),c=new Oo,l={},h=t.maxTextureSize,u={[Ni]:en,[en]:Ni,[Hn]:Hn},d=new si({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new qe},radius:{value:4}},vertexShader:__,fragmentShader:b_}),f=d.clone();f.defines.HORIZONTAL_PASS=1;let y=new Qt;y.setAttribute("position",new It(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let g=new Oe(y,d),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Uh;let p=this.type;this.render=function(w,A,I){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||w.length===0)return;let M=i.getRenderTarget(),b=i.getActiveCubeFace(),P=i.getActiveMipmapLevel(),k=i.state;k.setBlending(Fi),k.buffers.depth.getReversed()===!0?k.buffers.color.setClear(0,0,0,0):k.buffers.color.setClear(1,1,1,1),k.buffers.depth.setTest(!0),k.setScissorTest(!1);let O=p!==vi&&this.type===vi,H=p===vi&&this.type!==vi;for(let $=0,W=w.length;$<W;$++){let ee=w[$],V=ee.shadow;if(V===void 0){console.warn("THREE.WebGLShadowMap:",ee,"has no shadow.");continue}if(V.autoUpdate===!1&&V.needsUpdate===!1)continue;s.copy(V.mapSize);let re=V.getFrameExtents();if(s.multiply(re),r.copy(V.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/re.x),s.x=r.x*re.x,V.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/re.y),s.y=r.y*re.y,V.mapSize.y=r.y)),V.map===null||O===!0||H===!0){let be=this.type!==vi?{minFilter:an,magFilter:an}:{};V.map!==null&&V.map.dispose(),V.map=new Sn(s.x,s.y,be),V.map.texture.name=ee.name+".shadowMap",V.camera.updateProjectionMatrix()}i.setRenderTarget(V.map),i.clear();let he=V.getViewportCount();for(let be=0;be<he;be++){let Ve=V.getViewport(be);a.set(r.x*Ve.x,r.y*Ve.y,r.x*Ve.z,r.y*Ve.w),k.viewport(a),V.updateMatrices(ee,be),n=V.getFrustum(),x(A,I,V.camera,ee,this.type)}V.isPointLightShadow!==!0&&this.type===vi&&E(V,I),V.needsUpdate=!1}p=this.type,m.needsUpdate=!1,i.setRenderTarget(M,b,P)};function E(w,A){let I=e.update(g);d.defines.VSM_SAMPLES!==w.blurSamples&&(d.defines.VSM_SAMPLES=w.blurSamples,f.defines.VSM_SAMPLES=w.blurSamples,d.needsUpdate=!0,f.needsUpdate=!0),w.mapPass===null&&(w.mapPass=new Sn(s.x,s.y)),d.uniforms.shadow_pass.value=w.map.texture,d.uniforms.resolution.value=w.mapSize,d.uniforms.radius.value=w.radius,i.setRenderTarget(w.mapPass),i.clear(),i.renderBufferDirect(A,null,I,d,g,null),f.uniforms.shadow_pass.value=w.mapPass.texture,f.uniforms.resolution.value=w.mapSize,f.uniforms.radius.value=w.radius,i.setRenderTarget(w.map),i.clear(),i.renderBufferDirect(A,null,I,f,g,null)}function S(w,A,I,M){let b=null,P=I.isPointLight===!0?w.customDistanceMaterial:w.customDepthMaterial;if(P!==void 0)b=P;else if(b=I.isPointLight===!0?c:o,i.localClippingEnabled&&A.clipShadows===!0&&Array.isArray(A.clippingPlanes)&&A.clippingPlanes.length!==0||A.displacementMap&&A.displacementScale!==0||A.alphaMap&&A.alphaTest>0||A.map&&A.alphaTest>0||A.alphaToCoverage===!0){let k=b.uuid,O=A.uuid,H=l[k];H===void 0&&(H={},l[k]=H);let $=H[O];$===void 0&&($=b.clone(),H[O]=$,A.addEventListener("dispose",_)),b=$}if(b.visible=A.visible,b.wireframe=A.wireframe,M===vi?b.side=A.shadowSide!==null?A.shadowSide:A.side:b.side=A.shadowSide!==null?A.shadowSide:u[A.side],b.alphaMap=A.alphaMap,b.alphaTest=A.alphaToCoverage===!0?.5:A.alphaTest,b.map=A.map,b.clipShadows=A.clipShadows,b.clippingPlanes=A.clippingPlanes,b.clipIntersection=A.clipIntersection,b.displacementMap=A.displacementMap,b.displacementScale=A.displacementScale,b.displacementBias=A.displacementBias,b.wireframeLinewidth=A.wireframeLinewidth,b.linewidth=A.linewidth,I.isPointLight===!0&&b.isMeshDistanceMaterial===!0){let k=i.properties.get(b);k.light=I}return b}function x(w,A,I,M,b){if(w.visible===!1)return;if(w.layers.test(A.layers)&&(w.isMesh||w.isLine||w.isPoints)&&(w.castShadow||w.receiveShadow&&b===vi)&&(!w.frustumCulled||n.intersectsObject(w))){w.modelViewMatrix.multiplyMatrices(I.matrixWorldInverse,w.matrixWorld);let O=e.update(w),H=w.material;if(Array.isArray(H)){let $=O.groups;for(let W=0,ee=$.length;W<ee;W++){let V=$[W],re=H[V.materialIndex];if(re&&re.visible){let he=S(w,re,M,b);w.onBeforeShadow(i,w,A,I,O,he,V),i.renderBufferDirect(I,null,O,he,w,V),w.onAfterShadow(i,w,A,I,O,he,V)}}}else if(H.visible){let $=S(w,H,M,b);w.onBeforeShadow(i,w,A,I,O,$,null),i.renderBufferDirect(I,null,O,$,w,null),w.onAfterShadow(i,w,A,I,O,$,null)}}let k=w.children;for(let O=0,H=k.length;O<H;O++)x(k[O],A,I,M,b)}function _(w){w.target.removeEventListener("dispose",_);for(let I in l){let M=l[I],b=w.target.uuid;b in M&&(M[b].dispose(),delete M[b])}}}var S_={[Zo]:jo,[Ko]:tc,[Qo]:nc,[Ts]:ec,[jo]:Zo,[tc]:Ko,[nc]:Qo,[ec]:Ts};function T_(i,e){function t(){let L=!1,ne=new Et,se=null,fe=new Et(0,0,0,0);return{setMask:function(K){se!==K&&!L&&(i.colorMask(K,K,K,K),se=K)},setLocked:function(K){L=K},setClear:function(K,Y,ge,Be,ft){ft===!0&&(K*=Be,Y*=Be,ge*=Be),ne.set(K,Y,ge,Be),fe.equals(ne)===!1&&(i.clearColor(K,Y,ge,Be),fe.copy(ne))},reset:function(){L=!1,se=null,fe.set(-1,0,0,0)}}}function n(){let L=!1,ne=!1,se=null,fe=null,K=null;return{setReversed:function(Y){if(ne!==Y){let ge=e.get("EXT_clip_control");Y?ge.clipControlEXT(ge.LOWER_LEFT_EXT,ge.ZERO_TO_ONE_EXT):ge.clipControlEXT(ge.LOWER_LEFT_EXT,ge.NEGATIVE_ONE_TO_ONE_EXT),ne=Y;let Be=K;K=null,this.setClear(Be)}},getReversed:function(){return ne},setTest:function(Y){Y?J(i.DEPTH_TEST):ue(i.DEPTH_TEST)},setMask:function(Y){se!==Y&&!L&&(i.depthMask(Y),se=Y)},setFunc:function(Y){if(ne&&(Y=S_[Y]),fe!==Y){switch(Y){case Zo:i.depthFunc(i.NEVER);break;case jo:i.depthFunc(i.ALWAYS);break;case Ko:i.depthFunc(i.LESS);break;case Ts:i.depthFunc(i.LEQUAL);break;case Qo:i.depthFunc(i.EQUAL);break;case ec:i.depthFunc(i.GEQUAL);break;case tc:i.depthFunc(i.GREATER);break;case nc:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}fe=Y}},setLocked:function(Y){L=Y},setClear:function(Y){K!==Y&&(ne&&(Y=1-Y),i.clearDepth(Y),K=Y)},reset:function(){L=!1,se=null,fe=null,K=null,ne=!1}}}function s(){let L=!1,ne=null,se=null,fe=null,K=null,Y=null,ge=null,Be=null,ft=null;return{setTest:function(nt){L||(nt?J(i.STENCIL_TEST):ue(i.STENCIL_TEST))},setMask:function(nt){ne!==nt&&!L&&(i.stencilMask(nt),ne=nt)},setFunc:function(nt,Ai,pi){(se!==nt||fe!==Ai||K!==pi)&&(i.stencilFunc(nt,Ai,pi),se=nt,fe=Ai,K=pi)},setOp:function(nt,Ai,pi){(Y!==nt||ge!==Ai||Be!==pi)&&(i.stencilOp(nt,Ai,pi),Y=nt,ge=Ai,Be=pi)},setLocked:function(nt){L=nt},setClear:function(nt){ft!==nt&&(i.clearStencil(nt),ft=nt)},reset:function(){L=!1,ne=null,se=null,fe=null,K=null,Y=null,ge=null,Be=null,ft=null}}}let r=new t,a=new n,o=new s,c=new WeakMap,l=new WeakMap,h={},u={},d=new WeakMap,f=[],y=null,g=!1,m=null,p=null,E=null,S=null,x=null,_=null,w=null,A=new ve(0,0,0),I=0,M=!1,b=null,P=null,k=null,O=null,H=null,$=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),W=!1,ee=0,V=i.getParameter(i.VERSION);V.indexOf("WebGL")!==-1?(ee=parseFloat(/^WebGL (\d)/.exec(V)[1]),W=ee>=1):V.indexOf("OpenGL ES")!==-1&&(ee=parseFloat(/^OpenGL ES (\d)/.exec(V)[1]),W=ee>=2);let re=null,he={},be=i.getParameter(i.SCISSOR_BOX),Ve=i.getParameter(i.VIEWPORT),ot=new Et().fromArray(be),ct=new Et().fromArray(Ve);function et(L,ne,se,fe){let K=new Uint8Array(4),Y=i.createTexture();i.bindTexture(L,Y),i.texParameteri(L,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(L,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let ge=0;ge<se;ge++)L===i.TEXTURE_3D||L===i.TEXTURE_2D_ARRAY?i.texImage3D(ne,0,i.RGBA,1,1,fe,0,i.RGBA,i.UNSIGNED_BYTE,K):i.texImage2D(ne+ge,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,K);return Y}let X={};X[i.TEXTURE_2D]=et(i.TEXTURE_2D,i.TEXTURE_2D,1),X[i.TEXTURE_CUBE_MAP]=et(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),X[i.TEXTURE_2D_ARRAY]=et(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),X[i.TEXTURE_3D]=et(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),J(i.DEPTH_TEST),a.setFunc(Ts),De(!1),ye(Dh),J(i.CULL_FACE),bt(Fi);function J(L){h[L]!==!0&&(i.enable(L),h[L]=!0)}function ue(L){h[L]!==!1&&(i.disable(L),h[L]=!1)}function Pe(L,ne){return u[L]!==ne?(i.bindFramebuffer(L,ne),u[L]=ne,L===i.DRAW_FRAMEBUFFER&&(u[i.FRAMEBUFFER]=ne),L===i.FRAMEBUFFER&&(u[i.DRAW_FRAMEBUFFER]=ne),!0):!1}function Me(L,ne){let se=f,fe=!1;if(L){se=d.get(ne),se===void 0&&(se=[],d.set(ne,se));let K=L.textures;if(se.length!==K.length||se[0]!==i.COLOR_ATTACHMENT0){for(let Y=0,ge=K.length;Y<ge;Y++)se[Y]=i.COLOR_ATTACHMENT0+Y;se.length=K.length,fe=!0}}else se[0]!==i.BACK&&(se[0]=i.BACK,fe=!0);fe&&i.drawBuffers(se)}function Ye(L){return y!==L?(i.useProgram(L),y=L,!0):!1}let kt={[is]:i.FUNC_ADD,[Pf]:i.FUNC_SUBTRACT,[If]:i.FUNC_REVERSE_SUBTRACT};kt[Lf]=i.MIN,kt[Df]=i.MAX;let R={[Uf]:i.ZERO,[Nf]:i.ONE,[kf]:i.SRC_COLOR,[Co]:i.SRC_ALPHA,[Vf]:i.SRC_ALPHA_SATURATE,[zf]:i.DST_COLOR,[Of]:i.DST_ALPHA,[Ff]:i.ONE_MINUS_SRC_COLOR,[Ao]:i.ONE_MINUS_SRC_ALPHA,[Hf]:i.ONE_MINUS_DST_COLOR,[Bf]:i.ONE_MINUS_DST_ALPHA,[Gf]:i.CONSTANT_COLOR,[Wf]:i.ONE_MINUS_CONSTANT_COLOR,[qf]:i.CONSTANT_ALPHA,[Xf]:i.ONE_MINUS_CONSTANT_ALPHA};function bt(L,ne,se,fe,K,Y,ge,Be,ft,nt){if(L===Fi){g===!0&&(ue(i.BLEND),g=!1);return}if(g===!1&&(J(i.BLEND),g=!0),L!==Rf){if(L!==m||nt!==M){if((p!==is||x!==is)&&(i.blendEquation(i.FUNC_ADD),p=is,x=is),nt)switch(L){case Ss:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Nh:i.blendFunc(i.ONE,i.ONE);break;case kh:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case Fh:i.blendFuncSeparate(i.DST_COLOR,i.ONE_MINUS_SRC_ALPHA,i.ZERO,i.ONE);break;default:console.error("THREE.WebGLState: Invalid blending: ",L);break}else switch(L){case Ss:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Nh:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE,i.ONE,i.ONE);break;case kh:console.error("THREE.WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Fh:console.error("THREE.WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:console.error("THREE.WebGLState: Invalid blending: ",L);break}E=null,S=null,_=null,w=null,A.set(0,0,0),I=0,m=L,M=nt}return}K=K||ne,Y=Y||se,ge=ge||fe,(ne!==p||K!==x)&&(i.blendEquationSeparate(kt[ne],kt[K]),p=ne,x=K),(se!==E||fe!==S||Y!==_||ge!==w)&&(i.blendFuncSeparate(R[se],R[fe],R[Y],R[ge]),E=se,S=fe,_=Y,w=ge),(Be.equals(A)===!1||ft!==I)&&(i.blendColor(Be.r,Be.g,Be.b,ft),A.copy(Be),I=ft),m=L,M=!1}function ze(L,ne){L.side===Hn?ue(i.CULL_FACE):J(i.CULL_FACE);let se=L.side===en;ne&&(se=!se),De(se),L.blending===Ss&&L.transparent===!1?bt(Fi):bt(L.blending,L.blendEquation,L.blendSrc,L.blendDst,L.blendEquationAlpha,L.blendSrcAlpha,L.blendDstAlpha,L.blendColor,L.blendAlpha,L.premultipliedAlpha),a.setFunc(L.depthFunc),a.setTest(L.depthTest),a.setMask(L.depthWrite),r.setMask(L.colorWrite);let fe=L.stencilWrite;o.setTest(fe),fe&&(o.setMask(L.stencilWriteMask),o.setFunc(L.stencilFunc,L.stencilRef,L.stencilFuncMask),o.setOp(L.stencilFail,L.stencilZFail,L.stencilZPass)),xe(L.polygonOffset,L.polygonOffsetFactor,L.polygonOffsetUnits),L.alphaToCoverage===!0?J(i.SAMPLE_ALPHA_TO_COVERAGE):ue(i.SAMPLE_ALPHA_TO_COVERAGE)}function De(L){b!==L&&(L?i.frontFace(i.CW):i.frontFace(i.CCW),b=L)}function ye(L){L!==Cf?(J(i.CULL_FACE),L!==P&&(L===Dh?i.cullFace(i.BACK):L===Af?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):ue(i.CULL_FACE),P=L}function Mt(L){L!==k&&(W&&i.lineWidth(L),k=L)}function xe(L,ne,se){L?(J(i.POLYGON_OFFSET_FILL),(O!==ne||H!==se)&&(i.polygonOffset(ne,se),O=ne,H=se)):ue(i.POLYGON_OFFSET_FILL)}function We(L){L?J(i.SCISSOR_TEST):ue(i.SCISSOR_TEST)}function Xt(L){L===void 0&&(L=i.TEXTURE0+$-1),re!==L&&(i.activeTexture(L),re=L)}function Rt(L,ne,se){se===void 0&&(re===null?se=i.TEXTURE0+$-1:se=re);let fe=he[se];fe===void 0&&(fe={type:void 0,texture:void 0},he[se]=fe),(fe.type!==L||fe.texture!==ne)&&(re!==se&&(i.activeTexture(se),re=se),i.bindTexture(L,ne||X[L]),fe.type=L,fe.texture=ne)}function C(){let L=he[re];L!==void 0&&L.type!==void 0&&(i.bindTexture(L.type,null),L.type=void 0,L.texture=void 0)}function v(){try{i.compressedTexImage2D(...arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function F(){try{i.compressedTexImage3D(...arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function q(){try{i.texSubImage2D(...arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function Z(){try{i.texSubImage3D(...arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function G(){try{i.compressedTexSubImage2D(...arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function Ee(){try{i.compressedTexSubImage3D(...arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function ie(){try{i.texStorage2D(...arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function _e(){try{i.texStorage3D(...arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function Se(){try{i.texImage2D(...arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function te(){try{i.texImage3D(...arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function le(L){ot.equals(L)===!1&&(i.scissor(L.x,L.y,L.z,L.w),ot.copy(L))}function Ie(L){ct.equals(L)===!1&&(i.viewport(L.x,L.y,L.z,L.w),ct.copy(L))}function Te(L,ne){let se=l.get(ne);se===void 0&&(se=new WeakMap,l.set(ne,se));let fe=se.get(L);fe===void 0&&(fe=i.getUniformBlockIndex(ne,L.name),se.set(L,fe))}function oe(L,ne){let fe=l.get(ne).get(L);c.get(ne)!==fe&&(i.uniformBlockBinding(ne,fe,L.__bindingPointIndex),c.set(ne,fe))}function Ge(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),a.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),h={},re=null,he={},u={},d=new WeakMap,f=[],y=null,g=!1,m=null,p=null,E=null,S=null,x=null,_=null,w=null,A=new ve(0,0,0),I=0,M=!1,b=null,P=null,k=null,O=null,H=null,ot.set(0,0,i.canvas.width,i.canvas.height),ct.set(0,0,i.canvas.width,i.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:J,disable:ue,bindFramebuffer:Pe,drawBuffers:Me,useProgram:Ye,setBlending:bt,setMaterial:ze,setFlipSided:De,setCullFace:ye,setLineWidth:Mt,setPolygonOffset:xe,setScissorTest:We,activeTexture:Xt,bindTexture:Rt,unbindTexture:C,compressedTexImage2D:v,compressedTexImage3D:F,texImage2D:Se,texImage3D:te,updateUBOMapping:Te,uniformBlockBinding:oe,texStorage2D:ie,texStorage3D:_e,texSubImage2D:q,texSubImage3D:Z,compressedTexSubImage2D:G,compressedTexSubImage3D:Ee,scissor:le,viewport:Ie,reset:Ge}}function E_(i,e,t,n,s,r,a){let o=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),l=new qe,h=new WeakMap,u,d=new WeakMap,f=!1;try{f=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function y(C,v){return f?new OffscreenCanvas(C,v):Yr("canvas")}function g(C,v,F){let q=1,Z=Rt(C);if((Z.width>F||Z.height>F)&&(q=F/Math.max(Z.width,Z.height)),q<1)if(typeof HTMLImageElement<"u"&&C instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&C instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&C instanceof ImageBitmap||typeof VideoFrame<"u"&&C instanceof VideoFrame){let G=Math.floor(q*Z.width),Ee=Math.floor(q*Z.height);u===void 0&&(u=y(G,Ee));let ie=v?y(G,Ee):u;return ie.width=G,ie.height=Ee,ie.getContext("2d").drawImage(C,0,0,G,Ee),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+Z.width+"x"+Z.height+") to ("+G+"x"+Ee+")."),ie}else return"data"in C&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+Z.width+"x"+Z.height+")."),C;return C}function m(C){return C.generateMipmaps}function p(C){i.generateMipmap(C)}function E(C){return C.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:C.isWebGL3DRenderTarget?i.TEXTURE_3D:C.isWebGLArrayRenderTarget||C.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function S(C,v,F,q,Z=!1){if(C!==null){if(i[C]!==void 0)return i[C];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+C+"'")}let G=v;if(v===i.RED&&(F===i.FLOAT&&(G=i.R32F),F===i.HALF_FLOAT&&(G=i.R16F),F===i.UNSIGNED_BYTE&&(G=i.R8)),v===i.RED_INTEGER&&(F===i.UNSIGNED_BYTE&&(G=i.R8UI),F===i.UNSIGNED_SHORT&&(G=i.R16UI),F===i.UNSIGNED_INT&&(G=i.R32UI),F===i.BYTE&&(G=i.R8I),F===i.SHORT&&(G=i.R16I),F===i.INT&&(G=i.R32I)),v===i.RG&&(F===i.FLOAT&&(G=i.RG32F),F===i.HALF_FLOAT&&(G=i.RG16F),F===i.UNSIGNED_BYTE&&(G=i.RG8)),v===i.RG_INTEGER&&(F===i.UNSIGNED_BYTE&&(G=i.RG8UI),F===i.UNSIGNED_SHORT&&(G=i.RG16UI),F===i.UNSIGNED_INT&&(G=i.RG32UI),F===i.BYTE&&(G=i.RG8I),F===i.SHORT&&(G=i.RG16I),F===i.INT&&(G=i.RG32I)),v===i.RGB_INTEGER&&(F===i.UNSIGNED_BYTE&&(G=i.RGB8UI),F===i.UNSIGNED_SHORT&&(G=i.RGB16UI),F===i.UNSIGNED_INT&&(G=i.RGB32UI),F===i.BYTE&&(G=i.RGB8I),F===i.SHORT&&(G=i.RGB16I),F===i.INT&&(G=i.RGB32I)),v===i.RGBA_INTEGER&&(F===i.UNSIGNED_BYTE&&(G=i.RGBA8UI),F===i.UNSIGNED_SHORT&&(G=i.RGBA16UI),F===i.UNSIGNED_INT&&(G=i.RGBA32UI),F===i.BYTE&&(G=i.RGBA8I),F===i.SHORT&&(G=i.RGBA16I),F===i.INT&&(G=i.RGBA32I)),v===i.RGB&&(F===i.UNSIGNED_INT_5_9_9_9_REV&&(G=i.RGB9_E5),F===i.UNSIGNED_INT_10F_11F_11F_REV&&(G=i.R11F_G11F_B10F)),v===i.RGBA){let Ee=Z?Xr:Qe.getTransfer(q);F===i.FLOAT&&(G=i.RGBA32F),F===i.HALF_FLOAT&&(G=i.RGBA16F),F===i.UNSIGNED_BYTE&&(G=Ee===rt?i.SRGB8_ALPHA8:i.RGBA8),F===i.UNSIGNED_SHORT_4_4_4_4&&(G=i.RGBA4),F===i.UNSIGNED_SHORT_5_5_5_1&&(G=i.RGB5_A1)}return(G===i.R16F||G===i.R32F||G===i.RG16F||G===i.RG32F||G===i.RGBA16F||G===i.RGBA32F)&&e.get("EXT_color_buffer_float"),G}function x(C,v){let F;return C?v===null||v===ls||v===xr?F=i.DEPTH24_STENCIL8:v===ci?F=i.DEPTH32F_STENCIL8:v===gr&&(F=i.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):v===null||v===ls||v===xr?F=i.DEPTH_COMPONENT24:v===ci?F=i.DEPTH_COMPONENT32F:v===gr&&(F=i.DEPTH_COMPONENT16),F}function _(C,v){return m(C)===!0||C.isFramebufferTexture&&C.minFilter!==an&&C.minFilter!==ii?Math.log2(Math.max(v.width,v.height))+1:C.mipmaps!==void 0&&C.mipmaps.length>0?C.mipmaps.length:C.isCompressedTexture&&Array.isArray(C.image)?v.mipmaps.length:1}function w(C){let v=C.target;v.removeEventListener("dispose",w),I(v),v.isVideoTexture&&h.delete(v)}function A(C){let v=C.target;v.removeEventListener("dispose",A),b(v)}function I(C){let v=n.get(C);if(v.__webglInit===void 0)return;let F=C.source,q=d.get(F);if(q){let Z=q[v.__cacheKey];Z.usedTimes--,Z.usedTimes===0&&M(C),Object.keys(q).length===0&&d.delete(F)}n.remove(C)}function M(C){let v=n.get(C);i.deleteTexture(v.__webglTexture);let F=C.source,q=d.get(F);delete q[v.__cacheKey],a.memory.textures--}function b(C){let v=n.get(C);if(C.depthTexture&&(C.depthTexture.dispose(),n.remove(C.depthTexture)),C.isWebGLCubeRenderTarget)for(let q=0;q<6;q++){if(Array.isArray(v.__webglFramebuffer[q]))for(let Z=0;Z<v.__webglFramebuffer[q].length;Z++)i.deleteFramebuffer(v.__webglFramebuffer[q][Z]);else i.deleteFramebuffer(v.__webglFramebuffer[q]);v.__webglDepthbuffer&&i.deleteRenderbuffer(v.__webglDepthbuffer[q])}else{if(Array.isArray(v.__webglFramebuffer))for(let q=0;q<v.__webglFramebuffer.length;q++)i.deleteFramebuffer(v.__webglFramebuffer[q]);else i.deleteFramebuffer(v.__webglFramebuffer);if(v.__webglDepthbuffer&&i.deleteRenderbuffer(v.__webglDepthbuffer),v.__webglMultisampledFramebuffer&&i.deleteFramebuffer(v.__webglMultisampledFramebuffer),v.__webglColorRenderbuffer)for(let q=0;q<v.__webglColorRenderbuffer.length;q++)v.__webglColorRenderbuffer[q]&&i.deleteRenderbuffer(v.__webglColorRenderbuffer[q]);v.__webglDepthRenderbuffer&&i.deleteRenderbuffer(v.__webglDepthRenderbuffer)}let F=C.textures;for(let q=0,Z=F.length;q<Z;q++){let G=n.get(F[q]);G.__webglTexture&&(i.deleteTexture(G.__webglTexture),a.memory.textures--),n.remove(F[q])}n.remove(C)}let P=0;function k(){P=0}function O(){let C=P;return C>=s.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+C+" texture units while this GPU supports only "+s.maxTextures),P+=1,C}function H(C){let v=[];return v.push(C.wrapS),v.push(C.wrapT),v.push(C.wrapR||0),v.push(C.magFilter),v.push(C.minFilter),v.push(C.anisotropy),v.push(C.internalFormat),v.push(C.format),v.push(C.type),v.push(C.generateMipmaps),v.push(C.premultiplyAlpha),v.push(C.flipY),v.push(C.unpackAlignment),v.push(C.colorSpace),v.join()}function $(C,v){let F=n.get(C);if(C.isVideoTexture&&We(C),C.isRenderTargetTexture===!1&&C.isExternalTexture!==!0&&C.version>0&&F.__version!==C.version){let q=C.image;if(q===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(q.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{X(F,C,v);return}}else C.isExternalTexture&&(F.__webglTexture=C.sourceTexture?C.sourceTexture:null);t.bindTexture(i.TEXTURE_2D,F.__webglTexture,i.TEXTURE0+v)}function W(C,v){let F=n.get(C);if(C.isRenderTargetTexture===!1&&C.version>0&&F.__version!==C.version){X(F,C,v);return}t.bindTexture(i.TEXTURE_2D_ARRAY,F.__webglTexture,i.TEXTURE0+v)}function ee(C,v){let F=n.get(C);if(C.isRenderTargetTexture===!1&&C.version>0&&F.__version!==C.version){X(F,C,v);return}t.bindTexture(i.TEXTURE_3D,F.__webglTexture,i.TEXTURE0+v)}function V(C,v){let F=n.get(C);if(C.version>0&&F.__version!==C.version){J(F,C,v);return}t.bindTexture(i.TEXTURE_CUBE_MAP,F.__webglTexture,i.TEXTURE0+v)}let re={[ss]:i.REPEAT,[ns]:i.CLAMP_TO_EDGE,[Ro]:i.MIRRORED_REPEAT},he={[an]:i.NEAREST,[np]:i.NEAREST_MIPMAP_NEAREST,[pa]:i.NEAREST_MIPMAP_LINEAR,[ii]:i.LINEAR,[rc]:i.LINEAR_MIPMAP_NEAREST,[cs]:i.LINEAR_MIPMAP_LINEAR},be={[ap]:i.NEVER,[dp]:i.ALWAYS,[op]:i.LESS,[Xh]:i.LEQUAL,[cp]:i.EQUAL,[up]:i.GEQUAL,[lp]:i.GREATER,[hp]:i.NOTEQUAL};function Ve(C,v){if(v.type===ci&&e.has("OES_texture_float_linear")===!1&&(v.magFilter===ii||v.magFilter===rc||v.magFilter===pa||v.magFilter===cs||v.minFilter===ii||v.minFilter===rc||v.minFilter===pa||v.minFilter===cs)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(C,i.TEXTURE_WRAP_S,re[v.wrapS]),i.texParameteri(C,i.TEXTURE_WRAP_T,re[v.wrapT]),(C===i.TEXTURE_3D||C===i.TEXTURE_2D_ARRAY)&&i.texParameteri(C,i.TEXTURE_WRAP_R,re[v.wrapR]),i.texParameteri(C,i.TEXTURE_MAG_FILTER,he[v.magFilter]),i.texParameteri(C,i.TEXTURE_MIN_FILTER,he[v.minFilter]),v.compareFunction&&(i.texParameteri(C,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(C,i.TEXTURE_COMPARE_FUNC,be[v.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(v.magFilter===an||v.minFilter!==pa&&v.minFilter!==cs||v.type===ci&&e.has("OES_texture_float_linear")===!1)return;if(v.anisotropy>1||n.get(v).__currentAnisotropy){let F=e.get("EXT_texture_filter_anisotropic");i.texParameterf(C,F.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(v.anisotropy,s.getMaxAnisotropy())),n.get(v).__currentAnisotropy=v.anisotropy}}}function ot(C,v){let F=!1;C.__webglInit===void 0&&(C.__webglInit=!0,v.addEventListener("dispose",w));let q=v.source,Z=d.get(q);Z===void 0&&(Z={},d.set(q,Z));let G=H(v);if(G!==C.__cacheKey){Z[G]===void 0&&(Z[G]={texture:i.createTexture(),usedTimes:0},a.memory.textures++,F=!0),Z[G].usedTimes++;let Ee=Z[C.__cacheKey];Ee!==void 0&&(Z[C.__cacheKey].usedTimes--,Ee.usedTimes===0&&M(v)),C.__cacheKey=G,C.__webglTexture=Z[G].texture}return F}function ct(C,v,F){return Math.floor(Math.floor(C/F)/v)}function et(C,v,F,q){let G=C.updateRanges;if(G.length===0)t.texSubImage2D(i.TEXTURE_2D,0,0,0,v.width,v.height,F,q,v.data);else{G.sort((te,le)=>te.start-le.start);let Ee=0;for(let te=1;te<G.length;te++){let le=G[Ee],Ie=G[te],Te=le.start+le.count,oe=ct(Ie.start,v.width,4),Ge=ct(le.start,v.width,4);Ie.start<=Te+1&&oe===Ge&&ct(Ie.start+Ie.count-1,v.width,4)===oe?le.count=Math.max(le.count,Ie.start+Ie.count-le.start):(++Ee,G[Ee]=Ie)}G.length=Ee+1;let ie=i.getParameter(i.UNPACK_ROW_LENGTH),_e=i.getParameter(i.UNPACK_SKIP_PIXELS),Se=i.getParameter(i.UNPACK_SKIP_ROWS);i.pixelStorei(i.UNPACK_ROW_LENGTH,v.width);for(let te=0,le=G.length;te<le;te++){let Ie=G[te],Te=Math.floor(Ie.start/4),oe=Math.ceil(Ie.count/4),Ge=Te%v.width,L=Math.floor(Te/v.width),ne=oe,se=1;i.pixelStorei(i.UNPACK_SKIP_PIXELS,Ge),i.pixelStorei(i.UNPACK_SKIP_ROWS,L),t.texSubImage2D(i.TEXTURE_2D,0,Ge,L,ne,se,F,q,v.data)}C.clearUpdateRanges(),i.pixelStorei(i.UNPACK_ROW_LENGTH,ie),i.pixelStorei(i.UNPACK_SKIP_PIXELS,_e),i.pixelStorei(i.UNPACK_SKIP_ROWS,Se)}}function X(C,v,F){let q=i.TEXTURE_2D;(v.isDataArrayTexture||v.isCompressedArrayTexture)&&(q=i.TEXTURE_2D_ARRAY),v.isData3DTexture&&(q=i.TEXTURE_3D);let Z=ot(C,v),G=v.source;t.bindTexture(q,C.__webglTexture,i.TEXTURE0+F);let Ee=n.get(G);if(G.version!==Ee.__version||Z===!0){t.activeTexture(i.TEXTURE0+F);let ie=Qe.getPrimaries(Qe.workingColorSpace),_e=v.colorSpace===Bi?null:Qe.getPrimaries(v.colorSpace),Se=v.colorSpace===Bi||ie===_e?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,v.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,v.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,v.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Se);let te=g(v.image,!1,s.maxTextureSize);te=Xt(v,te);let le=r.convert(v.format,v.colorSpace),Ie=r.convert(v.type),Te=S(v.internalFormat,le,Ie,v.colorSpace,v.isVideoTexture);Ve(q,v);let oe,Ge=v.mipmaps,L=v.isVideoTexture!==!0,ne=Ee.__version===void 0||Z===!0,se=G.dataReady,fe=_(v,te);if(v.isDepthTexture)Te=x(v.format===vr,v.type),ne&&(L?t.texStorage2D(i.TEXTURE_2D,1,Te,te.width,te.height):t.texImage2D(i.TEXTURE_2D,0,Te,te.width,te.height,0,le,Ie,null));else if(v.isDataTexture)if(Ge.length>0){L&&ne&&t.texStorage2D(i.TEXTURE_2D,fe,Te,Ge[0].width,Ge[0].height);for(let K=0,Y=Ge.length;K<Y;K++)oe=Ge[K],L?se&&t.texSubImage2D(i.TEXTURE_2D,K,0,0,oe.width,oe.height,le,Ie,oe.data):t.texImage2D(i.TEXTURE_2D,K,Te,oe.width,oe.height,0,le,Ie,oe.data);v.generateMipmaps=!1}else L?(ne&&t.texStorage2D(i.TEXTURE_2D,fe,Te,te.width,te.height),se&&et(v,te,le,Ie)):t.texImage2D(i.TEXTURE_2D,0,Te,te.width,te.height,0,le,Ie,te.data);else if(v.isCompressedTexture)if(v.isCompressedArrayTexture){L&&ne&&t.texStorage3D(i.TEXTURE_2D_ARRAY,fe,Te,Ge[0].width,Ge[0].height,te.depth);for(let K=0,Y=Ge.length;K<Y;K++)if(oe=Ge[K],v.format!==Vn)if(le!==null)if(L){if(se)if(v.layerUpdates.size>0){let ge=Kh(oe.width,oe.height,v.format,v.type);for(let Be of v.layerUpdates){let ft=oe.data.subarray(Be*ge/oe.data.BYTES_PER_ELEMENT,(Be+1)*ge/oe.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,K,0,0,Be,oe.width,oe.height,1,le,ft)}v.clearLayerUpdates()}else t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,K,0,0,0,oe.width,oe.height,te.depth,le,oe.data)}else t.compressedTexImage3D(i.TEXTURE_2D_ARRAY,K,Te,oe.width,oe.height,te.depth,0,oe.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else L?se&&t.texSubImage3D(i.TEXTURE_2D_ARRAY,K,0,0,0,oe.width,oe.height,te.depth,le,Ie,oe.data):t.texImage3D(i.TEXTURE_2D_ARRAY,K,Te,oe.width,oe.height,te.depth,0,le,Ie,oe.data)}else{L&&ne&&t.texStorage2D(i.TEXTURE_2D,fe,Te,Ge[0].width,Ge[0].height);for(let K=0,Y=Ge.length;K<Y;K++)oe=Ge[K],v.format!==Vn?le!==null?L?se&&t.compressedTexSubImage2D(i.TEXTURE_2D,K,0,0,oe.width,oe.height,le,oe.data):t.compressedTexImage2D(i.TEXTURE_2D,K,Te,oe.width,oe.height,0,oe.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):L?se&&t.texSubImage2D(i.TEXTURE_2D,K,0,0,oe.width,oe.height,le,Ie,oe.data):t.texImage2D(i.TEXTURE_2D,K,Te,oe.width,oe.height,0,le,Ie,oe.data)}else if(v.isDataArrayTexture)if(L){if(ne&&t.texStorage3D(i.TEXTURE_2D_ARRAY,fe,Te,te.width,te.height,te.depth),se)if(v.layerUpdates.size>0){let K=Kh(te.width,te.height,v.format,v.type);for(let Y of v.layerUpdates){let ge=te.data.subarray(Y*K/te.data.BYTES_PER_ELEMENT,(Y+1)*K/te.data.BYTES_PER_ELEMENT);t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,Y,te.width,te.height,1,le,Ie,ge)}v.clearLayerUpdates()}else t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,te.width,te.height,te.depth,le,Ie,te.data)}else t.texImage3D(i.TEXTURE_2D_ARRAY,0,Te,te.width,te.height,te.depth,0,le,Ie,te.data);else if(v.isData3DTexture)L?(ne&&t.texStorage3D(i.TEXTURE_3D,fe,Te,te.width,te.height,te.depth),se&&t.texSubImage3D(i.TEXTURE_3D,0,0,0,0,te.width,te.height,te.depth,le,Ie,te.data)):t.texImage3D(i.TEXTURE_3D,0,Te,te.width,te.height,te.depth,0,le,Ie,te.data);else if(v.isFramebufferTexture){if(ne)if(L)t.texStorage2D(i.TEXTURE_2D,fe,Te,te.width,te.height);else{let K=te.width,Y=te.height;for(let ge=0;ge<fe;ge++)t.texImage2D(i.TEXTURE_2D,ge,Te,K,Y,0,le,Ie,null),K>>=1,Y>>=1}}else if(Ge.length>0){if(L&&ne){let K=Rt(Ge[0]);t.texStorage2D(i.TEXTURE_2D,fe,Te,K.width,K.height)}for(let K=0,Y=Ge.length;K<Y;K++)oe=Ge[K],L?se&&t.texSubImage2D(i.TEXTURE_2D,K,0,0,le,Ie,oe):t.texImage2D(i.TEXTURE_2D,K,Te,le,Ie,oe);v.generateMipmaps=!1}else if(L){if(ne){let K=Rt(te);t.texStorage2D(i.TEXTURE_2D,fe,Te,K.width,K.height)}se&&t.texSubImage2D(i.TEXTURE_2D,0,0,0,le,Ie,te)}else t.texImage2D(i.TEXTURE_2D,0,Te,le,Ie,te);m(v)&&p(q),Ee.__version=G.version,v.onUpdate&&v.onUpdate(v)}C.__version=v.version}function J(C,v,F){if(v.image.length!==6)return;let q=ot(C,v),Z=v.source;t.bindTexture(i.TEXTURE_CUBE_MAP,C.__webglTexture,i.TEXTURE0+F);let G=n.get(Z);if(Z.version!==G.__version||q===!0){t.activeTexture(i.TEXTURE0+F);let Ee=Qe.getPrimaries(Qe.workingColorSpace),ie=v.colorSpace===Bi?null:Qe.getPrimaries(v.colorSpace),_e=v.colorSpace===Bi||Ee===ie?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,v.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,v.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,v.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,_e);let Se=v.isCompressedTexture||v.image[0].isCompressedTexture,te=v.image[0]&&v.image[0].isDataTexture,le=[];for(let Y=0;Y<6;Y++)!Se&&!te?le[Y]=g(v.image[Y],!0,s.maxCubemapSize):le[Y]=te?v.image[Y].image:v.image[Y],le[Y]=Xt(v,le[Y]);let Ie=le[0],Te=r.convert(v.format,v.colorSpace),oe=r.convert(v.type),Ge=S(v.internalFormat,Te,oe,v.colorSpace),L=v.isVideoTexture!==!0,ne=G.__version===void 0||q===!0,se=Z.dataReady,fe=_(v,Ie);Ve(i.TEXTURE_CUBE_MAP,v);let K;if(Se){L&&ne&&t.texStorage2D(i.TEXTURE_CUBE_MAP,fe,Ge,Ie.width,Ie.height);for(let Y=0;Y<6;Y++){K=le[Y].mipmaps;for(let ge=0;ge<K.length;ge++){let Be=K[ge];v.format!==Vn?Te!==null?L?se&&t.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Y,ge,0,0,Be.width,Be.height,Te,Be.data):t.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Y,ge,Ge,Be.width,Be.height,0,Be.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):L?se&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Y,ge,0,0,Be.width,Be.height,Te,oe,Be.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Y,ge,Ge,Be.width,Be.height,0,Te,oe,Be.data)}}}else{if(K=v.mipmaps,L&&ne){K.length>0&&fe++;let Y=Rt(le[0]);t.texStorage2D(i.TEXTURE_CUBE_MAP,fe,Ge,Y.width,Y.height)}for(let Y=0;Y<6;Y++)if(te){L?se&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Y,0,0,0,le[Y].width,le[Y].height,Te,oe,le[Y].data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Y,0,Ge,le[Y].width,le[Y].height,0,Te,oe,le[Y].data);for(let ge=0;ge<K.length;ge++){let ft=K[ge].image[Y].image;L?se&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Y,ge+1,0,0,ft.width,ft.height,Te,oe,ft.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Y,ge+1,Ge,ft.width,ft.height,0,Te,oe,ft.data)}}else{L?se&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Y,0,0,0,Te,oe,le[Y]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Y,0,Ge,Te,oe,le[Y]);for(let ge=0;ge<K.length;ge++){let Be=K[ge];L?se&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Y,ge+1,0,0,Te,oe,Be.image[Y]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Y,ge+1,Ge,Te,oe,Be.image[Y])}}}m(v)&&p(i.TEXTURE_CUBE_MAP),G.__version=Z.version,v.onUpdate&&v.onUpdate(v)}C.__version=v.version}function ue(C,v,F,q,Z,G){let Ee=r.convert(F.format,F.colorSpace),ie=r.convert(F.type),_e=S(F.internalFormat,Ee,ie,F.colorSpace),Se=n.get(v),te=n.get(F);if(te.__renderTarget=v,!Se.__hasExternalTextures){let le=Math.max(1,v.width>>G),Ie=Math.max(1,v.height>>G);Z===i.TEXTURE_3D||Z===i.TEXTURE_2D_ARRAY?t.texImage3D(Z,G,_e,le,Ie,v.depth,0,Ee,ie,null):t.texImage2D(Z,G,_e,le,Ie,0,Ee,ie,null)}t.bindFramebuffer(i.FRAMEBUFFER,C),xe(v)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,q,Z,te.__webglTexture,0,Mt(v)):(Z===i.TEXTURE_2D||Z>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&Z<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,q,Z,te.__webglTexture,G),t.bindFramebuffer(i.FRAMEBUFFER,null)}function Pe(C,v,F){if(i.bindRenderbuffer(i.RENDERBUFFER,C),v.depthBuffer){let q=v.depthTexture,Z=q&&q.isDepthTexture?q.type:null,G=x(v.stencilBuffer,Z),Ee=v.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ie=Mt(v);xe(v)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,ie,G,v.width,v.height):F?i.renderbufferStorageMultisample(i.RENDERBUFFER,ie,G,v.width,v.height):i.renderbufferStorage(i.RENDERBUFFER,G,v.width,v.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,Ee,i.RENDERBUFFER,C)}else{let q=v.textures;for(let Z=0;Z<q.length;Z++){let G=q[Z],Ee=r.convert(G.format,G.colorSpace),ie=r.convert(G.type),_e=S(G.internalFormat,Ee,ie,G.colorSpace),Se=Mt(v);F&&xe(v)===!1?i.renderbufferStorageMultisample(i.RENDERBUFFER,Se,_e,v.width,v.height):xe(v)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Se,_e,v.width,v.height):i.renderbufferStorage(i.RENDERBUFFER,_e,v.width,v.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function Me(C,v){if(v&&v.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(t.bindFramebuffer(i.FRAMEBUFFER,C),!(v.depthTexture&&v.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");let q=n.get(v.depthTexture);q.__renderTarget=v,(!q.__webglTexture||v.depthTexture.image.width!==v.width||v.depthTexture.image.height!==v.height)&&(v.depthTexture.image.width=v.width,v.depthTexture.image.height=v.height,v.depthTexture.needsUpdate=!0),$(v.depthTexture,0);let Z=q.__webglTexture,G=Mt(v);if(v.depthTexture.format===cr)xe(v)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,Z,0,G):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,Z,0);else if(v.depthTexture.format===vr)xe(v)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,Z,0,G):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,Z,0);else throw new Error("Unknown depthTexture format")}function Ye(C){let v=n.get(C),F=C.isWebGLCubeRenderTarget===!0;if(v.__boundDepthTexture!==C.depthTexture){let q=C.depthTexture;if(v.__depthDisposeCallback&&v.__depthDisposeCallback(),q){let Z=()=>{delete v.__boundDepthTexture,delete v.__depthDisposeCallback,q.removeEventListener("dispose",Z)};q.addEventListener("dispose",Z),v.__depthDisposeCallback=Z}v.__boundDepthTexture=q}if(C.depthTexture&&!v.__autoAllocateDepthBuffer){if(F)throw new Error("target.depthTexture not supported in Cube render targets");let q=C.texture.mipmaps;q&&q.length>0?Me(v.__webglFramebuffer[0],C):Me(v.__webglFramebuffer,C)}else if(F){v.__webglDepthbuffer=[];for(let q=0;q<6;q++)if(t.bindFramebuffer(i.FRAMEBUFFER,v.__webglFramebuffer[q]),v.__webglDepthbuffer[q]===void 0)v.__webglDepthbuffer[q]=i.createRenderbuffer(),Pe(v.__webglDepthbuffer[q],C,!1);else{let Z=C.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,G=v.__webglDepthbuffer[q];i.bindRenderbuffer(i.RENDERBUFFER,G),i.framebufferRenderbuffer(i.FRAMEBUFFER,Z,i.RENDERBUFFER,G)}}else{let q=C.texture.mipmaps;if(q&&q.length>0?t.bindFramebuffer(i.FRAMEBUFFER,v.__webglFramebuffer[0]):t.bindFramebuffer(i.FRAMEBUFFER,v.__webglFramebuffer),v.__webglDepthbuffer===void 0)v.__webglDepthbuffer=i.createRenderbuffer(),Pe(v.__webglDepthbuffer,C,!1);else{let Z=C.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,G=v.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,G),i.framebufferRenderbuffer(i.FRAMEBUFFER,Z,i.RENDERBUFFER,G)}}t.bindFramebuffer(i.FRAMEBUFFER,null)}function kt(C,v,F){let q=n.get(C);v!==void 0&&ue(q.__webglFramebuffer,C,C.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),F!==void 0&&Ye(C)}function R(C){let v=C.texture,F=n.get(C),q=n.get(v);C.addEventListener("dispose",A);let Z=C.textures,G=C.isWebGLCubeRenderTarget===!0,Ee=Z.length>1;if(Ee||(q.__webglTexture===void 0&&(q.__webglTexture=i.createTexture()),q.__version=v.version,a.memory.textures++),G){F.__webglFramebuffer=[];for(let ie=0;ie<6;ie++)if(v.mipmaps&&v.mipmaps.length>0){F.__webglFramebuffer[ie]=[];for(let _e=0;_e<v.mipmaps.length;_e++)F.__webglFramebuffer[ie][_e]=i.createFramebuffer()}else F.__webglFramebuffer[ie]=i.createFramebuffer()}else{if(v.mipmaps&&v.mipmaps.length>0){F.__webglFramebuffer=[];for(let ie=0;ie<v.mipmaps.length;ie++)F.__webglFramebuffer[ie]=i.createFramebuffer()}else F.__webglFramebuffer=i.createFramebuffer();if(Ee)for(let ie=0,_e=Z.length;ie<_e;ie++){let Se=n.get(Z[ie]);Se.__webglTexture===void 0&&(Se.__webglTexture=i.createTexture(),a.memory.textures++)}if(C.samples>0&&xe(C)===!1){F.__webglMultisampledFramebuffer=i.createFramebuffer(),F.__webglColorRenderbuffer=[],t.bindFramebuffer(i.FRAMEBUFFER,F.__webglMultisampledFramebuffer);for(let ie=0;ie<Z.length;ie++){let _e=Z[ie];F.__webglColorRenderbuffer[ie]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,F.__webglColorRenderbuffer[ie]);let Se=r.convert(_e.format,_e.colorSpace),te=r.convert(_e.type),le=S(_e.internalFormat,Se,te,_e.colorSpace,C.isXRRenderTarget===!0),Ie=Mt(C);i.renderbufferStorageMultisample(i.RENDERBUFFER,Ie,le,C.width,C.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+ie,i.RENDERBUFFER,F.__webglColorRenderbuffer[ie])}i.bindRenderbuffer(i.RENDERBUFFER,null),C.depthBuffer&&(F.__webglDepthRenderbuffer=i.createRenderbuffer(),Pe(F.__webglDepthRenderbuffer,C,!0)),t.bindFramebuffer(i.FRAMEBUFFER,null)}}if(G){t.bindTexture(i.TEXTURE_CUBE_MAP,q.__webglTexture),Ve(i.TEXTURE_CUBE_MAP,v);for(let ie=0;ie<6;ie++)if(v.mipmaps&&v.mipmaps.length>0)for(let _e=0;_e<v.mipmaps.length;_e++)ue(F.__webglFramebuffer[ie][_e],C,v,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+ie,_e);else ue(F.__webglFramebuffer[ie],C,v,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+ie,0);m(v)&&p(i.TEXTURE_CUBE_MAP),t.unbindTexture()}else if(Ee){for(let ie=0,_e=Z.length;ie<_e;ie++){let Se=Z[ie],te=n.get(Se),le=i.TEXTURE_2D;(C.isWebGL3DRenderTarget||C.isWebGLArrayRenderTarget)&&(le=C.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(le,te.__webglTexture),Ve(le,Se),ue(F.__webglFramebuffer,C,Se,i.COLOR_ATTACHMENT0+ie,le,0),m(Se)&&p(le)}t.unbindTexture()}else{let ie=i.TEXTURE_2D;if((C.isWebGL3DRenderTarget||C.isWebGLArrayRenderTarget)&&(ie=C.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(ie,q.__webglTexture),Ve(ie,v),v.mipmaps&&v.mipmaps.length>0)for(let _e=0;_e<v.mipmaps.length;_e++)ue(F.__webglFramebuffer[_e],C,v,i.COLOR_ATTACHMENT0,ie,_e);else ue(F.__webglFramebuffer,C,v,i.COLOR_ATTACHMENT0,ie,0);m(v)&&p(ie),t.unbindTexture()}C.depthBuffer&&Ye(C)}function bt(C){let v=C.textures;for(let F=0,q=v.length;F<q;F++){let Z=v[F];if(m(Z)){let G=E(C),Ee=n.get(Z).__webglTexture;t.bindTexture(G,Ee),p(G),t.unbindTexture()}}}let ze=[],De=[];function ye(C){if(C.samples>0){if(xe(C)===!1){let v=C.textures,F=C.width,q=C.height,Z=i.COLOR_BUFFER_BIT,G=C.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,Ee=n.get(C),ie=v.length>1;if(ie)for(let Se=0;Se<v.length;Se++)t.bindFramebuffer(i.FRAMEBUFFER,Ee.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Se,i.RENDERBUFFER,null),t.bindFramebuffer(i.FRAMEBUFFER,Ee.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+Se,i.TEXTURE_2D,null,0);t.bindFramebuffer(i.READ_FRAMEBUFFER,Ee.__webglMultisampledFramebuffer);let _e=C.texture.mipmaps;_e&&_e.length>0?t.bindFramebuffer(i.DRAW_FRAMEBUFFER,Ee.__webglFramebuffer[0]):t.bindFramebuffer(i.DRAW_FRAMEBUFFER,Ee.__webglFramebuffer);for(let Se=0;Se<v.length;Se++){if(C.resolveDepthBuffer&&(C.depthBuffer&&(Z|=i.DEPTH_BUFFER_BIT),C.stencilBuffer&&C.resolveStencilBuffer&&(Z|=i.STENCIL_BUFFER_BIT)),ie){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,Ee.__webglColorRenderbuffer[Se]);let te=n.get(v[Se]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,te,0)}i.blitFramebuffer(0,0,F,q,0,0,F,q,Z,i.NEAREST),c===!0&&(ze.length=0,De.length=0,ze.push(i.COLOR_ATTACHMENT0+Se),C.depthBuffer&&C.resolveDepthBuffer===!1&&(ze.push(G),De.push(G),i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,De)),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,ze))}if(t.bindFramebuffer(i.READ_FRAMEBUFFER,null),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),ie)for(let Se=0;Se<v.length;Se++){t.bindFramebuffer(i.FRAMEBUFFER,Ee.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Se,i.RENDERBUFFER,Ee.__webglColorRenderbuffer[Se]);let te=n.get(v[Se]).__webglTexture;t.bindFramebuffer(i.FRAMEBUFFER,Ee.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+Se,i.TEXTURE_2D,te,0)}t.bindFramebuffer(i.DRAW_FRAMEBUFFER,Ee.__webglMultisampledFramebuffer)}else if(C.depthBuffer&&C.resolveDepthBuffer===!1&&c){let v=C.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[v])}}}function Mt(C){return Math.min(s.maxSamples,C.samples)}function xe(C){let v=n.get(C);return C.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&v.__useRenderToTexture!==!1}function We(C){let v=a.render.frame;h.get(C)!==v&&(h.set(C,v),C.update())}function Xt(C,v){let F=C.colorSpace,q=C.format,Z=C.type;return C.isCompressedTexture===!0||C.isVideoTexture===!0||F!==Es&&F!==Bi&&(Qe.getTransfer(F)===rt?(q!==Vn||Z!==oi)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",F)),v}function Rt(C){return typeof HTMLImageElement<"u"&&C instanceof HTMLImageElement?(l.width=C.naturalWidth||C.width,l.height=C.naturalHeight||C.height):typeof VideoFrame<"u"&&C instanceof VideoFrame?(l.width=C.displayWidth,l.height=C.displayHeight):(l.width=C.width,l.height=C.height),l}this.allocateTextureUnit=O,this.resetTextureUnits=k,this.setTexture2D=$,this.setTexture2DArray=W,this.setTexture3D=ee,this.setTextureCube=V,this.rebindTextures=kt,this.setupRenderTarget=R,this.updateRenderTargetMipmap=bt,this.updateMultisampleRenderTarget=ye,this.setupDepthRenderbuffer=Ye,this.setupFrameBufferTexture=ue,this.useMultisampledRTT=xe}function w_(i,e){function t(n,s=Bi){let r,a=Qe.getTransfer(s);if(n===oi)return i.UNSIGNED_BYTE;if(n===oc)return i.UNSIGNED_SHORT_4_4_4_4;if(n===cc)return i.UNSIGNED_SHORT_5_5_5_1;if(n===Hh)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===Vh)return i.UNSIGNED_INT_10F_11F_11F_REV;if(n===Bh)return i.BYTE;if(n===zh)return i.SHORT;if(n===gr)return i.UNSIGNED_SHORT;if(n===ac)return i.INT;if(n===ls)return i.UNSIGNED_INT;if(n===ci)return i.FLOAT;if(n===yr)return i.HALF_FLOAT;if(n===Gh)return i.ALPHA;if(n===Wh)return i.RGB;if(n===Vn)return i.RGBA;if(n===cr)return i.DEPTH_COMPONENT;if(n===vr)return i.DEPTH_STENCIL;if(n===lc)return i.RED;if(n===hc)return i.RED_INTEGER;if(n===qh)return i.RG;if(n===uc)return i.RG_INTEGER;if(n===dc)return i.RGBA_INTEGER;if(n===ma||n===ga||n===ya||n===xa)if(a===rt)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===ma)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===ga)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===ya)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===xa)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===ma)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===ga)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===ya)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===xa)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===fc||n===pc||n===mc||n===gc)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===fc)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===pc)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===mc)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===gc)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===yc||n===xc||n===vc)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(n===yc||n===xc)return a===rt?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===vc)return a===rt?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(n===_c||n===bc||n===Mc||n===Sc||n===Tc||n===Ec||n===wc||n===Cc||n===Ac||n===Rc||n===Pc||n===Ic||n===Lc||n===Dc)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(n===_c)return a===rt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===bc)return a===rt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===Mc)return a===rt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===Sc)return a===rt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===Tc)return a===rt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===Ec)return a===rt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===wc)return a===rt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===Cc)return a===rt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===Ac)return a===rt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===Rc)return a===rt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===Pc)return a===rt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===Ic)return a===rt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===Lc)return a===rt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===Dc)return a===rt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===Uc||n===Nc||n===kc)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(n===Uc)return a===rt?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===Nc)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===kc)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===Fc||n===Oc||n===Bc||n===zc)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(n===Fc)return r.COMPRESSED_RED_RGTC1_EXT;if(n===Oc)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===Bc)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===zc)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===xr?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:t}}var C_=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,A_=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,uu=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new sa(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new si({vertexShader:C_,fragmentShader:A_,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new Oe(new ln(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},du=class extends ki{constructor(e,t){super();let n=this,s=null,r=1,a=null,o="local-floor",c=1,l=null,h=null,u=null,d=null,f=null,y=null,g=typeof XRWebGLBinding<"u",m=new uu,p={},E=t.getContextAttributes(),S=null,x=null,_=[],w=[],A=new qe,I=null,M=new Ct;M.viewport=new Et;let b=new Ct;b.viewport=new Et;let P=[M,b],k=new Yo,O=null,H=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(X){let J=_[X];return J===void 0&&(J=new dr,_[X]=J),J.getTargetRaySpace()},this.getControllerGrip=function(X){let J=_[X];return J===void 0&&(J=new dr,_[X]=J),J.getGripSpace()},this.getHand=function(X){let J=_[X];return J===void 0&&(J=new dr,_[X]=J),J.getHandSpace()};function $(X){let J=w.indexOf(X.inputSource);if(J===-1)return;let ue=_[J];ue!==void 0&&(ue.update(X.inputSource,X.frame,l||a),ue.dispatchEvent({type:X.type,data:X.inputSource}))}function W(){s.removeEventListener("select",$),s.removeEventListener("selectstart",$),s.removeEventListener("selectend",$),s.removeEventListener("squeeze",$),s.removeEventListener("squeezestart",$),s.removeEventListener("squeezeend",$),s.removeEventListener("end",W),s.removeEventListener("inputsourceschange",ee);for(let X=0;X<_.length;X++){let J=w[X];J!==null&&(w[X]=null,_[X].disconnect(J))}O=null,H=null,m.reset();for(let X in p)delete p[X];e.setRenderTarget(S),f=null,d=null,u=null,s=null,x=null,et.stop(),n.isPresenting=!1,e.setPixelRatio(I),e.setSize(A.width,A.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(X){r=X,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(X){o=X,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||a},this.setReferenceSpace=function(X){l=X},this.getBaseLayer=function(){return d!==null?d:f},this.getBinding=function(){return u===null&&g&&(u=new XRWebGLBinding(s,t)),u},this.getFrame=function(){return y},this.getSession=function(){return s},this.setSession=async function(X){if(s=X,s!==null){if(S=e.getRenderTarget(),s.addEventListener("select",$),s.addEventListener("selectstart",$),s.addEventListener("selectend",$),s.addEventListener("squeeze",$),s.addEventListener("squeezestart",$),s.addEventListener("squeezeend",$),s.addEventListener("end",W),s.addEventListener("inputsourceschange",ee),E.xrCompatible!==!0&&await t.makeXRCompatible(),I=e.getPixelRatio(),e.getSize(A),g&&"createProjectionLayer"in XRWebGLBinding.prototype){let ue=null,Pe=null,Me=null;E.depth&&(Me=E.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,ue=E.stencil?vr:cr,Pe=E.stencil?xr:ls);let Ye={colorFormat:t.RGBA8,depthFormat:Me,scaleFactor:r};u=this.getBinding(),d=u.createProjectionLayer(Ye),s.updateRenderState({layers:[d]}),e.setPixelRatio(1),e.setSize(d.textureWidth,d.textureHeight,!1),x=new Sn(d.textureWidth,d.textureHeight,{format:Vn,type:oi,depthTexture:new ia(d.textureWidth,d.textureHeight,Pe,void 0,void 0,void 0,void 0,void 0,void 0,ue),stencilBuffer:E.stencil,colorSpace:e.outputColorSpace,samples:E.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1})}else{let ue={antialias:E.antialias,alpha:!0,depth:E.depth,stencil:E.stencil,framebufferScaleFactor:r};f=new XRWebGLLayer(s,t,ue),s.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),x=new Sn(f.framebufferWidth,f.framebufferHeight,{format:Vn,type:oi,colorSpace:e.outputColorSpace,stencilBuffer:E.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1})}x.isXRRenderTarget=!0,this.setFoveation(c),l=null,a=await s.requestReferenceSpace(o),et.setContext(s),et.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return m.getDepthTexture()};function ee(X){for(let J=0;J<X.removed.length;J++){let ue=X.removed[J],Pe=w.indexOf(ue);Pe>=0&&(w[Pe]=null,_[Pe].disconnect(ue))}for(let J=0;J<X.added.length;J++){let ue=X.added[J],Pe=w.indexOf(ue);if(Pe===-1){for(let Ye=0;Ye<_.length;Ye++)if(Ye>=w.length){w.push(ue),Pe=Ye;break}else if(w[Ye]===null){w[Ye]=ue,Pe=Ye;break}if(Pe===-1)break}let Me=_[Pe];Me&&Me.connect(ue)}}let V=new D,re=new D;function he(X,J,ue){V.setFromMatrixPosition(J.matrixWorld),re.setFromMatrixPosition(ue.matrixWorld);let Pe=V.distanceTo(re),Me=J.projectionMatrix.elements,Ye=ue.projectionMatrix.elements,kt=Me[14]/(Me[10]-1),R=Me[14]/(Me[10]+1),bt=(Me[9]+1)/Me[5],ze=(Me[9]-1)/Me[5],De=(Me[8]-1)/Me[0],ye=(Ye[8]+1)/Ye[0],Mt=kt*De,xe=kt*ye,We=Pe/(-De+ye),Xt=We*-De;if(J.matrixWorld.decompose(X.position,X.quaternion,X.scale),X.translateX(Xt),X.translateZ(We),X.matrixWorld.compose(X.position,X.quaternion,X.scale),X.matrixWorldInverse.copy(X.matrixWorld).invert(),Me[10]===-1)X.projectionMatrix.copy(J.projectionMatrix),X.projectionMatrixInverse.copy(J.projectionMatrixInverse);else{let Rt=kt+We,C=R+We,v=Mt-Xt,F=xe+(Pe-Xt),q=bt*R/C*Rt,Z=ze*R/C*Rt;X.projectionMatrix.makePerspective(v,F,q,Z,Rt,C),X.projectionMatrixInverse.copy(X.projectionMatrix).invert()}}function be(X,J){J===null?X.matrixWorld.copy(X.matrix):X.matrixWorld.multiplyMatrices(J.matrixWorld,X.matrix),X.matrixWorldInverse.copy(X.matrixWorld).invert()}this.updateCamera=function(X){if(s===null)return;let J=X.near,ue=X.far;m.texture!==null&&(m.depthNear>0&&(J=m.depthNear),m.depthFar>0&&(ue=m.depthFar)),k.near=b.near=M.near=J,k.far=b.far=M.far=ue,(O!==k.near||H!==k.far)&&(s.updateRenderState({depthNear:k.near,depthFar:k.far}),O=k.near,H=k.far),k.layers.mask=X.layers.mask|6,M.layers.mask=k.layers.mask&3,b.layers.mask=k.layers.mask&5;let Pe=X.parent,Me=k.cameras;be(k,Pe);for(let Ye=0;Ye<Me.length;Ye++)be(Me[Ye],Pe);Me.length===2?he(k,M,b):k.projectionMatrix.copy(M.projectionMatrix),Ve(X,k,Pe)};function Ve(X,J,ue){ue===null?X.matrix.copy(J.matrixWorld):(X.matrix.copy(ue.matrixWorld),X.matrix.invert(),X.matrix.multiply(J.matrixWorld)),X.matrix.decompose(X.position,X.quaternion,X.scale),X.updateMatrixWorld(!0),X.projectionMatrix.copy(J.projectionMatrix),X.projectionMatrixInverse.copy(J.projectionMatrixInverse),X.isPerspectiveCamera&&(X.fov=Io*2*Math.atan(1/X.projectionMatrix.elements[5]),X.zoom=1)}this.getCamera=function(){return k},this.getFoveation=function(){if(!(d===null&&f===null))return c},this.setFoveation=function(X){c=X,d!==null&&(d.fixedFoveation=X),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=X)},this.hasDepthSensing=function(){return m.texture!==null},this.getDepthSensingMesh=function(){return m.getMesh(k)},this.getCameraTexture=function(X){return p[X]};let ot=null;function ct(X,J){if(h=J.getViewerPose(l||a),y=J,h!==null){let ue=h.views;f!==null&&(e.setRenderTargetFramebuffer(x,f.framebuffer),e.setRenderTarget(x));let Pe=!1;ue.length!==k.cameras.length&&(k.cameras.length=0,Pe=!0);for(let R=0;R<ue.length;R++){let bt=ue[R],ze=null;if(f!==null)ze=f.getViewport(bt);else{let ye=u.getViewSubImage(d,bt);ze=ye.viewport,R===0&&(e.setRenderTargetTextures(x,ye.colorTexture,ye.depthStencilTexture),e.setRenderTarget(x))}let De=P[R];De===void 0&&(De=new Ct,De.layers.enable(R),De.viewport=new Et,P[R]=De),De.matrix.fromArray(bt.transform.matrix),De.matrix.decompose(De.position,De.quaternion,De.scale),De.projectionMatrix.fromArray(bt.projectionMatrix),De.projectionMatrixInverse.copy(De.projectionMatrix).invert(),De.viewport.set(ze.x,ze.y,ze.width,ze.height),R===0&&(k.matrix.copy(De.matrix),k.matrix.decompose(k.position,k.quaternion,k.scale)),Pe===!0&&k.cameras.push(De)}let Me=s.enabledFeatures;if(Me&&Me.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&g){u=n.getBinding();let R=u.getDepthInformation(ue[0]);R&&R.isValid&&R.texture&&m.init(R,s.renderState)}if(Me&&Me.includes("camera-access")&&g){e.state.unbindTexture(),u=n.getBinding();for(let R=0;R<ue.length;R++){let bt=ue[R].camera;if(bt){let ze=p[bt];ze||(ze=new sa,p[bt]=ze);let De=u.getCameraImage(bt);ze.sourceTexture=De}}}}for(let ue=0;ue<_.length;ue++){let Pe=w[ue],Me=_[ue];Pe!==null&&Me!==void 0&&Me.update(Pe,J,l||a)}ot&&ot(X,J),J.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:J}),y=null}let et=new Hp;et.setAnimationLoop(ct),this.setAnimationLoop=function(X){ot=X},this.dispose=function(){}}},Us=new on,R_=new at;function P_(i,e){function t(m,p){m.matrixAutoUpdate===!0&&m.updateMatrix(),p.value.copy(m.matrix)}function n(m,p){p.color.getRGB(m.fogColor.value,Jh(i)),p.isFog?(m.fogNear.value=p.near,m.fogFar.value=p.far):p.isFogExp2&&(m.fogDensity.value=p.density)}function s(m,p,E,S,x){p.isMeshBasicMaterial||p.isMeshLambertMaterial?r(m,p):p.isMeshToonMaterial?(r(m,p),u(m,p)):p.isMeshPhongMaterial?(r(m,p),h(m,p)):p.isMeshStandardMaterial?(r(m,p),d(m,p),p.isMeshPhysicalMaterial&&f(m,p,x)):p.isMeshMatcapMaterial?(r(m,p),y(m,p)):p.isMeshDepthMaterial?r(m,p):p.isMeshDistanceMaterial?(r(m,p),g(m,p)):p.isMeshNormalMaterial?r(m,p):p.isLineBasicMaterial?(a(m,p),p.isLineDashedMaterial&&o(m,p)):p.isPointsMaterial?c(m,p,E,S):p.isSpriteMaterial?l(m,p):p.isShadowMaterial?(m.color.value.copy(p.color),m.opacity.value=p.opacity):p.isShaderMaterial&&(p.uniformsNeedUpdate=!1)}function r(m,p){m.opacity.value=p.opacity,p.color&&m.diffuse.value.copy(p.color),p.emissive&&m.emissive.value.copy(p.emissive).multiplyScalar(p.emissiveIntensity),p.map&&(m.map.value=p.map,t(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,t(p.alphaMap,m.alphaMapTransform)),p.bumpMap&&(m.bumpMap.value=p.bumpMap,t(p.bumpMap,m.bumpMapTransform),m.bumpScale.value=p.bumpScale,p.side===en&&(m.bumpScale.value*=-1)),p.normalMap&&(m.normalMap.value=p.normalMap,t(p.normalMap,m.normalMapTransform),m.normalScale.value.copy(p.normalScale),p.side===en&&m.normalScale.value.negate()),p.displacementMap&&(m.displacementMap.value=p.displacementMap,t(p.displacementMap,m.displacementMapTransform),m.displacementScale.value=p.displacementScale,m.displacementBias.value=p.displacementBias),p.emissiveMap&&(m.emissiveMap.value=p.emissiveMap,t(p.emissiveMap,m.emissiveMapTransform)),p.specularMap&&(m.specularMap.value=p.specularMap,t(p.specularMap,m.specularMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest);let E=e.get(p),S=E.envMap,x=E.envMapRotation;S&&(m.envMap.value=S,Us.copy(x),Us.x*=-1,Us.y*=-1,Us.z*=-1,S.isCubeTexture&&S.isRenderTargetTexture===!1&&(Us.y*=-1,Us.z*=-1),m.envMapRotation.value.setFromMatrix4(R_.makeRotationFromEuler(Us)),m.flipEnvMap.value=S.isCubeTexture&&S.isRenderTargetTexture===!1?-1:1,m.reflectivity.value=p.reflectivity,m.ior.value=p.ior,m.refractionRatio.value=p.refractionRatio),p.lightMap&&(m.lightMap.value=p.lightMap,m.lightMapIntensity.value=p.lightMapIntensity,t(p.lightMap,m.lightMapTransform)),p.aoMap&&(m.aoMap.value=p.aoMap,m.aoMapIntensity.value=p.aoMapIntensity,t(p.aoMap,m.aoMapTransform))}function a(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,p.map&&(m.map.value=p.map,t(p.map,m.mapTransform))}function o(m,p){m.dashSize.value=p.dashSize,m.totalSize.value=p.dashSize+p.gapSize,m.scale.value=p.scale}function c(m,p,E,S){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.size.value=p.size*E,m.scale.value=S*.5,p.map&&(m.map.value=p.map,t(p.map,m.uvTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,t(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function l(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.rotation.value=p.rotation,p.map&&(m.map.value=p.map,t(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,t(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function h(m,p){m.specular.value.copy(p.specular),m.shininess.value=Math.max(p.shininess,1e-4)}function u(m,p){p.gradientMap&&(m.gradientMap.value=p.gradientMap)}function d(m,p){m.metalness.value=p.metalness,p.metalnessMap&&(m.metalnessMap.value=p.metalnessMap,t(p.metalnessMap,m.metalnessMapTransform)),m.roughness.value=p.roughness,p.roughnessMap&&(m.roughnessMap.value=p.roughnessMap,t(p.roughnessMap,m.roughnessMapTransform)),p.envMap&&(m.envMapIntensity.value=p.envMapIntensity)}function f(m,p,E){m.ior.value=p.ior,p.sheen>0&&(m.sheenColor.value.copy(p.sheenColor).multiplyScalar(p.sheen),m.sheenRoughness.value=p.sheenRoughness,p.sheenColorMap&&(m.sheenColorMap.value=p.sheenColorMap,t(p.sheenColorMap,m.sheenColorMapTransform)),p.sheenRoughnessMap&&(m.sheenRoughnessMap.value=p.sheenRoughnessMap,t(p.sheenRoughnessMap,m.sheenRoughnessMapTransform))),p.clearcoat>0&&(m.clearcoat.value=p.clearcoat,m.clearcoatRoughness.value=p.clearcoatRoughness,p.clearcoatMap&&(m.clearcoatMap.value=p.clearcoatMap,t(p.clearcoatMap,m.clearcoatMapTransform)),p.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=p.clearcoatRoughnessMap,t(p.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),p.clearcoatNormalMap&&(m.clearcoatNormalMap.value=p.clearcoatNormalMap,t(p.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(p.clearcoatNormalScale),p.side===en&&m.clearcoatNormalScale.value.negate())),p.dispersion>0&&(m.dispersion.value=p.dispersion),p.iridescence>0&&(m.iridescence.value=p.iridescence,m.iridescenceIOR.value=p.iridescenceIOR,m.iridescenceThicknessMinimum.value=p.iridescenceThicknessRange[0],m.iridescenceThicknessMaximum.value=p.iridescenceThicknessRange[1],p.iridescenceMap&&(m.iridescenceMap.value=p.iridescenceMap,t(p.iridescenceMap,m.iridescenceMapTransform)),p.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=p.iridescenceThicknessMap,t(p.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),p.transmission>0&&(m.transmission.value=p.transmission,m.transmissionSamplerMap.value=E.texture,m.transmissionSamplerSize.value.set(E.width,E.height),p.transmissionMap&&(m.transmissionMap.value=p.transmissionMap,t(p.transmissionMap,m.transmissionMapTransform)),m.thickness.value=p.thickness,p.thicknessMap&&(m.thicknessMap.value=p.thicknessMap,t(p.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=p.attenuationDistance,m.attenuationColor.value.copy(p.attenuationColor)),p.anisotropy>0&&(m.anisotropyVector.value.set(p.anisotropy*Math.cos(p.anisotropyRotation),p.anisotropy*Math.sin(p.anisotropyRotation)),p.anisotropyMap&&(m.anisotropyMap.value=p.anisotropyMap,t(p.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=p.specularIntensity,m.specularColor.value.copy(p.specularColor),p.specularColorMap&&(m.specularColorMap.value=p.specularColorMap,t(p.specularColorMap,m.specularColorMapTransform)),p.specularIntensityMap&&(m.specularIntensityMap.value=p.specularIntensityMap,t(p.specularIntensityMap,m.specularIntensityMapTransform))}function y(m,p){p.matcap&&(m.matcap.value=p.matcap)}function g(m,p){let E=e.get(p).light;m.referencePosition.value.setFromMatrixPosition(E.matrixWorld),m.nearDistance.value=E.shadow.camera.near,m.farDistance.value=E.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function I_(i,e,t,n){let s={},r={},a=[],o=i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS);function c(E,S){let x=S.program;n.uniformBlockBinding(E,x)}function l(E,S){let x=s[E.id];x===void 0&&(y(E),x=h(E),s[E.id]=x,E.addEventListener("dispose",m));let _=S.program;n.updateUBOMapping(E,_);let w=e.render.frame;r[E.id]!==w&&(d(E),r[E.id]=w)}function h(E){let S=u();E.__bindingPointIndex=S;let x=i.createBuffer(),_=E.__size,w=E.usage;return i.bindBuffer(i.UNIFORM_BUFFER,x),i.bufferData(i.UNIFORM_BUFFER,_,w),i.bindBuffer(i.UNIFORM_BUFFER,null),i.bindBufferBase(i.UNIFORM_BUFFER,S,x),x}function u(){for(let E=0;E<o;E++)if(a.indexOf(E)===-1)return a.push(E),E;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function d(E){let S=s[E.id],x=E.uniforms,_=E.__cache;i.bindBuffer(i.UNIFORM_BUFFER,S);for(let w=0,A=x.length;w<A;w++){let I=Array.isArray(x[w])?x[w]:[x[w]];for(let M=0,b=I.length;M<b;M++){let P=I[M];if(f(P,w,M,_)===!0){let k=P.__offset,O=Array.isArray(P.value)?P.value:[P.value],H=0;for(let $=0;$<O.length;$++){let W=O[$],ee=g(W);typeof W=="number"||typeof W=="boolean"?(P.__data[0]=W,i.bufferSubData(i.UNIFORM_BUFFER,k+H,P.__data)):W.isMatrix3?(P.__data[0]=W.elements[0],P.__data[1]=W.elements[1],P.__data[2]=W.elements[2],P.__data[3]=0,P.__data[4]=W.elements[3],P.__data[5]=W.elements[4],P.__data[6]=W.elements[5],P.__data[7]=0,P.__data[8]=W.elements[6],P.__data[9]=W.elements[7],P.__data[10]=W.elements[8],P.__data[11]=0):(W.toArray(P.__data,H),H+=ee.storage/Float32Array.BYTES_PER_ELEMENT)}i.bufferSubData(i.UNIFORM_BUFFER,k,P.__data)}}}i.bindBuffer(i.UNIFORM_BUFFER,null)}function f(E,S,x,_){let w=E.value,A=S+"_"+x;if(_[A]===void 0)return typeof w=="number"||typeof w=="boolean"?_[A]=w:_[A]=w.clone(),!0;{let I=_[A];if(typeof w=="number"||typeof w=="boolean"){if(I!==w)return _[A]=w,!0}else if(I.equals(w)===!1)return I.copy(w),!0}return!1}function y(E){let S=E.uniforms,x=0,_=16;for(let A=0,I=S.length;A<I;A++){let M=Array.isArray(S[A])?S[A]:[S[A]];for(let b=0,P=M.length;b<P;b++){let k=M[b],O=Array.isArray(k.value)?k.value:[k.value];for(let H=0,$=O.length;H<$;H++){let W=O[H],ee=g(W),V=x%_,re=V%ee.boundary,he=V+re;x+=re,he!==0&&_-he<ee.storage&&(x+=_-he),k.__data=new Float32Array(ee.storage/Float32Array.BYTES_PER_ELEMENT),k.__offset=x,x+=ee.storage}}}let w=x%_;return w>0&&(x+=_-w),E.__size=x,E.__cache={},this}function g(E){let S={boundary:0,storage:0};return typeof E=="number"||typeof E=="boolean"?(S.boundary=4,S.storage=4):E.isVector2?(S.boundary=8,S.storage=8):E.isVector3||E.isColor?(S.boundary=16,S.storage=12):E.isVector4?(S.boundary=16,S.storage=16):E.isMatrix3?(S.boundary=48,S.storage=48):E.isMatrix4?(S.boundary=64,S.storage=64):E.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",E),S}function m(E){let S=E.target;S.removeEventListener("dispose",m);let x=a.indexOf(S.__bindingPointIndex);a.splice(x,1),i.deleteBuffer(s[S.id]),delete s[S.id],delete r[S.id]}function p(){for(let E in s)i.deleteBuffer(s[E]);a=[],s={},r={}}return{bind:c,update:l,dispose:p}}var qc=class{constructor(e={}){let{canvas:t=fp(),context:n=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:l=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:d=!1}=e;this.isWebGLRenderer=!0;let f;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");f=n.getContextAttributes().alpha}else f=a;let y=new Uint32Array(4),g=new Int32Array(4),m=null,p=null,E=[],S=[];this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=Oi,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let x=this,_=!1;this._outputColorSpace=Pt;let w=0,A=0,I=null,M=-1,b=null,P=new Et,k=new Et,O=null,H=new ve(0),$=0,W=t.width,ee=t.height,V=1,re=null,he=null,be=new Et(0,0,W,ee),Ve=new Et(0,0,W,ee),ot=!1,ct=new mr,et=!1,X=!1,J=new at,ue=new D,Pe=new Et,Me={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},Ye=!1;function kt(){return I===null?V:1}let R=n;function bt(T,U){return t.getContext(T,U)}try{let T={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:c,preserveDrawingBuffer:l,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${"180"}`),t.addEventListener("webglcontextlost",se,!1),t.addEventListener("webglcontextrestored",fe,!1),t.addEventListener("webglcontextcreationerror",K,!1),R===null){let U="webgl2";if(R=bt(U,T),R===null)throw bt(U)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(T){throw console.error("THREE.WebGLRenderer: "+T.message),T}let ze,De,ye,Mt,xe,We,Xt,Rt,C,v,F,q,Z,G,Ee,ie,_e,Se,te,le,Ie,Te,oe,Ge;function L(){ze=new Jx(R),ze.init(),Te=new w_(R,ze),De=new Vx(R,ze,e,Te),ye=new T_(R,ze),De.reversedDepthBuffer&&d&&ye.buffers.depth.setReversed(!0),Mt=new Kx(R),xe=new u_,We=new E_(R,ze,ye,xe,De,Te,Mt),Xt=new Wx(x),Rt=new Yx(x),C=new sg(R),oe=new zx(R,C),v=new Zx(R,C,Mt,oe),F=new ev(R,v,C,Mt),te=new Qx(R,De,We),ie=new Gx(xe),q=new h_(x,Xt,Rt,ze,De,oe,ie),Z=new P_(x,xe),G=new f_,Ee=new v_(ze),Se=new Bx(x,Xt,Rt,ye,F,f,c),_e=new M_(x,F,De),Ge=new I_(R,Mt,De,ye),le=new Hx(R,ze,Mt),Ie=new jx(R,ze,Mt),Mt.programs=q.programs,x.capabilities=De,x.extensions=ze,x.properties=xe,x.renderLists=G,x.shadowMap=_e,x.state=ye,x.info=Mt}L();let ne=new du(x,R);this.xr=ne,this.getContext=function(){return R},this.getContextAttributes=function(){return R.getContextAttributes()},this.forceContextLoss=function(){let T=ze.get("WEBGL_lose_context");T&&T.loseContext()},this.forceContextRestore=function(){let T=ze.get("WEBGL_lose_context");T&&T.restoreContext()},this.getPixelRatio=function(){return V},this.setPixelRatio=function(T){T!==void 0&&(V=T,this.setSize(W,ee,!1))},this.getSize=function(T){return T.set(W,ee)},this.setSize=function(T,U,B=!0){if(ne.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}W=T,ee=U,t.width=Math.floor(T*V),t.height=Math.floor(U*V),B===!0&&(t.style.width=T+"px",t.style.height=U+"px"),this.setViewport(0,0,T,U)},this.getDrawingBufferSize=function(T){return T.set(W*V,ee*V).floor()},this.setDrawingBufferSize=function(T,U,B){W=T,ee=U,V=B,t.width=Math.floor(T*B),t.height=Math.floor(U*B),this.setViewport(0,0,T,U)},this.getCurrentViewport=function(T){return T.copy(P)},this.getViewport=function(T){return T.copy(be)},this.setViewport=function(T,U,B,z){T.isVector4?be.set(T.x,T.y,T.z,T.w):be.set(T,U,B,z),ye.viewport(P.copy(be).multiplyScalar(V).round())},this.getScissor=function(T){return T.copy(Ve)},this.setScissor=function(T,U,B,z){T.isVector4?Ve.set(T.x,T.y,T.z,T.w):Ve.set(T,U,B,z),ye.scissor(k.copy(Ve).multiplyScalar(V).round())},this.getScissorTest=function(){return ot},this.setScissorTest=function(T){ye.setScissorTest(ot=T)},this.setOpaqueSort=function(T){re=T},this.setTransparentSort=function(T){he=T},this.getClearColor=function(T){return T.copy(Se.getClearColor())},this.setClearColor=function(){Se.setClearColor(...arguments)},this.getClearAlpha=function(){return Se.getClearAlpha()},this.setClearAlpha=function(){Se.setClearAlpha(...arguments)},this.clear=function(T=!0,U=!0,B=!0){let z=0;if(T){let N=!1;if(I!==null){let Q=I.texture.format;N=Q===dc||Q===uc||Q===hc}if(N){let Q=I.texture.type,ce=Q===oi||Q===ls||Q===gr||Q===xr||Q===oc||Q===cc,me=Se.getClearColor(),de=Se.getClearAlpha(),Re=me.r,Ue=me.g,we=me.b;ce?(y[0]=Re,y[1]=Ue,y[2]=we,y[3]=de,R.clearBufferuiv(R.COLOR,0,y)):(g[0]=Re,g[1]=Ue,g[2]=we,g[3]=de,R.clearBufferiv(R.COLOR,0,g))}else z|=R.COLOR_BUFFER_BIT}U&&(z|=R.DEPTH_BUFFER_BIT),B&&(z|=R.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),R.clear(z)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){t.removeEventListener("webglcontextlost",se,!1),t.removeEventListener("webglcontextrestored",fe,!1),t.removeEventListener("webglcontextcreationerror",K,!1),Se.dispose(),G.dispose(),Ee.dispose(),xe.dispose(),Xt.dispose(),Rt.dispose(),F.dispose(),oe.dispose(),Ge.dispose(),q.dispose(),ne.dispose(),ne.removeEventListener("sessionstart",pi),ne.removeEventListener("sessionend",Zd),gs.stop()};function se(T){T.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),_=!0}function fe(){console.log("THREE.WebGLRenderer: Context Restored."),_=!1;let T=Mt.autoReset,U=_e.enabled,B=_e.autoUpdate,z=_e.needsUpdate,N=_e.type;L(),Mt.autoReset=T,_e.enabled=U,_e.autoUpdate=B,_e.needsUpdate=z,_e.type=N}function K(T){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",T.statusMessage)}function Y(T){let U=T.target;U.removeEventListener("dispose",Y),ge(U)}function ge(T){Be(T),xe.remove(T)}function Be(T){let U=xe.get(T).programs;U!==void 0&&(U.forEach(function(B){q.releaseProgram(B)}),T.isShaderMaterial&&q.releaseShaderCache(T))}this.renderBufferDirect=function(T,U,B,z,N,Q){U===null&&(U=Me);let ce=N.isMesh&&N.matrixWorld.determinant()<0,me=a0(T,U,B,z,N);ye.setMaterial(z,ce);let de=B.index,Re=1;if(z.wireframe===!0){if(de=v.getWireframeAttribute(B),de===void 0)return;Re=2}let Ue=B.drawRange,we=B.attributes.position,Je=Ue.start*Re,lt=(Ue.start+Ue.count)*Re;Q!==null&&(Je=Math.max(Je,Q.start*Re),lt=Math.min(lt,(Q.start+Q.count)*Re)),de!==null?(Je=Math.max(Je,0),lt=Math.min(lt,de.count)):we!=null&&(Je=Math.max(Je,0),lt=Math.min(lt,we.count));let wt=lt-Je;if(wt<0||wt===1/0)return;oe.setup(N,z,me,B,de);let gt,ut=le;if(de!==null&&(gt=C.get(de),ut=Ie,ut.setIndex(gt)),N.isMesh)z.wireframe===!0?(ye.setLineWidth(z.wireframeLinewidth*kt()),ut.setMode(R.LINES)):ut.setMode(R.TRIANGLES);else if(N.isLine){let Ce=z.linewidth;Ce===void 0&&(Ce=1),ye.setLineWidth(Ce*kt()),N.isLineSegments?ut.setMode(R.LINES):N.isLineLoop?ut.setMode(R.LINE_LOOP):ut.setMode(R.LINE_STRIP)}else N.isPoints?ut.setMode(R.POINTS):N.isSprite&&ut.setMode(R.TRIANGLES);if(N.isBatchedMesh)if(N._multiDrawInstances!==null)lr("THREE.WebGLRenderer: renderMultiDrawInstances has been deprecated and will be removed in r184. Append to renderMultiDraw arguments and use indirection."),ut.renderMultiDrawInstances(N._multiDrawStarts,N._multiDrawCounts,N._multiDrawCount,N._multiDrawInstances);else if(ze.get("WEBGL_multi_draw"))ut.renderMultiDraw(N._multiDrawStarts,N._multiDrawCounts,N._multiDrawCount);else{let Ce=N._multiDrawStarts,St=N._multiDrawCounts,tt=N._multiDrawCount,Cn=de?C.get(de).bytesPerElement:1,$s=xe.get(z).currentProgram.getUniforms();for(let An=0;An<tt;An++)$s.setValue(R,"_gl_DrawID",An),ut.render(Ce[An]/Cn,St[An])}else if(N.isInstancedMesh)ut.renderInstances(Je,wt,N.count);else if(B.isInstancedBufferGeometry){let Ce=B._maxInstanceCount!==void 0?B._maxInstanceCount:1/0,St=Math.min(B.instanceCount,Ce);ut.renderInstances(Je,wt,St)}else ut.render(Je,wt)};function ft(T,U,B){T.transparent===!0&&T.side===Hn&&T.forceSinglePass===!1?(T.side=en,T.needsUpdate=!0,so(T,U,B),T.side=Ni,T.needsUpdate=!0,so(T,U,B),T.side=Hn):so(T,U,B)}this.compile=function(T,U,B=null){B===null&&(B=T),p=Ee.get(B),p.init(U),S.push(p),B.traverseVisible(function(N){N.isLight&&N.layers.test(U.layers)&&(p.pushLight(N),N.castShadow&&p.pushShadow(N))}),T!==B&&T.traverseVisible(function(N){N.isLight&&N.layers.test(U.layers)&&(p.pushLight(N),N.castShadow&&p.pushShadow(N))}),p.setupLights();let z=new Set;return T.traverse(function(N){if(!(N.isMesh||N.isPoints||N.isLine||N.isSprite))return;let Q=N.material;if(Q)if(Array.isArray(Q))for(let ce=0;ce<Q.length;ce++){let me=Q[ce];ft(me,B,N),z.add(me)}else ft(Q,B,N),z.add(Q)}),p=S.pop(),z},this.compileAsync=function(T,U,B=null){let z=this.compile(T,U,B);return new Promise(N=>{function Q(){if(z.forEach(function(ce){xe.get(ce).currentProgram.isReady()&&z.delete(ce)}),z.size===0){N(T);return}setTimeout(Q,10)}ze.get("KHR_parallel_shader_compile")!==null?Q():setTimeout(Q,10)})};let nt=null;function Ai(T){nt&&nt(T)}function pi(){gs.stop()}function Zd(){gs.start()}let gs=new Hp;gs.setAnimationLoop(Ai),typeof self<"u"&&gs.setContext(self),this.setAnimationLoop=function(T){nt=T,ne.setAnimationLoop(T),T===null?gs.stop():gs.start()},ne.addEventListener("sessionstart",pi),ne.addEventListener("sessionend",Zd),this.render=function(T,U){if(U!==void 0&&U.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(_===!0)return;if(T.matrixWorldAutoUpdate===!0&&T.updateMatrixWorld(),U.parent===null&&U.matrixWorldAutoUpdate===!0&&U.updateMatrixWorld(),ne.enabled===!0&&ne.isPresenting===!0&&(ne.cameraAutoUpdate===!0&&ne.updateCamera(U),U=ne.getCamera()),T.isScene===!0&&T.onBeforeRender(x,T,U,I),p=Ee.get(T,S.length),p.init(U),S.push(p),J.multiplyMatrices(U.projectionMatrix,U.matrixWorldInverse),ct.setFromProjectionMatrix(J,ni,U.reversedDepth),X=this.localClippingEnabled,et=ie.init(this.clippingPlanes,X),m=G.get(T,E.length),m.init(),E.push(m),ne.enabled===!0&&ne.isPresenting===!0){let Q=x.xr.getDepthSensingMesh();Q!==null&&jl(Q,U,-1/0,x.sortObjects)}jl(T,U,0,x.sortObjects),m.finish(),x.sortObjects===!0&&m.sort(re,he),Ye=ne.enabled===!1||ne.isPresenting===!1||ne.hasDepthSensing()===!1,Ye&&Se.addToRenderList(m,T),this.info.render.frame++,et===!0&&ie.beginShadows();let B=p.state.shadowsArray;_e.render(B,T,U),et===!0&&ie.endShadows(),this.info.autoReset===!0&&this.info.reset();let z=m.opaque,N=m.transmissive;if(p.setupLights(),U.isArrayCamera){let Q=U.cameras;if(N.length>0)for(let ce=0,me=Q.length;ce<me;ce++){let de=Q[ce];Kd(z,N,T,de)}Ye&&Se.render(T);for(let ce=0,me=Q.length;ce<me;ce++){let de=Q[ce];jd(m,T,de,de.viewport)}}else N.length>0&&Kd(z,N,T,U),Ye&&Se.render(T),jd(m,T,U);I!==null&&A===0&&(We.updateMultisampleRenderTarget(I),We.updateRenderTargetMipmap(I)),T.isScene===!0&&T.onAfterRender(x,T,U),oe.resetDefaultState(),M=-1,b=null,S.pop(),S.length>0?(p=S[S.length-1],et===!0&&ie.setGlobalState(x.clippingPlanes,p.state.camera)):p=null,E.pop(),E.length>0?m=E[E.length-1]:m=null};function jl(T,U,B,z){if(T.visible===!1)return;if(T.layers.test(U.layers)){if(T.isGroup)B=T.renderOrder;else if(T.isLOD)T.autoUpdate===!0&&T.update(U);else if(T.isLight)p.pushLight(T),T.castShadow&&p.pushShadow(T);else if(T.isSprite){if(!T.frustumCulled||ct.intersectsSprite(T)){z&&Pe.setFromMatrixPosition(T.matrixWorld).applyMatrix4(J);let ce=F.update(T),me=T.material;me.visible&&m.push(T,ce,me,B,Pe.z,null)}}else if((T.isMesh||T.isLine||T.isPoints)&&(!T.frustumCulled||ct.intersectsObject(T))){let ce=F.update(T),me=T.material;if(z&&(T.boundingSphere!==void 0?(T.boundingSphere===null&&T.computeBoundingSphere(),Pe.copy(T.boundingSphere.center)):(ce.boundingSphere===null&&ce.computeBoundingSphere(),Pe.copy(ce.boundingSphere.center)),Pe.applyMatrix4(T.matrixWorld).applyMatrix4(J)),Array.isArray(me)){let de=ce.groups;for(let Re=0,Ue=de.length;Re<Ue;Re++){let we=de[Re],Je=me[we.materialIndex];Je&&Je.visible&&m.push(T,ce,Je,B,Pe.z,we)}}else me.visible&&m.push(T,ce,me,B,Pe.z,null)}}let Q=T.children;for(let ce=0,me=Q.length;ce<me;ce++)jl(Q[ce],U,B,z)}function jd(T,U,B,z){let N=T.opaque,Q=T.transmissive,ce=T.transparent;p.setupLightsView(B),et===!0&&ie.setGlobalState(x.clippingPlanes,B),z&&ye.viewport(P.copy(z)),N.length>0&&io(N,U,B),Q.length>0&&io(Q,U,B),ce.length>0&&io(ce,U,B),ye.buffers.depth.setTest(!0),ye.buffers.depth.setMask(!0),ye.buffers.color.setMask(!0),ye.setPolygonOffset(!1)}function Kd(T,U,B,z){if((B.isScene===!0?B.overrideMaterial:null)!==null)return;p.state.transmissionRenderTarget[z.id]===void 0&&(p.state.transmissionRenderTarget[z.id]=new Sn(1,1,{generateMipmaps:!0,type:ze.has("EXT_color_buffer_half_float")||ze.has("EXT_color_buffer_float")?yr:oi,minFilter:cs,samples:4,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:Qe.workingColorSpace}));let Q=p.state.transmissionRenderTarget[z.id],ce=z.viewport||P;Q.setSize(ce.z*x.transmissionResolutionScale,ce.w*x.transmissionResolutionScale);let me=x.getRenderTarget(),de=x.getActiveCubeFace(),Re=x.getActiveMipmapLevel();x.setRenderTarget(Q),x.getClearColor(H),$=x.getClearAlpha(),$<1&&x.setClearColor(16777215,.5),x.clear(),Ye&&Se.render(B);let Ue=x.toneMapping;x.toneMapping=Oi;let we=z.viewport;if(z.viewport!==void 0&&(z.viewport=void 0),p.setupLightsView(z),et===!0&&ie.setGlobalState(x.clippingPlanes,z),io(T,B,z),We.updateMultisampleRenderTarget(Q),We.updateRenderTargetMipmap(Q),ze.has("WEBGL_multisampled_render_to_texture")===!1){let Je=!1;for(let lt=0,wt=U.length;lt<wt;lt++){let gt=U[lt],ut=gt.object,Ce=gt.geometry,St=gt.material,tt=gt.group;if(St.side===Hn&&ut.layers.test(z.layers)){let Cn=St.side;St.side=en,St.needsUpdate=!0,Qd(ut,B,z,Ce,St,tt),St.side=Cn,St.needsUpdate=!0,Je=!0}}Je===!0&&(We.updateMultisampleRenderTarget(Q),We.updateRenderTargetMipmap(Q))}x.setRenderTarget(me,de,Re),x.setClearColor(H,$),we!==void 0&&(z.viewport=we),x.toneMapping=Ue}function io(T,U,B){let z=U.isScene===!0?U.overrideMaterial:null;for(let N=0,Q=T.length;N<Q;N++){let ce=T[N],me=ce.object,de=ce.geometry,Re=ce.group,Ue=ce.material;Ue.allowOverride===!0&&z!==null&&(Ue=z),me.layers.test(B.layers)&&Qd(me,U,B,de,Ue,Re)}}function Qd(T,U,B,z,N,Q){T.onBeforeRender(x,U,B,z,N,Q),T.modelViewMatrix.multiplyMatrices(B.matrixWorldInverse,T.matrixWorld),T.normalMatrix.getNormalMatrix(T.modelViewMatrix),N.onBeforeRender(x,U,B,z,T,Q),N.transparent===!0&&N.side===Hn&&N.forceSinglePass===!1?(N.side=en,N.needsUpdate=!0,x.renderBufferDirect(B,U,z,N,T,Q),N.side=Ni,N.needsUpdate=!0,x.renderBufferDirect(B,U,z,N,T,Q),N.side=Hn):x.renderBufferDirect(B,U,z,N,T,Q),T.onAfterRender(x,U,B,z,N,Q)}function so(T,U,B){U.isScene!==!0&&(U=Me);let z=xe.get(T),N=p.state.lights,Q=p.state.shadowsArray,ce=N.state.version,me=q.getParameters(T,N.state,Q,U,B),de=q.getProgramCacheKey(me),Re=z.programs;z.environment=T.isMeshStandardMaterial?U.environment:null,z.fog=U.fog,z.envMap=(T.isMeshStandardMaterial?Rt:Xt).get(T.envMap||z.environment),z.envMapRotation=z.environment!==null&&T.envMap===null?U.environmentRotation:T.envMapRotation,Re===void 0&&(T.addEventListener("dispose",Y),Re=new Map,z.programs=Re);let Ue=Re.get(de);if(Ue!==void 0){if(z.currentProgram===Ue&&z.lightsStateVersion===ce)return tf(T,me),Ue}else me.uniforms=q.getUniforms(T),T.onBeforeCompile(me,x),Ue=q.acquireProgram(me,de),Re.set(de,Ue),z.uniforms=me.uniforms;let we=z.uniforms;return(!T.isShaderMaterial&&!T.isRawShaderMaterial||T.clipping===!0)&&(we.clippingPlanes=ie.uniform),tf(T,me),z.needsLights=c0(T),z.lightsStateVersion=ce,z.needsLights&&(we.ambientLightColor.value=N.state.ambient,we.lightProbe.value=N.state.probe,we.directionalLights.value=N.state.directional,we.directionalLightShadows.value=N.state.directionalShadow,we.spotLights.value=N.state.spot,we.spotLightShadows.value=N.state.spotShadow,we.rectAreaLights.value=N.state.rectArea,we.ltc_1.value=N.state.rectAreaLTC1,we.ltc_2.value=N.state.rectAreaLTC2,we.pointLights.value=N.state.point,we.pointLightShadows.value=N.state.pointShadow,we.hemisphereLights.value=N.state.hemi,we.directionalShadowMap.value=N.state.directionalShadowMap,we.directionalShadowMatrix.value=N.state.directionalShadowMatrix,we.spotShadowMap.value=N.state.spotShadowMap,we.spotLightMatrix.value=N.state.spotLightMatrix,we.spotLightMap.value=N.state.spotLightMap,we.pointShadowMap.value=N.state.pointShadowMap,we.pointShadowMatrix.value=N.state.pointShadowMatrix),z.currentProgram=Ue,z.uniformsList=null,Ue}function ef(T){if(T.uniformsList===null){let U=T.currentProgram.getUniforms();T.uniformsList=Mr.seqWithValue(U.seq,T.uniforms)}return T.uniformsList}function tf(T,U){let B=xe.get(T);B.outputColorSpace=U.outputColorSpace,B.batching=U.batching,B.batchingColor=U.batchingColor,B.instancing=U.instancing,B.instancingColor=U.instancingColor,B.instancingMorph=U.instancingMorph,B.skinning=U.skinning,B.morphTargets=U.morphTargets,B.morphNormals=U.morphNormals,B.morphColors=U.morphColors,B.morphTargetsCount=U.morphTargetsCount,B.numClippingPlanes=U.numClippingPlanes,B.numIntersection=U.numClipIntersection,B.vertexAlphas=U.vertexAlphas,B.vertexTangents=U.vertexTangents,B.toneMapping=U.toneMapping}function a0(T,U,B,z,N){U.isScene!==!0&&(U=Me),We.resetTextureUnits();let Q=U.fog,ce=z.isMeshStandardMaterial?U.environment:null,me=I===null?x.outputColorSpace:I.isXRRenderTarget===!0?I.texture.colorSpace:Es,de=(z.isMeshStandardMaterial?Rt:Xt).get(z.envMap||ce),Re=z.vertexColors===!0&&!!B.attributes.color&&B.attributes.color.itemSize===4,Ue=!!B.attributes.tangent&&(!!z.normalMap||z.anisotropy>0),we=!!B.morphAttributes.position,Je=!!B.morphAttributes.normal,lt=!!B.morphAttributes.color,wt=Oi;z.toneMapped&&(I===null||I.isXRRenderTarget===!0)&&(wt=x.toneMapping);let gt=B.morphAttributes.position||B.morphAttributes.normal||B.morphAttributes.color,ut=gt!==void 0?gt.length:0,Ce=xe.get(z),St=p.state.lights;if(et===!0&&(X===!0||T!==b)){let fn=T===b&&z.id===M;ie.setState(z,T,fn)}let tt=!1;z.version===Ce.__version?(Ce.needsLights&&Ce.lightsStateVersion!==St.state.version||Ce.outputColorSpace!==me||N.isBatchedMesh&&Ce.batching===!1||!N.isBatchedMesh&&Ce.batching===!0||N.isBatchedMesh&&Ce.batchingColor===!0&&N.colorTexture===null||N.isBatchedMesh&&Ce.batchingColor===!1&&N.colorTexture!==null||N.isInstancedMesh&&Ce.instancing===!1||!N.isInstancedMesh&&Ce.instancing===!0||N.isSkinnedMesh&&Ce.skinning===!1||!N.isSkinnedMesh&&Ce.skinning===!0||N.isInstancedMesh&&Ce.instancingColor===!0&&N.instanceColor===null||N.isInstancedMesh&&Ce.instancingColor===!1&&N.instanceColor!==null||N.isInstancedMesh&&Ce.instancingMorph===!0&&N.morphTexture===null||N.isInstancedMesh&&Ce.instancingMorph===!1&&N.morphTexture!==null||Ce.envMap!==de||z.fog===!0&&Ce.fog!==Q||Ce.numClippingPlanes!==void 0&&(Ce.numClippingPlanes!==ie.numPlanes||Ce.numIntersection!==ie.numIntersection)||Ce.vertexAlphas!==Re||Ce.vertexTangents!==Ue||Ce.morphTargets!==we||Ce.morphNormals!==Je||Ce.morphColors!==lt||Ce.toneMapping!==wt||Ce.morphTargetsCount!==ut)&&(tt=!0):(tt=!0,Ce.__version=z.version);let Cn=Ce.currentProgram;tt===!0&&(Cn=so(z,U,N));let $s=!1,An=!1,Fr=!1,Tt=Cn.getUniforms(),Nn=Ce.uniforms;if(ye.useProgram(Cn.program)&&($s=!0,An=!0,Fr=!0),z.id!==M&&(M=z.id,An=!0),$s||b!==T){ye.buffers.depth.getReversed()&&T.reversedDepth!==!0&&(T._reversedDepth=!0,T.updateProjectionMatrix()),Tt.setValue(R,"projectionMatrix",T.projectionMatrix),Tt.setValue(R,"viewMatrix",T.matrixWorldInverse);let bn=Tt.map.cameraPosition;bn!==void 0&&bn.setValue(R,ue.setFromMatrixPosition(T.matrixWorld)),De.logarithmicDepthBuffer&&Tt.setValue(R,"logDepthBufFC",2/(Math.log(T.far+1)/Math.LN2)),(z.isMeshPhongMaterial||z.isMeshToonMaterial||z.isMeshLambertMaterial||z.isMeshBasicMaterial||z.isMeshStandardMaterial||z.isShaderMaterial)&&Tt.setValue(R,"isOrthographic",T.isOrthographicCamera===!0),b!==T&&(b=T,An=!0,Fr=!0)}if(N.isSkinnedMesh){Tt.setOptional(R,N,"bindMatrix"),Tt.setOptional(R,N,"bindMatrixInverse");let fn=N.skeleton;fn&&(fn.boneTexture===null&&fn.computeBoneTexture(),Tt.setValue(R,"boneTexture",fn.boneTexture,We))}N.isBatchedMesh&&(Tt.setOptional(R,N,"batchingTexture"),Tt.setValue(R,"batchingTexture",N._matricesTexture,We),Tt.setOptional(R,N,"batchingIdTexture"),Tt.setValue(R,"batchingIdTexture",N._indirectTexture,We),Tt.setOptional(R,N,"batchingColorTexture"),N._colorsTexture!==null&&Tt.setValue(R,"batchingColorTexture",N._colorsTexture,We));let kn=B.morphAttributes;if((kn.position!==void 0||kn.normal!==void 0||kn.color!==void 0)&&te.update(N,B,Cn),(An||Ce.receiveShadow!==N.receiveShadow)&&(Ce.receiveShadow=N.receiveShadow,Tt.setValue(R,"receiveShadow",N.receiveShadow)),z.isMeshGouraudMaterial&&z.envMap!==null&&(Nn.envMap.value=de,Nn.flipEnvMap.value=de.isCubeTexture&&de.isRenderTargetTexture===!1?-1:1),z.isMeshStandardMaterial&&z.envMap===null&&U.environment!==null&&(Nn.envMapIntensity.value=U.environmentIntensity),An&&(Tt.setValue(R,"toneMappingExposure",x.toneMappingExposure),Ce.needsLights&&o0(Nn,Fr),Q&&z.fog===!0&&Z.refreshFogUniforms(Nn,Q),Z.refreshMaterialUniforms(Nn,z,V,ee,p.state.transmissionRenderTarget[T.id]),Mr.upload(R,ef(Ce),Nn,We)),z.isShaderMaterial&&z.uniformsNeedUpdate===!0&&(Mr.upload(R,ef(Ce),Nn,We),z.uniformsNeedUpdate=!1),z.isSpriteMaterial&&Tt.setValue(R,"center",N.center),Tt.setValue(R,"modelViewMatrix",N.modelViewMatrix),Tt.setValue(R,"normalMatrix",N.normalMatrix),Tt.setValue(R,"modelMatrix",N.matrixWorld),z.isShaderMaterial||z.isRawShaderMaterial){let fn=z.uniformsGroups;for(let bn=0,Kl=fn.length;bn<Kl;bn++){let ys=fn[bn];Ge.update(ys,Cn),Ge.bind(ys,Cn)}}return Cn}function o0(T,U){T.ambientLightColor.needsUpdate=U,T.lightProbe.needsUpdate=U,T.directionalLights.needsUpdate=U,T.directionalLightShadows.needsUpdate=U,T.pointLights.needsUpdate=U,T.pointLightShadows.needsUpdate=U,T.spotLights.needsUpdate=U,T.spotLightShadows.needsUpdate=U,T.rectAreaLights.needsUpdate=U,T.hemisphereLights.needsUpdate=U}function c0(T){return T.isMeshLambertMaterial||T.isMeshToonMaterial||T.isMeshPhongMaterial||T.isMeshStandardMaterial||T.isShadowMaterial||T.isShaderMaterial&&T.lights===!0}this.getActiveCubeFace=function(){return w},this.getActiveMipmapLevel=function(){return A},this.getRenderTarget=function(){return I},this.setRenderTargetTextures=function(T,U,B){let z=xe.get(T);z.__autoAllocateDepthBuffer=T.resolveDepthBuffer===!1,z.__autoAllocateDepthBuffer===!1&&(z.__useRenderToTexture=!1),xe.get(T.texture).__webglTexture=U,xe.get(T.depthTexture).__webglTexture=z.__autoAllocateDepthBuffer?void 0:B,z.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(T,U){let B=xe.get(T);B.__webglFramebuffer=U,B.__useDefaultFramebuffer=U===void 0};let l0=R.createFramebuffer();this.setRenderTarget=function(T,U=0,B=0){I=T,w=U,A=B;let z=!0,N=null,Q=!1,ce=!1;if(T){let de=xe.get(T);if(de.__useDefaultFramebuffer!==void 0)ye.bindFramebuffer(R.FRAMEBUFFER,null),z=!1;else if(de.__webglFramebuffer===void 0)We.setupRenderTarget(T);else if(de.__hasExternalTextures)We.rebindTextures(T,xe.get(T.texture).__webglTexture,xe.get(T.depthTexture).__webglTexture);else if(T.depthBuffer){let we=T.depthTexture;if(de.__boundDepthTexture!==we){if(we!==null&&xe.has(we)&&(T.width!==we.image.width||T.height!==we.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");We.setupDepthRenderbuffer(T)}}let Re=T.texture;(Re.isData3DTexture||Re.isDataArrayTexture||Re.isCompressedArrayTexture)&&(ce=!0);let Ue=xe.get(T).__webglFramebuffer;T.isWebGLCubeRenderTarget?(Array.isArray(Ue[U])?N=Ue[U][B]:N=Ue[U],Q=!0):T.samples>0&&We.useMultisampledRTT(T)===!1?N=xe.get(T).__webglMultisampledFramebuffer:Array.isArray(Ue)?N=Ue[B]:N=Ue,P.copy(T.viewport),k.copy(T.scissor),O=T.scissorTest}else P.copy(be).multiplyScalar(V).floor(),k.copy(Ve).multiplyScalar(V).floor(),O=ot;if(B!==0&&(N=l0),ye.bindFramebuffer(R.FRAMEBUFFER,N)&&z&&ye.drawBuffers(T,N),ye.viewport(P),ye.scissor(k),ye.setScissorTest(O),Q){let de=xe.get(T.texture);R.framebufferTexture2D(R.FRAMEBUFFER,R.COLOR_ATTACHMENT0,R.TEXTURE_CUBE_MAP_POSITIVE_X+U,de.__webglTexture,B)}else if(ce){let de=U;for(let Re=0;Re<T.textures.length;Re++){let Ue=xe.get(T.textures[Re]);R.framebufferTextureLayer(R.FRAMEBUFFER,R.COLOR_ATTACHMENT0+Re,Ue.__webglTexture,B,de)}}else if(T!==null&&B!==0){let de=xe.get(T.texture);R.framebufferTexture2D(R.FRAMEBUFFER,R.COLOR_ATTACHMENT0,R.TEXTURE_2D,de.__webglTexture,B)}M=-1},this.readRenderTargetPixels=function(T,U,B,z,N,Q,ce,me=0){if(!(T&&T.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let de=xe.get(T).__webglFramebuffer;if(T.isWebGLCubeRenderTarget&&ce!==void 0&&(de=de[ce]),de){ye.bindFramebuffer(R.FRAMEBUFFER,de);try{let Re=T.textures[me],Ue=Re.format,we=Re.type;if(!De.textureFormatReadable(Ue)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!De.textureTypeReadable(we)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}U>=0&&U<=T.width-z&&B>=0&&B<=T.height-N&&(T.textures.length>1&&R.readBuffer(R.COLOR_ATTACHMENT0+me),R.readPixels(U,B,z,N,Te.convert(Ue),Te.convert(we),Q))}finally{let Re=I!==null?xe.get(I).__webglFramebuffer:null;ye.bindFramebuffer(R.FRAMEBUFFER,Re)}}},this.readRenderTargetPixelsAsync=async function(T,U,B,z,N,Q,ce,me=0){if(!(T&&T.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let de=xe.get(T).__webglFramebuffer;if(T.isWebGLCubeRenderTarget&&ce!==void 0&&(de=de[ce]),de)if(U>=0&&U<=T.width-z&&B>=0&&B<=T.height-N){ye.bindFramebuffer(R.FRAMEBUFFER,de);let Re=T.textures[me],Ue=Re.format,we=Re.type;if(!De.textureFormatReadable(Ue))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!De.textureTypeReadable(we))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let Je=R.createBuffer();R.bindBuffer(R.PIXEL_PACK_BUFFER,Je),R.bufferData(R.PIXEL_PACK_BUFFER,Q.byteLength,R.STREAM_READ),T.textures.length>1&&R.readBuffer(R.COLOR_ATTACHMENT0+me),R.readPixels(U,B,z,N,Te.convert(Ue),Te.convert(we),0);let lt=I!==null?xe.get(I).__webglFramebuffer:null;ye.bindFramebuffer(R.FRAMEBUFFER,lt);let wt=R.fenceSync(R.SYNC_GPU_COMMANDS_COMPLETE,0);return R.flush(),await pp(R,wt,4),R.bindBuffer(R.PIXEL_PACK_BUFFER,Je),R.getBufferSubData(R.PIXEL_PACK_BUFFER,0,Q),R.deleteBuffer(Je),R.deleteSync(wt),Q}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(T,U=null,B=0){let z=Math.pow(2,-B),N=Math.floor(T.image.width*z),Q=Math.floor(T.image.height*z),ce=U!==null?U.x:0,me=U!==null?U.y:0;We.setTexture2D(T,0),R.copyTexSubImage2D(R.TEXTURE_2D,B,0,0,ce,me,N,Q),ye.unbindTexture()};let h0=R.createFramebuffer(),u0=R.createFramebuffer();this.copyTextureToTexture=function(T,U,B=null,z=null,N=0,Q=null){Q===null&&(N!==0?(lr("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."),Q=N,N=0):Q=0);let ce,me,de,Re,Ue,we,Je,lt,wt,gt=T.isCompressedTexture?T.mipmaps[Q]:T.image;if(B!==null)ce=B.max.x-B.min.x,me=B.max.y-B.min.y,de=B.isBox3?B.max.z-B.min.z:1,Re=B.min.x,Ue=B.min.y,we=B.isBox3?B.min.z:0;else{let kn=Math.pow(2,-N);ce=Math.floor(gt.width*kn),me=Math.floor(gt.height*kn),T.isDataArrayTexture?de=gt.depth:T.isData3DTexture?de=Math.floor(gt.depth*kn):de=1,Re=0,Ue=0,we=0}z!==null?(Je=z.x,lt=z.y,wt=z.z):(Je=0,lt=0,wt=0);let ut=Te.convert(U.format),Ce=Te.convert(U.type),St;U.isData3DTexture?(We.setTexture3D(U,0),St=R.TEXTURE_3D):U.isDataArrayTexture||U.isCompressedArrayTexture?(We.setTexture2DArray(U,0),St=R.TEXTURE_2D_ARRAY):(We.setTexture2D(U,0),St=R.TEXTURE_2D),R.pixelStorei(R.UNPACK_FLIP_Y_WEBGL,U.flipY),R.pixelStorei(R.UNPACK_PREMULTIPLY_ALPHA_WEBGL,U.premultiplyAlpha),R.pixelStorei(R.UNPACK_ALIGNMENT,U.unpackAlignment);let tt=R.getParameter(R.UNPACK_ROW_LENGTH),Cn=R.getParameter(R.UNPACK_IMAGE_HEIGHT),$s=R.getParameter(R.UNPACK_SKIP_PIXELS),An=R.getParameter(R.UNPACK_SKIP_ROWS),Fr=R.getParameter(R.UNPACK_SKIP_IMAGES);R.pixelStorei(R.UNPACK_ROW_LENGTH,gt.width),R.pixelStorei(R.UNPACK_IMAGE_HEIGHT,gt.height),R.pixelStorei(R.UNPACK_SKIP_PIXELS,Re),R.pixelStorei(R.UNPACK_SKIP_ROWS,Ue),R.pixelStorei(R.UNPACK_SKIP_IMAGES,we);let Tt=T.isDataArrayTexture||T.isData3DTexture,Nn=U.isDataArrayTexture||U.isData3DTexture;if(T.isDepthTexture){let kn=xe.get(T),fn=xe.get(U),bn=xe.get(kn.__renderTarget),Kl=xe.get(fn.__renderTarget);ye.bindFramebuffer(R.READ_FRAMEBUFFER,bn.__webglFramebuffer),ye.bindFramebuffer(R.DRAW_FRAMEBUFFER,Kl.__webglFramebuffer);for(let ys=0;ys<de;ys++)Tt&&(R.framebufferTextureLayer(R.READ_FRAMEBUFFER,R.COLOR_ATTACHMENT0,xe.get(T).__webglTexture,N,we+ys),R.framebufferTextureLayer(R.DRAW_FRAMEBUFFER,R.COLOR_ATTACHMENT0,xe.get(U).__webglTexture,Q,wt+ys)),R.blitFramebuffer(Re,Ue,ce,me,Je,lt,ce,me,R.DEPTH_BUFFER_BIT,R.NEAREST);ye.bindFramebuffer(R.READ_FRAMEBUFFER,null),ye.bindFramebuffer(R.DRAW_FRAMEBUFFER,null)}else if(N!==0||T.isRenderTargetTexture||xe.has(T)){let kn=xe.get(T),fn=xe.get(U);ye.bindFramebuffer(R.READ_FRAMEBUFFER,h0),ye.bindFramebuffer(R.DRAW_FRAMEBUFFER,u0);for(let bn=0;bn<de;bn++)Tt?R.framebufferTextureLayer(R.READ_FRAMEBUFFER,R.COLOR_ATTACHMENT0,kn.__webglTexture,N,we+bn):R.framebufferTexture2D(R.READ_FRAMEBUFFER,R.COLOR_ATTACHMENT0,R.TEXTURE_2D,kn.__webglTexture,N),Nn?R.framebufferTextureLayer(R.DRAW_FRAMEBUFFER,R.COLOR_ATTACHMENT0,fn.__webglTexture,Q,wt+bn):R.framebufferTexture2D(R.DRAW_FRAMEBUFFER,R.COLOR_ATTACHMENT0,R.TEXTURE_2D,fn.__webglTexture,Q),N!==0?R.blitFramebuffer(Re,Ue,ce,me,Je,lt,ce,me,R.COLOR_BUFFER_BIT,R.NEAREST):Nn?R.copyTexSubImage3D(St,Q,Je,lt,wt+bn,Re,Ue,ce,me):R.copyTexSubImage2D(St,Q,Je,lt,Re,Ue,ce,me);ye.bindFramebuffer(R.READ_FRAMEBUFFER,null),ye.bindFramebuffer(R.DRAW_FRAMEBUFFER,null)}else Nn?T.isDataTexture||T.isData3DTexture?R.texSubImage3D(St,Q,Je,lt,wt,ce,me,de,ut,Ce,gt.data):U.isCompressedArrayTexture?R.compressedTexSubImage3D(St,Q,Je,lt,wt,ce,me,de,ut,gt.data):R.texSubImage3D(St,Q,Je,lt,wt,ce,me,de,ut,Ce,gt):T.isDataTexture?R.texSubImage2D(R.TEXTURE_2D,Q,Je,lt,ce,me,ut,Ce,gt.data):T.isCompressedTexture?R.compressedTexSubImage2D(R.TEXTURE_2D,Q,Je,lt,gt.width,gt.height,ut,gt.data):R.texSubImage2D(R.TEXTURE_2D,Q,Je,lt,ce,me,ut,Ce,gt);R.pixelStorei(R.UNPACK_ROW_LENGTH,tt),R.pixelStorei(R.UNPACK_IMAGE_HEIGHT,Cn),R.pixelStorei(R.UNPACK_SKIP_PIXELS,$s),R.pixelStorei(R.UNPACK_SKIP_ROWS,An),R.pixelStorei(R.UNPACK_SKIP_IMAGES,Fr),Q===0&&U.generateMipmaps&&R.generateMipmap(St),ye.unbindTexture()},this.initRenderTarget=function(T){xe.get(T).__webglFramebuffer===void 0&&We.setupRenderTarget(T)},this.initTexture=function(T){T.isCubeTexture?We.setTextureCube(T,0):T.isData3DTexture?We.setTexture3D(T,0):T.isDataArrayTexture||T.isCompressedArrayTexture?We.setTexture2DArray(T,0):We.setTexture2D(T,0),ye.unbindTexture()},this.resetState=function(){w=0,A=0,I=null,ye.reset(),oe.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return ni}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=Qe._getDrawingBufferColorSpace(e),t.unpackColorSpace=Qe._getUnpackColorSpace()}};var Vt=[{id:"nathanael",name:"Nathanael Braz",plus:"M\xE3o firme no corte",minus:"Anda mais devagar",ability:"M\xE3o de Mestre",abilityDesc:"Por 9 s o corte n\xE3o passa do ponto.",cd:50,dur:9,spd:2,pre:5,wash:2,charm:3},{id:"gabriel",name:"Gabriel",plus:"Equilibrado e preciso",minus:"Conversa pouco",ability:"Acabamento Fino",abilityDesc:"Faz o contorno da cadeira mais perto na hora.",cd:45,dur:0,spd:3,pre:4,wash:3,charm:2},{id:"renata",name:"Renata",plus:"Clientes adoram ela",minus:"Corta com menos precis\xE3o",ability:"Simpatia Total",abilityDesc:"Recupera a paci\xEAncia de todos os clientes.",cd:55,dur:0,spd:3,pre:2,wash:2,charm:5},{id:"joao",name:"Jo\xE3o Gabriel",plus:"O mais r\xE1pido da equipe",minus:"Lava com pressa",ability:"Arrancada",abilityDesc:"Corre muito mais por 7 s.",cd:35,dur:7,spd:5,pre:3,wash:1,charm:3},{id:"henrique",name:"Henrique",plus:"Lava e limpa voando",minus:"Ainda aprendendo a cortar",ability:"Faxina Rel\xE2mpago",abilityDesc:"Limpa todas as cadeiras sujas de uma vez.",cd:50,dur:0,spd:3,pre:1,wash:5,charm:3}],mt=[{id:"chair",name:"Cadeira de barbeiro",w:1,price:350,lvl:1,kind:"uso",style:0,desc:"Mais uma esta\xE7\xE3o de corte."},{id:"bench",name:"Bancada com espelho",w:1,price:140,lvl:1,kind:"uso",style:1,desc:"Perto de uma cadeira, aumenta a gorjeta em 10%."},{id:"reception",name:"Balc\xE3o de recep\xE7\xE3o",w:2,price:200,lvl:1,kind:"uso",style:0,max:2,desc:"Onde os clientes pagam."},{id:"sofa",name:"Sof\xE1 de espera",w:2,price:160,lvl:1,kind:"uso",style:0,desc:"Cliente sentado perde paci\xEAncia mais devagar."},{id:"rack",name:"Painel de ferramentas",w:1,price:180,lvl:1,kind:"uso",style:0,desc:"M\xE1quina, tesoura, pente, navalha e secador."},{id:"stock",name:"Estoque de capas",w:1,price:120,lvl:1,kind:"uso",style:0,desc:"Capas limpas."},{id:"broom",name:"Suporte de vassouras",w:1,price:80,lvl:1,kind:"uso",style:0,desc:"Para limpar as cadeiras."},{id:"products",name:"Prateleira de produtos",w:1,price:150,lvl:1,kind:"uso",style:1,desc:"Pomada para o acabamento."},{id:"wash",name:"Lavat\xF3rio",w:1,price:300,lvl:2,kind:"uso",style:0,desc:"Lava o cabelo de quem pede."},{id:"coffee",name:"M\xE1quina de caf\xE9",w:1,price:280,lvl:3,kind:"uso",style:1,desc:"Leve um caf\xE9 e recupere a paci\xEAncia do cliente."},{id:"plant",name:"Planta",w:1,price:40,lvl:1,kind:"decor",style:1,desc:"Deixa tudo mais vivo."},{id:"pole",name:"Poste de barbeiro",w:1,price:120,lvl:1,kind:"decor",style:2,desc:"O cl\xE1ssico girat\xF3rio."},{id:"lamp",name:"Lumin\xE1ria",w:1,price:70,lvl:1,kind:"decor",style:1,desc:"Luz quentinha."},{id:"tv",name:"TV com futebol",w:1,price:260,lvl:2,kind:"decor",style:3,desc:"Clientes esperam mais tranquilos."},{id:"arcade",name:"Fliperama",w:1,price:420,lvl:3,kind:"decor",style:4,desc:"Divers\xE3o na espera."},{id:"aquarium",name:"Aqu\xE1rio",w:2,price:520,lvl:3,kind:"decor",style:4,desc:"Peixes de verdade... quase."},{id:"trophy",name:"Vitrine de trof\xE9us",w:1,price:700,lvl:4,kind:"decor",style:5,desc:"Prova que a casa \xE9 boa."},{id:"statue",name:"Tesoura dourada",w:1,price:1500,lvl:5,kind:"decor",style:8,desc:"O s\xEDmbolo da barbearia, em ouro."}],bi=i=>mt.findIndex(e=>e.id===i),Tr=(i,e)=>Array.from({length:e},(t,n)=>[i,n]),Dt=[{name:"Barbearia de bairro",w:10,h:8,cost:0,team:1,chairs:3,desc:"Duas cadeiras e recep\xE7\xE3o simples.",walls:[],zones:[{x:0,name:"Sal\xE3o",floor:["#c9c4c2","#7d7a80"]}],adds:[["bench",4,0,0],["chair",4,1,0],["bench",7,0,0],["chair",7,1,0],["rack",9,2,3],["stock",9,3,3],["products",9,5,3],["broom",9,6,3],["sofa",0,5,1],["reception",3,5,0],["plant",9,0,0],["pole",2,0,0]]},{name:"Barbearia reformada",w:13,h:9,cost:900,team:3,chairs:5,desc:"Mais cadeiras, lavat\xF3rio e equipamento melhor.",walls:[],zones:[{x:10,name:"Ala nova",floor:["#d8cfc4","#8d7f78"]}],adds:[["bench",10,0,0],["chair",10,1,0],["wash",12,3,3],["wash",12,5,3],["sofa",6,8,2],["plant",12,0,0]]},{name:"Barbearia profissional",w:17,h:11,cost:2600,team:6,chairs:7,desc:"Sala nova separada, caf\xE9 e mais espa\xE7o.",walls:Tr(13,5),zones:[{x:13,name:"Sala do caf\xE9",floor:["#e6c9a0","#b98a5c"]}],adds:[["bench",15,0,0],["chair",15,1,0],["coffee",16,5,3],["rack",16,3,3],["sofa",14,10,2],["plant",16,10,0]]},{name:"Barbearia de luxo",w:21,h:12,cost:6500,team:10,chairs:9,desc:"Sala VIP com piso premium e mais esta\xE7\xF5es.",walls:[...Tr(13,5),...Tr(17,6)],zones:[{x:17,name:"Sala VIP",floor:["#3a3340","#241f2b"]}],adds:[["bench",19,0,0],["chair",19,1,0],["stock",20,3,3],["wash",20,5,3],["lamp",18,0,0],["sofa",18,11,2],["trophy",20,11,0]]},{name:"Imp\xE9rio Braz",w:25,h:14,cost:15e3,team:15,chairs:12,desc:"Enorme, com spa e \xE1rea de lazer.",walls:[...Tr(13,5),...Tr(17,6),...Tr(21,6)],zones:[{x:21,name:"Spa e lazer",floor:["#bfe0e2","#5fa3ab"]}],adds:[["bench",23,0,0],["chair",23,1,0],["wash",24,3,3],["wash",24,5,3],["coffee",24,7,3],["arcade",24,13,0],["aquarium",21,13,2],["broom",24,9,3],["statue",12,12,0]]}],mn={x:1,z:0},Hi=[{id:"clip",name:"M\xE1quina turbo",desc:"L\xE2mina 12% mais larga por n\xEDvel.",max:4,base:150},{id:"sciss",name:"Tesoura afiada",desc:"Tesoura mais larga e r\xE1pida.",max:4,base:140},{id:"razor",name:"Navalha profissional",desc:"Contorno mais f\xE1cil e +1,5% de qualidade.",max:3,base:180},{id:"shoes",name:"T\xEAnis leves",desc:"Equipe 7% mais r\xE1pida por n\xEDvel.",max:4,base:160},{id:"clean",name:"\xC1gua e limpeza",desc:"Lavar e varrer 25% mais r\xE1pido.",max:4,base:130},{id:"comfort",name:"Espera confort\xE1vel",desc:"Clientes t\xEAm 12% mais paci\xEAncia.",max:4,base:170},{id:"fame",name:"Divulga\xE7\xE3o",desc:"Mais clientes e gorjetas melhores.",max:4,base:200},{id:"kit",name:"Esta\xE7\xE3o equipada",desc:"As cadeiras come\xE7am o dia com mais ferramentas.",max:3,base:220}],$c=(i,e)=>Math.round(i.base*Math.pow(2,e)/10)*10,li=[{id:"none",name:"Sem acess\xF3rio",price:0,team:1},{id:"cap",name:"Bon\xE9 vermelho",price:80,team:1},{id:"capb",name:"Bon\xE9 azul",price:80,team:2},{id:"apron",name:"Avental da casa",price:120,team:2},{id:"bow",name:"Gravata-borboleta",price:150,team:3},{id:"phones",name:"Fones",price:220,team:4},{id:"chef",name:"Cartola",price:350,team:6},{id:"cape",name:"Capa de her\xF3i",price:500,team:8},{id:"crown",name:"Coroa",price:1200,team:12}],hi=[{id:"a1",name:"Primeiro corte",desc:"Termine um corte.",stat:"cuts",goal:1,prize:20},{id:"a2",name:"M\xE3o na massa",desc:"Termine 25 cortes.",stat:"cuts",goal:25,prize:150},{id:"a3",name:"Lenda da tesoura",desc:"Termine 150 cortes.",stat:"cuts",goal:150,prize:800},{id:"a4",name:"Na r\xE9gua",desc:"Fa\xE7a um corte com 90% ou mais.",stat:"perfect",goal:1,prize:60},{id:"a5",name:"Perfeccionista",desc:"Fa\xE7a 30 cortes com 90% ou mais.",stat:"perfect",goal:30,prize:600},{id:"a6",name:"Rei do degrad\xEA",desc:"Fa\xE7a 20 degrad\xEAs.",stat:"fades",goal:20,prize:300},{id:"a7",name:"Cabelo cheiroso",desc:"Lave 20 clientes.",stat:"washes",goal:20,prize:200},{id:"a8",name:"Tudo limpo",desc:"Limpe 30 cadeiras.",stat:"sweeps",goal:30,prize:200},{id:"a9",name:"Cliente famoso",desc:"Atenda 5 clientes especiais.",stat:"special",goal:5,prize:300},{id:"a10",name:"Trabalho em equipe",desc:"Dois jogadores no mesmo cliente, 10 vezes.",stat:"coop",goal:10,prize:300},{id:"a11",name:"Em sequ\xEAncia",desc:"Fa\xE7a 5 bons cortes seguidos.",stat:"bestCombo",goal:5,prize:200},{id:"a12",name:"Caixa cheio",desc:"Ganhe R$ 10.000 no total.",stat:"earned",goal:1e4,prize:1e3},{id:"a13",name:"De casa nova",desc:"Chegue ao n\xEDvel 3 da barbearia.",stat:"shop",goal:3,prize:400},{id:"a14",name:"Imp\xE9rio Braz",desc:"Chegue ao n\xEDvel 5 da barbearia.",stat:"shop",goal:5,prize:2e3},{id:"a15",name:"Bom gosto",desc:"Junte 20 pontos de estilo.",stat:"style",goal:20,prize:400}],Mi=[{text:"Termine 4 cortes",stat:"cuts",goal:4,prize:60},{text:"Fa\xE7a 2 cortes com 90% ou mais",stat:"perfect",goal:2,prize:90},{text:"Fa\xE7a 3 degrad\xEAs",stat:"fades",goal:3,prize:80},{text:"Limpe 4 cadeiras",stat:"sweeps",goal:4,prize:50},{text:"Ganhe R$ 80 de gorjeta",stat:"tips",goal:80,prize:90},{text:"Lave 3 clientes",stat:"washes",goal:3,prize:70},{text:"Atenda 1 cliente especial",stat:"special",goal:1,prize:100},{text:"Ganhe R$ 500",stat:"earned",goal:500,prize:120},{text:"Termine 10 cortes",stat:"cuts",goal:10,prize:160}],Gn=[{id:"c1",name:"Festival do degrad\xEA",desc:"S\xF3 degrad\xEAs. Fa\xE7a 4 em 5 minutos.",time:300,goal:4,what:"cuts",prize:200,cuts:["low","mid","high","taper"]},{id:"c2",name:"Quartel",desc:"Fila de recrutas: 6 cortes em 4 minutos.",time:240,goal:6,what:"cuts",prize:220,cuts:["mil","buzz","careca"],rush:1.7},{id:"c3",name:"No olho",desc:"Sem a guia de cores. 2 cortes com 90%.",time:300,goal:2,what:"perfect",prize:300,noGuide:!0},{id:"c4",name:"Tapete vermelho",desc:"S\xF3 famosos. Ganhe R$ 400.",time:300,goal:400,what:"money",prize:350,special:!0},{id:"c5",name:"Sem paci\xEAncia",desc:"Todo mundo com pressa. Ganhe R$ 350.",time:240,goal:350,what:"money",prize:350,patience:.55,rush:1.3},{id:"c6",name:"Cabelo maluco",desc:"Moicano, mullet e inven\xE7\xF5es. Fa\xE7a 4.",time:330,goal:4,what:"cuts",prize:400,cuts:["moicano","mullet","custom","risco"]}],Yc=["Tranquilo","Apressado","Exigente","Generoso","Falante"],pu=[[1.3,0,1],[.75,0,1.1],[1,.1,1.2],[1.05,-.05,1.7],[1.1,0,1]],Jc=["Noivo","Craque de futebol","Influenciador","Cantor","Empres\xE1rio","Astronauta"],Xp=["Caio","Bruno","Diego","Rafael","Lucas","Pedro","Tiago","Andr\xE9","Marcos","Vitor","Igor","Davi","Samuel","Ot\xE1vio","Leandro","Murilo","Breno","Cau\xE3","\xCDcaro","Nando","Juca","Z\xE9","Beto","Dudu"],Zc={enter:["E a\xED, tem vaga?","Bom dia!","Quero ficar na r\xE9gua!","Opa, beleza?","Hoje tem festa!"],wait:["Ser\xE1 que demora?","Vi esse corte na internet.","E o jogo ontem, hein?","Que lugar bacana.","Meu cabelo cresceu demais.","L\xE1 em casa todo mundo corta aqui."],mad:["T\xE1 demorando...","Vou acabar indo embora!","Algu\xE9m me atende?"],leave:["Cansei de esperar!","Vou em outro lugar!"],great:["Ficou na r\xE9gua!","Que corte \xE9 esse! Top!","Virei outra pessoa!","Perfeito, obrigado!"],ok:["Gostei, valeu!","Ficou bom.","D\xE1 pro gasto!"],bad:["Hum... n\xE3o era isso.","Vou usar bon\xE9 um m\xEAs.","Minha m\xE3e vai rir de mim."],coffee:["Opa, cafezinho!","Agora sim!"],cut:["S\xF3 n\xE3o corta a orelha!","Capricha a\xED!","T\xE1 ficando bom?"]},Ma=["Vem c\xE1!","Preciso de capa!","Limpa aqui!","Boa!","Ajuda no corte!","Cobra o cliente!"],mu=["","M\xE1quina","Tesoura","Pente","Navalha","Secador","Capa","Vassoura","Pomada","Caf\xE9"],gu=6,yu=7,xu=8,vu=9,$p=["","Chamar cliente","Sentar na cadeira","Levar para lavar","Pegar","Trocar por","Guardar","Colocar capa","Deixar ferramenta","Cortar cabelo","Precisa de capa","Segure para varrer","Precisa de vassoura","Segure para lavar","Buscar cliente","Cobrar","Deixar pomada","Dar caf\xE9","Pegar do ch\xE3o","Soltar","M\xE3os ocupadas","Ajudar no corte"];var hs=i=>Math.floor(Math.sqrt(Math.max(0,i)/60))+1,Sa=i=>(i-1)*(i-1)*60;function Ta(i){let e=i>>>0;return()=>{e=e+1831565813>>>0;let t=e;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}}var Vi=(i,e)=>e[Math.floor(i()*e.length)],Jt=(i,e,t)=>i<e?e:i>t?t:i;var it=16,_u=8,Er=it*_u,Ti=[-28,-14,0,14,28,43,60,80],Ea=Math.PI/180;function Si(i){let e=Math.min(i,it-i);return e<=2?5:e===3?3:e===4?2:e===5?1:0}var wr=Array.from({length:Er},(i,e)=>Math.floor(e/it)>=Si(e%it)),Jp=Array.from({length:Er},(i,e)=>Zp(e%it*22.5*Ea,Ti[Math.floor(e/it)]*Ea));function Zp(i,e){return[Math.sin(i)*Math.cos(e),Math.sin(e),Math.cos(i)*Math.cos(e)]}var jp=["maquina","tesoura","pente","navalha","secador"],Kp=["M\xE1quina","Tesoura","Pente","Navalha","Secador"],jc=[17,16,26,17,32];function Kc(i,e,t,n,s,r,a=1,o){let c=Zp(n*Ea,s*Ea),l=Math.cos(r*Ea),h=0;if(e===2){let u=i.prep;return i.prep=Math.min(100,i.prep+3.2*a),i.prep>u?1:0}if(e===4){let u=i.wet;return i.wet=Math.max(0,i.wet-4*a),i.wet<u?1:0}for(let u=0;u<Er;u++){if(!wr[u])continue;let d=Jp[u];if(d[0]*c[0]+d[1]*c[1]+d[2]*c[2]<l)continue;let f=u%it,y=u/it|0;if(e===3&&(y===Si(f)&&!(i.fin&1<<f)&&(i.fin|=1<<f,h++),t===0))continue;let g=e===3?0:t;o&&(g=Math.max(g,o[u])),!(i.len[u]<=g)&&(i.len[u]=e===1?Math.max(g,i.len[u]-Math.max(1,Math.round(a))):g,h++)}return h}var Zt=[{id:"buzz",name:"Buzz cut",desc:"Tudo na m\xE1quina, pente 2 por igual.",price:30,lvl:1,hard:1,tools:"M\xE1quina no 2"},{id:"social",name:"Corte social",desc:"Laterais curtas, topo m\xE9dio na tesoura.",price:40,lvl:1,hard:2,tools:"M\xE1quina 1 a 4 e tesoura no 6"},{id:"low",name:"Degrad\xEA baixo",desc:"Pele s\xF3 embaixo, sobe r\xE1pido para o cheio.",price:48,lvl:1,hard:2,tools:"M\xE1quina 0 a 4 e tesoura no 6"},{id:"mid",name:"Degrad\xEA m\xE9dio",desc:"Pele at\xE9 o meio da orelha e transi\xE7\xE3o limpa.",price:55,lvl:2,hard:3,tools:"M\xE1quina 0 a 4 e tesoura no 6"},{id:"taper",name:"Taper fade",desc:"Some s\xF3 na costeleta e na nuca. Volume em cima.",price:58,lvl:3,hard:3,tools:"M\xE1quina 0 a 5 e tesoura no 7"},{id:"high",name:"Degrad\xEA alto",desc:"Pele quase at\xE9 o topo, contraste forte.",price:62,lvl:4,hard:3,tools:"M\xE1quina 0 a 4 e tesoura no 7"},{id:"mil",name:"Militar",desc:"Lateral zerada e topo baixinho.",price:50,lvl:4,hard:2,tools:"M\xE1quina 0 a 3"},{id:"mullet",name:"Mullet",desc:"Curto na frente e dos lados, comprido na nuca.",price:72,lvl:5,hard:4,tools:"M\xE1quina no 2 e tesoura no 6. N\xE3o corte a nuca!"},{id:"moicano",name:"Moicano",desc:"Faixa alta no meio, lados bem baixos.",price:78,lvl:6,hard:4,tools:"M\xE1quina no 1. Cuidado com a faixa!"},{id:"under",name:"Undercut",desc:"Lateral no 1 e topo comprido, sem degrad\xEA.",price:68,lvl:7,hard:3,tools:"M\xE1quina no 1 e tesoura no 8"},{id:"topete",name:"Topete",desc:"Frente alta, descendo at\xE9 a coroa, com degrad\xEA.",price:80,lvl:8,hard:4,tools:"M\xE1quina 0 a 3 e tesoura 5 e 8"},{id:"risco",name:"Degrad\xEA com risco",desc:"Degrad\xEA m\xE9dio com um risco dos dois lados.",price:88,lvl:9,hard:5,tools:"M\xE1quina 0 a 4 e navalha raspando o risco"},{id:"careca",name:"Careca na navalha",desc:"Zera tudo, com contorno.",price:45,lvl:3,hard:1,tools:"M\xE1quina no 0 ou navalha raspando"},{id:"custom",name:"Corte personalizado",desc:"O cliente inventou. Siga a foto!",price:95,lvl:6,hard:5,tools:"Ligue a guia e confira as alturas"}];function Gi(i,e){let t=Zt[i]?.id??"buzz",n=Ta(e^20907),s={s:1+Math.floor(n()*3),t:4+Math.floor(n()*5),b:Math.floor(n()*3),f:n()<.5,line:Math.floor(n()*3),step:2+Math.floor(n()*3)};return Array.from({length:Er},(r,a)=>{if(!wr[a])return 0;let o=a%it,c=a/it|0,l=Math.min(o,it-o),h=Jp[a],u=Math.abs(h[0]),d=f=>f[c];switch(t){case"buzz":return 2;case"careca":return 0;case"social":return d([1,2,3,3,4,5,6,6]);case"low":return d([0,1,3,4,4,5,6,6]);case"mid":return d([0,0,1,3,4,5,6,6]);case"high":return d([0,0,0,1,2,4,7,7]);case"taper":return c===Si(o)&&l>2?0:c===Si(o)+1&&l>2?2:c<5?5:7;case"mil":return d([0,0,1,1,2,3,3,3]);case"mullet":return l>=6?d([8,8,8,8,7,6,6,6]):c<5?2:6;case"moicano":return u<.3&&!(l>=7&&c<2)?8:1;case"under":return c<5?1:8;case"topete":return c<5?d([0,1,2,3,3,3,3,3]):l<=3?8:5;case"risco":return c===4&&l>=3&&l<=6?0:d([0,0,1,3,4,5,6,6]);default:return s.line===1&&c===3&&l>=4&&l<=6?0:s.line===2&&u<.3&&c>=5?Jt(s.t+2,0,8):c>=5?s.f&&l<=2?Jt(s.t+1,0,8):s.t:s.b===0?Jt(Math.floor(c/1.3),0,s.t):s.b===1?s.s:l>=6?s.step+3:s.s}})}function Fs(i,e){let t=Gi(i,e),n=Ta(e^119),s=2+Math.floor(n()*2);return{len:t.map((r,a)=>wr[a]?Jt(Math.max(r+1,Math.min(9,r+s+Math.floor(n()*2)),5+Math.floor(n()*2)),0,9):0),fin:0,prep:0,wet:0}}var Yp=[1,.6,.2];function Qc(i,e,t,n,s){let r=0,a=0,o=0,c=0,l=0,h=0,u=0,d=0;for(let S=0;S<Er;S++){if(!wr[S])continue;o++,r+=Yp[Math.abs(i.len[S]-e[S])]??0,a+=Yp[Math.abs(t[S]-e[S])]??0,c+=i.len[S],l+=e[S],h+=t[S];let x=S%it,_=S-x+(it-x)%it;_>S&&(u+=Math.abs(i.len[S]-e[S]-(i.len[_]-e[_])),d++)}let f=Math.min(.85,a/o),y=Jt((r/o-f)/(1-f),0,1),g=Jt(1-Math.abs(c-l)/Math.max(1,Math.abs(h-l)),0,1),m=Jt(1-u/d/1.6,0,1)*Math.min(1,y/.3),p=0;for(let S=0;S<it;S++)i.fin&1<<S&&p++;let E=p/it*.5+i.prep/100*.25+(1-i.wet/100)*.15+(!n||s?.1:0);return{prec:y,sym:m,len:g,fin:E,total:Jt(y*.52+m*.14+g*.14+E*.2,0,1)}}var Qp=i=>i.len.join("")+"|"+i.fin.toString(36)+"|"+Math.round(i.prep)+"|"+Math.round(i.wet);function el(i){let[e,t,n,s]=i.split("|");return{len:Array.from({length:Er},(r,a)=>Jt(+e[a]||0,0,9)),fin:parseInt(t,36)||0,prep:+n||0,wet:+s||0}}var em=["cuts","perfect","earned","tips","washes","sweeps","special","fades","coffees","days","bestCombo","coop","lost"];function tm(){return{v:1,money:100,xp:0,shop:1,day:1,up:{},accs:["none"],inv:{},layout:Dt[0].adds.map(i=>[...i]),ach:[],st:Object.fromEntries(em.map(i=>[i,0])),mis:[[0,0],[2,0],[3,0]],misNext:4,best:{},at:0}}var gn=(i,e,t,n=e)=>Number.isFinite(i)?Jt(Math.floor(i),e,t):n;function tl(i){let e=tm();if(!i||typeof i!="object"||i.v!==1)return e;e.money=gn(i.money,0,9999999,100),e.xp=gn(i.xp,0,9999999),e.shop=gn(i.shop,1,Dt.length),e.day=gn(i.day,1,9999),e.at=gn(i.at,0,9e15);for(let t of Hi)e.up[t.id]=gn(i.up?.[t.id],0,t.max);e.accs=["none",...li.filter(t=>t.id!=="none"&&Array.isArray(i.accs)&&i.accs.includes(t.id)).map(t=>t.id)];for(let t of mt){let n=gn(i.inv?.[t.id],0,50);n&&(e.inv[t.id]=n)}e.ach=hi.filter(t=>Array.isArray(i.ach)&&i.ach.includes(t.id)).map(t=>t.id);for(let t of em)e.st[t]=gn(i.st?.[t],0,99999999);Array.isArray(i.mis)&&i.mis.length===3&&(e.mis=i.mis.map(t=>[gn(t?.[0],0,Mi.length-1),gn(t?.[1],0,1e6)])),e.misNext=gn(i.misNext,0,1e6,4);for(let t of["exp",...Gn.map(n=>n.id)])i.best?.[t]&&(e.best[t]=gn(i.best[t],0,1e6));if(Array.isArray(i.layout)){let t=Dt[e.shop-1],n=[];for(let s of i.layout.slice(0,200)){if(!Array.isArray(s))continue;let r=[String(s[0]),gn(s[1],0,t.w-1),gn(s[2],0,t.h-1),gn(s[3],0,3)];Os(n,r,e.shop)?n.push(r):mt.some(a=>a.id===r[0])&&(e.inv[r[0]]=(e.inv[r[0]]||0)+1)}e.layout=n}return e}function ui(i){let e=mt.find(n=>n.id===i[0]),t=[[i[1],i[2]]];return e&&e.w===2&&t.push(i[3]%2?[i[1],i[2]+1]:[i[1]+1,i[2]]),t}function Os(i,e,t){if(!mt.some(r=>r.id===e[0]))return!1;let n=Dt[t-1],s=new Set;for(let r of i)for(let[a,o]of ui(r))s.add(a+","+o);for(let[r,a]of n.walls)s.add(r+","+a);for(let r of["1,0","1,1","1,2","2,2"])s.add(r);return ui(e).every(([r,a])=>r>=0&&a>=0&&r<n.w&&a<n.h&&!s.has(r+","+a))}var Cr=i=>{let e={},t=0;for(let n of i){let s=mt.find(r=>r.id===n[0]);e[s.id]=(e[s.id]||0)+1,e[s.id]<=3&&(t+=s.style)}return t};var Wi=class{w;h;solid;constructor(e,t){let n=Dt[e-1];this.w=n.w,this.h=n.h,this.solid=new Uint8Array(this.w*this.h);for(let[s,r]of n.walls)this.solid[r*this.w+s]=1;for(let s of t)for(let[r,a]of ui(s))this.solid[a*this.w+r]=1}blocked(e,t){return e===mn.x&&(t===-1||t===-2)?!1:e<0||t<0||e>=this.w||t>=this.h||this.solid[t*this.w+e]===1}flood(e,t){let n=new Int16Array(this.w*this.h).fill(-1);if(this.blocked(e,t))return n;let s=[t*this.w+e];n[s[0]]=0;for(let r=0;r<s.length;r++){let a=s[r]%this.w,o=s[r]/this.w|0;for(let[c,l]of[[1,0],[-1,0],[0,1],[0,-1]]){let h=a+c,u=o+l;if(u<0||this.blocked(h,u))continue;let d=u*this.w+h;n[d]<0&&(n[d]=n[s[r]]+1,s.push(d))}}return n}path(e,t,n,s){let r=this.w+2,a=this.h+3,o=(y,g)=>(g+2)*r+y+1,c=new Int32Array(r*a).fill(-1),l=o(e,t),h=o(n,s);if(l===h)return[[n,s]];let u=[l];c[l]=l;for(let y=0;y<u.length;y++){let g=u[y];if(g===h)break;let m=g%r-1,p=(g/r|0)-2;for(let[E,S]of[[1,0],[-1,0],[0,1],[0,-1]]){let x=m+E,_=p+S;if(x<0||_<-2||x>=this.w||_>=this.h)continue;let w=o(x,_);c[w]>=0||w!==h&&this.blocked(x,_)||(c[w]=g,u.push(w))}}if(c[h]<0)return[];let d=[],f=h;for(;f!==l;)d.push([f%r-1,(f/r|0)-2]),f=c[f];return d.reverse()}},Ar=.3;function nl(i,e,t,n,s){let r=(o,c)=>{for(let l=Math.floor(o-Ar);l<=Math.floor(o+Ar);l++)for(let h=Math.floor(c-Ar);h<=Math.floor(c+Ar);h++)if(h<0||i.blocked(l,h))return!0;return!1},a=Math.max(1,Math.ceil(Math.max(Math.abs(t),Math.abs(n))/.2));t/=a,n/=a;for(let o=0;o<a;o++)r(e.x+t,e.z)||(e.x+=t),r(e.x,e.z+n)||(e.z+=n);for(let o of s){let c=e.x-o.x,l=e.z-o.z,h=Math.hypot(c,l);if(h>.001&&h<Ar*1.9){let u=(Ar*1.9-h)/h*.5,d=e.x+c*u,f=e.z+l*u;r(d,e.z)||(e.x=d),r(e.x,f)||(e.z=f)}}}var L_=["#f2c39c","#e0a577","#c98a58","#a86b41","#83502f","#6a3e26","#f7d3b3"],D_=["#1c1513","#2b1c14","#4a2d1a","#6b4423","#a9743a","#d8b25e","#8c2f1b","#77777d"],U_=["#e0473e","#2f6fd0","#2f9e62","#f0a72e","#8453b5","#f2efe6","#2b2b33","#e9779b","#25a2a8"];function qi(i,e){let t=Ta(i);return{name:Vi(t,Xp),person:Math.floor(t()*Yc.length),skin:Vi(t,L_),hair:t()<.06?"#3f7de0":Vi(t,D_),curly:t()<.4?1:0,shirt:Vi(t,U_),pants:Vi(t,["#2c3550","#3b3b42","#7a6248","#4d5a3f"]),shoes:Vi(t,["#f2f2f2","#222226","#c23b32"]),beard:t()<.35?1+Math.floor(t()*2):0,glasses:t()<.22?1:0,brow:t(),wantsWash:t()<.4,wantsProd:t()<.35,special:e?1+Math.floor(t()*Jc.length):0,long:t()<.3}}var N_=["low","mid","high","taper","risco","topete"],k_=5,Rr=class i{constructor(e,t=Math.random){this.save=e;this.rand=t;this.grid=new Wi(e.shop,e.layout),this.round=this.newRound("carreira",0)}save;rand;phase="lobby";paused=!1;tickN=0;players=[];clients=[];stations=new Map;floor=[];grid;round;result=null;host="";dup=!1;dirtySave=!1;events=[];seq=1;cid=1;fid=1;time=0;layoutVer=1;metaVer=1;onSave=()=>{};newRound(e,t){let n=Gn[t],s=e==="livre"?0:e==="desafio"?n.time:e==="expediente"?300:Math.min(330,200+this.save.day*8);return{mode:e,arg:t,left:s,total:s,over:0,money:0,tips:0,cuts:0,perfect:0,q:0,lost:0,combo:0,best:0,spawn:1.5,n:0,guide:!(e==="desafio"&&n.noGuide)}}ev(...e){this.events.push({t:this.time,e:[this.seq++,...e]}),this.events.length>24&&this.events.shift()}up(e){return this.save.up[e]||0}get team(){return hs(this.save.xp)}join(e,t){let n=this.players.find(a=>a.id===e);if(n)return n.conn=!0,n.gone=0,n.ack=0,t&&(n.name=bu(t)),this.metaVer++,n;if(this.players.length>=k_)return null;let s=new Set(this.players.map(a=>a.char)),r={id:e,name:bu(t),char:Vt.findIndex((a,o)=>!s.has(o)),acc:0,x:3+this.players.length*.8,z:3.5,ang:0,conn:!0,gone:0,ack:0,dx:0,dz:0,run:!1,hold:!1,carry:0,follow:0,cut:-1,ab:0,cd:0,budget:10,anim:0,pk:0,pid:0,parg:0,cuts:0,helps:0,tasks:0,emoteT:0};return this.players.push(r),this.host||(this.host=e),this.metaVer++,this.ev("join",r.name),r}drop(e){let t=this.players.find(n=>n.id===e);t&&(t.conn=!1,t.dx=t.dz=0,t.hold=!1,t.cut=-1,this.metaVer++)}leave(e){let t=this.players.find(n=>n.id===e);t&&(this.release(t),this.players=this.players.filter(n=>n!==t),this.ev("left",t.name),this.host===e&&(this.host=(this.players.find(n=>n.conn)||this.players[0])?.id||""),this.metaVer++)}release(e){let t=this.clients.find(n=>n.id===e.follow);t&&t.st===2&&this.toWait(t),e.follow=0,e.cut=-1,e.carry&&(this.floor.push({id:this.fid++,k:e.carry,x:e.x,z:e.z}),e.carry=0)}cmd(e,t){let n=this.players.find(c=>c.id===e);if(!n||!Array.isArray(t))return;let s=e===this.host,r=this.save,a=(c,l,h)=>Number.isFinite(c)?Jt(c,l,h):l,o=this.phase==="lobby";switch(t[0]){case"i":{let c=a(t[1],-1,1),l=a(t[2],-1,1);Number.isFinite(t[1])||(c=0),Number.isFinite(t[2])||(l=0);let h=Math.hypot(c,l);h>1&&(c/=h,l/=h),n.dx=c,n.dz=l,n.run=!!t[3],n.hold=!!t[4];return}case"a":this.live&&this.action(n);return;case"q":this.live&&this.ability(n);return;case"x":n.cut=-1;return;case"k":this.live&&this.stroke(n,t);return;case"f":this.live&&this.finish(n);return;case"char":{let c=Math.floor(a(t[1],0,Vt.length-1));this.phase!=="play"&&(this.dup||!this.players.some(l=>l!==n&&l.char===c))&&(n.char=c,this.metaVer++);return}case"name":n.name=bu(t[1]),this.metaVer++;return;case"acc":{let c=Math.floor(a(t[1],0,li.length-1));r.accs.includes(li[c].id)&&(n.acc=c,this.metaVer++);return}case"emote":n.emoteT<=0&&(n.emoteT=1.2,this.ev("emote",this.players.indexOf(n),Math.floor(a(t[1],0,Ma.length-1))));return;case"pause":this.phase==="play"&&(this.paused=!!t[1],this.metaVer++,this.ev(this.paused?"pause":"resume",n.name));return;case"pcut":if(this.live&&this.round.mode==="livre"){let c=this.clients.find(l=>l.spot===n.cut);c&&this.resetPractice(c,Math.floor(a(t[1],0,Zt.length-1)))}return}if(s)switch(t[0]){case"start":o&&["carreira","expediente","livre","desafio"].includes(t[1])&&this.start(t[1],Math.floor(a(t[2],0,Gn.length-1)));return;case"end":this.phase==="play"&&(this.paused=!1,this.end());return;case"lobby":this.phase==="result"&&(this.phase="lobby",this.result=null,this.metaVer++);return;case"dup":if(o){if(this.dup=!!t[1],!this.dup){let c=new Set;for(let l of this.players)c.has(l.char)&&(l.char=Vt.findIndex((h,u)=>!c.has(u)&&!this.players.some(d=>d.char===u))),c.add(l.char)}this.metaVer++}return;case"kick":t[1]!==e&&this.players.some(c=>c.id===t[1])&&(this.leave(t[1]),this.kicked.push(t[1]));return;case"buyU":{let c=Hi.find(u=>u.id===t[1]);if(!o||!c)return;let l=this.up(c.id),h=$c(c,l);l<c.max&&this.spend(h)&&(r.up[c.id]=l+1,this.saved());return}case"buyA":{let c=li.find(l=>l.id===t[1]);o&&c&&!r.accs.includes(c.id)&&this.team>=c.team&&this.spend(c.price)&&(r.accs.push(c.id),this.saved());return}case"buyF":{let c=mt.find(u=>u.id===t[1]);if(!o||!c||c.lvl>r.shop)return;let l=r.layout.filter(u=>u[0]===c.id).length+(r.inv[c.id]||0),h=c.id==="chair"?Dt[r.shop-1].chairs:c.max??12;l<h&&this.spend(c.price)&&(r.inv[c.id]=(r.inv[c.id]||0)+1,this.saved());return}case"expand":{let c=Dt[r.shop];if(!o||!c||this.team<c.team||!this.spend(c.cost))return;r.shop++;for(let l of c.adds)Os(r.layout,l,r.shop)?r.layout.push([...l]):r.inv[l[0]]=(r.inv[l[0]]||0)+1;this.relayout(),this.ev("expand",r.shop),this.checkAch(),this.saved();return}case"put":{let c=[String(t[1]),Math.floor(a(t[2],0,99)),Math.floor(a(t[3],0,99)),Math.floor(a(t[4],0,3))];o&&(r.inv[c[0]]||0)>0&&this.okLayout([...r.layout,c],r.layout,c)?(r.inv[c[0]]--,r.inv[c[0]]||delete r.inv[c[0]],r.layout.push(c),this.relayout(),this.checkAch(),this.saved()):this.ev("no","N\xE3o cabe aqui ou bloqueia a passagem.");return}case"move":{let c=Math.floor(a(t[1],0,999)),l=r.layout[c];if(!o||!l)return;let h=[l[0],Math.floor(a(t[2],0,99)),Math.floor(a(t[3],0,99)),Math.floor(a(t[4],0,3))],u=r.layout.filter((d,f)=>f!==c);this.okLayout([...u,h],u,h)?(r.layout[c]=h,this.relayout(),this.saved()):this.ev("no","N\xE3o cabe aqui ou bloqueia a passagem.");return}case"store":{let c=Math.floor(a(t[1],0,999)),l=r.layout[c];o&&l&&(r.layout.splice(c,1),r.inv[l[0]]=(r.inv[l[0]]||0)+1,this.relayout(),this.saved());return}}}kicked=[];spend(e){return this.save.money<e?(this.ev("no","Dinheiro insuficiente."),!1):(this.save.money-=e,this.ev("buy"),!0)}saved(){this.metaVer++,this.dirtySave=!0}relayout(){this.grid=new Wi(this.save.shop,this.save.layout),this.layoutVer++}okLayout(e,t,n){if(!Os(t,n,this.save.shop))return!1;let s=new Wi(this.save.shop,e),r=s.flood(mn.x,mn.z);return e.every(a=>mt[bi(a[0])].kind==="decor"||ui(a).some(([o,c])=>[[1,0],[-1,0],[0,1],[0,-1]].some(([l,h])=>{let u=o+l,d=c+h;return u>=0&&d>=0&&u<s.w&&d<s.h&&r[d*s.w+u]>=0})))}get live(){return this.phase==="play"&&!this.paused}idx(e){return this.save.layout.map((t,n)=>[t,n]).filter(([t])=>t[0]===e).map(([,t])=>t)}start(e,t){let n=this.idx("chair");if(!n.length){this.ev("no","Coloque pelo menos uma cadeira de barbeiro.");return}if(!this.idx("rack").length||!this.idx("stock").length){this.ev("no","Faltam o painel de ferramentas e o estoque de capas.");return}this.phase="play",this.paused=!1,this.result=null,this.clients=[],this.floor=[],this.round=this.newRound(e,t),this.events=[];let s=[5,7,15,31][e==="livre"?3:this.up("kit")];this.stations.clear();for(let a of n)this.stations.set(a,{client:0,tools:s,cape:!1,dirty:0});let r=this.freeTiles(3,3);this.players.forEach((a,o)=>{let[c,l]=r[o*2]||[2,3];Object.assign(a,{x:c+.5,z:l+.5,ang:0,dx:0,dz:0,carry:0,follow:0,cut:-1,ab:0,cd:0,cuts:0,helps:0,tasks:0,anim:0})}),e==="livre"&&n.slice(0,Math.max(1,this.players.length)).forEach((a,o)=>{let c=this.spawn(!0);this.sit(c,a),this.stations.get(a).cape=!0;let l=this.players[o];if(l){let h=this.beside(a);l.x=h[0]+.5,l.z=h[1]+.5,l.cut=a}}),this.metaVer++,this.ev("start",e)}beside(e){let t=this.save.layout[e],n=this.grid.flood(mn.x,mn.z);for(let[s,r]of[[1,0],[-1,0],[0,1],[0,-1]]){let a=t[1]+s,o=t[2]+r;if(a>=0&&o>=0&&a<this.grid.w&&o<this.grid.h&&n[o*this.grid.w+a]>=0)return[a,o]}return[2,2]}freeTiles(e,t){let n=this.grid,s=n.flood(mn.x,mn.z),r=[];for(let a=1;a<n.h;a++)for(let o=0;o<n.w;o++)s[a*n.w+o]>=0&&!(o===1&&a<3)&&r.push([o,a]);return r.sort((a,o)=>Math.hypot(a[0]-e,a[1]-t)-Math.hypot(o[0]-e,o[1]-t))}spawn(e=!1){let t=this.round,n=t.mode==="desafio"?Gn[t.arg]:null,s=this.team,r=Math.floor(this.rand()*2**31),a=!e&&(n?.special||t.mode!=="livre"&&s>=2&&this.rand()<.07+Math.min(.13,s*.01)),o=qi(r,!!a),c=Zt.map((m,p)=>p).filter(m=>n?.cuts?n.cuts.includes(Zt[m].id):Zt[m].lvl<=Math.max(s,a?3:1));if(a&&!n?.cuts){let m=c.filter(p=>Zt[p].hard>=3);m.length&&(c=m)}let l=e||this.save.st.cuts===0&&t.n===0?0:Vi(this.rand,c),h=Gi(l,r),u=Fs(l,r),d=pu[o.person],f=t.mode==="expediente"?1-Math.min(.35,t.n*.02):1-Math.min(.25,this.save.day*.008),y=95*d[0]*(1+this.up("comfort")*.12)*f*(n?.patience??1)*(this.players.length===1?1.25:1),g={id:this.cid++,seed:r,sp:!!a,look:o,cut:l,x:mn.x+.5,z:-1.5,ang:0,st:0,pat:y,max:y,path:[],spot:-1,seat:!1,head:u,start:[...u.len],target:h,needWash:!e&&o.wantsWash&&this.idx("wash").length>0,wash:0,prod:!e&&o.wantsProd&&this.idx("products").length>0,hasProd:!1,owner:"",pay:0,tip:0,t:0,hands:new Set,q:0,say:3+this.rand()*8,coffee:!1,ver:1};return t.n++,this.clients.push(g),g}resetPractice(e,t){e.cut=t,e.seed=Math.floor(this.rand()*2**31),e.look=qi(e.seed,!1),e.target=Gi(t,e.seed),e.head=Fs(t,e.seed),e.start=[...e.head.len],e.hasProd=!1,e.prod=!1,e.ver++}toWait(e){e.st=0,e.owner="",e.seat=!1,e.spot=-1;let t=new Set(this.clients.filter(s=>s!==e&&s.spot>=0&&s.st<=1).map(s=>s.spot)),n=this.grid.w;for(let s of this.idx("sofa"))for(let[r,a]of ui(this.save.layout[s]))if(!t.has(a*n+r)){let o=this.grid.path(Math.floor(e.x),Math.floor(e.z),r,a);if(o.length){e.path=o,e.spot=a*n+r,e.seat=!0;return}}for(let[s,r]of this.freeTiles(2,4))if(!t.has(r*n+s)){let a=this.grid.path(Math.floor(e.x),Math.floor(e.z),s,r);if(a.length){e.path=a,e.spot=r*n+s;return}}}sit(e,t){let n=this.save.layout[t];e.st=7,e.x=n[1]+.5,e.z=n[2]+.5,e.ang=n[3]*Math.PI/2,e.spot=t,e.path=[],e.t=0,this.stations.get(t).client=e.id}go(e,t,n){let s=this.save.layout[t];e.st=n,e.spot=t,e.owner="",e.path=this.grid.path(Math.floor(e.x),Math.floor(e.z),s[1],s[2]),e.path.length||(e.path=[[s[1],s[2]]])}bye(e,t){e.st=t?10:11,e.spot=-1,e.seat=!1,e.path=this.grid.path(Math.floor(e.x),Math.floor(e.z),mn.x,-2),e.path.length||(e.path=[[mn.x,-2]])}look(e){let t=Math.sin(e.ang),n=Math.cos(e.ang),s=this.save.layout,r=9,a=[0,0,0],o=(h,u,d,f,y=0,g=0,m=1.4)=>{let p=h-e.x,E=u-e.z,S=Math.hypot(p,E);if(S>m)return;let x=S-.45*(p*t+E*n)/(S||1)+g;x<r&&(r=x,a=[d,f,y])},c=this.clients.find(h=>h.id===e.follow);for(let h of this.clients)h.st===1&&(e.carry===vu&&!h.coffee?o(h.x,h.z,17,h.id):c||o(h.x,h.z,1,h.id,0,e.carry?.3:0,1.6));if(!e.carry)for(let h of this.floor)o(h.x,h.z,18,h.id,h.k,-.1,1);let l=e.carry>=1&&e.carry<=5;for(let h=0;h<s.length;h++){let u=s[h],d=u[0],f=0,y=h,g=0,m=0;if(d==="chair"){let p=this.stations.get(h);if(!p)continue;let E=this.clients.find(x=>x.id===p.client),S=l&&!(p.tools&1<<e.carry-1);E&&E.st===7?e.carry===gu&&!p.cape?f=7:S?(f=8,g=e.carry):e.carry===xu&&!E.hasProd?f=16:e.carry?(f=20,m=.7):p.cape?f=this.players.some(x=>x!==e&&x.cut===h)?21:9:(f=10,m=.5):E||(p.dirty>0?e.carry===yu?(f=11,m=-.5):(f=12,m=.5):c?(f=2,m=-.4):S&&(f=8,g=e.carry))}else if(d==="wash"){let p=this.clients.find(E=>E.spot===h&&E.st>=3&&E.st<=5);p?p.st===4?(f=13,m=-.3):p.st===5&&!c&&(f=14):c?.needWash&&(f=3,m=-.5)}else if(d==="reception")this.clients.some(p=>p.st===9&&p.spot===h)&&(f=15,m=-.3);else if(d==="rack")e.carry?l&&(e.carry<5?(f=5,g=e.carry+1):(f=6,g=e.carry)):(f=4,g=this.wantTool());else{let p=d==="stock"?gu:d==="broom"?yu:d==="products"?xu:d==="coffee"?vu:0;p&&(e.carry?e.carry===p&&(f=6,g=p):(f=4,g=p))}if(f){let p=0,E=0,S=9;for(let[x,_]of ui(u)){let w=Math.hypot(x+.5-e.x,_+.5-e.z);w<S&&(S=w,p=x+.5,E=_+.5)}o(p,E,f,y,g,m)}}return a[0]===0&&e.carry?[19,0,e.carry]:a}wantTool(){let e=[0,2,1,3,4],t=[...this.stations.values()].sort((n,s)=>(s.client?1:0)-(n.client?1:0));for(let n of t)for(let s of e)if(!(n.tools&1<<s)&&!this.players.some(r=>r.carry===s+1))return s+1;return 1}action(e){if(e.cut>=0)return;let[t,n,s]=this.look(e),r=this.clients.find(c=>c.id===n),a=this.stations.get(n),o=this.clients.find(c=>c.id===e.follow);switch(t){case 1:r&&(r.st=2,r.owner=e.id,r.seat=!1,r.spot=-1,r.path=[],r.t=0,e.follow=r.id,this.sfx("ui",e));break;case 14:{let c=this.clients.find(l=>l.spot===n&&l.st===5);c&&(c.st=2,c.owner=e.id,c.spot=-1,c.path=[],e.follow=c.id,this.sfx("ui",e));break}case 2:o&&a&&!a.client&&(a.client=o.id,e.follow=0,this.go(o,n,6),this.sfx("ui",e));break;case 3:o&&(e.follow=0,this.go(o,n,3),this.sfx("ui",e));break;case 4:case 5:e.carry=s,this.sfx("pick",e);break;case 6:e.carry=0,this.sfx("put",e);break;case 7:a&&(a.cape=!0,e.carry=0,e.tasks++,this.sfx("put",e));break;case 8:a&&(a.tools|=1<<s-1,e.carry=0,e.tasks++,this.sfx("put",e));break;case 16:{let c=this.clients.find(l=>l.id===a?.client);c&&(c.hasProd=!0,e.carry=0,e.tasks++,this.sfx("put",e));break}case 9:case 21:e.cut=n,e.hold=!1,this.sfx("ui",e);break;case 15:{let c=this.clients.find(l=>l.st===9&&l.spot===n);c&&(e.tasks++,this.charge(c,!0));break}case 17:r&&(r.coffee=!0,r.pat=Math.min(r.max,r.pat+r.max*.5),e.carry=0,e.tasks++,this.bump("coffees"),this.say(r,"coffee"),this.sfx("put",e));break;case 18:{let c=this.floor.findIndex(l=>l.id===n);c>=0&&(e.carry=this.floor[c].k,this.floor.splice(c,1),this.sfx("pick",e));break}case 19:this.floor.push({id:this.fid++,k:e.carry,x:e.x,z:e.z}),this.floor.length>12&&this.floor.shift(),e.carry=0,this.sfx("put",e);break;case 10:this.ev("tip",this.players.indexOf(e),"Pegue uma capa no estoque");break;case 12:this.ev("tip",this.players.indexOf(e),"Pegue uma vassoura");break;case 20:this.ev("tip",this.players.indexOf(e),"Solte o que est\xE1 na m\xE3o primeiro");break}}ability(e){if(e.cd>0)return;let t=Vt[e.char];if(t.id==="gabriel"){let n=e.cut>=0?e.cut:[...this.stations].filter(([,r])=>r.client).map(([r])=>r).sort((r,a)=>this.fd(e,r)-this.fd(e,a))[0],s=this.clients.find(r=>r.st===7&&r.spot===n);if(!s){this.ev("tip",this.players.indexOf(e),"Nenhum cliente na cadeira");return}s.head.fin=65535,s.hands.add(e.id),s.ver++}else if(t.id==="renata")for(let n of this.clients)n.st<10&&(n.pat=Math.min(n.max,n.pat+n.max*.45));else if(t.id==="henrique"){let n=0;for(let s of this.stations.values())s.dirty>0&&(s.dirty=0,n++,this.bump("sweeps"),e.tasks++);if(!n){this.ev("tip",this.players.indexOf(e),"Nenhuma cadeira suja");return}}e.cd=t.cd,e.ab=t.dur,this.ev("ability",this.players.indexOf(e),e.char)}fd(e,t){let n=this.save.layout[t];return Math.hypot(n[1]+.5-e.x,n[2]+.5-e.z)}stroke(e,t){let n=this.stations.get(e.cut),s=n&&this.clients.find(d=>d.id===n.client&&d.st===7),r=t[1]|0,a=t[3];if(!n||!s||!n.cape||r<0||r>4||!(n.tools&1<<r)||!Array.isArray(a))return;let o=Jt(t[2]|0,0,r===3?1:8),c=0,[l,h]=this.brush(e,r),u=e.ab>0&&Vt[e.char].id==="nathanael"?s.target:void 0;for(let d=0;d+1<a.length&&d<40&&!(e.budget<1||!Number.isFinite(a[d])||!Number.isFinite(a[d+1]));d+=2)e.budget--,c+=Kc(s.head,r,o,a[d],Jt(a[d+1],-90,90),l,h,u);c&&(s.ver++,s.hands.has(e.id)||(s.hands.add(e.id),s.hands.size===2&&this.bump("coop"))),e.anim=.35}brush(e,t){let n=Vt[e.char].pre-3,s=jc[t];return t===0?[s*(1+this.up("clip")*.12),1]:t===1?[s*(1+this.up("sciss")*.1),1+Math.floor(this.up("sciss")/3)]:t===3?[s*(1+this.up("razor")*.15),1]:[s,1+n*.12]}finish(e){let t=this.stations.get(e.cut),n=t&&this.clients.find(_=>_.id===t.client&&_.st===7);if(!t||!n||n.q)return;let s=this.round,r=Qc(n.head,n.target,n.start,n.prod,n.hasProd),a=pu[n.look.person],o=Zt[n.cut],c=this.players.filter(_=>n.hands.has(_.id)),l=c.length?c.reduce((_,w)=>_+Vt[w.char].pre,0)/c.length:3,h=Jt(r.total+(l-3)*.012+this.up("razor")*.015*(r.prec>.4?1:0),0,1);n.needWash&&(h=Math.max(0,h-.08));let u=Jt(h-a[1]-(n.sp?.05:0),0,1),d=u>=.55;n.q=Math.max(.01,h);let f=this.save.layout.some(_=>_[0]==="bench"&&Math.hypot(_[1]-this.save.layout[e.cut][1],_[2]-this.save.layout[e.cut][2])<=1.5),y=Math.max(3,...c.map(_=>Vt[_.char].charm));if(n.pay=u<.25?0:Math.round(o.price*(n.sp?2:1)*(.25+u*.95)),n.tip=u<.7?0:Math.round(o.price*(u-.55)*a[2]*(n.sp?1.6:1)*(.5+n.pat/n.max)*(f?1.1:1)*(1+this.up("fame")*.1)*(1+(y-3)*.12)*(1+Math.min(.4,Cr(this.save.layout)*.01))*(1+Math.min(.5,s.combo*.1))),s.mode==="livre"){this.ev("eval",n.id,di(r.prec),di(r.sym),di(r.len),di(r.fin),di(h),0,0,this.players.indexOf(e)),this.resetPractice(n,n.cut),n.q=0;return}this.ev("eval",n.id,di(r.prec),di(r.sym),di(r.len),di(r.fin),di(h),n.pay,n.tip,this.players.indexOf(e)),s.cuts++,s.q+=h,e.cuts++;for(let _ of c)_!==e&&_.helps++;s.combo=d?s.combo+1:0,s.best=Math.max(s.best,s.combo),this.bump("cuts"),h>=.9&&(s.perfect++,this.bump("perfect")),N_.includes(o.id)&&u>=.5&&this.bump("fades"),n.sp&&d&&this.bump("special"),s.combo>this.save.st.bestCombo&&this.bump("bestCombo",s.combo-this.save.st.bestCombo),this.save.xp+=Math.round((6+o.hard*4)*(.3+h)*(s.mode==="carreira"?1:.7)),this.saved(),this.say(n,u>=.8?"great":u>=.45?"ok":"bad");for(let _ of this.players)_.cut===e.cut&&_!==e&&(_.cut=-1);e.cut=-1,t.client=0,t.cape=!1,t.dirty=100,n.pat=n.max;let g=this.idx("reception").sort((_,w)=>this.clients.filter(A=>A.spot===_&&A.st>=8&&A.st<=9).length-this.clients.filter(A=>A.spot===w&&A.st>=8&&A.st<=9).length)[0];if(!n.pay||g===void 0){n.pay?this.charge(n,!1):this.bye(n,!1);return}n.st=8,n.spot=g,n.t=0;let m=this.clients.filter(_=>_!==n&&_.spot===g&&(_.st===8||_.st===9)).length,p=this.save.layout[g],E=this.freeTiles(p[1]+.5,p[2]-1),[S,x]=E[Math.min(m,E.length-1)];n.path=this.grid.path(Math.floor(n.x),Math.floor(n.z),S,x)}charge(e,t){if(e.st>=10)return;let n=t?e.tip:0,s=this.round.mode==="carreira"?1:.5,r=this.round;this.bye(e,!0),r.money+=e.pay+n,r.tips+=n,this.save.money+=Math.round((e.pay+n)*s),this.bump("earned",e.pay+n),n&&this.bump("tips",n),this.saved(),this.ev("pay",e.pay,n,Math.round(e.x*10),Math.round(e.z*10))}sfx(e,t){this.ev("sfx",e,Math.round(t.x*10),Math.round(t.z*10))}say(e,t){this.ev("say",e.id,t,Math.floor(this.rand()*Zc[t].length))}bump(e,t=1){let n=this.save;n.st[e]+=t,n.mis.forEach((s,r)=>{let a=Mi[s[0]];if(a.stat===e&&(s[1]+=t,s[1]>=a.goal)){n.money+=a.prize,this.ev("mission",s[0]);let o=n.misNext%Mi.length;for(;n.mis.some(c=>c[0]===o);)o=(o+1)%Mi.length;n.mis[r]=[o,0],n.misNext=o+1}}),this.checkAch(),this.saved()}checkAch(){let e=this.save;for(let t=0;t<hi.length;t++){let n=hi[t];if(e.ach.includes(n.id))continue;(n.stat==="shop"?e.shop:n.stat==="team"?this.team:n.stat==="style"?Cr(e.layout):e.st[n.stat])>=n.goal&&(e.ach.push(n.id),e.money+=n.prize,this.ev("ach",t))}}end(){let e=this.round,t=this.save;if(this.phase!=="play")return;for(let l of this.players)l.cut=-1,l.follow=0,l.dx=l.dz=0,l.carry=0;for(let l of[...this.clients])(l.st===8||l.st===9)&&this.charge(l,!1);let n=e.cuts?e.q/e.cuts:0,s=Gn[e.arg],r=0,a=!1,o=0,c=!1;if(e.mode==="livre"){this.phase="lobby",this.clients=[],this.metaVer++;return}if(e.mode==="desafio")a=(s.what==="money"?e.money:s.what==="cuts"?e.cuts:e.perfect)>=s.goal&&n>=.4,a&&(o=t.best[s.id]?Math.round(s.prize/4):s.prize,t.best[s.id]=Math.max(t.best[s.id]||0,e.money)),r=a?n>.8?3:n>.6?2:1:0;else{let l=(90+35*this.players.length)*(1+this.idx("chair").length*.2);r=e.money>=l*2?3:e.money>=l*1.2?2:e.money>=l*.5?1:0,n<.5&&(r=Math.min(r,1)),o=r*30,e.mode==="expediente"?(c=e.money>(t.best.exp||0),c&&(t.best.exp=e.money)):e.cuts&&(t.day++,this.bump("days"))}t.money+=o,t.xp+=r*15,this.result={mode:e.mode,arg:e.arg,money:e.money,tips:e.tips,cuts:e.cuts,perfect:e.perfect,lost:e.lost,best:e.best,avg:di(n),stars:r,win:a,prize:o,rec:c,per:this.players.map(l=>[l.name,l.char,l.cuts,l.helps,l.tasks])},this.phase="result",this.clients=[],this.saved(),this.ev("end",r),this.onSave(t),this.dirtySave=!1}tick(e){for(this.time+=e,this.tickN++;this.events.length&&this.time-this.events[0].t>1.6;)this.events.shift();for(let n of[...this.players])n.conn||(n.gone+=e,n.gone>90&&this.leave(n.id));let t=this.players.find(n=>n.id===this.host);if(t&&!t.conn&&t.gone>15){let n=this.players.find(s=>s.conn);n&&(this.host=n.id,this.metaVer++,this.ev("host",n.name))}if(this.live){for(let n of this.players)this.stepPlayer(n,e);for(let n of[...this.clients])this.stepClient(n,e);this.stepRound(e)}}static speed(e,t){let n=Vt[e.char];return(2.7+n.spd*.2)*(1+t*.07)*(e.run?1.45:1)*(e.ab>0&&n.id==="joao"?1.7:1)}stepPlayer(e,t){if(e.budget=Math.min(24,e.budget+t*24),e.cd=Math.max(0,e.cd-t),e.ab=Math.max(0,e.ab-t),e.anim=Math.max(0,e.anim-t),e.emoteT-=t,e.cut>=0)if(!this.stations.get(e.cut)?.client)e.cut=-1;else{let a=this.save.layout[e.cut];e.ang=Math.atan2(a[1]+.5-e.x,a[2]+.5-e.z),e.pk=0;return}let n=i.speed(e,this.up("shoes")),s=Math.hypot(e.dx,e.dz);if(s>.05&&(e.ang=Math.atan2(e.dx,e.dz),nl(this.grid,e,e.dx*n*t,e.dz*n*t,this.players.filter(r=>r!==e))),[e.pk,e.pid,e.parg]=this.look(e),e.hold&&s<.3){let r=(1+this.up("clean")*.25)*(.7+Vt[e.char].wash*.15);if(e.pk===13){let a=this.clients.find(o=>o.spot===e.pid&&o.st===4);a&&(e.anim=.3,a.wash+=t*26*r,a.wash>=100&&(a.wash=100,a.st=5,a.needWash=!1,a.head.wet=100,a.ver++,e.tasks++,this.bump("washes"),this.sfx("done",e)))}else if(e.pk===11){let a=this.stations.get(e.pid);a&&(e.anim=.3,a.dirty-=t*38*r,a.dirty<=0&&(a.dirty=0,e.tasks++,this.bump("sweeps"),this.sfx("done",e)))}}}stepClient(e,t){let n=e.st===11?3.4:e.st===2?3.3:2.5;if(e.t+=t,e.st===0&&e.spot<0&&!e.path.length&&this.toWait(e),e.st===2){let c=this.players.find(l=>l.id===e.owner);!c||!c.conn||c.follow!==e.id?(c&&(c.follow=0),this.toWait(e)):Math.hypot(c.x-e.x,c.z-e.z)>1.15?(e.t>.25||!e.path.length)&&(e.t=0,e.path=this.grid.path(Math.floor(e.x),Math.floor(e.z),Math.floor(c.x),Math.floor(c.z))):(e.path=[],e.ang=Math.atan2(c.x-e.x,c.z-e.z))}if(e.path.length){let[c,l]=e.path[0],h=c+.5-e.x,u=l+.5-e.z,d=Math.hypot(h,u),f=n*t;d>.02&&(e.ang=Math.atan2(h,u)),d<=f?(e.x=c+.5,e.z=l+.5,e.path.shift(),e.path.length||this.arrive(e)):(e.x+=h/d*f,e.z+=u/d*f)}else e.st===8&&this.arrive(e);if(this.round.mode==="livre"||e.st>=10)return;let r=e.st===7&&this.players.some(c=>c.cut===e.spot),a=e.st===1?e.seat?.6:1:e.st===2?.4:e.st===5?.7:e.st===7?r?.12:.4:e.st===9?.5:e.st===4?.2:0,o=this.idx("tv").length||this.idx("arcade").length?.88:1;if(e.pat-=t*a*o,e.st===9&&e.t>28){this.charge(e,!1);return}if((e.say-=t)<0&&(e.say=7+this.rand()*9,e.st===1||e.st===5?this.say(e,e.pat<e.max*.3?"mad":"wait"):r&&this.say(e,"cut")),e.pat<=0){this.say(e,"leave"),this.round.lost++,this.round.combo=0,this.bump("lost");let c=this.stations.get(e.spot);c&&c.client===e.id&&(c.client=0,c.cape=!1,e.hands.size&&(c.dirty=100));for(let l of this.players)l.follow===e.id&&(l.follow=0),e.st===7&&l.cut===e.spot&&(l.cut=-1);this.bye(e,!1),this.sfx("bad",e)}}arrive(e){let t=this.save.layout,n=s=>{e.ang=t[s][3]*Math.PI/2};switch(e.st){case 0:if(e.st=1,e.seat){let s=this.idx("sofa").find(r=>ui(t[r]).some(([a,o])=>o*this.grid.w+a===e.spot));s!==void 0&&n(s)}else e.ang=0;break;case 6:{let s=this.stations.get(e.spot);s&&(s.client=e.id),e.st=7,n(e.spot);break}case 3:e.st=4,n(e.spot);break;case 8:e.st=9,e.t=0;{let s=t[e.spot];e.ang=Math.atan2(s[1]+.5-e.x,s[2]+.5-e.z)}break;case 10:case 11:this.clients=this.clients.filter(s=>s!==e);break}}stepRound(e){let t=this.round;if(t.mode==="livre")return;let n=t.mode==="desafio"?Gn[t.arg]:null,s=this.clients.filter(r=>r.st<=5).length;if(t.left>0){t.left-=e,t.spawn-=e;let r=this.stations.size,a=Math.min(12-(this.clients.length-s),2+r);if(t.spawn<=0&&s<a&&this.clients.length<13){let o=this.spawn();this.sfx("door",o),this.say(o,"enter");let c=34/(1+(this.players.length-1)*.45)/(1+this.up("fame")*.08)/(n?.rush??1)*(t.mode==="expediente"?.9:1)*(1-Math.min(.3,this.save.day*.01));t.spawn=Math.max(6,c*(.75+this.rand()*.5))}if(t.left<=0){t.left=0,this.ev("closing");for(let o of this.clients)o.st<=1&&this.bye(o,!0)}}else t.over+=e,(!this.clients.some(a=>a.st>=2&&a.st<=9)||t.over>60)&&this.end()}dyn(){let e=this.round,t=Math.round;return{t:this.tickN,ph:this.phase[0],pz:this.paused?1:0,r:[t(e.left),e.money,e.combo,e.cuts,e.lost,e.mode[0],e.arg,e.guide?1:0,t(e.total)],p:this.players.map(n=>[n.char,t(n.x*100),t(n.z*100),t(n.ang*50),n.carry,Math.hypot(n.dx,n.dz)>.05&&n.cut<0?n.run?2:1:n.anim>0?3:0,n.cut,t(n.cd),t(n.ab*10),n.conn?1:0,n.ack,n.pk,n.pid,n.parg,n.acc,n.follow,n.id.slice(0,8)]),c:this.clients.map(n=>[n.id,n.seed,n.sp?1:0,n.cut,t(n.x*100),t(n.z*100),t(n.ang*50),n.st,t(n.pat/n.max*100),(n.needWash?1:0)|(n.prod?2:0)|(n.hasProd?4:0)|(n.seat?8:0)|(n.path.length?16:0),t(n.wash),n.spot]),s:[...this.stations].map(([n,s])=>[n,s.client,s.tools,s.cape?1:0,t(s.dirty)]),f:this.floor.map(n=>[n.id,n.k,t(n.x*100),t(n.z*100)]),e:this.events.map(n=>n.e)}}sections(){let e=this.save,t=[["meta",this.metaVer,()=>({m:e.money,x:e.xp,l:e.shop,d:e.day,u:Hi.map(n=>e.up[n.id]||0),a:e.accs,ac:e.ach.map(n=>hi.findIndex(s=>s.id===n)),ms:e.mis,b:e.best,h:this.host,dp:this.dup?1:0,n:this.players.map(n=>[n.id,n.name])})],["stats",this.metaVer,()=>e.st],["lay",this.layoutVer,()=>e.layout.map(n=>[bi(n[0]),n[1],n[2],n[3]])],["inv",this.metaVer,()=>e.inv]];this.result&&t.push(["res",this.metaVer,()=>this.result]);for(let n of this.clients)(n.ver>1||n.st>=8)&&t.push(["h"+n.id,n.ver,()=>Qp(n.head)]);return t}},di=i=>Math.round(i*100),bu=i=>String(i??"").replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e<>]/g,"").trim().slice(0,14)||"Barbeiro";var im="ABCDEFGHJKLMNPQRSTUVWXYZ23456789",sm=i=>Array.from({length:5},()=>im[Math.floor(i()*im.length)]).join(""),rm=i=>String(i??"").toUpperCase().replace(/[^A-Z0-9]/g,"").slice(0,5);var Mu=class{constructor(){this.encoder=new TextEncoder,this._pieces=[],this._parts=[]}append_buffer(e){this.flush(),this._parts.push(e)}append(e){this._pieces.push(e)}flush(){if(this._pieces.length>0){let e=new Uint8Array(this._pieces);this._parts.push(e),this._pieces=[]}}toArrayBuffer(){let e=[];for(let t of this._parts)e.push(t);return F_(e).buffer}};function F_(i){let e=0;for(let s of i)e+=s.byteLength;let t=new Uint8Array(e),n=0;for(let s of i){let r=new Uint8Array(s.buffer,s.byteOffset,s.byteLength);t.set(r,n),n+=s.byteLength}return t}function Eu(i){return new Su(i).unpack()}function wu(i){let e=new Tu,t=e.pack(i);return t instanceof Promise?t.then(()=>e.getBuffer()):e.getBuffer()}var Su=class{constructor(e){this.index=0,this.dataBuffer=e,this.dataView=new Uint8Array(this.dataBuffer),this.length=this.dataBuffer.byteLength}unpack(){let e=this.unpack_uint8();if(e<128)return e;if((e^224)<32)return(e^224)-32;let t;if((t=e^160)<=15)return this.unpack_raw(t);if((t=e^176)<=15)return this.unpack_string(t);if((t=e^144)<=15)return this.unpack_array(t);if((t=e^128)<=15)return this.unpack_map(t);switch(e){case 192:return null;case 193:return;case 194:return!1;case 195:return!0;case 202:return this.unpack_float();case 203:return this.unpack_double();case 204:return this.unpack_uint8();case 205:return this.unpack_uint16();case 206:return this.unpack_uint32();case 207:return this.unpack_uint64();case 208:return this.unpack_int8();case 209:return this.unpack_int16();case 210:return this.unpack_int32();case 211:return this.unpack_int64();case 212:return;case 213:return;case 214:return;case 215:return;case 216:return t=this.unpack_uint16(),this.unpack_string(t);case 217:return t=this.unpack_uint32(),this.unpack_string(t);case 218:return t=this.unpack_uint16(),this.unpack_raw(t);case 219:return t=this.unpack_uint32(),this.unpack_raw(t);case 220:return t=this.unpack_uint16(),this.unpack_array(t);case 221:return t=this.unpack_uint32(),this.unpack_array(t);case 222:return t=this.unpack_uint16(),this.unpack_map(t);case 223:return t=this.unpack_uint32(),this.unpack_map(t)}}unpack_uint8(){let e=this.dataView[this.index]&255;return this.index++,e}unpack_uint16(){let e=this.read(2),t=(e[0]&255)*256+(e[1]&255);return this.index+=2,t}unpack_uint32(){let e=this.read(4),t=((e[0]*256+e[1])*256+e[2])*256+e[3];return this.index+=4,t}unpack_uint64(){let e=this.read(8),t=((((((e[0]*256+e[1])*256+e[2])*256+e[3])*256+e[4])*256+e[5])*256+e[6])*256+e[7];return this.index+=8,t}unpack_int8(){let e=this.unpack_uint8();return e<128?e:e-256}unpack_int16(){let e=this.unpack_uint16();return e<32768?e:e-65536}unpack_int32(){let e=this.unpack_uint32();return e<2**31?e:e-2**32}unpack_int64(){let e=this.unpack_uint64();return e<2**63?e:e-2**64}unpack_raw(e){if(this.length<this.index+e)throw new Error(`BinaryPackFailure: index is out of range ${this.index} ${e} ${this.length}`);let t=this.dataBuffer.slice(this.index,this.index+e);return this.index+=e,t}unpack_string(e){let t=this.read(e),n=0,s="",r,a;for(;n<e;)r=t[n],r<160?(a=r,n++):(r^192)<32?(a=(r&31)<<6|t[n+1]&63,n+=2):(r^224)<16?(a=(r&15)<<12|(t[n+1]&63)<<6|t[n+2]&63,n+=3):(a=(r&7)<<18|(t[n+1]&63)<<12|(t[n+2]&63)<<6|t[n+3]&63,n+=4),s+=String.fromCodePoint(a);return this.index+=e,s}unpack_array(e){let t=new Array(e);for(let n=0;n<e;n++)t[n]=this.unpack();return t}unpack_map(e){let t={};for(let n=0;n<e;n++){let s=this.unpack();t[s]=this.unpack()}return t}unpack_float(){let e=this.unpack_uint32(),t=e>>31,n=(e>>23&255)-127,s=e&8388607|8388608;return(t===0?1:-1)*s*2**(n-23)}unpack_double(){let e=this.unpack_uint32(),t=this.unpack_uint32(),n=e>>31,s=(e>>20&2047)-1023,a=(e&1048575|1048576)*2**(s-20)+t*2**(s-52);return(n===0?1:-1)*a}read(e){let t=this.index;if(t+e<=this.length)return this.dataView.subarray(t,t+e);throw new Error("BinaryPackFailure: read index out of range")}},Tu=class{getBuffer(){return this._bufferBuilder.toArrayBuffer()}pack(e){if(typeof e=="string")this.pack_string(e);else if(typeof e=="number")Math.floor(e)===e?this.pack_integer(e):this.pack_double(e);else if(typeof e=="boolean")e===!0?this._bufferBuilder.append(195):e===!1&&this._bufferBuilder.append(194);else if(e===void 0)this._bufferBuilder.append(192);else if(typeof e=="object")if(e===null)this._bufferBuilder.append(192);else{let t=e.constructor;if(e instanceof Array){let n=this.pack_array(e);if(n instanceof Promise)return n.then(()=>this._bufferBuilder.flush())}else if(e instanceof ArrayBuffer)this.pack_bin(new Uint8Array(e));else if("BYTES_PER_ELEMENT"in e){let n=e;this.pack_bin(new Uint8Array(n.buffer,n.byteOffset,n.byteLength))}else if(e instanceof Date)this.pack_string(e.toString());else{if(e instanceof Blob)return e.arrayBuffer().then(n=>{this.pack_bin(new Uint8Array(n)),this._bufferBuilder.flush()});if(t==Object||t.toString().startsWith("class")){let n=this.pack_object(e);if(n instanceof Promise)return n.then(()=>this._bufferBuilder.flush())}else throw new Error(`Type "${t.toString()}" not yet supported`)}}else throw new Error(`Type "${typeof e}" not yet supported`);this._bufferBuilder.flush()}pack_bin(e){let t=e.length;if(t<=15)this.pack_uint8(160+t);else if(t<=65535)this._bufferBuilder.append(218),this.pack_uint16(t);else if(t<=4294967295)this._bufferBuilder.append(219),this.pack_uint32(t);else throw new Error("Invalid length");this._bufferBuilder.append_buffer(e)}pack_string(e){let t=this._textEncoder.encode(e),n=t.length;if(n<=15)this.pack_uint8(176+n);else if(n<=65535)this._bufferBuilder.append(216),this.pack_uint16(n);else if(n<=4294967295)this._bufferBuilder.append(217),this.pack_uint32(n);else throw new Error("Invalid length");this._bufferBuilder.append_buffer(t)}pack_array(e){let t=e.length;if(t<=15)this.pack_uint8(144+t);else if(t<=65535)this._bufferBuilder.append(220),this.pack_uint16(t);else if(t<=4294967295)this._bufferBuilder.append(221),this.pack_uint32(t);else throw new Error("Invalid length");let n=s=>{if(s<t){let r=this.pack(e[s]);return r instanceof Promise?r.then(()=>n(s+1)):n(s+1)}};return n(0)}pack_integer(e){if(e>=-32&&e<=127)this._bufferBuilder.append(e&255);else if(e>=0&&e<=255)this._bufferBuilder.append(204),this.pack_uint8(e);else if(e>=-128&&e<=127)this._bufferBuilder.append(208),this.pack_int8(e);else if(e>=0&&e<=65535)this._bufferBuilder.append(205),this.pack_uint16(e);else if(e>=-32768&&e<=32767)this._bufferBuilder.append(209),this.pack_int16(e);else if(e>=0&&e<=4294967295)this._bufferBuilder.append(206),this.pack_uint32(e);else if(e>=-2147483648&&e<=2147483647)this._bufferBuilder.append(210),this.pack_int32(e);else if(e>=-9223372036854776e3&&e<=9223372036854776e3)this._bufferBuilder.append(211),this.pack_int64(e);else if(e>=0&&e<=18446744073709552e3)this._bufferBuilder.append(207),this.pack_uint64(e);else throw new Error("Invalid integer")}pack_double(e){let t=0;e<0&&(t=1,e=-e);let n=Math.floor(Math.log(e)/Math.LN2),s=e/2**n-1,r=Math.floor(s*2**52),a=2**32,o=t<<31|n+1023<<20|r/a&1048575,c=r%a;this._bufferBuilder.append(203),this.pack_int32(o),this.pack_int32(c)}pack_object(e){let t=Object.keys(e),n=t.length;if(n<=15)this.pack_uint8(128+n);else if(n<=65535)this._bufferBuilder.append(222),this.pack_uint16(n);else if(n<=4294967295)this._bufferBuilder.append(223),this.pack_uint32(n);else throw new Error("Invalid length");let s=r=>{if(r<t.length){let a=t[r];if(e.hasOwnProperty(a)){this.pack(a);let o=this.pack(e[a]);if(o instanceof Promise)return o.then(()=>s(r+1))}return s(r+1)}};return s(0)}pack_uint8(e){this._bufferBuilder.append(e)}pack_uint16(e){this._bufferBuilder.append(e>>8),this._bufferBuilder.append(e&255)}pack_uint32(e){let t=e&4294967295;this._bufferBuilder.append((t&4278190080)>>>24),this._bufferBuilder.append((t&16711680)>>>16),this._bufferBuilder.append((t&65280)>>>8),this._bufferBuilder.append(t&255)}pack_uint64(e){let t=e/4294967296,n=e%2**32;this._bufferBuilder.append((t&4278190080)>>>24),this._bufferBuilder.append((t&16711680)>>>16),this._bufferBuilder.append((t&65280)>>>8),this._bufferBuilder.append(t&255),this._bufferBuilder.append((n&4278190080)>>>24),this._bufferBuilder.append((n&16711680)>>>16),this._bufferBuilder.append((n&65280)>>>8),this._bufferBuilder.append(n&255)}pack_int8(e){this._bufferBuilder.append(e&255)}pack_int16(e){this._bufferBuilder.append((e&65280)>>8),this._bufferBuilder.append(e&255)}pack_int32(e){this._bufferBuilder.append(e>>>24&255),this._bufferBuilder.append((e&16711680)>>>16),this._bufferBuilder.append((e&65280)>>>8),this._bufferBuilder.append(e&255)}pack_int64(e){let t=Math.floor(e/4294967296),n=e%2**32;this._bufferBuilder.append((t&4278190080)>>>24),this._bufferBuilder.append((t&16711680)>>>16),this._bufferBuilder.append((t&65280)>>>8),this._bufferBuilder.append(t&255),this._bufferBuilder.append((n&4278190080)>>>24),this._bufferBuilder.append((n&16711680)>>>16),this._bufferBuilder.append((n&65280)>>>8),this._bufferBuilder.append(n&255)}constructor(){this._bufferBuilder=new Mu,this._textEncoder=new TextEncoder}};var om=!0,cm=!0;function Pr(i,e,t){let n=i.match(e);return n&&n.length>=t&&parseFloat(n[t],10)}function Ei(i,e,t){if(!i.RTCPeerConnection)return;if(!Object.getOwnPropertyDescriptor(EventTarget.prototype,"addEventListener").writable){wa("Unable to polyfill events");return}let s=i.RTCPeerConnection.prototype,r=s.addEventListener;s.addEventListener=function(o,c){if(o!==e)return r.apply(this,arguments);let l=h=>{let u=t(h);u&&(c.handleEvent?c.handleEvent(u):c(u))};return this._eventMap=this._eventMap||{},this._eventMap[e]||(this._eventMap[e]=new Map),this._eventMap[e].set(c,l),r.apply(this,[o,l])};let a=s.removeEventListener;s.removeEventListener=function(o,c){if(o!==e||!this._eventMap||!this._eventMap[e])return a.apply(this,arguments);if(!this._eventMap[e].has(c))return a.apply(this,arguments);let l=this._eventMap[e].get(c);return this._eventMap[e].delete(c),this._eventMap[e].size===0&&delete this._eventMap[e],Object.keys(this._eventMap).length===0&&delete this._eventMap,a.apply(this,[o,l])},Object.defineProperty(s,"on"+e,{get(){return this["_on"+e]},set(o){this["_on"+e]&&(this.removeEventListener(e,this["_on"+e]),delete this["_on"+e]),o&&this.addEventListener(e,this["_on"+e]=o)},enumerable:!0,configurable:!0})}function lm(i){return typeof i!="boolean"?new Error("Argument type: "+typeof i+". Please use a boolean."):(om=i,i?"adapter.js logging disabled":"adapter.js logging enabled")}function hm(i){return typeof i!="boolean"?new Error("Argument type: "+typeof i+". Please use a boolean."):(cm=!i,"adapter.js deprecation warnings "+(i?"disabled":"enabled"))}function wa(){if(typeof window=="object"){if(om)return;typeof console<"u"&&typeof console.log=="function"&&console.log.apply(console,arguments)}}function Ir(i,e){cm&&console.warn(i+" is deprecated, please use "+e+" instead.")}function um(i){let e={browser:null,version:null};if(typeof i>"u"||!i.navigator||!i.navigator.userAgent)return e.browser="Not a browser.",e;let{navigator:t}=i;if(t.userAgentData&&t.userAgentData.brands){let n=t.userAgentData.brands.find(s=>s.brand==="Chromium");if(n){let s=parseInt(n.version,10);if(s>=90)return{browser:"chrome",version:s}}}if(t.mozGetUserMedia)e.browser="firefox",e.version=parseInt(Pr(t.userAgent,/Firefox\/(\d+)\./,1));else if(t.webkitGetUserMedia||i.isSecureContext===!1&&i.webkitRTCPeerConnection)e.browser="chrome",e.version=parseInt(Pr(t.userAgent,/Chrom(e|ium)\/(\d+)\./,2))||null;else if(i.RTCPeerConnection&&t.userAgent.match(/AppleWebKit\/(\d+)\./))e.browser="safari",e.version=parseInt(Pr(t.userAgent,/AppleWebKit\/(\d+)\./,1)),e.supportsUnifiedPlan=i.RTCRtpTransceiver&&"currentDirection"in i.RTCRtpTransceiver.prototype,e._safariVersion=Pr(t.userAgent,/Version\/(\d+(\.?\d+))/,1);else return e.browser="Not a supported browser.",e;return e}function am(i){return Object.prototype.toString.call(i)==="[object Object]"}function Au(i){return am(i)?Object.keys(i).reduce(function(e,t){let n=am(i[t]),s=n?Au(i[t]):i[t],r=n&&!Object.keys(s).length;return s===void 0||r?e:Object.assign(e,{[t]:s})},{}):i}function Cu(i,e,t){!e||t.has(e.id)||(t.set(e.id,e),Object.keys(e).forEach(n=>{n.endsWith("Id")?Cu(i,i.get(e[n]),t):n.endsWith("Ids")&&e[n].forEach(s=>{Cu(i,i.get(s),t)})}))}function Ru(i,e,t){let n=t?"outbound-rtp":"inbound-rtp",s=new Map;if(e===null)return s;let r=[];return i.forEach(a=>{a.type==="track"&&a.trackIdentifier===e.id&&r.push(a)}),r.forEach(a=>{i.forEach(o=>{o.type===n&&o.trackId===a.id&&Cu(i,o,s)})}),s}var rl={};ro(rl,{fixNegotiationNeeded:()=>Nu,shimAddTrackRemoveTrack:()=>Uu,shimAddTrackRemoveTrackWithNative:()=>fm,shimGetSendersWithDtmf:()=>Lu,shimGetUserMedia:()=>il,shimMediaStream:()=>Pu,shimOnTrack:()=>Iu,shimPeerConnection:()=>sl,shimSenderReceiverGetStats:()=>Du});var dm=wa;function il(i,e){if(e.version>=64)return;let t=i&&i.navigator;if(!t.mediaDevices)return;let n=function(o){if(typeof o!="object"||o.mandatory||o.optional)return o;let c={};return Object.keys(o).forEach(l=>{if(l==="require"||l==="advanced"||l==="mediaSource")return;let h=typeof o[l]=="object"?o[l]:{ideal:o[l]};h.exact!==void 0&&typeof h.exact=="number"&&(h.min=h.max=h.exact);let u=function(d,f){return d?d+f.charAt(0).toUpperCase()+f.slice(1):f==="deviceId"?"sourceId":f};if(h.ideal!==void 0){c.optional=c.optional||[];let d={};typeof h.ideal=="number"?(d[u("min",l)]=h.ideal,c.optional.push(d),d={},d[u("max",l)]=h.ideal,c.optional.push(d)):(d[u("",l)]=h.ideal,c.optional.push(d))}h.exact!==void 0&&typeof h.exact!="number"?(c.mandatory=c.mandatory||{},c.mandatory[u("",l)]=h.exact):["min","max"].forEach(d=>{h[d]!==void 0&&(c.mandatory=c.mandatory||{},c.mandatory[u(d,l)]=h[d])})}),o.advanced&&(c.optional=(c.optional||[]).concat(o.advanced)),c},s=function(o,c){if(e.version>=61)return c(o);if(o=JSON.parse(JSON.stringify(o)),o&&typeof o.audio=="object"){let l=function(h,u,d){u in h&&!(d in h)&&(h[d]=h[u],delete h[u])};o=JSON.parse(JSON.stringify(o)),l(o.audio,"autoGainControl","googAutoGainControl"),l(o.audio,"noiseSuppression","googNoiseSuppression"),o.audio=n(o.audio)}if(o&&typeof o.video=="object"){let l=o.video.facingMode;l=l&&(typeof l=="object"?l:{ideal:l});let h=e.version<66;if(l&&(l.exact==="user"||l.exact==="environment"||l.ideal==="user"||l.ideal==="environment")&&!(t.mediaDevices.getSupportedConstraints&&t.mediaDevices.getSupportedConstraints().facingMode&&!h)){delete o.video.facingMode;let u;if(l.exact==="environment"||l.ideal==="environment"?u=["back","rear"]:(l.exact==="user"||l.ideal==="user")&&(u=["front"]),u)return t.mediaDevices.enumerateDevices().then(d=>{d=d.filter(y=>y.kind==="videoinput");let f=d.find(y=>u.some(g=>y.label.toLowerCase().includes(g)));return!f&&d.length&&u.includes("back")&&(f=d[d.length-1]),f&&(o.video.deviceId=l.exact?{exact:f.deviceId}:{ideal:f.deviceId}),o.video=n(o.video),dm("chrome: "+JSON.stringify(o)),c(o)})}o.video=n(o.video)}return dm("chrome: "+JSON.stringify(o)),c(o)},r=function(o){return e.version>=64?o:{name:{PermissionDeniedError:"NotAllowedError",PermissionDismissedError:"NotAllowedError",InvalidStateError:"NotAllowedError",DevicesNotFoundError:"NotFoundError",ConstraintNotSatisfiedError:"OverconstrainedError",TrackStartError:"NotReadableError",MediaDeviceFailedDueToShutdown:"NotAllowedError",MediaDeviceKillSwitchOn:"NotAllowedError",TabCaptureError:"AbortError",ScreenCaptureError:"AbortError",DeviceCaptureError:"AbortError"}[o.name]||o.name,message:o.message,constraint:o.constraint||o.constraintName,toString(){return this.name+(this.message&&": ")+this.message}}},a=function(o,c,l){s(o,h=>{t.webkitGetUserMedia(h,c,u=>{l&&l(r(u))})})};if(t.getUserMedia=a.bind(t),t.mediaDevices.getUserMedia){let o=t.mediaDevices.getUserMedia.bind(t.mediaDevices);t.mediaDevices.getUserMedia=function(c){return s(c,l=>o(l).then(h=>{if(l.audio&&!h.getAudioTracks().length||l.video&&!h.getVideoTracks().length)throw h.getTracks().forEach(u=>{u.stop()}),new DOMException("","NotFoundError");return h},h=>Promise.reject(r(h))))}}}function Pu(i){i.MediaStream=i.MediaStream||i.webkitMediaStream}function Iu(i,e){if(!(e.version>102))if(typeof i=="object"&&i.RTCPeerConnection&&!("ontrack"in i.RTCPeerConnection.prototype)){Object.defineProperty(i.RTCPeerConnection.prototype,"ontrack",{get(){return this._ontrack},set(n){this._ontrack&&this.removeEventListener("track",this._ontrack),this.addEventListener("track",this._ontrack=n)},enumerable:!0,configurable:!0});let t=i.RTCPeerConnection.prototype.setRemoteDescription;i.RTCPeerConnection.prototype.setRemoteDescription=function(){return this._ontrackpoly||(this._ontrackpoly=s=>{s.stream.addEventListener("addtrack",r=>{let a;i.RTCPeerConnection.prototype.getReceivers?a=this.getReceivers().find(c=>c.track&&c.track.id===r.track.id):a={track:r.track};let o=new Event("track");o.track=r.track,o.receiver=a,o.transceiver={receiver:a},o.streams=[s.stream],this.dispatchEvent(o)}),s.stream.getTracks().forEach(r=>{let a;i.RTCPeerConnection.prototype.getReceivers?a=this.getReceivers().find(c=>c.track&&c.track.id===r.id):a={track:r};let o=new Event("track");o.track=r,o.receiver=a,o.transceiver={receiver:a},o.streams=[s.stream],this.dispatchEvent(o)})},this.addEventListener("addstream",this._ontrackpoly)),t.apply(this,arguments)}}else Ei(i,"track",t=>(t.transceiver||Object.defineProperty(t,"transceiver",{value:{receiver:t.receiver}}),t))}function Lu(i){if(typeof i=="object"&&i.RTCPeerConnection&&!("getSenders"in i.RTCPeerConnection.prototype)&&"createDTMFSender"in i.RTCPeerConnection.prototype){let e=function(s,r){return{track:r,get dtmf(){return this._dtmf===void 0&&(r.kind==="audio"?this._dtmf=s.createDTMFSender(r):this._dtmf=null),this._dtmf},_pc:s}};if(!i.RTCPeerConnection.prototype.getSenders){i.RTCPeerConnection.prototype.getSenders=function(){return this._senders=this._senders||[],this._senders.slice()};let s=i.RTCPeerConnection.prototype.addTrack;i.RTCPeerConnection.prototype.addTrack=function(o,c){let l=s.apply(this,arguments);return l||(l=e(this,o),this._senders.push(l)),l};let r=i.RTCPeerConnection.prototype.removeTrack;i.RTCPeerConnection.prototype.removeTrack=function(o){r.apply(this,arguments);let c=this._senders.indexOf(o);c!==-1&&this._senders.splice(c,1)}}let t=i.RTCPeerConnection.prototype.addStream;i.RTCPeerConnection.prototype.addStream=function(r){this._senders=this._senders||[],t.apply(this,[r]),r.getTracks().forEach(a=>{this._senders.push(e(this,a))})};let n=i.RTCPeerConnection.prototype.removeStream;i.RTCPeerConnection.prototype.removeStream=function(r){this._senders=this._senders||[],n.apply(this,[r]),r.getTracks().forEach(a=>{let o=this._senders.find(c=>c.track===a);o&&this._senders.splice(this._senders.indexOf(o),1)})}}else if(typeof i=="object"&&i.RTCPeerConnection&&"getSenders"in i.RTCPeerConnection.prototype&&"createDTMFSender"in i.RTCPeerConnection.prototype&&i.RTCRtpSender&&!("dtmf"in i.RTCRtpSender.prototype)){let e=i.RTCPeerConnection.prototype.getSenders;i.RTCPeerConnection.prototype.getSenders=function(){let n=e.apply(this,[]);return n.forEach(s=>s._pc=this),n},Object.defineProperty(i.RTCRtpSender.prototype,"dtmf",{get(){return this._dtmf===void 0&&(this.track.kind==="audio"?this._dtmf=this._pc.createDTMFSender(this.track):this._dtmf=null),this._dtmf}})}}function Du(i,e){if(e.version>=67||!(typeof i=="object"&&i.RTCPeerConnection&&i.RTCRtpSender&&i.RTCRtpReceiver))return;if(!("getStats"in i.RTCRtpSender.prototype)){let n=i.RTCPeerConnection.prototype.getSenders;n&&(i.RTCPeerConnection.prototype.getSenders=function(){let a=n.apply(this,[]);return a.forEach(o=>o._pc=this),a});let s=i.RTCPeerConnection.prototype.addTrack;s&&(i.RTCPeerConnection.prototype.addTrack=function(){let a=s.apply(this,arguments);return a._pc=this,a}),i.RTCRtpSender.prototype.getStats=function(){let a=this;return this._pc.getStats().then(o=>Ru(o,a.track,!0))}}if(!("getStats"in i.RTCRtpReceiver.prototype)){let n=i.RTCPeerConnection.prototype.getReceivers;n&&(i.RTCPeerConnection.prototype.getReceivers=function(){let r=n.apply(this,[]);return r.forEach(a=>a._pc=this),r}),Ei(i,"track",s=>(s.receiver._pc=s.srcElement,s)),i.RTCRtpReceiver.prototype.getStats=function(){let r=this;return this._pc.getStats().then(a=>Ru(a,r.track,!1))}}if(!("getStats"in i.RTCRtpSender.prototype&&"getStats"in i.RTCRtpReceiver.prototype))return;let t=i.RTCPeerConnection.prototype.getStats;i.RTCPeerConnection.prototype.getStats=function(){if(arguments.length>0&&arguments[0]instanceof i.MediaStreamTrack){let s=arguments[0],r,a,o;return this.getSenders().forEach(c=>{c.track===s&&(r?o=!0:r=c)}),this.getReceivers().forEach(c=>(c.track===s&&(a?o=!0:a=c),c.track===s)),o||r&&a?Promise.reject(new DOMException("There are more than one sender or receiver for the track.","InvalidAccessError")):r?r.getStats():a?a.getStats():Promise.reject(new DOMException("There is no sender or receiver for the track.","InvalidAccessError"))}return t.apply(this,arguments)}}function fm(i){i.RTCPeerConnection.prototype.getLocalStreams=function(){return this._shimmedLocalStreams=this._shimmedLocalStreams||{},Object.keys(this._shimmedLocalStreams).map(a=>this._shimmedLocalStreams[a][0])};let e=i.RTCPeerConnection.prototype.addTrack;i.RTCPeerConnection.prototype.addTrack=function(a,o){if(!o)return e.apply(this,arguments);this._shimmedLocalStreams=this._shimmedLocalStreams||{};let c=e.apply(this,arguments);return this._shimmedLocalStreams[o.id]?this._shimmedLocalStreams[o.id].indexOf(c)===-1&&this._shimmedLocalStreams[o.id].push(c):this._shimmedLocalStreams[o.id]=[o,c],c};let t=i.RTCPeerConnection.prototype.addStream;i.RTCPeerConnection.prototype.addStream=function(a){this._shimmedLocalStreams=this._shimmedLocalStreams||{},a.getTracks().forEach(l=>{if(this.getSenders().find(u=>u.track===l))throw new DOMException("Track already exists.","InvalidAccessError")});let o=this.getSenders();t.apply(this,arguments);let c=this.getSenders().filter(l=>o.indexOf(l)===-1);this._shimmedLocalStreams[a.id]=[a].concat(c)};let n=i.RTCPeerConnection.prototype.removeStream;i.RTCPeerConnection.prototype.removeStream=function(a){return this._shimmedLocalStreams=this._shimmedLocalStreams||{},delete this._shimmedLocalStreams[a.id],n.apply(this,arguments)};let s=i.RTCPeerConnection.prototype.removeTrack;i.RTCPeerConnection.prototype.removeTrack=function(a){return this._shimmedLocalStreams=this._shimmedLocalStreams||{},a&&Object.keys(this._shimmedLocalStreams).forEach(o=>{let c=this._shimmedLocalStreams[o].indexOf(a);c!==-1&&this._shimmedLocalStreams[o].splice(c,1),this._shimmedLocalStreams[o].length===1&&delete this._shimmedLocalStreams[o]}),s.apply(this,arguments)}}function Uu(i,e){if(!i.RTCPeerConnection)return;if(i.RTCPeerConnection.prototype.addTrack&&e.version>=65)return fm(i);let t=i.RTCPeerConnection.prototype.getLocalStreams;i.RTCPeerConnection.prototype.getLocalStreams=function(){let h=t.apply(this);return this._reverseStreams=this._reverseStreams||{},h.map(u=>this._reverseStreams[u.id])};let n=i.RTCPeerConnection.prototype.addStream;i.RTCPeerConnection.prototype.addStream=function(h){if(this._streams=this._streams||{},this._reverseStreams=this._reverseStreams||{},h.getTracks().forEach(u=>{if(this.getSenders().find(f=>f.track===u))throw new DOMException("Track already exists.","InvalidAccessError")}),!this._reverseStreams[h.id]){let u=new i.MediaStream(h.getTracks());this._streams[h.id]=u,this._reverseStreams[u.id]=h,h=u}n.apply(this,[h])};let s=i.RTCPeerConnection.prototype.removeStream;i.RTCPeerConnection.prototype.removeStream=function(h){this._streams=this._streams||{},this._reverseStreams=this._reverseStreams||{},s.apply(this,[this._streams[h.id]||h]),delete this._reverseStreams[this._streams[h.id]?this._streams[h.id].id:h.id],delete this._streams[h.id]},i.RTCPeerConnection.prototype.addTrack=function(h,u){if(this.signalingState==="closed")throw new DOMException("The RTCPeerConnection's signalingState is 'closed'.","InvalidStateError");let d=[].slice.call(arguments,1);if(d.length!==1||!d[0].getTracks().find(g=>g===h))throw new DOMException("The adapter.js addTrack polyfill only supports a single  stream which is associated with the specified track.","NotSupportedError");if(this.getSenders().find(g=>g.track===h))throw new DOMException("Track already exists.","InvalidAccessError");this._streams=this._streams||{},this._reverseStreams=this._reverseStreams||{};let y=this._streams[u.id];if(y)y.addTrack(h),Promise.resolve().then(()=>{this.dispatchEvent(new Event("negotiationneeded"))});else{let g=new i.MediaStream([h]);this._streams[u.id]=g,this._reverseStreams[g.id]=u,this.addStream(g)}return this.getSenders().find(g=>g.track===h)};function r(l,h){let u=h.sdp;return Object.keys(l._reverseStreams||[]).forEach(d=>{let f=l._reverseStreams[d],y=l._streams[f.id];u=u.replace(new RegExp(y.id,"g"),f.id)}),new RTCSessionDescription({type:h.type,sdp:u})}function a(l,h){let u=h.sdp;return Object.keys(l._reverseStreams||[]).forEach(d=>{let f=l._reverseStreams[d],y=l._streams[f.id];u=u.replace(new RegExp(f.id,"g"),y.id)}),new RTCSessionDescription({type:h.type,sdp:u})}["createOffer","createAnswer"].forEach(function(l){let h=i.RTCPeerConnection.prototype[l],u={[l](){let d=arguments;return arguments.length&&typeof arguments[0]=="function"?h.apply(this,[y=>{let g=r(this,y);d[0].apply(null,[g])},y=>{d[1]&&d[1].apply(null,y)},arguments[2]]):h.apply(this,arguments).then(y=>r(this,y))}};i.RTCPeerConnection.prototype[l]=u[l]});let o=i.RTCPeerConnection.prototype.setLocalDescription;i.RTCPeerConnection.prototype.setLocalDescription=function(){return!arguments.length||!arguments[0].type?o.apply(this,arguments):(arguments[0]=a(this,arguments[0]),o.apply(this,arguments))};let c=Object.getOwnPropertyDescriptor(i.RTCPeerConnection.prototype,"localDescription");Object.defineProperty(i.RTCPeerConnection.prototype,"localDescription",{get(){let l=c.get.apply(this);return l.type===""?l:r(this,l)}}),i.RTCPeerConnection.prototype.removeTrack=function(h){if(this.signalingState==="closed")throw new DOMException("The RTCPeerConnection's signalingState is 'closed'.","InvalidStateError");if(!h._pc)throw new DOMException("Argument 1 of RTCPeerConnection.removeTrack does not implement interface RTCRtpSender.","TypeError");if(!(h._pc===this))throw new DOMException("Sender was not created by this connection.","InvalidAccessError");this._streams=this._streams||{};let d;Object.keys(this._streams).forEach(f=>{this._streams[f].getTracks().find(g=>h.track===g)&&(d=this._streams[f])}),d&&(d.getTracks().length===1?this.removeStream(this._reverseStreams[d.id]):d.removeTrack(h.track),this.dispatchEvent(new Event("negotiationneeded")))}}function sl(i,e){!i.RTCPeerConnection&&i.webkitRTCPeerConnection&&(i.RTCPeerConnection=i.webkitRTCPeerConnection),i.RTCPeerConnection&&e.version<53&&["setLocalDescription","setRemoteDescription","addIceCandidate"].forEach(function(t){let n=i.RTCPeerConnection.prototype[t],s={[t](){return arguments[0]=new(t==="addIceCandidate"?i.RTCIceCandidate:i.RTCSessionDescription)(arguments[0]),n.apply(this,arguments)}};i.RTCPeerConnection.prototype[t]=s[t]})}function Nu(i,e){e.version>102||Ei(i,"negotiationneeded",t=>{let n=t.target;if(!((e.version<72||n.getConfiguration&&n.getConfiguration().sdpSemantics==="plan-b")&&n.signalingState!=="stable"))return t})}var cl={};ro(cl,{shimAddTransceiver:()=>Vu,shimCreateAnswer:()=>qu,shimCreateOffer:()=>Wu,shimGetDisplayMedia:()=>pm,shimGetParameters:()=>Gu,shimGetStats:()=>Fu,shimGetUserMedia:()=>al,shimOnTrack:()=>ku,shimPeerConnection:()=>ol,shimRTCDataChannel:()=>Hu,shimReceiverGetStats:()=>Bu,shimRemoveStream:()=>zu,shimSenderGetStats:()=>Ou});function al(i,e){let t=i&&i.navigator;if(!t.mediaDevices)return;let n=i&&i.MediaStreamTrack;if(t.getUserMedia=function(s,r,a){Ir("navigator.getUserMedia","navigator.mediaDevices.getUserMedia"),t.mediaDevices.getUserMedia(s).then(r,a)},!(e.version>55&&"autoGainControl"in t.mediaDevices.getSupportedConstraints())){let s=function(a,o,c){o in a&&!(c in a)&&(a[c]=a[o],delete a[o])},r=t.mediaDevices.getUserMedia.bind(t.mediaDevices);if(t.mediaDevices.getUserMedia=function(a){return typeof a=="object"&&typeof a.audio=="object"&&(a=JSON.parse(JSON.stringify(a)),s(a.audio,"autoGainControl","mozAutoGainControl"),s(a.audio,"noiseSuppression","mozNoiseSuppression")),r(a)},n&&n.prototype.getSettings){let a=n.prototype.getSettings;n.prototype.getSettings=function(){let o=a.apply(this,arguments);return s(o,"mozAutoGainControl","autoGainControl"),s(o,"mozNoiseSuppression","noiseSuppression"),o}}if(n&&n.prototype.applyConstraints){let a=n.prototype.applyConstraints;n.prototype.applyConstraints=function(o){return this.kind==="audio"&&typeof o=="object"&&(o=JSON.parse(JSON.stringify(o)),s(o,"autoGainControl","mozAutoGainControl"),s(o,"noiseSuppression","mozNoiseSuppression")),a.apply(this,[o])}}}}function pm(i,e){i.navigator.mediaDevices&&(i.navigator.mediaDevices&&"getDisplayMedia"in i.navigator.mediaDevices||(i.navigator.mediaDevices.getDisplayMedia=function(n){if(!(n&&n.video)){let s=new DOMException("getDisplayMedia without video constraints is undefined");return s.name="NotFoundError",s.code=8,Promise.reject(s)}return n.video===!0?n.video={mediaSource:e}:n.video.mediaSource=e,i.navigator.mediaDevices.getUserMedia(n)}))}function ku(i){typeof i=="object"&&i.RTCTrackEvent&&"receiver"in i.RTCTrackEvent.prototype&&!("transceiver"in i.RTCTrackEvent.prototype)&&Object.defineProperty(i.RTCTrackEvent.prototype,"transceiver",{get(){return{receiver:this.receiver}}})}function ol(i,e){typeof i!="object"||!(i.RTCPeerConnection||i.mozRTCPeerConnection)||(!i.RTCPeerConnection&&i.mozRTCPeerConnection&&(i.RTCPeerConnection=i.mozRTCPeerConnection),e.version<53&&["setLocalDescription","setRemoteDescription","addIceCandidate"].forEach(function(t){let n=i.RTCPeerConnection.prototype[t],s={[t](){return arguments[0]=new(t==="addIceCandidate"?i.RTCIceCandidate:i.RTCSessionDescription)(arguments[0]),n.apply(this,arguments)}};i.RTCPeerConnection.prototype[t]=s[t]}))}function Fu(i,e){if(typeof i!="object"||!(i.RTCPeerConnection||i.mozRTCPeerConnection)||e.version>=151)return;let t={inboundrtp:"inbound-rtp",outboundrtp:"outbound-rtp",candidatepair:"candidate-pair",localcandidate:"local-candidate",remotecandidate:"remote-candidate"},n=i.RTCPeerConnection.prototype.getStats;i.RTCPeerConnection.prototype.getStats=function(){let[r,a,o]=arguments;return this.signalingState==="closed"?Promise.resolve(new Map):n.apply(this,[r||null]).then(c=>{if(e.version<53&&!a)try{c.forEach(l=>{l.type=t[l.type]||l.type})}catch(l){if(l.name!=="TypeError")throw l;c.forEach((h,u)=>{c.set(u,Object.assign({},h,{type:t[h.type]||h.type}))})}return c}).then(a,o)}}function Ou(i){if(!(typeof i=="object"&&i.RTCPeerConnection&&i.RTCRtpSender)||i.RTCRtpSender&&"getStats"in i.RTCRtpSender.prototype)return;let e=i.RTCPeerConnection.prototype.getSenders;e&&(i.RTCPeerConnection.prototype.getSenders=function(){let s=e.apply(this,[]);return s.forEach(r=>r._pc=this),s});let t=i.RTCPeerConnection.prototype.addTrack;t&&(i.RTCPeerConnection.prototype.addTrack=function(){let s=t.apply(this,arguments);return s._pc=this,s}),i.RTCRtpSender.prototype.getStats=function(){return this.track?this._pc.getStats(this.track):Promise.resolve(new Map)}}function Bu(i){if(!(typeof i=="object"&&i.RTCPeerConnection&&i.RTCRtpSender)||i.RTCRtpSender&&"getStats"in i.RTCRtpReceiver.prototype)return;let e=i.RTCPeerConnection.prototype.getReceivers;e&&(i.RTCPeerConnection.prototype.getReceivers=function(){let n=e.apply(this,[]);return n.forEach(s=>s._pc=this),n}),Ei(i,"track",t=>(t.receiver._pc=t.srcElement,t)),i.RTCRtpReceiver.prototype.getStats=function(){return this._pc.getStats(this.track)}}function zu(i){!i.RTCPeerConnection||"removeStream"in i.RTCPeerConnection.prototype||(i.RTCPeerConnection.prototype.removeStream=function(t){Ir("removeStream","removeTrack"),this.getSenders().forEach(n=>{n.track&&t.getTracks().includes(n.track)&&this.removeTrack(n)})})}function Hu(i){i.DataChannel&&!i.RTCDataChannel&&(i.RTCDataChannel=i.DataChannel)}function Vu(i,e){if(!(typeof i=="object"&&i.RTCPeerConnection)||e.version>=110)return;let t=i.RTCPeerConnection.prototype.addTransceiver;t&&(i.RTCPeerConnection.prototype.addTransceiver=function(){this.setParametersPromises=[];let s=arguments[1]&&arguments[1].sendEncodings;s===void 0&&(s=[]),s=[...s];let r=s.length>0;r&&s.forEach(o=>{if("rid"in o&&!/^[a-z0-9]{0,16}$/i.test(o.rid))throw new TypeError("Invalid RID value provided.");if("scaleResolutionDownBy"in o&&!(parseFloat(o.scaleResolutionDownBy)>=1))throw new RangeError("scale_resolution_down_by must be >= 1.0");if("maxFramerate"in o&&!(parseFloat(o.maxFramerate)>=0))throw new RangeError("max_framerate must be >= 0.0")});let a=t.apply(this,arguments);if(r){let{sender:o}=a,c=o.getParameters();(!("encodings"in c)||c.encodings.length===1&&Object.keys(c.encodings[0]).length===0)&&(c.encodings=s,o.sendEncodings=s,this.setParametersPromises.push(o.setParameters(c).then(()=>{delete o.sendEncodings}).catch(()=>{delete o.sendEncodings})))}return a})}function Gu(i,e){if(!(typeof i=="object"&&i.RTCRtpSender)||e.version>=110)return;let t=i.RTCRtpSender.prototype.getParameters;t&&(i.RTCRtpSender.prototype.getParameters=function(){let s=t.apply(this,arguments);return"encodings"in s||(s.encodings=[].concat(this.sendEncodings||[{}])),s})}function Wu(i,e){if(!(typeof i=="object"&&i.RTCPeerConnection)||e.version>=110)return;let t=i.RTCPeerConnection.prototype.createOffer;i.RTCPeerConnection.prototype.createOffer=function(){return this.setParametersPromises&&this.setParametersPromises.length?Promise.all(this.setParametersPromises).then(()=>t.apply(this,arguments)).finally(()=>{this.setParametersPromises=[]}):t.apply(this,arguments)}}function qu(i,e){if(!(typeof i=="object"&&i.RTCPeerConnection)||e.version>=110)return;let t=i.RTCPeerConnection.prototype.createAnswer;i.RTCPeerConnection.prototype.createAnswer=function(){return this.setParametersPromises&&this.setParametersPromises.length?Promise.all(this.setParametersPromises).then(()=>t.apply(this,arguments)).finally(()=>{this.setParametersPromises=[]}):t.apply(this,arguments)}}var ll={};ro(ll,{shimAudioContext:()=>Qu,shimCallbacksAPI:()=>Yu,shimConstraints:()=>mm,shimCreateOfferLegacy:()=>Ku,shimGetUserMedia:()=>Ju,shimLocalStreamsAPI:()=>Xu,shimRTCIceServerUrls:()=>Zu,shimRemoteStreamsAPI:()=>$u,shimTrackEventTransceiver:()=>ju});function Xu(i){if(!(typeof i!="object"||!i.RTCPeerConnection)){if("getLocalStreams"in i.RTCPeerConnection.prototype||(i.RTCPeerConnection.prototype.getLocalStreams=function(){return this._localStreams||(this._localStreams=[]),this._localStreams}),!("addStream"in i.RTCPeerConnection.prototype)){let e=i.RTCPeerConnection.prototype.addTrack;i.RTCPeerConnection.prototype.addStream=function(n){this._localStreams||(this._localStreams=[]),this._localStreams.includes(n)||this._localStreams.push(n),n.getAudioTracks().forEach(s=>e.call(this,s,n)),n.getVideoTracks().forEach(s=>e.call(this,s,n))},i.RTCPeerConnection.prototype.addTrack=function(n,...s){return s&&s.forEach(r=>{this._localStreams?this._localStreams.includes(r)||this._localStreams.push(r):this._localStreams=[r]}),e.apply(this,arguments)}}"removeStream"in i.RTCPeerConnection.prototype||(i.RTCPeerConnection.prototype.removeStream=function(t){this._localStreams||(this._localStreams=[]);let n=this._localStreams.indexOf(t);if(n===-1)return;this._localStreams.splice(n,1);let s=t.getTracks();this.getSenders().forEach(r=>{s.includes(r.track)&&this.removeTrack(r)})})}}function $u(i){if(!(typeof i!="object"||!i.RTCPeerConnection)&&("getRemoteStreams"in i.RTCPeerConnection.prototype||(i.RTCPeerConnection.prototype.getRemoteStreams=function(){return this._remoteStreams?this._remoteStreams:[]}),!("onaddstream"in i.RTCPeerConnection.prototype))){Object.defineProperty(i.RTCPeerConnection.prototype,"onaddstream",{get(){return this._onaddstream},set(t){this._onaddstream&&(this.removeEventListener("addstream",this._onaddstream),this.removeEventListener("track",this._onaddstreampoly)),this.addEventListener("addstream",this._onaddstream=t),this.addEventListener("track",this._onaddstreampoly=n=>{n.streams.forEach(s=>{if(this._remoteStreams||(this._remoteStreams=[]),this._remoteStreams.includes(s))return;this._remoteStreams.push(s);let r=new Event("addstream");r.stream=s,this.dispatchEvent(r)})})}});let e=i.RTCPeerConnection.prototype.setRemoteDescription;i.RTCPeerConnection.prototype.setRemoteDescription=function(){let n=this;return this._onaddstreampoly||this.addEventListener("track",this._onaddstreampoly=function(s){s.streams.forEach(r=>{if(n._remoteStreams||(n._remoteStreams=[]),n._remoteStreams.indexOf(r)>=0)return;n._remoteStreams.push(r);let a=new Event("addstream");a.stream=r,n.dispatchEvent(a)})}),e.apply(n,arguments)}}}function Yu(i){if(typeof i!="object"||!i.RTCPeerConnection)return;let e=i.RTCPeerConnection.prototype,t=e.createOffer,n=e.createAnswer,s=e.setLocalDescription,r=e.setRemoteDescription,a=e.addIceCandidate;e.createOffer=function(l,h){let u=arguments.length>=2?arguments[2]:arguments[0],d=t.apply(this,[u]);return h?(d.then(l,h),Promise.resolve()):d},e.createAnswer=function(l,h){let u=arguments.length>=2?arguments[2]:arguments[0],d=n.apply(this,[u]);return h?(d.then(l,h),Promise.resolve()):d};let o=function(c,l,h){let u=s.apply(this,[c]);return h?(u.then(l,h),Promise.resolve()):u};e.setLocalDescription=o,o=function(c,l,h){let u=r.apply(this,[c]);return h?(u.then(l,h),Promise.resolve()):u},e.setRemoteDescription=o,o=function(c,l,h){let u=a.apply(this,[c]);return h?(u.then(l,h),Promise.resolve()):u},e.addIceCandidate=o}function Ju(i){let e=i&&i.navigator;if(e.mediaDevices&&e.mediaDevices.getUserMedia){let t=e.mediaDevices,n=t.getUserMedia.bind(t);e.mediaDevices.getUserMedia=s=>n(mm(s))}!e.getUserMedia&&e.mediaDevices&&e.mediaDevices.getUserMedia&&(e.getUserMedia=function(n,s,r){e.mediaDevices.getUserMedia(n).then(s,r)}.bind(e))}function mm(i){return i&&i.video!==void 0?Object.assign({},i,{video:Au(i.video)}):i}function Zu(i){if(!i.RTCPeerConnection)return;let e=i.RTCPeerConnection;i.RTCPeerConnection=function(n,s){if(n&&n.iceServers){let r=[];for(let a=0;a<n.iceServers.length;a++){let o=n.iceServers[a];o.urls===void 0&&o.url?(Ir("RTCIceServer.url","RTCIceServer.urls"),o=JSON.parse(JSON.stringify(o)),o.urls=o.url,delete o.url,r.push(o)):r.push(n.iceServers[a])}n.iceServers=r}return new e(n,s)},i.RTCPeerConnection.prototype=e.prototype,"generateCertificate"in e&&Object.defineProperty(i.RTCPeerConnection,"generateCertificate",{get(){return e.generateCertificate}})}function ju(i){typeof i=="object"&&i.RTCTrackEvent&&"receiver"in i.RTCTrackEvent.prototype&&!("transceiver"in i.RTCTrackEvent.prototype)&&Object.defineProperty(i.RTCTrackEvent.prototype,"transceiver",{get(){return{receiver:this.receiver}}})}function Ku(i){let e=i.RTCPeerConnection.prototype.createOffer;i.RTCPeerConnection.prototype.createOffer=function(n){if(n){typeof n.offerToReceiveAudio<"u"&&(n.offerToReceiveAudio=!!n.offerToReceiveAudio);let s=this.getTransceivers().find(a=>a.receiver.track.kind==="audio");n.offerToReceiveAudio===!1&&s?s.direction==="sendrecv"?s.setDirection?s.setDirection("sendonly"):s.direction="sendonly":s.direction==="recvonly"&&(s.setDirection?s.setDirection("inactive"):s.direction="inactive"):n.offerToReceiveAudio===!0&&!s&&this.addTransceiver("audio",{direction:"recvonly"}),typeof n.offerToReceiveVideo<"u"&&(n.offerToReceiveVideo=!!n.offerToReceiveVideo);let r=this.getTransceivers().find(a=>a.receiver.track.kind==="video");n.offerToReceiveVideo===!1&&r?r.direction==="sendrecv"?r.setDirection?r.setDirection("sendonly"):r.direction="sendonly":r.direction==="recvonly"&&(r.setDirection?r.setDirection("inactive"):r.direction="inactive"):n.offerToReceiveVideo===!0&&!r&&this.addTransceiver("video",{direction:"recvonly"})}return e.apply(this,arguments)}}function Qu(i){typeof i!="object"||i.AudioContext||(i.AudioContext=i.webkitAudioContext)}var nd={};ro(nd,{removeExtmapAllowMixed:()=>dl,shimAddIceCandidateNullOrEmpty:()=>Pa,shimConnectionState:()=>ul,shimMaxMessageSize:()=>Aa,shimParameterlessSetLocalDescription:()=>Ia,shimRTCIceCandidate:()=>Ca,shimRTCIceCandidateRelayProtocol:()=>hl,shimSendThrowTypeError:()=>Ra});var Lr=nf(td());function Ca(i){if(!i.RTCIceCandidate||i.RTCIceCandidate&&"foundation"in i.RTCIceCandidate.prototype)return;let e=i.RTCIceCandidate;i.RTCIceCandidate=function(n){if(typeof n=="object"&&n.candidate&&n.candidate.indexOf("a=")===0&&(n=JSON.parse(JSON.stringify(n)),n.candidate=n.candidate.substring(2)),n.candidate&&n.candidate.length){let s=new e(n),r=Lr.default.parseCandidate(n.candidate);for(let a in r)a in s||Object.defineProperty(s,a,{value:r[a]});return s.toJSON=function(){return{candidate:s.candidate,sdpMid:s.sdpMid,sdpMLineIndex:s.sdpMLineIndex,usernameFragment:s.usernameFragment}},s}return new e(n)},i.RTCIceCandidate.prototype=e.prototype,Ei(i,"icecandidate",t=>(t.candidate&&Object.defineProperty(t,"candidate",{value:new i.RTCIceCandidate(t.candidate),writable:"false"}),t))}function hl(i){!i.RTCIceCandidate||i.RTCIceCandidate&&"relayProtocol"in i.RTCIceCandidate.prototype||Ei(i,"icecandidate",e=>{if(e.candidate){let t=Lr.default.parseCandidate(e.candidate.candidate);t.type==="relay"&&(e.candidate.relayProtocol={0:"tls",1:"tcp",2:"udp"}[t.priority>>24])}return e})}function Aa(i,e){if(!i.RTCPeerConnection||e.browser==="chrome"&&e.version>102||e.browser==="firefox"&&e.version>=113)return;"sctp"in i.RTCPeerConnection.prototype||Object.defineProperty(i.RTCPeerConnection.prototype,"sctp",{get(){return typeof this._sctp>"u"?null:this._sctp}});let t=function(o){if(!o||!o.sdp)return!1;let c=Lr.default.splitSections(o.sdp);return c.shift(),c.some(l=>{let h=Lr.default.parseMLine(l);return h&&h.kind==="application"&&h.protocol.indexOf("SCTP")!==-1})},n=function(o){let c=o.sdp.match(/mozilla...THIS_IS_SDPARTA-(\d+)/);if(c===null||c.length<2)return-1;let l=parseInt(c[1],10);return l!==l?-1:l},s=function(o){let c=65536;return e.browser==="firefox"&&(e.version<57?o===-1?c=16384:c=2147483637:e.version<60?c=e.version===57?65535:65536:c=2147483637),c},r=function(o,c){let l=65536;e.browser==="firefox"&&e.version===57&&(l=65535);let h=Lr.default.matchPrefix(o.sdp,"a=max-message-size:");return h.length>0?l=parseInt(h[0].substring(19),10):e.browser==="firefox"&&c!==-1&&(l=2147483637),l},a=i.RTCPeerConnection.prototype.setRemoteDescription;i.RTCPeerConnection.prototype.setRemoteDescription=function(){if(this._sctp=null,e.browser==="chrome"&&e.version>=76){let{sdpSemantics:c}=this.getConfiguration();c==="plan-b"&&Object.defineProperty(this,"sctp",{get(){return typeof this._sctp>"u"?null:this._sctp},enumerable:!0,configurable:!0})}if(t(arguments[0])){let c=n(arguments[0]),l=s(c),h=r(arguments[0],c),u;l===0&&h===0?u=Number.POSITIVE_INFINITY:l===0||h===0?u=Math.max(l,h):u=Math.min(l,h);let d={};Object.defineProperty(d,"maxMessageSize",{get(){return u}}),this._sctp=d}return a.apply(this,arguments)}}function Ra(i,e){if(!(i.RTCPeerConnection&&"createDataChannel"in i.RTCPeerConnection.prototype)||e.browser==="chrome"&&e.version>=149||e.browser==="firefox"&&e.version>60)return;function t(s,r){let a=s.send;s.send=function(){let c=arguments[0],l=c.length||c.size||c.byteLength;if(s.readyState==="open"&&r.sctp&&l>r.sctp.maxMessageSize)throw new TypeError("Message too large (can send a maximum of "+r.sctp.maxMessageSize+" bytes)");return a.apply(s,arguments)}}let n=i.RTCPeerConnection.prototype.createDataChannel;i.RTCPeerConnection.prototype.createDataChannel=function(){let r=n.apply(this,arguments);return t(r,this),r},Ei(i,"datachannel",s=>(t(s.channel,s.target),s))}function ul(i){if(!i.RTCPeerConnection||"connectionState"in i.RTCPeerConnection.prototype)return;let e=i.RTCPeerConnection.prototype;Object.defineProperty(e,"connectionState",{get(){return{completed:"connected",checking:"connecting"}[this.iceConnectionState]||this.iceConnectionState},enumerable:!0,configurable:!0}),Object.defineProperty(e,"onconnectionstatechange",{get(){return this._onconnectionstatechange||null},set(t){this._onconnectionstatechange&&(this.removeEventListener("connectionstatechange",this._onconnectionstatechange),delete this._onconnectionstatechange),t&&this.addEventListener("connectionstatechange",this._onconnectionstatechange=t)},enumerable:!0,configurable:!0}),["setLocalDescription","setRemoteDescription"].forEach(t=>{let n=e[t];e[t]=function(){return this._connectionstatechangepoly||(this._connectionstatechangepoly=s=>{let r=s.target;if(r._lastConnectionState!==r.connectionState){r._lastConnectionState=r.connectionState;let a=new Event("connectionstatechange",s);r.dispatchEvent(a)}return s},this.addEventListener("iceconnectionstatechange",this._connectionstatechangepoly)),n.apply(this,arguments)}})}function dl(i,e){if(!i.RTCPeerConnection||e.browser==="chrome"&&e.version>=71||e.browser==="safari"&&e._safariVersion>=13.1)return;let t=i.RTCPeerConnection.prototype.setRemoteDescription;i.RTCPeerConnection.prototype.setRemoteDescription=function(s){if(s&&s.sdp&&s.sdp.indexOf(`
a=extmap-allow-mixed`)!==-1){let r=s.sdp.split(`
`).filter(a=>a.trim()!=="a=extmap-allow-mixed").join(`
`);i.RTCSessionDescription&&s instanceof i.RTCSessionDescription?arguments[0]=new i.RTCSessionDescription({type:s.type,sdp:r}):s.sdp=r}return t.apply(this,arguments)}}function Pa(i,e){if(!(i.RTCPeerConnection&&i.RTCPeerConnection.prototype))return;let t=i.RTCPeerConnection.prototype.addIceCandidate;!t||t.length===0||(i.RTCPeerConnection.prototype.addIceCandidate=function(){return arguments[0]?(e.browser==="chrome"&&e.version<78||e.browser==="firefox"&&e.version<68||e.browser==="safari")&&arguments[0]&&arguments[0].candidate===""?Promise.resolve():t.apply(this,arguments):(arguments[1]&&arguments[1].apply(null),Promise.resolve())})}function Ia(i,e){if(!(i.RTCPeerConnection&&i.RTCPeerConnection.prototype))return;let t=i.RTCPeerConnection.prototype.setLocalDescription;!t||t.length===0||(i.RTCPeerConnection.prototype.setLocalDescription=function(){let s=arguments[0]||{};if(typeof s!="object"||s.type&&s.sdp)return t.apply(this,arguments);if(s={type:s.type,sdp:s.sdp},!s.type)switch(this.signalingState){case"stable":case"have-local-offer":case"have-remote-pranswer":s.type="offer";break;default:s.type="answer";break}return s.sdp||s.type!=="offer"&&s.type!=="answer"?t.apply(this,[s]):(s.type==="offer"?this.createOffer:this.createAnswer).apply(this).then(a=>t.apply(this,[a]))})}var O_=nf(td());function gm({window:i}={},e={shimChrome:!0,shimFirefox:!0,shimSafari:!0}){let t=wa,n=um(i),s={browserDetails:n,commonShim:nd,extractVersion:Pr,disableLog:lm,disableWarnings:hm,sdp:O_};switch(n.browser){case"chrome":if(!rl||!sl||!e.shimChrome)return t("Chrome shim is not included in this adapter release."),s;if(n.version===null)return t("Chrome shim can not determine version, not shimming."),s;t("adapter.js shimming chrome."),s.browserShim=rl,Pa(i,n),Ia(i,n),il(i,n),Pu(i,n),sl(i,n),Iu(i,n),Uu(i,n),Lu(i,n),Du(i,n),Nu(i,n),Ca(i,n),hl(i,n),ul(i,n),Aa(i,n),Ra(i,n),dl(i,n);break;case"firefox":if(!cl||!ol||!e.shimFirefox)return t("Firefox shim is not included in this adapter release."),s;t("adapter.js shimming firefox."),s.browserShim=cl,Pa(i,n),Ia(i,n),al(i,n),ol(i,n),Fu(i,n),ku(i,n),zu(i,n),Ou(i,n),Bu(i,n),Hu(i,n),Vu(i,n),Gu(i,n),Wu(i,n),qu(i,n),Ca(i,n),ul(i,n),Aa(i,n),Ra(i,n);break;case"safari":if(!ll||!e.shimSafari)return t("Safari shim is not included in this adapter release."),s;t("adapter.js shimming safari."),s.browserShim=ll,Pa(i,n),Ia(i,n),Zu(i,n),Ku(i,n),Yu(i,n),Xu(i,n),$u(i,n),ju(i,n),Ju(i,n),Qu(i,n),Ca(i,n),hl(i,n),Aa(i,n),Ra(i,n),dl(i,n);break;default:t("Unsupported browser!");break}return s}var B_=gm({window:typeof window>"u"?void 0:window}),id=B_;function zs(i,e,t,n){Object.defineProperty(i,e,{get:t,set:n,enumerable:!0,configurable:!0})}var pl=class{constructor(){this.chunkedMTU=16300,this._dataCount=1,this.chunk=e=>{let t=[],n=e.byteLength,s=Math.ceil(n/this.chunkedMTU),r=0,a=0;for(;a<n;){let o=Math.min(n,a+this.chunkedMTU),c=e.slice(a,o),l={__peerData:this._dataCount,n:r,data:c,total:s};t.push(l),a=o,r++}return this._dataCount++,t}}};function z_(i){let e=0;for(let s of i)e+=s.byteLength;let t=new Uint8Array(e),n=0;for(let s of i)t.set(s,n),n+=s.byteLength;return t}var sd=id.default||id,La=new class{isWebRTCSupported(){return typeof RTCPeerConnection<"u"}isBrowserSupported(){let i=this.getBrowser(),e=this.getVersion();return this.supportedBrowsers.includes(i)?i==="chrome"?e>=this.minChromeVersion:i==="firefox"?e>=this.minFirefoxVersion:i==="safari"?!this.isIOS&&e>=this.minSafariVersion:!1:!1}getBrowser(){return sd.browserDetails.browser}getVersion(){return sd.browserDetails.version||0}isUnifiedPlanSupported(){let i=this.getBrowser(),e=sd.browserDetails.version||0;if(i==="chrome"&&e<this.minChromeVersion)return!1;if(i==="firefox"&&e>=this.minFirefoxVersion)return!0;if(!window.RTCRtpTransceiver||!("currentDirection"in RTCRtpTransceiver.prototype))return!1;let t,n=!1;try{t=new RTCPeerConnection,t.addTransceiver("audio"),n=!0}catch{}finally{t&&t.close()}return n}toString(){return`Supports:
    browser:${this.getBrowser()}
    version:${this.getVersion()}
    isIOS:${this.isIOS}
    isWebRTCSupported:${this.isWebRTCSupported()}
    isBrowserSupported:${this.isBrowserSupported()}
    isUnifiedPlanSupported:${this.isUnifiedPlanSupported()}`}constructor(){this.isIOS=typeof navigator<"u"?["iPad","iPhone","iPod"].includes(navigator.platform):!1,this.supportedBrowsers=["firefox","chrome","safari"],this.minFirefoxVersion=59,this.minChromeVersion=72,this.minSafariVersion=605}},H_=i=>!i||/^[A-Za-z0-9]+(?:[ _-][A-Za-z0-9]+)*$/.test(i),xm=()=>Math.random().toString(36).slice(2),ym={iceServers:[{urls:"stun:stun.l.google.com:19302"},{urls:["turn:eu-0.turn.peerjs.com:3478","turn:us-0.turn.peerjs.com:3478"],username:"peerjs",credential:"peerjsp"}],sdpSemantics:"unified-plan"},rd=class extends pl{noop(){}blobToArrayBuffer(e,t){let n=new FileReader;return n.onload=function(s){s.target&&t(s.target.result)},n.readAsArrayBuffer(e),n}binaryStringToArrayBuffer(e){let t=new Uint8Array(e.length);for(let n=0;n<e.length;n++)t[n]=e.charCodeAt(n)&255;return t.buffer}isSecure(){return location.protocol==="https:"}constructor(...e){super(...e),this.CLOUD_HOST="0.peerjs.com",this.CLOUD_PORT=443,this.chunkedBrowsers={Chrome:1,chrome:1},this.defaultConfig=ym,this.browser=La.getBrowser(),this.browserVersion=La.getVersion(),this.pack=wu,this.unpack=Eu,this.supports=(function(){let t={browser:La.isBrowserSupported(),webRTC:La.isWebRTCSupported(),audioVideo:!1,data:!1,binaryBlob:!1,reliable:!1};if(!t.webRTC)return t;let n;try{n=new RTCPeerConnection(ym),t.audioVideo=!0;let s;try{s=n.createDataChannel("_PEERJSTEST",{ordered:!0}),t.data=!0,t.reliable=!!s.ordered;try{s.binaryType="blob",t.binaryBlob=!La.isIOS}catch{}}catch{}finally{s&&s.close()}}catch{}finally{n&&n.close()}return t})(),this.validateId=H_,this.randomToken=xm}},En=new rd,V_="PeerJS: ";var ad=class{get logLevel(){return this._logLevel}set logLevel(e){this._logLevel=e}log(...e){this._logLevel>=3&&this._print(3,...e)}warn(...e){this._logLevel>=2&&this._print(2,...e)}error(...e){this._logLevel>=1&&this._print(1,...e)}setLogFunction(e){this._print=e}_print(e,...t){let n=[V_,...t];for(let s in n)n[s]instanceof Error&&(n[s]="("+n[s].name+") "+n[s].message);e>=3?console.log(...n):e>=2?console.warn("WARNING",...n):e>=1&&console.error("ERROR",...n)}constructor(){this._logLevel=0}},pe=new ad,pd={},G_=Object.prototype.hasOwnProperty,yn="~";function Ua(){}Object.create&&(Ua.prototype=Object.create(null),new Ua().__proto__||(yn=!1));function W_(i,e,t){this.fn=i,this.context=e,this.once=t||!1}function vm(i,e,t,n,s){if(typeof t!="function")throw new TypeError("The listener must be a function");var r=new W_(t,n||i,s),a=yn?yn+e:e;return i._events[a]?i._events[a].fn?i._events[a]=[i._events[a],r]:i._events[a].push(r):(i._events[a]=r,i._eventsCount++),i}function fl(i,e){--i._eventsCount===0?i._events=new Ua:delete i._events[e]}function dn(){this._events=new Ua,this._eventsCount=0}dn.prototype.eventNames=function(){var e=[],t,n;if(this._eventsCount===0)return e;for(n in t=this._events)G_.call(t,n)&&e.push(yn?n.slice(1):n);return Object.getOwnPropertySymbols?e.concat(Object.getOwnPropertySymbols(t)):e};dn.prototype.listeners=function(e){var t=yn?yn+e:e,n=this._events[t];if(!n)return[];if(n.fn)return[n.fn];for(var s=0,r=n.length,a=new Array(r);s<r;s++)a[s]=n[s].fn;return a};dn.prototype.listenerCount=function(e){var t=yn?yn+e:e,n=this._events[t];return n?n.fn?1:n.length:0};dn.prototype.emit=function(e,t,n,s,r,a){var o=yn?yn+e:e;if(!this._events[o])return!1;var c=this._events[o],l=arguments.length,h,u;if(c.fn){switch(c.once&&this.removeListener(e,c.fn,void 0,!0),l){case 1:return c.fn.call(c.context),!0;case 2:return c.fn.call(c.context,t),!0;case 3:return c.fn.call(c.context,t,n),!0;case 4:return c.fn.call(c.context,t,n,s),!0;case 5:return c.fn.call(c.context,t,n,s,r),!0;case 6:return c.fn.call(c.context,t,n,s,r,a),!0}for(u=1,h=new Array(l-1);u<l;u++)h[u-1]=arguments[u];c.fn.apply(c.context,h)}else{var d=c.length,f;for(u=0;u<d;u++)switch(c[u].once&&this.removeListener(e,c[u].fn,void 0,!0),l){case 1:c[u].fn.call(c[u].context);break;case 2:c[u].fn.call(c[u].context,t);break;case 3:c[u].fn.call(c[u].context,t,n);break;case 4:c[u].fn.call(c[u].context,t,n,s);break;default:if(!h)for(f=1,h=new Array(l-1);f<l;f++)h[f-1]=arguments[f];c[u].fn.apply(c[u].context,h)}}return!0};dn.prototype.on=function(e,t,n){return vm(this,e,t,n,!1)};dn.prototype.once=function(e,t,n){return vm(this,e,t,n,!0)};dn.prototype.removeListener=function(e,t,n,s){var r=yn?yn+e:e;if(!this._events[r])return this;if(!t)return fl(this,r),this;var a=this._events[r];if(a.fn)a.fn===t&&(!s||a.once)&&(!n||a.context===n)&&fl(this,r);else{for(var o=0,c=[],l=a.length;o<l;o++)(a[o].fn!==t||s&&!a[o].once||n&&a[o].context!==n)&&c.push(a[o]);c.length?this._events[r]=c.length===1?c[0]:c:fl(this,r)}return this};dn.prototype.removeAllListeners=function(e){var t;return e?(t=yn?yn+e:e,this._events[t]&&fl(this,t)):(this._events=new Ua,this._eventsCount=0),this};dn.prototype.off=dn.prototype.removeListener;dn.prototype.addListener=dn.prototype.on;dn.prefixed=yn;dn.EventEmitter=dn;pd=dn;var Hs={};zs(Hs,"ConnectionType",()=>ds);zs(Hs,"PeerErrorType",()=>Ot);zs(Hs,"BaseConnectionErrorType",()=>od);zs(Hs,"DataConnectionErrorType",()=>md);zs(Hs,"SerializationType",()=>_l);zs(Hs,"SocketEventType",()=>us);zs(Hs,"ServerMessageType",()=>un);var ds=(function(i){return i.Data="data",i.Media="media",i})({}),Ot=(function(i){return i.BrowserIncompatible="browser-incompatible",i.Disconnected="disconnected",i.InvalidID="invalid-id",i.InvalidKey="invalid-key",i.Network="network",i.PeerUnavailable="peer-unavailable",i.SslUnavailable="ssl-unavailable",i.ServerError="server-error",i.SocketError="socket-error",i.SocketClosed="socket-closed",i.UnavailableID="unavailable-id",i.WebRTC="webrtc",i})({}),od=(function(i){return i.NegotiationFailed="negotiation-failed",i.ConnectionClosed="connection-closed",i})({}),md=(function(i){return i.NotOpenYet="not-open-yet",i.MessageToBig="message-too-big",i})({}),_l=(function(i){return i.Binary="binary",i.BinaryUTF8="binary-utf8",i.JSON="json",i.None="raw",i})({}),us=(function(i){return i.Message="message",i.Disconnected="disconnected",i.Error="error",i.Close="close",i})({}),un=(function(i){return i.Heartbeat="HEARTBEAT",i.Candidate="CANDIDATE",i.Offer="OFFER",i.Answer="ANSWER",i.Open="OPEN",i.Error="ERROR",i.IdTaken="ID-TAKEN",i.InvalidKey="INVALID-KEY",i.Leave="LEAVE",i.Expire="EXPIRE",i})({}),_m="1.5.5",cd=class extends pd.EventEmitter{constructor(e,t,n,s,r,a=5e3){super(),this.pingInterval=a,this._disconnected=!0,this._messagesQueue=[];let o=e?"wss://":"ws://";this._baseUrl=o+t+":"+n+s+"peerjs?key="+r}start(e,t){this._id=e;let n=`${this._baseUrl}&id=${e}&token=${t}`;this._socket||!this._disconnected||(this._socket=new WebSocket(n+"&version="+_m),this._disconnected=!1,this._socket.onmessage=s=>{let r;try{r=JSON.parse(s.data),pe.log("Server message received:",r)}catch{pe.log("Invalid server message",s.data);return}this.emit(us.Message,r)},this._socket.onclose=s=>{this._disconnected||(pe.log("Socket closed.",s),this._cleanup(),this._disconnected=!0,this.emit(us.Disconnected))},this._socket.onopen=()=>{this._disconnected||(this._sendQueuedMessages(),pe.log("Socket open"),this._scheduleHeartbeat())})}_scheduleHeartbeat(){this._wsPingTimer=setTimeout(()=>{this._sendHeartbeat()},this.pingInterval)}_sendHeartbeat(){if(!this._wsOpen()){pe.log("Cannot send heartbeat, because socket closed");return}let e=JSON.stringify({type:un.Heartbeat});this._socket.send(e),this._scheduleHeartbeat()}_wsOpen(){return!!this._socket&&this._socket.readyState===1}_sendQueuedMessages(){let e=[...this._messagesQueue];this._messagesQueue=[];for(let t of e)this.send(t)}send(e){if(this._disconnected)return;if(!this._id){this._messagesQueue.push(e);return}if(!e.type){this.emit(us.Error,"Invalid message");return}if(!this._wsOpen())return;let t=JSON.stringify(e);this._socket.send(t)}close(){this._disconnected||(this._cleanup(),this._disconnected=!0)}_cleanup(){this._socket&&(this._socket.onopen=this._socket.onmessage=this._socket.onclose=null,this._socket.close(),this._socket=void 0),clearTimeout(this._wsPingTimer)}},ml=class{constructor(e){this.connection=e}startConnection(e){let t=this._startPeerConnection();if(this.connection.peerConnection=t,this.connection.type===ds.Media&&e._stream&&this._addTracksToConnection(e._stream,t),e.originator){let n=this.connection,s={ordered:!!e.reliable},r=t.createDataChannel(n.label,s);n._initializeDataChannel(r),this._makeOffer()}else this.handleSDP("OFFER",e.sdp)}_startPeerConnection(){pe.log("Creating RTCPeerConnection.");let e=new RTCPeerConnection(this.connection.provider.options.config);return this._setupListeners(e),e}_setupListeners(e){let t=this.connection.peer,n=this.connection.connectionId,s=this.connection.type,r=this.connection.provider;pe.log("Listening for ICE candidates."),e.onicecandidate=a=>{!a.candidate||!a.candidate.candidate||(pe.log(`Received ICE candidates for ${t}:`,a.candidate),r.socket.send({type:un.Candidate,payload:{candidate:a.candidate,type:s,connectionId:n},dst:t}))},e.oniceconnectionstatechange=()=>{switch(e.iceConnectionState){case"failed":pe.log("iceConnectionState is failed, closing connections to "+t),this.connection.emitError(od.NegotiationFailed,"Negotiation of connection to "+t+" failed."),this.connection.close();break;case"closed":pe.log("iceConnectionState is closed, closing connections to "+t),this.connection.emitError(od.ConnectionClosed,"Connection to "+t+" closed."),this.connection.close();break;case"disconnected":pe.log("iceConnectionState changed to disconnected on the connection with "+t);break;case"completed":e.onicecandidate=()=>{};break}this.connection.emit("iceStateChanged",e.iceConnectionState)},pe.log("Listening for data channel"),e.ondatachannel=a=>{pe.log("Received data channel");let o=a.channel;r.getConnection(t,n)._initializeDataChannel(o)},pe.log("Listening for remote stream"),e.ontrack=a=>{pe.log("Received remote stream");let o=a.streams[0],c=r.getConnection(t,n);if(c.type===ds.Media){let l=c;this._addStreamToMediaConnection(o,l)}}}cleanup(){pe.log("Cleaning up PeerConnection to "+this.connection.peer);let e=this.connection.peerConnection;if(!e)return;this.connection.peerConnection=null,e.onicecandidate=e.oniceconnectionstatechange=e.ondatachannel=e.ontrack=()=>{};let t=e.signalingState!=="closed",n=!1,s=this.connection.dataChannel;s&&(n=!!s.readyState&&s.readyState!=="closed"),(t||n)&&e.close()}async _makeOffer(){let e=this.connection.peerConnection,t=this.connection.provider;try{let n=await e.createOffer(this.connection.options.constraints);pe.log("Created offer."),this.connection.options.sdpTransform&&typeof this.connection.options.sdpTransform=="function"&&(n.sdp=this.connection.options.sdpTransform(n.sdp)||n.sdp);try{await e.setLocalDescription(n),pe.log("Set localDescription:",n,`for:${this.connection.peer}`);let s={sdp:n,type:this.connection.type,connectionId:this.connection.connectionId,metadata:this.connection.metadata};if(this.connection.type===ds.Data){let r=this.connection;s={...s,label:r.label,reliable:r.reliable,serialization:r.serialization}}t.socket.send({type:un.Offer,payload:s,dst:this.connection.peer})}catch(s){s!="OperationError: Failed to set local offer sdp: Called in wrong state: kHaveRemoteOffer"&&(t.emitError(Ot.WebRTC,s),pe.log("Failed to setLocalDescription, ",s))}}catch(n){t.emitError(Ot.WebRTC,n),pe.log("Failed to createOffer, ",n)}}async _makeAnswer(){let e=this.connection.peerConnection,t=this.connection.provider;try{let n=await e.createAnswer();pe.log("Created answer."),this.connection.options.sdpTransform&&typeof this.connection.options.sdpTransform=="function"&&(n.sdp=this.connection.options.sdpTransform(n.sdp)||n.sdp);try{await e.setLocalDescription(n),pe.log("Set localDescription:",n,`for:${this.connection.peer}`),t.socket.send({type:un.Answer,payload:{sdp:n,type:this.connection.type,connectionId:this.connection.connectionId},dst:this.connection.peer})}catch(s){t.emitError(Ot.WebRTC,s),pe.log("Failed to setLocalDescription, ",s)}}catch(n){t.emitError(Ot.WebRTC,n),pe.log("Failed to create answer, ",n)}}async handleSDP(e,t){t=new RTCSessionDescription(t);let n=this.connection.peerConnection,s=this.connection.provider;pe.log("Setting remote description",t);let r=this;try{await n.setRemoteDescription(t),pe.log(`Set remoteDescription:${e} for:${this.connection.peer}`),e==="OFFER"&&await r._makeAnswer()}catch(a){s.emitError(Ot.WebRTC,a),pe.log("Failed to setRemoteDescription, ",a)}}async handleCandidate(e){pe.log("handleCandidate:",e);try{await this.connection.peerConnection.addIceCandidate(e),pe.log(`Added ICE candidate for:${this.connection.peer}`)}catch(t){this.connection.provider.emitError(Ot.WebRTC,t),pe.log("Failed to handleCandidate, ",t)}}_addTracksToConnection(e,t){if(pe.log(`add tracks from stream ${e.id} to peer connection`),!t.addTrack)return pe.error("Your browser does't support RTCPeerConnection#addTrack. Ignored.");e.getTracks().forEach(n=>{t.addTrack(n,e)})}_addStreamToMediaConnection(e,t){pe.log(`add stream ${e.id} to media connection ${t.connectionId}`),t.addStream(e)}},gl=class extends pd.EventEmitter{emitError(e,t){pe.error("Error:",t),this.emit("error",new ld(`${e}`,t))}},ld=class extends Error{constructor(e,t){typeof t=="string"?super(t):(super(),Object.assign(this,t)),this.type=e}},yl=class extends gl{get open(){return this._open}constructor(e,t,n){super(),this.peer=e,this.provider=t,this.options=n,this._open=!1,this.metadata=n.metadata}},xl=class i extends yl{static#e=this.ID_PREFIX="mc_";get type(){return ds.Media}get localStream(){return this._localStream}get remoteStream(){return this._remoteStream}constructor(e,t,n){super(e,t,n),this._localStream=this.options._stream,this.connectionId=this.options.connectionId||i.ID_PREFIX+En.randomToken(),this._negotiator=new ml(this),this._localStream&&this._negotiator.startConnection({_stream:this._localStream,originator:!0})}_initializeDataChannel(e){this.dataChannel=e,this.dataChannel.onopen=()=>{pe.log(`DC#${this.connectionId} dc connection success`),this.emit("willCloseOnRemote")},this.dataChannel.onclose=()=>{pe.log(`DC#${this.connectionId} dc closed for:`,this.peer),this.close()}}addStream(e){pe.log("Receiving stream",e),this._remoteStream=e,super.emit("stream",e)}handleMessage(e){let t=e.type,n=e.payload;switch(e.type){case un.Answer:this._negotiator.handleSDP(t,n.sdp),this._open=!0;break;case un.Candidate:this._negotiator.handleCandidate(n.candidate);break;default:pe.warn(`Unrecognized message type:${t} from peer:${this.peer}`);break}}answer(e,t={}){if(this._localStream){pe.warn("Local stream already exists on this MediaConnection. Are you answering a call twice?");return}this._localStream=e,t&&t.sdpTransform&&(this.options.sdpTransform=t.sdpTransform),this._negotiator.startConnection({...this.options._payload,_stream:e});let n=this.provider._getMessages(this.connectionId);for(let s of n)this.handleMessage(s);this._open=!0}close(){this._negotiator&&(this._negotiator.cleanup(),this._negotiator=null),this._localStream=null,this._remoteStream=null,this.provider&&(this.provider._removeConnection(this),this.provider=null),this.options&&this.options._stream&&(this.options._stream=null),this.open&&(this._open=!1,super.emit("close"))}},hd=class{constructor(e){this._options=e}_buildRequest(e){let t=this._options.secure?"https":"http",{host:n,port:s,path:r,key:a}=this._options,o=new URL(`${t}://${n}:${s}${r}${a}/${e}`);return o.searchParams.set("ts",`${Date.now()}${Math.random()}`),o.searchParams.set("version",_m),fetch(o.href,{referrerPolicy:this._options.referrerPolicy})}async retrieveId(){try{let e=await this._buildRequest("id");if(e.status!==200)throw new Error(`Error. Status:${e.status}`);return e.text()}catch(e){pe.error("Error retrieving ID",e);let t="";throw this._options.path==="/"&&this._options.host!==En.CLOUD_HOST&&(t=" If you passed in a `path` to your self-hosted PeerServer, you'll also need to pass in that same path when creating a new Peer."),new Error("Could not get an ID from the server."+t)}}async listAllPeers(){try{let e=await this._buildRequest("peers");if(e.status!==200){if(e.status===401){let t="";throw this._options.host===En.CLOUD_HOST?t="It looks like you're using the cloud server. You can email team@peerjs.com to enable peer listing for your API key.":t="You need to enable `allow_discovery` on your self-hosted PeerServer to use this feature.",new Error("It doesn't look like you have permission to list peers IDs. "+t)}throw new Error(`Error. Status:${e.status}`)}return e.json()}catch(e){throw pe.error("Error retrieving list peers",e),new Error("Could not get list peers from the server."+e)}}},vl=class i extends yl{static#e=this.ID_PREFIX="dc_";static#t=this.MAX_BUFFERED_AMOUNT=8388608;get type(){return ds.Data}constructor(e,t,n){super(e,t,n),this.connectionId=this.options.connectionId||i.ID_PREFIX+xm(),this.label=this.options.label||this.connectionId,this.reliable=!!this.options.reliable,this._negotiator=new ml(this),this._negotiator.startConnection(this.options._payload||{originator:!0,reliable:this.reliable})}_initializeDataChannel(e){this.dataChannel=e,this.dataChannel.onopen=()=>{pe.log(`DC#${this.connectionId} dc connection success`),this._open=!0,this.emit("open")},this.dataChannel.onmessage=t=>{pe.log(`DC#${this.connectionId} dc onmessage:`,t.data)},this.dataChannel.onclose=()=>{pe.log(`DC#${this.connectionId} dc closed for:`,this.peer),this.close()}}close(e){if(e?.flush){this.send({__peerData:{type:"close"}});return}this._negotiator&&(this._negotiator.cleanup(),this._negotiator=null),this.provider&&(this.provider._removeConnection(this),this.provider=null),this.dataChannel&&(this.dataChannel.onopen=null,this.dataChannel.onmessage=null,this.dataChannel.onclose=null,this.dataChannel=null),this.open&&(this._open=!1,super.emit("close"))}send(e,t=!1){if(!this.open){this.emitError(md.NotOpenYet,"Connection is not open. You should listen for the `open` event before sending messages.");return}return this._send(e,t)}async handleMessage(e){let t=e.payload;switch(e.type){case un.Answer:await this._negotiator.handleSDP(e.type,t.sdp);break;case un.Candidate:await this._negotiator.handleCandidate(t.candidate);break;default:pe.warn("Unrecognized message type:",e.type,"from peer:",this.peer);break}}},Na=class extends vl{get bufferSize(){return this._bufferSize}_initializeDataChannel(e){super._initializeDataChannel(e),this.dataChannel.binaryType="arraybuffer",this.dataChannel.addEventListener("message",t=>this._handleDataMessage(t))}_bufferedSend(e){(this._buffering||!this._trySend(e))&&(this._buffer.push(e),this._bufferSize=this._buffer.length)}_trySend(e){if(!this.open)return!1;if(this.dataChannel.bufferedAmount>vl.MAX_BUFFERED_AMOUNT)return this._buffering=!0,setTimeout(()=>{this._buffering=!1,this._tryBuffer()},50),!1;try{this.dataChannel.send(e)}catch(t){return pe.error(`DC#:${this.connectionId} Error when sending:`,t),this._buffering=!0,this.close(),!1}return!0}_tryBuffer(){if(!this.open||this._buffer.length===0)return;let e=this._buffer[0];this._trySend(e)&&(this._buffer.shift(),this._bufferSize=this._buffer.length,this._tryBuffer())}close(e){if(e?.flush){this.send({__peerData:{type:"close"}});return}this._buffer=[],this._bufferSize=0,super.close()}constructor(...e){super(...e),this._buffer=[],this._bufferSize=0,this._buffering=!1}},Da=class extends Na{close(e){super.close(e),this._chunkedData={}}constructor(e,t,n){super(e,t,n),this.chunker=new pl,this.serialization=_l.Binary,this._chunkedData={}}_handleDataMessage({data:e}){let t=Eu(e),n=t.__peerData;if(n){if(n.type==="close"){this.close();return}this._handleChunk(t);return}this.emit("data",t)}_handleChunk(e){let t=e.__peerData,n=this._chunkedData[t]||{data:[],count:0,total:e.total};if(n.data[e.n]=new Uint8Array(e.data),n.count++,this._chunkedData[t]=n,n.total===n.count){delete this._chunkedData[t];let s=z_(n.data);this._handleDataMessage({data:s})}}_send(e,t){let n=wu(e);if(n instanceof Promise)return this._send_blob(n);if(!t&&n.byteLength>this.chunker.chunkedMTU){this._sendChunks(n);return}this._bufferedSend(n)}async _send_blob(e){let t=await e;if(t.byteLength>this.chunker.chunkedMTU){this._sendChunks(t);return}this._bufferedSend(t)}_sendChunks(e){let t=this.chunker.chunk(e);pe.log(`DC#${this.connectionId} Try to send ${t.length} chunks...`);for(let n of t)this.send(n,!0)}},ud=class extends Na{_handleDataMessage({data:e}){super.emit("data",e)}_send(e,t){this._bufferedSend(e)}constructor(...e){super(...e),this.serialization=_l.None}},dd=class extends Na{_handleDataMessage({data:e}){let t=this.parse(this.decoder.decode(e)),n=t.__peerData;if(n&&n.type==="close"){this.close();return}this.emit("data",t)}_send(e,t){let n=this.encoder.encode(this.stringify(e));if(n.byteLength>=En.chunkedMTU){this.emitError(md.MessageToBig,"Message too big for JSON channel");return}this._bufferedSend(n)}constructor(...e){super(...e),this.serialization=_l.JSON,this.encoder=new TextEncoder,this.decoder=new TextDecoder,this.stringify=JSON.stringify,this.parse=JSON.parse}};var fd=class i extends gl{static#e=this.DEFAULT_KEY="peerjs";get id(){return this._id}get options(){return this._options}get open(){return this._open}get socket(){return this._socket}get connections(){let e=Object.create(null);for(let[t,n]of this._connections)e[t]=n;return e}get destroyed(){return this._destroyed}get disconnected(){return this._disconnected}constructor(e,t){super(),this._serializers={raw:ud,json:dd,binary:Da,"binary-utf8":Da,default:Da},this._id=null,this._lastServerId=null,this._destroyed=!1,this._disconnected=!1,this._open=!1,this._connections=new Map,this._lostMessages=new Map;let n;if(e&&e.constructor==Object?t=e:e&&(n=e.toString()),t={debug:0,host:En.CLOUD_HOST,port:En.CLOUD_PORT,path:"/",key:i.DEFAULT_KEY,token:En.randomToken(),config:En.defaultConfig,referrerPolicy:"strict-origin-when-cross-origin",serializers:{},...t},this._options=t,this._serializers={...this._serializers,...this.options.serializers},this._options.host==="/"&&(this._options.host=window.location.hostname),this._options.path&&(this._options.path[0]!=="/"&&(this._options.path="/"+this._options.path),this._options.path[this._options.path.length-1]!=="/"&&(this._options.path+="/")),this._options.secure===void 0&&this._options.host!==En.CLOUD_HOST?this._options.secure=En.isSecure():this._options.host==En.CLOUD_HOST&&(this._options.secure=!0),this._options.logFunction&&pe.setLogFunction(this._options.logFunction),pe.logLevel=this._options.debug||0,this._api=new hd(t),this._socket=this._createServerConnection(),!En.supports.audioVideo&&!En.supports.data){this._delayedAbort(Ot.BrowserIncompatible,"The current browser does not support WebRTC");return}if(n&&!En.validateId(n)){this._delayedAbort(Ot.InvalidID,`ID "${n}" is invalid`);return}n?this._initialize(n):this._api.retrieveId().then(s=>this._initialize(s)).catch(s=>this._abort(Ot.ServerError,s))}_createServerConnection(){let e=new cd(this._options.secure,this._options.host,this._options.port,this._options.path,this._options.key,this._options.pingInterval);return e.on(us.Message,t=>{this._handleMessage(t)}),e.on(us.Error,t=>{this._abort(Ot.SocketError,t)}),e.on(us.Disconnected,()=>{this.disconnected||(this.emitError(Ot.Network,"Lost connection to server."),this.disconnect())}),e.on(us.Close,()=>{this.disconnected||this._abort(Ot.SocketClosed,"Underlying socket is already closed.")}),e}_initialize(e){this._id=e,this.socket.start(e,this._options.token)}_handleMessage(e){let t=e.type,n=e.payload,s=e.src;switch(t){case un.Open:this._lastServerId=this.id,this._open=!0,this.emit("open",this.id);break;case un.Error:this._abort(Ot.ServerError,n.msg);break;case un.IdTaken:this._abort(Ot.UnavailableID,`ID "${this.id}" is taken`);break;case un.InvalidKey:this._abort(Ot.InvalidKey,`API KEY "${this._options.key}" is invalid`);break;case un.Leave:pe.log(`Received leave message from ${s}`),this._cleanupPeer(s),this._connections.delete(s);break;case un.Expire:this.emitError(Ot.PeerUnavailable,`Could not connect to peer ${s}`);break;case un.Offer:{let r=n.connectionId,a=this.getConnection(s,r);if(a&&(a.close(),pe.warn(`Offer received for existing Connection ID:${r}`)),n.type===ds.Media){let c=new xl(s,this,{connectionId:r,_payload:n,metadata:n.metadata});a=c,this._addConnection(s,a),this.emit("call",c)}else if(n.type===ds.Data){let c=new this._serializers[n.serialization](s,this,{connectionId:r,_payload:n,metadata:n.metadata,label:n.label,serialization:n.serialization,reliable:n.reliable});a=c,this._addConnection(s,a),this.emit("connection",c)}else{pe.warn(`Received malformed connection type:${n.type}`);return}let o=this._getMessages(r);for(let c of o)a.handleMessage(c);break}default:{if(!n){pe.warn(`You received a malformed message from ${s} of type ${t}`);return}let r=n.connectionId,a=this.getConnection(s,r);a&&a.peerConnection?a.handleMessage(e):r?this._storeMessage(r,e):pe.warn("You received an unrecognized message:",e);break}}}_storeMessage(e,t){this._lostMessages.has(e)||this._lostMessages.set(e,[]),this._lostMessages.get(e).push(t)}_getMessages(e){let t=this._lostMessages.get(e);return t?(this._lostMessages.delete(e),t):[]}connect(e,t={}){if(t={serialization:"default",...t},this.disconnected){pe.warn("You cannot connect to a new Peer because you called .disconnect() on this Peer and ended your connection with the server. You can create a new Peer to reconnect, or call reconnect on this peer if you believe its ID to still be available."),this.emitError(Ot.Disconnected,"Cannot connect to new Peer after disconnecting from server.");return}let n=new this._serializers[t.serialization](e,this,t);return this._addConnection(e,n),n}call(e,t,n={}){if(this.disconnected){pe.warn("You cannot connect to a new Peer because you called .disconnect() on this Peer and ended your connection with the server. You can create a new Peer to reconnect."),this.emitError(Ot.Disconnected,"Cannot connect to new Peer after disconnecting from server.");return}if(!t){pe.error("To call a peer, you must provide a stream from your browser's `getUserMedia`.");return}let s=new xl(e,this,{...n,_stream:t});return this._addConnection(e,s),s}_addConnection(e,t){pe.log(`add connection ${t.type}:${t.connectionId} to peerId:${e}`),this._connections.has(e)||this._connections.set(e,[]),this._connections.get(e).push(t)}_removeConnection(e){let t=this._connections.get(e.peer);if(t){let n=t.indexOf(e);n!==-1&&t.splice(n,1)}this._lostMessages.delete(e.connectionId)}getConnection(e,t){let n=this._connections.get(e);if(!n)return null;for(let s of n)if(s.connectionId===t)return s;return null}_delayedAbort(e,t){setTimeout(()=>{this._abort(e,t)},0)}_abort(e,t){pe.error("Aborting!"),this.emitError(e,t),this._lastServerId?this.disconnect():this.destroy()}destroy(){this.destroyed||(pe.log(`Destroy peer with ID:${this.id}`),this.disconnect(),this._cleanup(),this._destroyed=!0,this.emit("close"))}_cleanup(){for(let e of this._connections.keys())this._cleanupPeer(e),this._connections.delete(e);this.socket.removeAllListeners()}_cleanupPeer(e){let t=this._connections.get(e);if(t)for(let n of t)n.close()}disconnect(){if(this.disconnected)return;let e=this.id;pe.log(`Disconnect peer with ID:${e}`),this._disconnected=!0,this._open=!1,this.socket.close(),this._lastServerId=e,this._id=null,this.emit("disconnected",e)}reconnect(){if(this.disconnected&&!this.destroyed)pe.log(`Attempting reconnection to server with ID ${this._lastServerId}`),this._disconnected=!1,this._initialize(this._lastServerId);else{if(this.destroyed)throw new Error("This peer cannot reconnect to the server. It has already been destroyed.");if(!this.disconnected&&!this.open)pe.error("In a hurry? We're still trying to make the initial connection!");else throw new Error(`Peer ${this.id} cannot reconnect because it is not disconnected from the server!`)}}listAllPeers(e=t=>{}){this._api.listAllPeers().then(t=>e(t)).catch(t=>this._abort(Ot.ServerError,t))}};var gd=fd;var bm="nbraz-jogo-v1-",Mm=()=>({debug:0,...window.__peerOpts||{}}),ka=class i{constructor(e,t,n){this.peer=e;this.isHost=t;this.code=n;this.timer=window.setInterval(()=>this.beat(),1500),e.on("disconnected",()=>{!this.closed&&!e.destroyed&&setTimeout(()=>{!this.closed&&!e.destroyed&&e.disconnected&&e.reconnect()},1500)}),e.on("error",()=>{}),t&&e.on("connection",s=>{s.on("open",()=>{if(this.conns.size>12){s.close();return}this.conns.set(s.peer,{c:s,last:performance.now(),pr:null}),s.send(this.mine)}),s.on("data",r=>{let a=this.conns.get(s.peer);if(!a||(a.last=performance.now(),!r||typeof r!="object"||r.hb))return;let o=!a.pr;a.pr=r;let c=[{peer:s.peer,sameTab:!1,presence:r}];this.fire(o?{joined:c}:{updated:c})}),s.on("close",()=>this.lost(s.peer))})}peer;isHost;code;mine={};subs=[];net=[];conns=new Map;timer=0;closed=!1;host=null;trying=!1;last=0;hp=null;static open(e,t){return new Promise((n,s)=>{let r=t?new gd(bm+e.toLowerCase(),Mm()):new gd(Mm()),a=null,o=setTimeout(()=>{r.destroy(),s(Error("tempo"))},14e3),c=l=>{a&&!t&&a.host?.open||(clearTimeout(o),a&&(a.closed=!0,clearInterval(a.timer)),r.destroy(),s(l))};r.once("open",()=>{a=new i(r,t,e),t?(clearTimeout(o),n(a)):a.dial(()=>{clearTimeout(o),n(a)})}),r.on("error",l=>{let h=l.type;(!a||!t&&!a.host?.open&&!a.was)&&c(l)})})}was=!1;dial(e){if(this.trying||this.closed||this.peer.destroyed)return;this.trying=!0;let t=this.peer.connect(bm+this.code.toLowerCase(),{reliable:!0,serialization:"json"}),n=setTimeout(()=>{this.trying=!1,t?.open||t?.close()},9e3);t&&(t.on("open",()=>{clearTimeout(n),this.trying=!1,this.was=!0,this.host=t,this.last=performance.now(),t.send(this.mine),this.net.forEach(s=>s(!0)),e?.()}),t.on("data",s=>{if(this.host!==t||(this.last=performance.now(),!s||typeof s!="object"||s.hb))return;let r=!this.hp;this.hp=s;let a=[{peer:"host",sameTab:!1,presence:s}];this.fire(r?{joined:a}:{updated:a})}),t.on("close",()=>{this.host===t&&(this.host=null,this.net.forEach(s=>s(!1)))}))}lost(e){let t=this.conns.get(e);if(t){this.conns.delete(e);try{t.c.close()}catch{}t.pr&&this.fire({left:[{peer:e,sameTab:!1,presence:t.pr}]})}}beat(){let e=performance.now();if(this.isHost){for(let[t,n]of[...this.conns])e-n.last>9e3?this.lost(t):n.c.open&&n.c.send({hb:1});return}if(this.host?.open&&e-this.last<9e3)this.host.send({hb:1});else{if(this.host){let t=this.host;this.host=null,t.close()}this.was&&this.dial()}}fire(e){let t={peers:[],joined:[],updated:[],left:[],...e};this.subs.forEach(n=>n(t))}presence(e){this.mine={...this.mine,...e};for(let n in this.mine)this.mine[n]===null&&delete this.mine[n];let t=n=>{n.open&&(n.dataChannel?.bufferedAmount??0)<6e4&&n.send(this.mine)};if(this.isHost)for(let n of this.conns.values())t(n.c);else this.host&&t(this.host);return Promise.resolve()}onPeers(e){if(this.subs.push(e),this.hp){let t=this.hp;setTimeout(()=>e({peers:[],joined:[{peer:"host",sameTab:!1,presence:t}],updated:[],left:[]}))}return()=>{this.subs=this.subs.filter(t=>t!==e)}}onConnection(e){return this.net.push(e),setTimeout(()=>e(!0)),()=>{this.net=this.net.filter(t=>t!==e)}}async leave(){this.closed=!0,clearInterval(this.timer),this.peer.destroy()}};var Oa=class{dyn=null;prev=null;at=0;ver=new Map;val=new Map;onSection=()=>{};onDyn=()=>{};dynIn(e){this.dyn&&e.t<this.dyn.t&&this.dyn.t-e.t<100||(this.prev=this.dyn,this.dyn=e,this.at=performance.now(),this.onDyn(e))}sec(e,t,n){this.ver.get(e)!==t&&(this.ver.set(e,t),this.val.set(e,n),this.onSection(e,n))}get(e){return this.val.get(e)}},Gt={get(i){try{return localStorage.getItem("nbraz."+i)}catch{return null}},set(i,e){try{localStorage.setItem("nbraz."+i,e)}catch{}}},bl={get(i){try{return sessionStorage.getItem("nbraz."+i)}catch{return null}},set(i,e){try{sessionStorage.setItem("nbraz."+i,e)}catch{}}},X_=()=>Array.from(crypto.getRandomValues(new Uint8Array(8)),i=>i.toString(16).padStart(2,"0")).join(""),Wn=bl.get("sid")||X_();bl.set("sid",Wn);var Xi={get:()=>bl.get("room")||"",set:i=>bl.set("room",i)};function _d(i,e){try{let t=new Worker(URL.createObjectURL(new Blob([`setInterval(()=>postMessage(0),${e})`],{type:"text/javascript"}))),n=!1,s=0;return t.onmessage=()=>{n=!0,s&&(clearInterval(s),s=0),i()},setTimeout(()=>{n||(s=window.setInterval(i,e))},800),()=>{t.terminate(),clearInterval(s)}}catch{let t=setInterval(i,e);return()=>clearInterval(t)}}var yd=class{cur;doc=null;busy=!1;again=!1;cloud=!1;ready;constructor(){let e=null;try{e=JSON.parse(Gt.get("save")||"null")}catch{}this.cur=tl(e),this.ready=this.link()}async link(){let e=window.claude;if(e?.use)try{let[t,n]=await Promise.all([e.use("db"),e.use("user")]);if(!t||!n)return;let s=await n.id();if(!s)return;let r=t.doc(`data/users/${s}/barbearia`),a=await r.get();if(a.metadata?.fromCache)return;if(a.exists){let o=tl(JSON.parse(a.data().json));o.at>this.cur.at&&(this.cur=o)}this.doc=r,this.cloud=!0}catch{}}async put(e){e.at=Date.now(),this.cur=e;let t=JSON.stringify(e);if(Gt.set("save",t),!!this.doc){if(this.busy){this.again=!0;return}this.busy=!0;try{await this.doc.set({json:t,at:e.at})}catch{}this.busy=!1,this.again&&(this.again=!1,this.put(this.cur))}}},Ml=class{constructor(e,t){this.saves=e;this.game=new Rr(tl(JSON.parse(JSON.stringify(e.cur)))),this.game.onSave=n=>e.put(n),this.game.join(Wn,t),this.stop=_d(()=>this.loop(),1e3/30),this.flush()}saves;code="";pid=Wn;store=new Oa;game;onEnd=e=>{};stop;last=performance.now();snapT=0;saveT=0;loop(){let e=performance.now(),t=Math.min(.5,(e-this.last)/1e3);for(this.last=e,this.snapT+=t,this.saveT+=t;t>0;)this.game.tick(Math.min(.05,t)),t-=.05;this.snapT>=1/30-.004&&(this.snapT=0,this.flush()),this.game.dirtySave&&this.saveT>3&&(this.saveT=0,this.game.dirtySave=!1,this.saves.put(this.game.save))}flush(){this.store.dynIn(structuredClone(this.game.dyn()));for(let[e,t,n]of this.game.sections())this.store.ver.get(e)!==t&&this.store.sec(e,t,structuredClone(n()))}cmd(e){this.game.cmd(Wn,e)}input(e){this.game.cmd(Wn,e)}leave(){this.stop(),this.saves.put(this.game.save)}status(){return{ok:!0,ms:0}}},xd=class extends Ml{kind="solo"},Sm=new TextEncoder,$_=3700,Sl=class extends Ml{constructor(t,n,s,r){super(t,n);this.room=s;this.code=r,this.off.push(s.onPeers(a=>this.onPeers(a),()=>this.onEnd("O canal da sala foi encerrado.")),s.onConnection(a=>{this.up=a})),this.t=_d(()=>this.cast(),80)}room;kind="canal";t;cursor=0;sentVer=new Map;peers=new Map;acks=new Map;no=new Set;off=[];up=!0;onPeers(t){for(let n of[...t.joined,...t.updated]){if(n.sameTab)continue;let s=n.presence,r=typeof s.sid=="string"?s.sid.slice(0,40):"";if(!r||r===Wn||s.s)continue;if(s.bye){this.peers.get(n.peer)===r&&(this.peers.delete(n.peer),this.game.leave(r));continue}if(this.no.has(r))continue;if(this.peers.get(n.peer)!==r){if([...this.peers.values()].includes(r))for(let[o,c]of this.peers)c===r&&this.peers.delete(o);if(!this.game.join(r,s.name)){this.no.add(r),setTimeout(()=>this.no.delete(r),4e3);continue}this.peers.set(n.peer,r),this.acks.set(r,0)}let a=this.game.players.find(o=>o.id===r);if(a&&(Array.isArray(s.i)&&this.game.cmd(r,["i",...s.i]),Array.isArray(s.q)))for(let o of s.q.slice(0,60))!Array.isArray(o)||!(o[0]>a.ack)||(a.ack=o[0],this.game.cmd(r,o[1]))}for(let n of t.left){let s=this.peers.get(n.peer);s&&(this.peers.delete(n.peer),n.presence?.bye?this.game.leave(s):this.game.drop(s))}}cast(){for(let h of this.game.kicked.splice(0))this.no.add(h);let t=this.game.dyn();JSON.stringify(t.e).length>900&&(t.e=t.e.slice(-10));let n=[];for(let[h,u,d]of this.game.sections()){let f=JSON.stringify(d()),y=Math.ceil(f.length/600);for(let g=0;g<y;g++)n.push([h,u,g,y,f.slice(g*600,g*600+600)])}let s=n.filter(h=>{let u=h[0]+h[1]+"."+h[2];return(this.sentVer.get(u)||0)<4}),r=n.filter(h=>!s.includes(h));this.sentVer.size>900&&this.sentVer.clear();let a=[],o=Sm.encode(JSON.stringify(t)).length+120,c=[...s,...r.map((h,u)=>r[(u+this.cursor)%r.length])],l=0;for(let h of c){let u=Sm.encode(JSON.stringify(h)).length+1;if(o+u>$_){if(s.includes(h))continue;break}if(o+=u,a.push(h),s.includes(h)){let d=h[0]+h[1]+"."+h[2];this.sentVer.set(d,(this.sentVer.get(d)||0)+1)}else l++}this.cursor+=l,this.room.presence({s:{d:t,x:a,no:[...this.no].slice(0,8)}}).catch(()=>{})}leave(){super.leave(),this.t(),this.off.forEach(t=>t()),this.room.presence({s:null,end:1}).catch(()=>{}),setTimeout(()=>this.room.leave().catch(()=>{}),400)}status(){return{ok:this.up,ms:0}}},vd=class{constructor(e,t,n,s){this.room=e;this.code=t;this.name=n;this.ready=s;this.off.push(e.onPeers(r=>this.onPeers(r),()=>this.end("A conex\xE3o com a sala caiu."))),e.presence({sid:Wn,name:n,i:this.i,q:[],bye:null,s:null,end:null}).catch(()=>{}),this.t=_d(()=>this.beat(),50)}room;code;name;ready;kind="canal";pid=Wn;store=new Oa;game=null;onEnd=e=>{};q=[];seq=1;i=[0,0,0,0];dirty=!0;t;off=[];host="";seen=0;parts=new Map;born=performance.now();sent=0;ms=0;done=!1;onPeers(e){for(let t of[...e.joined,...e.updated]){let n=t.presence.s;if(t.sameTab)continue;if(t.peer===this.host&&t.presence.end){this.end("O anfitri\xE3o fechou a sala.");return}if(!n?.d||this.host&&t.peer!==this.host)continue;if(Array.isArray(n.no)&&n.no.includes(Wn)){let a=this.done?"O anfitri\xE3o removeu voc\xEA da sala.":"A sala est\xE1 cheia ou voc\xEA foi removido.";this.ready(a),this.end(a);return}let s=n.d.p.find(a=>a[16]===Wn.slice(0,8)),r=!this.host;this.host=t.peer,this.seen=performance.now();try{for(let a of n.x){let[o,c,l,h,u]=a;if(this.store.ver.get(o)===c)continue;let d=o+"@"+c,f=this.parts.get(d)||Array(h).fill(null);f[l]=u,this.parts.set(d,f),f.every(y=>y!==null)&&(this.parts.delete(d),this.store.sec(o,c,JSON.parse(f.join(""))))}if(this.parts.size>60&&this.parts.clear(),s){let a=this.q.length;this.q=this.q.filter(o=>o[0]>s[10]),a!==this.q.length&&(this.dirty=!0,this.sent&&(this.ms=this.ms*.7+(performance.now()-this.sent)*.3,this.sent=0))}this.store.dynIn(n.d)}catch{}(r||!this.done)&&this.index()>=0&&(this.done||(this.done=!0,this.ready()))}if(this.host&&e.left.some(t=>t.peer===this.host)){let t=this.host;setTimeout(()=>{this.host===t&&performance.now()-this.seen>7e3&&this.end("O anfitri\xE3o saiu da sala.")},8e3)}}index(){return(this.store.get("meta")?.n||[]).findIndex(e=>e[0]===Wn)}beat(){if(!this.done&&performance.now()-this.born>12e3){this.ready("Sala n\xE3o encontrada. Confira o c\xF3digo e se o anfitri\xE3o est\xE1 com o jogo aberto."),this.end("");return}if(this.done&&performance.now()-this.seen>45e3){this.end("O anfitri\xE3o ficou sem conex\xE3o.");return}if(!this.dirty)return;this.dirty=!1;let e=[],t=0;for(let n of this.q){if(t+=JSON.stringify(n).length,t>2800){this.dirty=!0;break}e.push(n)}this.room.presence({i:this.i,q:e,name:this.name}).catch(()=>{})}cmd(e){this.q.push([this.seq++,e]),this.sent||(this.sent=performance.now()),this.q.length>80&&this.q.shift(),this.dirty=!0}input(e){this.i=e.slice(1).map(t=>Math.round(t*100)/100),this.dirty=!0}closed=!1;end(e){this.closed||(this.closed=!0,this.leave(),e&&this.onEnd(e))}leave(){this.closed=!0,this.t(),this.off.forEach(e=>e()),this.room.presence({bye:1}).catch(()=>{}),setTimeout(()=>this.room.leave().catch(()=>{}),300)}status(){return{ok:performance.now()-this.seen<2500,ms:Math.round(this.ms)}}},Fa=class i{kind="servidor";code="";pid="";store=new Oa;game=null;onEnd=e=>{};ws=null;ms=0;last=0;quit=!1;retry=0;hb=0;ibuf=null;want;ready=()=>{};static save=null;static async probe(){try{return(await(await fetch("/health",{cache:"no-store"})).json()).game==="nbraz"}catch{return!1}}open(e){return this.want=e,new Promise(t=>{this.ready=n=>{this.ready=()=>{},t(n)},this.connect(),this.hb=window.setInterval(()=>this.beat(),66)})}connect(){let e=new WebSocket((location.protocol==="https:"?"wss://":"ws://")+location.host+"/ws");this.ws=e;let t=0,n=setTimeout(()=>e.close(),9e3);e.onopen=()=>e.send(JSON.stringify({t:"hello",key:Gt.get("key"),sid:Wn})),e.onmessage=s=>{let r=JSON.parse(s.data);if(this.last=performance.now(),r.t==="acc")Gt.set("key",r.key),r.save&&(i.save=r.save),e.send(JSON.stringify(this.code?{t:"join",code:this.code,name:this.want.name}:this.want));else if(r.t==="room")clearTimeout(n),this.code=r.code,this.pid=r.pid,this.retry=0,this.store.dyn=null,this.store.ver.clear(),this.ready();else if(r.t==="s"){for(let[a,o,c]of r.x)this.store.sec(a,o,c);this.store.dynIn(r.d)}else if(r.t==="pong")this.ms=Math.round(performance.now()-r.n);else if(r.t==="err"){if(this.code&&!r.gone)return;this.quit=!0,e.close(),this.code&&this.onEnd(r.m),this.ready(r.m)}else r.t==="bye"&&(this.quit=!0,e.close(),this.onEnd(r.m))},e.onclose=()=>{if(clearTimeout(n),!this.quit){if(!this.code&&this.retry>1){this.quit=!0,this.ready("N\xE3o consegui falar com o servidor.");return}if(this.retry++>20){this.quit=!0,this.onEnd("N\xE3o foi poss\xEDvel reconectar.");return}setTimeout(()=>{this.quit||this.connect()},Math.min(4e3,400*this.retry))}}}beat(){this.ws?.readyState===1&&(this.ibuf&&(this.ws.send(JSON.stringify({t:"c",q:[this.ibuf]})),this.ibuf=null),Math.random()<.03&&this.ws.send(JSON.stringify({t:"ping",n:performance.now()})))}cmd(e){this.ws?.readyState===1&&this.ws.send(JSON.stringify({t:"c",q:this.ibuf?[this.ibuf,e]:[e]})),this.ibuf=null}input(e){this.ibuf=e}leave(){this.quit=!0,clearInterval(this.hb),this.ws?.readyState===1&&this.ws.send(JSON.stringify({t:"leave"})),this.ws?.close()}status(){return{ok:this.ws?.readyState===1&&performance.now()-this.last<2500,ms:this.ms}}},Tl=class{saves=new yd;server=!1;p2p=!1;channel=null;ready;constructor(){this.ready=this.detect()}async detect(){let e=window.claude;e?.use?(this.channel=await Promise.race([e.use("room").catch(()=>null),new Promise(t=>setTimeout(()=>t(null),15e3))]),await Promise.race([this.saves.ready,new Promise(t=>setTimeout(t,8e3))])):(this.server=await Fa.probe(),this.p2p=!this.server&&typeof RTCPeerConnection<"u")}get online(){return this.server||this.p2p||!!this.channel}solo(e){return new xd(this.saves,e)}async create(e){if(await this.ready,this.server){let n=new Fa,s=await n.open({t:"create",name:e});return s||(Xi.set(n.code),n)}let t=sm(()=>crypto.getRandomValues(new Uint32Array(1))[0]/2**32);if(this.p2p)try{return new Sl(this.saves,e,await ka.open(t,!0),t)}catch{return"N\xE3o consegui abrir a sala. Confira a internet e tente de novo."}if(!this.channel)return"O multiplayer n\xE3o est\xE1 dispon\xEDvel aqui.";try{return new Sl(this.saves,e,await this.channel.join("nb-"+t.toLowerCase()),t)}catch{return"N\xE3o consegui abrir a sala. Confira a internet e tente de novo."}}async join(e,t){let n=rm(e);if(n.length!==5)return"O c\xF3digo tem 5 letras ou n\xFAmeros.";if(await this.ready,this.server){let r=new Fa,a=await r.open({t:"join",name:t,code:n});return a||(Xi.set(n),r)}if(!this.channel&&!this.p2p)return"O multiplayer n\xE3o est\xE1 dispon\xEDvel aqui.";let s;try{s=this.p2p?await ka.open(n,!1):null}catch(r){return r?.type==="peer-unavailable"?"Sala n\xE3o encontrada. Confira o c\xF3digo e se o anfitri\xE3o est\xE1 com o jogo aberto.":"N\xE3o consegui ligar os aparelhos. Tente os dois no mesmo Wi-Fi."}try{return s||=await this.channel.join("nb-"+n.toLowerCase()),await new Promise(r=>{let a=new vd(s,n,t,o=>{o||Xi.set(n),r(o||a)})})}catch{return"N\xE3o consegui entrar na sala. Confira a internet e tente de novo."}}};var bd=class{ctx=null;master;sfxG;musG;noise;loops=new Map;step=0;next=0;timer=0;vol={sfx:+(Gt.get("vs")??.8),mus:+(Gt.get("vm")??.45)};mood="menu";unlock(){if(this.ctx){this.ctx.state!=="running"&&this.ctx.resume().catch(()=>{});return}try{this.ctx=new AudioContext}catch{return}let e=this.ctx,t=e.createDynamicsCompressor();t.connect(e.destination),this.master=e.createGain(),this.master.connect(t),this.sfxG=e.createGain(),this.sfxG.connect(this.master),this.musG=e.createGain(),this.musG.connect(this.master),this.noise=e.createBuffer(1,e.sampleRate,e.sampleRate);let n=this.noise.getChannelData(0);for(let s=0;s<n.length;s++)n[s]=Math.random()*2-1;this.set(),this.next=e.currentTime+.1,this.timer=window.setInterval(()=>this.music(),60),document.addEventListener("visibilitychange",()=>{document.hidden?e.suspend():e.resume()})}set(e,t){e&&(this.vol[e]=t,Gt.set(e==="sfx"?"vs":"vm",String(t))),this.ctx&&(this.sfxG.gain.value=this.vol.sfx,this.musG.gain.value=this.vol.mus*.5)}tone(e,t,n,s,r,a,o=this.sfxG){let c=this.ctx,l=c.createOscillator(),h=c.createGain();l.type=s,l.frequency.setValueAtTime(e,t),a&&l.frequency.exponentialRampToValueAtTime(a,t+n),h.gain.setValueAtTime(0,t),h.gain.linearRampToValueAtTime(r,t+.006),h.gain.exponentialRampToValueAtTime(8e-4,t+n),l.connect(h).connect(o),l.start(t),l.stop(t+n+.02)}hiss(e,t,n,s,r=1,a="bandpass",o=this.sfxG){let c=this.ctx,l=c.createBufferSource(),h=c.createBiquadFilter(),u=c.createGain();l.buffer=this.noise,h.type=a,h.frequency.value=n,h.Q.value=r,u.gain.setValueAtTime(s,e),u.gain.exponentialRampToValueAtTime(8e-4,e+t),l.connect(h).connect(u).connect(o),l.start(e,Math.random()*.5,t+.02)}play(e,t=0){if(!this.ctx||this.ctx.state!=="running")return;let n=this.ctx.currentTime;switch(e){case"ui":this.tone(520,n,.07,"triangle",.2,760);break;case"pick":this.tone(330,n,.09,"triangle",.3,620);break;case"put":this.tone(300,n,.1,"triangle",.3,170),this.hiss(n,.05,900,.12);break;case"snip":this.hiss(n,.035,5200,.3,3),this.hiss(n+.055,.04,6800,.34,4);break;case"door":this.tone(1320,n,.5,"sine",.16),this.tone(1760,n+.13,.7,"sine",.14),this.hiss(n,.18,300,.1);break;case"cash":this.tone(1200,n,.09,"square",.07),this.tone(1800,n+.08,.3,"square",.07),this.tone(2400,n+.1,.35,"sine",.14),this.hiss(n,.06,3e3,.16);break;case"done":[523,659,784].forEach((s,r)=>this.tone(s,n+r*.06,.16,"triangle",.22));break;case"great":[523,659,784,1047,1319].forEach((s,r)=>this.tone(s,n+r*.07,.28,"triangle",.22));break;case"bad":this.tone(260,n,.22,"sawtooth",.11,180),this.tone(200,n+.2,.32,"sawtooth",.11,110);break;case"no":this.tone(170,n,.14,"square",.09);break;case"power":this.tone(260,n,.5,"sawtooth",.1,1400),this.hiss(n,.5,2600,.12);break;case"step":this.hiss(n,.03,420,.05,1.5);break;case"end":[784,659,784,1047].forEach((s,r)=>this.tone(s,n+r*.15,.32,"triangle",.24));break;case"voice":{let s=130+t%7*22,r=4+t%4;for(let a=0;a<r;a++){let o=n+a*.085,c=s*(1+Math.sin(t*3+a*2.3)*.22);this.tone(c,o,.08,"sawtooth",.05,c*.9),this.hiss(o,.02,1500+a*400%1500,.03,5)}break}}}loop(e,t,n=1){if(!this.ctx)return;let s=this.ctx,r=s.currentTime,a=this.loops.get(e);if(t&&!a){let o=s.createGain();o.gain.value=0,o.connect(this.sfxG);let c=[],l=(u,d,f)=>{let y=s.createOscillator(),g=s.createGain();y.type=u,y.frequency.value=d,g.gain.value=f,y.connect(g).connect(o),y.start(),c.push(y)},h=(u,d,f=.7)=>{let y=s.createBufferSource(),g=s.createBiquadFilter(),m=s.createGain();y.buffer=this.noise,y.loop=!0,g.type="bandpass",g.frequency.value=u,g.Q.value=f,m.gain.value=d,y.connect(g).connect(m).connect(o),y.start(),c.push(y)};e==="clip"?(l("sawtooth",118,.16),l("square",236,.05),h(3400,.1)):e==="dry"?(l("sawtooth",190,.03),h(1300,.4)):e==="water"?h(1900,.3,.4):e==="sweep"?h(3e3,.16,.8):h(5200,.16,2),a={g:o,stop(){o.gain.setTargetAtTime(0,s.currentTime,.03),setTimeout(()=>{c.forEach(u=>u.stop()),o.disconnect()},200)}},this.loops.set(e,a)}a&&(t?a.g.gain.setTargetAtTime(n,r,.03):(a.stop(),this.loops.delete(e)))}music(){let e=this.ctx;if(e.state!=="running")return;this.next<e.currentTime-.3&&(this.next=e.currentTime+.05);let t=this.mood==="rush"?122:this.mood==="play"?102:88,n=60/t/4,s=this.musG,r=[45,50,43,48,45,50,52,52],a=[[0,3,7,10],[0,3,7,10],[0,4,7,10],[0,4,7,11],[0,3,7,10],[0,3,7,10],[0,4,7,10],[0,4,7,10]],o=[12,-1,15,12,-1,10,7,-1,12,-1,10,12,15,-1,17,15],c=l=>440*Math.pow(2,(l-69)/12);for(;this.next<e.currentTime+.25;){let l=this.step%16,h=Math.floor(this.step/16)%8,u=r[h],d=this.next+(l%2?n*.16:0);[0,3,6,10,11].includes(l)&&this.tone(c(u-(l===11?5:12)+(l===6?12:0)),d,n*2.1,"triangle",.34,void 0,s),(l===4||l===12||l===7)&&a[h].forEach(y=>this.tone(c(u+12+y),d,n*(l===7?1.2:2.6),"square",.022,void 0,s)),(l%8===0||l===10)&&this.tone(130,d,.14,"sine",.5,42,s),(l===4||l===12)&&this.hiss(d,.12,1900,.17,.7,"bandpass",s),(this.mood!=="menu"?l%2===0:l%4===2)&&this.hiss(d,.03,8e3,.07,1,"highpass",s);let f=o[(l+h*5)%16];h%4>1&&f>=0&&l%2===0&&this.tone(c(u+12+f),d,n*1.7,"sine",.085,void 0,s),this.next+=n,this.step++}}},Ze=new bd;var Ba=new D;function qn(i,e,t,n,s,r){let a=2*Math.PI*s/4,o=Math.max(r-2*s,0),c=Math.PI/4;Ba.copy(e),Ba[n]=0,Ba.normalize();let l=.5*a/(a+o),h=1-Ba.angleTo(i)/c;return Math.sign(Ba[t])===1?h*l:o/(a+o)+l+l*(1-h)}var El=class i extends Tn{constructor(e=1,t=1,n=1,s=2,r=.1){let a=s*2+1;if(r=Math.min(e/2,t/2,n/2,r),super(1,1,1,a,a,a),this.type="RoundedBoxGeometry",this.parameters={width:e,height:t,depth:n,segments:s,radius:r},a===1)return;let o=this.toNonIndexed();this.index=null,this.attributes.position=o.attributes.position,this.attributes.normal=o.attributes.normal,this.attributes.uv=o.attributes.uv;let c=new D,l=new D,h=new D(e,t,n).divideScalar(2).subScalar(r),u=this.attributes.position.array,d=this.attributes.normal.array,f=this.attributes.uv.array,y=u.length/6,g=new D,m=.5/a;for(let p=0,E=0;p<u.length;p+=3,E+=2)switch(c.fromArray(u,p),l.copy(c),l.x-=Math.sign(l.x)*m,l.y-=Math.sign(l.y)*m,l.z-=Math.sign(l.z)*m,l.normalize(),u[p+0]=h.x*Math.sign(c.x)+l.x*r,u[p+1]=h.y*Math.sign(c.y)+l.y*r,u[p+2]=h.z*Math.sign(c.z)+l.z*r,d[p+0]=l.x,d[p+1]=l.y,d[p+2]=l.z,Math.floor(p/y)){case 0:g.set(1,0,0),f[E+0]=qn(g,l,"z","y",r,n),f[E+1]=1-qn(g,l,"y","z",r,t);break;case 1:g.set(-1,0,0),f[E+0]=1-qn(g,l,"z","y",r,n),f[E+1]=1-qn(g,l,"y","z",r,t);break;case 2:g.set(0,1,0),f[E+0]=1-qn(g,l,"x","z",r,e),f[E+1]=qn(g,l,"z","x",r,n);break;case 3:g.set(0,-1,0),f[E+0]=1-qn(g,l,"x","z",r,e),f[E+1]=1-qn(g,l,"z","x",r,n);break;case 4:g.set(0,0,1),f[E+0]=1-qn(g,l,"x","y",r,e),f[E+1]=1-qn(g,l,"y","x",r,t);break;case 5:g.set(0,0,-1),f[E+0]=qn(g,l,"x","y",r,e),f[E+1]=1-qn(g,l,"y","x",r,t);break}}static fromJSON(e){return new i(e.width,e.height,e.depth,e.segments,e.radius)}};function Em(i,e=!1){let t=i[0].index!==null,n=new Set(Object.keys(i[0].attributes)),s=new Set(Object.keys(i[0].morphAttributes)),r={},a={},o=i[0].morphTargetsRelative,c=new Qt,l=0;for(let h=0;h<i.length;++h){let u=i[h],d=0;if(t!==(u.index!==null))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(let f in u.attributes){if(!n.has(f))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+'. All geometries must have compatible attributes; make sure "'+f+'" attribute exists among all geometries, or in none of them.'),null;r[f]===void 0&&(r[f]=[]),r[f].push(u.attributes[f]),d++}if(d!==n.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". Make sure all geometries have the same number of attributes."),null;if(o!==u.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(let f in u.morphAttributes){if(!s.has(f))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+".  .morphAttributes must be consistent throughout all geometries."),null;a[f]===void 0&&(a[f]=[]),a[f].push(u.morphAttributes[f])}if(e){let f;if(t)f=u.index.count;else if(u.attributes.position!==void 0)f=u.attributes.position.count;else return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". The geometry must have either an index or a position attribute"),null;c.addGroup(l,f,h),l+=f}}if(t){let h=0,u=[];for(let d=0;d<i.length;++d){let f=i[d].index;for(let y=0;y<f.count;++y)u.push(f.getX(y)+h);h+=i[d].attributes.position.count}c.setIndex(u)}for(let h in r){let u=Tm(r[h]);if(!u)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" attribute."),null;c.setAttribute(h,u)}for(let h in a){let u=a[h][0].length;if(u===0)break;c.morphAttributes=c.morphAttributes||{},c.morphAttributes[h]=[];for(let d=0;d<u;++d){let f=[];for(let g=0;g<a[h].length;++g)f.push(a[h][g][d]);let y=Tm(f);if(!y)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" morphAttribute."),null;c.morphAttributes[h].push(y)}}return c}function Tm(i){let e,t,n,s=-1,r=0;for(let l=0;l<i.length;++l){let h=i[l];if(e===void 0&&(e=h.array.constructor),e!==h.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(t===void 0&&(t=h.itemSize),t!==h.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(n===void 0&&(n=h.normalized),n!==h.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;if(s===-1&&(s=h.gpuType),s!==h.gpuType)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;r+=h.count*t}let a=new e(r),o=new It(a,t,n),c=0;for(let l=0;l<i.length;++l){let h=i[l];if(h.isInterleavedBufferAttribute){let u=c/t;for(let d=0,f=h.count;d<f;d++)for(let y=0;y<t;y++){let g=h.getComponent(d,y);o.setComponent(d+u,y,g)}}else a.set(h.array,c);c+=h.count*t}return s!==void 0&&(o.gpuType=s),o}var wm=new Map,za=(i,e)=>{let t=wm.get(i);return t||(t=e(),t.index&&(t=t.toNonIndexed()),t.deleteAttribute("uv"),wm.set(i,t)),t},Y_=new at,J_=new In,Z_=new on,dt=class{parts=[];add(e,t,n,s=[0,0,0],r=[1,1,1]){let a=e.clone();a.applyMatrix4(Y_.compose(new D(...n),J_.setFromEuler(Z_.set(...s)),new D(...r)));let o=new ve(t),c=a.attributes.position.count,l=new Float32Array(c*3);for(let h=0;h<c;h++)l[h*3]=o.r,l[h*3+1]=o.g,l[h*3+2]=o.b;return a.setAttribute("color",new It(l,3)),this.parts.push(a),this}box(e,t,n,s,r,a,o=.04){let c=Math.min(o,t/2.01,n/2.01,s/2.01);return this.add(za(`b${t},${n},${s},${c}`,()=>new El(t,n,s,Math.max(t,n,s)<.5?1:2,c)),e,r,a)}ball(e,t,n,s,r,a=12){return this.add(za("s"+a,()=>new Bn(1,a,Math.max(6,Math.round(a*.7)))),e,n,r,s?[t*s[0],t*s[1],t*s[2]]:[t,t,t])}cyl(e,t,n,s,r,a,o=14){return this.add(za(`c${t},${n},${s},${o}`,()=>new xi(t,n,s,o)),e,r,a)}cap(e,t,n,s,r){return this.add(za(`p${t},${n}`,()=>new ra(t,n,4,10)),e,s,r)}tor(e,t,n,s,r,a=Math.PI*2,o){return this.add(za(`t${t},${n},${a}`,()=>new Cs(t,n,6,20,a)),e,s,r,o)}geo(){let e=Em(this.parts);return this.parts=[],e}},j_=(()=>{let i=new fr(new Uint8Array([120,120,120,255,190,190,190,255,240,240,240,255,255,255,255,255]),4,1);return i.minFilter=i.magFilter=an,i.needsUpdate=!0,i})(),wl=new ca({vertexColors:!0,gradientMap:j_}),tn=new Lt({vertexColors:!0}),Cl=new rs({vertexColors:!0,shininess:60,specular:5592405}),K_=i=>{let e=new Yt({color:1314831,side:en});return e.onBeforeCompile=t=>{t.vertexShader=t.vertexShader.replace("#include <begin_vertex>",`vec3 transformed = position + normalize(normal) * ${i.toFixed(4)};`)},e.customProgramCacheKey=()=>"ink"+i,e},Cm=K_(.014);function jt(i,e,t=!0){let n=new Oe(i,e);return n.castShadow=t,n.receiveShadow=t,n}function $i(i,e,t){let n=document.createElement("canvas");n.width=i,n.height=e,t(n.getContext("2d"));let s=new ws(n);return s.colorSpace=Pt,s.anisotropy=4,s}var Ut=(i,e)=>"#"+new ve(i).multiplyScalar(e).getHexString();var Md=[-.03,.012,.03,.052,.08,.115,.16,.215,.285,.36],Am=Math.PI/180,Rm=-40,Q_=i=>{let e=Math.floor(i),t=i-e;return Md[e]+(Md[Math.min(9,e+1)]-Md[e])*t};function eb(i){let e=i.slice();for(let t=0;t<it;t++){let n=Si(t);for(let s=0;s<n;s++)e[s*it+t]=i[n*it+t]}return e}var fs=class{constructor(e,t,n,s,r=48,a=20,o){this.radius=e;this.hair=t;this.skin=n;this.curly=s;this.U=r,this.V=a;let c=(r+1)*(a+1),l=new Qt,h=[];this.pos=new It(new Float32Array(c*3),3),this.col=new It(new Float32Array(c*3),3);for(let u=0;u<a;u++)for(let d=0;d<r;d++){let f=u*(r+1)+d,y=f+1,g=f+r+1,m=g+1;h.push(f,y,m,f,m,g)}l.setAttribute("position",this.pos),l.setAttribute("color",this.col),l.setIndex(h),this.mesh=new Oe(l,o||new Lt({vertexColors:!0,side:Hn})),this.mesh.castShadow=!0,this.mesh.frustumCulled=!1}radius;hair;skin;curly;mesh;pos;col;U;V;paint(e,t,n){this.hair=e,this.skin=t,this.curly=n}update(e,t){let{U:n,V:s}=this,r=eb(e.len),a=t||null,o=new ve(this.hair),c=new ve(this.skin),l=new ve,h=1-e.prep/100,u=e.wet/100,d=this.pos.array,f=this.col.array;for(let y=0;y<=s;y++){let g=Rm+(90-Rm)*(y/s),m=0;for(;m<_u-2&&Ti[m+1]<g;)m++;let p=Math.min(1,Math.max(0,(g-Ti[m])/(Ti[m+1]-Ti[m])));for(let E=0;E<=n;E++){let S=E%n,x=S/n*it,_=Math.floor(x)%it,w=(_+1)%it,A=x-Math.floor(x),I=S/n*Math.PI*2,M=m*it+_,b=m*it+w,P=M+it,k=b+it,O=(r[M]*(1-A)+r[b]*A)*(1-p)+(r[P]*(1-A)+r[k]*A)*p,H=Ti[Si(_)],$=Ti[Si(w)],W=H*(1-A)+$*A-7,ee=Math.min(1,Math.max(0,(g-W)/6+.5)),V=Math.sin(I),re=Math.cos(I),he=Math.sin(g*Am),be=Math.cos(g*Am),Ve=Q_(Math.min(9,O)),ot=Math.max(0,O-1)/8,ct=this.curly?Math.sin(I*11+g*.23)*Math.sin(g*.31+I*5)*.5+Math.sin(I*17-g*.4)*.35:Math.sin(I*24+Math.sin(g*.12)*2)*.35,et=(Math.sin(I*7.3+g*.5)+Math.sin(I*13.1-g*.37))*.5*h;Ve>0&&(Ve*=1+(ct*(this.curly?.3:.13)+et*.22)*Math.min(1,ot*2.2)*(1-u*.6)-u*.3);let X=this.radius*(ee<.5?1-(.5-ee)*.16:1+Ve*Math.min(1,(ee-.5)*2.4)),J=O>5&&g<30?(O-5)*.045*this.radius*(1-Math.max(0,g)/40)*Math.max(0,-re+.2):0,ue=(y*(n+1)+E)*3;d[ue]=V*be*X,d[ue+1]=he*X-J*1.5,d[ue+2]=re*be*X-J*.15;let Pe=Math.min(1,O/2.4);l.copy(c).lerp(o,O<.05?0:.28+Pe*.72);let Me=1+(this.curly?ct*.28:ct*.34)*Pe;if(l.multiplyScalar(Me*(1-u*.35)),a){let Ye=(p<.5?m:m+1)*it+(A<.5?_:w);if(wr[Ye]){let kt=e.len[Ye]-a[Ye];kt>0?l.lerp(tb,Math.min(.6,.3+kt*.07)):kt<0?l.lerp(nb,.75):l.lerp(ib,.42)}}f[ue]=l.r,f[ue+1]=l.g,f[ue+2]=l.b}}this.pos.needsUpdate=this.col.needsUpdate=!0,this.mesh.geometry.computeVertexNormals(),this.mesh.geometry.computeBoundingSphere()}dispose(){this.mesh.geometry.dispose(),this.mesh.material.dispose()}},tb=new ve("#ff9d1f"),nb=new ve("#ff2a4d"),ib=new ve("#25d06a");var vn=.36;function Vs(i,e=!1,t=256){return $i(t,t,n=>{let s=t/256;n.scale(s,s),n.lineCap="round",n.lineJoin="round";let r=(o,c,l)=>{let h=n.createRadialGradient(o,c,0,o,c,l);h.addColorStop(0,"rgba(235,90,60,.34)"),h.addColorStop(1,"rgba(235,90,60,0)"),n.fillStyle=h,n.fillRect(o-l,c-l,l*2,l*2)};r(48,150,32),r(208,150,32);let a=Ut(i.brow,.9);(i.beard==="stubble"||i.beard==="full")&&(n.fillStyle=a,n.globalAlpha=i.beard==="full"?.92:.2,n.beginPath(),n.moveTo(22,140),n.quadraticCurveTo(30,256,128,256),n.quadraticCurveTo(226,256,234,140),n.quadraticCurveTo(214,178,178,172),n.quadraticCurveTo(128,152,78,172),n.quadraticCurveTo(42,178,22,140),n.fill(),n.globalAlpha=1),i.beard==="goatee"&&(n.fillStyle=a,n.beginPath(),n.moveTo(84,176),n.quadraticCurveTo(128,154,172,176),n.quadraticCurveTo(180,214,158,238),n.quadraticCurveTo(128,254,98,238),n.quadraticCurveTo(76,214,84,176),n.moveTo(98,186),n.quadraticCurveTo(96,214,112,214),n.lineTo(144,214),n.quadraticCurveTo(160,214,158,186),n.quadraticCurveTo(128,172,98,186),n.fill("evenodd")),(i.beard==="mustache"||i.beard==="stubble")&&(n.strokeStyle=a,n.lineWidth=i.beard==="mustache"?13:8,n.beginPath(),n.moveTo(82,178),n.quadraticCurveTo(104,160,126,169),n.moveTo(174,178),n.quadraticCurveTo(152,160,130,169),n.stroke()),n.strokeStyle=Ut(i.skin,.68),n.lineWidth=5,n.beginPath(),n.moveTo(115,146),n.quadraticCurveTo(128,157,141,146),n.stroke();for(let o of[-1,1]){let c=128+o*45,l=108;e||i.eyes==="smile"?(n.strokeStyle="#1a1210",n.lineWidth=8,n.beginPath(),e?(n.moveTo(c-19,l+2),n.quadraticCurveTo(c,l+10,c+19,l+2)):(n.moveTo(c-20,l+8),n.quadraticCurveTo(c,l-14,c+20,l+8)),n.stroke()):(n.fillStyle="#fff",n.beginPath(),n.ellipse(c,l,20,i.eyes==="half"?15:20,0,0,7),n.fill(),n.fillStyle="#20120c",n.beginPath(),n.ellipse(c-o*2,l+1,13,i.eyes==="half"?13:16,0,0,7),n.fill(),n.fillStyle="#fff",n.beginPath(),n.arc(c+4,l-6,4.5,0,7),n.fill(),n.strokeStyle="#1a1210",n.lineWidth=6,n.beginPath(),n.ellipse(c,l,21,i.eyes==="half"?15:20,0,Math.PI*1.05,Math.PI*1.95),n.stroke()),i.lash&&(n.strokeStyle="#1a1210",n.lineWidth=5,n.beginPath(),n.moveTo(c+o*18,l+4),n.lineTo(c+o*28,l-3),n.stroke()),n.strokeStyle=i.brow,n.lineWidth=11,n.beginPath(),n.moveTo(c-o*22,74+i.browTilt*9),n.quadraticCurveTo(c,64+i.browTilt*2,c+o*24,74-i.browTilt*5),n.stroke()}i.mouth==="grin"?(n.fillStyle="#7c1f1d",n.beginPath(),n.moveTo(90,180),n.quadraticCurveTo(128,192,166,180),n.quadraticCurveTo(162,222,128,222),n.quadraticCurveTo(94,222,90,180),n.fill(),n.fillStyle="#fff",n.beginPath(),n.moveTo(94,183),n.quadraticCurveTo(128,194,162,183),n.quadraticCurveTo(160,200,128,202),n.quadraticCurveTo(96,200,94,183),n.fill()):(n.strokeStyle=i.beard==="full"?"#e08a74":"#6d2a20",n.lineWidth=7,n.beginPath(),i.mouth==="smirk"?(n.moveTo(104,192),n.quadraticCurveTo(136,202,156,186)):i.mouth==="flat"?(n.moveTo(110,198),n.quadraticCurveTo(128,189,146,198)):(n.moveTo(100,186),n.quadraticCurveTo(128,208,156,186)),n.stroke())})}var Pm=new Bn(vn*1.012,20,16,Math.PI/2-.98,1.96,.92,1.5);function Ha(i,e,t,n,s=!0){let r=new xt,a=new xt,o=new xt;r.add(a);let c=(S,x,_,w,A)=>{let I=S.geo(),M=new xt,b=jt(I,wl);if(M.position.set(_,w,A),M.add(b),s){let P=new Oe(I,Cm);M.add(P)}return x.add(M),M},l=S=>{let x=new dt;return i.short?x.cap(i.skin,.062,.12,[0,-.16,0]).cyl(i.pants,.1,.115,.17,[0,-.05,0]).cyl("#f3f3f3",.07,.07,.05,[0,-.225,0]):x.cyl(i.pants,.1,.1,.2,[0,-.08,0]).cyl(Ut(i.pants,.8),.112,.108,.06,[0,-.2,0]),x.box(i.shoes,.15,.1,.25,[0,-.265,.045],void 0,.045).box(i.sole,.165,.045,.27,[0,-.31,.045],void 0,.02).ball(i.sole,.062,[0,-.275,.15],[1.1,.8,.7]),i.stripe&&x.box(i.stripe,.156,.03,.05,[0,-.25,.05],[0,0,0],.01),c(x,a,S*.105,.33,0)},h=S=>{let x=new dt;return x.cap(i.sleeve,.072,.09,[0,-.06,0]).cap(i.skin,.055,.1,[0,-.18,.01]).ball(i.skin,.073,[0,-.285,.015]),c(x,a,S*.225,.7,0)},u=l(-1),d=l(1);c(t,a,0,0,0);let f=h(-1),y=h(1);a.add(o),o.position.y=1.08,n.ball(i.skin,vn,[0,0,0],[1,1,1],void 0,24).ball(i.skin,.085,[-vn*.98,-.05,0],[.6,1,.8]).ball(i.skin,.085,[vn*.98,-.05,0],[.6,1,.8]),c(n,o,0,0,0);let g=[Vs(e),Vs(e,!0)],m=new Lt({map:g[0],transparent:!0,polygonOffset:!0,polygonOffsetFactor:-2}),p=new Oe(Pm,m);o.add(p);let E=new xt;return E.position.set(0,-.3,.06),y.add(E),i.scale&&r.scale.setScalar(i.scale),{root:r,body:a,head:o,armL:f,armR:y,legL:u,legR:d,hand:E,faceMat:m,faces:g,phase:Math.random()*6,blinkT:2,accId:0,seated:0}}var Sd=Math.PI;function Va(i,e,t=!1){let n=new dt;return n.cyl(i,.17,.235,.38,[0,.56,0],void 0,18).ball(i,.19,[0,.72,0],[1.12,.55,.9]).cyl(Ut(i,.85),.238,.236,.035,[0,.375,0],void 0,18),t&&n.box(e,.1,.05,.035,[-.06,.795,.14],[-.4,.3,.5],.012).box(e,.1,.05,.035,[.06,.795,.14],[-.4,-.3,-.5],.012).box(Ut(i,1.5),.035,.13,.01,[0,.7,.178],[-.12,0,0],.004),n}function Rl(i,e,t,n=.15,s=.1,r=0){for(let a of[-1,1]){let o=a*.117,c=vn*.985,l=[0,a*.26,r];i.box(e,n,.02,.022,[o,.035+s/2,c],l,.008).box(e,n,.02,.022,[o,.035-s/2,c],l,.008).box(e,.02,s,.022,[o-Math.cos(.26)*n/2,.035,c+a*.26*n/2],l,.008).box(e,.02,s,.022,[o+Math.cos(.26)*n/2,.035,c-a*.26*n/2],l,.008),i.box(e,.018,.022,.17,[a*.262,.05,.262],[0,a*-.75,0],.006).box(e,.018,.022,.24,[a*.352,.045,.1],[0,a*-.12,0],.006)}i.box(e,.05,.018,.02,[0,.05,vn*1.03],void 0,.006)}function Td(i,e,t=.32){let n=new Yt({color:e,transparent:!0,opacity:t,depthWrite:!1});for(let s of[-1,1]){let r=new Oe(new ln(.145,.1),n);r.position.set(s*.117,.035,vn*.995),r.rotation.y=s*.26,i.head.add(r)}}var Ed=(i,e,t,n)=>{for(let s=0;s<t;s++){let r=n(s);r&&i.ball(s%3?e:Ut(e,1.45),r.r,r.p,void 0,void 0,8)}},xn="#d9a441";function Al(i,e,t,n,s,r=1){i.box(s,.05*r,.045*r,.012,[e,t,n],[-.12,0,0],.008).add(sb,s,[e,t-.034*r,n],[Math.PI,Math.PI/4,0],[.036*r,.03*r,.01])}var sb=(()=>{let i=new aa(1,1,4).toNonIndexed();return i.deleteAttribute("uv"),i})();function Ga(i){let e=["#e8ab80","#dba077","#dea37a","#d69a70","#dba077"][i],t="#1d1411",n=new dt,s,r;if(i===0){s=Va("#1f1f23","#2c2c32",!0),s.box("#2a2a30",.07,.07,.012,[.09,.68,.185],[-.1,.2,0],.01),n.ball(Ut(t,1.7),vn*1.015,[0,.035,-.06],[1,.93,.95],void 0,24),n.ball(t,vn*.97,[0,.115,-.05],[1.01,.88,.97],void 0,20);for(let a=0;a<26;a++){let o=-1.2+a%9*.3,c=a/9|0,l=Math.sin(a*2.1)*.03;n.ball(a%3?t:"#2f2019",.13,[Math.sin(o)*(.3-c*.07)+.015,.225+c*.075+l*.4+Math.sin(o+.5)*.02,.19-c*.17+Math.cos(o)*.06],[.62,.6,1.25],[-.55+c*.3,o*.8+.25,o*-.5],12)}n.ball(t,.07,[.2,.2,.27],[.8,.7,1],[0,0,-.6]).ball(t,.06,[.29,.14,.19],[.7,1.1,.9]),Rl(n,"#aeb4bd",null),r=Ha({skin:e,top:"#1f1f23",sleeve:"#1f1f23",pants:"#2a3147",short:!1,shoes:"#f4f3f0",sole:"#ffffff",stripe:"#9a9aa2"},{skin:e,brow:t,eyes:"smile",mouth:"grin",beard:"stubble",browTilt:-.3},s,n),Td(r,"#c08a8c",.3)}else if(i===1){s=Va("#232328","#33333a",!0);let a="#2d2d33";s.cyl(a,.215,.285,.44,[0,.43,.012],void 0,18).box(a,.24,.2,.03,[0,.66,.175],[-.12,0,0],.02).box("#54545c",.03,.22,.02,[-.095,.74,.165],[-.3,0,.12],.008).box("#54545c",.03,.22,.02,[.095,.74,.165],[-.3,0,-.12],.008).box(xn,.035,.025,.02,[.1,.7,.19],void 0,.006),s.box(xn,.15,.016,.012,[0,.45,.272],[-.13,0,.8],.005).box(xn,.15,.016,.012,[0,.45,.274],[-.13,0,-.8],.005).box("#f2ead8",.09,.02,.01,[-.075,.45,.268],[-.13,-.25,0],.004).box("#f2ead8",.09,.02,.01,[.075,.45,.268],[-.13,.25,0],.004).tor(xn,.016,.005,[-.055,.395,.284]).tor(xn,.016,.005,[.055,.395,.284]),n.ball(Ut(e,.5),vn*1.008,[0,.02,-.06],[1.005,.96,.97],void 0,24).ball(t,vn*.97,[0,.115,-.035],[1,.87,.97],void 0,18);for(let o=0;o<12;o++){let c=-1.15+o%6*.46,l=o/6|0;n.ball(o%2?t:"#291a14",.085,[Math.sin(c)*.28,.265+l*.055,.17-l*.11+Math.cos(c)*.06],[1.05,.75,1.2],[0,c,0],12)}r=Ha({skin:e,top:"#232328",sleeve:"#232328",pants:"#23262f",short:!1,shoes:"#f0efec",sole:"#ffffff",stripe:"#1c1c20"},{skin:e,brow:t,eyes:"open",mouth:"smirk",beard:"goatee",browTilt:-.2},s,n)}else if(i===2){s=Va("#26262b","#26262b");for(let o of[-1,1])s.box("#17171b",.13,.33,.06,[o*.115,.6,.155],[-.1,o*.35,o*-.04],.025).box("#c9c9cf",.012,.3,.012,[o*.058,.6,.2],[-.12,0,o*-.06],.004).box("#101014",.13,.05,.05,[o*.09,.79,.12],[-.4,o*.3,o*.5],.015);s.cyl("#5b4334",.243,.243,.045,[0,.39,0],void 0,18).box(xn,.07,.05,.02,[0,.39,.24],void 0,.01);let a="#2a1a14";n.ball(a,vn*1.06,[0,.06,-.07],[1.04,.98,.95],void 0,18),Ed(n,a,84,o=>{let c=o*2.399%(Sd*2),l=.32-o/84*.86;if(Math.cos(c)>.3&&l<.23&&(l<-.1||Math.cos(c)>.62))return null;let u=l>.15?.3:.38+Math.min(.1,(.15-l)*.2);return{p:[Math.sin(c)*u*(l>.25?.8:1),l,Math.cos(c)*u*(l>.25?.75:.85)-.05],r:.095+o%5*.008}}),Rl(n,"#ece6df",null,.16,.115),r=Ha({skin:e,top:"#17171b",sleeve:"#17171b",pants:"#2b2d38",short:!1,shoes:"#f4f3f0",sole:"#ffffff",stripe:"#d9cdb8"},{skin:e,brow:t,eyes:"smile",mouth:"grin",beard:"none",browTilt:-.4,lash:!0},s,n),Td(r,"#d9a59a",.22)}else{let a=i===3,o=a?"#8e1526":"#f3e6c4",c=a?xn:"#b98a2e";if(s=Va(o,c),s.tor(c,.1,.018,[0,.8,.02],[Sd/2,0,0]).cyl(c,.2385,.2385,.016,[0,.385,0],void 0,18),a){Al(s,-.085,.67,.19,"#e8b7c6",.9),Al(s,0,.67,.205,xn,.9),Al(s,.085,.67,.19,xn,.9);for(let l of[-1,1])s.box(c,.014,.3,.012,[l*.2,.55,.075],[0,0,l*-.16],.004);s.box("#a61d31",.11,.08,.012,[0,.5,.219],[-.14,0,Sd/4],.01)}else Al(s,.085,.68,.187,xn,1.15),s.box("#c23b32",.15,.014,.02,[-.13,.775,.07],[0,.5,.35],.004).box("#c23b32",.15,.014,.02,[.13,.775,.07],[0,-.5,-.35],.004).box(c,.02,.07,.01,[-.045,.56,.213],[-.12,0,0],.004).box(c,.02,.07,.01,[0,.56,.216],[-.12,0,.55],.004).box(c,.02,.07,.01,[.05,.56,.213],[-.12,0,0],.004);n.ball(Ut(e,.48),vn*1.008,[0,.015,-.06],[1.004,.95,.96],void 0,24).ball(t,vn*.96,[0,.12,-.03],[1,.86,.97],void 0,18),Ed(n,t,58,l=>{let h=1-l/58*.92,u=l*2.399,d=Math.sqrt(Math.max(0,1-h*h)),f=Math.sin(u)*d,y=Math.cos(u)*d;return y>.5&&h<.35?null:{p:[f*.345,.12+h*.265,y*.345-.01],r:.07+l%4*.009}}),Ed(n,t,9,l=>({p:[-.24+l*.06,.225+Math.sin(l*1.9)*.018,.27-Math.abs(l-4)*.018],r:.062})),Rl(n,a?"#2b2d33":"#4a4f58",null,.155,.1),r=Ha({skin:e,top:o,sleeve:o,pants:a?"#25252a":"#d5b98a",short:!0,shoes:"#1c1c20",sole:"#ffffff",stripe:"#f4f4f4",scale:a?.97:.88},{skin:e,brow:t,eyes:a?"half":"open",mouth:a?"flat":"smirk",beard:"none",browTilt:a?.9:.5},s,n),Td(r,"#3b3a55",.38)}return r}function wd(i,e){if(i.accId===e)return;i.accId=e,i.acc&&(i.acc.removeFromParent(),i.acc.geometry.dispose(),i.acc=void 0);let t=new dt,n=i.head;switch(li[e]?.id){case"cap":case"capb":{let s=li[e].id==="cap"?"#d8232f":"#2563d4";t.ball(s,.4,[0,.17,-.03],[1,.72,1],void 0,18).box(s,.4,.035,.28,[0,.2,.42],[.12,0,0],.017).ball("#fff",.035,[0,.46,-.03]).box("#fff",.12,.09,.02,[0,.29,.335],[-.45,0,0],.02);break}case"apron":t.cyl("#a3222b",.22,.29,.42,[0,.44,.012],void 0,18).box("#a3222b",.25,.22,.03,[0,.67,.18],[-.12,0,0],.02).box("#f4e6c8",.15,.08,.02,[0,.46,.28],[-.13,0,0],.02),n=i.body;break;case"bow":t.ball("#d8232f",.06,[-.06,.8,.19],[1.1,.75,.5]).ball("#d8232f",.06,[.06,.8,.19],[1.1,.75,.5]).ball("#8f1620",.03,[0,.8,.21]),n=i.body;break;case"phones":t.tor("#2563d4",.4,.028,[0,.06,0],void 0,Math.PI).cyl("#20242e",.1,.1,.09,[-.4,.02,0],[0,0,Math.PI/2]).cyl("#20242e",.1,.1,.09,[.4,.02,0],[0,0,Math.PI/2]);break;case"chef":t.cyl("#18181c",.25,.23,.36,[0,.56,-.03],void 0,20).cyl("#18181c",.4,.4,.035,[0,.39,-.03],void 0,20).cyl("#d8232f",.238,.234,.06,[0,.44,-.03],void 0,20);break;case"cape":t.box("#d8232f",.4,.62,.03,[0,.5,-.23],[.14,0,0],.015).box("#d8232f",.36,.05,.3,[0,.8,-.08],void 0,.02).ball(xn,.035,[0,.79,.17]),n=i.body;break;case"crown":t.cyl(xn,.24,.21,.12,[0,.43,-.02],void 0,16);for(let s=0;s<6;s++){let r=s/6*6.283;t.ball(s%2?"#d8232f":"#2563d4",.035,[Math.sin(r)*.235,.54,Math.cos(r)*.235-.02]).cyl(xn,.01,.05,.1,[Math.sin(r)*.235,.5,Math.cos(r)*.235-.02],void 0,5)}break;default:return}i.acc=jt(t.geo(),wl),n.add(i.acc)}var rb=["","#f6f6f6","#1f8f4d","#ff5fa2","#7a2fd0","#2a3350","#e9edf2"];function Im(i,e){let t=i.special?rb[i.special]:i.shirt,n=Va(t,Ut(t,.8),(e&3)===0),s=new dt;i.special===1&&n.box("#fff",.1,.22,.02,[0,.68,.18],[-.12,0,0],.01).ball("#18181c",.035,[-.03,.79,.19]).ball("#18181c",.035,[.03,.79,.19]),i.special===2&&n.box("#fff",.06,.13,.015,[0,.58,.215],[-.12,0,0],.01),i.special===4&&n.tor(xn,.1,.014,[0,.76,.09],[1.1,0,0]),i.special===5&&n.box("#c23b32",.05,.24,.02,[0,.66,.19],[-.12,0,0],.01),i.special===6&&n.box("#c9ced6",.3,.34,.14,[0,.6,-.22],void 0,.05).box("#2563d4",.1,.06,.02,[0,.62,.21],[-.12,0,0],.01),(i.glasses||i.special===3)&&Rl(s,i.special===3?"#ff5fa2":"#2b2d33",null);let r=Ha({skin:i.skin,top:t,sleeve:t,pants:i.special===1?"#18181c":i.pants,short:i.special===2,shoes:i.shoes,sole:"#ffffff"},{skin:i.skin,brow:Ut(i.hair,.8),eyes:i.brow>.5?"open":"half",mouth:["smile","flat","flat","smile","grin"][i.person],beard:["none","stubble","full"][i.beard],browTilt:[-.3,.7,.5,-.4,-.2][i.person]},n,s,!1);return r.hair=new fs(vn,i.hair,i.skin,i.curly,32,13),r.head.add(r.hair.mesh),r}function Cd(i,e){i.hair?.update(e)}function Dr(i){let e=new dt;if(i===1)e.box("#20242e",.09,.24,.08,[0,.08,0],void 0,.03).box("#c23b32",.095,.05,.085,[0,.1,0],void 0,.02).box("#d5dae2",.11,.05,.05,[0,.22,.01],void 0,.01);else if(i===2)e.box("#d5dae2",.025,.22,.012,[0,.14,0],[0,0,.22],.005).box("#d5dae2",.025,.22,.012,[0,.14,0],[0,0,-.22],.005).tor("#c23b32",.04,.013,[-.05,0,0]).tor("#c23b32",.04,.013,[.05,0,0]);else if(i===3){e.box("#e9b23c",.26,.035,.02,[0,.1,0],void 0,.008);for(let t=0;t<9;t++)e.box("#e9b23c",.012,.07,.014,[-.115+t*.029,.06,0],void 0,.003)}else i===4?e.box("#6b3b1f",.04,.16,.025,[0,.02,0],[0,0,.5],.01).box("#e4e9ef",.05,.17,.01,[.03,.16,0],[0,0,-.35],.004):i===5?e.cyl("#c23b32",.065,.075,.22,[0,.14,.05],[Math.PI/2,0,0]).box("#20242e",.05,.16,.06,[0,.03,-.01],void 0,.02).cyl("#20242e",.055,.06,.05,[0,.14,.18],[Math.PI/2,0,0]):i===6?e.box("#f3f3f5",.26,.07,.2,[0,.08,.02],void 0,.03).box("#2563d4",.265,.02,.205,[0,.08,.02],void 0,.01):i===7?e.cyl("#b07a43",.018,.018,.8,[0,.2,0]).box("#c23b32",.24,.06,.08,[0,-.2,0],void 0,.02).box("#e9c46a",.26,.13,.07,[0,-.27,0],void 0,.02):i===8?e.cyl("#17171c",.075,.075,.11,[0,.08,0]).cyl(xn,.078,.078,.03,[0,.145,0]):i===9&&e.cyl("#fafafa",.06,.045,.12,[0,.08,0]).cyl("#4a2d1a",.052,.052,.01,[0,.137,0]).tor("#fafafa",.035,.01,[.07,.08,0]);return jt(e.geo(),wl)}function Pl(i,e,t,n,s){let r=t===2?15:10.5,a=t===1||t===2;i.phase+=e*(a?r:2.2);let o=Math.sin(i.phase),c=1-Math.pow(5e-4,e),l=(u,d,f=0)=>{u.rotation.x+=(d-u.rotation.x)*c,u.rotation.z+=(f-u.rotation.z)*c};i.seated+=((s?1:0)-i.seated)*c;let h=t===2?.95:.65;s?(l(i.legL,-1.45),l(i.legR,-1.45),l(i.armL,-.55,.1),l(i.armR,-.55,-.1)):a?(l(i.legL,o*h),l(i.legR,-o*h),l(i.armL,-o*h,-.15),l(i.armR,n?-1.25:o*h,.15)):t===3?(l(i.legL,0),l(i.legR,0),i.armR.rotation.x=-1.5+Math.sin(i.phase*7)*.35,l(i.armL,-1.2,.2)):(l(i.legL,0),l(i.legR,0),l(i.armL,0,-.13-o*.03),l(i.armR,n?-1.25:0,.13+o*.03)),i.body.position.y=i.seated*.12+(a?Math.abs(o)*.05:0),i.body.rotation.x+=((t===2?.16:a?.06:0)-i.body.rotation.x)*c,i.head.rotation.z=a?o*.035:o*.02,i.body.scale.y=1+(a?0:o*.008),i.blinkT-=e,i.blinkT<0?(i.blinkT=2+Math.random()*3,i.faceMat.map=i.faces[1]):i.faceMat.map===i.faces[1]&&i.blinkT<9&&i.blinkT>0&&(i.phaseBlink=(i.phaseBlink||0)+e,i.phaseBlink>.12&&(i.phaseBlink=0,i.faceMat.map=i.faces[0]))}function Lm(i,e,t){let n=Math.sin(t*2+e)*.04;e===1||e===3?(i.armL.rotation.set(-1.2+n,0,.62),i.armR.rotation.set(-1.42+n,0,-.62)):e===4?(i.armL.rotation.set(-.25,0,-.5),i.armR.rotation.set(-1.9+n*2,0,.75)):(i.armL.rotation.set(-1.9+n*2,0,-.75),i.armR.rotation.set(-.25,0,.5)),i.head.rotation.z=[.07,-.03,-.08,0,.06][e]+n*.4}function ps(i){i.root.traverse(e=>{let t=e;t.isMesh&&t.geometry!==Pm&&t.geometry.dispose()}),i.faces.forEach(e=>e.dispose()),i.faceMat.dispose(),i.hair?.dispose(),i.root.removeFromParent()}var Dm="#8a5a35",ms="#6b4226",nn="#1f1f25",Wa="#c9242f",Xn="#c3c9d2",Dn="#dda83a",Um=new Map,Wt=(i,e)=>{let t=Um.get(i);if(!t){let n=new dt;e(n),t=n.geo(),Um.set(i,t)}return t},Ur=null,Il=()=>(Ur||(Ur=$i(64,64,i=>{i.fillStyle="#fff",i.fillRect(0,0,64,64);let e=["#d8232f","#2563d4"];for(let t=-2;t<4;t++)i.fillStyle=e[(t%2+2)%2],i.beginPath(),i.moveTo(0,t*32),i.lineTo(64,t*32+64),i.lineTo(64,t*32+78),i.lineTo(0,t*32+14),i.fill()}),Ur.wrapS=Ur.wrapT=ss,Ur.repeat.set(1,2)),Ur),Nm=new rs({color:11455448,emissive:3231838,shininess:120,specular:16777215}),ab=$i(64,96,i=>{let e=i.createLinearGradient(0,0,64,96);e.addColorStop(0,"#dff3fa"),e.addColorStop(.45,"#9fc4d4"),e.addColorStop(.5,"#e8f8fd"),e.addColorStop(.6,"#8fb6c7"),e.addColorStop(1,"#b8d6e2"),i.fillStyle=e,i.fillRect(0,0,64,96)});Nm.map=ab;function Nr(i,e=1){let t=new xt,n=(o,c=tn)=>{let l=jt(o,c);return t.add(l),l},s={o:t},r=e>=4?"#7b1c25":e>=2?Wa:"#2a2b33",a=e>=4?Dn:Xn;switch(i){case"chair":n(Wt("chair"+(e>=4?3:e>=2?2:1),o=>{o.cyl(Ut(a,.8),.33,.37,.06,[0,.03,0],void 0,24).cyl(a,.07,.09,.26,[0,.18,0]).box(r,.56,.13,.52,[0,.36,.02],void 0,.06).box(r,.5,.6,.13,[0,.72,-.24],[-.12,0,0],.06).box(r,.3,.17,.11,[0,1.1,-.29],[-.12,0,0],.05).box(Ut(r,1.35),.36,.42,.02,[0,.73,-.172],[-.12,0,0],.01);for(let c of[-1,1])o.box(a,.05,.2,.05,[c*.31,.45,.05],void 0,.015).box(r,.1,.07,.42,[c*.31,.57,0],void 0,.03);o.box(a,.36,.04,.16,[0,.14,.42],[.25,0,0],.015).box(a,.05,.22,.05,[0,.22,.33],[.4,0,0],.015)}));break;case"bench":n(Wt("bench",o=>{o.box(Dm,.96,.1,.5,[0,.74,-.22],void 0,.03).box(ms,.9,.68,.42,[0,.35,-.25],void 0,.03).box("#a87242",.4,.24,.02,[-.22,.5,-.035],void 0,.01).box("#a87242",.4,.24,.02,[.22,.5,-.035],void 0,.01).box("#a87242",.4,.24,.02,[-.22,.22,-.035],void 0,.01).box("#a87242",.4,.24,.02,[.22,.22,-.035],void 0,.01);for(let c of[-.22,.22])for(let l of[.22,.5])o.ball(Dn,.02,[c,l,-.015]);o.box(nn,.8,1.02,.05,[0,1.36,-.44],void 0,.04).cyl("#f1b43a",.035,.035,.13,[-.34,.86,-.2]).cyl("#4aa3d8",.04,.04,.16,[-.24,.87,-.28]).cyl("#d8232f",.03,.03,.11,[.3,.85,-.18]).cyl(nn,.045,.045,.1,[.2,.84,-.28]).box("#e9b23c",.16,.015,.03,[.02,.8,-.12],[0,.4,0],.005);for(let c of[-1,1])for(let l=0;l<4;l++)o.ball("#ffedb8",.03,[c*.36,1+l*.24,-.4])}));{let o=new Oe(new ln(.62,.9),Nm);o.position.set(0,1.36,-.41),t.add(o)}break;case"reception":n(Wt("reception",o=>{o.box(ms,1.86,.8,.5,[.5,.4,0],void 0,.05).box("#d9a066",1.96,.08,.64,[.5,.84,0],void 0,.035).box(Wa,1.7,.1,.02,[.5,.62,.255],void 0,.01).box("#fff",1.7,.05,.02,[.5,.53,.255],void 0,.01).box("#2563d4",1.7,.1,.02,[.5,.44,.255],void 0,.01).box(nn,.34,.22,.26,[1,.99,0],void 0,.03).box("#7ee0a0",.22,.09,.01,[1,1.05,.13],[-.2,0,0],.004).box("#f4f0e4",.24,.015,.3,[.25,.89,.02],[0,.3,0],.004).cyl(Dn,.05,.07,.05,[-.2,.905,.05]).ball(Dn,.05,[-.2,.93,.05])}));break;case"sofa":n(Wt("sofa",o=>{o.box("#b3202b",1.9,.26,.62,[.5,.27,.04],void 0,.08).box("#b3202b",1.9,.55,.2,[.5,.56,-.3],[-.08,0,0],.08).box("#cf3440",.84,.12,.54,[.06,.43,.07],void 0,.05).box("#cf3440",.84,.12,.54,[.94,.43,.07],void 0,.05);for(let c of[-.42,1.42])o.box("#9a1a24",.17,.42,.68,[c,.4,.02],void 0,.07);for(let c of[-.35,1.35])for(let l of[-.25,.28])o.cyl(ms,.035,.03,.14,[c,.07,l])}));break;case"rack":n(Wt("rack",o=>{o.box(ms,.9,.7,.4,[0,.35,-.25],void 0,.03).box("#a87242",.94,.07,.46,[0,.73,-.24],void 0,.025).box("#c98d55",.9,.86,.06,[0,1.22,-.44],void 0,.03),o.box(nn,.1,.26,.06,[-.32,1.3,-.38],void 0,.03).box(Xn,.11,.05,.05,[-.32,1.45,-.38],void 0,.01).box(Xn,.025,.24,.012,[-.12,1.36,-.39],[0,0,.2],.004).box(Xn,.025,.24,.012,[-.12,1.36,-.39],[0,0,-.2],.004).tor(Wa,.04,.012,[-.165,1.21,-.39]).tor(Wa,.04,.012,[-.075,1.21,-.39]).box("#f3c44d",.24,.05,.02,[.2,1.46,-.39],void 0,.01);for(let c=0;c<8;c++)o.box("#f3c44d",.012,.08,.015,[.1+c*.028,1.41,-.39],void 0,.003);o.box("#6b3b1f",.035,.15,.02,[.1,1.13,-.39],[0,0,.4],.008).box("#e4e9ef",.045,.16,.01,[.13,1.26,-.39],[0,0,-.3],.004).cyl(Wa,.06,.07,.2,[.3,.87,-.2],[Math.PI/2,0,.3]).box(nn,.045,.14,.05,[.3,.83,-.27],void 0,.015).box(nn,.09,.06,.22,[-.25,.8,-.2],[0,.4,0],.02).box("#2563d4",.16,.07,.12,[0,.8,-.18],void 0,.015)}));break;case"stock":n(Wt("stock",o=>{o.box(ms,.92,1.36,.44,[0,.68,-.24],void 0,.03);for(let c of[.2,.62,1.04]){o.box("#3f2716",.8,.34,.06,[0,c+.07,-.045],void 0,.02);for(let l=0;l<3;l++)o.box(["#f3f3f5","#2563d4","#d8232f"][(l+Math.round(c*5))%3],.23,.07,.2,[-.25+l*.25,c-.03,-.02],void 0,.025).box("#f3f3f5",.22,.06,.2,[-.25+l*.25,c+.04,-.02],void 0,.025)}o.box("#f3f3f5",.3,.1,.26,[-.18,1.41,-.22],void 0,.03).box("#c98d55",.26,.2,.28,[.22,1.46,-.24],void 0,.015)}));break;case"broom":n(Wt("broom",o=>{o.box(nn,.7,.1,.3,[0,.05,-.3],void 0,.03).box("#c98d55",.7,.12,.05,[0,1.06,-.44],void 0,.02);for(let[c,l]of[[-.2,"#d8232f"],[.12,"#2563d4"]])o.cyl("#b07a43",.02,.02,1,[c,.72,-.36]).box(l,.22,.07,.1,[c,.26,-.36],void 0,.02).box("#e9c46a",.24,.14,.09,[c,.17,-.36],void 0,.02);o.box("#8fb7d8",.24,.03,.22,[.28,.14,-.24],[.5,0,0],.01)}));break;case"products":n(Wt("products",o=>{o.box("#e9e3da",.92,1.4,.1,[0,.7,-.42],void 0,.03);for(let l of[.12,.5,.88,1.26])o.box(Dm,.92,.05,.34,[0,l,-.26],void 0,.015);let c=["#d8232f","#2563d4","#17171c","#f1b43a","#2f9e62","#f3f3f5"];for(let l=0;l<4;l++)for(let h=0;h<6;h++){let u=[.12,.5,.88,1.26][l],d=.12+(h*7+l*3)%4*.035;o.cyl(c[(h+l*2)%6],.045,.05,d,[-.36+h*.145,u+.025+d/2,-.22]).cyl(h%2?Dn:nn,.025,.025,.04,[-.36+h*.145,u+.045+d,-.22])}}));break;case"wash":n(Wt("wash",o=>{o.box("#e7ecf1",.8,.6,.4,[0,.3,-.26],void 0,.05).box("#fff",.72,.22,.5,[0,.72,-.2],void 0,.09).box("#4d8fb5",.5,.03,.28,[0,.825,-.18],void 0,.05).box(Xn,.05,.24,.05,[0,.93,-.42],void 0,.02).box(Xn,.05,.04,.18,[0,1.04,-.34],void 0,.015).box("#2a2b33",.52,.12,.46,[0,.36,.22],void 0,.05).box("#2a2b33",.5,.36,.1,[0,.55,.02],[-.3,0,0],.04).cyl(Xn,.06,.08,.3,[0,.15,.22]).cyl("#f1b43a",.04,.04,.16,[.3,.9,-.34]).cyl("#e9779b",.04,.04,.13,[-.3,.89,-.34])}));break;case"coffee":n(Wt("coffee",o=>{o.box(ms,.9,.74,.5,[0,.37,-.2],void 0,.03).box("#d9a066",.94,.06,.54,[0,.76,-.2],void 0,.025).box("#b3202b",.46,.5,.36,[-.1,1.04,-.24],void 0,.05).box(nn,.34,.22,.05,[-.1,.97,-.06],void 0,.02).box(Xn,.36,.05,.2,[-.1,.82,-.04],void 0,.015).cyl("#fafafa",.05,.04,.09,[-.1,.89,-.03]).ball("#7ee0a0",.02,[.05,1.2,-.055]).ball(Dn,.02,[-.02,1.2,-.055]);for(let c=0;c<3;c++)o.cyl("#fafafa",.045,.035,.08,[.3,.83+c*.05,-.2])}));break;case"plant":n(Wt("plant",o=>{o.cyl("#c7683c",.2,.15,.3,[0,.15,0],void 0,16).cyl("#d9794a",.22,.22,.06,[0,.3,0],void 0,16);for(let c=0;c<11;c++){let l=c*2.4,h=.35+c%3*.28;o.ball(c%2?"#3f9c4b":"#57b85a",.2,[Math.sin(l)*h*.5,.5+c%4*.13,Math.cos(l)*h*.5],[.42,1.35,.16],[Math.cos(l)*h,-l,-Math.sin(l)*h],8)}}));break;case"pole":{n(Wt("pole",c=>{c.cyl(nn,.2,.26,.1,[0,.05,0]).cyl(Xn,.17,.17,.08,[0,.14,0]).cyl(Xn,.17,.17,.08,[0,1.22,0]).ball("#fff6df",.17,[0,1.38,0]).cyl(nn,.08,.16,.08,[0,1.28,0])}),Cl);let o=new Oe(new xi(.14,.14,1.02,18,1,!0),new Lt({map:Il()}));o.position.y=.69,o.castShadow=!0,t.add(o);break}case"lamp":n(Wt("lamp",o=>{o.cyl(nn,.16,.2,.05,[0,.025,0]).cyl(Dn,.02,.02,1.4,[0,.72,0]).cyl("#ffe2a0",.14,.26,.28,[0,1.5,0],void 0,18)}));break;case"tv":{n(Wt("tv",d=>{d.box(ms,.9,.5,.4,[0,.25,-.24],void 0,.03).box(nn,.96,.62,.07,[0,.92,-.28],void 0,.03).box(nn,.3,.08,.2,[0,.54,-.26],void 0,.02)}));let o=document.createElement("canvas");o.width=128,o.height=72;let c=o.getContext("2d"),l=new ws(o);l.colorSpace=Pt;let h=new Oe(new ln(.88,.5),new Yt({map:l}));h.position.set(0,.93,-.238),t.add(h);let u=-1;s.anim=d=>{let f=Math.floor(d*8);if(f!==u){u=f;for(let y=0;y<8;y++)c.fillStyle=y%2?"#2f9e4a":"#37ad55",c.fillRect(y*16,0,16,72);c.strokeStyle="#fff",c.lineWidth=1.5,c.strokeRect(5,5,118,62),c.beginPath(),c.moveTo(64,5),c.lineTo(64,67),c.arc(64,36,12,0,7),c.stroke();for(let y=0;y<12;y++)c.fillStyle=y%2?"#d8232f":"#fff",c.fillRect(18+y*37%92+Math.sin(d*1.3+y)*8,12+y*23%46+Math.cos(d+y*2)*5,4,6);c.fillStyle="#ffe34d",c.beginPath(),c.arc(64+Math.sin(d*.9)*48,36+Math.sin(d*2.1)*22,2.4,0,7),c.fill(),l.needsUpdate=!0}};break}case"arcade":{n(Wt("arcade",c=>{c.box("#2a2350",.72,1.5,.55,[0,.75,-.18],void 0,.05).box("#d8232f",.74,.24,.3,[0,1.5,-.06],void 0,.04).box(nn,.6,.44,.04,[0,1.12,.09],[-.2,0,0],.02).box("#403575",.7,.1,.3,[0,.8,.16],[.15,0,0],.03).cyl(Xn,.012,.012,.1,[-.18,.89,.17]).ball("#d8232f",.035,[-.18,.95,.17]).ball("#f1b43a",.03,[.1,.87,.18]).ball("#57b85a",.03,[.2,.87,.18])}));let o=new Oe(new ln(.52,.36),new Yt({color:3793096}));o.position.set(0,1.12,.118),o.rotation.x=-.2,t.add(o),s.anim=c=>{o.material.color.setHSL(c*.15%1,.75,.6)};break}case"aquarium":{n(Wt("aquarium",l=>{l.box(ms,1.8,.6,.5,[.5,.3,-.1],void 0,.04).box(nn,1.8,.05,.5,[.5,1.26,-.1],void 0,.02).box("#e9c46a",1.7,.07,.42,[.5,.65,-.1],void 0,.02);for(let h=0;h<6;h++)l.ball(h%2?"#3f9c4b":"#d8566f",.1,[-.25+h*.3,.75+h%3*.05,-.2],[.4,1.4,.4])}));let o=new Oe(new Tn(1.74,.62,.44),new rs({color:5227496,transparent:!0,opacity:.42,shininess:100,depthWrite:!1}));o.position.set(.5,.94,-.1),t.add(o);let c=["#ff8a2b","#f1b43a","#d8232f","#fafafa"].map((l,h)=>{let u=jt(new dt().ball(l,.06,[0,0,0],[1.4,.9,.5]).ball(l,.035,[-.09,0,0],[.6,1.2,.4]).geo(),tn,!1);return t.add(u),u});s.anim=l=>c.forEach((h,u)=>{let d=l*(.5+u*.13)+u*2;h.position.set(.5+Math.sin(d)*.7,.86+u*.09,-.1+Math.cos(d*1.7)*.12),h.rotation.y=Math.cos(d)>0?0:Math.PI});break}case"trophy":n(Wt("trophy",o=>{o.box("#3a2414",.9,1.5,.42,[0,.75,-.24],void 0,.03);for(let c of[.35,.8,1.22]){o.box("#f7e3b5",.78,.36,.03,[0,c,-.03],void 0,.01);for(let l=0;l<3;l++)o.cyl(l===1?Dn:Xn,.06,.03,.11,[-.24+l*.24,c+.02,.03]).cyl(nn,.045,.05,.05,[-.24+l*.24,c-.13,.03]).cyl(Dn,.012,.012,.07,[-.24+l*.24,c-.07,.03])}}),Cl);break;case"statue":{n(Wt("statue0",c=>{c.box("#e9e3da",.7,.3,.7,[0,.15,0],void 0,.04).box("#cfc7ba",.56,.2,.56,[0,.38,0],void 0,.03)}));let o=n(Wt("statue1",c=>{c.box(Dn,.1,.8,.05,[.09,.5,0],[0,0,-.24],.02).box(Dn,.1,.8,.05,[-.09,.5,.03],[0,0,.24],.02).tor(Dn,.13,.04,[-.2,0,0]).tor(Dn,.13,.04,[.2,0,0]).ball("#fff2c4",.045,[0,.32,.05])}),Cl);o.position.y=.68,s.anim=c=>{o.rotation.y=c*.7};break}}return s}var ob=()=>$i(256,256,i=>{i.fillStyle="#8f5a45",i.fillRect(0,0,256,256);for(let e=0;e<8;e++)for(let t=-1;t<4;t++){let n=(e*7+t*13)%5/5;i.fillStyle=`hsl(${14+n*6},${38+n*8}%,${44+n*9}%)`;let s=t*64+e%2*32;i.beginPath(),i.roundRect(s+3,e*32+3,58,26,5),i.fill(),i.fillStyle="rgba(255,230,200,.13)",i.fillRect(s+7,e*32+5,48,5)}}),Ad=(i,e,t)=>$i(i,e,n=>{n.fillStyle="#1d1c20",n.fillRect(0,0,i,e),n.strokeStyle="#c98d55",n.lineWidth=14,n.strokeRect(7,7,i-14,e-14),n.strokeStyle="rgba(255,255,255,.35)",n.lineWidth=2,n.strokeRect(24,24,i-48,e-48),n.textAlign="center";for(let[s,r,a,o]of t)n.fillStyle=o,n.font=`${a}px "Lilita One", Impact, sans-serif`,n.fillText(s,i/2,r,i-70)}),Ll=class{o=new xt;pieces=[];w=10;h=8;furn=new xt;door=new xt;doorOpen=0;shop=0;own=[];hot=new xt;constructor(){this.o.add(this.furn)}tex(e){return this.own.push(e),e}shell(e){if(e===this.shop)return;this.shop=e;let t=Dt[e-1];this.w=t.w,this.h=t.h,this.own.forEach(x=>x.dispose()),this.own=[],[...this.o.children].forEach(x=>{x!==this.furn&&this.o.remove(x)}),this.door=new xt;let n=(x,_=0,w=0,A=0)=>(x.position.set(_,w,A),this.o.add(x),x),s=32,r=this.tex($i(t.w*s,t.h*s,x=>{for(let w=0;w<t.w;w++)for(let A=0;A<t.h;A++){let I=[...t.zones].reverse().find(b=>w>=b.x)||Dt[0].zones[0],M=Dt.slice(0,e).flatMap(b=>b.zones).filter(b=>w>=b.x).sort((b,P)=>P.x-b.x)[0]||I;x.fillStyle=M.floor[(w+A)%2],x.fillRect(w*s,A*s,s,s),x.fillStyle="rgba(255,255,255,.1)",x.fillRect(w*s+1,A*s+1,s-2,3),x.fillStyle="rgba(0,0,0,.13)",x.fillRect(w*s,A*s+s-1.5,s,1.5),x.fillRect(w*s+s-1.5,A*s,1.5,s)}let _=x.createLinearGradient(0,0,0,s*1.6);_.addColorStop(0,"rgba(20,10,20,.35)"),_.addColorStop(1,"rgba(20,10,20,0)"),x.fillStyle=_,x.fillRect(0,0,t.w*s,s*1.6)})),a=new Oe(this.tex(new ln(t.w,t.h)),this.tex(new Lt({map:r})));a.rotation.x=-Math.PI/2,a.receiveShadow=!0,n(a,t.w/2,0,t.h/2);let o=jt(this.tex(new dt().box("#5a3a26",t.w+.5,.4,t.h+.4,[t.w/2,-.21,t.h/2+.02],void 0,.05).box("#77707f",t.w+60,.1,60,[t.w/2,-.46,t.h/2],void 0,.02).geo()),tn);o.castShadow=!1,n(o);let c=2.6,l=this.tex(ob());l.wrapS=l.wrapT=ss;let h=(x,_,w,A,I,M=0)=>{let b=this.tex(new Tn(x,_,.2)),P=b.attributes.uv,k=b.attributes.position;for(let H=0;H<P.count;H++)P.setXY(H,(k.getX(H)+x/2)/2,(k.getY(H)+_/2+A)/2);let O=new Oe(b,u);O.rotation.y=M,O.receiveShadow=O.castShadow=!0,n(O,w,A,I)},u=this.tex(new Lt({map:l})),d=mn.x,f=mn.x+1;h(d+.2,c,(d-.2)/2,c/2,-.1),h(t.w-f+.2,c,(t.w+f+.2)/2,c/2,-.1),h(1,c-2,d+.5,2+(c-2)/2,-.1),h(t.h+.2,c,-.1,c/2,t.h/2-.1,Math.PI/2),h(t.h+.2,c,t.w+.1,c/2,t.h/2-.1,Math.PI/2);let y=new dt,g=(x,_)=>y.box("#6b4226",_,.8,.06,[x+_/2,.4,.02],void 0,.015).box("#c98d55",_,.07,.09,[x+_/2,.82,.03],void 0,.02).box("#3f2716",_,.1,.08,[x+_/2,.05,.03],void 0,.02).box("#c98d55",_,.1,.28,[x+_/2,c+.03,-.1],void 0,.03);g(0,d),g(f,t.w-f),y.box("#c98d55",1.2,.1,.28,[d+.5,c+.03,-.1],void 0,.03);for(let x of[0,1]){let _=x?t.w-.02:.02;y.box("#6b4226",.06,.8,t.h,[_,.4,t.h/2],void 0,.015).box("#c98d55",.09,.07,t.h,[_,.82,t.h/2],void 0,.02).box("#c98d55",.28,.1,t.h+.2,[x?t.w+.1:-.1,c+.03,t.h/2-.1],void 0,.03)}for(let[x,_]of t.walls)y.box("#a5654b",1,.95,1.01,[x+.5,.47,_+.5],void 0,.02).box("#c98d55",1.08,.09,1.06,[x+.5,.98,_+.5],void 0,.03);for(let x of new Set(t.walls.map(_=>_[0]))){let _=t.walls.filter(w=>w[0]===x).length;y.cyl("#c7683c",.16,.12,.2,[x+.5,1.12,_-.5]);for(let w=0;w<6;w++)y.ball("#57b85a",.14,[x+.5+Math.sin(w)*.12,1.36,_-.5+Math.cos(w*1.7)*.12],[.6,1.2,.5])}y.box("#f3ead9",.1,2.05,.3,[d-.02,1.02,-.1],void 0,.02).box("#f3ead9",.1,2.05,.3,[f+.02,1.02,-.1],void 0,.02).box("#f3ead9",1.14,.1,.3,[d+.5,2.03,-.1],void 0,.02).box("#a8232c",.84,.025,.55,[d+.5,.012,.42],void 0,.01).box("#b9b6bd",4,.3,3,[d+.5,-.16,-1.7],void 0,.02),y.box("#c98d55",t.w+.5,.16,.12,[t.w/2,.02,t.h+.08],void 0,.03),n(jt(this.tex(y.geo()),tn));let m=this.tex(new dt().box("#2563d4",.92,1.94,.07,[.46,.97,0],void 0,.03).box("#cfeaf5",.62,1,.08,[.46,1.28,0],void 0,.03).ball("#dda83a",.045,[.82,.9,.06]).box("#f6f0e2",.4,.14,.02,[.46,.55,.045],void 0,.01).geo());this.door.add(jt(m,tn)),n(this.door,d+.04,0,-.05);let p=(x,_,w,A,I,M,b=0)=>{let P=new Oe(this.tex(new ln(_,w)),this.tex(new Lt({map:this.tex(x),emissive:3353120})));P.rotation.y=b,n(P,A,I,M)};p(Ad(512,256,[["NATHANAEL BRAZ",128,62,"#fff"],["BARBEARIA",200,46,"#e8b04a"]]),1.7,.85,5.55,1.95,.015),p(Ad(384,384,[["CORTE",120,68,"#e8b04a"],["ESTILO",210,68,"#fff"],["QUALIDADE",300,60,"#fff"]]),1.1,1.1,.015,1.72,3,Math.PI/2),t.w>10&&p(Ad(512,256,[["CAF\xC9, CORTE",118,60,"#fff"],["E RESENHA",194,60,"#e8b04a"]]),1.7,.85,t.w-1.6,2,.015);let E=jt(this.tex(new dt().cyl("#1f1f25",.11,.13,.08,[0,.52,0]).cyl("#c3c9d2",.1,.1,.06,[0,.46,0]).cyl("#c3c9d2",.1,.1,.06,[0,-.02,0]).cyl("#1f1f25",.11,.09,.08,[0,-.08,0]).box("#1f1f25",.05,.05,.16,[0,.22,-.12],void 0,.01).geo()),tn);n(E,2.35,1.5,.2);let S=new Oe(this.tex(new xi(.085,.085,.46,16,1,!0)),this.tex(new Lt({map:Il()})));n(S,2.35,1.72,.2),this.o.add(this.furn)}layout(e,t){[...this.furn.children].forEach(n=>this.furn.remove(n)),this.pieces=e.map(([n,s,r,a])=>this.piece(mt[n].id,s,r,a,t)),this.pieces.forEach(n=>this.furn.add(n.o))}piece(e,t,n,s,r){let a=Nr(e,r),o=mt.find(c=>c.id===e).w===2;return a.o.rotation.y=s*Math.PI/2,Rd(a.o,t,n,s,o),a}tick(e,t){Il().offset.y=-e*.35;for(let s of this.pieces)s.anim?.(e);let n=this.doorOpen>0?1.75:0;this.doorOpen-=t,this.door.rotation.y+=(n-this.door.rotation.y)*Math.min(1,t*7)}};function Rd(i,e,t,n,s){let r=e+.5,a=t+.5;s&&n===2&&r++,s&&n===1&&a++,i.position.set(r,0,a)}var Dl=(i,e,t)=>i+Math.atan2(Math.sin(e-i),Math.cos(e-i))*t,Ul=class{scene=new ri;cam=new Ct(28,1,.5,120);room=new Ll;players=new Map;clients=new Map;items=new Map;stuff=new Map;grid=new Wi(1,Dt[0].adds);rows=[];shop=0;ring;me=null;input={dx:0,dz:0,run:!1};sun;look=new D(5,0,4);pos=new D(5,10,14);pops=[];ghost=null;ghostKey="";gmark;camMode="auto";heroes=[];stepT=0;onStep=()=>{};snapCam=!0;upShoes=0;coin=new dt().cyl("#ffd447",.1,.1,.03,[0,0,0],[Math.PI/2,0,0]).geo();constructor(){this.scene.background=new ve("#8a8791"),this.scene.fog=new ta("#8a8791",40,80),this.scene.add(new ai(16774114,9071202,1.95),this.room.o);let e=this.sun=new zn(16770242,2.1);e.castShadow=!0,e.shadow.mapSize.set(1536,1536),e.shadow.normalBias=.035,e.shadow.bias=-4e-4,this.scene.add(e,e.target),this.ring=new Oe(new oa(.44,.56,28),new Yt({color:16769357,transparent:!0,opacity:.9,depthTest:!1})),this.ring.rotation.x=-Math.PI/2,this.ring.renderOrder=5,this.scene.add(this.ring),this.gmark=new Oe(new ln(1,1),new Yt({color:2478186,transparent:!0,opacity:.55,depthWrite:!1})),this.gmark.rotation.x=-Math.PI/2,this.gmark.visible=!1,this.scene.add(this.gmark)}setLayout(e,t){if(this.rows=e,t!==this.shop){this.shop=t,this.room.shell(t);let{w:n,h:s}=this.room,r=Math.max(n,s)*.62+2,a=this.sun.shadow.camera;this.sun.position.set(n/2-n*.15,14,s/2+7),this.sun.target.position.set(n/2,0,s/2),Object.assign(a,{left:-n*.62-1,right:n*.62+1,top:r,bottom:-r,near:1,far:40}),a.updateProjectionMatrix()}this.room.layout(e,t),this.grid=new Wi(t,e.map(n=>[mt[n[0]].id,n[1],n[2],n[3]])),this.stuff.forEach(n=>{n.cape.removeFromParent(),n.dirt.removeFromParent(),n.tools.forEach(s=>s.removeFromParent())}),this.stuff.clear()}refresh(){let e=this.shop;this.shop=0,this.room.shop=0,e&&this.setLayout(this.rows,e)}clear(){for(let e of[...this.players.values(),...this.clients.values()])ps(e.rig);this.players.clear(),this.clients.clear(),this.items.forEach(e=>e.removeFromParent()),this.items.clear(),this.me=null,this.ring.visible=!1}actor(e,t,n,s,r){return e.root.position.set(n,0,s),this.scene.add(e.root),{rig:e,key:t,carry:0,x:n,z:s,ang:r,hv:null,px:n,pz:s}}pop(e,t,n){for(let s=0;s<n;s++){let r=new Oe(this.coin,tn);r.position.set(e,1.4,t),this.scene.add(r),this.pops.push({m:r,v:new D((Math.random()-.5)*3,3+Math.random()*2,(Math.random()-.5)*3),t:1})}}lineup(e,t,n,s,r){let a=e.map(f=>f.char).join();this.lk!==a&&(this.lk=a,this.heroes.forEach(ps),this.heroes=e.map(f=>{let y=Ga(f.char);return this.scene.add(y.root),y})),this.room.pieces.forEach((f,y)=>{f.o.visible=this.rows[y][2]<2}),this.scene.background.set("#2a1f2b");let o=e.length,c=this.room.w>10?6.2:5.4,l=3.4;this.heroes.forEach((f,y)=>{Pl(f,n,0,!1,!1),Lm(f,e[y].char,t),wd(f,e[y].acc),f.root.position.set(c+(y-(o-1)/2)*1.06,0,l),f.root.rotation.y=-(y-(o-1)/2)*.07});let h=Math.max(o*.56+.1,1.35),u=Math.tan(14*Math.PI/180),d=Math.max(h/(u*s),1.15/u/Math.max(.3,r));this.cam.fov=28,this.pos.set(c,1.5+d*.05,l+d),this.look.set(c,.82,l),this.cam.position.copy(this.pos),this.cam.lookAt(this.look),this.ring.visible=!1}endLineup(){this.room.pieces.forEach(e=>{e.o.visible=!0}),this.scene.background.set("#5b5364"),this.scene.fog.color.set("#5b5364"),this.heroes.forEach(ps),this.heroes=[],this.lk="",this.snapCam=!0}sync(e,t,n,s){let r=e.dyn;if(!r)return;let a=new Set,o=1-Math.pow(2e-5,n),c=r.p.map(g=>({x:g[1]/100,z:g[2]/100,id:g[16]}));for(let g of r.p){let m=g[16],p="h"+g[0];a.add(m);let E=g[1]/100,S=g[2]/100,x=g[3]/50,_=this.players.get(m);(!_||_.key!==p)&&(_&&ps(_.rig),_=this.actor(Ga(g[0]),p,E,S,x),this.players.set(m,_)),wd(_.rig,g[14]);let w=m===t,A=g[5];if(_.rig.root.visible=!!g[9]||Math.sin(s*8)>0,w){this.me=_;let I=Math.hypot(E-_.x,S-_.z),M=Math.hypot(this.input.dx,this.input.dz);if(I>1.6||g[6]>=0)_.x+=(E-_.x)*(I>1.6?1:o),_.z+=(S-_.z)*(I>1.6?1:o),_.ang=Dl(_.ang,x,o);else{if(M>.05&&r.pz===0){let P=Rr.speed({char:g[0],run:this.input.run,ab:g[8]},this.upShoes);nl(this.grid,_,this.input.dx*P*n,this.input.dz*P*n,c.filter(k=>k.id!==m)),_.ang=Dl(_.ang,Math.atan2(this.input.dx,this.input.dz),Math.min(1,n*16)),A=this.input.run?2:1}else A!==3&&(A=0);let b=Math.min(1,n*(M>.05?1.6:7));_.x+=(E-_.x)*b,_.z+=(S-_.z)*b}(A===1||A===2)&&(this.stepT-=n*(A===2?1.5:1),this.stepT<0&&(this.stepT=.3,this.onStep()))}else _.x+=(E-_.x)*o,_.z+=(S-_.z)*o,_.ang=Dl(_.ang,x,o);_.carry!==g[4]&&(_.carry=g[4],_.item&&(_.item.removeFromParent(),_.item.geometry.dispose(),_.item=void 0),g[4]&&(_.item=Dr(g[4]),_.item.rotation.x=1.25,_.rig.hand.add(_.item))),_.rig.root.position.set(_.x,0,_.z),_.rig.root.rotation.y=_.ang,Pl(_.rig,n,g[6]>=0?3:A,g[4]>0,!1)}for(let[g,m]of this.players)a.has(g)||(ps(m.rig),this.players.delete(g));let l=new Set;for(let g of r.c){let m=g[0],p=g[1]+"."+g[3];l.add(m);let E=g[4]/100,S=g[5]/100,x=g[7],_=g[9],w=this.clients.get(m);if(!w||w.key!==p){w&&ps(w.rig);let H=qi(g[1],!!g[2]);w=this.actor(Im(H,g[1]),p,E,S,g[6]/50),this.clients.set(m,w),Cd(w.rig,Fs(g[3],g[1]))}let A=e.get("h"+m);A&&A!==w.hv&&(w.hv=A,Cd(w.rig,el(A)));let I=x===7||x===4||x===5,M=I||x===1&&!!(_&8),b=Math.min(1,n*9);w.x+=(E-w.x)*b,w.z+=(S-w.z)*b,w.ang=Dl(w.ang,g[6]/50,b);let P=Math.hypot(E-w.x,S-w.z)>.04,k=x===7?.14:x===4||x===5?.08:M?.16:0,O=x===4||x===5?.22:.02;w.rig.root.position.set(w.x+(M?Math.sin(w.ang)*O:0),w.rig.root.position.y+(k-w.rig.root.position.y)*b,w.z+(M?Math.cos(w.ang)*O:0)),w.rig.root.rotation.y=w.ang,Pl(w.rig,n,M?0:P?x===11?2:1:0,!1,M),x===4?w.rig.head.rotation.x=-.5:w.rig.head.rotation.x=0,(x===0||x>=10)&&S<1&&(this.room.doorOpen=.5)}for(let[g,m]of this.clients)l.has(g)||(ps(m.rig),this.clients.delete(g));for(let g of r.s){if(!this.rows[g[0]])continue;let p=this.stuff.get(g[0]);if(!p){let E=new dt;E.cyl("#f3f3f5",.2,.37,.5,[0,.74,.06],void 0,18).cyl("#2563d4",.205,.215,.05,[0,.98,.06],void 0,18);let S=jt(E.geo(),tn),x=new dt;for(let I=0;I<16;I++)x.ball(I%2?"#2a1a12":"#4a2f1f",.06+I%3*.02,[Math.sin(I*2.4)*(.3+I%4*.08),.03,Math.cos(I*2.4)*(.3+I%4*.08)+.1],[1.3,.35,1],void 0,6);let _=jt(x.geo(),tn,!1),w=[1,2,3,4,5].map((I,M)=>{let b=Dr(I);return b.scale.setScalar(.72),b.position.set(M<3?-.42:.42,.62,.16-M%3*.17),b.rotation.x=Math.PI/2,b.rotation.z=.3,b});p={cape:S,dirt:_,tools:w};let A=this.room.pieces[g[0]]?.o;if(!A)continue;A.add(S,_,...w),this.stuff.set(g[0],p)}p.cape.visible=!!g[3]&&g[1]>0,p.dirt.visible=g[4]>0,p.dirt.scale.setScalar(.35+g[4]/100*.65),p.tools.forEach((E,S)=>{E.visible=!!(g[2]&1<<S)})}let h=new Set;for(let g of r.f)if(h.add(g[0]),!this.items.has(g[0])){let m=Dr(g[1]);m.position.set(g[2]/100,.1,g[3]/100),m.rotation.z=1.2,this.scene.add(m),this.items.set(g[0],m)}for(let[g,m]of this.items)h.has(g)||(m.removeFromParent(),m.geometry.dispose(),this.items.delete(g));let u=r.p.find(g=>g[16]===t),d=0,f=0,y=!1;if(u&&u[6]<0){let[g,m]=[u[11],u[12]];if(g===1||g===17){let p=this.clients.get(m);p&&(d=p.x,f=p.z,y=!0)}else if(g===18){let p=this.items.get(m);p&&(d=p.position.x,f=p.position.z,y=!0)}else if(g&&g!==19&&this.rows[m]){let p=this.rows[m],E=ui([mt[p[0]].id,p[1],p[2],p[3]]);d=E.reduce((S,x)=>S+x[0]+.5,0)/E.length,f=E.reduce((S,x)=>S+x[1]+.5,0)/E.length,y=!0}}this.ring.visible=y,y&&(this.ring.position.set(d,.04,f),this.ring.scale.setScalar(1.05+Math.sin(s*6)*.07))}tick(e,t){this.room.tick(e,t);for(let n of[...this.pops])n.t-=t,n.v.y-=11*t,n.m.position.addScaledVector(n.v,t),n.m.rotation.y+=t*9,n.t<=0&&(n.m.removeFromParent(),this.pops.splice(this.pops.indexOf(n),1))}camera(e,t,n,s=!1){let r=this.room,a=Math.tan(14*Math.PI/180),o=e/t,c=.95,l=o>1.1,h=s?.34:l?.02:.2,u=r.w+1.2,d=(r.h+2.6)*Math.sin(c)+.6,f=Math.max(u/2/(a*o),d/2/(a*(1-h)))*1.07,y=e/(2*f*a*o),g=l?36:39,m=this.camMode==="seguir"||this.camMode==="auto"&&y<g;s&&(m=!1);let p=r.w/2,E=r.h/2-.55;if(m){let w=e/((l?Math.max(38,Math.min(60,t/8.6)):46)*2*a*o);f=Math.min(f,w);let A=2*f*a*o,I=2*f*a*(1-h)/Math.sin(c),M=this.me;M&&(p=M.x,E=M.z-.4),p=A>=u?r.w/2:Math.max(A/2-.7,Math.min(r.w-A/2+.7,p));let b=I/2-2.3,P=r.h-I/2+.5;E=b>P?r.h/2-.55:Math.max(b,Math.min(P,E))}E+=h*f*a/Math.sin(c);let S=new D(p,.3,E),x=new D(p,.3+Math.sin(c)*f,E+Math.cos(c)*f),_=this.snapCam?1:Math.min(1,n*5);this.snapCam=!1,this.look.lerp(S,_),this.pos.lerp(x,_),this.cam.fov=28,this.cam.aspect=o,this.cam.position.copy(this.pos),this.cam.lookAt(this.look),this.cam.updateProjectionMatrix()}project(e,t,n,s,r){let a=new D(e,t,n).project(this.cam);return[(a.x*.5+.5)*s,(-a.y*.5+.5)*r]}tileAt(e,t){let n=new Rs;n.setFromCamera(new qe(e,t),this.cam);let s=n.ray.intersectPlane(new On(new D(0,1,0),-.25),new D);return s?[Math.floor(s.x),Math.floor(s.z)]:null}setGhost(e){(e||this.ghostKey)&&this.room.pieces.forEach((r,a)=>{r.o.visible=!e||a!==e.hide});let t=e?e.id:"";if(t!==this.ghostKey&&(this.ghostKey=t,this.ghost?.o.removeFromParent(),this.ghost=e?Nr(e.id,this.shop):null,this.ghost&&this.scene.add(this.ghost.o)),this.gmark.visible=!!e,!e||!this.ghost)return;let n=mt[bi(e.id)].w===2;this.ghost.o.rotation.y=e.r*Math.PI/2,Rd(this.ghost.o,e.x,e.z,e.r,n),this.ghost.o.position.y=.1;let s=e.r%2;this.gmark.scale.set(n&&!s?2:1,n&&s?2:1,1),this.gmark.position.set(e.x+(n&&!s?1:.5),.03,e.z+(n&&s?1:.5)),this.gmark.material.color.set(e.ok?2478186:16722509)}};var Nl=class{scene=new ri;cam=new Ct(26,1,.1,50);head=new xt;shell;skin=null;face;faces=[];ring;tools;bits;bit=[];marks=[];yaw=0;pitch=.1;tYaw=0;tPitch=.1;h={len:[],fin:0,prep:0,wet:0};target=[];guide=!0;dirty=!0;tool=0;hair="#222";at=null;atT=0;blink=2;shift=0;constructor(){let e=this.scene;e.background=new ve("#2b3a63");let t=new zn(16773338,2.4);t.position.set(2.5,4,5);let n=new zn(8366079,.9);n.position.set(-4,1,-2),e.add(new ai(16777215,9071194,1.7),t,n,this.head);let s=new dt;s.box("#35477a",16,12,.2,[0,0,-4.2]).box("#1f1f25",6.4,7.2,.2,[0,.6,-3.95],void 0,.1).box("#46608f",5.7,6.5,.1,[0,.6,-3.85],void 0,.08).box("#5b78ab",.5,7.6,.02,[-1.2,.6,-3.79],[0,0,-.5],.01).box("#5b78ab",.2,7.6,.02,[-.5,.6,-3.79],[0,0,-.5],.01);for(let a of[-3,3])for(let o=0;o<6;o++)s.ball("#fff0c2",.14,[a,-2+o*1.05,-3.8]);e.add(jt(s.geo(),tn,!1)),this.shell=new fs(1,"#221814","#d9a077",0,96,38),this.head.add(this.shell.mesh),this.face=new Lt({transparent:!0,polygonOffset:!0,polygonOffsetFactor:-2}),this.head.add(new Oe(new Bn(1.012,28,22,Math.PI/2-.98,1.96,.92,1.5),this.face)),this.ring=new Oe(new Cs(1,.035,6,32),new Yt({color:16777215,transparent:!0,opacity:.8,depthTest:!1})),this.ring.visible=!1,this.head.add(this.ring),this.tools=[1,2,3,4,5].map(a=>{let o=Dr(a);return o.scale.setScalar(2.3),o.visible=!1,this.head.add(o),o}),this.bits=new na(new Tn(.05,.012,.012),new Lt({color:16777215}),90),this.bits.frustumCulled=!1,e.add(this.bits);for(let a=0;a<90;a++)this.bit.push({p:new D(0,-99,0),v:new D,r:0,t:0});let r=new Yt({color:3716863});for(let a=0;a<it;a++){let o=new Oe(new Bn(.035,8,6),r),c=a*22.5*Math.PI/180,l=(Ti[Si(a)]-9)*Math.PI/180;o.position.set(Math.sin(c)*Math.cos(l),Math.sin(l),Math.cos(c)*Math.cos(l)).multiplyScalar(1.03),this.head.add(o),this.marks.push(o)}}load(e,t,n){this.h=t,this.target=n,this.hair=e.hair,this.shell.paint(e.hair,e.skin,e.curly),this.dirty=!0,this.skin&&(this.head.remove(this.skin),this.skin.geometry.dispose());let s=new dt().ball(e.skin,1,[0,0,0],void 0,void 0,40).ball(e.skin,.24,[-.98,-.14,0],[.55,1,.8]).ball(e.skin,.24,[.98,-.14,0],[.55,1,.8]).cyl(Ut(e.skin,.85),.42,.5,.9,[0,-1.15,-.08]).cyl("#f5f5f7",.5,.56,.16,[0,-1.35,-.06],void 0,24).cyl("#2563d4",.62,1.9,1.1,[0,-1.95,-.08],void 0,28).ball("#2563d4",1.15,[0,-2.2,-.08],[1.75,.75,1.05],void 0,24);if(e.glasses)for(let a of[-1,1])s.tor("#2b2d33",.22,.025,[a*.33,.1,.98],[0,a*.32,0]);this.skin=jt(s.geo(),tn,!1),this.head.add(this.skin),this.faces.forEach(a=>a.dispose());let r={skin:e.skin,brow:Ut(e.hair,.8),eyes:e.brow>.5?"open":"half",mouth:"smile",beard:["none","stubble","full"][e.beard],browTilt:-.1};this.faces=[Vs(r,!1,512),Vs(r,!0,512)],this.face.map=this.faces[0],this.face.needsUpdate=!0,this.bits.material.color.set(e.hair)}hit(e,t){let n=new Rs;n.setFromCamera(new qe(e,t),this.cam),this.head.updateMatrixWorld();for(let s of[1.2,1.06]){let r=n.ray.intersectSphere(new gi(this.head.position.clone(),s),new D);if(!r||s>1.1&&n.ray.distanceToPoint(this.head.position)<1.03)continue;this.head.worldToLocal(r).normalize();let a=Math.asin(r.y)*180/Math.PI;return a<-45?null:[(Math.atan2(r.x,r.z)*180/Math.PI+360)%360,a]}return null}stroke(e,t,n,s,r,a,o){let c=this.h.len.reduce((u,d)=>u+d,0),l=Kc(this.h,e,t,n,s,r,a,o),h=c-this.h.len.reduce((u,d)=>u+d,0);if(l&&(this.dirty=!0),this.point(e,n,s,r),h>0){let u=this.head.localToWorld(this.at.clone()),d=Math.min(8,2+h);for(let f of this.bit)f.t<=0&&d-- >0&&(f.p.copy(u).add(new D((Math.random()-.5)*.3,(Math.random()-.5)*.3,.1)),f.v.set((Math.random()-.5)*1.6,1+Math.random(),.5+Math.random()),f.r=Math.random()*6,f.t=1.2)}return{n:l,cut:h}}point(e,t,n,s){let r=t*Math.PI/180,a=n*Math.PI/180;this.at=new D(Math.sin(r)*Math.cos(a),Math.sin(a),Math.cos(r)*Math.cos(a)),this.atT=.5,this.tool=e;let o=this.at.clone();this.at.multiplyScalar(1.12),this.ring.position.copy(this.at),this.ring.quaternion.setFromUnitVectors(new D(0,0,1),o),this.ring.scale.setScalar(Math.sin(s*Math.PI/180)*1.1),this.tools.forEach((c,l)=>{c.position.copy(o).multiplyScalar(1.28),c.quaternion.setFromUnitVectors(new D(0,1,0),o.clone().negate().add(new D(0,.9,0)).normalize())})}rot(e,t){this.tYaw+=e,this.tPitch=Math.max(-.35,Math.min(1.15,this.tPitch+t))}tick(e,t,n,s){let r=n>t;this.cam.aspect=t/n;let a=r?1.62/(t/n):2.05;this.cam.position.set(0,.1,Math.max(a,1.95)/Math.tan(13*Math.PI/180)),this.cam.setViewOffset(t,n,0,this.shift*n,t,n),this.cam.updateProjectionMatrix();let o=Math.min(1,e*11);this.yaw+=(this.tYaw-this.yaw)*o,this.pitch+=(this.tPitch-this.pitch)*o,this.head.rotation.set(this.pitch,this.yaw,0,"XYZ"),this.dirty&&(this.dirty=!1,this.shell.update(this.h,this.guide?this.target:void 0)),this.atT-=e,this.ring.visible=this.atT>0,this.tools.forEach((d,f)=>{d.visible=this.atT>0&&f===this.tool,d.visible&&f!==3&&(d.position.y+=Math.sin(performance.now()*.05)*.004)}),this.marks.forEach((d,f)=>{d.visible=s&&!(this.h.fin&1<<f)}),this.blink-=e,this.blink<0?(this.blink=3,this.face.map=this.faces[1]):this.blink<2.88&&this.face.map!==this.faces[0]&&(this.face.map=this.faces[0]);let c=new at,l=new In,h=new D(1,1,1),u=new on;this.bit.forEach((d,f)=>{d.t>0&&(d.t-=e,d.v.y-=9*e,d.p.addScaledVector(d.v,e),d.r+=e*6,d.t<=0&&(d.p.y=-99)),this.bits.setMatrixAt(f,c.compose(d.p,l.setFromEuler(u.set(d.r,d.r*.7,d.r*.3)),h))}),this.bits.instanceMatrix.needsUpdate=!0}};var kl=class{constructor(e){this.r=e;this.scene.background=new ve("#f0e4cf");let t=new zn(16777215,2.2);t.position.set(2,3,4),this.scene.add(new ai(16777215,10057574,1.8),t,this.g),this.shell=new fs(1,"#221814","#d9a077",0,64,26),this.g.add(this.shell.mesh),this.face=new Lt({transparent:!0,polygonOffset:!0,polygonOffsetFactor:-2}),this.g.add(new Oe(new Bn(1.012,20,16,Math.PI/2-.98,1.96,.92,1.5),this.face)),this.cam.position.set(0,.35,6.1),this.cam.lookAt(0,-.02,0)}r;scene=new ri;cam=new Ct(24,1,.1,20);rt=new Sn(168,168,{samples:4,colorSpace:Pt});g=new xt;shell;cache=new Map;skin=null;face;get(e,t,n="#221814",s="#d9a077",r=0){let a=[e,Zt[e].id==="custom"?t:0,n,s,r].join(),o=this.cache.get(a);if(o)return o;this.skin&&(this.g.remove(this.skin),this.skin.geometry.dispose()),this.skin=new Oe(new dt().ball(s,1,[0,0,0],void 0,void 0,28).ball(s,.23,[-.98,-.14,0],[.6,1,.8]).ball(s,.23,[.98,-.14,0],[.6,1,.8]).cyl(Ut(s,.85),.42,.5,.8,[0,-1.15,-.05]).cyl("#2563d4",.75,1.5,.7,[0,-1.75,-.05]).geo(),tn),this.g.add(this.skin),this.face.map?.dispose(),this.face.map=Vs({skin:s,brow:Ut(n,.8),eyes:"open",mouth:"smile",beard:"none",browTilt:-.2},!1,128),this.face.needsUpdate=!0,this.shell.paint(n,s,r),this.shell.update({len:Gi(e,t),fin:0,prep:100,wet:0});let c=168,l=document.createElement("canvas");l.width=c*3,l.height=c;let h=l.getContext("2d"),u=new Uint8Array(c*c*4),d=h.createImageData(c,c),f=this.r.getRenderTarget();return[-.32,-Math.PI/2,Math.PI].forEach((y,g)=>{this.g.rotation.y=y,this.r.setRenderTarget(this.rt),this.r.render(this.scene,this.cam),this.r.readRenderTargetPixels(this.rt,0,0,c,c,u);for(let m=0;m<c;m++)d.data.set(u.subarray((c-1-m)*c*4,(c-m)*c*4),m*c*4);h.putImageData(d,g*c,0)}),this.r.setRenderTarget(f),o=l.toDataURL("image/jpeg",.85),this.cache.set(a,o),this.cache.size>80&&this.cache.delete(this.cache.keys().next().value),o}};var lb={full:'<rect x="2" y="7" width="20" height="11" rx="2.500"/><path d="M6 3.500h9M12.500 1l2.500 2.500L12.500 6"/>',play:'<path d="M7 4l13 8-13 8z" fill="currentColor"/>',door:'<path d="M5 21V3h11v18M2 21h20M12.500 12v1"/>',key:'<circle cx="8" cy="8" r="4.500"/><path d="M11 11l9 9M16 16l3-3"/>',gear:'<circle cx="12" cy="12" r="3.500"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4M5 5l2.800 2.800M16.200 16.200L19 19M19 5l-2.800 2.800M7.800 16.200L5 19"/>',help:'<circle cx="12" cy="12" r="9.500"/><path d="M9 9.500a3 3 0 1 1 4 2.800c-.8.4-1 1-1 1.900M12 17.500v.1"/>',team:'<circle cx="8" cy="8" r="3.500"/><circle cx="17" cy="9" r="2.700"/><path d="M2 20c0-8 12-8 12 0M15 14.500c4-1 7 1.500 7 5.500"/>',shop:'<path d="M3 9l2-5h14l2 5M4 9v11h16V9M3 9h18M10 20v-6h4v6"/>',up:'<path d="M12 20V5M5 12l7-7 7 7"/>',build:'<path d="M3 21l9-9M14 4l6 6-4 4-6-6zM10 8l-3-3"/>',cup:'<path d="M7 3h10v7a5 5 0 0 1-10 0zM7 5H3c0 4 2 6 4 6M17 5h4c0 4-2 6-4 6M12 15v5M8 21h8"/>',coin:'<circle cx="12" cy="12" r="9" fill="#ffd447" stroke="#7a4d00"/><path d="M14.800 9c-1-1.500-5.300-1.500-5.300.8 0 2.500 5.500 1.500 5.500 4.200 0 2.300-4.500 2.500-5.800.6M12 6v12" stroke="#7a4d00"/>',clock:'<circle cx="12" cy="13" r="8.500"/><path d="M12 8v5l3.500 2M9.500 2h5"/>',pause:'<path d="M8 5v14M16 5v14" stroke-width="4"/>',x:'<path d="M5 5l14 14M19 5L5 19"/>',back:'<path d="M14 5l-7 7 7 7"/>',left:'<path d="M15 5l-7 7 7 7"/>',right:'<path d="M9 5l7 7-7 7"/>',rot:'<path d="M20 12a8 8 0 1 1-3-6.200M20 3v5h-5"/>',top:'<path d="M4 17c2-9 14-9 16 0M12 3v6M9 6l3-3 3 3"/>',maquina:'<rect x="8" y="8" width="8" height="13" rx="3"/><path d="M7 8h10V5H7zM8.500 5V3M12 5V3M15.500 5V3"/>',tesoura:'<circle cx="6" cy="18" r="3"/><circle cx="18" cy="18" r="3"/><path d="M8 16L17 3M16 16L7 3"/>',pente:'<path d="M3 6h18v5H3zM5 11v7M8.500 11v7M12 11v7M15.500 11v7M19 11v7"/>',navalha:'<path d="M4 20L12 12M11 13L18 3l3 3-9 8z"/>',secador:'<path d="M3 6h11a4 4 0 0 1 0 8H3zM18 7l3-1.500M18.500 10H22M18 13l3 1.500M8 14l1 7h4l-1-7"/>',cape:'<path d="M9 3h6l5 17H4zM9 3c0 3 6 3 6 0"/>',broom:'<path d="M20 3l-9 10M7 12l6 5c-1 3-4 5-9 4 1-4 1-7 3-9z"/>',drop:'<path d="M12 3c5 6.500 6.500 9 6.500 11.500a6.500 6.500 0 0 1-13 0C5.500 12 7 9.500 12 3z" fill="#57b8ff"/>',chair:'<path d="M7 3v9h10V7M7 12l-1 3h12v-3M12 15v5M7 21h10"/>',hand:'<path d="M7 12V6a1.500 1.500 0 0 1 3 0V4a1.500 1.500 0 0 1 3 0v1.500a1.500 1.500 0 0 1 3 0V8a1.500 1.500 0 0 1 3 0v6c0 5-3 7-6.500 7S8 19 4.500 14c-1-2 1-3 2.500-2z"/>',prod:'<path d="M6 9h12v11H6zM5 5h14v4H5z"/>',cash:'<rect x="2" y="6" width="20" height="12" rx="2" fill="#4cc26a"/><circle cx="12" cy="12" r="3"/>',star:'<path d="M12 2l3 7 7.500.6-5.700 5 1.800 7.400L12 18l-6.600 4 1.800-7.400-5.700-5L9 9z" fill="currentColor" stroke="none"/>',run:'<circle cx="15" cy="4" r="2"/><path d="M13 9l-4 4 4 3v5M13 9l3 4h4M9 13l-5 1M13 9L8 8 5 11"/>',bolt:'<path d="M13 2L5 14h6l-1 8 9-13h-6z" fill="currentColor"/>',chat:'<path d="M3 4h18v12H10l-5 5v-5H3z"/>',eye:'<path d="M2 12c4-8 16-8 20 0-4 8-16 8-20 0z"/><circle cx="12" cy="12" r="3"/>',check:'<path d="M4 13l5 5L20 6"/>',lock:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',box:'<path d="M3 8l9-5 9 5v9l-9 5-9-5zM3 8l9 5 9-5M12 13v9"/>',copy:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M4 16V4h12"/>',reset:'<path d="M4 12a8 8 0 1 0 3-6.200M4 3v5h5"/>',wait:'<path d="M6 3h12M6 21h12M7 3c0 8 10 10 10 18M17 3c0 8-10 10-10 18"/>'},Fe=(i,e=22)=>`<svg class="ic" width="${e}" height="${e}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${lb[i]||""}</svg>`,Kt=i=>String(i??"").replace(/[&<>"']/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[e]);var ke=(i,e=document)=>e.querySelector(i),Wd=ke("#ui"),qm=ke("#labels"),Ci=ke("#modal"),Pd=ke("#toasts"),Xs=ke("#gl"),$l=matchMedia("(pointer:coarse)").matches,Yn={q:Gt.get("q")||"auto",cam:Gt.get("cam")||"auto",guide:Gt.get("guide")!=="0"},Zn=(()=>{try{return new qc({canvas:Xs,antialias:!0,powerPreference:"high-performance"})}catch(i){let e=document.querySelector(".boot p");throw e&&(e.textContent="Este navegador n\xE3o conseguiu ligar o 3D. Abra no Chrome ou no Safari atualizado, com a acelera\xE7\xE3o gr\xE1fica ligada."),i}})();Zn.shadowMap.type=Jo;var Xm=1,Qa=Yn.q==="baixa"?0:Yn.q==="alta"?2:$l?1:2;function qd(){Xm=Math.min(devicePixelRatio||1,[1,1.6,2][Qa]),Zn.shadowMap.enabled=Qa>0,Ne.scene.traverse(i=>{let e=i.material;e&&(e.needsUpdate=!0)}),Yl()}var At=innerWidth,qt=innerHeight,Bl="",fi={on:-1,x:0,z:0};function Yl(){Bl="",_t==="title"&&(Bt=""),fi.on>=0&&(fi={on:-1,x:0,z:0});let i=document.querySelector(".stick i");i&&(i.style.cssText=""),At=innerWidth,qt=innerHeight,Zn.setPixelRatio(Xm),Zn.setSize(At,qt,!1),Ne.snapCam=!0}var Ne=new Ul,je=new Nl,Xd=new kl(Zn),Un=new Tl;Ne.onStep=()=>Ze.play("step");var km=new Map,Za=new ri,qa=new Ct(24,1,.1,30),Fm=new Sn(112,112,{samples:4,colorSpace:Pt});{let i=new zn(16777215,2.2);i.position.set(3,5,6),Za.add(i,new ai(16777215,10123882,2)),Za.background=new ve("#a9826a")}function Nd(i,e){let t=i+e,n=km.get(t);if(n)return n;let s=i==="f"?Nr(e,1).o:Ga(+e).root;if(i==="f"){let h=mt[bi(e)].w===2;s.rotation.y=-.45,qa.position.set(h?.4:0,2.1,h?5.6:4.4),qa.lookAt(h?.4:0,.68,0)}else{s.rotation.y=-.15;let h=s.scale.x;qa.position.set(0,1.18*h,2.6),qa.lookAt(0,1.12*h,0)}Za.add(s);let r=112,a=new Uint8Array(r*r*4);Zn.setRenderTarget(Fm),Zn.render(Za,qa),Zn.readRenderTargetPixels(Fm,0,0,r,r,a),Zn.setRenderTarget(null),Za.remove(s);let o=document.createElement("canvas");o.width=o.height=r;let c=o.getContext("2d"),l=c.createImageData(r,r);for(let h=0;h<r;h++)l.data.set(a.subarray((r-1-h)*r*4,(r-h)*r*4),h*r*4);return c.putImageData(l,0,0),n=o.toDataURL("image/jpeg",.85),km.set(t,n),n}var $e=null,_t="title",Jn="equipe",kr="carreira",zl=0,jn=!1,Hl=Gt.get("name")||"",Id=!1,Bt="",Gs=0,kd=!0,Ae=null,Jl=()=>$e?.pid.slice(0,8)||"",Yi=()=>$e?.store.get("meta"),Kn=()=>$e?.store.dyn,to=()=>Kn()?.p.find(i=>i[16]===Jl()),Zl=()=>!!$e&&Yi()?.h===$e.pid,$m=i=>(Yi()?.n||[]).find(e=>e[0].slice(0,8)===i)?.[1]||"...",vt=(...i)=>$e?.cmd(i),_n=i=>"R$ "+Math.round(i).toLocaleString("pt-BR");function wn(i,e="",t=2600){let n=document.createElement("div");for(n.className="toast "+e,n.innerHTML=i,Pd.append(n);Pd.children.length>3;)Pd.firstChild.remove();setTimeout(()=>n.remove(),t)}function $n(i,e=""){Ci.innerHTML=`<div class="win ${e}" role="dialog" aria-modal="true">${i}</div>`,Ci.hidden=!1}function wi(){Ci.hidden=!0,Ci.innerHTML=""}function Om(i){$e=i,Gs=0,kd=!0,Le=null,Ne.clear(),i.store.onSection=(e,t)=>{let n=Yi();if(e==="lay"||e==="meta"&&n&&n.l!==Ne.shop){let s=$e.store.get("lay");s&&n&&(Ne.setLayout(s,n.l),e==="lay"&&jn&&(Ae=null,Ne.setGhost(null)))}e==="meta"&&(Ne.upShoes=t.u[Hi.findIndex(s=>s.id==="shoes")]),e.startsWith("h")||(Bt="")},i.store.onDyn=e=>Mb(e.e),i.onEnd=e=>{Ym(!1),e&&$n(`<h2>Fim da conex\xE3o</h2><p>${Kt(e)}</p><button class="btn red" data-a="close">Entendi</button>`)};for(let[e,t]of i.store.val)i.store.onSection(e,t)}function Ym(i=!0){i&&$e?.leave(),i&&Xi.set(""),$e=null,jn=!1,Ae=null,Ne.setGhost(null),Ne.clear(),Le=null,Ze.loop("clip",!1),_t="title",Bt="",wi(),$d()}function $d(){let i=Un.saves.cur;Ne.setLayout(i.layout.map(e=>[bi(e[0]),e[1],e[2],e[3]]),i.shop)}var Xa=()=>(Hl||"Barbeiro").slice(0,14);function hb(){let i=Un.online;return`<div class="title"><h1 class="logo"><span>NATHANAEL BRAZ</span><b>THE GAME</b></h1><div class="menu">
  <div class="wide"><label class="fl" for="nm">Seu nome</label><input id="nm" class="field" maxlength="14" autocomplete="off" placeholder="Barbeiro" value="${Kt(Hl)}"></div>
  <button class="btn red big wide" data-a="solo">${Fe("play",26)}Jogar</button><button class="btn blue" data-a="create">${Fe("team")}Criar sala</button><button class="btn blue" data-a="code">${Fe("key")}Entrar com c\xF3digo</button>
  ${Xi.get()?`<button class="btn green wide" data-a="rejoin">Voltar para a sala ${Kt(Xi.get())}</button>`:""}<button class="btn sm" data-a="how">${Fe("help")}Como jogar</button><button class="btn sm" data-a="config">${Fe("gear")}Configura\xE7\xF5es</button>${$l?`<button class="btn sm" data-a="full">${Fe("full")}${innerWidth>innerHeight?"Tela cheia":"Jogar deitado"}</button>`:""}
  <div class="net"><i class="dot ${i?"on":Vl?"off":"mid"}"></i>${i?"Multiplayer online pronto":Vl?"Sem multiplayer aqui. D\xE1 para jogar solo.":"Conectando o multiplayer..."}</div><p class="credit">Feito por Jo\xE3o Gabriel Gon\xE7alves Braz</p></div></div>`}var Vl=!1;Un.ready.then(()=>{Vl=!0,Bt="",_t==="title"&&$d()});var ub=[["equipe","team","Equipe"],["jogar","play","Partida"],["loja","shop","Loja"],["melhorias","up","Melhorias"],["feitos","cup","Conquistas"]];function db(){let i=Yi(),e=Kn(),t=to();if(!i||!e||!t)return'<div class="boot"><p>Entrando na sala...</p></div>';let n=Zl(),s="";if(Jn==="equipe"){let a=Vt[t[0]],o=new Set(e.p.filter(c=>c!==t).map(c=>c[0]));s=`<h3>Escolha seu personagem</h3><div class="chars">${Vt.map((c,l)=>`<button data-a="char" data-v="${l}" class="${t[0]===l?"on":""}" ${!i.dp&&o.has(l)?"disabled":""}><img alt="" src="${Nd("h",String(l))}">${c.name.split(" ")[0]}${c.id==="joao"?" G.":""}</button>`).join("")}</div>
    <div class="card" style="margin-top:9px"><b>${a.name}</b><p class="mut" style="margin:2px 0 0">${a.plus}. ${a.minus}.</p><div class="attrs">${[["Rapidez",a.spd],["Precis\xE3o",a.pre],["Limpeza",a.wash],["Simpatia",a.charm]].map(([c,l])=>`<div>${c}<div class="bar"><i style="width:${l*20}%"></i></div></div>`).join("")}</div><div class="ab">${Fe("bolt")}<span><b>${a.ability}</b>${a.abilityDesc}</span></div></div>
    <h3>Na sala (${e.p.length} de 5)</h3>${e.p.map(c=>{let l=(i.n.find(h=>h[0].slice(0,8)===c[16])||[""])[0];return`<div class="pl"><i class="dot ${c[9]?"on":"off"}"></i><b>${Kt($m(c[16]))}${c===t?" (voc\xEA)":""}</b><span class="tag">${Vt[c[0]].name.split(" ")[0]}</span>${l===i.h?'<span class="tag g">Anfitri\xE3o</span>':n?`<button class="tag" data-a="kick" data-v="${Kt(l)}">Remover</button>`:""}</div>`}).join("")}
    <h3>Acess\xF3rio</h3><div class="inv">${li.map((c,l)=>{let h=i.a.includes(c.id);return`<button data-a="${h?"acc":"buyA"}" data-v="${h?l:c.id}" class="${t[14]===l?"on":""}" ${!h&&(hs(i.x)<c.team||!n)?'disabled style="opacity:.5"':""}><b>${c.name}</b>${h?t[14]===l?"Usando":"Usar":hs(i.x)<c.team?`N\xEDvel ${c.team}`:_n(c.price)}</button>`}).join("")}</div>
    ${n?`<div class="seg" style="margin-top:10px"><button data-a="dup" data-v="0" class="${i.dp?"":"on"}">Personagens \xFAnicos</button><button data-a="dup" data-v="1" class="${i.dp?"on":""}">Pode repetir</button></div>`:""}`}else if(Jn==="jogar")s=`<h3>Modo de jogo</h3><div class="modes">${[["carreira",`Carreira: dia ${i.d}`,"Ganhe dinheiro e fa\xE7a a barbearia crescer."],["expediente","Expediente",`5 minutos valendo recorde${i.b.exp?": "+_n(i.b.exp):"."}`],["livre","Modo livre","Treine qualquer corte, sem pressa."],["desafio","Desafios",`${Gn.filter(a=>i.b[a.id]).length} de ${Gn.length} vencidos.`]].map(([a,o,c])=>`<button data-a="mode" data-v="${a}" class="${kr===a?"on":""}"><b>${o}</b><span>${c}</span></button>`).join("")}</div>
    ${kr==="desafio"?`<h3>Escolha o desafio</h3><div class="modes">${Gn.map((a,o)=>`<button data-a="chal" data-v="${o}" class="${zl===o?"on":""}"><b>${a.name}</b><span>${a.desc} ${i.b[a.id]?"Vencido!":"Pr\xEAmio: "+_n(a.prize)}</span></button>`).join("")}</div>`:""}
    <h3>Miss\xF5es</h3><div class="list">${i.ms.map(a=>{let o=Mi[a[0]];return`<div class="row"><div><b>${o.text}</b><div class="bar"><i style="width:${Math.min(100,a[1]/o.goal*100)}%"></i></div></div><span class="tag g">${_n(o.prize)}</span></div>`}).join("")}</div>`;else if(Jn==="loja"){let a=Dt[i.l],o=$e.store.get("inv")||{},c=$e.store.get("lay")||[];s=`${a?`<div class="big-exp"><h2>${a.name}</h2><p>${a.desc} N\xEDvel ${i.l+1} da barbearia.</p><button class="btn sm red" data-a="expand" ${!n||i.m<a.cost||hs(i.x)<a.team?"disabled":""}>${hs(i.x)<a.team?`Precisa de equipe n\xEDvel ${a.team}`:`Expandir por ${_n(a.cost)}`}</button></div>`:'<div class="big-exp"><h2>Imp\xE9rio Braz</h2><p>A barbearia chegou ao tamanho m\xE1ximo!</p></div>'}
    <button class="btn blue" style="width:100%;margin-bottom:12px" data-a="build" ${n?"":"disabled"}>${Fe("build")}Arrumar os m\xF3veis</button><h3>M\xF3veis e decora\xE7\xE3o</h3><div class="list">${mt.map((l,h)=>{let u=c.filter(f=>f[0]===h).length+(o[l.id]||0),d=l.id==="chair"?Dt[i.l-1].chairs:l.max??12;return`<div class="row ${l.lvl>i.l?"done":""}"><img alt="" src="${Nd("f",l.id)}"><div><b>${l.name}</b><span>${l.desc}${l.style?` Estilo +${l.style}.`:""} Voc\xEA tem ${u}.</span></div><button class="btn sm price green" data-a="buyF" data-v="${l.id}" ${!n||l.lvl>i.l||u>=d||i.m<l.price?"disabled":""}>${l.lvl>i.l?`N\xEDvel ${l.lvl}`:u>=d?"M\xE1ximo":_n(l.price)}</button></div>`}).join("")}</div>`}else if(Jn==="melhorias")s=`<h3>Melhorias da equipe</h3><div class="list">${Hi.map((a,o)=>{let c=i.u[o],l=$c(a,c);return`<div class="row"><div><b>${a.name}</b><span>${a.desc}</span><div class="pips">${Array.from({length:a.max},(h,u)=>`<i class="${u<c?"on":""}"></i>`).join("")}</div></div><button class="btn sm price green" data-a="buyU" data-v="${a.id}" ${!n||c>=a.max||i.m<l?"disabled":""}>${c>=a.max?"M\xE1ximo":_n(l)}</button></div>`}).join("")}</div>`;else{let a=$e.store.get("stats")||{},o=hs(i.x),c=($e.store.get("lay")||[]).map(l=>[mt[l[0]].id,l[1],l[2],l[3]]);s=`<div class="card"><b>Equipe n\xEDvel ${o}</b><div class="bar"><i style="width:${(i.x-Sa(o))/(Sa(o+1)-Sa(o))*100}%"></i></div><p class="mut" style="margin:6px 0 0">${i.x} de ${Sa(o+1)} pontos. ${Zt.find(l=>l.lvl>o)?`Pr\xF3ximo corte: ${Zt.filter(l=>l.lvl>o).sort((l,h)=>l.lvl-h.lvl)[0].name}.`:"Todos os cortes liberados!"} Estilo da casa: ${Cr(c)}.</p></div><h3>Conquistas (${i.ac.length} de ${hi.length})</h3><div class="list">${hi.map((l,h)=>{let u=i.ac.includes(h),d=l.stat==="shop"?i.l:l.stat==="style"?Cr(c):l.stat==="team"?o:a[l.stat]||0;return`<div class="row">${Fe(u?"cup":"lock",26)}<div><b>${l.name}</b><span>${l.desc}</span>${u?"":`<div class="bar"><i style="width:${Math.min(100,d/l.goal*100)}%"></i></div>`}</div><span class="tag ${u?"g":""}">${u?"Feito":_n(l.prize)}</span></div>`}).join("")}</div>`}let r={carreira:`Abrir o dia ${i.d}`,expediente:"Come\xE7ar expediente",livre:"Treinar cortes",desafio:"Come\xE7ar desafio"};return`<div class="lobby"><div class="ltop"><button class="ibtn" data-a="leave" aria-label="Sair">${Fe("back")}</button>${$e.kind==="solo"?"":`<button class="code" data-a="copy"><small>C\xF3digo<br>da sala</small>${Kt($e.code)}${Fe("copy",20)}</button>`}<div class="purse">${Fe("coin")}${i.m.toLocaleString("pt-BR")}</div></div>
  <div class="sheet"><div class="tabs">${ub.map(([a,o,c])=>`<button data-a="tab" data-v="${a}" class="${Jn===a?"on":""}">${Fe(o)}${c}</button>`).join("")}</div><div class="body">${s}</div><div class="foot">${n?`<button class="btn red" data-a="start">${Fe("play")}${r[kr]}</button>`:'<button class="btn" disabled>Esperando o anfitri\xE3o come\xE7ar</button>'}</div></div></div>`}function fb(){let i=$e?.store.get("inv")||{},e=Object.keys(i);return`<div class="bld"><div class="dock"><div class="mut" style="text-align:center">${Ae?"Toque no ch\xE3o para escolher o lugar.":"Toque em um m\xF3vel para mover ou escolha um do estoque."}</div>${e.length?`<div class="inv">${e.map(t=>`<button data-a="binv" data-v="${t}" class="${Ae?.src==="inv"&&Ae.id===t?"on":""}"><img alt="" src="${Nd("f",t)}">${mt[bi(t)].name} (${i[t]})</button>`).join("")}</div>`:""}
  <div class="cf">${Ae?`<button class="btn sm" data-a="brot">${Fe("rot")}Girar</button>${Ae.src==="lay"?`<button class="btn sm" data-a="bstore">${Fe("box")}Guardar</button>`:""}<button class="btn sm" data-a="bcancel" aria-label="Cancelar">${Fe("x")}</button><button class="btn sm green" data-a="bok">${Fe("check")}Colocar</button>`:`<button class="btn sm green" data-a="bdone">${Fe("check")}Pronto</button>`}</div></div></div>`}function pb(){return`<div class="hud"><div class="stick"><i></i></div><div class="htop"><div class="pill t">${Fe("clock")}<span id="h-t"></span></div><div class="pill g">${Fe("coin")}<span id="h-m"></span></div><div class="pill c" id="h-c" hidden></div><div class="sp"></div><button class="ibtn" data-a="pause" aria-label="Pausar">${Fe("pause")}</button></div><div class="tix"></div><div class="tip" hidden></div>
  <div class="act"><button class="emo" data-a="emos" aria-label="Falar com a equipe">${Fe("chat")}</button><button class="abi" id="b-q" aria-label="Habilidade especial">${Fe("bolt",30)}</button><button class="run" id="b-r" aria-label="Correr">${Fe("run",30)}</button><button class="main" id="b-a"></button></div><div class="emos" hidden>${Ma.map((i,e)=>`<button class="btn sm" data-a="emote" data-v="${e}">${i}</button>`).join("")}</div><div class="keys">WASD anda. Shift corre. Espa\xE7o age. Q especial. T fala.</div></div>`}function mb(){let i=$e?.store.get("res");return i?`<div style="position:absolute;inset:0;display:grid;place-items:center;padding:14px;background:rgba(12,10,16,.55)"><div class="win res"><h2 style="text-align:center;font-size:30px">${{carreira:"Dia encerrado",expediente:i.rec?"Novo recorde!":"Expediente encerrado",desafio:i.win?"Desafio vencido!":"N\xE3o foi dessa vez"}[i.mode]}</h2><div class="stars">${[0,1,2].map(t=>`<span class="${t<i.stars?"on":""}" style="animation-delay:${t*.25}s">${Fe("star",58)}</span>`).join("")}</div>
  <div class="kv"><span>Dinheiro ganho</span><b>${_n(i.money)}</b><span>Gorjetas</span><b>${_n(i.tips)}</b>${i.prize?`<span>B\xF4nus</span><b>${_n(i.prize)}</b>`:""}<span>Cortes</span><b>${i.cuts}</b><span>Qualidade m\xE9dia</span><b>${i.avg}%</b><span>Desistiram de esperar</span><b>${i.lost}</b><span>Melhor sequ\xEAncia</span><b>${i.best}</b></div>
  <div class="card">${i.per.map(t=>`<div class="pl"><b>${Kt(t[0])}</b><span class="tag">${t[2]} ${t[2]===1?"corte":"cortes"}</span><span class="tag">${t[3]+t[4]} ${t[3]+t[4]===1?"ajuda":"ajudas"}</span></div>`).join("")}</div>${Zl()?'<button class="btn red" data-a="again">Voltar para a barbearia</button>':'<p style="text-align:center">Esperando o anfitri\xE3o...</p>'}</div></div>`:""}var Fd=`<h2>Como jogar</h2><ul class="how"><li>${Fe("hand")}Chegue perto do cliente e chame. Ele segue voc\xEA.</li><li>${Fe("drop")}Se aparecer a gota, leve ao lavat\xF3rio e segure o bot\xE3o de a\xE7\xE3o.</li><li>${Fe("chair")}Leve at\xE9 uma cadeira limpa.</li><li>${Fe("cape")}Pegue uma capa no estoque e coloque nele. Ferramenta que faltar est\xE1 no painel.</li><li>${Fe("maquina")}Corte de verdade: escolha a altura e passe o dedo no cabelo. Laranja falta cortar, verde est\xE1 certo, vermelho passou do ponto.</li><li>${Fe("navalha")}Penteie, seque e fa\xE7a o contorno com a navalha. Conta no acabamento.</li><li>${Fe("cash")}Cobre no balc\xE3o para ganhar a gorjeta.</li><li>${Fe("broom")}Varra a cadeira com a vassoura para o pr\xF3ximo.</li></ul><p class="mut">Todo mundo pode fazer tudo, ao mesmo tempo. At\xE9 no mesmo cliente!</p><button class="btn red" data-a="close">Bora!</button>`;function Ol(){$n(`<h2>Configura\xE7\xF5es</h2><label>Efeitos sonoros<input type="range" id="v-sfx" min="0" max="1" step=".05" value="${Ze.vol.sfx}"></label><label>M\xFAsica<input type="range" id="v-mus" min="0" max="1" step=".05" value="${Ze.vol.mus}"></label><div>Gr\xE1ficos<div class="seg">${["auto","baixa","alta"].map(i=>`<button data-a="q" data-v="${i}" class="${Yn.q===i?"on":""}">${i==="auto"?"Autom\xE1tico":i==="baixa"?"Leve":"Bonito"}</button>`).join("")}</div></div><div>C\xE2mera<div class="seg">${["auto","inteira","seguir"].map(i=>`<button data-a="cam" data-v="${i}" class="${Yn.cam===i?"on":""}">${i==="auto"?"Autom\xE1tica":i==="inteira"?"Tudo":"Seguir"}</button>`).join("")}</div></div>${$e?.kind==="servidor"||Un.server?"":`<p class="mut">${Un.saves.cloud?"Seu progresso fica salvo na sua conta.":"Seu progresso fica salvo neste aparelho."}</p>`}<button class="btn red" data-a="close">Pronto</button>`),ke("#v-sfx").oninput=i=>{Ze.set("sfx",+i.target.value),Ze.play("snip")},ke("#v-mus").oninput=i=>Ze.set("mus",+i.target.value)}async function gb(){let i=document,e=document.documentElement;if(i.fullscreenElement||i.webkitFullscreenElement){try{window.screen.orientation?.unlock?.()}catch{}await(i.exitFullscreen||i.webkitExitFullscreen).call(i).catch?.(()=>{});return}let n=!1;try{await(e.requestFullscreen||e.webkitRequestFullscreen).call(e,{navigationUI:"hide"}),n=!0}catch{}try{await window.screen.orientation.lock("landscape");return}catch{}innerHeight>innerWidth?wn("Agora vire o celular de lado. Se n\xE3o girar, ligue a rota\xE7\xE3o autom\xE1tica.","",4500):n||wn("Este navegador n\xE3o abre em tela cheia.")}document.addEventListener("fullscreenchange",()=>setTimeout(Yl,120));document.addEventListener("pointerdown",()=>Ze.unlock(),!0);document.addEventListener("click",async i=>{let e=i.target.closest("[data-a]");if(!e||e.disabled)return;let t=e.dataset.a,n=e.dataset.v||"";Ze.play("ui");let s=async r=>{if(Id)return;Id=!0,$n("<h2>Conectando...</h2><p>S\xF3 um instante.</p>");let a;try{a=await r()}catch{a="Algo deu errado na conex\xE3o. Tente de novo."}Id=!1,typeof a=="string"?(Xi.set(""),Bt="",$n(`<h2>N\xE3o deu certo</h2><p>${Kt(a)}</p><button class="btn red" data-a="close">Entendi</button>`)):(wi(),Jn="equipe",Om(a))};switch(t){case"close":wi();break;case"how":$n(Fd);break;case"config":Ol();break;case"full":gb();break;case"solo":if(await Un.saves.ready.catch(()=>{}),Un.server){s(()=>Un.create(Xa()));break}Om(Un.solo(Xa())),Jn="jogar",Gt.get("seen")||(Gt.set("seen","1"),$n(Fd));break;case"create":s(()=>Un.create(Xa()));break;case"rejoin":s(()=>Un.join(Xi.get(),Xa()));break;case"code":$n('<h2>Entrar com c\xF3digo</h2><input id="cd" class="field" maxlength="5" autocomplete="off" autocapitalize="characters" placeholder="Ex.: K7M2P" aria-label="C\xF3digo da sala" style="text-transform:uppercase;text-align:center;letter-spacing:.2em;font-size:26px"><button class="btn blue" data-a="join">Entrar na sala</button><button class="btn sm" data-a="close">Cancelar</button>'),ke("#cd").focus();break;case"join":{let r=ke("#cd").value;s(()=>Un.join(r,Xa()));break}case"copy":try{await navigator.clipboard.writeText($e.code),wn("C\xF3digo copiado. Mande para os amigos!")}catch{wn(`C\xF3digo: ${Kt($e.code)}`)}break;case"leave":$n(`<h2>Sair da sala?</h2><p>${$e?.game&&$e.kind==="canal"?"Voc\xEA \xE9 o anfitri\xE3o: a sala fecha para todos. O progresso fica salvo.":"O progresso da barbearia fica salvo."}</p><button class="btn red" data-a="quit">Sair</button><button class="btn sm" data-a="close">Ficar</button>`);break;case"quit":Ym();break;case"tab":Jn=n,Bt="";break;case"mode":kr=n,Bt="";break;case"chal":zl=+n,Bt="";break;case"char":case"acc":vt(t,+n);break;case"dup":vt("dup",+n==1);break;case"kick":case"buyU":case"buyF":case"buyA":vt(t,n);break;case"expand":vt("expand");break;case"start":vt("start",kr,zl);break;case"again":vt("lobby");break;case"build":jn=!0,Ne.endLineup(),Ae=null,Ne.snapCam=!0,Bt="";break;case"bdone":jn=!1,Ae=null,Ne.setGhost(null),Bt="";break;case"binv":{let r=mt[bi(n)],a=Dt[Yi().l-1],o=Jm();Ae={src:"inv",id:n,i:-1,x:4,z:3,r:0};e:for(let c=0;c<a.h;c++)for(let l=0;l<a.w;l++)if(Os(o,[r.id,l,c,0],Yi().l)){Ae.x=l,Ae.z=c;break e}eo();break}case"brot":Ae&&(Ae.r=(Ae.r+1)%4,eo());break;case"bcancel":Ae=null,Ne.setGhost(null),Bt="";break;case"bstore":Ae&&(vt("store",Ae.i),Ae=null,Ne.setGhost(null),Bt="");break;case"bok":Ae&&(Ae.src==="inv"?vt("put",Ae.id,Ae.x,Ae.z,Ae.r):vt("move",Ae.i,Ae.x,Ae.z,Ae.r));break;case"pause":vt("pause",!0);break;case"resume":vt("pause",!1);break;case"end":vt("end"),wi();break;case"emos":ke(".emos").hidden=!ke(".emos").hidden;break;case"emote":vt("emote",+n),ke(".emos").hidden=!0;break;case"q":Yn.q=n,Gt.set("q",n),Qa=n==="baixa"?0:n==="alta"?2:$l?1:2,qd(),Ol();break;case"cam":Yn.cam=n,Ne.camMode=n,Gt.set("cam",n),Ol();break;case"tool":st.tool=+n,st.guard=st.tool===3?0:st.tool===1?6:2,qs();break;case"gd":st.guard=+n,qs();break;case"view":je.tYaw=yb(je.tYaw,-+n*Math.PI/180),je.tPitch=.1;break;case"vtop":je.tPitch=je.tPitch>.6?.1:1;break;case"guide":Yn.guide=!Yn.guide,Gt.set("guide",Yn.guide?"1":"0"),je.dirty=!0,qs();break;case"cexit":vt("x");break;case"cdone":{let r=Yd();r&&r.total<.6&&!Ja?(Ja=!0,$n(`<h2>J\xE1 terminou?</h2><p>O corte est\xE1 em ${Math.round(r.total*100)}%. O cliente pode n\xE3o gostar.</p><button class="btn green" data-a="cdone">Terminar assim</button><button class="btn sm" data-a="keep">Continuar cortando</button>`)):(Ja=!1,wi(),vt("f"));break}case"keep":Ja=!1,wi();break;case"pcut":$n(`<h2>Escolha o corte</h2><div class="modes">${Zt.map((r,a)=>`<button data-a="pset" data-v="${a}"><img alt="" style="width:100%;border-radius:9px" src="${Xd.get(a,7)}"><b style="margin-top:6px">${r.name}</b></button>`).join("")}</div><button class="btn sm" data-a="close">Voltar</button>`);break;case"pset":vt("pcut",+n),wi();break}});document.addEventListener("input",i=>{let e=i.target;e.id==="nm"&&(Hl=e.value.trim(),Gt.set("name",Hl))});var yb=(i,e)=>i+Math.atan2(Math.sin(e-i),Math.cos(e-i)),Jm=(i=-1)=>($e?.store.get("lay")||[]).filter((e,t)=>t!==i).map(e=>[mt[e[0]].id,e[1],e[2],e[3]]);function eo(){Ae&&(Ne.setGhost({...Ae,ok:Os(Jm(Ae.i),[Ae.id,Ae.x,Ae.z,Ae.r],Yi().l),hide:Ae.src==="lay"?Ae.i:-1}),Bt="")}var Nt=new Set,ja=!1,no=!1,Bm="",zm=0;addEventListener("keydown",i=>{if(i.target.tagName==="INPUT"){i.key==="Enter"&&ke("[data-a=join]")?.click();return}let e=i.code;if(["ArrowUp","ArrowDown","ArrowLeft","ArrowRight","Space"].includes(e)&&i.preventDefault(),!i.repeat){if(Nt.add(e),Ze.unlock(),_t!=="play"||!Ci.hidden){e==="Escape"&&!Ci.hidden&&Kn()?.pz&&vt("pause",!1);return}if(Le){/^Digit[1-5]$/.test(e)?ke(`[data-a=tool][data-v="${+e[5]-1}"]`)?.click():e==="KeyG"?ke("[data-a=guide]")?.click():e==="Escape"?vt("x"):e==="KeyQ"?vt("q"):e==="Enter"?ke("[data-a=cdone]")?.click():(e==="BracketLeft"||e==="Minus"||e==="BracketRight"||e==="Equal")&&(st.guard=Math.max(0,Math.min(st.tool===3?1:8,st.guard+(e==="BracketLeft"||e==="Minus"?-1:1))),qs());return}e==="Space"||e==="KeyE"?Zm():e==="KeyQ"?vt("q"):e==="Escape"||e==="KeyP"?vt("pause",!0):e==="KeyT"&&ke("[data-a=emos]")?.click()}});addEventListener("keyup",i=>{Nt.delete(i.code),(i.code==="Space"||i.code==="KeyE")&&(no=!1)});addEventListener("blur",()=>{Nt.clear(),no=!1,fi={on:-1,x:0,z:0}});function Zm(){no=!0,vt("a")}document.addEventListener("pointerdown",i=>{let e=i.target;if(e.closest("#b-a"))e.closest("#b-a").classList.add("dn"),Zm(),zd=i.pointerId;else if(e.closest("#b-q"))vt("q");else if(e.closest("#b-r"))ja=!ja,ke("#b-r").classList.toggle("on",ja);else if(e.closest(".stick")){let t=ke(".stick i"),n=ke(".stick").getBoundingClientRect();fi.on=i.pointerId,Od=Math.max(72,Math.min(n.width-40,i.clientX)),Bd=Math.max(n.top+50,Math.min(qt-70,i.clientY)),t.style.left=Od-64+"px",t.style.bottom=qt-Bd-64+"px",jm(i)}});var Od=0,Bd=0,zd=-1;function jm(i){let e=(i.clientX-Od)/52,t=(i.clientY-Bd)/52,n=Math.hypot(e,t);n>1&&(e/=n,t/=n);let s=ke(".stick i");s?.style.setProperty("--x",e*34+"px"),s?.style.setProperty("--y",t*34+"px"),fi.x=n<.18?0:e,fi.z=n<.18?0:t}document.addEventListener("pointermove",i=>{i.pointerId===fi.on&&jm(i)});var Km=i=>{if(i.pointerId===zd&&(zd=-1,no=!1,ke("#b-a")?.classList.remove("dn")),i.pointerId===fi.on){fi={on:-1,x:0,z:0};let e=ke(".stick i");e&&(e.style.cssText="")}};document.addEventListener("pointerup",Km);document.addEventListener("pointercancel",Km);document.addEventListener("contextmenu",i=>i.preventDefault());document.addEventListener("gesturestart",i=>i.preventDefault());function xb(i){let e=fi.x,t=fi.z;(Nt.has("KeyA")||Nt.has("ArrowLeft"))&&(e-=1),(Nt.has("KeyD")||Nt.has("ArrowRight"))&&(e+=1),(Nt.has("KeyW")||Nt.has("ArrowUp"))&&(t-=1),(Nt.has("KeyS")||Nt.has("ArrowDown"))&&(t+=1);let n=Math.hypot(e,t);n>1&&(e/=n,t/=n),(Le||!Ci.hidden||Kn()?.pz)&&(e=t=0),e=Math.round(e*50)/50,t=Math.round(t*50)/50;let s=ja||Nt.has("ShiftLeft")||Nt.has("ShiftRight");Ne.input={dx:e,dz:t,run:s};let r=["i",e,t,s?1:0,no&&!Le?1:0],a=r.join();(a!==Bm||i-zm>700)&&(Bm=a,zm=i,$e?.input(r))}var Le=null,st={tool:0,guard:2},Ws=[],Ld=0,Ja=!1,ht=null,Hm=0,Hd=0,Vm=0,Qm=i=>{let e=Yi()?.u||[],t=n=>e[Hi.findIndex(s=>s.id===n)]||0;return jc[i]*(1+(i===0?t("clip")*.12:i===1?t("sciss")*.1:i===3?t("razor")*.15:0))},vb=i=>{let e=Yi()?.u||[],t=Vt[to()?.[0]||0].pre-3;return i===1?1+Math.floor((e[1]||0)/3):i===2||i===4?1+t*.12:1};function Yd(){return Le?Qc(je.h,je.target,Le.start,!1,!0):null}function _b(){let i=to(),e=Kn();if(!i||i[6]<0||e.ph!=="p"){if(Le){Le=null,ht=null,Ws=[],Ja=!1,Bt="",Ne.snapCam=!0,Ci.querySelector("[data-a=cdone]")&&wi();for(let l of["clip","dry","razor"])Ze.loop(l,!1)}return}let t=e.s.find(l=>l[0]===i[6]),n=t&&e.c.find(l=>l[0]===t[1]);if(!n)return;let s=n[0]+"."+n[1]+"."+n[3];if(!Le||Le.key!==s){let l=Fs(n[3],n[1]),h=$e.store.get("h"+n[0]),u=!Le||Le.id!==n[0];Le={chair:i[6],key:s,id:n[0],seed:n[1],ci:n[3],prod:!1,start:[...l.len],hv:u?null:h,last:0,tools:t[2]},je.load(qi(n[1],!!n[2]),l,Gi(n[3],n[1])),u&&(je.tYaw=je.yaw=-.5,je.tPitch=.1),Ws=[],Bt=""}Le.prod=!!(n[9]&2)&&!(n[9]&4),Le.tools!==t[2]&&(Le.tools=t[2],qs());let r=$e.store.get("h"+n[0]);if(r&&r!==Le.hv){Le.hv=r;let l=el(r),h=performance.now()-Le.last>1500,u=je.h;if(h)je.h=l;else{for(let d=0;d<u.len.length;d++)u.len[d]=Math.min(u.len[d],l.len[d]);u.fin|=l.fin,u.prep=Math.max(u.prep,l.prep),u.wet=Math.min(u.wet,l.wet)}je.dirty=!0}let a=ke("#c-p");if(a){let l=e.r[5]==="l";a.style.width=(l?100:n[8])+"%",a.style.background=n[8]<30?"var(--red)":n[8]<60?"var(--gold)":"#31d673"}let o=ke("#c-t");o&&(o.textContent=e.r[5]==="l"?"Treino":i0(e.r[0]));let c=ke("#b-cq");if(c&&(c.innerHTML=i[7]>0?String(i[7]):Fe("bolt")),performance.now()-Vm>250){Vm=performance.now();let l=Yd(),h=ke(".live");h&&(h.innerHTML=[["Precis\xE3o",l.prec],["Simetria",l.sym],["Altura",l.len],["Acabam.",l.fin]].map(([d,f])=>`<div>${d}<div class="bar"><i style="width:${f*100}%"></i></div></div>`).join(""));let u=ke("#c-n");u&&(u.textContent=e0())}}function e0(){if(!Le)return"";let i=je.h;if(i.wet>40&&Le.tools&16)return"Cabelo molhado: use o secador.";if(i.prep<60&&Le.tools&4)return"Comece com o pente para alinhar o cabelo.";let e=Yd();return e.prec>.82&&i.fin!==65535&&Le.tools&8?"Fa\xE7a o contorno com a navalha nos pontos azuis.":Le.prod&&e.prec>.7?"Este cliente quer pomada. Algu\xE9m traz da prateleira?":Zt[Le.ci].tools+"."}function qs(){if(!Le)return;let i=Zt[Le.ci],e=qi(Le.seed,!1),t=st.tool,n=t===0?[0,1,2,3,4,5,6]:[2,3,4,5,6,7,8],s=Kn(),r=s.r[7]&&Yn.guide;if(je.guide=!!r,je.dirty=!0,!(Le.tools&1<<t)){let o=[0,1,2,3,4].find(c=>Le.tools&1<<c);if(o!==void 0)return st.tool=o,qs()}let a=t<=1?`<span>${t?"Deixar no":"Pente n\xBA"}</span>${n.map(o=>`<button data-a="gd" data-v="${o}" class="${st.guard===o?"on":""}">${o}</button>`).join("")}`:t===3?`<button class="txt ${st.guard?"":"on"}" data-a="gd" data-v="0">Contorno</button><button class="txt ${st.guard?"on":""}" data-a="gd" data-v="1">Raspar na pele</button>`:`<span style="width:auto">${t===2?"Passe o pente por todo o cabelo.":"Passe o secador at\xE9 secar."}</span>`;Wd.innerHTML=`<div class="cut"><div class="ref"><img alt="Foto do corte pedido: frente, lado e costas" src="${Xd.get(Le.ci,Le.seed,e.hair,e.skin,e.curly)}"><div><b>${i.name}</b><span id="c-n">${e0()}</span></div><div class="bar" style="padding:0;border-radius:0;height:7px;margin:0"><i id="c-p"></i></div></div>
  <div class="cside"><div class="pill"><span id="c-t"></span></div><button class="ibtn" data-a="guide" aria-label="Guia de cores" style="${r?"background:var(--green)":""}" ${s.r[7]?"":"disabled"}>${Fe("eye")}</button><button class="ibtn" id="b-q" aria-label="Habilidade especial" style="background:var(--gold);color:var(--ink)"><span id="b-cq">${Fe("bolt")}</span></button></div><div class="live"></div>
  <div class="views"><button class="btn" data-a="view" data-v="0">Frente</button><button class="btn" data-a="view" data-v="90">Lado</button><button class="btn" data-a="view" data-v="180">Nuca</button><button class="btn" data-a="view" data-v="270">Lado</button><button class="btn" data-a="vtop">Topo</button></div>
  <div class="dock"><div class="tools">${jp.map((o,c)=>`<button data-a="tool" data-v="${c}" class="${t===c?"on":""}" ${Le.tools&1<<c?"":"disabled"}>${Fe(o,26)}${Kp[c]}</button>`).join("")}</div><div class="gd">${a}</div><div class="cf"><button class="btn sm" data-a="cexit">${Fe("back")}Sair</button>${s.r[5]==="l"?'<button class="btn sm blue" data-a="pcut">Trocar corte</button>':""}<button class="btn sm green" data-a="cdone">${Fe("check")}Terminar</button></div></div></div>`,Bt="cut"+Le.key}var Gl=i=>[i.clientX/At*2-1,-(i.clientY/qt*2-1)];function t0(i,e){if(!Le||!(Le.tools&1<<st.tool))return!1;let t=je.hit(...Gl({clientX:i,clientY:e}));if(!t)return!1;let n=to(),s=n?.[8]>0&&Vt[n[0]].id==="nathanael"?je.target:void 0,r=Math.round(t[0]),a=Math.round(t[1]),o=je.stroke(st.tool,st.guard,r,a,Qm(st.tool),vb(st.tool),s);return Ws.push(r,a),Le.last=performance.now(),Hd=.22,st.tool===1&&o.cut&&performance.now()-Hm>110&&(Hm=performance.now(),Ze.play("snip")),!0}Xs.addEventListener("pointerdown",i=>{if(jn&&$e){let e=Ne.tileAt(...Gl(i));if(!e)return;if(Ae)Ae.x=e[0],Ae.z=e[1],eo(),Wl=!0;else{let t=$e.store.get("lay")||[],n=t.findIndex(s=>{let r=mt[s[0]],a=s[3]%2;return s[1]===e[0]&&s[2]===e[1]||r.w===2&&s[1]+(a?0:1)===e[0]&&s[2]+(a?1:0)===e[1]});if(n>=0){let s=t[n];Ae={src:"lay",id:mt[s[0]].id,i:n,x:s[1],z:s[2],r:s[3]},Wl=!0,eo(),Ze.play("pick")}}return}!Le||ht||(Xs.setPointerCapture(i.pointerId),ht={id:i.pointerId,m:t0(i.clientX,i.clientY)?"cut":"rot",x:i.clientX,y:i.clientY,lx:i.clientX,ly:i.clientY})});var Wl=!1,Dd=0;Xs.addEventListener("pointermove",i=>{if(jn&&Ae&&Wl){let e=Ne.tileAt(...Gl(i));e&&(e[0]!==Ae.x||e[1]!==Ae.z)&&(Ae.x=e[0],Ae.z=e[1],eo());return}if(!ht||i.pointerId!==ht.id){if(Le&&!ht&&i.pointerType==="mouse"){let e=je.hit(...Gl(i));e&&je.point(st.tool,e[0],e[1],Qm(st.tool))}return}ht.m==="rot"&&je.rot((i.clientX-ht.x)*.009,(i.clientY-ht.y)*.006),ht.x=i.clientX,ht.y=i.clientY});var n0=i=>{Wl=!1,ht?.id===i.pointerId&&(ht=null)};Xs.addEventListener("pointerup",n0);Xs.addEventListener("pointercancel",n0);Xs.addEventListener("wheel",i=>{Le&&je.rot(i.deltaY*.004,0)},{passive:!0});function bb(i){if(!Le)return;if(Dd+=i,Hd-=i,ht?.m==="cut"&&Dd>=.05){Dd=0;let n=Math.hypot(ht.x-ht.lx,ht.y-ht.ly),s=Math.min(3,Math.max(1,Math.ceil(n/26)));for(let r=1;r<=s;r++)t0(ht.lx+(ht.x-ht.lx)*r/s,ht.ly+(ht.y-ht.ly)*r/s);ht.lx=ht.x,ht.ly=ht.y}if((Nt.has("KeyA")||Nt.has("ArrowLeft"))&&je.rot(-i*2.6,0),(Nt.has("KeyD")||Nt.has("ArrowRight"))&&je.rot(i*2.6,0),(Nt.has("KeyW")||Nt.has("ArrowUp"))&&je.rot(0,i*1.6),(Nt.has("KeyS")||Nt.has("ArrowDown"))&&je.rot(0,-i*1.6),Ld+=i,Ld>.09&&Ws.length){Ld=0;for(let t=0;t<Ws.length;t+=20)vt("k",st.tool,st.guard,Ws.slice(t,t+20));Ws=[]}let e=Hd>0;Ze.loop("clip",e&&st.tool===0,.9),Ze.loop("dry",e&&st.tool===4,.7),Ze.loop("razor",e&&(st.tool===3||st.tool===2),.5)}var Vd=[],Ka=new Map;function Mb(i){if(kd){kd=!1;for(let e of i)Gs=Math.max(Gs,e[0]);return}for(let e of i){if(e[0]<=Gs)if(Gs-e[0]>200)Gs=0;else continue;Gs=e[0];let t=Kn(),n=s=>t?.p[s]?.[16];switch(e[1]){case"sfx":Ze.play(e[2]);break;case"say":Ka.set("c"+e[2],{t:Zc[e[3]]?.[e[4]]||"",until:performance.now()+2800}),Ze.play("voice",e[2]);break;case"emote":Ka.set("p"+n(e[2]),{t:Ma[e[3]],until:performance.now()+2600}),Ze.play("voice",e[2]+3);break;case"pay":{Ze.play("cash"),Ne.pop(e[4]/10,e[5]/10,6);let s=document.createElement("div");s.className="fly",s.textContent=`+${_n(e[2])}${e[3]?` e ${_n(e[3])} de gorjeta`:""}`,qm.append(s),Vd.push({el:s,x:e[4]/10,z:e[5]/10}),setTimeout(()=>{s.remove(),Vd.shift()},1500);break}case"eval":{let s=e[7];Ze.play(s>=75?"great":s>=45?"done":"bad"),wn(`${s>=90?"Na r\xE9gua!":s>=75?"Mandou bem!":s>=50?"Ficou bom":"Precisa treinar"} ${s}%<small>Precis\xE3o ${e[3]}. Simetria ${e[4]}. Altura ${e[5]}. Acabamento ${e[6]}.</small>`,"sc"+(s<45?" bad":""),4200);break}case"tip":n(e[2])===Jl()&&(wn(Kt(e[3]),"",1700),Ze.play("no"));break;case"no":Zl()&&(wn(Kt(e[2]),"bad"),Ze.play("no"));break;case"ability":Ze.play("power"),Ka.set("p"+n(e[2]),{t:Vt[e[3]].ability+"!",until:performance.now()+2e3});break;case"mission":wn(`Miss\xE3o cumprida: ${Mi[e[2]].text}. Ganhou ${_n(Mi[e[2]].prize)}`),Ze.play("great");break;case"ach":wn(`Conquista: ${hi[e[2]].name}. Ganhou ${_n(hi[e[2]].prize)}`),Ze.play("great");break;case"buy":Ze.play("cash");break;case"expand":wn(`Agora \xE9 ${Dt[e[2]-1].name}!`,"sc",3500),Ze.play("end");break;case"closing":wn("Portas fechadas. Termine quem j\xE1 est\xE1 sendo atendido!"),Ze.play("end");break;case"end":Ze.play("end");break;case"join":wn(`${Kt(e[2])} entrou`);break;case"left":wn(`${Kt(e[2])} saiu`);break;case"host":wn(`${Kt(e[2])} agora comanda a sala`);break;case"start":ja=!1;break}}}var ql=new Map,Sb=(i,e,t)=>{i.style.transform=`translate(${e.toFixed(1)}px,${t.toFixed(1)}px) translate(-50%,-100%)`};function Ud(i,e,t,n,s,r,a){a.add(i);let o=ql.get(i);o||(o=document.createElement("div"),qm.append(o),ql.set(i,o)),o.dataset.h!==t&&(o.dataset.h=t,o.className="lb "+e,o.innerHTML=t);let[c,l]=Ne.project(n,s,r,At,qt);Sb(o,c,l)}function Gm(){let i=Kn(),e=new Set,t=performance.now();if($e&&i&&_t==="play"&&!Le){let n=s=>{let r=Ka.get(s);return r?r.until<t?(Ka.delete(s),""):`<div class="say">${Kt(r.t)}</div>`:""};for(let s of i.p){let r=Ne.players.get(s[16]);r&&Ud("p"+s[16],"",`${n("p"+s[16])}<div class="nm ${s[16]===Jl()?"me":""}">${Kt($m(s[16]))}${s[9]?"":" (caiu)"}</div>`,r.x,1.72,r.z,e)}for(let s of i.c){let r=Ne.clients.get(s[0]);if(!r)continue;let a=s[7],o=s[8],c=o>60?"#31d673":o>30?"#ffc93c":"#ff3b4b",l="",h=0,u=i.s.find(d=>d[1]===s[0]);a===1?l="hand":a===2?l=s[9]&1?"drop":"chair":a===4?(l="drop",h=s[10]):a===5?l="hand":a===7&&i.r[5]!=="l"?l=u&&!u[3]?"cape":s[9]&2&&!(s[9]&4)&&i.p.some(d=>d[6]===s[11])?"prod":"tesoura":a===9&&(l="cash"),Ud("c"+s[0],"",`${n("c"+s[0])}${l?`<div class="need ${h?"pro":""}" style="--c:${c};--p:${h}%">${Fe(l,22)}</div>`:""}`,r.x,a===7?1.85:1.72,r.z,e)}for(let s of i.s)if(s[4]>0){let r=Ne.rows[s[0]];r&&Ud("s"+s[0],"prog",`<div class="need" style="--c:#b9b4c2">${Fe("broom",22)}</div>${s[4]<100?`<div class="bar"><i style="width:${100-s[4]}%"></i></div>`:""}`,r[1]+.5,1.35,r[2]+.5,e)}}for(let[n,s]of ql)e.has(n)||(s.remove(),ql.delete(n));for(let n of Vd){let[s,r]=Ne.project(n.x,2,n.z,At,qt);n.el.style.transform=`translate(${s}px,${r}px) translate(-50%,-100%)`}}var i0=i=>`${Math.floor(i/60)}:${String(i%60).padStart(2,"0")}`,Wm="";function Tb(){let i=Kn(),e=to();if(!i||!e||!ke("#h-t"))return;let t=i.r,n=t[5]==="l";ke("#h-t").textContent=n?"Livre":t[0]?i0(t[0]):"Fechando",ke(".pill.t").classList.toggle("hot",!n&&t[0]<30),ke("#h-m").textContent=t[1].toLocaleString("pt-BR");let s=ke("#h-c");s.hidden=t[2]<2,s.textContent=`${t[2]} seguidos`;let r=ke("#b-a"),a=e[11],o=$p[a]||"A\xE7\xE3o";[4,5,6,18,19,8].includes(a)&&(o=(a===18?"Pegar":a===8?"Deixar":o)+" "+mu[e[13]].toLowerCase()),a===3&&(o="Levar para lavar"),r.classList.toggle("off",!a),r.textContent!==o&&(r.textContent=o);let c=ke("#b-q"),l=e[7];c.classList.toggle("cd",l>0);let h=l>0?String(l):"ok";c.dataset.k!==h&&(c.dataset.k=h,c.innerHTML=l>0?String(l):Fe("bolt",30));let u=i.c.filter(S=>S[7]<=7&&!n).slice(0,Math.max(3,Math.floor((At<qt?At:At*.68)/105))),d=u.map(S=>S[0]+"."+S[7]).join(),f=ke(".tix");(d!==Bl||!f.children.length)&&(Bl=d,f.innerHTML=u.map(S=>{let x=qi(S[1],!!S[2]);return`<div class="tk ${S[2]?"sp1":""}" title="${Kt(x.name)}, ${Yc[x.person].toLowerCase()}"><span class="im" style="background-image:url(${Xd.get(S[3],S[1],x.hair,x.skin,x.curly)})"></span><b>${S[2]?Jc[x.special-1]+": ":""}${Zt[S[3]].name}</b><div class="bar"><i></i></div></div>`}).join("")),u.forEach((S,x)=>{let _=f.children[x]?.querySelector("i");_&&(_.style.width=S[8]+"%",_.style.background=S[8]>60?"#25b35c":S[8]>30?"#e79a00":"#e0202e")});let y=ke(".tip"),g=Eb(i,e);(g!==Wm||y.hidden!==!g)&&(Wm=g,y.textContent=g,y.hidden=!g);let m=i.p.some(S=>S[5]===3&&S[11]===13),p=i.p.some(S=>S[5]===3&&S[11]===11),E=i.p.some(S=>S[6]>=0);Ze.loop("water",m,.5),Ze.loop("sweep",p,.5),Ze.loop("clip",E,.12)}function Eb(i,e){let t=$e?.store.get("stats");if(!t||t.cuts>2||i.r[5]==="l")return"";let n=i.c,s=i.s.find(r=>r[1]&&n.some(a=>a[0]===r[1]&&a[7]===7));return e[15]?n.find(r=>r[0]===e[15])?.[9]&1?"Leve o cliente at\xE9 o lavat\xF3rio ou direto para uma cadeira.":"Leve o cliente at\xE9 uma cadeira limpa e aperte o bot\xE3o.":n.some(r=>r[7]===9)?"V\xE1 at\xE9 o balc\xE3o e cobre o cliente.":s&&!s[3]?e[4]===6?"Agora coloque a capa no cliente da cadeira.":"Pegue uma capa no estoque, perto da parede direita.":s?e[4]?"Solte o que est\xE1 na m\xE3o e chegue perto da cadeira.":"Chegue perto da cadeira e aperte Cortar cabelo.":n.some(r=>r[7]===1)?"Tem cliente esperando. Chegue perto e chame.":i.s.some(r=>r[4]>0)?e[4]===7?"Segure o bot\xE3o perto da cadeira suja para varrer.":"Pegue a vassoura para limpar a cadeira.":"O pr\xF3ximo cliente j\xE1 est\xE1 chegando."}function wb(){let i=Kn(),e=$e?i?i.ph==="p"?"play":i.ph==="r"?"result":"lobby":"lobby":"title";if(e!==_t){let t=_t;if(_t=e,Bt="",Bl="",(t==="title"||t==="lobby")&&Ne.endLineup(),e==="play"&&(jn=!1,Ae=null,Ne.setGhost(null),wi(),Ne.snapCam=!0),e!=="play"){Ne.clear();for(let n of["water","sweep","clip","dry","razor"])Ze.loop(n,!1)}e==="lobby"&&t==="result"&&(Jn="jogar")}Ze.mood=e!=="play"?"menu":i.r[5]!=="l"&&i.r[0]<45?"rush":"play"}function s0(){let i=Le?"cut"+Le.key:_t+(jn?"b"+JSON.stringify(Ae&&[Ae.src,Ae.id]):"")+(_t==="lobby"?Jn+kr+zl+(Kn()?.p||[]).map(a=>[a[0],a[9],a[14],a[16]]).join():"")+(_t==="title"?+Vl:"");if(i===Bt)return;if(Le){qs();return}let e=ke(".body")?.scrollTop,t=ke(".body")?.dataset.t===Jn,n=document.activeElement?.id,s=ke(".inv")?.scrollLeft;Wd.innerHTML=_t==="title"?hb():_t==="play"?pb():_t==="result"?mb():jn?fb():db(),Bt=i;let r=ke(".body");if(r&&(r.dataset.t=Jn,t&&e&&(r.scrollTop=e)),s&&ke(".inv")&&(ke(".inv").scrollLeft=s),n==="nm"){let a=ke("#nm");a?.focus(),a?.setSelectionRange(99,99)}_t==="result"&&!ke(".win")&&(Bt="")}var Xl=performance.now(),Fl=0,$a=0,Ya=!1;function r0(i,e=!1){let t=Math.min(.05,(i-Xl)/1e3);Xl=i,Fl+=t,wb(),_b(),s0(),$e&&xb(i);let n=Kn(),s=_t==="play"&&!!n?.pz;s!==Ya&&(Ya=s,Ya?$n(`<h2>Jogo pausado</h2><button class="btn red" data-a="resume">Continuar</button><button class="btn sm" data-a="how2">Como jogar</button><button class="btn sm" data-a="config2">Configura\xE7\xF5es</button>${$l?`<button class="btn sm" data-a="full">${Fe("full")}${innerWidth>innerHeight?"Tela cheia":"Jogar deitado"}</button>`:""}${Zl()?'<button class="btn sm" data-a="end">Encerrar partida</button>':""}<button class="btn sm" data-a="leave">Sair da sala</button>`,"menu2"):Ci.querySelector("[data-a=resume]")&&wi()),Ya&&Ci.hidden&&(Ya=!1);let r=!!$e&&$e.kind!=="solo"&&!!n&&!$e.status().ok,a=ke(".recon");r&&!a?(a=document.createElement("div"),a.className="recon",a.textContent="Sem conex\xE3o. Reconectando...",Wd.append(a)):!r&&a&&a.remove();let o=At/qt;if(Le){if(bb(t),je.shift=o<1?.035:0,o>1.1){let c=Math.min(330,At*.42);je.tick(t,At,qt,st.tool===3),je.cam.setViewOffset(At,qt,c/2-(qt<460?At*.075:0),0,At,qt)}else je.tick(t,At,qt,st.tool===3);Zn.render(je.scene,je.cam),Gm()}else{if(Ne.tick(Fl,t),_t==="title"||_t==="lobby"&&!jn){Ne.setGhost(null);let c=o>1.1,l=_t==="title"?Vt.map((f,y)=>({char:y,acc:0})):(n?.p||[]).map(f=>({char:f[0],acc:f[14]})),h=c?Math.min(480,At*.54)/At:0,u=c?_t==="title"?.56:1-h:1,d=c?1:_t==="title"?.42:.34;Ne.cam.clearViewOffset(),Ne.cam.aspect=o,Ne.lineup(l,Fl,t,o*u,d),Ne.cam.setViewOffset(At,qt,c?_t==="title"?-At*.21:At*h/2:0,c?0:_t==="title"?qt*.1:qt*.29,At,qt),Ne.cam.updateProjectionMatrix()}else Ne.cam.clearViewOffset(),$e&&!jn&&Ne.sync($e.store,Jl(),t,Fl),Ne.camera(At,qt,t,jn),_t==="play"&&Tb();Gm(),Zn.render(Ne.scene,Ne.cam)}Yn.q==="auto"&&!e&&!document.hidden&&($a=t>.034?$a+1:Math.max(0,$a-.6),$a>90&&Qa>0&&(Qa--,$a=0,qd()))}document.addEventListener("click",i=>{let e=i.target.closest("[data-a]")?.dataset.a;e==="how2"&&$n(Fd),e==="config2"&&Ol()});Ne.camMode=Yn.cam;$d();qd();addEventListener("resize",Yl);addEventListener("orientationchange",()=>setTimeout(Yl,250));s0();document.fonts?.load('40px "Lilita One"').then(()=>Ne.refresh()).catch(()=>{});var Gd=!0,Jd=i=>{Gd&&(r0(i),requestAnimationFrame(Jd))};requestAnimationFrame(Jd);window.__nb={gl:Zn,get S(){return $e},get screen(){return _t},get cur(){return Le},cut:je,stage:Ne,lob:Un,ct:st,cmd:vt,stop(){Gd=!1},step(i=33,e=1){for(let t=0;t<e;t++)r0(Xl+i,!0)},start(){Gd=!0,Xl=performance.now(),requestAnimationFrame(Jd)}};})();
