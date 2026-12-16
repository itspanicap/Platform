const zh=1;const Wh=2;const jr="attached",Qa="detached";const Qt="srgb",zi="srgb-linear",Wi="linear",$e="srgb";const $r="300 es";function Ga(i){for(let e=i.length-1;e>=0;--e)if(i[e]>=65535)return!0;return!1}function Yi(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function Oa(){const i=Yi("canvas");return i.style.display="block",i}const es={};function ts(...i){const e="THREE."+i.shift();console.log(e,...i)}function na(i){const e=i[0];if(typeof e=="string"&&e.startsWith("TSL:")){const t=i[1];t&&t.isStackTrace?i[0]+=" "+t.getLocation():i[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return i}function be(...i){i=na(i);const e="THREE."+i.shift();{const t=i[0];t&&t.isStackTrace?console.warn(t.getError(e)):console.warn(e,...i)}}function Ze(...i){i=na(i);const e="THREE."+i.shift();{const t=i[0];t&&t.isStackTrace?console.error(t.getError(e)):console.error(e,...i)}}function Oi(...i){const e=i.join(" ");e in es||(es[e]=!0,be(...i))}function Ha(i,e,t){return new Promise(function(n,r){function s(){switch(i.clientWaitSync(e,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:r();break;case i.TIMEOUT_EXPIRED:setTimeout(s,t);break;default:n()}}setTimeout(s,t)})}const ka={0:0,2:6,4:4,3:5,1:1,6:2,7:7,5:3};class Tn{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});const n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){const n=this._listeners;return n===void 0?!1:n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){const n=this._listeners;if(n===void 0)return;const r=n[e];if(r!==void 0){const s=r.indexOf(t);s!==-1&&r.splice(s,1)}}dispatchEvent(e){const t=this._listeners;if(t===void 0)return;const n=t[e.type];if(n!==void 0){e.target=this;const r=n.slice(0);for(let s=0,a=r.length;s<a;s++)r[s].call(this,e);e.target=null}}}const St=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];let ns=1234567;const si=Math.PI/180,oi=180/Math.PI;function bn(){const i=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(St[i&255]+St[i>>8&255]+St[i>>16&255]+St[i>>24&255]+"-"+St[e&255]+St[e>>8&255]+"-"+St[e>>16&15|64]+St[e>>24&255]+"-"+St[t&63|128]+St[t>>8&255]+"-"+St[t>>16&255]+St[t>>24&255]+St[n&255]+St[n>>8&255]+St[n>>16&255]+St[n>>24&255]).toLowerCase()}function ke(i,e,t){return Math.max(e,Math.min(t,i))}function Ir(i,e){return(i%e+e)%e}function Va(i,e,t,n,r){return n+(i-e)*(r-n)/(t-e)}function za(i,e,t){return i!==e?(t-i)/(e-i):0}function ai(i,e,t){return(1-t)*i+t*e}function Wa(i,e,t,n){return ai(i,e,1-Math.exp(-t*n))}function Ya(i,e=1){return e-Math.abs(Ir(i,e*2)-e)}function Xa(i,e,t){return i<=e?0:i>=t?1:(i=(i-e)/(t-e),i*i*(3-2*i))}function Ja(i,e,t){return i<=e?0:i>=t?1:(i=(i-e)/(t-e),i*i*i*(i*(i*6-15)+10))}function qa(i,e){return i+Math.floor(Math.random()*(e-i+1))}function Za(i,e){return i+Math.random()*(e-i)}function Ka(i){return i*(.5-Math.random())}function ja(i){i!==void 0&&(ns=i);let e=ns+=1831565813;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}function $a(i){return i*si}function eo(i){return i*oi}function to(i){return i>0&&Number.isInteger(i)&&2**Math.round(Math.log2(i))===i}function no(i){return Math.pow(2,Math.ceil(Math.log(i)/Math.LN2))}function ia(i){return Math.pow(2,Math.floor(Math.log(i)/Math.LN2))}function io(i,e,t,n,r){const s=Math.cos,a=Math.sin,o=s(t/2),l=a(t/2),c=s((e+n)/2),u=a((e+n)/2),A=s((e-n)/2),h=a((e-n)/2),p=s((n-e)/2),_=a((n-e)/2);switch(r){case"XYX":i.set(o*u,l*A,l*h,o*c);break;case"YZY":i.set(l*h,o*u,l*A,o*c);break;case"ZXZ":i.set(l*A,l*h,o*u,o*c);break;case"XZX":i.set(o*u,l*_,l*p,o*c);break;case"YXY":i.set(l*p,o*u,l*_,o*c);break;case"ZYZ":i.set(l*_,l*p,o*u,o*c);break;default:be("MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+r)}}function Rr(i){switch(i.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function ra(i,e){if(e.constructor===Float32Array)return i;const t=Rr(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(i/t,-1)}function sa(i,e){if(e.constructor===Float32Array)return i;const t=Rr(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(i*t)}const Hi={DEG2RAD:si,RAD2DEG:oi,generateUUID:bn,clamp:ke,euclideanModulo:Ir,mapLinear:Va,inverseLerp:za,lerp:ai,damp:Wa,pingpong:Ya,smoothstep:Xa,smootherstep:Ja,randInt:qa,randFloat:Za,randFloatSpread:Ka,seededRandom:ja,degToRad:$a,radToDeg:eo,isPowerOfTwo:to,ceilPowerOfTwo:no,floorPowerOfTwo:ia,setQuaternionFromProperEuler:io,normalize:sa,denormalize:ra},Nr=class Nr{constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("THREE.Vector2: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){const t=this.x,n=this.y,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6],this.y=r[1]*t+r[4]*n+r[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=ke(this.x,e.x,t.x),this.y=ke(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=ke(this.x,e,t),this.y=ke(this.y,e,t),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(ke(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const n=this.dot(e)/t;return Math.acos(ke(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){const n=Math.cos(t),r=Math.sin(t),s=this.x-e.x,a=this.y-e.y;return this.x=s*n-a*r+e.x,this.y=s*r+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}};Nr.prototype.isVector2=!0;let We=Nr;class Zt{constructor(e=0,t=0,n=0,r=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=r}static slerpFlat(e,t,n,r,s,a,o){let l=n[r+0],c=n[r+1],u=n[r+2],A=n[r+3],h=s[a+0],p=s[a+1],_=s[a+2],E=s[a+3];if(A!==E||l!==h||c!==p||u!==_){let d=l*h+c*p+u*_+A*E;d<0&&(h=-h,p=-p,_=-_,E=-E,d=-d);let f=1-o;if(d<.9995){const x=Math.acos(d),T=Math.sin(x);f=Math.sin(f*x)/T,o=Math.sin(o*x)/T,l=l*f+h*o,c=c*f+p*o,u=u*f+_*o,A=A*f+E*o}else{l=l*f+h*o,c=c*f+p*o,u=u*f+_*o,A=A*f+E*o;const x=1/Math.sqrt(l*l+c*c+u*u+A*A);l*=x,c*=x,u*=x,A*=x}}e[t]=l,e[t+1]=c,e[t+2]=u,e[t+3]=A}static multiplyQuaternionsFlat(e,t,n,r,s,a){const o=n[r],l=n[r+1],c=n[r+2],u=n[r+3],A=s[a],h=s[a+1],p=s[a+2],_=s[a+3];return e[t]=o*_+u*A+l*p-c*h,e[t+1]=l*_+u*h+c*A-o*p,e[t+2]=c*_+u*p+o*h-l*A,e[t+3]=u*_-o*A-l*h-c*p,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,r){return this._x=e,this._y=t,this._z=n,this._w=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){const n=e._x,r=e._y,s=e._z,a=e._order,o=Math.cos,l=Math.sin,c=o(n/2),u=o(r/2),A=o(s/2),h=l(n/2),p=l(r/2),_=l(s/2);switch(a){case"XYZ":this._x=h*u*A+c*p*_,this._y=c*p*A-h*u*_,this._z=c*u*_+h*p*A,this._w=c*u*A-h*p*_;break;case"YXZ":this._x=h*u*A+c*p*_,this._y=c*p*A-h*u*_,this._z=c*u*_-h*p*A,this._w=c*u*A+h*p*_;break;case"ZXY":this._x=h*u*A-c*p*_,this._y=c*p*A+h*u*_,this._z=c*u*_+h*p*A,this._w=c*u*A-h*p*_;break;case"ZYX":this._x=h*u*A-c*p*_,this._y=c*p*A+h*u*_,this._z=c*u*_-h*p*A,this._w=c*u*A+h*p*_;break;case"YZX":this._x=h*u*A+c*p*_,this._y=c*p*A+h*u*_,this._z=c*u*_-h*p*A,this._w=c*u*A-h*p*_;break;case"XZY":this._x=h*u*A-c*p*_,this._y=c*p*A-h*u*_,this._z=c*u*_+h*p*A,this._w=c*u*A+h*p*_;break;default:be("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){const n=t/2,r=Math.sin(n);return this._x=e.x*r,this._y=e.y*r,this._z=e.z*r,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){const t=e.elements,n=t[0],r=t[4],s=t[8],a=t[1],o=t[5],l=t[9],c=t[2],u=t[6],A=t[10],h=n+o+A;if(h>0){const p=.5/Math.sqrt(h+1);this._w=.25/p,this._x=(u-l)*p,this._y=(s-c)*p,this._z=(a-r)*p}else if(n>o&&n>A){const p=2*Math.sqrt(1+n-o-A);this._w=(u-l)/p,this._x=.25*p,this._y=(r+a)/p,this._z=(s+c)/p}else if(o>A){const p=2*Math.sqrt(1+o-n-A);this._w=(s-c)/p,this._x=(r+a)/p,this._y=.25*p,this._z=(l+u)/p}else{const p=2*Math.sqrt(1+A-n-o);this._w=(a-r)/p,this._x=(s+c)/p,this._y=(l+u)/p,this._z=.25*p}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(ke(this.dot(e),-1,1)))}rotateTowards(e,t){const n=this.angleTo(e);if(n===0)return this;const r=Math.min(1,t/n);return this.slerp(e,r),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){const n=e._x,r=e._y,s=e._z,a=e._w,o=t._x,l=t._y,c=t._z,u=t._w;return this._x=n*u+a*o+r*c-s*l,this._y=r*u+a*l+s*o-n*c,this._z=s*u+a*c+n*l-r*o,this._w=a*u-n*o-r*l-s*c,this._onChangeCallback(),this}slerp(e,t){let n=e._x,r=e._y,s=e._z,a=e._w,o=this.dot(e);o<0&&(n=-n,r=-r,s=-s,a=-a,o=-o);let l=1-t;if(o<.9995){const c=Math.acos(o),u=Math.sin(c);l=Math.sin(l*c)/u,t=Math.sin(t*c)/u,this._x=this._x*l+n*t,this._y=this._y*l+r*t,this._z=this._z*l+s*t,this._w=this._w*l+a*t,this._onChangeCallback()}else this._x=this._x*l+n*t,this._y=this._y*l+r*t,this._z=this._z*l+s*t,this._w=this._w*l+a*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){const e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),r=Math.sqrt(1-n),s=Math.sqrt(n);return this.set(r*Math.sin(e),r*Math.cos(e),s*Math.sin(t),s*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}const Qr=class Qr{constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("THREE.Vector3: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(is.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(is.setFromAxisAngle(e,t))}applyMatrix3(e){const t=this.x,n=this.y,r=this.z,s=e.elements;return this.x=s[0]*t+s[3]*n+s[6]*r,this.y=s[1]*t+s[4]*n+s[7]*r,this.z=s[2]*t+s[5]*n+s[8]*r,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){const t=this.x,n=this.y,r=this.z,s=e.elements,a=1/(s[3]*t+s[7]*n+s[11]*r+s[15]);return this.x=(s[0]*t+s[4]*n+s[8]*r+s[12])*a,this.y=(s[1]*t+s[5]*n+s[9]*r+s[13])*a,this.z=(s[2]*t+s[6]*n+s[10]*r+s[14])*a,this}applyQuaternion(e){const t=this.x,n=this.y,r=this.z,s=e.x,a=e.y,o=e.z,l=e.w,c=2*(a*r-o*n),u=2*(o*t-s*r),A=2*(s*n-a*t);return this.x=t+l*c+a*A-o*u,this.y=n+l*u+o*c-s*A,this.z=r+l*A+s*u-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){const t=this.x,n=this.y,r=this.z,s=e.elements;return this.x=s[0]*t+s[4]*n+s[8]*r,this.y=s[1]*t+s[5]*n+s[9]*r,this.z=s[2]*t+s[6]*n+s[10]*r,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=ke(this.x,e.x,t.x),this.y=ke(this.y,e.y,t.y),this.z=ke(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=ke(this.x,e,t),this.y=ke(this.y,e,t),this.z=ke(this.z,e,t),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(ke(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){const n=e.x,r=e.y,s=e.z,a=t.x,o=t.y,l=t.z;return this.x=r*l-s*o,this.y=s*a-n*l,this.z=n*o-r*a,this}projectOnVector(e){const t=e.lengthSq();if(t===0)return this.set(0,0,0);const n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return nr.copy(this).projectOnVector(e),this.sub(nr)}reflect(e){return this.sub(nr.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const n=this.dot(e)/t;return Math.acos(ke(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,n=this.y-e.y,r=this.z-e.z;return t*t+n*n+r*r}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){const r=Math.sin(t)*e;return this.x=r*Math.sin(n),this.y=Math.cos(t)*e,this.z=r*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){const t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),r=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=r,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}};Qr.prototype.isVector3=!0;let k=Qr;const nr=new k,is=new Zt,Gr=class Gr{constructor(e,t,n,r,s,a,o,l,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,r,s,a,o,l,c)}set(e,t,n,r,s,a,o,l,c){const u=this.elements;return u[0]=e,u[1]=r,u[2]=o,u[3]=t,u[4]=s,u[5]=l,u[6]=n,u[7]=a,u[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){const t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){const t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const n=e.elements,r=t.elements,s=this.elements,a=n[0],o=n[3],l=n[6],c=n[1],u=n[4],A=n[7],h=n[2],p=n[5],_=n[8],E=r[0],d=r[3],f=r[6],x=r[1],T=r[4],B=r[7],C=r[2],S=r[5],g=r[8];return s[0]=a*E+o*x+l*C,s[3]=a*d+o*T+l*S,s[6]=a*f+o*B+l*g,s[1]=c*E+u*x+A*C,s[4]=c*d+u*T+A*S,s[7]=c*f+u*B+A*g,s[2]=h*E+p*x+_*C,s[5]=h*d+p*T+_*S,s[8]=h*f+p*B+_*g,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){const e=this.elements,t=e[0],n=e[1],r=e[2],s=e[3],a=e[4],o=e[5],l=e[6],c=e[7],u=e[8];return t*a*u-t*o*c-n*s*u+n*o*l+r*s*c-r*a*l}invert(){const e=this.elements,t=e[0],n=e[1],r=e[2],s=e[3],a=e[4],o=e[5],l=e[6],c=e[7],u=e[8],A=u*a-o*c,h=o*l-u*s,p=c*s-a*l,_=t*A+n*h+r*p;if(_===0)return this.set(0,0,0,0,0,0,0,0,0);const E=1/_;return e[0]=A*E,e[1]=(r*c-u*n)*E,e[2]=(o*n-r*a)*E,e[3]=h*E,e[4]=(u*t-r*l)*E,e[5]=(r*s-o*t)*E,e[6]=p*E,e[7]=(n*l-c*t)*E,e[8]=(a*t-n*s)*E,this}transpose(){let e;const t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){const t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,r,s,a,o){const l=Math.cos(s),c=Math.sin(s);return this.set(n*l,n*c,-n*(l*a+c*o)+a+e,-r*c,r*l,-r*(-c*a+l*o)+o+t,0,0,1),this}scale(e,t){return Oi("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(ir.makeScale(e,t)),this}rotate(e){return Oi("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(ir.makeRotation(-e)),this}translate(e,t){return Oi("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(ir.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){const t=this.elements,n=e.elements;for(let r=0;r<9;r++)if(t[r]!==n[r])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){const n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}};Gr.prototype.isMatrix3=!0;let Fe=Gr;const ir=new Fe,rs=new Fe().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),ss=new Fe().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function ro(){const i={enabled:!0,workingColorSpace:zi,spaces:{},convert:function(r,s,a){return this.enabled===!1||s===a||!s||!a||(this.spaces[s].transfer===$e&&(r.r=an(r.r),r.g=an(r.g),r.b=an(r.b)),this.spaces[s].primaries!==this.spaces[a].primaries&&(r.applyMatrix3(this.spaces[s].toXYZ),r.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===$e&&(r.r=zn(r.r),r.g=zn(r.g),r.b=zn(r.b))),r},workingToColorSpace:function(r,s){return this.convert(r,this.workingColorSpace,s)},colorSpaceToWorking:function(r,s){return this.convert(r,s,this.workingColorSpace)},getPrimaries:function(r){return this.spaces[r].primaries},getTransfer:function(r){return r===""?Wi:this.spaces[r].transfer},getToneMappingMode:function(r){return this.spaces[r].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(r,s=this.workingColorSpace){return r.fromArray(this.spaces[s].luminanceCoefficients)},define:function(r){Object.assign(this.spaces,r)},_getMatrix:function(r,s,a){return r.copy(this.spaces[a].fromXYZ).multiply(this.spaces[s].toXYZ)},_getDrawingBufferColorSpace:function(r){return this.spaces[r].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(r=this.workingColorSpace){return this.spaces[r].workingColorSpaceConfig.unpackColorSpace}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[zi]:{primaries:e,whitePoint:n,transfer:Wi,toXYZ:rs,fromXYZ:ss,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:Qt},outputColorSpaceConfig:{drawingBufferColorSpace:Qt}},[Qt]:{primaries:e,whitePoint:n,transfer:$e,toXYZ:rs,fromXYZ:ss,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:Qt}}}),i}const Ve=ro();function an(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function zn(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}let In;class so{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{In===void 0&&(In=Yi("canvas")),In.width=e.width,In.height=e.height;const r=In.getContext("2d");e instanceof ImageData?r.putImageData(e,0,0):r.drawImage(e,0,0,e.width,e.height),n=In}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){const t=Yi("canvas");t.width=e.width,t.height=e.height;const n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);const r=n.getImageData(0,0,e.width,e.height),s=r.data;for(let a=0;a<s.length;a++)s[a]=an(s[a]/255)*255;return n.putImageData(r,0,0),t}else if(e.data){const t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(an(t[n]/255)*255):t[n]=an(t[n]);return{data:t,width:e.width,height:e.height}}else return be("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}}let ao=0;class Dr{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:ao++}),this.uuid=bn(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){const t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<"u"&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t!==null?e.set(t.width||0,t.height||0,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];const n={uuid:this.uuid,url:""},r=this.data;if(r!==null){let s;if(Array.isArray(r)){s=[];for(let a=0,o=r.length;a<o;a++)r[a].isDataTexture?s.push(rr(r[a].image)):s.push(rr(r[a]))}else s=rr(r);n.url=s}return t||(e.images[this.uuid]=n),n}}function rr(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?so.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(be("Texture: Unable to serialize Texture."),{})}let oo=0;const sr=new k;class Tt extends Tn{constructor(e=Tt.DEFAULT_IMAGE,t=Tt.DEFAULT_MAPPING,n=1001,r=1001,s=1006,a=1008,o=1023,l=1009,c=Tt.DEFAULT_ANISOTROPY,u=""){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:oo++}),this.uuid=bn(),this.name="",this.source=new Dr(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=r,this.magFilter=s,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new We(0,0),this.repeat=new We(1,1),this.center=new We(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Fe,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(sr).x}get height(){return this.source.getSize(sr).y}get depth(){return this.source.getSize(sr).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(const t in e){const n=e[t];if(n===void 0){be(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}const r=this[t];if(r===void 0){be(`Texture.setValues(): property '${t}' does not exist.`);continue}r&&n&&r.isVector2&&n.isVector2||r&&n&&r.isVector3&&n.isVector3||r&&n&&r.isMatrix3&&n.isMatrix3?r.copy(n):this[t]=n}}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];const n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==300)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case 1e3:e.x=e.x-Math.floor(e.x);break;case 1001:e.x=e.x<0?0:1;break;case 1002:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case 1e3:e.y=e.y-Math.floor(e.y);break;case 1001:e.y=e.y<0?0:1;break;case 1002:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}}Tt.DEFAULT_IMAGE=null;Tt.DEFAULT_MAPPING=300;Tt.DEFAULT_ANISOTROPY=1;const Or=class Or{constructor(e=0,t=0,n=0,r=1){this.x=e,this.y=t,this.z=n,this.w=r}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,r){return this.x=e,this.y=t,this.z=n,this.w=r,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("THREE.Vector4: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){const t=this.x,n=this.y,r=this.z,s=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*r+a[12]*s,this.y=a[1]*t+a[5]*n+a[9]*r+a[13]*s,this.z=a[2]*t+a[6]*n+a[10]*r+a[14]*s,this.w=a[3]*t+a[7]*n+a[11]*r+a[15]*s,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);const t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,r,s;const l=e.elements,c=l[0],u=l[4],A=l[8],h=l[1],p=l[5],_=l[9],E=l[2],d=l[6],f=l[10];if(Math.abs(u-h)<.01&&Math.abs(A-E)<.01&&Math.abs(_-d)<.01){if(Math.abs(u+h)<.1&&Math.abs(A+E)<.1&&Math.abs(_+d)<.1&&Math.abs(c+p+f-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;const T=(c+1)/2,B=(p+1)/2,C=(f+1)/2,S=(u+h)/4,g=(A+E)/4,v=(_+d)/4;return T>B&&T>C?T<.01?(n=0,r=.707106781,s=.707106781):(n=Math.sqrt(T),r=S/n,s=g/n):B>C?B<.01?(n=.707106781,r=0,s=.707106781):(r=Math.sqrt(B),n=S/r,s=v/r):C<.01?(n=.707106781,r=.707106781,s=0):(s=Math.sqrt(C),n=g/s,r=v/s),this.set(n,r,s,t),this}let x=Math.sqrt((d-_)*(d-_)+(A-E)*(A-E)+(h-u)*(h-u));return Math.abs(x)<.001&&(x=1),this.x=(d-_)/x,this.y=(A-E)/x,this.z=(h-u)/x,this.w=Math.acos((c+p+f-1)/2),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=ke(this.x,e.x,t.x),this.y=ke(this.y,e.y,t.y),this.z=ke(this.z,e.z,t.z),this.w=ke(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=ke(this.x,e,t),this.y=ke(this.y,e,t),this.z=ke(this.z,e,t),this.w=ke(this.w,e,t),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(ke(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};Or.prototype.isVector4=!0;let et=Or;class lo extends Tn{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:1006,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new et(0,0,e,t),this.scissorTest=!1,this.viewport=new et(0,0,e,t),this.textures=[];const r=n.count;for(let s=0;s<r;s++)this.textures[s]=new Tt({width:e,height:t,depth:n.depth}),this.textures[s].isRenderTargetTexture=!0,this.textures[s].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(e={}){const t={minFilter:1006,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let r=0,s=this.textures.length;r<s;r++)this.textures[r].image.width=e,this.textures[r].image.height=t,this.textures[r].image.depth=n,this.textures[r].isData3DTexture!==!0&&(this.textures[r].isArrayTexture=this.textures[r].image.depth>1);this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;const r=Object.assign({},e.textures[t].image);this.textures[t].source=new Dr(r)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null)if(e.depthTexture.renderTarget===e){const t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture;else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}}class Kt extends lo{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}}class aa extends Tt{constructor(e=null,t=1,n=1,r=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=1003,this.minFilter=1003,this.wrapR=1001,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}}class co extends Tt{constructor(e=null,t=1,n=1,r=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=1003,this.minFilter=1003,this.wrapR=1001,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}}const qi=class qi{constructor(e,t,n,r,s,a,o,l,c,u,A,h,p,_,E,d){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,r,s,a,o,l,c,u,A,h,p,_,E,d)}set(e,t,n,r,s,a,o,l,c,u,A,h,p,_,E,d){const f=this.elements;return f[0]=e,f[4]=t,f[8]=n,f[12]=r,f[1]=s,f[5]=a,f[9]=o,f[13]=l,f[2]=c,f[6]=u,f[10]=A,f[14]=h,f[3]=p,f[7]=_,f[11]=E,f[15]=d,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new qi().fromArray(this.elements)}copy(e){const t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){const t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){const t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),n.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();const t=this.elements,n=e.elements,r=1/Rn.setFromMatrixColumn(e,0).length(),s=1/Rn.setFromMatrixColumn(e,1).length(),a=1/Rn.setFromMatrixColumn(e,2).length();return t[0]=n[0]*r,t[1]=n[1]*r,t[2]=n[2]*r,t[3]=0,t[4]=n[4]*s,t[5]=n[5]*s,t[6]=n[6]*s,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){const t=this.elements,n=e.x,r=e.y,s=e.z,a=Math.cos(n),o=Math.sin(n),l=Math.cos(r),c=Math.sin(r),u=Math.cos(s),A=Math.sin(s);if(e.order==="XYZ"){const h=a*u,p=a*A,_=o*u,E=o*A;t[0]=l*u,t[4]=-l*A,t[8]=c,t[1]=p+_*c,t[5]=h-E*c,t[9]=-o*l,t[2]=E-h*c,t[6]=_+p*c,t[10]=a*l}else if(e.order==="YXZ"){const h=l*u,p=l*A,_=c*u,E=c*A;t[0]=h+E*o,t[4]=_*o-p,t[8]=a*c,t[1]=a*A,t[5]=a*u,t[9]=-o,t[2]=p*o-_,t[6]=E+h*o,t[10]=a*l}else if(e.order==="ZXY"){const h=l*u,p=l*A,_=c*u,E=c*A;t[0]=h-E*o,t[4]=-a*A,t[8]=_+p*o,t[1]=p+_*o,t[5]=a*u,t[9]=E-h*o,t[2]=-a*c,t[6]=o,t[10]=a*l}else if(e.order==="ZYX"){const h=a*u,p=a*A,_=o*u,E=o*A;t[0]=l*u,t[4]=_*c-p,t[8]=h*c+E,t[1]=l*A,t[5]=E*c+h,t[9]=p*c-_,t[2]=-c,t[6]=o*l,t[10]=a*l}else if(e.order==="YZX"){const h=a*l,p=a*c,_=o*l,E=o*c;t[0]=l*u,t[4]=E-h*A,t[8]=_*A+p,t[1]=A,t[5]=a*u,t[9]=-o*u,t[2]=-c*u,t[6]=p*A+_,t[10]=h-E*A}else if(e.order==="XZY"){const h=a*l,p=a*c,_=o*l,E=o*c;t[0]=l*u,t[4]=-A,t[8]=c*u,t[1]=h*A+E,t[5]=a*u,t[9]=p*A-_,t[2]=_*A-p,t[6]=o*u,t[10]=E*A+h}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(uo,e,fo)}lookAt(e,t,n){const r=this.elements;return Rt.subVectors(e,t),Rt.lengthSq()===0&&(Rt.z=1),Rt.normalize(),un.crossVectors(n,Rt),un.lengthSq()===0&&(Math.abs(n.z)===1?Rt.x+=1e-4:Rt.z+=1e-4,Rt.normalize(),un.crossVectors(n,Rt)),un.normalize(),Ai.crossVectors(Rt,un),r[0]=un.x,r[4]=Ai.x,r[8]=Rt.x,r[1]=un.y,r[5]=Ai.y,r[9]=Rt.y,r[2]=un.z,r[6]=Ai.z,r[10]=Rt.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const n=e.elements,r=t.elements,s=this.elements,a=n[0],o=n[4],l=n[8],c=n[12],u=n[1],A=n[5],h=n[9],p=n[13],_=n[2],E=n[6],d=n[10],f=n[14],x=n[3],T=n[7],B=n[11],C=n[15],S=r[0],g=r[4],v=r[8],L=r[12],R=r[1],F=r[5],G=r[9],Q=r[13],y=r[2],H=r[6],J=r[10],O=r[14],$=r[3],z=r[7],j=r[11],ee=r[15];return s[0]=a*S+o*R+l*y+c*$,s[4]=a*g+o*F+l*H+c*z,s[8]=a*v+o*G+l*J+c*j,s[12]=a*L+o*Q+l*O+c*ee,s[1]=u*S+A*R+h*y+p*$,s[5]=u*g+A*F+h*H+p*z,s[9]=u*v+A*G+h*J+p*j,s[13]=u*L+A*Q+h*O+p*ee,s[2]=_*S+E*R+d*y+f*$,s[6]=_*g+E*F+d*H+f*z,s[10]=_*v+E*G+d*J+f*j,s[14]=_*L+E*Q+d*O+f*ee,s[3]=x*S+T*R+B*y+C*$,s[7]=x*g+T*F+B*H+C*z,s[11]=x*v+T*G+B*J+C*j,s[15]=x*L+T*Q+B*O+C*ee,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){const e=this.elements,t=e[0],n=e[4],r=e[8],s=e[12],a=e[1],o=e[5],l=e[9],c=e[13],u=e[2],A=e[6],h=e[10],p=e[14],_=e[3],E=e[7],d=e[11],f=e[15],x=l*p-c*h,T=o*p-c*A,B=o*h-l*A,C=a*p-c*u,S=a*h-l*u,g=a*A-o*u;return t*(E*x-d*T+f*B)-n*(_*x-d*C+f*S)+r*(_*T-E*C+f*g)-s*(_*B-E*S+d*g)}determinantAffine(){const e=this.elements,t=e[0],n=e[4],r=e[8],s=e[1],a=e[5],o=e[9],l=e[2],c=e[6],u=e[10];return t*(a*u-o*c)-n*(s*u-o*l)+r*(s*c-a*l)}transpose(){const e=this.elements;let t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){const r=this.elements;return e.isVector3?(r[12]=e.x,r[13]=e.y,r[14]=e.z):(r[12]=e,r[13]=t,r[14]=n),this}invert(){const e=this.elements,t=e[0],n=e[1],r=e[2],s=e[3],a=e[4],o=e[5],l=e[6],c=e[7],u=e[8],A=e[9],h=e[10],p=e[11],_=e[12],E=e[13],d=e[14],f=e[15],x=t*o-n*a,T=t*l-r*a,B=t*c-s*a,C=n*l-r*o,S=n*c-s*o,g=r*c-s*l,v=u*E-A*_,L=u*d-h*_,R=u*f-p*_,F=A*d-h*E,G=A*f-p*E,Q=h*f-p*d,y=x*Q-T*G+B*F+C*R-S*L+g*v;if(y===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const H=1/y;return e[0]=(o*Q-l*G+c*F)*H,e[1]=(r*G-n*Q-s*F)*H,e[2]=(E*g-d*S+f*C)*H,e[3]=(h*S-A*g-p*C)*H,e[4]=(l*R-a*Q-c*L)*H,e[5]=(t*Q-r*R+s*L)*H,e[6]=(d*B-_*g-f*T)*H,e[7]=(u*g-h*B+p*T)*H,e[8]=(a*G-o*R+c*v)*H,e[9]=(n*R-t*G-s*v)*H,e[10]=(_*S-E*B+f*x)*H,e[11]=(A*B-u*S-p*x)*H,e[12]=(o*L-a*F-l*v)*H,e[13]=(t*F-n*L+r*v)*H,e[14]=(E*T-_*C-d*x)*H,e[15]=(u*C-A*T+h*x)*H,this}scale(e){const t=this.elements,n=e.x,r=e.y,s=e.z;return t[0]*=n,t[4]*=r,t[8]*=s,t[1]*=n,t[5]*=r,t[9]*=s,t[2]*=n,t[6]*=r,t[10]*=s,t[3]*=n,t[7]*=r,t[11]*=s,this}getMaxScaleOnAxis(){const e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],r=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,r))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){const t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){const n=Math.cos(t),r=Math.sin(t),s=1-n,a=e.x,o=e.y,l=e.z,c=s*a,u=s*o;return this.set(c*a+n,c*o-r*l,c*l+r*o,0,c*o+r*l,u*o+n,u*l-r*a,0,c*l-r*o,u*l+r*a,s*l*l+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,r,s,a){return this.set(1,n,s,0,e,1,a,0,t,r,1,0,0,0,0,1),this}compose(e,t,n){const r=this.elements,s=t._x,a=t._y,o=t._z,l=t._w,c=s+s,u=a+a,A=o+o,h=s*c,p=s*u,_=s*A,E=a*u,d=a*A,f=o*A,x=l*c,T=l*u,B=l*A,C=n.x,S=n.y,g=n.z;return r[0]=(1-(E+f))*C,r[1]=(p+B)*C,r[2]=(_-T)*C,r[3]=0,r[4]=(p-B)*S,r[5]=(1-(h+f))*S,r[6]=(d+x)*S,r[7]=0,r[8]=(_+T)*g,r[9]=(d-x)*g,r[10]=(1-(h+E))*g,r[11]=0,r[12]=e.x,r[13]=e.y,r[14]=e.z,r[15]=1,this}decompose(e,t,n){const r=this.elements;e.x=r[12],e.y=r[13],e.z=r[14];const s=this.determinantAffine();if(s===0)return n.set(1,1,1),t.identity(),this;let a=Rn.set(r[0],r[1],r[2]).length();const o=Rn.set(r[4],r[5],r[6]).length(),l=Rn.set(r[8],r[9],r[10]).length();s<0&&(a=-a),Ht.copy(this);const c=1/a,u=1/o,A=1/l;return Ht.elements[0]*=c,Ht.elements[1]*=c,Ht.elements[2]*=c,Ht.elements[4]*=u,Ht.elements[5]*=u,Ht.elements[6]*=u,Ht.elements[8]*=A,Ht.elements[9]*=A,Ht.elements[10]*=A,t.setFromRotationMatrix(Ht),n.x=a,n.y=o,n.z=l,this}makePerspective(e,t,n,r,s,a,o=2e3,l=!1){const c=this.elements,u=2*s/(t-e),A=2*s/(n-r),h=(t+e)/(t-e),p=(n+r)/(n-r);let _,E;if(l)_=s/(a-s),E=a*s/(a-s);else if(o===2e3)_=-(a+s)/(a-s),E=-2*a*s/(a-s);else if(o===2001)_=-a/(a-s),E=-a*s/(a-s);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=u,c[4]=0,c[8]=h,c[12]=0,c[1]=0,c[5]=A,c[9]=p,c[13]=0,c[2]=0,c[6]=0,c[10]=_,c[14]=E,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,r,s,a,o=2e3,l=!1){const c=this.elements,u=2/(t-e),A=2/(n-r),h=-(t+e)/(t-e),p=-(n+r)/(n-r);let _,E;if(l)_=1/(a-s),E=a/(a-s);else if(o===2e3)_=-2/(a-s),E=-(a+s)/(a-s);else if(o===2001)_=-1/(a-s),E=-s/(a-s);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=u,c[4]=0,c[8]=0,c[12]=h,c[1]=0,c[5]=A,c[9]=0,c[13]=p,c[2]=0,c[6]=0,c[10]=_,c[14]=E,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){const t=this.elements,n=e.elements;for(let r=0;r<16;r++)if(t[r]!==n[r])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){const n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}};qi.prototype.isMatrix4=!0;let ze=qi;const Rn=new k,Ht=new ze,uo=new k(0,0,0),fo=new k(1,1,1),un=new k,Ai=new k,Rt=new k,as=new ze,os=new Zt;class gn{constructor(e=0,t=0,n=0,r=gn.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=r}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,r=this._order){return this._x=e,this._y=t,this._z=n,this._order=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){const r=e.elements,s=r[0],a=r[4],o=r[8],l=r[1],c=r[5],u=r[9],A=r[2],h=r[6],p=r[10];switch(t){case"XYZ":this._y=Math.asin(ke(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-u,p),this._z=Math.atan2(-a,s)):(this._x=Math.atan2(h,c),this._z=0);break;case"YXZ":this._x=Math.asin(-ke(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(o,p),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-A,s),this._z=0);break;case"ZXY":this._x=Math.asin(ke(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(-A,p),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,s));break;case"ZYX":this._y=Math.asin(-ke(A,-1,1)),Math.abs(A)<.9999999?(this._x=Math.atan2(h,p),this._z=Math.atan2(l,s)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(ke(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-u,c),this._y=Math.atan2(-A,s)):(this._x=0,this._y=Math.atan2(o,p));break;case"XZY":this._z=Math.asin(-ke(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(h,c),this._y=Math.atan2(o,s)):(this._x=Math.atan2(-u,p),this._y=0);break;default:be("Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return as.makeRotationFromQuaternion(e),this.setFromRotationMatrix(as,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return os.setFromEuler(this),this.setFromQuaternion(os,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}gn.DEFAULT_ORDER="XYZ";class oa{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}}let ho=0;const ls=new k,Dn=new Zt,en=new ze,gi=new k,qn=new k,po=new k,Ao=new Zt,cs=new k(1,0,0),us=new k(0,1,0),fs=new k(0,0,1),hs={type:"added"},go={type:"removed"},Fn={type:"childadded",child:null},ar={type:"childremoved",child:null};class Et extends Tn{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:ho++}),this.uuid=bn(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=Et.DEFAULT_UP.clone();const e=new k,t=new gn,n=new Zt,r=new k(1,1,1);function s(){n.setFromEuler(t,!1)}function a(){t.setFromQuaternion(n,void 0,!1)}t._onChange(s),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:r},modelViewMatrix:{value:new ze},normalMatrix:{value:new Fe}}),this.matrix=new ze,this.matrixWorld=new ze,this.matrixAutoUpdate=Et.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=Et.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new oa,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return Dn.setFromAxisAngle(e,t),this.quaternion.multiply(Dn),this}rotateOnWorldAxis(e,t){return Dn.setFromAxisAngle(e,t),this.quaternion.premultiply(Dn),this}rotateX(e){return this.rotateOnAxis(cs,e)}rotateY(e){return this.rotateOnAxis(us,e)}rotateZ(e){return this.rotateOnAxis(fs,e)}translateOnAxis(e,t){return ls.copy(e).applyQuaternion(this.quaternion),this.position.add(ls.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(cs,e)}translateY(e){return this.translateOnAxis(us,e)}translateZ(e){return this.translateOnAxis(fs,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(en.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?gi.copy(e):gi.set(e,t,n);const r=this.parent;this.updateWorldMatrix(!0,!1),qn.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?en.lookAt(qn,gi,this.up):en.lookAt(gi,qn,this.up),this.quaternion.setFromRotationMatrix(en),r&&(en.extractRotation(r.matrixWorld),Dn.setFromRotationMatrix(en),this.quaternion.premultiply(Dn.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(Ze("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(hs),Fn.child=e,this.dispatchEvent(Fn),Fn.child=null):Ze("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}const t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(go),ar.child=e,this.dispatchEvent(ar),ar.child=null),this}removeFromParent(){const e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),en.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),en.multiply(e.parent.matrixWorld)),e.applyMatrix4(en),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(hs),Fn.child=e,this.dispatchEvent(Fn),Fn.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,r=this.children.length;n<r;n++){const a=this.children[n].getObjectByProperty(e,t);if(a!==void 0)return a}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);const r=this.children;for(let s=0,a=r.length;s<a;s++)r[s].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(qn,e,po),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(qn,Ao,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);const t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);const t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);const t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverseVisible(e)}traverseAncestors(e){const t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);const e=this.pivot;if(e!==null){const t=e.x,n=e.y,r=e.z,s=this.matrix.elements;s[12]+=t-s[0]*t-s[4]*n-s[8]*r,s[13]+=n-s[1]*t-s[5]*n-s[9]*r,s[14]+=r-s[2]*t-s[6]*n-s[10]*r}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);const t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t,n=!1){const r=this.parent;if(e===!0&&r!==null&&r.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),t===!0){const s=this.children;for(let a=0,o=s.length;a<o;a++)s[a].updateWorldMatrix(!1,!0,n)}}toJSON(e){const t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});const r={};r.uuid=this.uuid,r.type=this.type,r.name=this.name,r.castShadow=this.castShadow,r.receiveShadow=this.receiveShadow,r.visible=this.visible,r.frustumCulled=this.frustumCulled,r.renderOrder=this.renderOrder,r.static=this.static,r.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(r.userData=this.userData),r.layers=this.layers.mask,r.matrix=this.matrix.toArray(),r.up=this.up.toArray(),this.pivot!==null&&(r.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(r.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(r.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(r.type="InstancedMesh",r.count=this.count,r.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(r.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(r.type="BatchedMesh",r.perObjectFrustumCulled=this.perObjectFrustumCulled,r.sortObjects=this.sortObjects,r.drawRanges=this._drawRanges,r.reservedRanges=this._reservedRanges,r.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),r.instanceInfo=this._instanceInfo.map(o=>({...o})),r.availableInstanceIds=this._availableInstanceIds.slice(),r.availableGeometryIds=this._availableGeometryIds.slice(),r.nextIndexStart=this._nextIndexStart,r.nextVertexStart=this._nextVertexStart,r.geometryCount=this._geometryCount,r.maxInstanceCount=this._maxInstanceCount,r.maxVertexCount=this._maxVertexCount,r.maxIndexCount=this._maxIndexCount,r.geometryInitialized=this._geometryInitialized,r.matricesTexture=this._matricesTexture.toJSON(e),r.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(r.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(r.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(r.boundingBox=this.boundingBox.toJSON()));function s(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(e)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?r.background=this.background.toJSON():this.background.isTexture&&(r.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(r.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){r.geometry=s(e.geometries,this.geometry);const o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){const l=o.shapes;if(Array.isArray(l))for(let c=0,u=l.length;c<u;c++){const A=l[c];s(e.shapes,A)}else s(e.shapes,l)}}if(this.isSkinnedMesh&&(r.bindMode=this.bindMode,r.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(s(e.skeletons,this.skeleton),r.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(s(e.materials,this.material[l]));r.material=o}else r.material=s(e.materials,this.material);if(this.children.length>0){r.children=[];for(let o=0;o<this.children.length;o++)r.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){r.animations=[];for(let o=0;o<this.animations.length;o++){const l=this.animations[o];r.animations.push(s(e.animations,l))}}if(t){const o=a(e.geometries),l=a(e.materials),c=a(e.textures),u=a(e.images),A=a(e.shapes),h=a(e.skeletons),p=a(e.animations),_=a(e.nodes);o.length>0&&(n.geometries=o),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),u.length>0&&(n.images=u),A.length>0&&(n.shapes=A),h.length>0&&(n.skeletons=h),p.length>0&&(n.animations=p),_.length>0&&(n.nodes=_)}return n.object=r,n;function a(o){const l=[];for(const c in o){const u=o[c];delete u.metadata,l.push(u)}return l}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot!==null?e.pivot.clone():null,this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){const r=e.children[n];this.add(r.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}}Et.DEFAULT_UP=new k(0,1,0);Et.DEFAULT_MATRIX_AUTO_UPDATE=!0;Et.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;class mi extends Et{constructor(){super(),this.isGroup=!0,this.type="Group"}}const mo={type:"move"};class or{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new mi,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new mi,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new k,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new k),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new mi,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new k,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new k,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){const t=this._hand;if(t)for(const n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let r=null,s=null,a=null;const o=this._targetRay,l=this._grip,c=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(c&&e.hand){a=!0;for(const E of e.hand.values()){const d=t.getJointPose(E,n),f=this._getHandJoint(c,E);d!==null&&(f.matrix.fromArray(d.transform.matrix),f.matrix.decompose(f.position,f.quaternion,f.scale),f.matrixWorldNeedsUpdate=!0,f.jointRadius=d.radius),f.visible=d!==null}const u=c.joints["index-finger-tip"],A=c.joints["thumb-tip"],h=u.position.distanceTo(A.position),p=.02,_=.005;c.inputState.pinching&&h>p+_?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!c.inputState.pinching&&h<=p-_&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else l!==null&&e.gripSpace&&(s=t.getPose(e.gripSpace,n),s!==null&&(l.matrix.fromArray(s.transform.matrix),l.matrix.decompose(l.position,l.quaternion,l.scale),l.matrixWorldNeedsUpdate=!0,s.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(s.linearVelocity)):l.hasLinearVelocity=!1,s.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(s.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:e,target:this})));o!==null&&(r=t.getPose(e.targetRaySpace,n),r===null&&s!==null&&(r=s),r!==null&&(o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,r.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(r.linearVelocity)):o.hasLinearVelocity=!1,r.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(r.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(mo)))}return o!==null&&(o.visible=r!==null),l!==null&&(l.visible=s!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){const n=new mi;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}}const la={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},fn={h:0,s:0,l:0},_i={h:0,s:0,l:0};function lr(i,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?i+(e-i)*6*t:t<1/2?e:t<2/3?i+(e-i)*6*(2/3-t):i}class Ge{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){const r=e;r&&r.isColor?this.copy(r):typeof r=="number"?this.setHex(r):typeof r=="string"&&this.setStyle(r)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=Qt){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,Ve.colorSpaceToWorking(this,t),this}setRGB(e,t,n,r=Ve.workingColorSpace){return this.r=e,this.g=t,this.b=n,Ve.colorSpaceToWorking(this,r),this}setHSL(e,t,n,r=Ve.workingColorSpace){if(e=Ir(e,1),t=ke(t,0,1),n=ke(n,0,1),t===0)this.r=this.g=this.b=n;else{const s=n<=.5?n*(1+t):n+t-n*t,a=2*n-s;this.r=lr(a,s,e+1/3),this.g=lr(a,s,e),this.b=lr(a,s,e-1/3)}return Ve.colorSpaceToWorking(this,r),this}setStyle(e,t=Qt){function n(s){s!==void 0&&parseFloat(s)<1&&be("Color: Alpha component of "+e+" will be ignored.")}let r;if(r=/^(\w+)\(([^\)]*)\)/.exec(e)){let s;const a=r[1],o=r[2];switch(a){case"rgb":case"rgba":if(s=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(s[4]),this.setRGB(Math.min(255,parseInt(s[1],10))/255,Math.min(255,parseInt(s[2],10))/255,Math.min(255,parseInt(s[3],10))/255,t);if(s=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(s[4]),this.setRGB(Math.min(100,parseFloat(s[1]))/100,Math.min(100,parseFloat(s[2]))/100,Math.min(100,parseFloat(s[3]))/100,t);break;case"hsl":case"hsla":if(s=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(s[4]),this.setHSL(parseFloat(s[1])/360,parseFloat(s[2])/100,parseFloat(s[3])/100,t);break;default:be("Color: Unknown color model "+e)}}else if(r=/^\#([A-Fa-f\d]+)$/.exec(e)){const s=r[1],a=s.length;if(a===3)return this.setRGB(parseInt(s.charAt(0),16)/15,parseInt(s.charAt(1),16)/15,parseInt(s.charAt(2),16)/15,t);if(a===6)return this.setHex(parseInt(s,16),t);be("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=Qt){const n=la[e.toLowerCase()];return n!==void 0?this.setHex(n,t):be("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=an(e.r),this.g=an(e.g),this.b=an(e.b),this}copyLinearToSRGB(e){return this.r=zn(e.r),this.g=zn(e.g),this.b=zn(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=Qt){return Ve.workingToColorSpace(Ct.copy(this),e),Math.round(ke(Ct.r*255,0,255))*65536+Math.round(ke(Ct.g*255,0,255))*256+Math.round(ke(Ct.b*255,0,255))}getHexString(e=Qt){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=Ve.workingColorSpace){Ve.workingToColorSpace(Ct.copy(this),t);const n=Ct.r,r=Ct.g,s=Ct.b,a=Math.max(n,r,s),o=Math.min(n,r,s);let l,c;const u=(o+a)/2;if(o===a)l=0,c=0;else{const A=a-o;switch(c=u<=.5?A/(a+o):A/(2-a-o),a){case n:l=(r-s)/A+(r<s?6:0);break;case r:l=(s-n)/A+2;break;case s:l=(n-r)/A+4;break}l/=6}return e.h=l,e.s=c,e.l=u,e}getRGB(e,t=Ve.workingColorSpace){return Ve.workingToColorSpace(Ct.copy(this),t),e.r=Ct.r,e.g=Ct.g,e.b=Ct.b,e}getStyle(e=Qt){Ve.workingToColorSpace(Ct.copy(this),e);const t=Ct.r,n=Ct.g,r=Ct.b;return e!==Qt?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${r.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(r*255)})`}offsetHSL(e,t,n){return this.getHSL(fn),this.setHSL(fn.h+e,fn.s+t,fn.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(fn),e.getHSL(_i);const n=ai(fn.h,_i.h,t),r=ai(fn.s,_i.s,t),s=ai(fn.l,_i.l,t);return this.setHSL(n,r,s),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){const t=this.r,n=this.g,r=this.b,s=e.elements;return this.r=s[0]*t+s[3]*n+s[6]*r,this.g=s[1]*t+s[4]*n+s[7]*r,this.b=s[2]*t+s[5]*n+s[8]*r,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const Ct=new Ge;Ge.NAMES=la;class Yh extends Et{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new gn,this.environmentIntensity=1,this.environmentRotation=new gn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background!==null?e.background.clone():null,this.environment=e.environment!==null?e.environment.clone():null,this.fog=e.fog!==null?e.fog.clone():null,this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial!==null?e.overrideMaterial.clone():null,this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){const t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}}const kt=new k,tn=new k,cr=new k,nn=new k,Pn=new k,Un=new k,ds=new k,ur=new k,fr=new k,hr=new k,dr=new et,pr=new et,Ar=new et;class zt{constructor(e=new k,t=new k,n=new k){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,r){r.subVectors(n,t),kt.subVectors(e,t),r.cross(kt);const s=r.lengthSq();return s>0?r.multiplyScalar(1/Math.sqrt(s)):r.set(0,0,0)}static getBarycoord(e,t,n,r,s){kt.subVectors(r,t),tn.subVectors(n,t),cr.subVectors(e,t);const a=kt.dot(kt),o=kt.dot(tn),l=kt.dot(cr),c=tn.dot(tn),u=tn.dot(cr),A=a*c-o*o;if(A===0)return s.set(0,0,0),null;const h=1/A,p=(c*l-o*u)*h,_=(a*u-o*l)*h;return s.set(1-p-_,_,p)}static containsPoint(e,t,n,r){return this.getBarycoord(e,t,n,r,nn)===null?!1:nn.x>=0&&nn.y>=0&&nn.x+nn.y<=1}static getInterpolation(e,t,n,r,s,a,o,l){return this.getBarycoord(e,t,n,r,nn)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(s,nn.x),l.addScaledVector(a,nn.y),l.addScaledVector(o,nn.z),l)}static getInterpolatedAttribute(e,t,n,r,s,a){return dr.setScalar(0),pr.setScalar(0),Ar.setScalar(0),dr.fromBufferAttribute(e,t),pr.fromBufferAttribute(e,n),Ar.fromBufferAttribute(e,r),a.setScalar(0),a.addScaledVector(dr,s.x),a.addScaledVector(pr,s.y),a.addScaledVector(Ar,s.z),a}static isFrontFacing(e,t,n,r){return kt.subVectors(n,t),tn.subVectors(e,t),kt.cross(tn).dot(r)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,r){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[r]),this}setFromAttributeAndIndices(e,t,n,r){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,r),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return kt.subVectors(this.c,this.b),tn.subVectors(this.a,this.b),kt.cross(tn).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return zt.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return zt.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,r,s){return zt.getInterpolation(e,this.a,this.b,this.c,t,n,r,s)}containsPoint(e){return zt.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return zt.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){const n=this.a,r=this.b,s=this.c;let a,o;Pn.subVectors(r,n),Un.subVectors(s,n),ur.subVectors(e,n);const l=Pn.dot(ur),c=Un.dot(ur);if(l<=0&&c<=0)return t.copy(n);fr.subVectors(e,r);const u=Pn.dot(fr),A=Un.dot(fr);if(u>=0&&A<=u)return t.copy(r);const h=l*A-u*c;if(h<=0&&l>=0&&u<=0&&l-u>0)return a=l/(l-u),t.copy(n).addScaledVector(Pn,a);hr.subVectors(e,s);const p=Pn.dot(hr),_=Un.dot(hr);if(_>=0&&p<=_)return t.copy(s);const E=p*c-l*_;if(E<=0&&c>=0&&_<=0)return o=c/(c-_),t.copy(n).addScaledVector(Un,o);const d=u*_-p*A;if(d<=0&&A-u>=0&&p-_>=0)return ds.subVectors(s,r),o=(A-u)/(A-u+(p-_)),t.copy(r).addScaledVector(ds,o);const f=1/(d+E+h);return a=E*f,o=h*f,t.copy(n).addScaledVector(Pn,a).addScaledVector(Un,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}}class _n{constructor(e=new k(1/0,1/0,1/0),t=new k(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(Vt.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(Vt.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){const n=Vt.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);const n=e.geometry;if(n!==void 0){const s=n.getAttribute("position");if(t===!0&&s!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let a=0,o=s.count;a<o;a++)e.isMesh===!0?e.getVertexPosition(a,Vt):Vt.fromBufferAttribute(s,a),Vt.applyMatrix4(e.matrixWorld),this.expandByPoint(Vt);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),Mi.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Mi.copy(n.boundingBox)),Mi.applyMatrix4(e.matrixWorld),this.union(Mi)}const r=e.children;for(let s=0,a=r.length;s<a;s++)this.expandByObject(r[s],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,Vt),Vt.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(Zn),Ei.subVectors(this.max,Zn),Ln.subVectors(e.a,Zn),Nn.subVectors(e.b,Zn),Qn.subVectors(e.c,Zn),hn.subVectors(Nn,Ln),dn.subVectors(Qn,Nn),xn.subVectors(Ln,Qn);let t=[0,-hn.z,hn.y,0,-dn.z,dn.y,0,-xn.z,xn.y,hn.z,0,-hn.x,dn.z,0,-dn.x,xn.z,0,-xn.x,-hn.y,hn.x,0,-dn.y,dn.x,0,-xn.y,xn.x,0];return!gr(t,Ln,Nn,Qn,Ei)||(t=[1,0,0,0,1,0,0,0,1],!gr(t,Ln,Nn,Qn,Ei))?!1:(vi.crossVectors(hn,dn),t=[vi.x,vi.y,vi.z],gr(t,Ln,Nn,Qn,Ei))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,Vt).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(Vt).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(rn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),rn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),rn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),rn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),rn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),rn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),rn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),rn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(rn),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}}const rn=[new k,new k,new k,new k,new k,new k,new k,new k],Vt=new k,Mi=new _n,Ln=new k,Nn=new k,Qn=new k,hn=new k,dn=new k,xn=new k,Zn=new k,Ei=new k,vi=new k,Bn=new k;function gr(i,e,t,n,r){for(let s=0,a=i.length-3;s<=a;s+=3){Bn.fromArray(i,s);const o=r.x*Math.abs(Bn.x)+r.y*Math.abs(Bn.y)+r.z*Math.abs(Bn.z),l=e.dot(Bn),c=t.dot(Bn),u=n.dot(Bn);if(Math.max(-Math.max(l,c,u),Math.min(l,c,u))>o)return!1}return!0}const ft=new k,xi=new We;let _o=0;class jt extends Tn{constructor(e,t,n=!1){if(super(),Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:_o++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=35044,this.updateRanges=[],this.gpuType=1015,this.version=0,this._normalizationScale=e!==void 0?Rr(e):void 0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let r=0,s=this.itemSize;r<s;r++)this.array[e+r]=t.array[n+r];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)xi.fromBufferAttribute(this,t),xi.applyMatrix3(e),this.setXY(t,xi.x,xi.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)ft.fromBufferAttribute(this,t),ft.applyMatrix3(e),this.setXYZ(t,ft.x,ft.y,ft.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)ft.fromBufferAttribute(this,t),ft.applyMatrix4(e),this.setXYZ(t,ft.x,ft.y,ft.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)ft.fromBufferAttribute(this,t),ft.applyNormalMatrix(e),this.setXYZ(t,ft.x,ft.y,ft.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)ft.fromBufferAttribute(this,t),ft.transformDirection(e),this.setXYZ(t,ft.x,ft.y,ft.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this}setXYZW(e,t,n,r,s){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r),s=this._normalize(s)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this.array[e+3]=s,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(e){const t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):ra(e,this.array)}_normalize(e){const t=this._normalizationScale;return t!==void 0?Math.round(e*t):sa(e,this.array)}}class Zi extends jt{constructor(e,t,n){super(new Uint16Array(e),t,n)}}class ca extends jt{constructor(e,t,n){super(new Uint32Array(e),t,n)}}class It extends jt{constructor(e,t,n){super(new Float32Array(e),t,n)}}const Mo=new _n,Kn=new k,mr=new k;class yn{constructor(e=new k,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){const n=this.center;t!==void 0?n.copy(t):Mo.setFromPoints(e).getCenter(n);let r=0;for(let s=0,a=e.length;s<a;s++)r=Math.max(r,n.distanceToSquared(e[s]));return this.radius=Math.sqrt(r),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){const t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){const n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;Kn.subVectors(e,this.center);const t=Kn.lengthSq();if(t>this.radius*this.radius){const n=Math.sqrt(t),r=(n-this.radius)*.5;this.center.addScaledVector(Kn,r/n),this.radius+=r}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(mr.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(Kn.copy(e.center).add(mr)),this.expandByPoint(Kn.copy(e.center).sub(mr))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}}let Eo=0;const Nt=new ze,_r=new Et,Gn=new k,Dt=new _n,jn=new _n,Mt=new k;class on extends Tn{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Eo++}),this.uuid=bn(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(Ga(e)?ca:Zi)(e,1):this.index=e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){const t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);const n=this.attributes.normal;if(n!==void 0){const s=new Fe().getNormalMatrix(e);n.applyNormalMatrix(s),n.needsUpdate=!0}const r=this.attributes.tangent;return r!==void 0&&(r.transformDirection(e),r.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return Nt.makeRotationFromQuaternion(e),this.applyMatrix4(Nt),this}rotateX(e){return Nt.makeRotationX(e),this.applyMatrix4(Nt),this}rotateY(e){return Nt.makeRotationY(e),this.applyMatrix4(Nt),this}rotateZ(e){return Nt.makeRotationZ(e),this.applyMatrix4(Nt),this}translate(e,t,n){return Nt.makeTranslation(e,t,n),this.applyMatrix4(Nt),this}scale(e,t,n){return Nt.makeScale(e,t,n),this.applyMatrix4(Nt),this}lookAt(e){return _r.lookAt(e),_r.updateMatrix(),this.applyMatrix4(_r.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Gn).negate(),this.translate(Gn.x,Gn.y,Gn.z),this}setFromPoints(e){const t=this.getAttribute("position");if(t===void 0){const n=[];for(let r=0,s=e.length;r<s;r++){const a=e[r];n.push(a.x,a.y,a.z||0)}this.setAttribute("position",new It(n,3))}else{const n=Math.min(e.length,t.count);for(let r=0;r<n;r++){const s=e[r];t.setXYZ(r,s.x,s.y,s.z||0)}e.length>t.count&&be("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new _n);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){Ze("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new k(-1/0,-1/0,-1/0),new k(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,r=t.length;n<r;n++){const s=t[n];Dt.setFromBufferAttribute(s),this.morphTargetsRelative?(Mt.addVectors(this.boundingBox.min,Dt.min),this.boundingBox.expandByPoint(Mt),Mt.addVectors(this.boundingBox.max,Dt.max),this.boundingBox.expandByPoint(Mt)):(this.boundingBox.expandByPoint(Dt.min),this.boundingBox.expandByPoint(Dt.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&Ze('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new yn);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){Ze("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new k,1/0);return}if(e){const n=this.boundingSphere.center;if(Dt.setFromBufferAttribute(e),t)for(let s=0,a=t.length;s<a;s++){const o=t[s];jn.setFromBufferAttribute(o),this.morphTargetsRelative?(Mt.addVectors(Dt.min,jn.min),Dt.expandByPoint(Mt),Mt.addVectors(Dt.max,jn.max),Dt.expandByPoint(Mt)):(Dt.expandByPoint(jn.min),Dt.expandByPoint(jn.max))}Dt.getCenter(n);let r=0;for(let s=0,a=e.count;s<a;s++)Mt.fromBufferAttribute(e,s),r=Math.max(r,n.distanceToSquared(Mt));if(t)for(let s=0,a=t.length;s<a;s++){const o=t[s],l=this.morphTargetsRelative;for(let c=0,u=o.count;c<u;c++)Mt.fromBufferAttribute(o,c),l&&(Gn.fromBufferAttribute(e,c),Mt.add(Gn)),r=Math.max(r,n.distanceToSquared(Mt))}this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&Ze('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){Ze("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const n=t.position,r=t.normal,s=t.uv;let a=this.getAttribute("tangent");(a===void 0||a.count!==n.count)&&(a=new jt(new Float32Array(4*n.count),4),this.setAttribute("tangent",a));const o=[],l=[],c=new Uint8Array(n.count);for(let L=0;L<n.count;L++)o[L]=new k,l[L]=new k;const u=new k,A=new k,h=new k,p=new We,_=new We,E=new We,d=new k,f=new k;function x(L,R,F){c[L]=c[R]=c[F]=1,u.fromBufferAttribute(n,L),A.fromBufferAttribute(n,R),h.fromBufferAttribute(n,F),p.fromBufferAttribute(s,L),_.fromBufferAttribute(s,R),E.fromBufferAttribute(s,F),A.sub(u),h.sub(u),_.sub(p),E.sub(p);const G=1/(_.x*E.y-E.x*_.y);isFinite(G)&&(d.copy(A).multiplyScalar(E.y).addScaledVector(h,-_.y).multiplyScalar(G),f.copy(h).multiplyScalar(_.x).addScaledVector(A,-E.x).multiplyScalar(G),o[L].add(d),o[R].add(d),o[F].add(d),l[L].add(f),l[R].add(f),l[F].add(f))}let T=this.groups;T.length===0&&(T=[{start:0,count:e.count}]);for(let L=0,R=T.length;L<R;++L){const F=T[L],G=F.start,Q=F.count;for(let y=G,H=G+Q;y<H;y+=3)x(e.getX(y+0),e.getX(y+1),e.getX(y+2))}const B=new k,C=new k,S=new k,g=new k;function v(L){S.fromBufferAttribute(r,L),g.copy(S);const R=o[L];B.copy(R),B.sub(S.multiplyScalar(S.dot(R))).normalize(),C.crossVectors(g,R);const G=C.dot(l[L])<0?-1:1;a.setXYZW(L,B.x,B.y,B.z,G)}for(let L=0,R=n.count;L<R;++L)c[L]&&v(L);this._transformed=!0}computeVertexNormals(){const e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0||n.count!==t.count)n=new jt(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let h=0,p=n.count;h<p;h++)n.setXYZ(h,0,0,0);const r=new k,s=new k,a=new k,o=new k,l=new k,c=new k,u=new k,A=new k;if(e)for(let h=0,p=e.count;h<p;h+=3){const _=e.getX(h+0),E=e.getX(h+1),d=e.getX(h+2);r.fromBufferAttribute(t,_),s.fromBufferAttribute(t,E),a.fromBufferAttribute(t,d),u.subVectors(a,s),A.subVectors(r,s),u.cross(A),o.fromBufferAttribute(n,_),l.fromBufferAttribute(n,E),c.fromBufferAttribute(n,d),o.add(u),l.add(u),c.add(u),n.setXYZ(_,o.x,o.y,o.z),n.setXYZ(E,l.x,l.y,l.z),n.setXYZ(d,c.x,c.y,c.z)}else for(let h=0,p=t.count;h<p;h+=3)r.fromBufferAttribute(t,h+0),s.fromBufferAttribute(t,h+1),a.fromBufferAttribute(t,h+2),u.subVectors(a,s),A.subVectors(r,s),u.cross(A),n.setXYZ(h+0,u.x,u.y,u.z),n.setXYZ(h+1,u.x,u.y,u.z),n.setXYZ(h+2,u.x,u.y,u.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){const e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)Mt.fromBufferAttribute(e,t),Mt.normalize(),e.setXYZ(t,Mt.x,Mt.y,Mt.z)}toNonIndexed(){function e(o,l){const c=o.array,u=o.itemSize,A=o.normalized,h=new c.constructor(l.length*u);let p=0,_=0;for(let E=0,d=l.length;E<d;E++){o.isInterleavedBufferAttribute?p=l[E]*o.data.stride+o.offset:p=l[E]*u;for(let f=0;f<u;f++)h[_++]=c[p++]}return new jt(h,u,A)}if(this.index===null)return be("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const t=new on,n=this.index.array,r=this.attributes;for(const o in r){const l=r[o],c=e(l,n);t.setAttribute(o,c)}const s=this.morphAttributes;for(const o in s){const l=[],c=s[o];for(let u=0,A=c.length;u<A;u++){const h=c[u],p=e(h,n);l.push(p)}t.morphAttributes[o]=l}t.morphTargetsRelative=this.morphTargetsRelative;const a=this.groups;for(let o=0,l=a.length;o<l;o++){const c=a[o];t.addGroup(c.start,c.count,c.materialIndex)}return t}toJSON(){const e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){const l=this.parameters;for(const c in l)l[c]!==void 0&&(e[c]=l[c]);return e}e.data={attributes:{}};const t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});const n=this.attributes;for(const l in n){const c=n[l];e.data.attributes[l]=c.toJSON(e.data)}const r={};let s=!1;for(const l in this.morphAttributes){const c=this.morphAttributes[l],u=[];for(let A=0,h=c.length;A<h;A++){const p=c[A];u.push(p.toJSON(e.data))}u.length>0&&(r[l]=u,s=!0)}s&&(e.data.morphAttributes=r,e.data.morphTargetsRelative=this.morphTargetsRelative);const a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));const o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const t={};this.name=e.name;const n=e.index;n!==null&&this.setIndex(n.clone());const r=e.attributes;for(const c in r){const u=r[c];this.setAttribute(c,u.clone(t))}const s=e.morphAttributes;for(const c in s){const u=[],A=s[c];for(let h=0,p=A.length;h<p;h++)u.push(A[h].clone(t));this.morphAttributes[c]=u}this.morphTargetsRelative=e.morphTargetsRelative;const a=e.groups;for(let c=0,u=a.length;c<u;c++){const A=a[c];this.addGroup(A.start,A.count,A.materialIndex)}const o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());const l=e.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}}const Mr=new k,vo=new k,xo=new Fe;class An{constructor(e=new k(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,r){return this.normal.set(e,t,n),this.constant=r,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){const r=Mr.subVectors(n,t).cross(vo.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(r,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){const e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,n=!0){const r=e.delta(Mr),s=this.normal.dot(r);if(s===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;const a=-(e.start.dot(this.normal)+this.constant)/s;return n===!0&&(a<0||a>1)?null:t.copy(e.start).addScaledVector(r,a)}intersectsLine(e){const t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){const n=t||xo.getNormalMatrix(e),r=this.coplanarPoint(Mr).applyMatrix4(e),s=this.normal.applyMatrix3(n).normalize();return this.constant=-r.dot(s),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}}let Bo=0;class ci extends Tn{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Bo++}),this.uuid=bn(),this.name="",this.type="Material",this.blending=1,this.side=0,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=204,this.blendDst=205,this.blendEquation=100,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Ge(0,0,0),this.blendAlpha=0,this.depthFunc=3,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=519,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=7680,this.stencilZFail=7680,this.stencilZPass=7680,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(const t in e){const n=e[t];if(n===void 0){be(`Material: parameter '${t}' has value of undefined.`);continue}const r=this[t];if(r===void 0){be(`Material: '${t}' is not a property of THREE.${this.type}.`);continue}r&&r.isColor?r.set(n):r&&r.isVector2&&n&&n.isVector2||r&&r.isEuler&&n&&n.isEuler||r&&r.isVector3&&n&&n.isVector3?r.copy(n):this[t]=n}}toJSON(e){const t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});const n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(s=>s.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function r(s){const a=[];for(const o in s){const l=s[o];delete l.metadata,a.push(l)}return a}if(t){const s=r(e.textures),a=r(e.images);s.length>0&&(n.textures=s),a.length>0&&(n.images=a)}return n}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new Ge().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(n=>new An().fromJSON(n))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(typeof e.vertexColors=="number"?this.vertexColors=e.vertexColors>0:this.vertexColors=e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let n=e.normalScale;Array.isArray(n)===!1&&(n=[n,n]),this.normalScale=new We().fromArray(n)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new We().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;const t=e.clippingPlanes;let n=null;if(t!==null){const r=t.length;n=new Array(r);for(let s=0;s!==r;++s)n[s]=t[s].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}}const sn=new k,Er=new k,Bi=new k,wi=new k;class ua{constructor(e=new k,t=new k(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,sn)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);const n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){const t=sn.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(sn.copy(this.origin).addScaledVector(this.direction,t),sn.distanceToSquared(e))}distanceSqToSegment(e,t,n,r){Er.copy(e).add(t).multiplyScalar(.5),Bi.copy(t).sub(e).normalize(),wi.copy(this.origin).sub(Er);const s=e.distanceTo(t)*.5,a=-this.direction.dot(Bi),o=wi.dot(this.direction),l=-wi.dot(Bi),c=wi.lengthSq(),u=Math.abs(1-a*a);let A,h,p,_;if(u>0)if(A=a*l-o,h=a*o-l,_=s*u,A>=0)if(h>=-_)if(h<=_){const E=1/u;A*=E,h*=E,p=A*(A+a*h+2*o)+h*(a*A+h+2*l)+c}else h=s,A=Math.max(0,-(a*h+o)),p=-A*A+h*(h+2*l)+c;else h=-s,A=Math.max(0,-(a*h+o)),p=-A*A+h*(h+2*l)+c;else h<=-_?(A=Math.max(0,-(-a*s+o)),h=A>0?-s:Math.min(Math.max(-s,-l),s),p=-A*A+h*(h+2*l)+c):h<=_?(A=0,h=Math.min(Math.max(-s,-l),s),p=h*(h+2*l)+c):(A=Math.max(0,-(a*s+o)),h=A>0?s:Math.min(Math.max(-s,-l),s),p=-A*A+h*(h+2*l)+c);else h=a>0?-s:s,A=Math.max(0,-(a*h+o)),p=-A*A+h*(h+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,A),r&&r.copy(Er).addScaledVector(Bi,h),p}intersectSphere(e,t){if(e.radius<0)return null;sn.subVectors(e.center,this.origin);const n=sn.dot(this.direction),r=sn.dot(sn)-n*n,s=e.radius*e.radius;if(r>s)return null;const a=Math.sqrt(s-r),o=n-a,l=n+a;return l<0?null:o<0?this.at(l,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){const t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;const n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){const n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){const t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,r,s,a,o,l;const c=1/this.direction.x,u=1/this.direction.y,A=1/this.direction.z,h=this.origin;return c>=0?(n=(e.min.x-h.x)*c,r=(e.max.x-h.x)*c):(n=(e.max.x-h.x)*c,r=(e.min.x-h.x)*c),u>=0?(s=(e.min.y-h.y)*u,a=(e.max.y-h.y)*u):(s=(e.max.y-h.y)*u,a=(e.min.y-h.y)*u),n>a||s>r||((s>n||isNaN(n))&&(n=s),(a<r||isNaN(r))&&(r=a),A>=0?(o=(e.min.z-h.z)*A,l=(e.max.z-h.z)*A):(o=(e.max.z-h.z)*A,l=(e.min.z-h.z)*A),n>l||o>r)||((o>n||n!==n)&&(n=o),(l<r||r!==r)&&(r=l),r<0)?null:this.at(n>=0?n:r,t)}intersectsBox(e){return this.intersectBox(e,sn)!==null}intersectTriangle(e,t,n,r,s){const a=this.origin,o=this.direction,l=o.x,c=o.y,u=o.z,A=e.x-a.x,h=e.y-a.y,p=e.z-a.z,_=t.x-a.x,E=t.y-a.y,d=t.z-a.z,f=n.x-a.x,x=n.y-a.y,T=n.z-a.z,B=Math.abs(l),C=Math.abs(c),S=Math.abs(u);let g,v,L,R,F,G,Q,y,H,J,O,$;if(B>=C&&B>=S?(L=l,G=A,H=_,$=f,l>=0?(g=c,v=u,R=h,F=p,Q=E,y=d,J=x,O=T):(g=u,v=c,R=p,F=h,Q=d,y=E,J=T,O=x)):C>=S?(L=c,G=h,H=E,$=x,c>=0?(g=u,v=l,R=p,F=A,Q=d,y=_,J=T,O=f):(g=l,v=u,R=A,F=p,Q=_,y=d,J=f,O=T)):(L=u,G=p,H=d,$=T,u>=0?(g=l,v=c,R=A,F=h,Q=_,y=E,J=f,O=x):(g=c,v=l,R=h,F=A,Q=E,y=_,J=x,O=f)),L===0)return null;const z=g/L,j=v/L,ee=1/L,me=R-z*G,ye=F-j*G,W=Q-z*H,he=y-j*H,_e=J-z*$,Se=O-j*$,de=_e*he-Se*W,Re=me*Se-ye*_e,st=W*ye-he*me;if(r){if(de<0||Re<0||st<0)return null}else if((de<0||Re<0||st<0)&&(de>0||Re>0||st>0))return null;const Ce=de+Re+st;if(Ce===0)return null;const Xe=ee*(de*G+Re*H+st*$);return(Ce>0?Xe<0:Xe>0)?null:this.at(Xe/Ce,s)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class wo extends ci{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Ge(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new gn,this.combine=0,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}}const ps=new ze,wn=new ua,Si=new yn,As=new k,Ci=new k,Ti=new k,bi=new k,vr=new k,yi=new k,gs=new k,Ii=new k;class Gt extends Et{constructor(e=new on,t=new wo){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){const t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){const r=t[n[0]];if(r!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,a=r.length;s<a;s++){const o=r[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=s}}}}getVertexPosition(e,t){const n=this.geometry,r=n.attributes.position,s=n.morphAttributes.position,a=n.morphTargetsRelative;t.fromBufferAttribute(r,e);const o=this.morphTargetInfluences;if(s&&o){yi.set(0,0,0);for(let l=0,c=s.length;l<c;l++){const u=o[l],A=s[l];u!==0&&(vr.fromBufferAttribute(A,e),a?yi.addScaledVector(vr,u):yi.addScaledVector(vr.sub(t),u))}t.add(yi)}return t}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){const n=this.geometry,r=this.material,s=this.matrixWorld;r!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Si.copy(n.boundingSphere),Si.applyMatrix4(s),wn.copy(e.ray).recast(e.near),!(Si.containsPoint(wn.origin)===!1&&(wn.intersectSphere(Si,As)===null||wn.origin.distanceToSquared(As)>(e.far-e.near)**2))&&(ps.copy(s).invert(),wn.copy(e.ray).applyMatrix4(ps),!(n.boundingBox!==null&&wn.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,wn)))}_computeIntersections(e,t,n){let r;const s=this.geometry,a=this.material,o=s.index,l=s.attributes.position,c=s.attributes.uv,u=s.attributes.uv1,A=s.attributes.normal,h=s.groups,p=s.drawRange;if(o!==null)if(Array.isArray(a))for(let _=0,E=h.length;_<E;_++){const d=h[_],f=a[d.materialIndex],x=Math.max(d.start,p.start),T=Math.min(o.count,Math.min(d.start+d.count,p.start+p.count));for(let B=x,C=T;B<C;B+=3){const S=o.getX(B),g=o.getX(B+1),v=o.getX(B+2);r=Ri(this,f,e,n,c,u,A,S,g,v),r&&(r.faceIndex=Math.floor(B/3),r.face.materialIndex=d.materialIndex,t.push(r))}}else{const _=Math.max(0,p.start),E=Math.min(o.count,p.start+p.count);for(let d=_,f=E;d<f;d+=3){const x=o.getX(d),T=o.getX(d+1),B=o.getX(d+2);r=Ri(this,a,e,n,c,u,A,x,T,B),r&&(r.faceIndex=Math.floor(d/3),t.push(r))}}else if(l!==void 0)if(Array.isArray(a))for(let _=0,E=h.length;_<E;_++){const d=h[_],f=a[d.materialIndex],x=Math.max(d.start,p.start),T=Math.min(l.count,Math.min(d.start+d.count,p.start+p.count));for(let B=x,C=T;B<C;B+=3){const S=B,g=B+1,v=B+2;r=Ri(this,f,e,n,c,u,A,S,g,v),r&&(r.faceIndex=Math.floor(B/3),r.face.materialIndex=d.materialIndex,t.push(r))}}else{const _=Math.max(0,p.start),E=Math.min(l.count,p.start+p.count);for(let d=_,f=E;d<f;d+=3){const x=d,T=d+1,B=d+2;r=Ri(this,a,e,n,c,u,A,x,T,B),r&&(r.faceIndex=Math.floor(d/3),t.push(r))}}}}function So(i,e,t,n,r,s,a,o){let l;if(e.side===1?l=n.intersectTriangle(a,s,r,!0,o):l=n.intersectTriangle(r,s,a,e.side===0,o),l===null)return null;Ii.copy(o),Ii.applyMatrix4(i.matrixWorld);const c=t.ray.origin.distanceTo(Ii);return c<t.near||c>t.far?null:{distance:c,point:Ii.clone(),object:i}}function Ri(i,e,t,n,r,s,a,o,l,c){i.getVertexPosition(o,Ci),i.getVertexPosition(l,Ti),i.getVertexPosition(c,bi);const u=So(i,e,t,n,Ci,Ti,bi,gs);if(u){const A=new k;zt.getBarycoord(gs,Ci,Ti,bi,A),r&&(u.uv=zt.getInterpolatedAttribute(r,o,l,c,A,new We)),s&&(u.uv1=zt.getInterpolatedAttribute(s,o,l,c,A,new We)),a&&(u.normal=zt.getInterpolatedAttribute(a,o,l,c,A,new k),u.normal.dot(n.direction)>0&&u.normal.multiplyScalar(-1));const h={a:o,b:l,c,normal:new k,materialIndex:0};zt.getNormal(Ci,Ti,bi,h.normal),u.face=h,u.barycoord=A}return u}const $n=new et,ms=new et,_s=new et,Co=new et,Ms=new ze,Di=new k,xr=new yn,Es=new ze,Br=new ua;class fa extends Gt{constructor(e,t){super(e,t),this.isSkinnedMesh=!0,this.type="SkinnedMesh",this.bindMode=jr,this.bindMatrix=new ze,this.bindMatrixInverse=new ze,this.boundingBox=null,this.boundingSphere=null}computeBoundingBox(){const e=this.geometry;this.boundingBox===null&&(this.boundingBox=new _n),this.boundingBox.makeEmpty();const t=e.getAttribute("position");for(let n=0;n<t.count;n++)this.getVertexPosition(n,Di),this.boundingBox.expandByPoint(Di)}computeBoundingSphere(){const e=this.geometry;this.boundingSphere===null&&(this.boundingSphere=new yn),this.boundingSphere.makeEmpty();const t=e.getAttribute("position");for(let n=0;n<t.count;n++)this.getVertexPosition(n,Di),this.boundingSphere.expandByPoint(Di)}copy(e,t){return super.copy(e,t),this.bindMode=e.bindMode,this.bindMatrix.copy(e.bindMatrix),this.bindMatrixInverse.copy(e.bindMatrixInverse),this.skeleton=e.skeleton,this.boundingBox=e.boundingBox!==null?e.boundingBox.clone():null,this.boundingSphere=e.boundingSphere!==null?e.boundingSphere.clone():null,this}raycast(e,t){const n=this.material,r=this.matrixWorld;n!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),xr.copy(this.boundingSphere),xr.applyMatrix4(r),e.ray.intersectsSphere(xr)!==!1&&(Es.copy(r).invert(),Br.copy(e.ray).applyMatrix4(Es),!(this.boundingBox!==null&&Br.intersectsBox(this.boundingBox)===!1)&&this._computeIntersections(e,t,Br)))}getVertexPosition(e,t){return super.getVertexPosition(e,t),this.applyBoneTransform(e,t),t}bind(e,t){this.skeleton=e,t===void 0&&(this.updateMatrixWorld(!0),this.skeleton.calculateInverses(),t=this.matrixWorld),this.bindMatrix.copy(t),this.bindMatrixInverse.copy(t).invert()}pose(){this.skeleton.pose()}normalizeSkinWeights(){const e=new et,t=this.geometry.attributes.skinWeight;for(let n=0,r=t.count;n<r;n++){e.fromBufferAttribute(t,n);const s=1/e.manhattanLength();s!==1/0?e.multiplyScalar(s):e.set(1,0,0,0),t.setXYZW(n,e.x,e.y,e.z,e.w)}}updateMatrixWorld(e){super.updateMatrixWorld(e),this.bindMode===jr?this.bindMatrixInverse.copy(this.matrixWorld).invert():this.bindMode===Qa?this.bindMatrixInverse.copy(this.bindMatrix).invert():be("SkinnedMesh: Unrecognized bindMode: "+this.bindMode)}applyBoneTransform(e,t){const n=this.skeleton,r=this.geometry;ms.fromBufferAttribute(r.attributes.skinIndex,e),_s.fromBufferAttribute(r.attributes.skinWeight,e),t.isVector4?($n.copy(t),t.set(0,0,0,0)):($n.set(t.x,t.y,t.z,1),t.set(0,0,0)),$n.applyMatrix4(this.bindMatrix);for(let s=0;s<4;s++){const a=_s.getComponent(s);if(a!==0){const o=ms.getComponent(s);Ms.multiplyMatrices(n.bones[o].matrixWorld,n.boneInverses[o]),t.addScaledVector(Co.copy($n).applyMatrix4(Ms),a)}}return t.isVector4&&(t.w=$n.w),t.applyMatrix4(this.bindMatrixInverse)}}class Fr extends Et{constructor(){super(),this.isBone=!0,this.type="Bone"}}class Pr extends Tt{constructor(e=null,t=1,n=1,r,s,a,o,l,c=1003,u=1003,A,h){super(null,a,o,l,c,u,r,s,A,h),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}const vs=new ze,To=new ze;class Ki{constructor(e=[],t=[]){this.uuid=bn(),this.bones=e.slice(0),this.boneInverses=t,this.boneMatrices=null,this.previousBoneMatrices=null,this.boneTexture=null,this.previousBoneTexture=null,this.init()}init(){const e=this.bones,t=this.boneInverses;if(this.boneMatrices=new Float32Array(e.length*16),t.length===0)this.calculateInverses();else if(e.length!==t.length){be("Skeleton: Number of inverse bone matrices does not match amount of bones."),this.boneInverses=[];for(let n=0,r=this.bones.length;n<r;n++)this.boneInverses.push(new ze)}}calculateInverses(){this.boneInverses.length=0;for(let e=0,t=this.bones.length;e<t;e++){const n=new ze;this.bones[e]&&n.copy(this.bones[e].matrixWorld).invert(),this.boneInverses.push(n)}}pose(){for(let e=0,t=this.bones.length;e<t;e++){const n=this.bones[e];n&&n.matrixWorld.copy(this.boneInverses[e]).invert()}for(let e=0,t=this.bones.length;e<t;e++){const n=this.bones[e];n&&(n.parent&&n.parent.isBone?(n.matrix.copy(n.parent.matrixWorld).invert(),n.matrix.multiply(n.matrixWorld)):n.matrix.copy(n.matrixWorld),n.matrix.decompose(n.position,n.quaternion,n.scale))}}update(){const e=this.bones,t=this.boneInverses,n=this.boneMatrices,r=this.boneTexture;for(let s=0,a=e.length;s<a;s++){const o=e[s]?e[s].matrixWorld:To;vs.multiplyMatrices(o,t[s]),vs.toArray(n,s*16)}r!==null&&(r.needsUpdate=!0)}clone(){return new Ki(this.bones,this.boneInverses)}computeBoneTexture(){let e=Math.sqrt(this.bones.length*4);e=Math.ceil(e/4)*4,e=Math.max(e,4);const t=new Float32Array(e*e*4);t.set(this.boneMatrices);const n=new Pr(t,e,e,1023,1015);return n.needsUpdate=!0,this.boneMatrices=t,this.boneTexture=n,this}getBoneByName(e){for(let t=0,n=this.bones.length;t<n;t++){const r=this.bones[t];if(r.name===e)return r}}dispose(){this.boneTexture!==null&&(this.boneTexture.dispose(),this.boneTexture=null),this.previousBoneTexture!==null&&(this.previousBoneTexture.dispose(),this.previousBoneTexture=null)}fromJSON(e,t){this.uuid=e.uuid;for(let n=0,r=e.bones.length;n<r;n++){const s=e.bones[n];let a=t[s];a===void 0&&(be("Skeleton: No bone found with UUID:",s),a=new Fr),this.bones.push(a),this.boneInverses.push(new ze().fromArray(e.boneInverses[n]))}return this.init(),this}toJSON(){const e={metadata:{version:4.7,type:"Skeleton",generator:"Skeleton.toJSON"},bones:[],boneInverses:[]};e.uuid=this.uuid;const t=this.bones,n=this.boneInverses;for(let r=0,s=t.length;r<s;r++){const a=t[r];e.bones.push(a.uuid);const o=n[r];e.boneInverses.push(o.toArray())}return e}}class xs extends jt{constructor(e,t,n,r=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=r}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){const e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}}const On=new ze,Bs=new ze,Fi=[],ws=new _n,bo=new ze,ei=new Gt,ti=new yn;class yo extends Gt{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new xs(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let r=0;r<n;r++)this.setMatrixAt(r,bo)}computeBoundingBox(){const e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new _n),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,On),ws.copy(e.boundingBox).applyMatrix4(On),this.boundingBox.union(ws)}computeBoundingSphere(){const e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new yn),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,On),ti.copy(e.boundingSphere).applyMatrix4(On),this.boundingSphere.union(ti)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),this.morphTexture=e.morphTexture!==null?e.morphTexture.clone():null,this.instanceColor=e.instanceColor!==null?e.instanceColor.clone():null,this.count=e.count,this.boundingBox=e.boundingBox!==null?e.boundingBox.clone():null,this.boundingSphere=e.boundingSphere!==null?e.boundingSphere.clone():null,this}getColorAt(e,t){return this.instanceColor===null?t.setRGB(1,1,1):t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){return t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){const n=t.morphTargetInfluences,r=this.morphTexture.source.data.data,s=n.length+1,a=e*s+1;for(let o=0;o<n.length;o++)n[o]=r[a+o]}raycast(e,t){const n=this.matrixWorld,r=this.count;if(ei.geometry=this.geometry,ei.material=this.material,ei.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),ti.copy(this.boundingSphere),ti.applyMatrix4(n),e.ray.intersectsSphere(ti)!==!1))for(let s=0;s<r;s++){this.getMatrixAt(s,On),Bs.multiplyMatrices(n,On),ei.matrixWorld=Bs,ei.raycast(e,Fi);for(let a=0,o=Fi.length;a<o;a++){const l=Fi[a];l.instanceId=s,l.object=this,t.push(l)}Fi.length=0}}setColorAt(e,t){return this.instanceColor===null&&(this.instanceColor=new xs(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3),this}setMatrixAt(e,t){return t.toArray(this.instanceMatrix.array,e*16),this}setMorphAt(e,t){const n=t.morphTargetInfluences,r=n.length+1;this.morphTexture===null&&(this.morphTexture=new Pr(new Float32Array(r*this.count),r,this.count,1028,1015));const s=this.morphTexture.source.data.data;let a=0;for(let c=0;c<n.length;c++)a+=n[c];const o=this.geometry.morphTargetsRelative?1:1-a,l=r*e;return s[l]=o,s.set(n,l+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}}const Sn=new yn,Io=new We(.5,.5),Pi=new k;class li{constructor(e=new An,t=new An,n=new An,r=new An,s=new An,a=new An){this.planes=[e,t,n,r,s,a]}set(e,t,n,r,s,a){const o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(r),o[4].copy(s),o[5].copy(a),this}copy(e){const t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=2e3,n=!1){const r=this.planes,s=e.elements,a=s[0],o=s[1],l=s[2],c=s[3],u=s[4],A=s[5],h=s[6],p=s[7],_=s[8],E=s[9],d=s[10],f=s[11],x=s[12],T=s[13],B=s[14],C=s[15];if(r[0].setComponents(c-a,p-u,f-_,C-x).normalize(),r[1].setComponents(c+a,p+u,f+_,C+x).normalize(),r[2].setComponents(c+o,p+A,f+E,C+T).normalize(),r[3].setComponents(c-o,p-A,f-E,C-T).normalize(),n)r[4].setComponents(l,h,d,B).normalize(),r[5].setComponents(c-l,p-h,f-d,C-B).normalize();else if(r[4].setComponents(c-l,p-h,f-d,C-B).normalize(),t===2e3)r[5].setComponents(c+l,p+h,f+d,C+B).normalize();else if(t===2001)r[5].setComponents(l,h,d,B).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),Sn.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{const t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),Sn.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(Sn)}intersectsSprite(e){Sn.center.set(0,0,0);const t=Io.distanceTo(e.center);return Sn.radius=.7071067811865476+t,Sn.applyMatrix4(e.matrixWorld),this.intersectsSphere(Sn)}intersectsSphere(e){const t=this.planes,n=e.center,r=-e.radius;for(let s=0;s<6;s++)if(t[s].distanceToPoint(n)<r)return!1;return!0}intersectsBox(e){const t=this.planes;for(let n=0;n<6;n++){const r=t[n];if(Pi.x=r.normal.x>0?e.max.x:e.min.x,Pi.y=r.normal.y>0?e.max.y:e.min.y,Pi.z=r.normal.z>0?e.max.z:e.min.z,r.distanceToPoint(Pi)<0)return!1}return!0}containsPoint(e){const t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}const Ss=new ze;class Ur{constructor(){this.coordinateSystem=2e3,this._frustums=[],this._count=0}setFromArrayCamera(e){const t=e.cameras,n=this._frustums;for(let r=0;r<t.length;r++){const s=t[r];Ss.multiplyMatrices(s.projectionMatrix,s.matrixWorldInverse),n[r]===void 0&&(n[r]=new li),n[r].setFromProjectionMatrix(Ss,s.coordinateSystem,s.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){const t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsObject(e))return!0;return!1}intersectsSprite(e){const t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSprite(e))return!0;return!1}intersectsSphere(e){const t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSphere(e))return!0;return!1}intersectsBox(e){const t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsBox(e))return!0;return!1}containsPoint(e){const t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;const t=this._frustums,n=e._frustums;for(let r=0;r<e._count;r++)t[r]===void 0&&(t[r]=new li),t[r].copy(n[r]);return this._count=e._count,this}clone(){return new Ur().copy(this)}}class ha extends Tt{constructor(e=[],t=301,n,r,s,a,o,l,c,u){super(e,t,n,r,s,a,o,l,c,u),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}}class Xh extends Tt{constructor(e,t,n,r,s,a,o,l,c){super(e,t,n,r,s,a,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}}class Wn extends Tt{constructor(e,t,n=1014,r,s,a,o=1003,l=1003,c,u=1026,A=1){if(u!==1026&&u!==1027)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");const h={width:e,height:t,depth:A};super(h,r,s,a,o,l,u,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new Dr(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){const t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}}class da extends Wn{constructor(e,t=1014,n=301,r,s,a=1003,o=1003,l,c=1026){const u={width:e,height:e,depth:1},A=[u,u,u,u,u,u];super(e,e,t,n,r,s,a,o,l,c),this.image=A,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}}class pa extends Tt{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}}class ui extends on{constructor(e=1,t=1,n=1,r=1,s=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:r,heightSegments:s,depthSegments:a};const o=this;r=Math.floor(r),s=Math.floor(s),a=Math.floor(a);const l=[],c=[],u=[],A=[];let h=0,p=0;_("z","y","x",-1,-1,n,t,e,a,s,0),_("z","y","x",1,-1,n,t,-e,a,s,1),_("x","z","y",1,1,e,n,t,r,a,2),_("x","z","y",1,-1,e,n,-t,r,a,3),_("x","y","z",1,-1,e,t,n,r,s,4),_("x","y","z",-1,-1,e,t,-n,r,s,5),this.setIndex(l),this.setAttribute("position",new It(c,3)),this.setAttribute("normal",new It(u,3)),this.setAttribute("uv",new It(A,2));function _(E,d,f,x,T,B,C,S,g,v,L){const R=B/g,F=C/v,G=B/2,Q=C/2,y=S/2,H=g+1,J=v+1;let O=0,$=0;const z=new k;for(let j=0;j<J;j++){const ee=j*F-Q;for(let me=0;me<H;me++){const ye=me*R-G;z[E]=ye*x,z[d]=ee*T,z[f]=y,c.push(z.x,z.y,z.z),z[E]=0,z[d]=0,z[f]=S>0?1:-1,u.push(z.x,z.y,z.z),A.push(me/g),A.push(1-j/v),O+=1}}for(let j=0;j<v;j++)for(let ee=0;ee<g;ee++){const me=h+ee+H*j,ye=h+ee+H*(j+1),W=h+(ee+1)+H*(j+1),he=h+(ee+1)+H*j;l.push(me,ye,he),l.push(ye,W,he),$+=6}o.addGroup(p,$,L),p+=$,h+=O}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new ui(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}}class fi extends on{constructor(e=1,t=1,n=1,r=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:r};const s=e/2,a=t/2,o=Math.floor(n),l=Math.floor(r),c=o+1,u=l+1,A=e/o,h=t/l,p=[],_=[],E=[],d=[];for(let f=0;f<u;f++){const x=f*h-a;for(let T=0;T<c;T++){const B=T*A-s;_.push(B,-x,0),E.push(0,0,1),d.push(T/o),d.push(1-f/l)}}for(let f=0;f<l;f++)for(let x=0;x<o;x++){const T=x+c*f,B=x+c*(f+1),C=x+1+c*(f+1),S=x+1+c*f;p.push(T,B,S),p.push(B,C,S)}this.setIndex(p),this.setAttribute("position",new It(_,3)),this.setAttribute("normal",new It(E,3)),this.setAttribute("uv",new It(d,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new fi(e.width,e.height,e.widthSegments,e.heightSegments)}}function Yn(i){const e={};for(const t in i){e[t]={};for(const n in i[t]){const r=i[t][n];if(Cs(r))r.isRenderTargetTexture?(be("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=r.clone();else if(Array.isArray(r))if(Cs(r[0])){const s=[];for(let a=0,o=r.length;a<o;a++)s[a]=r[a].clone();e[t][n]=s}else e[t][n]=r.slice();else e[t][n]=r}}return e}function yt(i){const e={};for(let t=0;t<i.length;t++){const n=Yn(i[t]);for(const r in n)e[r]=n[r]}return e}function Cs(i){return i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)}function Ro(i){const e=[];for(let t=0;t<i.length;t++)e.push(i[t].clone());return e}function Aa(i){const e=i.getRenderTarget();return e===null?i.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:Ve.workingColorSpace}const Do={clone:Yn,merge:yt};var Fo=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Po=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class mn extends ci{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Fo,this.fragmentShader=Po,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=Yn(e.uniforms),this.uniformsGroups=Ro(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){const t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(const r in this.uniforms){const a=this.uniforms[r].value;a&&a.isTexture?t.uniforms[r]={type:"t",value:a.toJSON(e).uuid}:a&&a.isColor?t.uniforms[r]={type:"c",value:a.getHex()}:a&&a.isVector2?t.uniforms[r]={type:"v2",value:a.toArray()}:a&&a.isVector3?t.uniforms[r]={type:"v3",value:a.toArray()}:a&&a.isVector4?t.uniforms[r]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?t.uniforms[r]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?t.uniforms[r]={type:"m4",value:a.toArray()}:t.uniforms[r]={value:a}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;const n={};for(const r in this.extensions)this.extensions[r]===!0&&(n[r]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(const n in e.uniforms){const r=e.uniforms[n];switch(this.uniforms[n]={},r.type){case"t":this.uniforms[n].value=t[r.value]||null;break;case"c":this.uniforms[n].value=new Ge().setHex(r.value);break;case"v2":this.uniforms[n].value=new We().fromArray(r.value);break;case"v3":this.uniforms[n].value=new k().fromArray(r.value);break;case"v4":this.uniforms[n].value=new et().fromArray(r.value);break;case"m3":this.uniforms[n].value=new Fe().fromArray(r.value);break;case"m4":this.uniforms[n].value=new ze().fromArray(r.value);break;default:this.uniforms[n].value=r.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(const n in e.extensions)this.extensions[n]=e.extensions[n];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}}class Uo extends mn{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}}class Lo extends ci{constructor(e){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new Ge(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Ge(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new We(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new gn,this.combine=0,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.envMapIntensity=e.envMapIntensity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}}class No extends ci{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=3200,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}}class Qo extends ci{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}}class ga extends Et{static registerNode(e){this.prototype._lightNode=e}constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new Ge(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){const t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}}class Jh extends ga{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Et.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Ge(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){const t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}}const wr=new ze,Ts=new k,bs=new k;class Go{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new We(512,512),this.mapType=1009,this.map=null,this.mapPass=null,this.matrix=new ze,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new li,this._frameExtents=new We(1,1),this._viewportCount=1,this._viewports=[new et(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){const t=this.camera;Ts.setFromMatrixPosition(e.matrixWorld),t.position.copy(Ts),bs.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(bs),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,n,r){wr.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),n.setFromProjectionMatrix(wr,e.coordinateSystem,e.reversedDepth);const s=this._frameExtents,a=r?r.z/s.x:1,o=r?r.w/s.y:1,l=r?r.x/s.x:0,c=r?r.y/s.y:0;e.coordinateSystem===2001||e.reversedDepth?t.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+c,0,0,1,0,0,0,0,1):t.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+c,0,0,.5,.5,0,0,0,1),t.multiply(wr)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.mapType=e.mapType,this.biasNode=e.biasNode,this}clone(){return new this.constructor().copy(this)}toJSON(){const e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.mapType=this.mapType,e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}}const Ui=new k,Li=new Zt,Yt=new k;class ma extends Et{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new ze,this.projectionMatrix=new ze,this.projectionMatrixInverse=new ze,this.coordinateSystem=2e3,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(Ui,Li,Yt),Yt.x===1&&Yt.y===1&&Yt.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Ui,Li,Yt.set(1,1,1)).invert()}updateWorldMatrix(e,t,n=!1){super.updateWorldMatrix(e,t,n),this.matrixWorld.decompose(Ui,Li,Yt),Yt.x===1&&Yt.y===1&&Yt.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Ui,Li,Yt.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}}const pn=new k,ys=new We,Is=new We;class Jt extends ma{constructor(e=50,t=1,n=.1,r=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=r,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){const t=.5*this.getFilmHeight()/e;this.fov=oi*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){const e=Math.tan(si*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return oi*2*Math.atan(Math.tan(si*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){pn.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(pn.x,pn.y).multiplyScalar(-e/pn.z),pn.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(pn.x,pn.y).multiplyScalar(-e/pn.z)}getViewSize(e,t){return this.getViewBounds(e,ys,Is),t.subVectors(Is,ys)}setViewOffset(e,t,n,r,s,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=s,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=this.near;let t=e*Math.tan(si*.5*this.fov)/this.zoom,n=2*t,r=this.aspect*n,s=-.5*r;const a=this.view;if(this.view!==null&&this.view.enabled){const l=a.fullWidth,c=a.fullHeight;s+=a.offsetX*r/l,t-=a.offsetY*n/c,r*=a.width/l,n*=a.height/c}const o=this.filmOffset;o!==0&&(s+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(s,s+r,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}}class _a extends ma{constructor(e=-1,t=1,n=1,r=-1,s=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=r,this.near=s,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,r,s,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=s,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,r=(this.top+this.bottom)/2;let s=n-e,a=n+e,o=r+t,l=r-t;if(this.view!==null&&this.view.enabled){const c=(this.right-this.left)/this.view.fullWidth/this.zoom,u=(this.top-this.bottom)/this.view.fullHeight/this.zoom;s+=c*this.view.offsetX,a=s+c*this.view.width,o-=u*this.view.offsetY,l=o-u*this.view.height}this.projectionMatrix.makeOrthographic(s,a,o,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}}class Oo extends Go{constructor(){super(new _a(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class qh extends ga{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Et.DEFAULT_UP),this.updateMatrix(),this.target=new Et,this.shadow=new Oo}dispose(){super.dispose(),this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){const t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}}const Hn=-90,kn=1;class Tr extends Et{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;const r=new Jt(Hn,kn,e,t);r.layers=this.layers,this.add(r);const s=new Jt(Hn,kn,e,t);s.layers=this.layers,this.add(s);const a=new Jt(Hn,kn,e,t);a.layers=this.layers,this.add(a);const o=new Jt(Hn,kn,e,t);o.layers=this.layers,this.add(o);const l=new Jt(Hn,kn,e,t);l.layers=this.layers,this.add(l);const c=new Jt(Hn,kn,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){const e=this.coordinateSystem,t=this.children.concat(),[n,r,s,a,o,l]=t;for(const c of t)this.remove(c);if(e===2e3)n.up.set(0,1,0),n.lookAt(1,0,0),r.up.set(0,1,0),r.lookAt(-1,0,0),s.up.set(0,0,-1),s.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(e===2001)n.up.set(0,-1,0),n.lookAt(-1,0,0),r.up.set(0,-1,0),r.lookAt(1,0,0),s.up.set(0,0,1),s.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(const c of t)this.add(c),c.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();const{renderTarget:n,activeMipmapLevel:r}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());const[s,a,o,l,c,u]=this.children,A=e.getRenderTarget(),h=e.getActiveCubeFace(),p=e.getActiveMipmapLevel(),_=e.xr.enabled;e.xr.enabled=!1;const E=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let d=!1;e.isWebGLRenderer===!0?d=e.state.buffers.depth.getReversed():d=e.reversedDepthBuffer,e.setRenderTarget(n,0,r),d&&e.autoClear===!1&&e.clearDepth(),e.render(t,s),e.setRenderTarget(n,1,r),d&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(n,2,r),d&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(n,3,r),d&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(n,4,r),d&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),n.texture.mipmapsAutoUpdate=E,e.setRenderTarget(n,5,r),d&&e.autoClear===!1&&e.clearDepth(),e.render(t,u),e.setRenderTarget(A,h,p),e.xr.enabled=_,n.texture.needsPMREMUpdate=!0}}class Ho extends Jt{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}}function Rs(i,e,t,n){const r=ko(n);switch(t){case 1021:return i*e;case 1028:return i*e/r.components*r.byteLength;case 1029:return i*e/r.components*r.byteLength;case 1030:return i*e*2/r.components*r.byteLength;case 1031:return i*e*2/r.components*r.byteLength;case 1022:return i*e*3/r.components*r.byteLength;case 1023:return i*e*4/r.components*r.byteLength;case 1033:return i*e*4/r.components*r.byteLength;case 33776:case 33777:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case 33778:case 33779:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case 35841:case 35843:return Math.max(i,16)*Math.max(e,8)/4;case 35840:case 35842:return Math.max(i,8)*Math.max(e,8)/2;case 36196:case 37492:case 37488:case 37489:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case 37496:case 37490:case 37491:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case 37808:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case 37809:return Math.floor((i+4)/5)*Math.floor((e+3)/4)*16;case 37810:return Math.floor((i+4)/5)*Math.floor((e+4)/5)*16;case 37811:return Math.floor((i+5)/6)*Math.floor((e+4)/5)*16;case 37812:return Math.floor((i+5)/6)*Math.floor((e+5)/6)*16;case 37813:return Math.floor((i+7)/8)*Math.floor((e+4)/5)*16;case 37814:return Math.floor((i+7)/8)*Math.floor((e+5)/6)*16;case 37815:return Math.floor((i+7)/8)*Math.floor((e+7)/8)*16;case 37816:return Math.floor((i+9)/10)*Math.floor((e+4)/5)*16;case 37817:return Math.floor((i+9)/10)*Math.floor((e+5)/6)*16;case 37818:return Math.floor((i+9)/10)*Math.floor((e+7)/8)*16;case 37819:return Math.floor((i+9)/10)*Math.floor((e+9)/10)*16;case 37820:return Math.floor((i+11)/12)*Math.floor((e+9)/10)*16;case 37821:return Math.floor((i+11)/12)*Math.floor((e+11)/12)*16;case 36492:case 36494:case 36495:return Math.ceil(i/4)*Math.ceil(e/4)*16;case 36283:case 36284:return Math.ceil(i/4)*Math.ceil(e/4)*8;case 36285:case 36286:return Math.ceil(i/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function ko(i){switch(i){case 1009:case 1010:return{byteLength:1,components:1};case 1012:case 1011:case 1016:return{byteLength:2,components:1};case 1017:case 1018:return{byteLength:2,components:4};case 1014:case 1013:case 1015:return{byteLength:4,components:1};case 35902:case 35899:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"187"}}));typeof window<"u"&&(window.__THREE__?be("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="187");function Ma(){let i=null,e=!1,t=null,n=null;function r(s,a){n=i.requestAnimationFrame(r),t(s,a)}return{start:function(){e!==!0&&t!==null&&i!==null&&(n=i.requestAnimationFrame(r),e=!0)},stop:function(){i!==null&&i.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(s){t=s},setContext:function(s){i=s}}}function Vo(i){const e=new WeakMap;function t(o,l){const c=o.array,u=o.usage,A=c.byteLength,h=i.createBuffer();i.bindBuffer(l,h),i.bufferData(l,c,u),o.onUploadCallback();let p;if(c instanceof Float32Array)p=i.FLOAT;else if(typeof Float16Array<"u"&&c instanceof Float16Array)p=i.HALF_FLOAT;else if(c instanceof Uint16Array)o.isFloat16BufferAttribute?p=i.HALF_FLOAT:p=i.UNSIGNED_SHORT;else if(c instanceof Int16Array)p=i.SHORT;else if(c instanceof Uint32Array)p=i.UNSIGNED_INT;else if(c instanceof Int32Array)p=i.INT;else if(c instanceof Int8Array)p=i.BYTE;else if(c instanceof Uint8Array)p=i.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)p=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:h,type:p,bytesPerElement:c.BYTES_PER_ELEMENT,version:o.version,size:A}}function n(o,l,c){const u=l.array,A=l.updateRanges;if(i.bindBuffer(c,o),A.length===0)i.bufferSubData(c,0,u);else{A.sort((p,_)=>p.start-_.start);let h=0;for(let p=1;p<A.length;p++){const _=A[h],E=A[p];E.start<=_.start+_.count+1?_.count=Math.max(_.count,E.start+E.count-_.start):(++h,A[h]=E)}A.length=h+1;for(let p=0,_=A.length;p<_;p++){const E=A[p];i.bufferSubData(c,E.start*u.BYTES_PER_ELEMENT,u,E.start,E.count)}l.clearUpdateRanges()}l.onUploadCallback()}function r(o){return o.isInterleavedBufferAttribute&&(o=o.data),e.get(o)}function s(o){o.isInterleavedBufferAttribute&&(o=o.data);const l=e.get(o);l&&(i.deleteBuffer(l.buffer),e.delete(o))}function a(o,l){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){const u=e.get(o);(!u||u.version<o.version)&&e.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}const c=e.get(o);if(c===void 0)e.set(o,t(o,l));else if(c.version<o.version){if(c.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(c.buffer,o,l),c.version=o.version}}return{get:r,remove:s,update:a}}var zo=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Wo=`#ifdef USE_ALPHAHASH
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
#endif`,Yo=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Xo=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Jo=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,qo=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Zo=`#ifdef USE_AOMAP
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
#endif`,Ko=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,jo=`#ifdef USE_BATCHING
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
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,$o=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,el=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,tl=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,nl=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,il=`#ifdef USE_IRIDESCENCE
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
#endif`,rl=`#ifdef USE_BUMPMAP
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
#endif`,sl=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,al=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,ol=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,ll=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,cl=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,ul=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,fl=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,hl=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,dl=`#define PI 3.141592653589793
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
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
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
} // validated`,pl=`vec3 transformedNormal = objectNormal;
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
#endif`,Al=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,gl=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,ml=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,_l=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Ml="gl_FragColor = linearToOutputTexel( gl_FragColor );",El=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,vl=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,xl=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,Bl=`#ifdef USE_ENVMAP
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
#endif`,wl=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Sl=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,Cl=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Tl=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,bl=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,yl=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Il=`#ifdef USE_GRADIENTMAP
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
}`,Rl=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Dl=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Fl=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Pl=`uniform bool receiveShadow;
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
	vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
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
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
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
#endif
#include <lightprobes_pars_fragment>`,Ul=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					vec3 bentNormal = cross( bitangent, viewDir );
					bentNormal = normalize( cross( bentNormal, bitangent ) );
					bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
					return getIBLRetroRadiance( viewDir, bentNormal, roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,Ll=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Nl=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Ql=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Gl=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Ol=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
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
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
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
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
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
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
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
#endif`,Hl=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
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
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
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
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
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
		return 0.5 / max( gv + gl, EPSILON );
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
		float roughness = max( material.clearcoatRoughness, 0.045 );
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
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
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
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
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
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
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
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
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
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = texture2D( ltc_1, uvClearcoat );
			vec4 t2Clearcoat = texture2D( ltc_2, uvClearcoat );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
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
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
 	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuse = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness ) * ( 1.0 - totalScatteringDielectric );
	#else
		vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	#endif
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,kl=`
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
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = texture2D( dfgLUT, vec2( material.roughness, dotNVms ) ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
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
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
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
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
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
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,Vl=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			iblIrradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,zl=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Wl=`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5;
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = texture( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ) );
	vec4 s1 = texture( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ) );
	vec4 s2 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s3 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s4 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s5 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s6 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ) );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,Yl=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Xl=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Jl=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,ql=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Zl=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Kl=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,jl=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,$l=`#if defined( USE_POINTS_UV )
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
#endif`,ec=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,tc=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,nc=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,ic=`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,rc=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,sc=`#ifdef USE_MORPHTARGETS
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
#endif`,ac=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,oc=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
	#ifdef DOUBLE_SIDED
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
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,lc=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,cc=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,uc=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,fc=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,hc=`#ifdef USE_NORMALMAP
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
#endif`,dc=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,pc=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Ac=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,gc=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,mc=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,_c=`vec3 packNormalToRGB( const in vec3 normal ) {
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
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,Mc=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Ec=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,vc=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,xc=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Bc=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,wc=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Sc=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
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
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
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
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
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
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureCube( shadowMap, bd3D ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,Cc=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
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
#endif`,Tc=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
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
#endif`,bc=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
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
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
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
}`,yc=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Ic=`#ifdef USE_SKINNING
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
#endif`,Rc=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Dc=`#ifdef USE_SKINNING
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
#endif`,Fc=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Pc=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Uc=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Lc=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,Nc=`#ifdef USE_TRANSMISSION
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
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,Qc=`#ifdef USE_TRANSMISSION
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
#endif`,Gc=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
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
#endif`,Oc=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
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
#endif`,Hc=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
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
#endif`,kc=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const Vc=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,zc=`uniform sampler2D t2D;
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
}`,Wc=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Yc=`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Xc=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Jc=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,qc=`#include <common>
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
}`,Zc=`#if DEPTH_PACKING == 3200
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
}`,Kc=`#define DISTANCE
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
}`,jc=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,$c=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,eu=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,tu=`uniform float scale;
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
}`,nu=`uniform vec3 diffuse;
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
}`,iu=`#include <common>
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
}`,ru=`uniform vec3 diffuse;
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
}`,su=`#define LAMBERT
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
}`,au=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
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
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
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
}`,ou=`#define MATCAP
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
}`,lu=`#define MATCAP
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
}`,cu=`#define NORMAL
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
}`,uu=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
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
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,fu=`#define PHONG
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
}`,hu=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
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
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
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
}`,du=`#define STANDARD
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
}`,pu=`#define STANDARD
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
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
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
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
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
}`,Au=`#define TOON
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
}`,gu=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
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
}`,mu=`uniform float size;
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
}`,_u=`uniform vec3 diffuse;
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
}`,Mu=`#include <common>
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
}`,Eu=`uniform vec3 color;
uniform float opacity;
#include <common>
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
	#include <premultiplied_alpha_fragment>
}`,vu=`uniform float rotation;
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
}`,xu=`uniform vec3 diffuse;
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
}`,Ne={alphahash_fragment:zo,alphahash_pars_fragment:Wo,alphamap_fragment:Yo,alphamap_pars_fragment:Xo,alphatest_fragment:Jo,alphatest_pars_fragment:qo,aomap_fragment:Zo,aomap_pars_fragment:Ko,batching_pars_vertex:jo,batching_vertex:$o,begin_vertex:el,beginnormal_vertex:tl,bsdfs:nl,iridescence_fragment:il,bumpmap_pars_fragment:rl,clipping_planes_fragment:sl,clipping_planes_pars_fragment:al,clipping_planes_pars_vertex:ol,clipping_planes_vertex:ll,color_fragment:cl,color_pars_fragment:ul,color_pars_vertex:fl,color_vertex:hl,common:dl,defaultnormal_vertex:pl,displacementmap_pars_vertex:Al,displacementmap_vertex:gl,emissivemap_fragment:ml,emissivemap_pars_fragment:_l,colorspace_fragment:Ml,colorspace_pars_fragment:El,envmap_fragment:vl,envmap_common_pars_fragment:xl,envmap_pars_fragment:Bl,envmap_pars_vertex:wl,envmap_physical_pars_fragment:Ul,envmap_vertex:Sl,fog_vertex:Cl,fog_pars_vertex:Tl,fog_fragment:bl,fog_pars_fragment:yl,gradientmap_pars_fragment:Il,lightmap_pars_fragment:Rl,lights_lambert_fragment:Dl,lights_lambert_pars_fragment:Fl,lights_pars_begin:Pl,lights_toon_fragment:Ll,lights_toon_pars_fragment:Nl,lights_phong_fragment:Ql,lights_phong_pars_fragment:Gl,lights_physical_fragment:Ol,lights_physical_pars_fragment:Hl,lights_fragment_begin:kl,lights_fragment_maps:Vl,lights_fragment_end:zl,lightprobes_pars_fragment:Wl,logdepthbuf_fragment:Yl,logdepthbuf_pars_fragment:Xl,logdepthbuf_pars_vertex:Jl,logdepthbuf_vertex:ql,map_fragment:Zl,map_pars_fragment:Kl,map_particle_fragment:jl,map_particle_pars_fragment:$l,metalnessmap_fragment:ec,metalnessmap_pars_fragment:tc,morphinstance_vertex:nc,morphcolor_vertex:ic,morphnormal_vertex:rc,morphtarget_pars_vertex:sc,morphtarget_vertex:ac,normal_fragment_begin:oc,normal_fragment_maps:lc,normal_pars_fragment:cc,normal_pars_vertex:uc,normal_vertex:fc,normalmap_pars_fragment:hc,clearcoat_normal_fragment_begin:dc,clearcoat_normal_fragment_maps:pc,clearcoat_pars_fragment:Ac,iridescence_pars_fragment:gc,opaque_fragment:mc,packing:_c,premultiplied_alpha_fragment:Mc,project_vertex:Ec,dithering_fragment:vc,dithering_pars_fragment:xc,roughnessmap_fragment:Bc,roughnessmap_pars_fragment:wc,shadowmap_pars_fragment:Sc,shadowmap_pars_vertex:Cc,shadowmap_vertex:Tc,shadowmask_pars_fragment:bc,skinbase_vertex:yc,skinning_pars_vertex:Ic,skinning_vertex:Rc,skinnormal_vertex:Dc,specularmap_fragment:Fc,specularmap_pars_fragment:Pc,tonemapping_fragment:Uc,tonemapping_pars_fragment:Lc,transmission_fragment:Nc,transmission_pars_fragment:Qc,uv_pars_fragment:Gc,uv_pars_vertex:Oc,uv_vertex:Hc,worldpos_vertex:kc,background_vert:Vc,background_frag:zc,backgroundCube_vert:Wc,backgroundCube_frag:Yc,cube_vert:Xc,cube_frag:Jc,depth_vert:qc,depth_frag:Zc,distance_vert:Kc,distance_frag:jc,equirect_vert:$c,equirect_frag:eu,linedashed_vert:tu,linedashed_frag:nu,meshbasic_vert:iu,meshbasic_frag:ru,meshlambert_vert:su,meshlambert_frag:au,meshmatcap_vert:ou,meshmatcap_frag:lu,meshnormal_vert:cu,meshnormal_frag:uu,meshphong_vert:fu,meshphong_frag:hu,meshphysical_vert:du,meshphysical_frag:pu,meshtoon_vert:Au,meshtoon_frag:gu,points_vert:mu,points_frag:_u,shadow_vert:Mu,shadow_frag:Eu,sprite_vert:vu,sprite_frag:xu},Ae={common:{diffuse:{value:new Ge(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Fe},alphaMap:{value:null},alphaMapTransform:{value:new Fe},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Fe}},envmap:{envMap:{value:null},envMapRotation:{value:new Fe},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Fe}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Fe}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Fe},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Fe},normalScale:{value:new We(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Fe},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Fe}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Fe}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Fe}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Ge(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new Ge(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Fe},alphaTest:{value:0},uvTransform:{value:new Fe}},sprite:{diffuse:{value:new Ge(16777215)},opacity:{value:1},center:{value:new We(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Fe},alphaMap:{value:null},alphaMapTransform:{value:new Fe},alphaTest:{value:0}}},qt={basic:{uniforms:yt([Ae.common,Ae.specularmap,Ae.envmap,Ae.aomap,Ae.lightmap,Ae.fog]),vertexShader:Ne.meshbasic_vert,fragmentShader:Ne.meshbasic_frag},lambert:{uniforms:yt([Ae.common,Ae.specularmap,Ae.envmap,Ae.aomap,Ae.lightmap,Ae.emissivemap,Ae.bumpmap,Ae.normalmap,Ae.displacementmap,Ae.fog,Ae.lights,{emissive:{value:new Ge(0)},envMapIntensity:{value:1}}]),vertexShader:Ne.meshlambert_vert,fragmentShader:Ne.meshlambert_frag},phong:{uniforms:yt([Ae.common,Ae.specularmap,Ae.envmap,Ae.aomap,Ae.lightmap,Ae.emissivemap,Ae.bumpmap,Ae.normalmap,Ae.displacementmap,Ae.fog,Ae.lights,{emissive:{value:new Ge(0)},specular:{value:new Ge(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:Ne.meshphong_vert,fragmentShader:Ne.meshphong_frag},standard:{uniforms:yt([Ae.common,Ae.envmap,Ae.aomap,Ae.lightmap,Ae.emissivemap,Ae.bumpmap,Ae.normalmap,Ae.displacementmap,Ae.roughnessmap,Ae.metalnessmap,Ae.fog,Ae.lights,{emissive:{value:new Ge(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Ne.meshphysical_vert,fragmentShader:Ne.meshphysical_frag},toon:{uniforms:yt([Ae.common,Ae.aomap,Ae.lightmap,Ae.emissivemap,Ae.bumpmap,Ae.normalmap,Ae.displacementmap,Ae.gradientmap,Ae.fog,Ae.lights,{emissive:{value:new Ge(0)}}]),vertexShader:Ne.meshtoon_vert,fragmentShader:Ne.meshtoon_frag},matcap:{uniforms:yt([Ae.common,Ae.bumpmap,Ae.normalmap,Ae.displacementmap,Ae.fog,{matcap:{value:null}}]),vertexShader:Ne.meshmatcap_vert,fragmentShader:Ne.meshmatcap_frag},points:{uniforms:yt([Ae.points,Ae.fog]),vertexShader:Ne.points_vert,fragmentShader:Ne.points_frag},dashed:{uniforms:yt([Ae.common,Ae.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Ne.linedashed_vert,fragmentShader:Ne.linedashed_frag},depth:{uniforms:yt([Ae.common,Ae.displacementmap]),vertexShader:Ne.depth_vert,fragmentShader:Ne.depth_frag},normal:{uniforms:yt([Ae.common,Ae.bumpmap,Ae.normalmap,Ae.displacementmap,{opacity:{value:1}}]),vertexShader:Ne.meshnormal_vert,fragmentShader:Ne.meshnormal_frag},sprite:{uniforms:yt([Ae.sprite,Ae.fog]),vertexShader:Ne.sprite_vert,fragmentShader:Ne.sprite_frag},background:{uniforms:{uvTransform:{value:new Fe},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Ne.background_vert,fragmentShader:Ne.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Fe}},vertexShader:Ne.backgroundCube_vert,fragmentShader:Ne.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Ne.cube_vert,fragmentShader:Ne.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Ne.equirect_vert,fragmentShader:Ne.equirect_frag},distance:{uniforms:yt([Ae.common,Ae.displacementmap,{referencePosition:{value:new k},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Ne.distance_vert,fragmentShader:Ne.distance_frag},shadow:{uniforms:yt([Ae.lights,Ae.fog,{color:{value:new Ge(0)},opacity:{value:1}}]),vertexShader:Ne.shadow_vert,fragmentShader:Ne.shadow_frag}};qt.physical={uniforms:yt([qt.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Fe},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Fe},clearcoatNormalScale:{value:new We(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Fe},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new Fe},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Fe},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Fe},sheen:{value:0},sheenColor:{value:new Ge(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Fe},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Fe},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Fe},transmissionSamplerSize:{value:new We},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Fe},attenuationDistance:{value:0},attenuationColor:{value:new Ge(0)},specularColor:{value:new Ge(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Fe},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Fe},anisotropyVector:{value:new We},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Fe}}]),vertexShader:Ne.meshphysical_vert,fragmentShader:Ne.meshphysical_frag};const Ni={r:0,b:0,g:0},Bu=new ze,Ea=new Fe;Ea.set(-1,0,0,0,1,0,0,0,1);function wu(i,e,t,n,r,s){const a=new Ge(0);let o=r===!0?0:1,l,c,u=null,A=0,h=null;function p(x){let T=x.isScene===!0?x.background:null;if(T&&T.isTexture){const B=x.backgroundBlurriness>0;T=e.get(T,B)}return T}function _(x){let T=!1;const B=p(x);B===null?d(a,o):B&&B.isColor&&(d(B,1),T=!0);const C=i.xr.getEnvironmentBlendMode();C==="additive"?t.buffers.color.setClear(0,0,0,1,s):C==="alpha-blend"&&t.buffers.color.setClear(0,0,0,0,s),(i.autoClear||T)&&(t.buffers.depth.setTest(!0),t.buffers.depth.setMask(!0),t.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function E(x,T){const B=p(T);B&&B.isCubeTexture?(c===void 0&&(c=new Gt(new ui(1,1,1),new mn({name:"BackgroundCubeMaterial",uniforms:Yn(qt.backgroundCube.uniforms),vertexShader:qt.backgroundCube.vertexShader,fragmentShader:qt.backgroundCube.fragmentShader,side:1,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(C,S,g){this.matrixWorld.copyPosition(g.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(c)),c.material.uniforms.envMap.value=B,c.material.uniforms.backgroundBlurriness.value=T.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=T.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(Bu.makeRotationFromEuler(T.backgroundRotation)).transpose(),B.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(Ea),c.material.toneMapped=Ve.getTransfer(B.colorSpace)!==$e,(u!==B||A!==B.version||h!==i.toneMapping)&&(c.material.needsUpdate=!0,u=B,A=B.version,h=i.toneMapping),c.layers.enableAll(),x.unshift(c,c.geometry,c.material,0,0,null)):B&&B.isTexture&&(l===void 0&&(l=new Gt(new fi(2,2),new mn({name:"BackgroundMaterial",uniforms:Yn(qt.background.uniforms),vertexShader:qt.background.vertexShader,fragmentShader:qt.background.fragmentShader,side:0,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(l)),l.material.uniforms.t2D.value=B,l.material.uniforms.backgroundIntensity.value=T.backgroundIntensity,l.material.toneMapped=Ve.getTransfer(B.colorSpace)!==$e,B.matrixAutoUpdate===!0&&B.updateMatrix(),l.material.uniforms.uvTransform.value.copy(B.matrix),(u!==B||A!==B.version||h!==i.toneMapping)&&(l.material.needsUpdate=!0,u=B,A=B.version,h=i.toneMapping),l.layers.enableAll(),x.unshift(l,l.geometry,l.material,0,0,null))}function d(x,T){x.getRGB(Ni,Aa(i)),t.buffers.color.setClear(Ni.r,Ni.g,Ni.b,T,s)}function f(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0)}return{getClearColor:function(){return a},setClearColor:function(x,T=1){a.set(x),o=T,d(a,o)},getClearAlpha:function(){return o},setClearAlpha:function(x){o=x,d(a,o)},render:_,addToRenderList:E,dispose:f}}function Su(i,e){const t=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},r=h(null);let s=r,a=!1;function o(F,G,Q,y,H){let J=!1;const O=A(F,y,Q,G);s!==O&&(s=O,c(s.object)),J=p(F,y,Q,H),J&&_(F,y,Q,H),H!==null&&e.update(H,i.ELEMENT_ARRAY_BUFFER),(J||a)&&(a=!1,B(F,G,Q,y),H!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,e.get(H).buffer))}function l(){return i.createVertexArray()}function c(F){return i.bindVertexArray(F)}function u(F){return i.deleteVertexArray(F)}function A(F,G,Q,y){const H=y.wireframe===!0;let J=n[G.id];J===void 0&&(J={},n[G.id]=J);const O=F.isInstancedMesh===!0?F.id:0;let $=J[O];$===void 0&&($={},J[O]=$);let z=$[Q.id];z===void 0&&(z={},$[Q.id]=z);let j=z[H];return j===void 0&&(j=h(l()),z[H]=j),j}function h(F){const G=[],Q=[],y=[];for(let H=0;H<t;H++)G[H]=0,Q[H]=0,y[H]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:G,enabledAttributes:Q,attributeDivisors:y,object:F,attributes:{},index:null}}function p(F,G,Q,y){const H=s.attributes,J=G.attributes;let O=0;const $=Q.getAttributes();for(const z in $)if($[z].location>=0){const ee=H[z];let me=J[z];if(me===void 0&&(z==="instanceMatrix"&&F.instanceMatrix&&(me=F.instanceMatrix),z==="instanceColor"&&F.instanceColor&&(me=F.instanceColor)),ee===void 0||ee.attribute!==me||me&&ee.data!==me.data)return!0;O++}return s.attributesNum!==O||s.index!==y}function _(F,G,Q,y){const H={},J=G.attributes;let O=0;const $=Q.getAttributes();for(const z in $)if($[z].location>=0){let ee=J[z];ee===void 0&&(z==="instanceMatrix"&&F.instanceMatrix&&(ee=F.instanceMatrix),z==="instanceColor"&&F.instanceColor&&(ee=F.instanceColor));const me={};me.attribute=ee,ee&&ee.data&&(me.data=ee.data),H[z]=me,O++}s.attributes=H,s.attributesNum=O,s.index=y}function E(){const F=s.newAttributes;for(let G=0,Q=F.length;G<Q;G++)F[G]=0}function d(F){f(F,0)}function f(F,G){const Q=s.newAttributes,y=s.enabledAttributes,H=s.attributeDivisors;Q[F]=1,y[F]===0&&(i.enableVertexAttribArray(F),y[F]=1),H[F]!==G&&(i.vertexAttribDivisor(F,G),H[F]=G)}function x(){const F=s.newAttributes,G=s.enabledAttributes;for(let Q=0,y=G.length;Q<y;Q++)G[Q]!==F[Q]&&(i.disableVertexAttribArray(Q),G[Q]=0)}function T(F,G,Q,y,H,J,O){O===!0?i.vertexAttribIPointer(F,G,Q,H,J):i.vertexAttribPointer(F,G,Q,y,H,J)}function B(F,G,Q,y){E();const H=y.attributes,J=Q.getAttributes(),O=G.defaultAttributeValues;for(const $ in J){const z=J[$];if(z.location>=0){let j=H[$];if(j===void 0&&($==="instanceMatrix"&&F.instanceMatrix&&(j=F.instanceMatrix),$==="instanceColor"&&F.instanceColor&&(j=F.instanceColor)),j!==void 0){const ee=j.normalized,me=j.itemSize,ye=e.get(j);if(ye===void 0)continue;const W=ye.buffer,he=ye.type,_e=ye.bytesPerElement,Se=he===i.INT||he===i.UNSIGNED_INT||j.gpuType===1013;if(j.isInterleavedBufferAttribute){const de=j.data,Re=de.isInterleavedBuffer===!0?de.stride:de.itemSize,st=j.offset;if(de.isInstancedInterleavedBuffer||de.isInstancedBufferAttribute){for(let Ce=0;Ce<z.locationSize;Ce++)f(z.location+Ce,de.meshPerAttribute);F.isInstancedMesh!==!0&&y._maxInstanceCount===void 0&&(y._maxInstanceCount=de.meshPerAttribute*de.count)}else for(let Ce=0;Ce<z.locationSize;Ce++)d(z.location+Ce);i.bindBuffer(i.ARRAY_BUFFER,W);for(let Ce=0;Ce<z.locationSize;Ce++)T(z.location+Ce,me/z.locationSize,he,ee,Re*_e,(st+me/z.locationSize*Ce)*_e,Se)}else{if(j.isInstancedBufferAttribute){for(let de=0;de<z.locationSize;de++)f(z.location+de,j.meshPerAttribute);F.isInstancedMesh!==!0&&y._maxInstanceCount===void 0&&(y._maxInstanceCount=j.meshPerAttribute*j.count)}else for(let de=0;de<z.locationSize;de++)d(z.location+de);i.bindBuffer(i.ARRAY_BUFFER,W);for(let de=0;de<z.locationSize;de++)T(z.location+de,me/z.locationSize,he,ee,me*_e,me/z.locationSize*de*_e,Se)}}else if(O!==void 0){const ee=O[$];if(ee!==void 0)switch(ee.length){case 2:i.vertexAttrib2fv(z.location,ee);break;case 3:i.vertexAttrib3fv(z.location,ee);break;case 4:i.vertexAttrib4fv(z.location,ee);break;default:i.vertexAttrib1fv(z.location,ee)}}}}x()}function C(){L();for(const F in n){const G=n[F];for(const Q in G){const y=G[Q];for(const H in y){const J=y[H];for(const O in J)u(J[O].object),delete J[O];delete y[H]}}delete n[F]}}function S(F){if(n[F.id]===void 0)return;const G=n[F.id];for(const Q in G){const y=G[Q];for(const H in y){const J=y[H];for(const O in J)u(J[O].object),delete J[O];delete y[H]}}delete n[F.id]}function g(F){for(const G in n){const Q=n[G];for(const y in Q){const H=Q[y];if(H[F.id]===void 0)continue;const J=H[F.id];for(const O in J)u(J[O].object),delete J[O];delete H[F.id]}}}function v(F){for(const G in n){const Q=n[G],y=F.isInstancedMesh===!0?F.id:0,H=Q[y];if(H!==void 0){for(const J in H){const O=H[J];for(const $ in O)u(O[$].object),delete O[$];delete H[J]}delete Q[y],Object.keys(Q).length===0&&delete n[G]}}}function L(){R(),a=!0,s!==r&&(s=r,c(s.object))}function R(){r.geometry=null,r.program=null,r.wireframe=!1}return{setup:o,reset:L,resetDefaultState:R,dispose:C,releaseStatesOfGeometry:S,releaseStatesOfObject:v,releaseStatesOfProgram:g,initAttributes:E,enableAttribute:d,disableUnusedAttributes:x}}function Cu(i,e,t){let n;function r(l){n=l}function s(l,c){i.drawArrays(n,l,c),t.update(c,n,1)}function a(l,c,u){u!==0&&(i.drawArraysInstanced(n,l,c,u),t.update(c,n,u))}function o(l,c,u){if(u===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,l,0,c,0,u);let h=0;for(let p=0;p<u;p++)h+=c[p];t.update(h,n,1)}this.setMode=r,this.render=s,this.renderInstances=a,this.renderMultiDraw=o}function Tu(i,e,t,n){let r;function s(){if(r!==void 0)return r;if(e.has("EXT_texture_filter_anisotropic")===!0){const g=e.get("EXT_texture_filter_anisotropic");r=i.getParameter(g.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else r=0;return r}function a(g){return!(g!==1023&&n.convert(g)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(g){const v=g===1016&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(g!==1009&&g!==1015&&!v&&n.convert(g)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE))}function l(g){if(g==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";g="mediump"}return g==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=t.precision!==void 0?t.precision:"highp";const u=l(c);u!==c&&(be("WebGLRenderer:",c,"not supported, using",u,"instead."),c=u);const A=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),h=t.logarithmicDepthBuffer===!0&&A===!1;t.reversedDepthBuffer===!0&&A===!1&&be("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),t.logarithmicDepthBuffer===!0&&A===!0&&be("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");const p=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),_=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),E=i.getParameter(i.MAX_TEXTURE_SIZE),d=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),f=i.getParameter(i.MAX_VERTEX_ATTRIBS),x=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),T=i.getParameter(i.MAX_VARYING_VECTORS),B=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),C=i.getParameter(i.MAX_SAMPLES),S=i.getParameter(i.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:s,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:h,reversedDepthBuffer:A,maxTextures:p,maxVertexTextures:_,maxTextureSize:E,maxCubemapSize:d,maxAttributes:f,maxVertexUniforms:x,maxVaryings:T,maxFragmentUniforms:B,maxSamples:C,samples:S}}function bu(i){const e=this;let t=null,n=0,r=!1,s=!1;const a=new An,o=new Fe,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(A,h){const p=A.length!==0||h||n!==0||r;return r=h,n=A.length,p},this.beginShadows=function(){s=!0,u(null)},this.endShadows=function(){s=!1},this.setGlobalState=function(A,h){t=u(A,h,0)},this.setState=function(A,h,p){const _=A.clippingPlanes,E=A.clipIntersection,d=A.clipShadows,f=i.get(A);if(!r||_===null||_.length===0||s&&!d)s?u(null):c();else{const x=s?0:n,T=x*4;let B=f.clippingState||null;l.value=B,B=u(_,h,T,p);for(let C=0;C!==T;++C)B[C]=t[C];f.clippingState=B,this.numIntersection=E?this.numPlanes:0,this.numPlanes+=x}};function c(){l.value!==t&&(l.value=t,l.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0}function u(A,h,p,_){const E=A!==null?A.length:0;let d=null;if(E!==0){if(d=l.value,_!==!0||d===null){const f=p+E*4,x=h.matrixWorldInverse;o.getNormalMatrix(x),(d===null||d.length<f)&&(d=new Float32Array(f));for(let T=0,B=p;T!==E;++T,B+=4)a.copy(A[T]).applyMatrix4(x,o),a.normal.toArray(d,B),d[B+3]=a.constant}l.value=d,l.needsUpdate=!0}return e.numPlanes=E,e.numIntersection=0,d}}class Lr extends Kt{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;const n={width:e,height:e,depth:1},r=[n,n,n,n,n,n];this.texture=new ha(r),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;const n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},r=new ui(5,5,5),s=new mn({name:"CubemapFromEquirect",uniforms:Yn(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:1,blending:0});s.uniforms.tEquirect.value=t;const a=new Gt(r,s),o=t.minFilter;return t.minFilter===1008&&(t.minFilter=1006),new Tr(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,r=!0){const s=e.getRenderTarget();for(let a=0;a<6;a++)e.setRenderTarget(this,a),e.clear(t,n,r);e.setRenderTarget(s)}}const Ds=256,yu=3,Iu=20,va=256,xa=16,Ru=3,Du=new k,Fu=new Ge;class Xi{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new Tr(1,10,null),this._boxMesh=new Gt(new ui(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,n=.1,r=100,s={}){const{size:a=256,position:o=Du}=s,l=this._renderer;this._setSize(a);const c=this._allocateTarget(),u=this._getSourceTarget(!0);t>0&&(u.texture.mipmapsAutoUpdate=!1);const A=l.autoClear,h=l.autoClearColor,p=l.autoClearDepth,_=l.autoClearStencil,E=e.background;l.autoClear=!0,l.autoClearColor=!0,l.autoClearDepth=!0,l.autoClearStencil=!0,E===null&&(e.background=l.getClearColor(Fu));const d=new Tr(n,r,u);return d.position.copy(o),d.update(l,e),l.autoClear=A,l.autoClearColor=h,l.autoClearDepth=p,l.autoClearStencil=_,e.background=E,t>0&&(u.texture.mipmapsAutoUpdate=!0,this._blur(c,t)),this._applyPMREM(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Us(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Ps(),this._compileMaterial(this._equirectMaterial))}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._boxMesh.geometry.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(Ds,ia(e))}_fromTexture(e,t){e.mapping===301||e.mapping===302?this._setSize(e.image.length===0?Ds:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);const n=t||this._allocateTarget();return this._textureToCubemap(e),this._applyPMREM(n),n}_allocateTarget(){const e=this._cubeSize,t=Fs(e,!1,!1),n=Math.log2(e)-yu;for(let r=0;r<=n;r++)t.texture.mipmaps.push({width:e>>r,height:e>>r});return t.texture.name="PMREM",t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){const t=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==t||e&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=Fs(t,!0,e)),this._sourceTarget}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(e,t,n){const r=this._boxMesh,s=this._cubeCamera;r.material=n,s.renderTarget=e,s.activeMipmapLevel=t;const a=e.width>>t;e.viewport.set(0,0,a,a),s.update(this._renderer,r),e.viewport.set(0,0,e.width,e.height)}_textureToCubemap(e){let t;e.mapping===301||e.mapping===302?(this._cubemapMaterial===null&&(this._cubemapMaterial=Us()),t=this._cubemapMaterial,t.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=Ps()),t=this._equirectMaterial),t.uniforms.envMap.value=e,this._renderCube(this._getSourceTarget(),0,t)}_applyPMREM(e){this._ggxMaterial===null&&(this._ggxMaterial=Pu(),this._integrationMaterial=Uu());const t=this._cubeSize,n=e.texture.mipmaps.length-1,r=this._ggxMaterial.uniforms;r.envMap.value=this._sourceTarget.texture;const s=this._integrationMaterial.uniforms;s.envMap.value=this._sourceTarget.texture,s.sourceLod.value=Math.log2(t/xa);for(let a=0;a<=n;a++){const o=Xi.lodToRoughness(a,n);if(a>n-Ru)s.roughness.value=o,this._renderCube(e,a,this._integrationMaterial);else{const l=o>0?Math.log2(t)+.5*Math.log2(6/(va*Math.pow(o,4)))+.5:0;r.roughness.value=o,r.lodBias.value=l,this._renderCube(e,a,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=Lu());const n=this._blurMaterial,r=n.uniforms,s=this._sourceTarget;r.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,r.envMap.value=s.texture,this._renderCube(e,0,n),r.envMap.value=e.texture,this._renderCube(s,0,n)}}function Fs(i,e,t){return new Lr(i,{minFilter:1008,generateMipmaps:e,type:1016,colorSpace:zi,depthBuffer:t})}function hi(i,e,t){return new mn({name:i,uniforms:e,vertexShader:Ne.cube_vert,fragmentShader:t,side:1,blending:0,depthTest:!1,depthWrite:!1})}function Pu(){return hi("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${va}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function Uu(){return hi("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:xa}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function Lu(){return hi("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${Iu}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function Ps(){return hi("PMREMEquirectangularToCubemap",{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function Us(){return hi("PMREMCubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

		}
	`)}function Nu(i){let e=new WeakMap,t=new WeakMap,n=null;function r(h,p=!1){return h==null?null:p?a(h):s(h)}function s(h){if(h&&h.isTexture){const p=h.mapping;if(p===303||p===304)if(e.has(h)){const _=e.get(h).texture;return o(_,h.mapping)}else{const _=h.image;if(_&&_.height>0){const E=new Lr(_.height);return E.fromEquirectangularTexture(i,h),e.set(h,E),h.addEventListener("dispose",c),o(E.texture,h.mapping)}else return null}}return h}function a(h){if(h&&h.isTexture&&h.isPMREMTexture!==!0){const p=h.mapping,_=p===303||p===304,E=p===301||p===302;if(_||E){let d=t.get(h);const f=d!==void 0?d.texture.pmremVersion:0;if(h.isRenderTargetTexture&&h.pmremVersion!==f)return n===null&&(n=new Xi(i)),d=_?n.fromEquirectangular(h,d):n.fromCubemap(h,d),d.texture.pmremVersion=h.pmremVersion,t.set(h,d),d.texture;if(d!==void 0)return d.texture;{const x=h.image;return _&&x&&x.height>0||E&&x&&l(x)?(n===null&&(n=new Xi(i)),d=_?n.fromEquirectangular(h):n.fromCubemap(h),d.texture.pmremVersion=h.pmremVersion,t.set(h,d),h.addEventListener("dispose",u),d.texture):null}}}return h}function o(h,p){return p===303?h.mapping=301:p===304&&(h.mapping=302),h}function l(h){let p=0;const _=6;for(let E=0;E<_;E++)h[E]!==void 0&&p++;return p===_}function c(h){const p=h.target;p.removeEventListener("dispose",c);const _=e.get(p);_!==void 0&&(e.delete(p),_.dispose())}function u(h){const p=h.target;p.removeEventListener("dispose",u);const _=t.get(p);_!==void 0&&(t.delete(p),_.dispose())}function A(){e=new WeakMap,t=new WeakMap,n!==null&&(n.dispose(),n=null)}return{get:r,dispose:A}}function Qu(i){const e={};function t(n){if(e[n]!==void 0)return e[n];const r=i.getExtension(n);return e[n]=r,r}return{has:function(n){return t(n)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(n){const r=t(n);return r===null&&Oi("WebGLRenderer: "+n+" extension not supported."),r}}}function Gu(i,e,t,n){const r={},s=new WeakMap,a=new FinalizationRegistry(_=>delete r[_]);function o(_){l(_.target)}function l(_){_.index!==null&&e.remove(_.index);for(const d in _.attributes)e.remove(_.attributes[d]);_.removeEventListener("dispose",o),delete r[_.id],a.unregister(_);const E=s.get(_);E&&(e.remove(E),s.delete(_)),n.releaseStatesOfGeometry(_),_.isInstancedBufferGeometry===!0&&delete _._maxInstanceCount,t.memory.geometries--}function c(_,E){return r[E.id]!==void 0||(E.addEventListener("dispose",o),r[E.id]=new WeakRef(E),a.register(E,E.id,E),t.memory.geometries++),E}function u(_){const E=_.attributes;for(const d in E)e.update(E[d],i.ARRAY_BUFFER)}function A(_){const E=_.index,d=_.attributes.position;let f=0;if(d===void 0)return;const x=E!==null?E.array.length:d.array.length/3-1,T=d.count>=65535?ca:Zi,B=new T(Math.ceil(x/3)*6,1),C=B.array;if(E!==null){const g=E.array;f=E.version;for(let v=0,L=0;v<x;v+=3){const R=g[v+0],F=g[v+1],G=g[v+2];C[L++]=R,C[L++]=F,C[L++]=F,C[L++]=G,C[L++]=G,C[L++]=R}}else{f=d.version;for(let g=0,v=0;g<x;g+=3){const L=g+0,R=g+1,F=g+2;C[v++]=L,C[v++]=R,C[v++]=R,C[v++]=F,C[v++]=F,C[v++]=L}}B.version=f;const S=s.get(_);S&&e.remove(S),s.set(_,B)}function h(_){const E=s.get(_);if(E){const d=_.index;d!==null&&E.version<d.version&&A(_)}else A(_);return s.get(_)}function p(){for(const _ in r){const E=r[_].deref();E!==void 0&&l(E)}}return{get:c,update:u,getWireframeAttribute:h,dispose:p}}function Ou(i,e,t){let n;function r(A){n=A}let s,a;function o(A){s=A.type,a=A.bytesPerElement}function l(A,h){i.drawElements(n,h,s,A*a),t.update(h,n,1)}function c(A,h,p){p!==0&&(i.drawElementsInstanced(n,h,s,A*a,p),t.update(h,n,p))}function u(A,h,p){if(p===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,h,0,s,A,0,p);let E=0;for(let d=0;d<p;d++)E+=h[d];t.update(E,n,1)}this.setMode=r,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=u}function Hu(i){const e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function n(s,a,o){switch(t.calls++,a){case i.TRIANGLES:t.triangles+=o*(s/3);break;case i.LINES:t.lines+=o*(s/2);break;case i.LINE_STRIP:t.lines+=o*(s-1);break;case i.LINE_LOOP:t.lines+=o*s;break;case i.POINTS:t.points+=o*s;break;default:Ze("WebGLInfo: Unknown draw mode:",a);break}}function r(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:r,update:n}}function ku(i,e,t){const n=new WeakMap,r=new et;function s(a,o,l){const c=a.morphTargetInfluences,u=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,A=u!==void 0?u.length:0;let h=n.get(o);if(h===void 0||h.count!==A){let L=function(){g.dispose(),n.delete(o),o.removeEventListener("dispose",L)};h!==void 0&&h.texture.dispose();const p=o.morphAttributes.position!==void 0,_=o.morphAttributes.normal!==void 0,E=o.morphAttributes.color!==void 0,d=o.morphAttributes.position||[],f=o.morphAttributes.normal||[],x=o.morphAttributes.color||[];let T=0;p===!0&&(T=1),_===!0&&(T=2),E===!0&&(T=3);let B=o.attributes.position.count*T,C=1;B>e.maxTextureSize&&(C=Math.ceil(B/e.maxTextureSize),B=e.maxTextureSize);const S=new Float32Array(B*C*4*A),g=new aa(S,B,C,A);g.type=1015,g.needsUpdate=!0;const v=T*4;for(let R=0;R<A;R++){const F=d[R],G=f[R],Q=x[R],y=B*C*4*R;for(let H=0;H<F.count;H++){const J=H*v;p===!0&&(r.fromBufferAttribute(F,H),S[y+J+0]=r.x,S[y+J+1]=r.y,S[y+J+2]=r.z,S[y+J+3]=0),_===!0&&(r.fromBufferAttribute(G,H),S[y+J+4]=r.x,S[y+J+5]=r.y,S[y+J+6]=r.z,S[y+J+7]=0),E===!0&&(r.fromBufferAttribute(Q,H),S[y+J+8]=r.x,S[y+J+9]=r.y,S[y+J+10]=r.z,S[y+J+11]=Q.itemSize===4?r.w:1)}}h={count:A,texture:g,size:new We(B,C)},n.set(o,h),o.addEventListener("dispose",L)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(i,"morphTexture",a.morphTexture,t);else{let p=0;for(let E=0;E<c.length;E++)p+=c[E];const _=o.morphTargetsRelative?1:1-p;l.getUniforms().setValue(i,"morphTargetBaseInfluence",_),l.getUniforms().setValue(i,"morphTargetInfluences",c)}l.getUniforms().setValue(i,"morphTargetsTexture",h.texture,t),l.getUniforms().setValue(i,"morphTargetsTextureSize",h.size)}return{update:s}}function Vu(i,e,t,n,r){let s=new WeakMap;function a(c){const u=r.render.frame,A=c.geometry,h=e.get(c,A);if(s.get(h)!==u&&(e.update(h),s.set(h,u)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),s.get(c)!==u&&(t.update(c.instanceMatrix,i.ARRAY_BUFFER),c.instanceColor!==null&&t.update(c.instanceColor,i.ARRAY_BUFFER),s.set(c,u))),c.isSkinnedMesh){const p=c.skeleton;s.get(p)!==u&&(p.update(),s.set(p,u))}return h}function o(){s=new WeakMap}function l(c){const u=c.target;u.removeEventListener("dispose",l),n.releaseStatesOfObject(u),t.remove(u.instanceMatrix),u.instanceColor!==null&&t.remove(u.instanceColor)}return{update:a,dispose:o}}const zu={1:"LINEAR_TONE_MAPPING",2:"REINHARD_TONE_MAPPING",3:"CINEON_TONE_MAPPING",4:"ACES_FILMIC_TONE_MAPPING",6:"AGX_TONE_MAPPING",7:"NEUTRAL_TONE_MAPPING",5:"CUSTOM_TONE_MAPPING"};function Wu(i,e,t,n,r,s){const a=new Kt(e,t,{type:i,depthBuffer:r,stencilBuffer:s,samples:n?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1});let o=null,l=null,c=null;const u=new on;u.setAttribute("position",new It([-1,3,0,-1,-1,0,3,-1,0],3)),u.setAttribute("uv",new It([0,2,0,0,2,0],2));const A=new Uo({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),h=new Gt(u,A),p=new _a(-1,1,1,-1,0,1);let _=null,E=null,d=!1,f,x=null,T=[],B=!1;this.setSize=function(C,S){a.setSize(C,S),o!==null&&o.setSize(C,S),l!==null&&l.setSize(C,S);for(let g=0;g<T.length;g++){const v=T[g];v.setSize&&v.setSize(C,S)}},this.setEffects=function(C){T=C,B=T.length>0&&T[0].isRenderPass===!0;const S=a.width,g=a.height;T.length>0&&o===null&&(o=new Kt(S,g,{type:1016,depthBuffer:!1,stencilBuffer:!1}),l=new Kt(S,g,{type:1016,depthBuffer:!1,stencilBuffer:!1}));const v=r===!0&&T.some(L=>L.needsDepthTexture===!0);v!==(a.depthTexture!==null)&&(v===!0&&c===null&&(c=new Wn(S,g),s===!0&&(c.format=1027,c.type=1020)),a.dispose(),a.depthTexture=v?c:null,a.resolveDepthBuffer=v,a.storeMultisampledDepthBuffer=v);for(let L=0;L<T.length;L++){const R=T[L];R.setSize&&R.setSize(S,g),v&&R.needsDepthTexture===!0&&R.setDepthTexture&&R.setDepthTexture(c)}},this.begin=function(C,S){if(d||C.toneMapping===0&&T.length===0)return!1;if(x=S,S!==null){const g=S.width,v=S.height;(a.width!==g||a.height!==v)&&this.setSize(g,v)}return B===!1&&C.setRenderTarget(a),f=C.toneMapping,C.toneMapping=0,!0},this.hasRenderPass=function(){return B},this.end=function(C,S){C.toneMapping=f,d=!0;let g=a,v=o;for(let L=0;L<T.length;L++){const R=T[L];R.enabled!==!1&&(R.render(C,v,g,S),R.needsSwap!==!1&&(g=v,v=v===o?l:o))}if(_!==C.outputColorSpace||E!==C.toneMapping){_=C.outputColorSpace,E=C.toneMapping,A.defines={},Ve.getTransfer(_)===$e&&(A.defines.SRGB_TRANSFER="");const L=zu[E];L&&(A.defines[L]=""),A.needsUpdate=!0}A.uniforms.tDiffuse.value=g.texture,C.setRenderTarget(x),C.render(h,p),x=null,d=!1},this.isCompositing=function(){return d},this.dispose=function(){a.dispose(),o!==null&&o.dispose(),l!==null&&l.dispose(),u.dispose(),A.dispose()}}const Ba=new Tt,wa=new Wn(1,1),Sa=new da(1),Ca=new aa,Ta=new co,ba=new ha,Ls=[],Ns=[],Qs=new Float32Array(16),Gs=new Float32Array(9),Os=new Float32Array(4);function Xn(i,e,t){const n=i[0];if(n<=0||n>0)return i;const r=e*t;let s=Ls[r];if(s===void 0&&(s=new Float32Array(r),Ls[r]=s),e!==0){n.toArray(s,0);for(let a=1,o=0;a!==e;++a)o+=t,i[a].toArray(s,o)}return s}function pt(i,e){if(i.length!==e.length)return!1;for(let t=0,n=i.length;t<n;t++)if(i[t]!==e[t])return!1;return!0}function At(i,e){for(let t=0,n=e.length;t<n;t++)i[t]=e[t]}function ji(i,e){let t=Ns[e];t===void 0&&(t=new Int32Array(e),Ns[e]=t);for(let n=0;n!==e;++n)t[n]=i.allocateTextureUnit();return t}function Yu(i,e){const t=this.cache;t[0]!==e&&(i.uniform1f(this.addr,e),t[0]=e)}function Xu(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(pt(t,e))return;i.uniform2fv(this.addr,e),At(t,e)}}function Ju(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(i.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(pt(t,e))return;i.uniform3fv(this.addr,e),At(t,e)}}function qu(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(pt(t,e))return;i.uniform4fv(this.addr,e),At(t,e)}}function Zu(i,e){const t=this.cache,n=e.elements;if(n===void 0){if(pt(t,e))return;i.uniformMatrix2fv(this.addr,!1,e),At(t,e)}else{if(pt(t,n))return;Os.set(n),i.uniformMatrix2fv(this.addr,!1,Os),At(t,n)}}function Ku(i,e){const t=this.cache,n=e.elements;if(n===void 0){if(pt(t,e))return;i.uniformMatrix3fv(this.addr,!1,e),At(t,e)}else{if(pt(t,n))return;Gs.set(n),i.uniformMatrix3fv(this.addr,!1,Gs),At(t,n)}}function ju(i,e){const t=this.cache,n=e.elements;if(n===void 0){if(pt(t,e))return;i.uniformMatrix4fv(this.addr,!1,e),At(t,e)}else{if(pt(t,n))return;Qs.set(n),i.uniformMatrix4fv(this.addr,!1,Qs),At(t,n)}}function $u(i,e){const t=this.cache;t[0]!==e&&(i.uniform1i(this.addr,e),t[0]=e)}function ef(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(pt(t,e))return;i.uniform2iv(this.addr,e),At(t,e)}}function tf(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(pt(t,e))return;i.uniform3iv(this.addr,e),At(t,e)}}function nf(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(pt(t,e))return;i.uniform4iv(this.addr,e),At(t,e)}}function rf(i,e){const t=this.cache;t[0]!==e&&(i.uniform1ui(this.addr,e),t[0]=e)}function sf(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(pt(t,e))return;i.uniform2uiv(this.addr,e),At(t,e)}}function af(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(pt(t,e))return;i.uniform3uiv(this.addr,e),At(t,e)}}function of(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(pt(t,e))return;i.uniform4uiv(this.addr,e),At(t,e)}}function $i(i){return i.version===0&&(i.compareFunction=519,i.needsUpdate=!0),i}function lf(i,e,t){const n=this.cache,r=t.allocateTextureUnit();n[0]!==r&&(i.uniform1i(this.addr,r),n[0]=r);let s;this.type===i.SAMPLER_2D_SHADOW?s=$i(wa):s=Ba,t.setTexture2D(e||s,r)}function cf(i,e,t){const n=this.cache,r=t.allocateTextureUnit();n[0]!==r&&(i.uniform1i(this.addr,r),n[0]=r),t.setTexture3D(e||Ta,r)}function uf(i,e,t){const n=this.cache,r=t.allocateTextureUnit();n[0]!==r&&(i.uniform1i(this.addr,r),n[0]=r);let s;this.type===i.SAMPLER_CUBE_SHADOW?s=$i(Sa):s=ba,t.setTextureCube(e||s,r)}function ff(i,e,t){const n=this.cache,r=t.allocateTextureUnit();n[0]!==r&&(i.uniform1i(this.addr,r),n[0]=r),t.setTexture2DArray(e||Ca,r)}function hf(i){switch(i){case 5126:return Yu;case 35664:return Xu;case 35665:return Ju;case 35666:return qu;case 35674:return Zu;case 35675:return Ku;case 35676:return ju;case 5124:case 35670:return $u;case 35667:case 35671:return ef;case 35668:case 35672:return tf;case 35669:case 35673:return nf;case 5125:return rf;case 36294:return sf;case 36295:return af;case 36296:return of;case 35678:case 36198:case 36298:case 36306:case 35682:return lf;case 35679:case 36299:case 36307:return cf;case 35680:case 36300:case 36308:case 36293:return uf;case 36289:case 36303:case 36311:case 36292:return ff}}function df(i,e){i.uniform1fv(this.addr,e)}function pf(i,e){const t=Xn(e,this.size,2);i.uniform2fv(this.addr,t)}function Af(i,e){const t=Xn(e,this.size,3);i.uniform3fv(this.addr,t)}function gf(i,e){const t=Xn(e,this.size,4);i.uniform4fv(this.addr,t)}function mf(i,e){const t=Xn(e,this.size,4);i.uniformMatrix2fv(this.addr,!1,t)}function _f(i,e){const t=Xn(e,this.size,9);i.uniformMatrix3fv(this.addr,!1,t)}function Mf(i,e){const t=Xn(e,this.size,16);i.uniformMatrix4fv(this.addr,!1,t)}function Ef(i,e){i.uniform1iv(this.addr,e)}function vf(i,e){i.uniform2iv(this.addr,e)}function xf(i,e){i.uniform3iv(this.addr,e)}function Bf(i,e){i.uniform4iv(this.addr,e)}function wf(i,e){i.uniform1uiv(this.addr,e)}function Sf(i,e){i.uniform2uiv(this.addr,e)}function Cf(i,e){i.uniform3uiv(this.addr,e)}function Tf(i,e){i.uniform4uiv(this.addr,e)}function bf(i,e,t){const n=this.cache,r=e.length,s=ji(t,r);pt(n,s)||(i.uniform1iv(this.addr,s),At(n,s));let a;this.type===i.SAMPLER_2D_SHADOW?a=$i(wa):a=Ba;for(let o=0;o!==r;++o)t.setTexture2D(e[o]||a,s[o])}function yf(i,e,t){const n=this.cache,r=e.length,s=ji(t,r);pt(n,s)||(i.uniform1iv(this.addr,s),At(n,s));for(let a=0;a!==r;++a)t.setTexture3D(e[a]||Ta,s[a])}function If(i,e,t){const n=this.cache,r=e.length,s=ji(t,r);pt(n,s)||(i.uniform1iv(this.addr,s),At(n,s));let a;this.type===i.SAMPLER_CUBE_SHADOW?a=$i(Sa):a=ba;for(let o=0;o!==r;++o)t.setTextureCube(e[o]||a,s[o])}function Rf(i,e,t){const n=this.cache,r=e.length,s=ji(t,r);pt(n,s)||(i.uniform1iv(this.addr,s),At(n,s));for(let a=0;a!==r;++a)t.setTexture2DArray(e[a]||Ca,s[a])}function Df(i){switch(i){case 5126:return df;case 35664:return pf;case 35665:return Af;case 35666:return gf;case 35674:return mf;case 35675:return _f;case 35676:return Mf;case 5124:case 35670:return Ef;case 35667:case 35671:return vf;case 35668:case 35672:return xf;case 35669:case 35673:return Bf;case 5125:return wf;case 36294:return Sf;case 36295:return Cf;case 36296:return Tf;case 35678:case 36198:case 36298:case 36306:case 35682:return bf;case 35679:case 36299:case 36307:return yf;case 35680:case 36300:case 36308:case 36293:return If;case 36289:case 36303:case 36311:case 36292:return Rf}}class Ff{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=hf(t.type)}}class Pf{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=Df(t.type)}}class Uf{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){const r=this.seq;for(let s=0,a=r.length;s!==a;++s){const o=r[s];o.setValue(e,t[o.id],n)}}}const Sr=/(\w+)(\])?(\[|\.)?/g;function Hs(i,e){i.seq.push(e),i.map[e.id]=e}function Lf(i,e,t){const n=i.name,r=n.length;for(Sr.lastIndex=0;;){const s=Sr.exec(n),a=Sr.lastIndex;let o=s[1];const l=s[2]==="]",c=s[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===r){Hs(t,c===void 0?new Ff(o,i,e):new Pf(o,i,e));break}else{let A=t.map[o];A===void 0&&(A=new Uf(o),Hs(t,A)),t=A}}}class ki{constructor(e,t){this.seq=[],this.map={};const n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let a=0;a<n;++a){const o=e.getActiveUniform(t,a),l=e.getUniformLocation(t,o.name);Lf(o,l,this)}const r=[],s=[];for(const a of this.seq)a.type===e.SAMPLER_2D_SHADOW||a.type===e.SAMPLER_CUBE_SHADOW||a.type===e.SAMPLER_2D_ARRAY_SHADOW?r.push(a):s.push(a);r.length>0&&(this.seq=r.concat(s))}setValue(e,t,n,r){const s=this.map[t];s!==void 0&&s.setValue(e,n,r)}setOptional(e,t,n){const r=t[n];r!==void 0&&this.setValue(e,n,r)}static upload(e,t,n,r){for(let s=0,a=t.length;s!==a;++s){const o=t[s],l=n[o.id];l.needsUpdate!==!1&&o.setValue(e,l.value,r)}}static seqWithValue(e,t){const n=[];for(let r=0,s=e.length;r!==s;++r){const a=e[r];a.id in t&&n.push(a)}return n}}function ks(i,e,t){const n=i.createShader(e);return i.shaderSource(n,t),i.compileShader(n),n}const Nf=37297;let Qf=0;function Gf(i,e){const t=i.split(`
`),n=[],r=Math.max(e-6,0),s=Math.min(e+6,t.length);for(let a=r;a<s;a++){const o=a+1;n.push(`${o===e?">":" "} ${o}: ${t[a]}`)}return n.join(`
`)}const Vs=new Fe;function Of(i){Ve._getMatrix(Vs,Ve.workingColorSpace,i);const e=`mat3( ${Vs.elements.map(t=>t.toFixed(4))} )`;switch(Ve.getTransfer(i)){case Wi:return[e,"LinearTransferOETF"];case $e:return[e,"sRGBTransferOETF"];default:return be("WebGLProgram: Unsupported color space: ",i),[e,"LinearTransferOETF"]}}function zs(i,e,t){const n=i.getShaderParameter(e,i.COMPILE_STATUS),s=(i.getShaderInfoLog(e)||"").trim();if(n&&s==="")return"";const a=/ERROR: 0:(\d+)/.exec(s);if(a){const o=parseInt(a[1]);return t.toUpperCase()+`

`+s+`

`+Gf(i.getShaderSource(e),o)}else return s}function Hf(i,e){const t=Of(e);return[`vec4 ${i}( vec4 value ) {`,`	return ${t[1]}( vec4( ${t[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}const kf={1:"Linear",2:"Reinhard",3:"Cineon",4:"ACESFilmic",6:"AgX",7:"Neutral",5:"Custom"};function Vf(i,e){const t=kf[e];return t===void 0?(be("WebGLProgram: Unsupported toneMapping:",e),"vec3 "+i+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+i+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}const Qi=new k;function zf(){Ve.getLuminanceCoefficients(Qi);const i=Qi.x.toFixed(4),e=Qi.y.toFixed(4),t=Qi.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function Wf(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(ii).join(`
`)}function Yf(i){const e=[];for(const t in i){const n=i[t];n!==!1&&e.push("#define "+t+" "+n)}return e.join(`
`)}function Xf(i,e){const t={},n=i.getProgramParameter(e,i.ACTIVE_ATTRIBUTES);for(let r=0;r<n;r++){const s=i.getActiveAttrib(e,r),a=s.name;let o=1;s.type===i.FLOAT_MAT2&&(o=2),s.type===i.FLOAT_MAT3&&(o=3),s.type===i.FLOAT_MAT4&&(o=4),t[a]={type:s.type,location:i.getAttribLocation(e,a),locationSize:o}}return t}function ii(i){return i!==""}function Ws(i,e){const t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return i.replace(/NUM_SUN_LIGHTS/g,e.numSunLights).replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,e.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,e.numLightProbeGrids)}function Ys(i,e){return i.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}const Jf=/^[ \t]*#include +<([\w\d./]+)>/gm;function br(i){return i.replace(Jf,qf)}function qf(i,e){const t=Ne[e];if(t===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+e+">");return br(t)}const Zf=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Xs(i){return i.replace(Zf,Kf)}function Kf(i,e,t,n){let r="";for(let s=parseInt(e);s<parseInt(t);s++)r+=n.replace(/\[\s*i\s*\]/g,"[ "+s+" ]").replace(/UNROLLED_LOOP_INDEX/g,s);return r}function Js(i){let e=`precision ${i.precision} float;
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
#define LOW_PRECISION`),e}const jf={1:"SHADOWMAP_TYPE_PCF",3:"SHADOWMAP_TYPE_VSM"};function $f(i){return jf[i.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}const eh={302:"ENVMAP_MODE_REFRACTION"};function th(i){return i.envMap===!1?"ENVMAP_MODE_REFLECTION":eh[i.envMapMode]||"ENVMAP_MODE_REFLECTION"}const nh={0:"ENVMAP_BLENDING_MULTIPLY",1:"ENVMAP_BLENDING_MIX",2:"ENVMAP_BLENDING_ADD"};function ih(i){return i.envMap===!1?"ENVMAP_BLENDING_NONE":nh[i.combine]||"ENVMAP_BLENDING_NONE"}function rh(i,e,t,n){const r=i.getContext(),s=t.defines;let a=t.vertexShader,o=t.fragmentShader;const l=$f(t),c=t.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",u=th(t),A=ih(t),h=Wf(t),p=Yf(s),_=r.createProgram();let E,d,f=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(E=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,p].filter(ii).join(`
`),E.length>0&&(E+=`
`),d=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,p].filter(ii).join(`
`),d.length>0&&(d+=`
`)):(E=[Js(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,p,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+u:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+t.diffuseRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexNormals?"#define HAS_NORMAL":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(ii).join(`
`),d=[Js(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,p,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+c:"",t.envMap?"#define "+u:"",t.envMap?"#define "+A:"",t.envMapPMREM?"#define ENVMAP_MAX_LOD "+t.envMapMaxLod+".0":"",t.envMapPMREM?"#define ENVMAP_SIZE "+t.envMapSize+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.retroreflection?"#define USE_RETROREFLECTION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor?"#define USE_COLOR":"",t.vertexAlphas||t.batchingColor?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==0?"#define TONE_MAPPING":"",t.toneMapping!==0?Ne.tonemapping_pars_fragment:"",t.toneMapping!==0?Vf("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",Ne.colorspace_pars_fragment,Hf("linearToOutputTexel",t.outputColorSpace),zf(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(ii).join(`
`)),a=br(a),a=Ws(a,t),a=Ys(a,t),o=br(o),o=Ws(o,t),o=Ys(o,t),a=Xs(a),o=Xs(o),t.isRawShaderMaterial!==!0&&(f=`#version 300 es
`,E=[h,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+E,d=["#define varying in",t.glslVersion===$r?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===$r?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+d);const x=f+E+a,T=f+d+o,B=ks(r,r.VERTEX_SHADER,x),C=ks(r,r.FRAGMENT_SHADER,T);r.attachShader(_,B),r.attachShader(_,C),t.index0AttributeName!==void 0?r.bindAttribLocation(_,0,t.index0AttributeName):t.hasPositionAttribute===!0&&r.bindAttribLocation(_,0,"position"),r.linkProgram(_);function S(R){if(i.debug.checkShaderErrors){const F=r.getProgramInfoLog(_)||"",G=r.getShaderInfoLog(B)||"",Q=r.getShaderInfoLog(C)||"",y=F.trim(),H=G.trim(),J=Q.trim();let O=!0,$=!0;if(r.getProgramParameter(_,r.LINK_STATUS)===!1)if(O=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(r,_,B,C);else{const z=zs(r,B,"vertex"),j=zs(r,C,"fragment");Ze("WebGLProgram: Shader Error "+r.getError()+" - VALIDATE_STATUS "+r.getProgramParameter(_,r.VALIDATE_STATUS)+`

Material Name: `+R.name+`
Material Type: `+R.type+`

Program Info Log: `+y+`
`+z+`
`+j)}else y!==""?be("WebGLProgram: Program Info Log:",y):(H===""||J==="")&&($=!1);$&&(R.diagnostics={runnable:O,programLog:y,vertexShader:{log:H,prefix:E},fragmentShader:{log:J,prefix:d}})}r.deleteShader(B),r.deleteShader(C),g=new ki(r,_),v=Xf(r,_)}let g;this.getUniforms=function(){return g===void 0&&S(this),g};let v;this.getAttributes=function(){return v===void 0&&S(this),v};let L=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return L===!1&&(L=r.getProgramParameter(_,Nf)),L},this.destroy=function(){n.releaseStatesOfProgram(this),r.deleteProgram(_),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=Qf++,this.cacheKey=e,this.usedTimes=1,this.program=_,this.vertexShader=B,this.fragmentShader=C,this}let sh=0;class ah{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){const r=this._getShaderCacheForMaterial(e);return r.has(t)===!1&&(r.add(t),t.usedTimes++),r.has(n)===!1&&(r.add(n),n.usedTimes++),this}remove(e){const t=this.materialCache.get(e);for(const n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){const t=this.materialCache;let n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){const t=this.shaderCache;let n=t.get(e);return n===void 0&&(n=new oh(e),t.set(e,n)),n}}class oh{constructor(e){this.id=sh++,this.code=e,this.usedTimes=0}}function lh(i){return i===1030||i===37490||i===36285}function ch(i,e,t,n,r,s){const a=new oa,o=new ah,l=new Set,c=[],u=new Map,A=n.logarithmicDepthBuffer,h={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function p(g){return l.add(g),g===0?"uv":`uv${g}`}function _(g,v,L,R,F,G){const Q=R.fog,y=F.geometry,H=g.isMeshStandardMaterial||g.isMeshLambertMaterial||g.isMeshPhongMaterial?R.environment:null,J=g.isMeshStandardMaterial||g.isMeshLambertMaterial&&!g.envMap||g.isMeshPhongMaterial&&!g.envMap,O=e.get(g.envMap||H,J),$=h[g.type];let z=n.precision;g.precision!==null&&(z=n.getMaxPrecision(g.precision),z!==g.precision&&be("WebGLProgram.getParameters:",g.precision,"not supported, using",z,"instead."));const j=y.morphAttributes.position||y.morphAttributes.normal||y.morphAttributes.color,ee=j!==void 0?j.length:0;let me=0;y.morphAttributes.position!==void 0&&(me=1),y.morphAttributes.normal!==void 0&&(me=2),y.morphAttributes.color!==void 0&&(me=3);let ye,W,he,_e;if($){const pe=qt[$];ye=pe.vertexShader,W=pe.fragmentShader}else{ye=g.vertexShader,W=g.fragmentShader;const pe=o.getVertexShaderStage(g),je=o.getFragmentShaderStage(g);o.update(g,pe,je),he=pe.id,_e=je.id}const Se=i.getRenderTarget(),de=i.state.buffers.depth.getReversed(),Re=F.isInstancedMesh===!0,st=F.isBatchedMesh===!0,Ce=!!g.map,Xe=!!g.matcap,Je=!!O,Qe=Je&&O.isPMREMTexture===!0,ht=!!g.aoMap,lt=!!g.lightMap,xt=!!g.bumpMap&&g.wireframe===!1,at=!!g.normalMap,Wt=!!g.displacementMap,gt=!!g.emissiveMap,Ft=!!g.metalnessMap,Pt=!!g.roughnessMap,Ut=g.anisotropy>0,D=g.clearcoat>0,Lt=g.diffuseRoughness>0,it=g.dispersion>0,rt=g.retroreflectivity>0,fe=g.iridescence>0,dt=g.sheen>0,Te=g.transmission>0,De=Ut&&!!g.anisotropyMap,w=D&&!!g.clearcoatMap,m=D&&!!g.clearcoatNormalMap,U=D&&!!g.clearcoatRoughnessMap,te=Lt&&!!g.diffuseRoughnessMap,K=fe&&!!g.iridescenceMap,re=fe&&!!g.iridescenceThicknessMap,ce=dt&&!!g.sheenColorMap,X=dt&&!!g.sheenRoughnessMap,q=!!g.specularMap,ae=!!g.specularColorMap,b=!!g.specularIntensityMap,Z=Te&&!!g.transmissionMap,Y=Te&&!!g.thicknessMap,oe=!!g.gradientMap,ie=!!g.alphaMap,se=g.alphaTest>0,Be=!!g.alphaHash,Le=!!g.extensions;let ne=0;g.toneMapped&&(Se===null||Se.isXRRenderTarget===!0)&&(ne=i.toneMapping);const we=Qe?O.isCompressedCubeTexture?O.image[0].mipmaps:O.mipmaps:null,Ue={shaderID:$,shaderType:g.type,shaderName:g.name,vertexShader:ye,fragmentShader:W,defines:g.defines,customVertexShaderID:he,customFragmentShaderID:_e,isRawShaderMaterial:g.isRawShaderMaterial===!0,glslVersion:g.glslVersion,precision:z,batching:st,batchingColor:st&&F._colorsTexture!==null,instancing:Re,instancingColor:Re&&F.instanceColor!==null,instancingMorph:Re&&F.morphTexture!==null,outputColorSpace:Se===null?i.outputColorSpace:Se.isXRRenderTarget===!0?Se.texture.colorSpace:Ve.workingColorSpace,alphaToCoverage:!!g.alphaToCoverage,map:Ce,matcap:Xe,envMap:Je,envMapMode:Je&&O.mapping,envMapPMREM:Qe,envMapMaxLod:Qe?we.length-1:null,envMapSize:Qe?we[0].width:null,aoMap:ht,lightMap:lt,bumpMap:xt,normalMap:at,displacementMap:Wt,emissiveMap:gt,normalMapObjectSpace:at&&g.normalMapType===1,normalMapTangentSpace:at&&g.normalMapType===0,packedNormalMap:at&&g.normalMapType===0&&lh(g.normalMap.format),metalnessMap:Ft,roughnessMap:Pt,anisotropy:Ut,anisotropyMap:De,clearcoat:D,clearcoatMap:w,clearcoatNormalMap:m,clearcoatRoughnessMap:U,diffuseRoughness:Lt,diffuseRoughnessMap:te,dispersion:it,retroreflection:rt,iridescence:fe,iridescenceMap:K,iridescenceThicknessMap:re,sheen:dt,sheenColorMap:ce,sheenRoughnessMap:X,specularMap:q,specularColorMap:ae,specularIntensityMap:b,transmission:Te,transmissionMap:Z,thicknessMap:Y,gradientMap:oe,opaque:g.transparent===!1&&g.blending===1&&g.alphaToCoverage===!1,alphaMap:ie,alphaTest:se,alphaHash:Be,combine:g.combine,mapUv:Ce&&p(g.map.channel),aoMapUv:ht&&p(g.aoMap.channel),lightMapUv:lt&&p(g.lightMap.channel),bumpMapUv:xt&&p(g.bumpMap.channel),normalMapUv:at&&p(g.normalMap.channel),displacementMapUv:Wt&&p(g.displacementMap.channel),emissiveMapUv:gt&&p(g.emissiveMap.channel),metalnessMapUv:Ft&&p(g.metalnessMap.channel),roughnessMapUv:Pt&&p(g.roughnessMap.channel),anisotropyMapUv:De&&p(g.anisotropyMap.channel),clearcoatMapUv:w&&p(g.clearcoatMap.channel),clearcoatNormalMapUv:m&&p(g.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:U&&p(g.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:te&&p(g.diffuseRoughnessMap.channel),iridescenceMapUv:K&&p(g.iridescenceMap.channel),iridescenceThicknessMapUv:re&&p(g.iridescenceThicknessMap.channel),sheenColorMapUv:ce&&p(g.sheenColorMap.channel),sheenRoughnessMapUv:X&&p(g.sheenRoughnessMap.channel),specularMapUv:q&&p(g.specularMap.channel),specularColorMapUv:ae&&p(g.specularColorMap.channel),specularIntensityMapUv:b&&p(g.specularIntensityMap.channel),transmissionMapUv:Z&&p(g.transmissionMap.channel),thicknessMapUv:Y&&p(g.thicknessMap.channel),alphaMapUv:ie&&p(g.alphaMap.channel),vertexTangents:!!y.attributes.tangent&&(at||Ut),vertexNormals:!!y.attributes.normal,vertexColors:g.vertexColors,vertexAlphas:g.vertexColors===!0&&!!y.attributes.color&&y.attributes.color.itemSize===4,pointsUvs:F.isPoints===!0&&!!y.attributes.uv&&(Ce||ie),fog:!!Q,useFog:g.fog===!0,fogExp2:!!Q&&Q.isFogExp2,flatShading:g.wireframe===!1&&(g.flatShading===!0||y.attributes.normal===void 0&&at===!1&&(g.isMeshLambertMaterial||g.isMeshPhongMaterial||g.isMeshStandardMaterial||g.isMeshPhysicalMaterial)),sizeAttenuation:g.sizeAttenuation===!0,logarithmicDepthBuffer:A,reversedDepthBuffer:de,skinning:F.isSkinnedMesh===!0,hasPositionAttribute:y.attributes.position!==void 0,morphTargets:y.morphAttributes.position!==void 0,morphNormals:y.morphAttributes.normal!==void 0,morphColors:y.morphAttributes.color!==void 0,morphTargetsCount:ee,morphTextureStride:me,numSunLights:v.sun.length,numDirLights:v.directional.length,numPointLights:v.point.length,numSpotLights:v.spot.length,numSpotLightMaps:v.spotLightMap.length,numRectAreaLights:v.rectArea.length,numHemiLights:v.hemi.length,numSunLightShadows:v.sunShadowMap.length,numDirLightShadows:v.directionalShadowMap.length,numPointLightShadows:v.pointShadowMap.length,numSpotLightShadows:v.spotShadowMap.length,numSpotLightShadowsWithMaps:v.numSpotLightShadowsWithMaps,numLightProbes:v.numLightProbes,numLightProbeGrids:G.filter(pe=>pe.texture!==null).length,numClippingPlanes:s.numPlanes,numClipIntersection:s.numIntersection,dithering:g.dithering,shadowMapEnabled:i.shadowMap.enabled&&L.length>0,shadowMapType:i.shadowMap.type,toneMapping:ne,decodeVideoTexture:Ce&&g.map.isVideoTexture===!0&&Ve.getTransfer(g.map.colorSpace)===$e,decodeVideoTextureEmissive:gt&&g.emissiveMap.isVideoTexture===!0&&Ve.getTransfer(g.emissiveMap.colorSpace)===$e,premultipliedAlpha:g.premultipliedAlpha,doubleSided:g.side===2,flipSided:g.side===1,useDepthPacking:g.depthPacking>=0,depthPacking:g.depthPacking||0,index0AttributeName:g.index0AttributeName,extensionClipCullDistance:Le&&g.extensions.clipCullDistance===!0&&t.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Le&&g.extensions.multiDraw===!0||st)&&t.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:t.has("KHR_parallel_shader_compile"),customProgramCacheKey:g.customProgramCacheKey()};return Ue.vertexUv1s=l.has(1),Ue.vertexUv2s=l.has(2),Ue.vertexUv3s=l.has(3),l.clear(),Ue}function E(g){const v=[];if(g.shaderID?v.push(g.shaderID):(v.push(g.customVertexShaderID),v.push(g.customFragmentShaderID)),g.defines!==void 0)for(const L in g.defines)v.push(L),v.push(g.defines[L]);return g.isRawShaderMaterial===!1&&(d(v,g),f(v,g),v.push(i.outputColorSpace)),v.push(g.customProgramCacheKey),v.join()}function d(g,v){g.push(v.precision),g.push(v.outputColorSpace),g.push(v.envMapMode),g.push(v.envMapPMREM),g.push(v.envMapMaxLod),g.push(v.envMapSize),g.push(v.mapUv),g.push(v.alphaMapUv),g.push(v.lightMapUv),g.push(v.aoMapUv),g.push(v.bumpMapUv),g.push(v.normalMapUv),g.push(v.displacementMapUv),g.push(v.emissiveMapUv),g.push(v.metalnessMapUv),g.push(v.roughnessMapUv),g.push(v.anisotropyMapUv),g.push(v.clearcoatMapUv),g.push(v.clearcoatNormalMapUv),g.push(v.clearcoatRoughnessMapUv),g.push(v.diffuseRoughnessMapUv),g.push(v.iridescenceMapUv),g.push(v.iridescenceThicknessMapUv),g.push(v.sheenColorMapUv),g.push(v.sheenRoughnessMapUv),g.push(v.specularMapUv),g.push(v.specularColorMapUv),g.push(v.specularIntensityMapUv),g.push(v.transmissionMapUv),g.push(v.thicknessMapUv),g.push(v.combine),g.push(v.fogExp2),g.push(v.sizeAttenuation),g.push(v.morphTargetsCount),g.push(v.numSunLights),g.push(v.numDirLights),g.push(v.numPointLights),g.push(v.numSpotLights),g.push(v.numSpotLightMaps),g.push(v.numHemiLights),g.push(v.numRectAreaLights),g.push(v.numSunLightShadows),g.push(v.numDirLightShadows),g.push(v.numPointLightShadows),g.push(v.numSpotLightShadows),g.push(v.numSpotLightShadowsWithMaps),g.push(v.numLightProbes),g.push(v.numLightProbeGrids),g.push(v.shadowMapType),g.push(v.toneMapping),g.push(v.numClippingPlanes),g.push(v.numClipIntersection),g.push(v.depthPacking)}function f(g,v){a.disableAll(),v.instancing&&a.enable(0),v.instancingColor&&a.enable(1),v.instancingMorph&&a.enable(2),v.matcap&&a.enable(3),v.envMap&&a.enable(4),v.normalMapObjectSpace&&a.enable(5),v.normalMapTangentSpace&&a.enable(6),v.clearcoat&&a.enable(7),v.iridescence&&a.enable(8),v.alphaTest&&a.enable(9),v.vertexColors&&a.enable(10),v.vertexAlphas&&a.enable(11),v.vertexUv1s&&a.enable(12),v.vertexUv2s&&a.enable(13),v.vertexUv3s&&a.enable(14),v.vertexTangents&&a.enable(15),v.anisotropy&&a.enable(16),v.alphaHash&&a.enable(17),v.batching&&a.enable(18),v.dispersion&&a.enable(19),v.retroreflection&&a.enable(24),v.diffuseRoughness&&a.enable(25),v.batchingColor&&a.enable(20),v.gradientMap&&a.enable(21),v.packedNormalMap&&a.enable(22),v.vertexNormals&&a.enable(23),g.push(a.mask),a.disableAll(),v.fog&&a.enable(0),v.useFog&&a.enable(1),v.flatShading&&a.enable(2),v.logarithmicDepthBuffer&&a.enable(3),v.reversedDepthBuffer&&a.enable(4),v.skinning&&a.enable(5),v.morphTargets&&a.enable(6),v.morphNormals&&a.enable(7),v.morphColors&&a.enable(8),v.premultipliedAlpha&&a.enable(9),v.shadowMapEnabled&&a.enable(10),v.doubleSided&&a.enable(11),v.flipSided&&a.enable(12),v.useDepthPacking&&a.enable(13),v.dithering&&a.enable(14),v.transmission&&a.enable(15),v.sheen&&a.enable(16),v.opaque&&a.enable(17),v.pointsUvs&&a.enable(18),v.decodeVideoTexture&&a.enable(19),v.decodeVideoTextureEmissive&&a.enable(20),v.alphaToCoverage&&a.enable(21),v.numLightProbeGrids>0&&a.enable(22),v.hasPositionAttribute&&a.enable(23),g.push(a.mask)}function x(g){const v=h[g.type];let L;if(v){const R=qt[v];L=Do.clone(R.uniforms)}else L=g.uniforms;return L}function T(g,v){let L=u.get(v);return L!==void 0?++L.usedTimes:(L=new rh(i,v,g,r),c.push(L),u.set(v,L)),L}function B(g){if(--g.usedTimes===0){const v=c.indexOf(g);c[v]=c[c.length-1],c.pop(),u.delete(g.cacheKey),g.destroy()}}function C(g){o.remove(g)}function S(){o.dispose()}return{getParameters:_,getProgramCacheKey:E,getUniforms:x,acquireProgram:T,releaseProgram:B,releaseShaderCache:C,programs:c,dispose:S}}function uh(){let i=new WeakMap;function e(a){return i.has(a)}function t(a){let o=i.get(a);return o===void 0&&(o={},i.set(a,o)),o}function n(a){i.delete(a)}function r(a,o,l){i.get(a)[o]=l}function s(){i=new WeakMap}return{has:e,get:t,remove:n,update:r,dispose:s}}function fh(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.material.id!==e.material.id?i.material.id-e.material.id:i.materialVariant!==e.materialVariant?i.materialVariant-e.materialVariant:i.z!==e.z?i.z-e.z:i.id-e.id}function qs(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.z!==e.z?e.z-i.z:i.id-e.id}function Zs(){const i=[];let e=0;const t=[],n=[],r=[];function s(){e=0,t.length=0,n.length=0,r.length=0}function a(h){let p=0;return h.isInstancedMesh&&(p+=2),h.isSkinnedMesh&&(p+=1),p}function o(h,p,_,E,d,f){let x=i[e];return x===void 0?(x={id:h.id,object:h,geometry:p,material:_,materialVariant:a(h),groupOrder:E,renderOrder:h.renderOrder,z:d,group:f},i[e]=x):(x.id=h.id,x.object=h,x.geometry=p,x.material=_,x.materialVariant=a(h),x.groupOrder=E,x.renderOrder=h.renderOrder,x.z=d,x.group=f),e++,x}function l(h,p,_,E,d,f,x){x.reversedDepth===!0&&(d=-d);const T=o(h,p,_,E,d,f);_.transmission>0?n.push(T):_.transparent===!0?r.push(T):t.push(T)}function c(h,p,_,E,d,f){const x=o(h,p,_,E,d,f);_.transmission>0?n.unshift(x):_.transparent===!0?r.unshift(x):t.unshift(x)}function u(h,p){t.length>1&&t.sort(h||fh),n.length>1&&n.sort(p||qs),r.length>1&&r.sort(p||qs)}function A(){for(let h=e,p=i.length;h<p;h++){const _=i[h];if(_.id===null)break;_.id=null,_.object=null,_.geometry=null,_.material=null,_.group=null}}return{opaque:t,transmissive:n,transparent:r,init:s,push:l,unshift:c,finish:A,sort:u}}function hh(){let i=new WeakMap;function e(n,r){const s=i.get(n);let a;return s===void 0?(a=new Zs,i.set(n,[a])):r>=s.length?(a=new Zs,s.push(a)):a=s[r],a}function t(){i=new WeakMap}return{get:e,dispose:t}}function dh(){const i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={direction:new k,color:new Ge};break;case"SpotLight":t={position:new k,direction:new k,color:new Ge,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new k,color:new Ge,distance:0,decay:0};break;case"HemisphereLight":t={direction:new k,skyColor:new Ge,groundColor:new Ge};break;case"RectAreaLight":t={color:new Ge,position:new k,halfWidth:new k,halfHeight:new k};break}return i[e.id]=t,t}}}function ph(){const i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new We};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new We};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new We,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[e.id]=t,t}}}let Ah=0;function gh(i,e){return(e.castShadow?2:0)-(i.castShadow?2:0)+(e.map?1:0)-(i.map?1:0)}function mh(i){const e=new dh,t=ph(),n={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)n.probe.push(new k);const r=new k,s=new ze,a=new ze;function o(c){let u=0,A=0,h=0;for(let G=0;G<9;G++)n.probe[G].set(0,0,0);let p=0,_=0,E=0,d=0,f=0,x=0,T=0,B=0,C=0,S=0,g=0,v=0,L=0,R=0;c.sort(gh);for(let G=0,Q=c.length;G<Q;G++){const y=c[G],H=y.color,J=y.intensity,O=y.distance;let $=null;if(y.shadow&&y.shadow.map&&(y.shadow.map.texture.format===1030?$=y.shadow.map.texture:$=y.shadow.map.depthTexture||y.shadow.map.texture),y.isAmbientLight)u+=H.r*J,A+=H.g*J,h+=H.b*J;else if(y.isLightProbe){for(let z=0;z<9;z++)n.probe[z].addScaledVector(y.sh.coefficients[z],J);R++}else if(y.isSunLight){const z=e.get(y);if(z.color.copy(y.color).multiplyScalar(y.intensity),y.castShadow){const j=y.shadow,ee=t.get(y);ee.shadowIntensity=j.intensity,ee.shadowBias=j.bias,ee.shadowNormalBias=j.normalBias,ee.shadowRadius=j.radius,ee.shadowMapSize.copy(j.mapSize).multiply(j.getFrameExtents()),n.sunShadow[_]=ee,n.sunShadowMap[_]=$;const me=j.getViewportCount();for(let ye=0;ye<me;ye++)n.sunShadowMatrix[E+ye]=j.getMatrix(ye),n.sunShadowCascade[E+ye]=j._cascadeData[ye];E+=me,_++}n.sun[p]=z,p++}else if(y.isDirectionalLight){const z=e.get(y);if(z.color.copy(y.color).multiplyScalar(y.intensity),y.castShadow){const j=y.shadow,ee=t.get(y);ee.shadowIntensity=j.intensity,ee.shadowBias=j.bias,ee.shadowNormalBias=j.normalBias,ee.shadowRadius=j.radius,ee.shadowMapSize=j.mapSize,n.directionalShadow[d]=ee,n.directionalShadowMap[d]=$,n.directionalShadowMatrix[d]=y.shadow.matrix,C++}n.directional[d]=z,d++}else if(y.isSpotLight){const z=e.get(y);z.position.setFromMatrixPosition(y.matrixWorld),z.color.copy(H).multiplyScalar(J),z.distance=O,z.coneCos=Math.cos(y.angle),z.penumbraCos=Math.cos(y.angle*(1-y.penumbra)),z.decay=y.decay,n.spot[x]=z;const j=y.shadow;if(y.map&&(n.spotLightMap[v]=y.map,v++,j.updateMatrices(y),y.castShadow&&L++),n.spotLightMatrix[x]=j.matrix,y.castShadow){const ee=t.get(y);ee.shadowIntensity=j.intensity,ee.shadowBias=j.bias,ee.shadowNormalBias=j.normalBias,ee.shadowRadius=j.radius,ee.shadowMapSize=j.mapSize,n.spotShadow[x]=ee,n.spotShadowMap[x]=$,g++}x++}else if(y.isRectAreaLight){const z=e.get(y);z.color.copy(H).multiplyScalar(J),z.halfWidth.set(y.width*.5,0,0),z.halfHeight.set(0,y.height*.5,0),n.rectArea[T]=z,T++}else if(y.isPointLight){const z=e.get(y);if(z.color.copy(y.color).multiplyScalar(y.intensity),z.distance=y.distance,z.decay=y.decay,y.castShadow){const j=y.shadow,ee=t.get(y);ee.shadowIntensity=j.intensity,ee.shadowBias=j.bias,ee.shadowNormalBias=j.normalBias,ee.shadowRadius=j.radius,ee.shadowMapSize=j.mapSize,ee.shadowCameraNear=j.camera.near,ee.shadowCameraFar=j.camera.far,n.pointShadow[f]=ee,n.pointShadowMap[f]=$,n.pointShadowMatrix[f]=y.shadow.matrix,S++}n.point[f]=z,f++}else if(y.isHemisphereLight){const z=e.get(y);z.skyColor.copy(y.color).multiplyScalar(J),z.groundColor.copy(y.groundColor).multiplyScalar(J),n.hemi[B]=z,B++}}T>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=Ae.LTC_FLOAT_1,n.rectAreaLTC2=Ae.LTC_FLOAT_2):(n.rectAreaLTC1=Ae.LTC_HALF_1,n.rectAreaLTC2=Ae.LTC_HALF_2)),n.ambient[0]=u,n.ambient[1]=A,n.ambient[2]=h;const F=n.hash;(F.sunLength!==p||F.directionalLength!==d||F.pointLength!==f||F.spotLength!==x||F.rectAreaLength!==T||F.hemiLength!==B||F.numSunShadows!==_||F.numDirectionalShadows!==C||F.numPointShadows!==S||F.numSpotShadows!==g||F.numSpotMaps!==v||F.numLightProbes!==R)&&(n.sun.length=p,n.directional.length=d,n.spot.length=x,n.rectArea.length=T,n.point.length=f,n.hemi.length=B,n.sunShadow.length=_,n.sunShadowMap.length=_,n.sunShadowMatrix.length=E,n.sunShadowCascade.length=E,n.directionalShadow.length=C,n.directionalShadowMap.length=C,n.directionalShadowMatrix.length=C,n.pointShadow.length=S,n.pointShadowMap.length=S,n.pointShadowMatrix.length=S,n.spotShadow.length=g,n.spotShadowMap.length=g,n.spotLightMatrix.length=g+v-L,n.spotLightMap.length=v,n.numSpotLightShadowsWithMaps=L,n.numLightProbes=R,F.sunLength=p,F.directionalLength=d,F.pointLength=f,F.spotLength=x,F.rectAreaLength=T,F.hemiLength=B,F.numSunShadows=_,F.numDirectionalShadows=C,F.numPointShadows=S,F.numSpotShadows=g,F.numSpotMaps=v,F.numLightProbes=R,n.version=Ah++)}function l(c,u){let A=0,h=0,p=0,_=0,E=0,d=0;const f=u.matrixWorldInverse;for(let x=0,T=c.length;x<T;x++){const B=c[x];if(B.isSunLight){const C=n.sun[A];C.direction.setFromMatrixPosition(B.matrixWorld),C.direction.transformDirection(f),A++}else if(B.isDirectionalLight){const C=n.directional[h];C.direction.setFromMatrixPosition(B.matrixWorld),r.setFromMatrixPosition(B.target.matrixWorld),C.direction.sub(r),C.direction.transformDirection(f),h++}else if(B.isSpotLight){const C=n.spot[_];C.position.setFromMatrixPosition(B.matrixWorld),C.position.applyMatrix4(f),C.direction.setFromMatrixPosition(B.matrixWorld),r.setFromMatrixPosition(B.target.matrixWorld),C.direction.sub(r),C.direction.transformDirection(f),_++}else if(B.isRectAreaLight){const C=n.rectArea[E];C.position.setFromMatrixPosition(B.matrixWorld),C.position.applyMatrix4(f),a.identity(),s.copy(B.matrixWorld),s.premultiply(f),a.extractRotation(s),C.halfWidth.set(B.width*.5,0,0),C.halfHeight.set(0,B.height*.5,0),C.halfWidth.applyMatrix4(a),C.halfHeight.applyMatrix4(a),E++}else if(B.isPointLight){const C=n.point[p];C.position.setFromMatrixPosition(B.matrixWorld),C.position.applyMatrix4(f),p++}else if(B.isHemisphereLight){const C=n.hemi[d];C.direction.setFromMatrixPosition(B.matrixWorld),C.direction.transformDirection(f),d++}}}return{setup:o,setupView:l,state:n}}function Ks(i){const e=new mh(i),t=[],n=[],r=[];function s(A){u.camera=A,t.length=0,n.length=0,r.length=0}function a(A){A.isLightProbeGrid?r.push(A):t.push(A)}function o(A){n.push(A)}function l(){e.setup(t),r.sort((A,h)=>A.priority-h.priority||A.id-h.id)}function c(A){e.setupView(t,A)}const u={lightsArray:t,shadowsArray:n,lightProbeGridArray:r,camera:null,lights:e,transmissionRenderTarget:{},textureUnits:0};return{init:s,state:u,setupLights:l,setupLightsView:c,pushLight:a,pushShadow:o}}function _h(i){let e=new WeakMap;function t(r,s=0){const a=e.get(r);let o;return a===void 0?(o=new Ks(i),e.set(r,[o])):s>=a.length?(o=new Ks(i),a.push(o)):o=a[s],o}function n(){e=new WeakMap}return{get:t,dispose:n}}const Mh=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Eh=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,vh=[new k(1,0,0),new k(-1,0,0),new k(0,1,0),new k(0,-1,0),new k(0,0,1),new k(0,0,-1)],xh=[new k(0,-1,0),new k(0,-1,0),new k(0,0,1),new k(0,0,-1),new k(0,-1,0),new k(0,-1,0)],js=new ze,ni=new k,Cr=new k;function Bh(i,e,t){let n=new li;const r=new We,s=new We,a=new et,o=new No,l=new Qo,c={},u=t.maxTextureSize,A={0:1,1:0,2:2},h=new mn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new We},radius:{value:4}},vertexShader:Mh,fragmentShader:Eh}),p=h.clone();p.defines.HORIZONTAL_PASS=1;const _=new on;_.setAttribute("position",new jt(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const E=new Gt(_,h),d=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=1;let f=this.type;this.render=function(S,g,v){if(d.enabled===!1||d.autoUpdate===!1&&d.needsUpdate===!1||S.length===0)return;this.type===2&&(be("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=1);const L=i.getRenderTarget(),R=i.getActiveCubeFace(),F=i.getActiveMipmapLevel(),G=i.state;G.setBlending(0),G.buffers.depth.getReversed()===!0?G.buffers.color.setClear(0,0,0,0):G.buffers.color.setClear(1,1,1,1),G.buffers.depth.setTest(!0),G.setScissorTest(!1);const Q=f!==this.type;Q&&g.traverse(function(y){y.material&&(Array.isArray(y.material)?y.material.forEach(H=>H.needsUpdate=!0):y.material.needsUpdate=!0)});for(let y=0,H=S.length;y<H;y++){const J=S[y],O=J.shadow;if(O===void 0){be("WebGLShadowMap:",J,"has no shadow.");continue}if(O.autoUpdate===!1&&O.needsUpdate===!1)continue;r.copy(O.mapSize);const $=O.getFrameExtents();r.multiply($),s.copy(O.mapSize),(r.x>u||r.y>u)&&(r.x>u&&(s.x=Math.floor(u/$.x),r.x=s.x*$.x,O.mapSize.x=s.x),r.y>u&&(s.y=Math.floor(u/$.y),r.y=s.y*$.y,O.mapSize.y=s.y));const z=i.state.buffers.depth.getReversed();if(O.camera._reversedDepth=z,O.map===null||Q===!0){if(O.map!==null&&(O.map.depthTexture!==null&&(O.map.depthTexture.dispose(),O.map.depthTexture=null),O.map.dispose()),this.type===3){if(J.isPointLight){be("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}O.map=new Kt(r.x,r.y,{format:1030,type:1016,minFilter:1006,magFilter:1006,generateMipmaps:!1}),O.map.texture.name=J.name+".shadowMap",O.map.depthTexture=new Wn(r.x,r.y,1015),O.map.depthTexture.name=J.name+".shadowMapDepth",O.map.depthTexture.format=1026,O.map.depthTexture.compareFunction=null,O.map.depthTexture.minFilter=1003,O.map.depthTexture.magFilter=1003}else J.isPointLight?(O.map=new Lr(r.x),O.map.depthTexture=new da(r.x,1014)):(O.map=new Kt(r.x,r.y),O.map.depthTexture=new Wn(r.x,r.y,1014)),O.map.depthTexture.name=J.name+".shadowMap",O.map.depthTexture.format=1026,this.type===1?(O.map.depthTexture.compareFunction=z?518:515,O.map.depthTexture.minFilter=1006,O.map.depthTexture.magFilter=1006):(O.map.depthTexture.compareFunction=null,O.map.depthTexture.minFilter=1003,O.map.depthTexture.magFilter=1003);O.camera.updateProjectionMatrix()}O.map.isWebGLCubeRenderTarget!==!0&&(O.map.width!==r.x||O.map.height!==r.y)&&O.map.setSize(r.x,r.y);const j=O.map.isWebGLCubeRenderTarget?6:O.getViewportCount();J.isPointLight!==!0&&O.updateMatrices(J,v);const ee=(O.camera.layers.mask&4294967294)!==0?O.camera.layers:v.layers;for(let me=0;me<j;me++){const ye=O.getCamera(me);if(J.isPointLight){const W=O.camera,he=O.matrix,_e=J.distance||W.far;_e!==W.far&&(W.far=_e,W.updateProjectionMatrix()),ni.setFromMatrixPosition(J.matrixWorld),W.position.copy(ni),Cr.copy(W.position),Cr.add(vh[me]),W.up.copy(xh[me]),W.lookAt(Cr),W.updateMatrixWorld(),he.makeTranslation(-ni.x,-ni.y,-ni.z),js.multiplyMatrices(W.projectionMatrix,W.matrixWorldInverse),O._frustum.setFromProjectionMatrix(js,W.coordinateSystem,W.reversedDepth)}if(O.map.isWebGLCubeRenderTarget)i.setRenderTarget(O.map,me),i.clear();else{me===0&&(i.setRenderTarget(O.map),i.clear());const W=O.getViewport(me);a.set(s.x*W.x,s.y*W.y,s.x*W.z,s.y*W.w),G.viewport(a)}n=O.getFrustum(me),B(g,v,ye,J,ee,this.type)}O.isPointLightShadow!==!0&&this.type===3&&x(O,v),O.needsUpdate=!1}f=this.type,d.needsUpdate=!1,i.setRenderTarget(L,R,F)};function x(S,g){const v=e.update(E);h.defines.VSM_SAMPLES!==S.blurSamples&&(h.defines.VSM_SAMPLES=S.blurSamples,p.defines.VSM_SAMPLES=S.blurSamples,h.needsUpdate=!0,p.needsUpdate=!0),S.mapPass===null?S.mapPass=new Kt(r.x,r.y,{format:1030,type:1016}):(S.mapPass.width!==S.map.width||S.mapPass.height!==S.map.height)&&S.mapPass.setSize(S.map.width,S.map.height),h.uniforms.shadow_pass.value=S.map.depthTexture,h.uniforms.resolution.value.set(S.map.width,S.map.height),h.uniforms.radius.value=S.radius,i.setRenderTarget(S.mapPass),i.clear(),i.renderBufferDirect(g,null,v,h,E,null),p.uniforms.shadow_pass.value=S.mapPass.texture,p.uniforms.resolution.value.set(S.map.width,S.map.height),p.uniforms.radius.value=S.radius,i.setRenderTarget(S.map),i.clear(),i.renderBufferDirect(g,null,v,p,E,null)}function T(S,g,v,L){let R=null;const F=v.isPointLight===!0?S.customDistanceMaterial:S.customDepthMaterial;if(F!==void 0)R=F;else if(R=v.isPointLight===!0?l:o,i.localClippingEnabled&&g.clipShadows===!0&&Array.isArray(g.clippingPlanes)&&g.clippingPlanes.length!==0||g.displacementMap&&g.displacementScale!==0||g.alphaMap&&g.alphaTest>0||g.map&&g.alphaTest>0||g.alphaToCoverage===!0){const G=R.uuid,Q=g.uuid;let y=c[G];y===void 0&&(y={},c[G]=y);let H=y[Q];H===void 0&&(H=R.clone(),y[Q]=H,g.addEventListener("dispose",C)),R=H}if(R.visible=g.visible,R.wireframe=g.wireframe,L===3?R.side=g.shadowSide!==null?g.shadowSide:g.side:R.side=g.shadowSide!==null?g.shadowSide:A[g.side],R.alphaMap=g.alphaMap,R.alphaTest=g.alphaToCoverage===!0?.5:g.alphaTest,R.map=g.map,R.clipShadows=g.clipShadows,R.clippingPlanes=g.clippingPlanes,R.clipIntersection=g.clipIntersection,R.displacementMap=g.displacementMap,R.displacementScale=g.displacementScale,R.displacementBias=g.displacementBias,R.wireframeLinewidth=g.wireframeLinewidth,R.linewidth=g.linewidth,v.isPointLight===!0&&R.isMeshDistanceMaterial===!0){const G=i.properties.get(R);G.light=v}return R}function B(S,g,v,L,R,F){if(S.visible===!1)return;if(S.layers.test(R)&&(S.isMesh||S.isLine||S.isPoints)&&(S.castShadow||S.receiveShadow&&F===3)&&(!S.frustumCulled||S.intersectsFrustum(n))){S.modelViewMatrix.multiplyMatrices(v.matrixWorldInverse,S.matrixWorld);const y=e.update(S),H=S.material;if(Array.isArray(H)){const J=y.groups;for(let O=0,$=J.length;O<$;O++){const z=J[O],j=H[z.materialIndex];if(j&&j.visible){const ee=T(S,j,L,F);S.onBeforeShadow(i,S,g,v,y,ee,z),i.renderBufferDirect(v,null,y,ee,S,z),S.onAfterShadow(i,S,g,v,y,ee,z)}}}else if(H.visible){const J=T(S,H,L,F);S.onBeforeShadow(i,S,g,v,y,J,null),i.renderBufferDirect(v,null,y,J,S,null),S.onAfterShadow(i,S,g,v,y,J,null)}}const Q=S.children;for(let y=0,H=Q.length;y<H;y++)B(Q[y],g,v,L,R,F)}function C(S){S.target.removeEventListener("dispose",C);for(const v in c){const L=c[v],R=S.target.uuid;R in L&&(L[R].dispose(),delete L[R])}}}function wh(i,e){function t(){let b=!1;const Z=new et;let Y=null;const oe=new et(0,0,0,0);return{setMask:function(ie){Y!==ie&&!b&&(i.colorMask(ie,ie,ie,ie),Y=ie)},setLocked:function(ie){b=ie},setClear:function(ie,se,Be,Le,ne){ne===!0&&(ie*=Le,se*=Le,Be*=Le),Z.set(ie,se,Be,Le),oe.equals(Z)===!1&&(i.clearColor(ie,se,Be,Le),oe.copy(Z))},reset:function(){b=!1,Y=null,oe.set(-1,0,0,0)}}}function n(){let b=!1,Z=!1,Y=null,oe=null,ie=null;return{setReversed:function(se){if(Z!==se){const Be=e.get("EXT_clip_control");se?Be.clipControlEXT(Be.LOWER_LEFT_EXT,Be.ZERO_TO_ONE_EXT):Be.clipControlEXT(Be.LOWER_LEFT_EXT,Be.NEGATIVE_ONE_TO_ONE_EXT),Z=se;const Le=ie;ie=null,this.setClear(Le)}},getReversed:function(){return Z},setTest:function(se){se?de(i.DEPTH_TEST):Re(i.DEPTH_TEST)},setMask:function(se){Y!==se&&!b&&(i.depthMask(se),Y=se)},setFunc:function(se){if(Z&&(se=ka[se]),oe!==se){switch(se){case 0:i.depthFunc(i.NEVER);break;case 1:i.depthFunc(i.ALWAYS);break;case 2:i.depthFunc(i.LESS);break;case 3:i.depthFunc(i.LEQUAL);break;case 4:i.depthFunc(i.EQUAL);break;case 5:i.depthFunc(i.GEQUAL);break;case 6:i.depthFunc(i.GREATER);break;case 7:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}oe=se}},setLocked:function(se){b=se},setClear:function(se){ie!==se&&(ie=se,Z&&(se=1-se),i.clearDepth(se))},reset:function(){b=!1,Y=null,oe=null,ie=null,Z=!1}}}function r(){let b=!1,Z=null,Y=null,oe=null,ie=null,se=null,Be=null,Le=null,ne=null;return{setTest:function(we){b||(we?de(i.STENCIL_TEST):Re(i.STENCIL_TEST))},setMask:function(we){Z!==we&&!b&&(i.stencilMask(we),Z=we)},setFunc:function(we,Ue,pe){(Y!==we||oe!==Ue||ie!==pe)&&(i.stencilFunc(we,Ue,pe),Y=we,oe=Ue,ie=pe)},setOp:function(we,Ue,pe){(se!==we||Be!==Ue||Le!==pe)&&(i.stencilOp(we,Ue,pe),se=we,Be=Ue,Le=pe)},setLocked:function(we){b=we},setClear:function(we){ne!==we&&(i.clearStencil(we),ne=we)},reset:function(){b=!1,Z=null,Y=null,oe=null,ie=null,se=null,Be=null,Le=null,ne=null}}}const s=new t,a=new n,o=new r;let l={};const c=new WeakMap;let u={},A={},h={},p=new WeakMap,_=[],E=null,d=!1,f=null,x=null,T=null,B=null,C=null,S=null,g=null,v=new Ge(0,0,0),L=0,R=!1,F=null,G=null,Q=null,y=null,H=null;const J=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let O=!1,$=0;const z=i.getParameter(i.VERSION);z.indexOf("WebGL")!==-1?($=parseFloat(/^WebGL (\d)/.exec(z)[1]),O=$>=1):z.indexOf("OpenGL ES")!==-1&&($=parseFloat(/^OpenGL ES (\d)/.exec(z)[1]),O=$>=2);let j=null,ee={};const me=i.getParameter(i.SCISSOR_BOX),ye=i.getParameter(i.VIEWPORT),W=new et().fromArray(me),he=new et().fromArray(ye);function _e(b,Z,Y,oe){const ie=new Uint8Array(4),se=i.createTexture();i.bindTexture(b,se),i.texParameteri(b,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(b,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let Be=0;Be<Y;Be++)b===i.TEXTURE_3D||b===i.TEXTURE_2D_ARRAY?i.texImage3D(Z,0,i.RGBA,1,1,oe,0,i.RGBA,i.UNSIGNED_BYTE,ie):i.texImage2D(Z+Be,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,ie);return se}const Se={};Se[i.TEXTURE_2D]=_e(i.TEXTURE_2D,i.TEXTURE_2D,1),Se[i.TEXTURE_CUBE_MAP]=_e(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),Se[i.TEXTURE_2D_ARRAY]=_e(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),Se[i.TEXTURE_3D]=_e(i.TEXTURE_3D,i.TEXTURE_3D,1,1),s.setClear(0,0,0,1),a.setClear(1),o.setClear(0),de(i.DEPTH_TEST),a.setFunc(3),xt(!1),at(1),de(i.CULL_FACE),ht(0);function de(b){u[b]!==!0&&(i.enable(b),u[b]=!0)}function Re(b){u[b]!==!1&&(i.disable(b),u[b]=!1)}function st(b,Z){return h[b]!==Z?(i.bindFramebuffer(b,Z),h[b]=Z,b===i.DRAW_FRAMEBUFFER&&(h[i.FRAMEBUFFER]=Z),b===i.FRAMEBUFFER&&(h[i.DRAW_FRAMEBUFFER]=Z),!0):!1}function Ce(b,Z){let Y=_,oe=!1;if(b){Y=p.get(Z),Y===void 0&&(Y=[],p.set(Z,Y));const ie=b.textures;if(Y.length!==ie.length||Y[0]!==i.COLOR_ATTACHMENT0){for(let se=0,Be=ie.length;se<Be;se++)Y[se]=i.COLOR_ATTACHMENT0+se;Y.length=ie.length,oe=!0}}else Y[0]!==i.BACK&&(Y[0]=i.BACK,oe=!0);oe&&i.drawBuffers(Y)}function Xe(b){return E!==b?(i.useProgram(b),E=b,!0):!1}const Je={100:i.FUNC_ADD,101:i.FUNC_SUBTRACT,102:i.FUNC_REVERSE_SUBTRACT};Je[103]=i.MIN,Je[104]=i.MAX;const Qe={200:i.ZERO,201:i.ONE,202:i.SRC_COLOR,204:i.SRC_ALPHA,210:i.SRC_ALPHA_SATURATE,208:i.DST_COLOR,206:i.DST_ALPHA,203:i.ONE_MINUS_SRC_COLOR,205:i.ONE_MINUS_SRC_ALPHA,209:i.ONE_MINUS_DST_COLOR,207:i.ONE_MINUS_DST_ALPHA,211:i.CONSTANT_COLOR,212:i.ONE_MINUS_CONSTANT_COLOR,213:i.CONSTANT_ALPHA,214:i.ONE_MINUS_CONSTANT_ALPHA};function ht(b,Z,Y,oe,ie,se,Be,Le,ne,we){if(b===0){d===!0&&(Re(i.BLEND),d=!1);return}if(d===!1&&(de(i.BLEND),d=!0),b!==5){if(b!==f||we!==R){if((x!==100||C!==100)&&(i.blendEquation(i.FUNC_ADD),x=100,C=100),we)switch(b){case 1:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case 2:i.blendFunc(i.ONE,i.ONE);break;case 3:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case 4:i.blendFuncSeparate(i.DST_COLOR,i.ONE_MINUS_SRC_ALPHA,i.ZERO,i.ONE);break;default:Ze("WebGLState: Invalid blending: ",b);break}else switch(b){case 1:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case 2:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE,i.ONE,i.ONE);break;case 3:Ze("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case 4:Ze("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:Ze("WebGLState: Invalid blending: ",b);break}T=null,B=null,S=null,g=null,v.set(0,0,0),L=0,f=b,R=we}return}ie=ie||Z,se=se||Y,Be=Be||oe,(Z!==x||ie!==C)&&(i.blendEquationSeparate(Je[Z],Je[ie]),x=Z,C=ie),(Y!==T||oe!==B||se!==S||Be!==g)&&(i.blendFuncSeparate(Qe[Y],Qe[oe],Qe[se],Qe[Be]),T=Y,B=oe,S=se,g=Be),(Le.equals(v)===!1||ne!==L)&&(i.blendColor(Le.r,Le.g,Le.b,ne),v.copy(Le),L=ne),f=b,R=!1}function lt(b,Z){b.side===2?Re(i.CULL_FACE):de(i.CULL_FACE);let Y=b.side===1;Z&&(Y=!Y),xt(Y),b.blending===1&&b.transparent===!1?ht(0):ht(b.blending,b.blendEquation,b.blendSrc,b.blendDst,b.blendEquationAlpha,b.blendSrcAlpha,b.blendDstAlpha,b.blendColor,b.blendAlpha,b.premultipliedAlpha),a.setFunc(b.depthFunc),a.setTest(b.depthTest),a.setMask(b.depthWrite),s.setMask(b.colorWrite);const oe=b.stencilWrite;o.setTest(oe),oe&&(o.setMask(b.stencilWriteMask),o.setFunc(b.stencilFunc,b.stencilRef,b.stencilFuncMask),o.setOp(b.stencilFail,b.stencilZFail,b.stencilZPass)),gt(b.polygonOffset,b.polygonOffsetFactor,b.polygonOffsetUnits),b.alphaToCoverage===!0?de(i.SAMPLE_ALPHA_TO_COVERAGE):Re(i.SAMPLE_ALPHA_TO_COVERAGE)}function xt(b){F!==b&&(b?i.frontFace(i.CW):i.frontFace(i.CCW),F=b)}function at(b){b!==0?(de(i.CULL_FACE),b!==G&&(b===1?i.cullFace(i.BACK):b===2?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):Re(i.CULL_FACE),G=b}function Wt(b){b!==Q&&(O&&i.lineWidth(b),Q=b)}function gt(b,Z,Y){b?(de(i.POLYGON_OFFSET_FILL),(y!==Z||H!==Y)&&(y=Z,H=Y,a.getReversed()&&(Z=-Z,Y=-Y),i.polygonOffset(Z,Y))):Re(i.POLYGON_OFFSET_FILL)}function Ft(b){b?de(i.SCISSOR_TEST):Re(i.SCISSOR_TEST)}function Pt(b){b===void 0&&(b=i.TEXTURE0+J-1),j!==b&&(i.activeTexture(b),j=b)}function Ut(b,Z,Y){Y===void 0&&(j===null?Y=i.TEXTURE0+J-1:Y=j);let oe=ee[Y];oe===void 0&&(oe={type:void 0,texture:void 0},ee[Y]=oe),(oe.type!==b||oe.texture!==Z)&&(j!==Y&&(i.activeTexture(Y),j=Y),i.bindTexture(b,Z||Se[b]),oe.type=b,oe.texture=Z)}function D(){const b=ee[j];b!==void 0&&b.type!==void 0&&(i.bindTexture(b.type,null),b.type=void 0,b.texture=void 0)}function Lt(){try{i.compressedTexImage2D(...arguments)}catch(b){Ze("WebGLState:",b)}}function it(){try{i.compressedTexImage3D(...arguments)}catch(b){Ze("WebGLState:",b)}}function rt(){try{i.texSubImage2D(...arguments)}catch(b){Ze("WebGLState:",b)}}function fe(){try{i.texSubImage3D(...arguments)}catch(b){Ze("WebGLState:",b)}}function dt(){try{i.compressedTexSubImage2D(...arguments)}catch(b){Ze("WebGLState:",b)}}function Te(){try{i.compressedTexSubImage3D(...arguments)}catch(b){Ze("WebGLState:",b)}}function De(){try{i.texStorage2D(...arguments)}catch(b){Ze("WebGLState:",b)}}function w(){try{i.texStorage3D(...arguments)}catch(b){Ze("WebGLState:",b)}}function m(){try{i.texImage2D(...arguments)}catch(b){Ze("WebGLState:",b)}}function U(){try{i.texImage3D(...arguments)}catch(b){Ze("WebGLState:",b)}}function te(b){return A[b]!==void 0?A[b]:i.getParameter(b)}function K(b,Z){A[b]!==Z&&(i.pixelStorei(b,Z),A[b]=Z)}function re(b){W.equals(b)===!1&&(i.scissor(b.x,b.y,b.z,b.w),W.copy(b))}function ce(b){he.equals(b)===!1&&(i.viewport(b.x,b.y,b.z,b.w),he.copy(b))}function X(b,Z){let Y=c.get(Z);Y===void 0&&(Y=new WeakMap,c.set(Z,Y));let oe=Y.get(b);oe===void 0&&(oe=i.getUniformBlockIndex(Z,b.name),i.uniformBlockBinding(Z,oe,oe),Y.set(b,oe))}function q(b,Z,Y){const ie=c.get(Z).get(b);l[ie]!==Y&&(i.bindBufferBase(i.UNIFORM_BUFFER,ie,Y),l[ie]=Y)}function ae(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),a.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),i.pixelStorei(i.PACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,!1),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,i.BROWSER_DEFAULT_WEBGL),i.pixelStorei(i.PACK_ROW_LENGTH,0),i.pixelStorei(i.PACK_SKIP_PIXELS,0),i.pixelStorei(i.PACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_ROW_LENGTH,0),i.pixelStorei(i.UNPACK_IMAGE_HEIGHT,0),i.pixelStorei(i.UNPACK_SKIP_PIXELS,0),i.pixelStorei(i.UNPACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_SKIP_IMAGES,0),u={},A={},j=null,ee={},h={},l={},p=new WeakMap,_=[],E=null,d=!1,f=null,x=null,T=null,B=null,C=null,S=null,g=null,v=new Ge(0,0,0),L=0,R=!1,F=null,G=null,Q=null,y=null,H=null,W.set(0,0,i.canvas.width,i.canvas.height),he.set(0,0,i.canvas.width,i.canvas.height),s.reset(),a.reset(),o.reset()}return{buffers:{color:s,depth:a,stencil:o},enable:de,disable:Re,bindFramebuffer:st,drawBuffers:Ce,useProgram:Xe,setBlending:ht,setMaterial:lt,setFlipSided:xt,setCullFace:at,setLineWidth:Wt,setPolygonOffset:gt,setScissorTest:Ft,activeTexture:Pt,bindTexture:Ut,unbindTexture:D,compressedTexImage2D:Lt,compressedTexImage3D:it,texImage2D:m,texImage3D:U,pixelStorei:K,getParameter:te,updateUBOMapping:X,uniformBlockBinding:q,texStorage2D:De,texStorage3D:w,texSubImage2D:rt,texSubImage3D:fe,compressedTexSubImage2D:dt,compressedTexSubImage3D:Te,scissor:re,viewport:ce,reset:ae}}function Sh(i,e,t,n,r,s,a){const o=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new We,u=new WeakMap,A=new Set;let h;const p=new WeakMap,_=new Set,E=new FinalizationRegistry(w=>_.delete(w));let d=!1;try{d=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function f(w,m){return d?new OffscreenCanvas(w,m):Yi("canvas")}function x(w,m,U){let te=1;const K=De(w);if((K.width>U||K.height>U)&&(te=U/Math.max(K.width,K.height)),te<1)if(typeof HTMLImageElement<"u"&&w instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&w instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&w instanceof ImageBitmap||typeof VideoFrame<"u"&&w instanceof VideoFrame){const re=Math.floor(te*K.width),ce=Math.floor(te*K.height);h===void 0&&(h=f(re,ce));const X=m?f(re,ce):h;return X.width=re,X.height=ce,X.getContext("2d").drawImage(w,0,0,re,ce),be("WebGLRenderer: Texture has been resized from ("+K.width+"x"+K.height+") to ("+re+"x"+ce+")."),X}else return"data"in w&&be("WebGLRenderer: Image in DataTexture is too big ("+K.width+"x"+K.height+")."),w;return w}function T(w){return w.generateMipmaps}function B(w){i.generateMipmap(w)}function C(w){return w.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:w.isWebGL3DRenderTarget?i.TEXTURE_3D:w.isWebGLArrayRenderTarget||w.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function S(w,m,U,te,K,re=!1){if(w!==null){if(i[w]!==void 0)return i[w];be("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+w+"'")}let ce;te&&(ce=e.get("EXT_texture_norm16"),ce||be("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let X=m;if(m===i.RED&&(U===i.FLOAT&&(X=i.R32F),U===i.HALF_FLOAT&&(X=i.R16F),U===i.UNSIGNED_BYTE&&(X=i.R8),U===i.UNSIGNED_SHORT&&ce&&(X=ce.R16_EXT),U===i.SHORT&&ce&&(X=ce.R16_SNORM_EXT)),m===i.RED_INTEGER&&(U===i.UNSIGNED_BYTE&&(X=i.R8UI),U===i.UNSIGNED_SHORT&&(X=i.R16UI),U===i.UNSIGNED_INT&&(X=i.R32UI),U===i.BYTE&&(X=i.R8I),U===i.SHORT&&(X=i.R16I),U===i.INT&&(X=i.R32I)),m===i.RG&&(U===i.FLOAT&&(X=i.RG32F),U===i.HALF_FLOAT&&(X=i.RG16F),U===i.UNSIGNED_BYTE&&(X=i.RG8),U===i.UNSIGNED_SHORT&&ce&&(X=ce.RG16_EXT),U===i.SHORT&&ce&&(X=ce.RG16_SNORM_EXT)),m===i.RG_INTEGER&&(U===i.UNSIGNED_BYTE&&(X=i.RG8UI),U===i.UNSIGNED_SHORT&&(X=i.RG16UI),U===i.UNSIGNED_INT&&(X=i.RG32UI),U===i.BYTE&&(X=i.RG8I),U===i.SHORT&&(X=i.RG16I),U===i.INT&&(X=i.RG32I)),m===i.RGB_INTEGER&&(U===i.UNSIGNED_BYTE&&(X=i.RGB8UI),U===i.UNSIGNED_SHORT&&(X=i.RGB16UI),U===i.UNSIGNED_INT&&(X=i.RGB32UI),U===i.BYTE&&(X=i.RGB8I),U===i.SHORT&&(X=i.RGB16I),U===i.INT&&(X=i.RGB32I)),m===i.RGBA_INTEGER&&(U===i.UNSIGNED_BYTE&&(X=i.RGBA8UI),U===i.UNSIGNED_SHORT&&(X=i.RGBA16UI),U===i.UNSIGNED_INT&&(X=i.RGBA32UI),U===i.BYTE&&(X=i.RGBA8I),U===i.SHORT&&(X=i.RGBA16I),U===i.INT&&(X=i.RGBA32I)),m===i.RGB&&(U===i.UNSIGNED_SHORT&&ce&&(X=ce.RGB16_EXT),U===i.SHORT&&ce&&(X=ce.RGB16_SNORM_EXT),U===i.UNSIGNED_INT_5_9_9_9_REV&&(X=i.RGB9_E5),U===i.UNSIGNED_INT_10F_11F_11F_REV&&(X=i.R11F_G11F_B10F)),m===i.RGBA){const q=re?Wi:Ve.getTransfer(K);U===i.FLOAT&&(X=i.RGBA32F),U===i.HALF_FLOAT&&(X=i.RGBA16F),U===i.UNSIGNED_BYTE&&(X=q===$e?i.SRGB8_ALPHA8:i.RGBA8),U===i.UNSIGNED_SHORT&&ce&&(X=ce.RGBA16_EXT),U===i.SHORT&&ce&&(X=ce.RGBA16_SNORM_EXT),U===i.UNSIGNED_SHORT_4_4_4_4&&(X=i.RGBA4),U===i.UNSIGNED_SHORT_5_5_5_1&&(X=i.RGB5_A1)}return(X===i.R16F||X===i.R32F||X===i.RG16F||X===i.RG32F||X===i.RGBA16F||X===i.RGBA32F)&&e.get("EXT_color_buffer_float"),X}function g(w,m){let U;return w?m===null||m===1014||m===1020?U=i.DEPTH24_STENCIL8:m===1015?U=i.DEPTH32F_STENCIL8:m===1012&&(U=i.DEPTH24_STENCIL8,be("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):m===null||m===1014||m===1020?U=i.DEPTH_COMPONENT24:m===1015?U=i.DEPTH_COMPONENT32F:m===1012&&(U=i.DEPTH_COMPONENT16),U}function v(w,m){return T(w)===!0||w.isFramebufferTexture&&w.minFilter!==1003&&w.minFilter!==1006?Math.log2(Math.max(m.width,m.height))+1:w.mipmaps.length>0?w.mipmaps.length:w.isCompressedTexture&&Array.isArray(w.image)?m.mipmaps.length:1}function L(w){const m=new WeakRef(w);n.get(w).__ref=m,_.add(m),E.register(w,m,m)}function R(w){const m=n.get(w).__ref;m!==void 0&&(_.delete(m),E.unregister(m))}function F(w){Q(w.target)}function G(w){y(w.target)}function Q(w){w.removeEventListener("dispose",F),R(w),J(w),w.isVideoTexture&&u.delete(w),w.isHTMLTexture&&A.delete(w)}function y(w){w.removeEventListener("dispose",G),R(w),$(w)}function H(){for(const w of _){const m=w.deref();m!==void 0&&(m.isRenderTarget===!0?y(m):Q(m))}_.clear(),A.clear()}function J(w){const m=n.get(w);if(m.__webglInit===void 0)return;const U=w.source,te=p.get(U);if(te){const K=te[m.__cacheKey];K.usedTimes--,K.usedTimes===0&&O(w),Object.keys(te).length===0&&p.delete(U)}n.remove(w)}function O(w){const m=n.get(w);i.deleteTexture(m.__webglTexture);const U=w.source,te=p.get(U);delete te[m.__cacheKey],a.memory.textures--}function $(w){const m=n.get(w);m.__depthDisposeCallback&&m.__depthDisposeCallback();const U=w.depthTexture;if(U&&U.renderTarget===w&&Q(U),w.isWebGLCubeRenderTarget)for(let K=0;K<6;K++){if(Array.isArray(m.__webglFramebuffer[K]))for(let re=0;re<m.__webglFramebuffer[K].length;re++)i.deleteFramebuffer(m.__webglFramebuffer[K][re]);else i.deleteFramebuffer(m.__webglFramebuffer[K]);m.__webglDepthbuffer&&i.deleteRenderbuffer(m.__webglDepthbuffer[K])}else{if(Array.isArray(m.__webglFramebuffer))for(let K=0;K<m.__webglFramebuffer.length;K++)i.deleteFramebuffer(m.__webglFramebuffer[K]);else i.deleteFramebuffer(m.__webglFramebuffer);if(m.__webglDepthbuffer&&i.deleteRenderbuffer(m.__webglDepthbuffer),m.__webglMultisampledFramebuffer&&i.deleteFramebuffer(m.__webglMultisampledFramebuffer),m.__webglColorRenderbuffer)for(let K=0;K<m.__webglColorRenderbuffer.length;K++)m.__webglColorRenderbuffer[K]&&i.deleteRenderbuffer(m.__webglColorRenderbuffer[K]);m.__webglDepthRenderbuffer&&i.deleteRenderbuffer(m.__webglDepthRenderbuffer)}const te=w.textures;for(let K=0,re=te.length;K<re;K++){const ce=n.get(te[K]);ce.__webglTexture&&(i.deleteTexture(ce.__webglTexture),a.memory.textures--),n.remove(te[K])}n.remove(w)}let z=0;function j(){z=0}function ee(){return z}function me(w){z=w}function ye(){const w=z;return w>=r.maxTextures&&be("WebGLTextures: Trying to use "+(w+1)+" texture units while this GPU supports only "+r.maxTextures),z+=1,w}function W(w){const m=[];return m.push(w.wrapS),m.push(w.wrapT),m.push(w.wrapR||0),m.push(w.magFilter),m.push(w.minFilter),m.push(w.anisotropy),m.push(w.internalFormat),m.push(w.format),m.push(w.type),m.push(w.generateMipmaps),m.push(w.mipmapsAutoUpdate),m.push(w.premultiplyAlpha),m.push(w.flipY),m.push(w.unpackAlignment),m.push(w.colorSpace),m.join()}function he(w,m){const U=n.get(w);if(w.isVideoTexture&&dt(w),w.isRenderTargetTexture===!1&&w.isExternalTexture!==!0&&w.version>0&&U.__version!==w.version){const te=w.image;if(te===null)be("WebGLRenderer: Texture marked for update but no image data found.");else if(te.complete===!1)be("WebGLRenderer: Texture marked for update but image is incomplete");else{lt(U,w,m);return}}else w.isExternalTexture&&(U.__webglTexture=w.sourceTexture?w.sourceTexture:null);t.bindTexture(i.TEXTURE_2D,U.__webglTexture,i.TEXTURE0+m)}function _e(w,m){const U=n.get(w);if(w.isRenderTargetTexture===!1&&w.version>0&&U.__version!==w.version){lt(U,w,m);return}else w.isExternalTexture&&(U.__webglTexture=w.sourceTexture?w.sourceTexture:null);t.bindTexture(i.TEXTURE_2D_ARRAY,U.__webglTexture,i.TEXTURE0+m)}function Se(w,m){const U=n.get(w);if(w.isRenderTargetTexture===!1&&w.version>0&&U.__version!==w.version){lt(U,w,m);return}t.bindTexture(i.TEXTURE_3D,U.__webglTexture,i.TEXTURE0+m)}function de(w,m){const U=n.get(w);if(w.version>0&&U.__version!==w.version){xt(U,w,m);return}t.bindTexture(i.TEXTURE_CUBE_MAP,U.__webglTexture,i.TEXTURE0+m)}const Re={1e3:i.REPEAT,1001:i.CLAMP_TO_EDGE,1002:i.MIRRORED_REPEAT},st={1003:i.NEAREST,1004:i.NEAREST_MIPMAP_NEAREST,1005:i.NEAREST_MIPMAP_LINEAR,1006:i.LINEAR,1007:i.LINEAR_MIPMAP_NEAREST,1008:i.LINEAR_MIPMAP_LINEAR},Ce={512:i.NEVER,519:i.ALWAYS,513:i.LESS,515:i.LEQUAL,514:i.EQUAL,518:i.GEQUAL,516:i.GREATER,517:i.NOTEQUAL};function Xe(w,m){if(m.type===1015&&e.has("OES_texture_float_linear")===!1&&(m.magFilter===1006||m.magFilter===1007||m.magFilter===1005||m.magFilter===1008||m.minFilter===1006||m.minFilter===1007||m.minFilter===1005||m.minFilter===1008)&&be("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(w,i.TEXTURE_WRAP_S,Re[m.wrapS]),i.texParameteri(w,i.TEXTURE_WRAP_T,Re[m.wrapT]),(w===i.TEXTURE_3D||w===i.TEXTURE_2D_ARRAY)&&i.texParameteri(w,i.TEXTURE_WRAP_R,Re[m.wrapR]),i.texParameteri(w,i.TEXTURE_MAG_FILTER,st[m.magFilter]),i.texParameteri(w,i.TEXTURE_MIN_FILTER,st[m.minFilter]),m.compareFunction&&(i.texParameteri(w,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(w,i.TEXTURE_COMPARE_FUNC,Ce[m.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(m.magFilter===1003||m.minFilter!==1005&&m.minFilter!==1008||m.type===1015&&e.has("OES_texture_float_linear")===!1)return;if(m.anisotropy>1||n.get(m).__currentAnisotropy){const U=e.get("EXT_texture_filter_anisotropic");i.texParameterf(w,U.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(m.anisotropy,r.getMaxAnisotropy())),n.get(m).__currentAnisotropy=m.anisotropy}}}function Je(w,m){let U=!1;w.__webglInit===void 0&&(w.__webglInit=!0,m.addEventListener("dispose",F),L(m));const te=m.source;let K=p.get(te);K===void 0&&(K={},p.set(te,K));const re=W(m);if(re!==w.__cacheKey){K[re]===void 0&&(K[re]={texture:i.createTexture(),usedTimes:0},a.memory.textures++,U=!0),K[re].usedTimes++;const ce=K[w.__cacheKey];ce!==void 0&&(K[w.__cacheKey].usedTimes--,ce.usedTimes===0&&O(m)),w.__cacheKey=re,w.__webglTexture=K[re].texture}return U}function Qe(w,m,U){return Math.floor(Math.floor(w/U)/m)}function ht(w,m,U,te){const re=w.updateRanges;if(re.length===0)t.texSubImage2D(i.TEXTURE_2D,0,0,0,m.width,m.height,U,te,m.data);else{re.sort((b,Z)=>b.start-Z.start);let ce=0;for(let b=1;b<re.length;b++){const Z=re[ce],Y=re[b],oe=Z.start+Z.count,ie=Qe(Y.start,m.width,4),se=Qe(Z.start,m.width,4);Y.start<=oe+1&&ie===se&&Qe(Y.start+Y.count-1,m.width,4)===ie?Z.count=Math.max(Z.count,Y.start+Y.count-Z.start):(++ce,re[ce]=Y)}re.length=ce+1;const X=t.getParameter(i.UNPACK_ROW_LENGTH),q=t.getParameter(i.UNPACK_SKIP_PIXELS),ae=t.getParameter(i.UNPACK_SKIP_ROWS);t.pixelStorei(i.UNPACK_ROW_LENGTH,m.width);for(let b=0,Z=re.length;b<Z;b++){const Y=re[b],oe=Math.floor(Y.start/4),ie=Math.ceil(Y.count/4),se=oe%m.width,Be=Math.floor(oe/m.width),Le=ie,ne=1;t.pixelStorei(i.UNPACK_SKIP_PIXELS,se),t.pixelStorei(i.UNPACK_SKIP_ROWS,Be),t.texSubImage2D(i.TEXTURE_2D,0,se,Be,Le,ne,U,te,m.data)}w.clearUpdateRanges(),t.pixelStorei(i.UNPACK_ROW_LENGTH,X),t.pixelStorei(i.UNPACK_SKIP_PIXELS,q),t.pixelStorei(i.UNPACK_SKIP_ROWS,ae)}}function lt(w,m,U){let te=i.TEXTURE_2D;(m.isDataArrayTexture||m.isCompressedArrayTexture)&&(te=i.TEXTURE_2D_ARRAY),m.isData3DTexture&&(te=i.TEXTURE_3D);const K=Je(w,m),re=m.source;t.bindTexture(te,w.__webglTexture,i.TEXTURE0+U);const ce=n.get(re);if(re.version!==ce.__version||K===!0){if(t.activeTexture(i.TEXTURE0+U),(typeof ImageBitmap<"u"&&m.image instanceof ImageBitmap)===!1){const ne=Ve.getPrimaries(Ve.workingColorSpace),we=m.colorSpace===""?null:Ve.getPrimaries(m.colorSpace),Ue=m.colorSpace===""||ne===we?i.NONE:i.BROWSER_DEFAULT_WEBGL;t.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,m.flipY),t.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,m.premultiplyAlpha),t.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Ue)}t.pixelStorei(i.UNPACK_ALIGNMENT,m.unpackAlignment);let q=x(m.image,!1,r.maxTextureSize);q=Te(m,q);const ae=s.convert(m.format,m.colorSpace),b=s.convert(m.type);let Z=S(m.internalFormat,ae,b,m.normalized,m.colorSpace,m.isVideoTexture);Xe(te,m);let Y;const oe=m.mipmaps,ie=m.isVideoTexture!==!0,se=ce.__version===void 0||K===!0,Be=re.dataReady,Le=v(m,q);if(m.isDepthTexture)Z=g(m.format===1027,m.type),se&&(ie?t.texStorage2D(i.TEXTURE_2D,1,Z,q.width,q.height):t.texImage2D(i.TEXTURE_2D,0,Z,q.width,q.height,0,ae,b,null));else if(m.isDataTexture)if(oe.length>0){ie&&se&&t.texStorage2D(i.TEXTURE_2D,Le,Z,oe[0].width,oe[0].height);for(let ne=0,we=oe.length;ne<we;ne++)Y=oe[ne],ie?Be&&t.texSubImage2D(i.TEXTURE_2D,ne,0,0,Y.width,Y.height,ae,b,Y.data):t.texImage2D(i.TEXTURE_2D,ne,Z,Y.width,Y.height,0,ae,b,Y.data);m.generateMipmaps=!1}else ie?(se&&t.texStorage2D(i.TEXTURE_2D,Le,Z,q.width,q.height),Be&&ht(m,q,ae,b)):t.texImage2D(i.TEXTURE_2D,0,Z,q.width,q.height,0,ae,b,q.data);else if(m.isCompressedTexture)if(m.isCompressedArrayTexture){ie&&se&&t.texStorage3D(i.TEXTURE_2D_ARRAY,Le,Z,oe[0].width,oe[0].height,q.depth);for(let ne=0,we=oe.length;ne<we;ne++)if(Y=oe[ne],m.format!==1023)if(ae!==null)if(ie){if(Be)if(m.layerUpdates.size>0){const Ue=Rs(Y.width,Y.height,m.format,m.type);for(const pe of m.layerUpdates){const je=Y.data.subarray(pe*Ue/Y.data.BYTES_PER_ELEMENT,(pe+1)*Ue/Y.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,ne,0,0,pe,Y.width,Y.height,1,ae,je)}}else t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,ne,0,0,0,Y.width,Y.height,q.depth,ae,Y.data)}else t.compressedTexImage3D(i.TEXTURE_2D_ARRAY,ne,Z,Y.width,Y.height,q.depth,0,Y.data,0,0);else be("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else ie?Be&&t.texSubImage3D(i.TEXTURE_2D_ARRAY,ne,0,0,0,Y.width,Y.height,q.depth,ae,b,Y.data):t.texImage3D(i.TEXTURE_2D_ARRAY,ne,Z,Y.width,Y.height,q.depth,0,ae,b,Y.data);m.layerUpdates.size>0&&m.clearLayerUpdates()}else{ie&&se&&t.texStorage2D(i.TEXTURE_2D,Le,Z,oe[0].width,oe[0].height);for(let ne=0,we=oe.length;ne<we;ne++)Y=oe[ne],m.format!==1023?ae!==null?ie?Be&&t.compressedTexSubImage2D(i.TEXTURE_2D,ne,0,0,Y.width,Y.height,ae,Y.data):t.compressedTexImage2D(i.TEXTURE_2D,ne,Z,Y.width,Y.height,0,Y.data):be("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):ie?Be&&t.texSubImage2D(i.TEXTURE_2D,ne,0,0,Y.width,Y.height,ae,b,Y.data):t.texImage2D(i.TEXTURE_2D,ne,Z,Y.width,Y.height,0,ae,b,Y.data)}else if(m.isDataArrayTexture)if(ie){if(se&&t.texStorage3D(i.TEXTURE_2D_ARRAY,Le,Z,q.width,q.height,q.depth),Be)if(m.layerUpdates.size>0){const ne=Rs(q.width,q.height,m.format,m.type);for(const we of m.layerUpdates){const Ue=q.data.subarray(we*ne/q.data.BYTES_PER_ELEMENT,(we+1)*ne/q.data.BYTES_PER_ELEMENT);t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,we,q.width,q.height,1,ae,b,Ue)}m.clearLayerUpdates()}else t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,q.width,q.height,q.depth,ae,b,q.data)}else t.texImage3D(i.TEXTURE_2D_ARRAY,0,Z,q.width,q.height,q.depth,0,ae,b,q.data);else if(m.isData3DTexture)ie?(se&&t.texStorage3D(i.TEXTURE_3D,Le,Z,q.width,q.height,q.depth),Be&&t.texSubImage3D(i.TEXTURE_3D,0,0,0,0,q.width,q.height,q.depth,ae,b,q.data)):t.texImage3D(i.TEXTURE_3D,0,Z,q.width,q.height,q.depth,0,ae,b,q.data);else if(m.isFramebufferTexture){if(se)if(ie)t.texStorage2D(i.TEXTURE_2D,Le,Z,q.width,q.height);else{let ne=q.width,we=q.height;for(let Ue=0;Ue<Le;Ue++)t.texImage2D(i.TEXTURE_2D,Ue,Z,ne,we,0,ae,b,null),ne>>=1,we>>=1}}else if(m.isHTMLTexture){if("texElementImage2D"in i){const ne=i.canvas;if(ne.hasAttribute("layoutsubtree")||ne.setAttribute("layoutsubtree","true"),q.parentNode!==ne){ne.appendChild(q),A.add(m),ne.onpaint=we=>{const Ue=we.changedElements;for(const pe of A)Ue.includes(pe.image)&&(pe.needsUpdate=!0)},ne.requestPaint();return}if(i.texElementImage2D.length===3)i.texElementImage2D(i.TEXTURE_2D,i.RGBA8,q);else{const Ue=i.RGBA,pe=i.RGBA,je=i.UNSIGNED_BYTE;i.texElementImage2D(i.TEXTURE_2D,0,Ue,pe,je,q)}i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE)}}else if(oe.length>0){if(ie&&se){const ne=De(oe[0]);t.texStorage2D(i.TEXTURE_2D,Le,Z,ne.width,ne.height)}for(let ne=0,we=oe.length;ne<we;ne++)Y=oe[ne],ie?Be&&t.texSubImage2D(i.TEXTURE_2D,ne,0,0,ae,b,Y):t.texImage2D(i.TEXTURE_2D,ne,Z,ae,b,Y);m.generateMipmaps=!1}else if(ie){if(se){const ne=De(q);t.texStorage2D(i.TEXTURE_2D,Le,Z,ne.width,ne.height)}Be&&t.texSubImage2D(i.TEXTURE_2D,0,0,0,ae,b,q)}else t.texImage2D(i.TEXTURE_2D,0,Z,ae,b,q);T(m)&&m.mipmapsAutoUpdate===!0&&B(te),ce.__version=re.version,m.onUpdate&&m.onUpdate(m)}w.__version=m.version}function xt(w,m,U){if(m.image.length!==6)return;const te=Je(w,m),K=m.source;t.bindTexture(i.TEXTURE_CUBE_MAP,w.__webglTexture,i.TEXTURE0+U);const re=n.get(K);if(K.version!==re.__version||te===!0){t.activeTexture(i.TEXTURE0+U);const ce=Ve.getPrimaries(Ve.workingColorSpace),X=m.colorSpace===""?null:Ve.getPrimaries(m.colorSpace),q=m.colorSpace===""||ce===X?i.NONE:i.BROWSER_DEFAULT_WEBGL;t.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,m.flipY),t.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,m.premultiplyAlpha),t.pixelStorei(i.UNPACK_ALIGNMENT,m.unpackAlignment),t.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,q);const ae=m.isCompressedTexture||m.image[0].isCompressedTexture,b=m.image[0]&&m.image[0].isDataTexture,Z=[];for(let pe=0;pe<6;pe++)!ae&&!b?Z[pe]=x(m.image[pe],!0,r.maxCubemapSize):Z[pe]=b?m.image[pe].image:m.image[pe],Z[pe]=Te(m,Z[pe]);const Y=Z[0],oe=s.convert(m.format,m.colorSpace),ie=s.convert(m.type);let se=S(m.internalFormat,oe,ie,m.normalized,m.colorSpace);const Be=m.isVideoTexture!==!0,Le=re.__version===void 0||te===!0,ne=K.dataReady;let we=v(m,Y);Xe(i.TEXTURE_CUBE_MAP,m);let Ue;if(m.isDepthTexture){if(se=g(m.format===1027,m.type),Le)if(Be)t.texStorage2D(i.TEXTURE_CUBE_MAP,1,se,Y.width,Y.height);else for(let pe=0;pe<6;pe++)t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+pe,0,se,Y.width,Y.height,0,oe,ie,null)}else if(ae){Be&&Le&&t.texStorage2D(i.TEXTURE_CUBE_MAP,we,se,Y.width,Y.height);for(let pe=0;pe<6;pe++){Ue=Z[pe].mipmaps;for(let je=0;je<Ue.length;je++){const mt=Ue[je];m.format!==1023?oe!==null?Be?ne&&t.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+pe,je,0,0,mt.width,mt.height,oe,mt.data):t.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+pe,je,se,mt.width,mt.height,0,mt.data):be("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Be?ne&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+pe,je,0,0,mt.width,mt.height,oe,ie,mt.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+pe,je,se,mt.width,mt.height,0,oe,ie,mt.data)}}}else{if(Ue=m.mipmaps,Be&&Le){Ue.length>0&&we++;const pe=De(Z[0]);t.texStorage2D(i.TEXTURE_CUBE_MAP,we,se,pe.width,pe.height)}for(let pe=0;pe<6;pe++)if(b){Be?ne&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+pe,0,0,0,Z[pe].width,Z[pe].height,oe,ie,Z[pe].data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+pe,0,se,Z[pe].width,Z[pe].height,0,oe,ie,Z[pe].data);for(let je=0;je<Ue.length;je++){const ln=Ue[je].image[pe].image;Be?ne&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+pe,je+1,0,0,ln.width,ln.height,oe,ie,ln.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+pe,je+1,se,ln.width,ln.height,0,oe,ie,ln.data)}}else{Be?ne&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+pe,0,0,0,oe,ie,Z[pe]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+pe,0,se,oe,ie,Z[pe]);for(let je=0;je<Ue.length;je++){const mt=Ue[je];Be?ne&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+pe,je+1,0,0,oe,ie,mt.image[pe]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+pe,je+1,se,oe,ie,mt.image[pe])}}}T(m)&&m.mipmapsAutoUpdate===!0&&B(i.TEXTURE_CUBE_MAP),re.__version=K.version,m.onUpdate&&m.onUpdate(m)}w.__version=m.version}function at(w,m,U,te,K,re){const ce=s.convert(U.format,U.colorSpace),X=s.convert(U.type),q=S(U.internalFormat,ce,X,U.normalized,U.colorSpace),ae=n.get(m),b=n.get(U);if(b.__renderTarget=m,!ae.__hasExternalTextures){const Z=Math.max(1,m.width>>re),Y=Math.max(1,m.height>>re);K===i.TEXTURE_3D||K===i.TEXTURE_2D_ARRAY?t.texImage3D(K,re,q,Z,Y,m.depth,0,ce,X,null):t.texImage2D(K,re,q,Z,Y,0,ce,X,null)}t.bindFramebuffer(i.FRAMEBUFFER,w),fe(m)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,te,K,b.__webglTexture,0,rt(m)):(K===i.TEXTURE_2D||K>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&K<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,te,K,b.__webglTexture,re),t.bindFramebuffer(i.FRAMEBUFFER,null)}function Wt(w,m,U){if(i.bindRenderbuffer(i.RENDERBUFFER,w),m.depthBuffer){const te=m.depthTexture,K=te&&te.isDepthTexture?te.type:null,re=g(m.stencilBuffer,K),ce=m.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;fe(m)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,rt(m),re,m.width,m.height):U?i.renderbufferStorageMultisample(i.RENDERBUFFER,rt(m),re,m.width,m.height):i.renderbufferStorage(i.RENDERBUFFER,re,m.width,m.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,ce,i.RENDERBUFFER,w)}else{const te=m.textures;for(let K=0;K<te.length;K++){const re=te[K],ce=s.convert(re.format,re.colorSpace),X=s.convert(re.type),q=S(re.internalFormat,ce,X,re.normalized,re.colorSpace);fe(m)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,rt(m),q,m.width,m.height):U?i.renderbufferStorageMultisample(i.RENDERBUFFER,rt(m),q,m.width,m.height):i.renderbufferStorage(i.RENDERBUFFER,q,m.width,m.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function gt(w,m,U){const te=m.isWebGLCubeRenderTarget===!0;if(t.bindFramebuffer(i.FRAMEBUFFER,w),!(m.depthTexture&&m.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");const K=n.get(m.depthTexture);K.__renderTarget=m;const re=te?m.depthTexture.image[0]:m.depthTexture.image;(!K.__webglTexture||re.width!==m.width||re.height!==m.height)&&(re.width=m.width,re.height=m.height,m.depthTexture.needsUpdate=!0),te?de(m.depthTexture,0):he(m.depthTexture,0);const ce=K.__webglTexture,X=rt(m),q=te?i.TEXTURE_CUBE_MAP_POSITIVE_X+U:i.TEXTURE_2D,ae=m.depthTexture.format===1027?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;if(m.depthTexture.format===1026)fe(m)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,ae,q,ce,0,X):i.framebufferTexture2D(i.FRAMEBUFFER,ae,q,ce,0);else if(m.depthTexture.format===1027)fe(m)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,ae,q,ce,0,X):i.framebufferTexture2D(i.FRAMEBUFFER,ae,q,ce,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function Ft(w){const m=n.get(w),U=w.isWebGLCubeRenderTarget===!0;if(m.__boundDepthTexture!==w.depthTexture){const te=w.depthTexture;if(m.__depthDisposeCallback&&m.__depthDisposeCallback(),te){const K=()=>{delete m.__boundDepthTexture,delete m.__depthDisposeCallback,te.removeEventListener("dispose",K)};te.addEventListener("dispose",K),m.__depthDisposeCallback=K}m.__boundDepthTexture=te}if(w.depthTexture&&!m.__autoAllocateDepthBuffer)if(U)for(let te=0;te<6;te++)gt(m.__webglFramebuffer[te],w,te);else w.texture.mipmaps.length>0?gt(m.__webglFramebuffer[0],w,0):gt(m.__webglFramebuffer,w,0);else if(U){m.__webglDepthbuffer=[];for(let te=0;te<6;te++)if(t.bindFramebuffer(i.FRAMEBUFFER,m.__webglFramebuffer[te]),m.__webglDepthbuffer[te]===void 0)m.__webglDepthbuffer[te]=i.createRenderbuffer(),Wt(m.__webglDepthbuffer[te],w,!1);else{const K=w.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,re=m.__webglDepthbuffer[te];i.bindRenderbuffer(i.RENDERBUFFER,re),i.framebufferRenderbuffer(i.FRAMEBUFFER,K,i.RENDERBUFFER,re)}}else if(w.texture.mipmaps.length>0?t.bindFramebuffer(i.FRAMEBUFFER,m.__webglFramebuffer[0]):t.bindFramebuffer(i.FRAMEBUFFER,m.__webglFramebuffer),m.__webglDepthbuffer===void 0)m.__webglDepthbuffer=i.createRenderbuffer(),Wt(m.__webglDepthbuffer,w,!1);else{const K=w.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,re=m.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,re),i.framebufferRenderbuffer(i.FRAMEBUFFER,K,i.RENDERBUFFER,re)}t.bindFramebuffer(i.FRAMEBUFFER,null)}function Pt(w,m,U){const te=n.get(w);m!==void 0&&at(te.__webglFramebuffer,w,w.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),U!==void 0&&Ft(w)}function Ut(w){const m=w.texture,U=n.get(w),te=n.get(m);w.addEventListener("dispose",G),L(w);const K=w.textures,re=w.isWebGLCubeRenderTarget===!0,ce=K.length>1;if(ce||(te.__webglTexture===void 0&&(te.__webglTexture=i.createTexture()),te.__version=m.version,a.memory.textures++),re){U.__webglFramebuffer=[];for(let X=0;X<6;X++)if(m.mipmaps.length>0){U.__webglFramebuffer[X]=[];for(let q=0;q<m.mipmaps.length;q++)U.__webglFramebuffer[X][q]=i.createFramebuffer()}else U.__webglFramebuffer[X]=i.createFramebuffer()}else{if(m.mipmaps.length>0){U.__webglFramebuffer=[];for(let X=0;X<m.mipmaps.length;X++)U.__webglFramebuffer[X]=i.createFramebuffer()}else U.__webglFramebuffer=i.createFramebuffer();if(ce)for(let X=0,q=K.length;X<q;X++){const ae=n.get(K[X]);ae.__webglTexture===void 0&&(ae.__webglTexture=i.createTexture(),a.memory.textures++)}if(w.samples>0&&fe(w)===!1){U.__webglMultisampledFramebuffer=i.createFramebuffer(),U.__webglColorRenderbuffer=[],t.bindFramebuffer(i.FRAMEBUFFER,U.__webglMultisampledFramebuffer);for(let X=0;X<K.length;X++){const q=K[X];U.__webglColorRenderbuffer[X]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,U.__webglColorRenderbuffer[X]);const ae=s.convert(q.format,q.colorSpace),b=s.convert(q.type),Z=S(q.internalFormat,ae,b,q.normalized,q.colorSpace,w.isXRRenderTarget===!0),Y=rt(w);i.renderbufferStorageMultisample(i.RENDERBUFFER,Y,Z,w.width,w.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+X,i.RENDERBUFFER,U.__webglColorRenderbuffer[X])}i.bindRenderbuffer(i.RENDERBUFFER,null),w.depthBuffer&&(U.__webglDepthRenderbuffer=i.createRenderbuffer(),Wt(U.__webglDepthRenderbuffer,w,!0)),t.bindFramebuffer(i.FRAMEBUFFER,null)}}if(re){t.bindTexture(i.TEXTURE_CUBE_MAP,te.__webglTexture),Xe(i.TEXTURE_CUBE_MAP,m);for(let X=0;X<6;X++)if(m.mipmaps.length>0)for(let q=0;q<m.mipmaps.length;q++)at(U.__webglFramebuffer[X][q],w,m,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+X,q);else at(U.__webglFramebuffer[X],w,m,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+X,0);T(m)?B(i.TEXTURE_CUBE_MAP):m.mipmaps.length>0&&i.texParameteri(i.TEXTURE_CUBE_MAP,i.TEXTURE_MAX_LEVEL,m.mipmaps.length-1),t.unbindTexture()}else if(ce){for(let X=0,q=K.length;X<q;X++){const ae=K[X],b=n.get(ae);let Z=i.TEXTURE_2D;(w.isWebGL3DRenderTarget||w.isWebGLArrayRenderTarget)&&(Z=w.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(Z,b.__webglTexture),Xe(Z,ae),at(U.__webglFramebuffer,w,ae,i.COLOR_ATTACHMENT0+X,Z,0),T(ae)&&B(Z)}t.unbindTexture()}else{let X=i.TEXTURE_2D;if((w.isWebGL3DRenderTarget||w.isWebGLArrayRenderTarget)&&(X=w.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(X,te.__webglTexture),Xe(X,m),m.mipmaps.length>0)for(let q=0;q<m.mipmaps.length;q++)at(U.__webglFramebuffer[q],w,m,i.COLOR_ATTACHMENT0,X,q);else at(U.__webglFramebuffer,w,m,i.COLOR_ATTACHMENT0,X,0);T(m)?B(X):m.mipmaps.length>0&&i.texParameteri(X,i.TEXTURE_MAX_LEVEL,m.mipmaps.length-1),t.unbindTexture()}w.depthBuffer&&Ft(w)}function D(w){const m=w.textures;for(let U=0,te=m.length;U<te;U++){const K=m[U];if(T(K)&&K.mipmapsAutoUpdate===!0){const re=C(w),ce=n.get(K).__webglTexture;t.bindTexture(re,ce),B(re),t.unbindTexture()}}}const Lt=[];function it(w){if(w.samples>0){if(fe(w)===!1){const m=w.textures,U=w.width,te=w.height;let K=i.COLOR_BUFFER_BIT;const re=w.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ce=n.get(w),X=m.length>1;if(X)for(let ae=0;ae<m.length;ae++)t.bindFramebuffer(i.FRAMEBUFFER,ce.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+ae,i.RENDERBUFFER,null),t.bindFramebuffer(i.FRAMEBUFFER,ce.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+ae,i.TEXTURE_2D,null,0);t.bindFramebuffer(i.READ_FRAMEBUFFER,ce.__webglMultisampledFramebuffer),w.texture.mipmaps.length>0?t.bindFramebuffer(i.DRAW_FRAMEBUFFER,ce.__webglFramebuffer[0]):t.bindFramebuffer(i.DRAW_FRAMEBUFFER,ce.__webglFramebuffer);for(let ae=0;ae<m.length;ae++){if(w.resolveDepthBuffer&&(w.depthBuffer&&(K|=i.DEPTH_BUFFER_BIT),w.stencilBuffer&&w.resolveStencilBuffer&&(K|=i.STENCIL_BUFFER_BIT)),X){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,ce.__webglColorRenderbuffer[ae]);const b=n.get(m[ae]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,b,0)}i.blitFramebuffer(0,0,U,te,0,0,U,te,K,i.NEAREST),l===!0&&(Lt.length=0,Lt.push(i.COLOR_ATTACHMENT0+ae),w.depthBuffer&&w.storeMultisampledDepthBuffer===!1&&Lt.push(re),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,Lt))}if(t.bindFramebuffer(i.READ_FRAMEBUFFER,null),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),X)for(let ae=0;ae<m.length;ae++){t.bindFramebuffer(i.FRAMEBUFFER,ce.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+ae,i.RENDERBUFFER,ce.__webglColorRenderbuffer[ae]);const b=n.get(m[ae]).__webglTexture;t.bindFramebuffer(i.FRAMEBUFFER,ce.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+ae,i.TEXTURE_2D,b,0)}t.bindFramebuffer(i.DRAW_FRAMEBUFFER,ce.__webglMultisampledFramebuffer)}else if(w.depthBuffer&&w.storeMultisampledDepthBuffer===!1&&l){const m=w.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[m])}}}function rt(w){return Math.min(r.maxSamples,w.samples)}function fe(w){const m=n.get(w);return w.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&m.__useRenderToTexture!==!1}function dt(w){const m=a.render.frame;u.get(w)!==m&&(u.set(w,m),w.update())}function Te(w,m){const U=w.colorSpace,te=w.format,K=w.type;return w.isCompressedTexture===!0||w.isVideoTexture===!0||U!==zi&&U!==""&&(Ve.getTransfer(U)===$e?(te!==1023||K!==1009)&&be("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):Ze("WebGLTextures: Unsupported texture color space:",U)),m}function De(w){return typeof HTMLImageElement<"u"&&w instanceof HTMLImageElement?(c.width=w.naturalWidth||w.width,c.height=w.naturalHeight||w.height):typeof VideoFrame<"u"&&w instanceof VideoFrame?(c.width=w.displayWidth,c.height=w.displayHeight):(c.width=w.width,c.height=w.height),c}this.allocateTextureUnit=ye,this.resetTextureUnits=j,this.getTextureUnits=ee,this.setTextureUnits=me,this.setTexture2D=he,this.setTexture2DArray=_e,this.setTexture3D=Se,this.setTextureCube=de,this.rebindTextures=Pt,this.setupRenderTarget=Ut,this.updateRenderTargetMipmap=D,this.updateMultisampleRenderTarget=it,this.setupDepthRenderbuffer=Ft,this.setupFrameBufferTexture=at,this.useMultisampledRTT=fe,this.dispose=H}function Ch(i,e){function t(n,r=""){let s;const a=Ve.getTransfer(r);if(n===1009)return i.UNSIGNED_BYTE;if(n===1017)return i.UNSIGNED_SHORT_4_4_4_4;if(n===1018)return i.UNSIGNED_SHORT_5_5_5_1;if(n===35902)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===35899)return i.UNSIGNED_INT_10F_11F_11F_REV;if(n===1010)return i.BYTE;if(n===1011)return i.SHORT;if(n===1012)return i.UNSIGNED_SHORT;if(n===1013)return i.INT;if(n===1014)return i.UNSIGNED_INT;if(n===1015)return i.FLOAT;if(n===1016)return i.HALF_FLOAT;if(n===1021)return i.ALPHA;if(n===1022)return i.RGB;if(n===1023)return i.RGBA;if(n===1026)return i.DEPTH_COMPONENT;if(n===1027)return i.DEPTH_STENCIL;if(n===1028)return i.RED;if(n===1029)return i.RED_INTEGER;if(n===1030)return i.RG;if(n===1031)return i.RG_INTEGER;if(n===1033)return i.RGBA_INTEGER;if(n===33776||n===33777||n===33778||n===33779)if(a===$e)if(s=e.get("WEBGL_compressed_texture_s3tc_srgb"),s!==null){if(n===33776)return s.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===33777)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===33778)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===33779)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(s=e.get("WEBGL_compressed_texture_s3tc"),s!==null){if(n===33776)return s.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===33777)return s.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===33778)return s.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===33779)return s.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===35840||n===35841||n===35842||n===35843)if(s=e.get("WEBGL_compressed_texture_pvrtc"),s!==null){if(n===35840)return s.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===35841)return s.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===35842)return s.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===35843)return s.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===36196||n===37492||n===37496||n===37488||n===37489||n===37490||n===37491)if(s=e.get("WEBGL_compressed_texture_etc"),s!==null){if(n===36196||n===37492)return a===$e?s.COMPRESSED_SRGB8_ETC2:s.COMPRESSED_RGB8_ETC2;if(n===37496)return a===$e?s.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:s.COMPRESSED_RGBA8_ETC2_EAC;if(n===37488)return s.COMPRESSED_R11_EAC;if(n===37489)return s.COMPRESSED_SIGNED_R11_EAC;if(n===37490)return s.COMPRESSED_RG11_EAC;if(n===37491)return s.COMPRESSED_SIGNED_RG11_EAC}else return null;if(n===37808||n===37809||n===37810||n===37811||n===37812||n===37813||n===37814||n===37815||n===37816||n===37817||n===37818||n===37819||n===37820||n===37821)if(s=e.get("WEBGL_compressed_texture_astc"),s!==null){if(n===37808)return a===$e?s.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:s.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===37809)return a===$e?s.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:s.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===37810)return a===$e?s.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:s.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===37811)return a===$e?s.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:s.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===37812)return a===$e?s.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:s.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===37813)return a===$e?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:s.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===37814)return a===$e?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:s.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===37815)return a===$e?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:s.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===37816)return a===$e?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:s.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===37817)return a===$e?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:s.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===37818)return a===$e?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:s.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===37819)return a===$e?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:s.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===37820)return a===$e?s.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:s.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===37821)return a===$e?s.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:s.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===36492||n===36494||n===36495)if(s=e.get("EXT_texture_compression_bptc"),s!==null){if(n===36492)return a===$e?s.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:s.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===36494)return s.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===36495)return s.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===36283||n===36284||n===36285||n===36286)if(s=e.get("EXT_texture_compression_rgtc"),s!==null){if(n===36283)return s.COMPRESSED_RED_RGTC1_EXT;if(n===36284)return s.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===36285)return s.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===36286)return s.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===1020?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:t}}const Th=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,bh=`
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

}`;class yh{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){const n=new pa(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){const t=e.cameras[0].viewport,n=new mn({vertexShader:Th,fragmentShader:bh,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new Gt(new fi(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class Ih extends Tn{constructor(e,t){super();const n=this;let r=null,s=1,a=null,o="local-floor",l=1,c=null,u=null,A=null,h=null,p=null,_=null;const E=typeof XRWebGLBinding<"u",d=new yh,f={},x=t.getContextAttributes();let T=null,B=null;const C=[],S=[],g=new We;let v=null,L=null;const R=new Jt;R.viewport=new et;const F=new Jt;F.viewport=new et;const G=[R,F],Q=new Ho;let y=null,H=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(W){let he=C[W];return he===void 0&&(he=new or,C[W]=he),he.getTargetRaySpace()},this.getControllerGrip=function(W){let he=C[W];return he===void 0&&(he=new or,C[W]=he),he.getGripSpace()},this.getHand=function(W){let he=C[W];return he===void 0&&(he=new or,C[W]=he),he.getHandSpace()};function J(W){const he=S.indexOf(W.inputSource);if(he===-1)return;const _e=C[he];_e!==void 0&&(_e.update(W.inputSource,W.frame,c||a),_e.dispatchEvent({type:W.type,data:W.inputSource}))}function O(){r.removeEventListener("select",J),r.removeEventListener("selectstart",J),r.removeEventListener("selectend",J),r.removeEventListener("squeeze",J),r.removeEventListener("squeezestart",J),r.removeEventListener("squeezeend",J),r.removeEventListener("end",O),r.removeEventListener("inputsourceschange",$);for(let W=0;W<C.length;W++){const he=S[W];he!==null&&(S[W]=null,C[W].disconnect(he))}y=null,H=null,d.reset();for(const W in f)delete f[W];if(e.setRenderTarget(T),p=null,h=null,A=null,r=null,B=null,ye.stop(),n.isPresenting=!1,e.setPixelRatio(v),e.setSize(g.width,g.height,!1),L!==null){const W=L.camera;W.fov=L.fov,W.zoom=L.zoom,W.updateProjectionMatrix(),L=null}n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(W){s=W,n.isPresenting===!0&&be("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(W){o=W,n.isPresenting===!0&&be("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(W){c=W},this.getBaseLayer=function(){return h!==null?h:p},this.getBinding=function(){return A===null&&E&&(A=new XRWebGLBinding(r,t)),A},this.getFrame=function(){return _},this.getSession=function(){return r},this.setSession=async function(W){if(r=W,r!==null){if(T=e.getRenderTarget(),r.addEventListener("select",J),r.addEventListener("selectstart",J),r.addEventListener("selectend",J),r.addEventListener("squeeze",J),r.addEventListener("squeezestart",J),r.addEventListener("squeezeend",J),r.addEventListener("end",O),r.addEventListener("inputsourceschange",$),x.xrCompatible!==!0&&await t.makeXRCompatible(),v=e.getPixelRatio(),e.getSize(g),E&&"createProjectionLayer"in XRWebGLBinding.prototype){let _e=null,Se=null,de=null;x.depth&&(de=x.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,_e=x.stencil?1027:1026,Se=x.stencil?1020:1014);const Re={colorFormat:t.RGBA8,depthFormat:de,scaleFactor:s};A=this.getBinding(),h=A.createProjectionLayer(Re),r.updateRenderState({layers:[h]}),e.setPixelRatio(1),e.setSize(h.textureWidth,h.textureHeight,!1),B=new Kt(h.textureWidth,h.textureHeight,{format:1023,type:1009,depthTexture:new Wn(h.textureWidth,h.textureHeight,Se,void 0,void 0,void 0,void 0,void 0,void 0,_e),stencilBuffer:x.stencil,colorSpace:e.outputColorSpace,samples:x.antialias?4:0,resolveDepthBuffer:h.ignoreDepthValues===!1,resolveStencilBuffer:h.ignoreDepthValues===!1,storeMultisampledDepthBuffer:h.ignoreDepthValues===!1,storeMultisampledStencilBuffer:h.ignoreDepthValues===!1})}else{const _e={antialias:x.antialias,alpha:!0,depth:x.depth,stencil:x.stencil,framebufferScaleFactor:s};p=new XRWebGLLayer(r,t,_e),r.updateRenderState({baseLayer:p}),e.setPixelRatio(1),e.setSize(p.framebufferWidth,p.framebufferHeight,!1),B=new Kt(p.framebufferWidth,p.framebufferHeight,{format:1023,type:1009,colorSpace:e.outputColorSpace,stencilBuffer:x.stencil,resolveDepthBuffer:p.ignoreDepthValues===!1,resolveStencilBuffer:p.ignoreDepthValues===!1,storeMultisampledDepthBuffer:p.ignoreDepthValues===!1,storeMultisampledStencilBuffer:p.ignoreDepthValues===!1})}B.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await r.requestReferenceSpace(o),ye.setContext(r),ye.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode},this.getDepthTexture=function(){return d.getDepthTexture()};function $(W){for(let he=0;he<W.removed.length;he++){const _e=W.removed[he],Se=S.indexOf(_e);Se>=0&&(S[Se]=null,C[Se].disconnect(_e))}for(let he=0;he<W.added.length;he++){const _e=W.added[he];let Se=S.indexOf(_e);if(Se===-1){for(let Re=0;Re<C.length;Re++)if(Re>=S.length){S.push(_e),Se=Re;break}else if(S[Re]===null){S[Re]=_e,Se=Re;break}if(Se===-1)break}const de=C[Se];de&&de.connect(_e)}}function z(W,he){he===null?W.matrixWorld.copy(W.matrix):W.matrixWorld.multiplyMatrices(he.matrixWorld,W.matrix),W.matrixWorldInverse.copy(W.matrixWorld).invert()}this.updateCamera=function(W){if(r===null)return;let he=W.near,_e=W.far;d.texture!==null&&(d.depthNear>0&&(he=d.depthNear),d.depthFar>0&&(_e=d.depthFar)),Q.near=F.near=R.near=he,Q.far=F.far=R.far=_e,(y!==Q.near||H!==Q.far)&&(r.updateRenderState({depthNear:Q.near,depthFar:Q.far}),y=Q.near,H=Q.far),Q.layers.mask=W.layers.mask|6,R.layers.mask=Q.layers.mask&-5,F.layers.mask=Q.layers.mask&-3;const Se=W.parent,de=Q.cameras;z(Q,Se);for(let Re=0;Re<de.length;Re++)z(de[Re],Se);Q.projectionMatrix.copy(R.projectionMatrix),Q.projectionMatrixInverse.copy(R.projectionMatrixInverse),L===null&&W.isPerspectiveCamera&&(L={camera:W,fov:W.fov,zoom:W.zoom}),j(W,Q,Se)};function j(W,he,_e){_e===null?W.matrix.copy(he.matrixWorld):(W.matrix.copy(_e.matrixWorld),W.matrix.invert(),W.matrix.multiply(he.matrixWorld)),W.matrix.decompose(W.position,W.quaternion,W.scale),W.updateMatrixWorld(!0),W.projectionMatrix.copy(he.projectionMatrix),W.projectionMatrixInverse.copy(he.projectionMatrixInverse),W.isPerspectiveCamera&&(W.fov=oi*2*Math.atan(1/W.projectionMatrix.elements[5]),W.zoom=1)}this.getCamera=function(){return Q},this.getFoveation=function(){if(!(h===null&&p===null))return l},this.setFoveation=function(W){l=W,h!==null&&(h.fixedFoveation=W),p!==null&&p.fixedFoveation!==void 0&&(p.fixedFoveation=W)},this.hasDepthSensing=function(){return d.texture!==null},this.getDepthSensingMesh=function(){return d.getMesh(Q)},this.getCameraTexture=function(W){return f[W]};let ee=null;function me(W,he){if(u=he.getViewerPose(c||a),_=he,u!==null){const _e=u.views;p!==null&&(e.setRenderTargetFramebuffer(B,p.framebuffer),e.setRenderTarget(B));let Se=!1;_e.length!==Q.cameras.length&&(Q.cameras.length=0,Se=!0);for(let Ce=0;Ce<_e.length;Ce++){const Xe=_e[Ce];let Je=null;if(p!==null)Je=p.getViewport(Xe);else{const ht=A.getViewSubImage(h,Xe);Je=ht.viewport,Ce===0&&(e.setRenderTargetTextures(B,ht.colorTexture,ht.depthStencilTexture),e.setRenderTarget(B))}let Qe=G[Ce];Qe===void 0&&(Qe=new Jt,Qe.layers.enable(Ce),Qe.viewport=new et,G[Ce]=Qe),Qe.matrix.fromArray(Xe.transform.matrix),Qe.matrix.decompose(Qe.position,Qe.quaternion,Qe.scale),Qe.projectionMatrix.fromArray(Xe.projectionMatrix),Qe.projectionMatrixInverse.copy(Qe.projectionMatrix).invert(),Qe.viewport.set(Je.x,Je.y,Je.width,Je.height),Ce===0&&(Q.matrix.copy(Qe.matrix),Q.matrix.decompose(Q.position,Q.quaternion,Q.scale)),Se===!0&&Q.cameras.push(Qe)}const de=r.enabledFeatures;if(de&&de.includes("depth-sensing")&&r.depthUsage=="gpu-optimized"&&E){A=n.getBinding();const Ce=A.getDepthInformation(_e[0]);Ce&&Ce.isValid&&Ce.texture&&d.init(Ce,r.renderState)}if(de&&de.includes("camera-access")&&E){e.state.unbindTexture(),A=n.getBinding();for(let Ce=0;Ce<_e.length;Ce++){const Xe=_e[Ce].camera;if(Xe){let Je=f[Xe];Je||(Je=new pa,f[Xe]=Je);const Qe=A.getCameraImage(Xe);Je.sourceTexture=Qe}}}}for(let _e=0;_e<C.length;_e++){const Se=S[_e],de=C[_e];Se!==null&&de!==void 0&&de.update(Se,he,c||a)}ee&&ee(W,he),he.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:he}),_=null}const ye=new Ma;ye.setAnimationLoop(me),this.setAnimationLoop=function(W){ee=W},this.dispose=function(){}}}const Rh=new ze,ya=new Fe;ya.set(-1,0,0,0,1,0,0,0,1);function Dh(i,e){function t(d,f){d.matrixAutoUpdate===!0&&d.updateMatrix(),f.value.copy(d.matrix)}function n(d,f){f.color.getRGB(d.fogColor.value,Aa(i)),f.isFog?(d.fogNear.value=f.near,d.fogFar.value=f.far):f.isFogExp2&&(d.fogDensity.value=f.density)}function r(d,f,x,T,B){f.isNodeMaterial?f.uniformsNeedUpdate=!1:f.isMeshBasicMaterial?s(d,f):f.isMeshLambertMaterial?(s(d,f),f.envMap&&(d.envMapIntensity.value=f.envMapIntensity)):f.isMeshToonMaterial?(s(d,f),A(d,f)):f.isMeshPhongMaterial?(s(d,f),u(d,f),f.envMap&&(d.envMapIntensity.value=f.envMapIntensity)):f.isMeshStandardMaterial?(s(d,f),h(d,f),f.isMeshPhysicalMaterial&&p(d,f,B)):f.isMeshMatcapMaterial?(s(d,f),_(d,f)):f.isMeshDepthMaterial?s(d,f):f.isMeshDistanceMaterial?(s(d,f),E(d,f)):f.isMeshNormalMaterial?s(d,f):f.isLineBasicMaterial?(a(d,f),f.isLineDashedMaterial&&o(d,f)):f.isPointsMaterial?l(d,f,x,T):f.isSpriteMaterial?c(d,f):f.isShadowMaterial?(d.color.value.copy(f.color),d.opacity.value=f.opacity):f.isShaderMaterial&&(f.uniformsNeedUpdate=!1)}function s(d,f){d.opacity.value=f.opacity,f.color&&d.diffuse.value.copy(f.color),f.emissive&&d.emissive.value.copy(f.emissive).multiplyScalar(f.emissiveIntensity),f.map&&(d.map.value=f.map,t(f.map,d.mapTransform)),f.alphaMap&&(d.alphaMap.value=f.alphaMap,t(f.alphaMap,d.alphaMapTransform)),f.bumpMap&&(d.bumpMap.value=f.bumpMap,t(f.bumpMap,d.bumpMapTransform),d.bumpScale.value=f.bumpScale,f.side===1&&(d.bumpScale.value*=-1)),f.normalMap&&(d.normalMap.value=f.normalMap,t(f.normalMap,d.normalMapTransform),d.normalScale.value.copy(f.normalScale),f.side===1&&d.normalScale.value.negate()),f.displacementMap&&(d.displacementMap.value=f.displacementMap,t(f.displacementMap,d.displacementMapTransform),d.displacementScale.value=f.displacementScale,d.displacementBias.value=f.displacementBias),f.emissiveMap&&(d.emissiveMap.value=f.emissiveMap,t(f.emissiveMap,d.emissiveMapTransform)),f.specularMap&&(d.specularMap.value=f.specularMap,t(f.specularMap,d.specularMapTransform)),f.alphaTest>0&&(d.alphaTest.value=f.alphaTest);const x=e.get(f),T=x.envMap,B=x.envMapRotation;T&&(d.envMap.value=T,d.envMapRotation.value.setFromMatrix4(Rh.makeRotationFromEuler(B)).transpose(),T.isCubeTexture&&T.isRenderTargetTexture===!1&&d.envMapRotation.value.premultiply(ya),d.reflectivity.value=f.reflectivity,d.ior.value=f.ior,d.refractionRatio.value=f.refractionRatio),f.lightMap&&(d.lightMap.value=f.lightMap,d.lightMapIntensity.value=f.lightMapIntensity,t(f.lightMap,d.lightMapTransform)),f.aoMap&&(d.aoMap.value=f.aoMap,d.aoMapIntensity.value=f.aoMapIntensity,t(f.aoMap,d.aoMapTransform))}function a(d,f){d.diffuse.value.copy(f.color),d.opacity.value=f.opacity,f.map&&(d.map.value=f.map,t(f.map,d.mapTransform))}function o(d,f){d.dashSize.value=f.dashSize,d.totalSize.value=f.dashSize+f.gapSize,d.scale.value=f.scale}function l(d,f,x,T){d.diffuse.value.copy(f.color),d.opacity.value=f.opacity,d.size.value=f.size*x,d.scale.value=T*.5,f.map&&(d.map.value=f.map,t(f.map,d.uvTransform)),f.alphaMap&&(d.alphaMap.value=f.alphaMap,t(f.alphaMap,d.alphaMapTransform)),f.alphaTest>0&&(d.alphaTest.value=f.alphaTest)}function c(d,f){d.diffuse.value.copy(f.color),d.opacity.value=f.opacity,d.rotation.value=f.rotation,f.map&&(d.map.value=f.map,t(f.map,d.mapTransform)),f.alphaMap&&(d.alphaMap.value=f.alphaMap,t(f.alphaMap,d.alphaMapTransform)),f.alphaTest>0&&(d.alphaTest.value=f.alphaTest)}function u(d,f){d.specular.value.copy(f.specular),d.shininess.value=Math.max(f.shininess,1e-4)}function A(d,f){f.gradientMap&&(d.gradientMap.value=f.gradientMap)}function h(d,f){d.metalness.value=f.metalness,f.metalnessMap&&(d.metalnessMap.value=f.metalnessMap,t(f.metalnessMap,d.metalnessMapTransform)),d.roughness.value=f.roughness,f.roughnessMap&&(d.roughnessMap.value=f.roughnessMap,t(f.roughnessMap,d.roughnessMapTransform)),f.envMap&&(d.envMapIntensity.value=f.envMapIntensity)}function p(d,f,x){d.ior.value=f.ior,f.diffuseRoughness>0&&(d.diffuseRoughness.value=f.diffuseRoughness,f.diffuseRoughnessMap&&(d.diffuseRoughnessMap.value=f.diffuseRoughnessMap,t(f.diffuseRoughnessMap,d.diffuseRoughnessMapTransform))),f.sheen>0&&(d.sheenColor.value.copy(f.sheenColor).multiplyScalar(f.sheen),d.sheenRoughness.value=f.sheenRoughness,f.sheenColorMap&&(d.sheenColorMap.value=f.sheenColorMap,t(f.sheenColorMap,d.sheenColorMapTransform)),f.sheenRoughnessMap&&(d.sheenRoughnessMap.value=f.sheenRoughnessMap,t(f.sheenRoughnessMap,d.sheenRoughnessMapTransform))),f.clearcoat>0&&(d.clearcoat.value=f.clearcoat,d.clearcoatRoughness.value=f.clearcoatRoughness,f.clearcoatMap&&(d.clearcoatMap.value=f.clearcoatMap,t(f.clearcoatMap,d.clearcoatMapTransform)),f.clearcoatRoughnessMap&&(d.clearcoatRoughnessMap.value=f.clearcoatRoughnessMap,t(f.clearcoatRoughnessMap,d.clearcoatRoughnessMapTransform)),f.clearcoatNormalMap&&(d.clearcoatNormalMap.value=f.clearcoatNormalMap,t(f.clearcoatNormalMap,d.clearcoatNormalMapTransform),d.clearcoatNormalScale.value.copy(f.clearcoatNormalScale),f.side===1&&d.clearcoatNormalScale.value.negate())),f.dispersion>0&&(d.dispersion.value=f.dispersion),f.retroreflectivity>0&&(d.retroreflectivity.value=f.retroreflectivity),f.iridescence>0&&(d.iridescence.value=f.iridescence,d.iridescenceIOR.value=f.iridescenceIOR,d.iridescenceThicknessMinimum.value=f.iridescenceThicknessMinimum,d.iridescenceThicknessMaximum.value=f.iridescenceThicknessMaximum,f.iridescenceMap&&(d.iridescenceMap.value=f.iridescenceMap,t(f.iridescenceMap,d.iridescenceMapTransform)),f.iridescenceThicknessMap&&(d.iridescenceThicknessMap.value=f.iridescenceThicknessMap,t(f.iridescenceThicknessMap,d.iridescenceThicknessMapTransform))),f.transmission>0&&(d.transmission.value=f.transmission,d.transmissionSamplerMap.value=x.texture,d.transmissionSamplerSize.value.set(x.width,x.height),f.transmissionMap&&(d.transmissionMap.value=f.transmissionMap,t(f.transmissionMap,d.transmissionMapTransform)),d.thickness.value=f.thickness,f.thicknessMap&&(d.thicknessMap.value=f.thicknessMap,t(f.thicknessMap,d.thicknessMapTransform)),d.attenuationDistance.value=f.attenuationDistance,d.attenuationColor.value.copy(f.attenuationColor)),f.anisotropy>0&&(d.anisotropyVector.value.set(f.anisotropy*Math.cos(f.anisotropyRotation),f.anisotropy*Math.sin(f.anisotropyRotation)),f.anisotropyMap&&(d.anisotropyMap.value=f.anisotropyMap,t(f.anisotropyMap,d.anisotropyMapTransform))),d.specularIntensity.value=f.specularIntensity,d.specularColor.value.copy(f.specularColor),f.specularColorMap&&(d.specularColorMap.value=f.specularColorMap,t(f.specularColorMap,d.specularColorMapTransform)),f.specularIntensityMap&&(d.specularIntensityMap.value=f.specularIntensityMap,t(f.specularIntensityMap,d.specularIntensityMapTransform))}function _(d,f){f.matcap&&(d.matcap.value=f.matcap)}function E(d,f){const x=e.get(f).light;d.referencePosition.value.setFromMatrixPosition(x.matrixWorld),d.nearDistance.value=x.shadow.camera.near,d.farDistance.value=x.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:r}}function Fh(i,e,t,n){let r={},s={};function a(x,T){const B=T.program;n.uniformBlockBinding(x,B,r[x.id])}function o(x,T){let B=r[x.id];B===void 0&&(_(x),B=l(x),r[x.id]=B,x.addEventListener("dispose",d));const C=T.program;n.updateUBOMapping(x,C);const S=e.render.frame;s[x.id]!==S&&(c(x),s[x.id]=S)}function l(x){const T=i.createBuffer(),B=x.__size,C=x.usage;return i.bindBuffer(i.UNIFORM_BUFFER,T),i.bufferData(i.UNIFORM_BUFFER,B,C),i.bindBuffer(i.UNIFORM_BUFFER,null),T}function c(x){const T=r[x.id],B=x.uniforms,C=x.__cache;i.bindBuffer(i.UNIFORM_BUFFER,T);for(let S=0,g=B.length;S<g;S++){const v=B[S];if(Array.isArray(v))for(let L=0,R=v.length;L<R;L++)u(v[L],S,L,C);else u(v,S,0,C)}i.bindBuffer(i.UNIFORM_BUFFER,null)}function u(x,T,B,C){if(h(x,T,B,C)===!0){const S=x.__offset,g=x.value;if(Array.isArray(g)){let v=0;for(let L=0;L<g.length;L++){const R=g[L],F=E(R,!0);A(R,x.__data,v),v+=F.storage/Float32Array.BYTES_PER_ELEMENT}}else A(g,x.__data,0);i.bufferSubData(i.UNIFORM_BUFFER,S,x.__data)}}function A(x,T,B){typeof x=="number"||typeof x=="boolean"?T[B]=x:x.isMatrix3?(T[B]=x.elements[0],T[B+1]=x.elements[1],T[B+2]=x.elements[2],T[B+3]=0,T[B+4]=x.elements[3],T[B+5]=x.elements[4],T[B+6]=x.elements[5],T[B+7]=0,T[B+8]=x.elements[6],T[B+9]=x.elements[7],T[B+10]=x.elements[8],T[B+11]=0):ArrayBuffer.isView(x)?T.set(x.subarray(0,T.length-B),B):x.toArray(T,B)}function h(x,T,B,C){const S=x.value,g=T+"_"+B;if(Array.isArray(S)){C[g]===void 0&&(C[g]=[]);const v=C[g];let L=!1;for(let R=0;R<S.length;R++)p(S[R],v,R)===!0&&(L=!0);return L}return p(S,C,g)}function p(x,T,B){if(T[B]===void 0)return typeof x=="number"||typeof x=="boolean"?T[B]=x:ArrayBuffer.isView(x)?T[B]=x.slice():T[B]=x.clone(),!0;{const C=T[B];if(typeof x=="number"||typeof x=="boolean"){if(C!==x)return T[B]=x,!0}else{if(ArrayBuffer.isView(x))return!0;if(C.equals(x)===!1)return C.copy(x),!0}}return!1}function _(x){const T=x.uniforms;let B=0;const C=16;for(let g=0,v=T.length;g<v;g++){const L=Array.isArray(T[g])?T[g]:[T[g]];for(let R=0,F=L.length;R<F;R++){const G=L[R],Q=Array.isArray(G.value)?G.value:[G.value],y=Array.isArray(T[g])||Array.isArray(G.value);let H=B;for(let O=0,$=Q.length;O<$;O++){const z=Q[O],j=E(z,y),ee=B%C,me=ee%j.boundary,ye=ee+me;B+=me,ye!==0&&C-ye<j.storage&&(B+=C-ye),O===0&&(H=B),B+=j.storage}const J=G.type==="int"?Int32Array:G.type==="uint"?Uint32Array:Float32Array;G.__data=new J((B-H)/Float32Array.BYTES_PER_ELEMENT),G.__offset=H}}const S=B%C;return S>0&&(B+=C-S),x.__size=B,x.__cache={},this}function E(x,T){const B={boundary:0,storage:0};return typeof x=="number"||typeof x=="boolean"?(B.boundary=4,B.storage=4):x.isVector2?(B.boundary=8,B.storage=8):x.isVector3||x.isColor?(B.boundary=16,B.storage=12):x.isVector4?(B.boundary=16,B.storage=16):x.isMatrix3?(B.boundary=16,B.storage=48):x.isMatrix4?(B.boundary=16,B.storage=64):x.isTexture?be("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(x)?(B.boundary=16,B.storage=x.byteLength):be("WebGLRenderer: Unsupported uniform value type.",x),T===!0&&(B.boundary=16,B.storage=Math.ceil(B.storage/16)*16),B}function d(x){const T=x.target;T.removeEventListener("dispose",d),i.deleteBuffer(r[T.id]),delete r[T.id],delete s[T.id]}function f(){for(const x in r)i.deleteBuffer(r[x]);r={},s={}}return{bind:a,update:o,dispose:f}}const Ph=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]);let Xt=null;function Uh(){return Xt===null&&(Xt=new Pr(Ph,16,16,1030,1016),Xt.name="DFG_LUT",Xt.minFilter=1006,Xt.magFilter=1006,Xt.wrapS=1001,Xt.wrapT=1001,Xt.generateMipmaps=!1,Xt.needsUpdate=!0),Xt}class Zh{constructor(e={}){const{canvas:t=Oa(),context:n=null,depth:r=!0,stencil:s=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:u="default",failIfMajorPerformanceCaveat:A=!1,reversedDepthBuffer:h=!1,outputBufferType:p=1009}=e;this.isWebGLRenderer=!0;let _;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");_=n.getContextAttributes().alpha}else _=a;const E=p,d=new Set([1033,1031,1029]),f=new Set([1009,1014,1012,1020,1017,1018]),x=new Uint32Array(4),T=new Int32Array(4),B={textures:[],min:[],max:[],resolution:[]};let C=null,S=null;const g=[],v=[];let L=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=0,this.toneMappingExposure=1,this.transmissionResolutionScale=1;const R=this;let F=!1,G=null,Q=null,y=null,H=null;this._outputColorSpace=Qt;let J=0,O=0,$=null,z=-1,j=null;const ee=new et,me=new et;let ye=null;const W=new Ge(0);let he=0,_e=t.width,Se=t.height,de=1,Re=null,st=null;const Ce=new et(0,0,_e,Se),Xe=new et(0,0,_e,Se);let Je=!1;const Qe=new li,ht=new Ur;let lt=!1,xt=!1;const at=new ze,Wt=new k,gt=new et,Ft={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let Pt=!1;function Ut(){return $===null?de:1}let D=n;function Lt(M,I){return t.getContext(M,I)}let it,rt,fe,dt,Te,De,w,m,U,te,K,re,ce,X,q,ae,b,Z,Y,oe,ie,se,Be;try{const M={alpha:!0,depth:r,stencil:s,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:u,failIfMajorPerformanceCaveat:A};if("setAttribute"in t&&t.setAttribute("data-engine","three.js r187"),t.addEventListener("webglcontextlost",we,!1),t.addEventListener("webglcontextrestored",Ue,!1),t.addEventListener("webglcontextcreationerror",pe,!1),D===null){const I="webgl2";if(D=Lt(I,M),D===null)throw Lt(I)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}Le()}catch(M){throw t.removeEventListener("webglcontextlost",we,!1),t.removeEventListener("webglcontextrestored",Ue,!1),t.removeEventListener("webglcontextcreationerror",pe,!1),Ze("WebGLRenderer: "+M.message),M}function Le(){it=new Qu(D),it.init(),ie=new Ch(D,it),rt=new Tu(D,it,e,ie),fe=new wh(D,it),rt.reversedDepthBuffer&&h&&fe.buffers.depth.setReversed(!0),Q=D.createFramebuffer(),y=D.createFramebuffer(),H=D.createFramebuffer(),dt=new Hu(D),Te=new uh,De=new Sh(D,it,fe,Te,rt,ie,dt),w=new Nu(R),m=new Vo(D),se=new Su(D,m),U=new Gu(D,m,dt,se),te=new Vu(D,U,m,se,dt),Z=new ku(D,rt,De),q=new bu(Te),K=new ch(R,w,it,rt,se,q),re=new Dh(R,Te),ce=new hh,X=new _h(it),b=new wu(R,w,fe,te,_,l),ae=new Bh(R,te,rt),Be=new Fh(D,dt,rt,fe),Y=new Cu(D,it,dt),oe=new Ou(D,it,dt),dt.programs=K.programs,R.capabilities=rt,R.extensions=it,R.properties=Te,R.renderLists=ce,R.shadowMap=ae,R.state=fe,R.info=dt}E!==1009&&(L=new Wu(E,t.width,t.height,o,r,s));const ne=new Ih(R,D);this.xr=ne,this.getContext=function(){return D},this.getContextAttributes=function(){return D.getContextAttributes()},this.forceContextLoss=function(){const M=it.get("WEBGL_lose_context");M&&M.loseContext()},this.forceContextRestore=function(){const M=it.get("WEBGL_lose_context");M&&M.restoreContext()},this.getPixelRatio=function(){return de},this.setPixelRatio=function(M){M!==void 0&&(de=M,this.setSize(_e,Se,!1))},this.getSize=function(M){return M.set(_e,Se)},this.setSize=function(M,I,V=!0){if(ne.isPresenting){be("WebGLRenderer: Can't change size while VR device is presenting.");return}_e=M,Se=I,t.width=Math.floor(M*de),t.height=Math.floor(I*de),V===!0&&(t.style.width=M+"px",t.style.height=I+"px"),L!==null&&L.setSize(t.width,t.height),this.setViewport(0,0,M,I)},this.getDrawingBufferSize=function(M){return M.set(_e*de,Se*de).floor()},this.setDrawingBufferSize=function(M,I,V){_e=M,Se=I,de=V,t.width=Math.floor(M*V),t.height=Math.floor(I*V),this.setViewport(0,0,M,I)},this.setEffects=function(M){if(E===1009){Ze("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(M){for(let I=0;I<M.length;I++)if(M[I].isOutputPass===!0){be("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}L.setEffects(M||[])},this.getCurrentViewport=function(M){return M.copy(ee)},this.getViewport=function(M){return M.copy(Ce)},this.setViewport=function(M,I,V,P){M.isVector4?Ce.set(M.x,M.y,M.z,M.w):Ce.set(M,I,V,P),fe.viewport(ee.copy(Ce).multiplyScalar(Ut()).round())},this.getScissor=function(M){return M.copy(Xe)},this.setScissor=function(M,I,V,P){M.isVector4?Xe.set(M.x,M.y,M.z,M.w):Xe.set(M,I,V,P),fe.scissor(me.copy(Xe).multiplyScalar(Ut()).round())},this.getScissorTest=function(){return Je},this.setScissorTest=function(M){fe.setScissorTest(Je=M)},this.setOpaqueSort=function(M){Re=M},this.setTransparentSort=function(M){st=M},this.getClearColor=function(M){return M.copy(b.getClearColor())},this.setClearColor=function(){b.setClearColor(...arguments)},this.getClearAlpha=function(){return b.getClearAlpha()},this.setClearAlpha=function(){b.setClearAlpha(...arguments)},this.clear=function(M=!0,I=!0,V=!0){let P=0;if(M){let N=!1;if($!==null){const ue=$.texture.format;N=d.has(ue)}if(N){const ue=$.texture.type,Me=f.has(ue),le=b.getClearColor(),ge=b.getClearAlpha(),xe=le.r,Pe=le.g,Oe=le.b;Me?(x[0]=xe,x[1]=Pe,x[2]=Oe,x[3]=ge,D.clearBufferuiv(D.COLOR,0,x)):(T[0]=xe,T[1]=Pe,T[2]=Oe,T[3]=ge,D.clearBufferiv(D.COLOR,0,T))}else P|=D.COLOR_BUFFER_BIT}I&&(P|=D.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),V&&(P|=D.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),P!==0&&D.clear(P)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(M){M.setRenderer(this),G=M},this.dispose=function(){t.removeEventListener("webglcontextlost",we,!1),t.removeEventListener("webglcontextrestored",Ue,!1),t.removeEventListener("webglcontextcreationerror",pe,!1),b.dispose(),ce.dispose(),X.dispose(),De.dispose(),Te.dispose(),w.dispose(),te.dispose(),U.dispose(),se.dispose(),Be.dispose(),K.dispose(),ne.dispose(),ne.removeEventListener("sessionstart",kr),ne.removeEventListener("sessionend",Vr),Mn.stop()};function we(M){M.preventDefault(),ts("WebGLRenderer: Context Lost."),F=!0}function Ue(){ts("WebGLRenderer: Context Restored."),F=!1;const M=dt.autoReset,I=ae.enabled,V=ae.autoUpdate,P=ae.needsUpdate,N=ae.type;Le(),dt.autoReset=M,ae.enabled=I,ae.autoUpdate=V,ae.needsUpdate=P,ae.type=N}function pe(M){Ze("WebGLRenderer: A WebGL context could not be created. Reason: ",M.statusMessage)}function je(M){const I=M.target;I.removeEventListener("dispose",je),mt(I)}function mt(M){ln(M),Te.remove(M)}function ln(M){const I=Te.get(M).programs;I!==void 0&&(I.forEach(function(V){K.releaseProgram(V)}),M.isShaderMaterial&&K.releaseShaderCache(M))}this.renderBufferDirect=function(M,I,V,P,N,ue){I===null&&(I=Ft);const Me=N.isMesh&&N.matrixWorld.determinantAffine()<0,le=Ua(M,I,V,P,N);fe.setMaterial(P,Me);let ge=V.index,xe=1;if(P.wireframe===!0){if(ge=U.getWireframeAttribute(V),ge===void 0)return;xe=2}const Pe=V.drawRange,Oe=V.attributes.position;let Ee=Pe.start*xe,He=(Pe.start+Pe.count)*xe;ue!==null&&(Ee=Math.max(Ee,ue.start*xe),He=Math.min(He,(ue.start+ue.count)*xe)),ge!==null?(Ee=Math.max(Ee,0),He=Math.min(He,ge.count)):Oe!=null&&(Ee=Math.max(Ee,0),He=Math.min(He,Oe.count));const ut=He-Ee;if(ut<0||ut===1/0)return;se.setup(N,P,le,V,ge);let nt,tt=Y;if(ge!==null&&(nt=m.get(ge),tt=oe,tt.setIndex(nt)),N.isMesh)P.wireframe===!0?(fe.setLineWidth(P.wireframeLinewidth*Ut()),tt.setMode(D.LINES)):tt.setMode(D.TRIANGLES);else if(N.isLine){let Bt=P.linewidth;Bt===void 0&&(Bt=1),fe.setLineWidth(Bt*Ut()),N.isLineSegments?tt.setMode(D.LINES):N.isLineLoop?tt.setMode(D.LINE_LOOP):tt.setMode(D.LINE_STRIP)}else N.isPoints?tt.setMode(D.POINTS):N.isSprite&&tt.setMode(D.TRIANGLES);if(N.isBatchedMesh)if(it.get("WEBGL_multi_draw"))tt.renderMultiDraw(N._multiDrawStarts,N._multiDrawCounts,N._multiDrawCount);else{const Bt=N._multiDrawStarts,ve=N._multiDrawCounts,bt=N._multiDrawCount,qe=ge?m.get(ge).bytesPerElement:1,En=Te.get(P).currentProgram.getUniforms();for(let wt=0;wt<bt;wt++)En.setValue(D,"_gl_DrawID",wt),tt.render(Bt[wt]/qe,ve[wt])}else if(N.isInstancedMesh)tt.renderInstances(Ee,ut,N.count);else if(V.isInstancedBufferGeometry){const Bt=V._maxInstanceCount!==void 0?V._maxInstanceCount:1/0,ve=Math.min(V.instanceCount,Bt);tt.renderInstances(Ee,ut,ve)}else tt.render(Ee,ut)};function Hr(M,I,V,P){G!==null&&M.isNodeMaterial&&G.setObject(P,M),lt===!0&&q.setState(M,V,!1),M.transparent===!0&&M.side===2&&M.forceSinglePass===!1?(M.side=1,M.needsUpdate=!0,Jn(M,I,P),M.side=0,M.needsUpdate=!0,Jn(M,I,P),M.side=2):Jn(M,I,P)}this.compile=function(M,I,V=null){V===null&&(V=M),G!==null&&G.renderStart(M,I,V),S=X.get(V),S.init(I),v.push(S),V.traverseVisible(function(N){N.isLight&&N.layers.test(I.layers)&&(S.pushLight(N),N.castShadow&&S.pushShadow(N))}),M!==V&&M.traverseVisible(function(N){N.isLight&&N.layers.test(I.layers)&&(S.pushLight(N),N.castShadow&&S.pushShadow(N))}),S.setupLights(),G!==null&&G.updateLights(S.state.lightsArray),xt=this.localClippingEnabled,lt=q.init(this.clippingPlanes,xt),lt===!0&&q.setGlobalState(this.clippingPlanes,I),G!==null&&ae.render(S.state.shadowsArray,V,I);const P=new Set;return M.traverse(function(N){if(!(N.isMesh||N.isPoints||N.isLine||N.isSprite))return;const ue=N.material;if(ue)if(Array.isArray(ue))for(let Me=0;Me<ue.length;Me++){const le=ue[Me];Hr(le,V,I,N),P.add(le)}else Hr(ue,V,I,N),P.add(ue)}),S=v.pop(),G!==null&&G.renderEnd(),P},this.compileAsync=function(M,I,V=null){const P=this.compile(M,I,V);return new Promise(N=>{function ue(){if(P.forEach(function(Me){const ge=Te.get(Me).currentProgram;(ge===void 0||ge.isReady())&&P.delete(Me)}),P.size===0){N(M);return}setTimeout(ue,10)}it.get("KHR_parallel_shader_compile")!==null?ue():setTimeout(ue,10)})};let er=null;function Fa(M){er&&er(M)}function kr(){Mn.stop()}function Vr(){Mn.start()}const Mn=new Ma;Mn.setAnimationLoop(Fa),typeof self<"u"&&Mn.setContext(self),this.setAnimationLoop=function(M){er=M,ne.setAnimationLoop(M),M===null?Mn.stop():Mn.start()},ne.addEventListener("sessionstart",kr),ne.addEventListener("sessionend",Vr),this.render=function(M,I){if(I!==void 0&&I.isCamera!==!0){Ze("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(F===!0)return;G!==null&&G.renderStart(M,I);const V=ne.enabled===!0&&ne.isPresenting===!0,P=L!==null&&($===null||V)&&L.begin(R,$);if(M.matrixWorldAutoUpdate===!0&&M.updateMatrixWorld(),I.parent===null&&I.matrixWorldAutoUpdate===!0&&I.updateMatrixWorld(),ne.enabled===!0&&ne.isPresenting===!0&&(L===null||L.isCompositing()===!1)&&(ne.cameraAutoUpdate===!0&&ne.updateCamera(I),I=ne.getCamera()),M.isScene===!0&&M.onBeforeRender(R,M,I,$),S=X.get(M,v.length),S.init(I),S.state.textureUnits=De.getTextureUnits(),v.push(S),at.multiplyMatrices(I.projectionMatrix,I.matrixWorldInverse),I.isArrayCamera?ht.setFromArrayCamera(I):Qe.setFromProjectionMatrix(at,2e3,I.reversedDepth),xt=this.localClippingEnabled,lt=q.init(this.clippingPlanes,xt),C=ce.get(M,g.length),C.init(),g.push(C),this.info.render.frame++,ne.enabled===!0&&ne.isPresenting===!0){const Me=R.xr.getDepthSensingMesh();Me!==null&&tr(Me,I,-1/0,R.sortObjects)}tr(M,I,0,R.sortObjects),C.finish(),G!==null&&G.updateLights(S.state.lightsArray),R.sortObjects===!0&&C.sort(Re,st),Pt=ne.enabled===!1||ne.isPresenting===!1||ne.hasDepthSensing()===!1,Pt&&b.addToRenderList(C,M),this.info.autoReset===!0&&this.info.reset(),lt===!0&&q.beginShadows();const N=S.state.shadowsArray;if(ae.render(N,M,I),lt===!0&&q.endShadows(),(P&&L.hasRenderPass())===!1){const Me=C.opaque,le=C.transmissive;if(S.setupLights(),I.isArrayCamera){const ge=I.cameras;if(le.length>0)for(let xe=0,Pe=ge.length;xe<Pe;xe++){const Oe=ge[xe];Wr(Me,le,M,Oe)}Pt&&b.render(M);for(let xe=0,Pe=ge.length;xe<Pe;xe++){const Oe=ge[xe];zr(C,M,Oe,Oe.viewport)}}else le.length>0&&Wr(Me,le,M,I),Pt&&b.render(M),zr(C,M,I)}$!==null&&O===0&&(De.updateMultisampleRenderTarget($),De.updateRenderTargetMipmap($)),P&&L.end(R),M.isScene===!0&&M.onAfterRender(R,M,I),se.resetDefaultState(),z=-1,j=null,v.pop(),v.length>0?(S=v[v.length-1],De.setTextureUnits(S.state.textureUnits),lt===!0&&q.setGlobalState(R.clippingPlanes,S.state.camera)):S=null,g.pop(),g.length>0?C=g[g.length-1]:C=null,G!==null&&G.renderEnd()};function tr(M,I,V,P){if(M.visible===!1)return;if(M.layers.test(I.layers)){if(M.isGroup)V=M.renderOrder;else if(M.isLOD)M.autoUpdate===!0&&M.update(I);else if(M.isLight)S.pushLight(M),M.castShadow&&S.pushShadow(M);else if(M.isSprite){const Me=I.isArrayCamera?ht:Qe;if(!M.frustumCulled||M.intersectsFrustum(Me)){P&&gt.setFromMatrixPosition(M.matrixWorld).applyMatrix4(at);const le=te.update(M),ge=M.material;ge.visible&&C.push(M,le,ge,V,gt.z,null,I)}}else if(M.isMesh||M.isLine||M.isPoints){const Me=I.isArrayCamera?ht:Qe;if(!M.frustumCulled||M.intersectsFrustum(Me)){const le=te.update(M),ge=M.material;if(P&&(M.boundingSphere!==void 0?(M.boundingSphere===null&&M.computeBoundingSphere(),gt.copy(M.boundingSphere.center)):(le.boundingSphere===null&&le.computeBoundingSphere(),gt.copy(le.boundingSphere.center)),gt.applyMatrix4(M.matrixWorld).applyMatrix4(at)),Array.isArray(ge)){const xe=le.groups;for(let Pe=0,Oe=xe.length;Pe<Oe;Pe++){const Ee=xe[Pe],He=ge[Ee.materialIndex];He&&He.visible&&C.push(M,le,He,V,gt.z,Ee,I)}}else ge.visible&&C.push(M,le,ge,V,gt.z,null,I)}}}const ue=M.children;for(let Me=0,le=ue.length;Me<le;Me++)tr(ue[Me],I,V,P)}function zr(M,I,V,P){const{opaque:N,transmissive:ue,transparent:Me}=M;S.setupLightsView(V),lt===!0&&q.setGlobalState(R.clippingPlanes,V),P&&fe.viewport(ee.copy(P)),N.length>0&&di(N,I,V),ue.length>0&&di(ue,I,V),Me.length>0&&di(Me,I,V),fe.buffers.depth.setTest(!0),fe.buffers.depth.setMask(!0),fe.buffers.color.setMask(!0),fe.setPolygonOffset(!1)}function Wr(M,I,V,P){if((V.isScene===!0?V.overrideMaterial:null)!==null)return;if(S.state.transmissionRenderTarget[P.id]===void 0){const Ee=it.has("EXT_color_buffer_half_float")||it.has("EXT_color_buffer_float");S.state.transmissionRenderTarget[P.id]=new Kt(1,1,{generateMipmaps:!0,type:Ee?1016:1009,minFilter:1008,samples:Math.max(4,rt.samples),stencilBuffer:s,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:Ve.workingColorSpace})}const ue=S.state.transmissionRenderTarget[P.id],Me=P.viewport||ee;ue.setSize(Me.z*R.transmissionResolutionScale,Me.w*R.transmissionResolutionScale);const le=R.getRenderTarget(),ge=R.getActiveCubeFace(),xe=R.getActiveMipmapLevel();R.setRenderTarget(ue),R.getClearColor(W),he=R.getClearAlpha(),he<1&&R.setClearColor(16777215,.5),R.clear(),Pt&&b.render(V);const Pe=R.toneMapping;R.toneMapping=0;const Oe=P.viewport;if(P.viewport!==void 0&&(P.viewport=void 0),S.setupLightsView(P),lt===!0&&q.setGlobalState(R.clippingPlanes,P),di(M,V,P),De.updateMultisampleRenderTarget(ue),De.updateRenderTargetMipmap(ue),it.has("WEBGL_multisampled_render_to_texture")===!1){let Ee=!1;for(let He=0,ut=I.length;He<ut;He++){const nt=I[He],{object:tt,geometry:Bt,material:ve,group:bt}=nt;if(ve.side===2&&tt.layers.test(P.layers)){const qe=ve.side;ve.side=1,ve.needsUpdate=!0,Yr(tt,V,P,Bt,ve,bt),ve.side=qe,ve.needsUpdate=!0,Ee=!0}}Ee===!0&&(De.updateMultisampleRenderTarget(ue),De.updateRenderTargetMipmap(ue))}R.setRenderTarget(le,ge,xe),R.setClearColor(W,he),Oe!==void 0&&(P.viewport=Oe),R.toneMapping=Pe}function di(M,I,V){const P=I.isScene===!0?I.overrideMaterial:null;for(let N=0,ue=M.length;N<ue;N++){const Me=M[N],{object:le,geometry:ge,group:xe}=Me;let Pe=Me.material;Pe.allowOverride===!0&&P!==null&&(Pe=P),le.layers.test(V.layers)&&Yr(le,I,V,ge,Pe,xe)}}function Yr(M,I,V,P,N,ue){G!==null&&N.isNodeMaterial&&G.setObject(M,N),M.onBeforeRender(R,I,V,P,N,ue),M.modelViewMatrix.multiplyMatrices(V.matrixWorldInverse,M.matrixWorld),M.normalMatrix.getNormalMatrix(M.modelViewMatrix),N.onBeforeRender(R,I,V,P,M,ue),N.transparent===!0&&N.side===2&&N.forceSinglePass===!1?(N.side=1,N.needsUpdate=!0,R.renderBufferDirect(V,I,P,N,M,ue),N.side=0,N.needsUpdate=!0,R.renderBufferDirect(V,I,P,N,M,ue),N.side=2):R.renderBufferDirect(V,I,P,N,M,ue),M.onAfterRender(R,I,V,P,N,ue)}function Xr(M){let I=0;for(const V of M)V.texture!==null&&I++;return I}function Jn(M,I,V){I.isScene!==!0&&(I=Ft);const P=Te.get(M),N=S.state.lights,ue=S.state.shadowsArray,Me=N.state.version,le=K.getParameters(M,N.state,ue,I,V,S.state.lightProbeGridArray),ge=K.getProgramCacheKey(le);let xe=P.programs;P.environment=M.isMeshStandardMaterial||M.isMeshLambertMaterial||M.isMeshPhongMaterial?I.environment:null,P.fog=I.fog;const Pe=M.isMeshStandardMaterial||M.isMeshLambertMaterial&&!M.envMap||M.isMeshPhongMaterial&&!M.envMap;P.envMap=w.get(M.envMap||P.environment,Pe),P.envMapRotation=P.environment!==null&&M.envMap===null?I.environmentRotation:M.envMapRotation,xe===void 0&&(M.addEventListener("dispose",je),xe=new Map,P.programs=xe,P.programVariants=new Map);let Oe=xe.get(ge);if(Oe!==void 0){if(P.currentProgram===Oe&&P.lightsStateVersion===Me)return qr(M,le),Oe}else le.uniforms=K.getUniforms(M),G!==null&&M.isNodeMaterial&&G.build(M,V,le),M.onBeforeCompile(le,R),Oe=K.acquireProgram(le,ge),xe.set(ge,Oe),P.uniforms=le.uniforms;const Ee=P.uniforms;return(!M.isShaderMaterial&&!M.isRawShaderMaterial||M.clipping===!0)&&(Ee.clippingPlanes=q.uniform),qr(M,le),P.needsLights=Na(M),P.lightsStateVersion=Me,P.needsLights&&(Ee.ambientLightColor.value=N.state.ambient,Ee.lightProbe.value=N.state.probe,Ee.sunLights.value=N.state.sun,Ee.sunLightShadows.value=N.state.sunShadow,Ee.directionalLights.value=N.state.directional,Ee.directionalLightShadows.value=N.state.directionalShadow,Ee.spotLights.value=N.state.spot,Ee.spotLightShadows.value=N.state.spotShadow,Ee.rectAreaLights.value=N.state.rectArea,Ee.ltc_1.value=N.state.rectAreaLTC1,Ee.ltc_2.value=N.state.rectAreaLTC2,Ee.pointLights.value=N.state.point,Ee.pointLightShadows.value=N.state.pointShadow,Ee.hemisphereLights.value=N.state.hemi,Ee.sunShadowMatrix.value=N.state.sunShadowMatrix,Ee.sunShadowCascade.value=N.state.sunShadowCascade,Ee.directionalShadowMatrix.value=N.state.directionalShadowMatrix,Ee.spotLightMatrix.value=N.state.spotLightMatrix,Ee.spotLightMap.value=N.state.spotLightMap,Ee.pointShadowMatrix.value=N.state.pointShadowMatrix),P.numLightProbeGrids=Xr(S.state.lightProbeGridArray),P.currentProgram=Oe,P.uniformsList=null,Oe}function Pa(M,I,V,P,N){const ue=Te.get(M),Me=ue.currentProgram.id+","+P+","+N;let le=ue.programVariants.get(Me);return le===void 0?(le=Jn(M,I,V),ue.programVariants.set(Me,le)):(ue.currentProgram=le,ue.uniformsList=null,ue.outputColorSpace=P,ue.toneMapping=N),le}function Jr(M){if(M.uniformsList===null){const I=M.currentProgram.getUniforms();M.uniformsList=ki.seqWithValue(I.seq,M.uniforms)}return M.uniformsList}function qr(M,I){const V=Te.get(M);V.outputColorSpace=I.outputColorSpace,V.batching=I.batching,V.batchingColor=I.batchingColor,V.instancing=I.instancing,V.instancingColor=I.instancingColor,V.instancingMorph=I.instancingMorph,V.skinning=I.skinning,V.morphTargets=I.morphTargets,V.morphNormals=I.morphNormals,V.morphColors=I.morphColors,V.morphTargetsCount=I.morphTargetsCount,V.numClippingPlanes=I.numClippingPlanes,V.numIntersection=I.numClipIntersection,V.vertexAlphas=I.vertexAlphas,V.vertexTangents=I.vertexTangents,V.toneMapping=I.toneMapping}function Ua(M,I,V,P,N){I.isScene!==!0&&(I=Ft),De.resetTextureUnits();const ue=I.fog,Me=P.isMeshStandardMaterial||P.isMeshLambertMaterial||P.isMeshPhongMaterial?I.environment:null,le=$===null?R.outputColorSpace:$.isXRRenderTarget===!0?$.texture.colorSpace:Ve.workingColorSpace,ge=P.isMeshStandardMaterial||P.isMeshLambertMaterial&&!P.envMap||P.isMeshPhongMaterial&&!P.envMap,xe=w.get(P.envMap||Me,ge),Pe=P.vertexColors===!0&&!!V.attributes.color&&V.attributes.color.itemSize===4,Oe=!!V.attributes.tangent&&(!!P.normalMap||P.anisotropy>0),Ee=!!V.morphAttributes.position,He=!!V.morphAttributes.normal,ut=!!V.morphAttributes.color;let nt=0;P.toneMapped&&($===null||$.isXRRenderTarget===!0)&&(nt=R.toneMapping);const tt=V.morphAttributes.position||V.morphAttributes.normal||V.morphAttributes.color,Bt=tt!==void 0?tt.length:0,ve=Te.get(P),bt=S.state.lights;if(lt===!0&&(xt===!0||M!==j)){const ot=M===j&&P.id===z;q.setState(P,M,ot)}let qe=!1,En=!1;P.version===ve.__version?ve.needsLights&&ve.lightsStateVersion!==bt.state.version||N.isBatchedMesh&&ve.batching===!1||!N.isBatchedMesh&&ve.batching===!0||N.isBatchedMesh&&ve.batchingColor===!0&&N._colorsTexture===null||N.isBatchedMesh&&ve.batchingColor===!1&&N._colorsTexture!==null||N.isInstancedMesh&&ve.instancing===!1||!N.isInstancedMesh&&ve.instancing===!0||N.isSkinnedMesh&&ve.skinning===!1||!N.isSkinnedMesh&&ve.skinning===!0||N.isInstancedMesh&&ve.instancingColor===!0&&N.instanceColor===null||N.isInstancedMesh&&ve.instancingColor===!1&&N.instanceColor!==null||N.isInstancedMesh&&ve.instancingMorph===!0&&N.morphTexture===null||N.isInstancedMesh&&ve.instancingMorph===!1&&N.morphTexture!==null||ve.envMap!==xe||P.fog===!0&&ve.fog!==ue||ve.numClippingPlanes!==void 0&&(ve.numClippingPlanes!==q.numPlanes||ve.numIntersection!==q.numIntersection)||ve.vertexAlphas!==Pe||ve.vertexTangents!==Oe||ve.morphTargets!==Ee||ve.morphNormals!==He||ve.morphColors!==ut||ve.morphTargetsCount!==Bt||ve.numLightProbeGrids!==Xr(S.state.lightProbeGridArray)?qe=!0:(ve.outputColorSpace!==le||ve.toneMapping!==nt)&&(En=!0):(qe=!0,ve.__version=P.version);let wt=ve.currentProgram;(qe===!0||En===!0)&&(wt=En===!0?Pa(P,I,N,le,nt):Jn(P,I,N),G&&P.isNodeMaterial&&G.onUpdateProgram(P,wt,ve));let pi=!1,cn=!1,vn=!1;const Ye=wt.getUniforms(),vt=ve.uniforms;if(fe.useProgram(wt.program)&&(pi=!0,cn=!0,vn=!0),P.id!==z&&(z=P.id,cn=!0),pi||j!==M){fe.buffers.depth.getReversed()&&M.reversedDepth!==!0&&(M._reversedDepth=!0,M.updateProjectionMatrix()),Ye.setValue(D,"projectionMatrix",M.projectionMatrix),Ye.setValue(D,"viewMatrix",M.matrixWorldInverse);const _t=Ye.map.cameraPosition;_t!==void 0&&_t.setValue(D,Wt.setFromMatrixPosition(M.matrixWorld)),rt.logarithmicDepthBuffer&&Ye.setValue(D,"logDepthBufFC",2/(Math.log(M.far+1)/Math.LN2)),(P.isMeshPhongMaterial||P.isMeshToonMaterial||P.isMeshLambertMaterial||P.isMeshBasicMaterial||P.isMeshStandardMaterial||P.isShaderMaterial)&&Ye.setValue(D,"isOrthographic",M.isOrthographicCamera===!0),j!==M&&(j=M,cn=!0,vn=!0)}if(ve.needsLights&&(bt.state.sunShadowMap.length>0&&Ye.setValue(D,"sunShadowMap",bt.state.sunShadowMap,De),bt.state.directionalShadowMap.length>0&&Ye.setValue(D,"directionalShadowMap",bt.state.directionalShadowMap,De),bt.state.spotShadowMap.length>0&&Ye.setValue(D,"spotShadowMap",bt.state.spotShadowMap,De),bt.state.pointShadowMap.length>0&&Ye.setValue(D,"pointShadowMap",bt.state.pointShadowMap,De)),N.isSkinnedMesh){Ye.setOptional(D,N,"bindMatrix"),Ye.setOptional(D,N,"bindMatrixInverse");const ot=N.skeleton;ot&&(ot.boneTexture===null&&ot.computeBoneTexture(),Ye.setValue(D,"boneTexture",ot.boneTexture,De))}N.isBatchedMesh&&(Ye.setOptional(D,N,"batchingTexture"),Ye.setValue(D,"batchingTexture",N._matricesTexture,De),Ye.setOptional(D,N,"batchingIdTexture"),Ye.setValue(D,"batchingIdTexture",N._indirectTexture,De),Ye.setOptional(D,N,"batchingColorTexture"),N._colorsTexture!==null&&Ye.setValue(D,"batchingColorTexture",N._colorsTexture,De));const Ot=V.morphAttributes;if((Ot.position!==void 0||Ot.normal!==void 0||Ot.color!==void 0)&&Z.update(N,V,wt),(cn||ve.receiveShadow!==N.receiveShadow)&&(ve.receiveShadow=N.receiveShadow,Ye.setValue(D,"receiveShadow",N.receiveShadow)),(P.isMeshStandardMaterial||P.isMeshLambertMaterial||P.isMeshPhongMaterial)&&P.envMap===null&&I.environment!==null&&(vt.envMapIntensity.value=I.environmentIntensity),vt.dfgLUT!==void 0&&(vt.dfgLUT.value=Uh()),cn){if(Ye.setValue(D,"toneMappingExposure",R.toneMappingExposure),ve.needsLights&&La(vt,vn),ue&&P.fog===!0&&re.refreshFogUniforms(vt,ue),re.refreshMaterialUniforms(vt,P,de,Se,S.state.transmissionRenderTarget[M.id]),ve.needsLights&&ve.numLightProbeGrids>0){const ot=B;let _t=0;for(const $t of S.state.lightProbeGridArray)$t.texture!==null&&(ot.textures[_t]=$t.texture,ot.min[_t]=$t.boundingBox.min,ot.max[_t]=$t.boundingBox.max,ot.resolution[_t]=$t.resolution,_t++);for(const $t in ot)ot[$t].length=_t;vt.probesSH.value=ot.textures,vt.probesMin.value=ot.min,vt.probesMax.value=ot.max,vt.probesResolution.value=ot.resolution}ki.upload(D,Jr(ve),vt,De)}if(P.isShaderMaterial&&P.uniformsNeedUpdate===!0&&(ki.upload(D,Jr(ve),vt,De),P.uniformsNeedUpdate=!1),P.isSpriteMaterial&&Ye.setValue(D,"center",N.center),Ye.setValue(D,"modelViewMatrix",N.modelViewMatrix),Ye.setValue(D,"normalMatrix",N.normalMatrix),Ye.setValue(D,"modelMatrix",N.matrixWorld),P.uniformsGroups!==void 0){const ot=P.uniformsGroups;for(let _t=0,$t=ot.length;_t<$t;_t++){const Kr=ot[_t];Be.update(Kr,wt),Be.bind(Kr,wt)}}return wt}function La(M,I){M.ambientLightColor.needsUpdate=I,M.lightProbe.needsUpdate=I,M.sunLights.needsUpdate=I,M.sunLightShadows.needsUpdate=I,M.directionalLights.needsUpdate=I,M.directionalLightShadows.needsUpdate=I,M.pointLights.needsUpdate=I,M.pointLightShadows.needsUpdate=I,M.spotLights.needsUpdate=I,M.spotLightShadows.needsUpdate=I,M.rectAreaLights.needsUpdate=I,M.hemisphereLights.needsUpdate=I}function Na(M){return M.isMeshLambertMaterial||M.isMeshToonMaterial||M.isMeshPhongMaterial||M.isMeshStandardMaterial||M.isShadowMaterial||M.isShaderMaterial&&M.lights===!0}this.getActiveCubeFace=function(){return J},this.getActiveMipmapLevel=function(){return O},this.getRenderTarget=function(){return $},this.setRenderTargetTextures=function(M,I,V){const P=Te.get(M);P.__autoAllocateDepthBuffer=M.resolveDepthBuffer===!1,P.__autoAllocateDepthBuffer===!1&&(P.__useRenderToTexture=!1),Te.get(M.texture).__webglTexture=I,Te.get(M.depthTexture).__webglTexture=P.__autoAllocateDepthBuffer?void 0:V,P.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(M,I){const V=Te.get(M);V.__webglFramebuffer=I,V.__useDefaultFramebuffer=I===void 0},this.setRenderTarget=function(M,I=0,V=0){$=M,J=I,O=V;let P=null,N=!1,ue=!1;if(M){const le=Te.get(M);if(le.__useDefaultFramebuffer!==void 0){fe.bindFramebuffer(D.FRAMEBUFFER,le.__webglFramebuffer),ee.copy(M.viewport),me.copy(M.scissor),ye=M.scissorTest,fe.viewport(ee),fe.scissor(me),fe.setScissorTest(ye),z=-1;return}else if(le.__webglFramebuffer===void 0)De.setupRenderTarget(M);else if(le.__hasExternalTextures)De.rebindTextures(M,Te.get(M.texture).__webglTexture,Te.get(M.depthTexture).__webglTexture);else if(M.depthBuffer){const Pe=M.depthTexture;if(le.__boundDepthTexture!==Pe){if(Pe!==null&&Te.has(Pe)&&(M.width!==Pe.image.width||M.height!==Pe.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");De.setupDepthRenderbuffer(M)}}const ge=M.texture;(ge.isData3DTexture||ge.isDataArrayTexture||ge.isCompressedArrayTexture)&&(ue=!0);const xe=Te.get(M).__webglFramebuffer;M.isWebGLCubeRenderTarget?(Array.isArray(xe[I])?P=xe[I][V]:P=xe[I],N=!0):M.samples>0&&De.useMultisampledRTT(M)===!1?P=Te.get(M).__webglMultisampledFramebuffer:Array.isArray(xe)?P=xe[V]:P=xe,ee.copy(M.viewport),me.copy(M.scissor),ye=M.scissorTest}else ee.copy(Ce).multiplyScalar(de).floor(),me.copy(Xe).multiplyScalar(de).floor(),ye=Je;if(V!==0&&(P=Q),fe.bindFramebuffer(D.FRAMEBUFFER,P)&&fe.drawBuffers(M,P),fe.viewport(ee),fe.scissor(me),fe.setScissorTest(ye),N){const le=Te.get(M.texture);D.framebufferTexture2D(D.FRAMEBUFFER,D.COLOR_ATTACHMENT0,D.TEXTURE_CUBE_MAP_POSITIVE_X+I,le.__webglTexture,V)}else if(ue){const le=I;for(let ge=0;ge<M.textures.length;ge++){const xe=Te.get(M.textures[ge]);D.framebufferTextureLayer(D.FRAMEBUFFER,D.COLOR_ATTACHMENT0+ge,xe.__webglTexture,V,le)}}else if(M!==null&&V!==0){const le=Te.get(M.texture);D.framebufferTexture2D(D.FRAMEBUFFER,D.COLOR_ATTACHMENT0,D.TEXTURE_2D,le.__webglTexture,V)}z=-1};function Zr(M){const I=Te.get(M);return(I.__readFormat!==M.format||I.__readType!==M.type)&&(I.__readFormat=M.format,I.__readType=M.type,I.__formatReadable=rt.textureFormatReadable(M.format),I.__typeReadable=rt.textureTypeReadable(M.type)),I}this.readRenderTargetPixels=function(M,I,V,P,N,ue,Me,le=0){if(!(M&&M.isWebGLRenderTarget)){Ze("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let ge=Te.get(M).__webglFramebuffer;if(M.isWebGLCubeRenderTarget&&Me!==void 0&&(ge=ge[Me],Array.isArray(ge)&&(ge=ge[0])),ge){fe.bindFramebuffer(D.FRAMEBUFFER,ge);try{const xe=M.textures[le],Pe=xe.format,Oe=xe.type;M.textures.length>1&&D.readBuffer(D.COLOR_ATTACHMENT0+le);const Ee=Zr(xe);if(Ee.__formatReadable===!1){Ze("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(Ee.__typeReadable===!1){Ze("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}I>=0&&I<=M.width-P&&V>=0&&V<=M.height-N&&D.readPixels(I,V,P,N,ie.convert(Pe),ie.convert(Oe),ue)}finally{const xe=$!==null?Te.get($).__webglFramebuffer:null;fe.bindFramebuffer(D.FRAMEBUFFER,xe)}}},this.readRenderTargetPixelsAsync=async function(M,I,V,P,N,ue,Me,le=0){if(!(M&&M.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let ge=Te.get(M).__webglFramebuffer;if(M.isWebGLCubeRenderTarget&&Me!==void 0&&(ge=ge[Me],Array.isArray(ge)&&(ge=ge[0])),ge)if(I>=0&&I<=M.width-P&&V>=0&&V<=M.height-N){fe.bindFramebuffer(D.FRAMEBUFFER,ge);const xe=M.textures[le],Pe=xe.format,Oe=xe.type;M.textures.length>1&&D.readBuffer(D.COLOR_ATTACHMENT0+le);const Ee=Zr(xe);if(Ee.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(Ee.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");const He=D.createBuffer();D.bindBuffer(D.PIXEL_PACK_BUFFER,He),D.bufferData(D.PIXEL_PACK_BUFFER,ue.byteLength,D.STREAM_READ),D.readPixels(I,V,P,N,ie.convert(Pe),ie.convert(Oe),0),D.bindBuffer(D.PIXEL_PACK_BUFFER,null);const ut=$!==null?Te.get($).__webglFramebuffer:null;fe.bindFramebuffer(D.FRAMEBUFFER,ut);const nt=D.fenceSync(D.SYNC_GPU_COMMANDS_COMPLETE,0);return D.flush(),await Ha(D,nt,4),D.bindBuffer(D.PIXEL_PACK_BUFFER,He),D.getBufferSubData(D.PIXEL_PACK_BUFFER,0,ue),D.bindBuffer(D.PIXEL_PACK_BUFFER,null),D.deleteBuffer(He),D.deleteSync(nt),ue}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(M,I=null,V=0){const P=Math.pow(2,-V),N=Math.floor(M.image.width*P),ue=Math.floor(M.image.height*P),Me=I!==null?I.x:0,le=I!==null?I.y:0;De.setTexture2D(M,0),D.copyTexSubImage2D(D.TEXTURE_2D,V,0,0,Me,le,N,ue),fe.unbindTexture()},this.copyTextureToTexture=function(M,I,V=null,P=null,N=0,ue=0){let Me,le,ge,xe,Pe,Oe,Ee,He,ut;const nt=M.isCompressedTexture?M.mipmaps[ue]:M.image;if(V!==null)Me=V.max.x-V.min.x,le=V.max.y-V.min.y,ge=V.isBox3?V.max.z-V.min.z:1,xe=V.min.x,Pe=V.min.y,Oe=V.isBox3?V.min.z:0;else{const Ye=Math.pow(2,-N);Me=Math.floor(nt.width*Ye),le=Math.floor(nt.height*Ye),M.isDataArrayTexture?ge=nt.depth:M.isData3DTexture?ge=Math.floor(nt.depth*Ye):ge=1,xe=0,Pe=0,Oe=0}P!==null?(Ee=P.x,He=P.y,ut=P.z):(Ee=0,He=0,ut=0);const tt=ie.convert(I.format),Bt=ie.convert(I.type);let ve;I.isData3DTexture?(De.setTexture3D(I,0),ve=D.TEXTURE_3D):I.isDataArrayTexture||I.isCompressedArrayTexture?(De.setTexture2DArray(I,0),ve=D.TEXTURE_2D_ARRAY):(De.setTexture2D(I,0),ve=D.TEXTURE_2D),fe.activeTexture(D.TEXTURE0),fe.pixelStorei(D.UNPACK_FLIP_Y_WEBGL,I.flipY),fe.pixelStorei(D.UNPACK_PREMULTIPLY_ALPHA_WEBGL,I.premultiplyAlpha),fe.pixelStorei(D.UNPACK_ALIGNMENT,I.unpackAlignment);const bt=fe.getParameter(D.UNPACK_ROW_LENGTH),qe=fe.getParameter(D.UNPACK_IMAGE_HEIGHT),En=fe.getParameter(D.UNPACK_SKIP_PIXELS),wt=fe.getParameter(D.UNPACK_SKIP_ROWS),pi=fe.getParameter(D.UNPACK_SKIP_IMAGES);fe.pixelStorei(D.UNPACK_ROW_LENGTH,nt.width),fe.pixelStorei(D.UNPACK_IMAGE_HEIGHT,nt.height),fe.pixelStorei(D.UNPACK_SKIP_PIXELS,xe),fe.pixelStorei(D.UNPACK_SKIP_ROWS,Pe),fe.pixelStorei(D.UNPACK_SKIP_IMAGES,Oe);const cn=M.isDataArrayTexture||M.isData3DTexture,vn=I.isDataArrayTexture||I.isData3DTexture;if(M.isDepthTexture){const Ye=Te.get(M),vt=Te.get(I),Ot=Te.get(Ye.__renderTarget),ot=Te.get(vt.__renderTarget);fe.bindFramebuffer(D.READ_FRAMEBUFFER,Ot.__webglFramebuffer),fe.bindFramebuffer(D.DRAW_FRAMEBUFFER,ot.__webglFramebuffer);for(let _t=0;_t<ge;_t++)cn&&(D.framebufferTextureLayer(D.READ_FRAMEBUFFER,D.COLOR_ATTACHMENT0,Te.get(M).__webglTexture,N,Oe+_t),D.framebufferTextureLayer(D.DRAW_FRAMEBUFFER,D.COLOR_ATTACHMENT0,Te.get(I).__webglTexture,ue,ut+_t)),D.blitFramebuffer(xe,Pe,xe+Me,Pe+le,Ee,He,Ee+Me,He+le,D.DEPTH_BUFFER_BIT,D.NEAREST);fe.bindFramebuffer(D.READ_FRAMEBUFFER,null),fe.bindFramebuffer(D.DRAW_FRAMEBUFFER,null)}else if(N!==0||M.isRenderTargetTexture||Te.has(M)){const Ye=Te.get(M),vt=Te.get(I);fe.bindFramebuffer(D.READ_FRAMEBUFFER,y),fe.bindFramebuffer(D.DRAW_FRAMEBUFFER,H);for(let Ot=0;Ot<ge;Ot++)cn?D.framebufferTextureLayer(D.READ_FRAMEBUFFER,D.COLOR_ATTACHMENT0,Ye.__webglTexture,N,Oe+Ot):D.framebufferTexture2D(D.READ_FRAMEBUFFER,D.COLOR_ATTACHMENT0,D.TEXTURE_2D,Ye.__webglTexture,N),vn?D.framebufferTextureLayer(D.DRAW_FRAMEBUFFER,D.COLOR_ATTACHMENT0,vt.__webglTexture,ue,ut+Ot):D.framebufferTexture2D(D.DRAW_FRAMEBUFFER,D.COLOR_ATTACHMENT0,D.TEXTURE_2D,vt.__webglTexture,ue),N!==0?D.blitFramebuffer(xe,Pe,xe+Me,Pe+le,Ee,He,Ee+Me,He+le,D.COLOR_BUFFER_BIT,D.NEAREST):vn?D.copyTexSubImage3D(ve,ue,Ee,He,ut+Ot,xe,Pe,Me,le):D.copyTexSubImage2D(ve,ue,Ee,He,xe,Pe,Me,le);fe.bindFramebuffer(D.READ_FRAMEBUFFER,null),fe.bindFramebuffer(D.DRAW_FRAMEBUFFER,null)}else vn?M.isDataTexture||M.isData3DTexture?D.texSubImage3D(ve,ue,Ee,He,ut,Me,le,ge,tt,Bt,nt.data):I.isCompressedArrayTexture?D.compressedTexSubImage3D(ve,ue,Ee,He,ut,Me,le,ge,tt,nt.data):D.texSubImage3D(ve,ue,Ee,He,ut,Me,le,ge,tt,Bt,nt):M.isDataTexture?D.texSubImage2D(D.TEXTURE_2D,ue,Ee,He,Me,le,tt,Bt,nt.data):M.isCompressedTexture?D.compressedTexSubImage2D(D.TEXTURE_2D,ue,Ee,He,nt.width,nt.height,tt,nt.data):D.texSubImage2D(D.TEXTURE_2D,ue,Ee,He,Me,le,tt,Bt,nt);fe.pixelStorei(D.UNPACK_ROW_LENGTH,bt),fe.pixelStorei(D.UNPACK_IMAGE_HEIGHT,qe),fe.pixelStorei(D.UNPACK_SKIP_PIXELS,En),fe.pixelStorei(D.UNPACK_SKIP_ROWS,wt),fe.pixelStorei(D.UNPACK_SKIP_IMAGES,pi),ue===0&&I.generateMipmaps===!0&&I.mipmapsAutoUpdate===!0&&D.generateMipmap(ve),fe.unbindTexture()},this.initRenderTarget=function(M){Te.get(M).__webglFramebuffer===void 0&&De.setupRenderTarget(M)},this.initTexture=function(M){M.isCubeTexture?De.setTextureCube(M,0):M.isData3DTexture?De.setTexture3D(M,0):M.isDataArrayTexture||M.isCompressedArrayTexture?De.setTexture2DArray(M,0):De.setTexture2D(M,0),fe.unbindTexture()},this.resetState=function(){J=0,O=0,$=null,fe.reset(),se.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return 2e3}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;const t=this.getContext();t.drawingBufferColorSpace=Ve._getDrawingBufferColorSpace(e),t.unpackColorSpace=Ve._getUnpackColorSpace()}}const $s=Math.PI*2,{sin:Ie,cos:Ke,pow:Lh,abs:Ia}=Math,Vn=(...i)=>new k(...i),ct=(i,e,t)=>Hi.smoothstep(t,i,e),Nh={value:0};let ea=1729;const ta=()=>(ea=Math.imul(ea,1664525)+1013904223>>>0)/4294967296,ri=new Ge,Ji=(i,e)=>ri.set(i).multiplyScalar(e).clone(),Gi=(i,e)=>Math.sign(i)*Lh(Ia(i),e);class yr{positions=[];colors=[];indices=[];point(e,t,n,r){return this.positions.push(e,t,n),ri.set(r),this.colors.push(ri.r,ri.g,ri.b),this.positions.length/3-1}surface(e,t,n,r=!0){const s=this.positions.length/3;for(let a=0;a<e;a++)for(let o=0;o<t;o++){const l=this.point(...n(a,$s*o/t,o)),c=o===t-1?l-t+1:l+1;a&&this.indices.push(l-t,l,c,c,c-t,l-t)}if(r){const a=s+(e-1)*t;for(let o=1;o<t-1;o++)this.indices.push(s,s+o,s+o+1,a,a+o+1,a+o)}return this}profile(e,t,n,r=1){return this.surface(e.length,t,(s,a)=>{const[o,l,c=l,u=0,A=0,h=n]=e[s];return[u+l*Gi(Ke(a),r),o,A+c*Gi(Ie(a),r),h]})}sweep(e,t,n,r=[1,0,0],s=1){let a=Vn(...r),o,l;return this.surface(e.length,t,(c,u,A)=>{const[h,p,_,E,d=E,f=n]=e[c];return A||(l=Vn(...e[Math.min(c+1,e.length-1)]).sub(Vn(...e[Math.max(0,c-1)])).normalize(),Ia(l.dot(a))>.999&&(a=Vn(0,1,0)),o=a.clone().cross(l).normalize(),a=l.clone().cross(o)),[...Vn(h,p,_).addScaledVector(a,E*Gi(Ke(u),s)).addScaledVector(o,d*Gi(Ie(u),s)).toArray(),f]})}organic(e,t,n,r,s,a,o,l=10,c=7,u=.1,A=0){const h=ta()*$s;return this.surface(c,l,(p,_)=>{const E=p/(c-1),d=(E-.5)*2.86,f=Ke(d)*(1+u*(.6*Ie(3*_+h+E)+.35*Ke(_*5-2*E)+ta()*.26));return[e+r*f*Ke(_)+A*Ie(d),t+s*(Ie(d)+u*f*.31*Ke(_*4+h)),n+a*f*Ie(_),Ji(o,.62+.54*E)]})}leaf(e,t,n,r,s,a,o,l){const c=Ke(r),u=Ie(r),A=(x,T,B,C)=>this.point(e+c*s*x-u*o*B,t+a*T,n+u*s*x+c*o*B,Ji(l,C)),h=A(0,0,0,.43),p=A(.46,.58,1,.92),_=A(.46,.58,-1,1.08),E=A(1,1,0,1.44),d=A(.49,.82,0,1.24),f=A(.49,.48,0,.67);return this.indices.push(h,p,d,d,p,E,h,d,_,_,d,E,h,f,p,f,E,p,h,_,f,_,E,f),this}geometry(){const e=new on;return e.setAttribute("position",new It(this.positions,3)),e.setAttribute("color",new It(this.colors,3)),e.setIndex(this.indices),e.computeVertexNormals(),e}mesh(e,t=!0){const n=new Gt(this.geometry(),e);return n.castShadow=t,n.receiveShadow=!0,n}}function Cn({color:i=16777215,rim:e=.12,gloss:t=.04,vertex:n="",fragment:r="",declarations:s="",uniforms:a={}}={}){const o=new Lo({vertexColors:i===16777215,color:i});return o.customProgramCacheKey=()=>[e,t,n,r,s].join("|"),o.onBeforeCompile=l=>{Object.assign(l.uniforms,{time:Nh},a);const c=`uniform float time; varying vec3 pos;
`;l.vertexShader=c+l.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
      pos=position;
      ${n}`),l.fragmentShader=c+s+`
`+l.fragmentShader.replace("#include <opaque_fragment>",`
      vec3 eye=normalize(vViewPosition);
      float edge=pow(1.-max(0.,dot(normal,eye)), 2.4);
      float shine=pow(max(0.,dot(normal,normalize(eye+vec3(-.49,.8,.4)))),24.);
      outgoingLight+=${e.toFixed(4)}*edge*(diffuseColor.rgb+.28)*vec3(1.,.86,.69)
                    +${t.toFixed(4)}*shine*vec3(1.,.95,.8);
      ${r}
      #include <opaque_fragment>`)},o}const Kh=Cn({rim:.22,gloss:.105}),jh=Cn({rim:.085,gloss:.015}),$h=Cn({rim:.13,gloss:.02,vertex:`
  transformed.x+=.058*sin(time*1.52+pos.z*1.67+pos.x)*smoothstep(.3,3.,pos.y);
`}),Ra=new fi(2,2).rotateX(-Math.PI/2),Vi=new Map;function ed(i,e,t,n,r,s,a=.45,o=2822206,l=!1){const c=[o,a,l].join();Vi.has(c)||Vi.set(c,new mn({uniforms:{tint:{value:new Ge(o)},alpha:{value:a}},vertexShader:`varying vec2 p;void main(){p=uv*2.-1.;vec4 loc=vec4(position,1.);
      #ifdef USE_INSTANCING
        loc=instanceMatrix*loc;
      #endif
      gl_Position=projectionMatrix*modelViewMatrix*loc;}`,fragmentShader:`varying vec2 p;uniform vec3 tint;uniform float alpha;
      void main(){float f=max(1.-dot(p,p),0.);gl_FragColor=vec4(tint,alpha*f*f);
        #include <colorspace_fragment>
      }`,transparent:!0,depthWrite:!1,blending:l?2:1}));const u=new Gt(Ra,Vi.get(c));return u.position.set(e,t,n),u.scale.set(r,1,s),i.add(u),u}function td(i,e){const t=[];for(const n of Vi.values()){const r=i.children.filter(a=>a!==e&&a.material===n);if(r.length<2)continue;const s=new yo(Ra,n,r.length);s.frustumCulled=!1,i.remove(...r),i.add(s),t.push({batch:s,list:r})}return()=>{for(const{batch:n,list:r}of t){n.count=0;for(const s of r)s.visible&&(s.updateMatrix(),n.setMatrixAt(n.count++,s.matrix));n.instanceMatrix.needsUpdate=!0}}}const Da=Cn({rim:.32,gloss:.022,fragment:`
  float grain=sin(pos.x*184.+pos.z*127.)*cos(pos.y*223.-pos.z*152.);
  outgoingLight*=1.+.052*grain*(1.-smoothstep(.005,.025,length(fwidth(pos))));
`}),Qh=Cn({rim:.2,gloss:.045,fragment:`
  float a=atan(pos.z,pos.x);
  vec2 stitch=vec2(a*6.366,pos.y*31.);
  float detail=1.-smoothstep(.28,.8,length(fwidth(stitch)));
  float line=fract(stitch.y+.83*abs(fract(stitch.x)-.5));
  outgoingLight*=1.+detail*(.14*cos(line*6.283)-.06);
`});function Gh(i){const e=new yr,t=16774632,n=[[.086,.373],[.097,.433],[.119,.471],[.158,.491],[.212,.504],[.26,.492],[.306,.464],[.324,.434],[.32,.353]];e.surface(n.length,112,(s,a)=>{const o=s/(n.length-1),[l,c]=n[s],u=15*a+.59*Ie(3*a)+.33*Ke(7*a),A=Ke(u+.43*Ie(4*a)+.7*o),h=.013*Ie(4*a+.6)+.014*Ke(7*a-.2)+.008*Ie(9*a),p=c+.016*A+.007*Ke(2*u)+.012*Ie(3*a+o),_=.013*Ie(2*a)+h+(2*o-1)*(.015*A+.006*Ke(22*a)),E=.82+.125*A+.105*o+.06*Ie(3*a);return[p*Ke(a),l+_,.958*p*Ie(a),Ji(t,E)]}),e.leaf(-.18,.195,.439,2.94,.196,.114,.066,35923),e.leaf(-.18,.205,.438,2.03,.143,.17,.061,3784018);for(const[s,a,o]of[[-.207,.193,.457],[-.133,.207,.475],[-.181,.258,.465]])e.organic(s,a,o,.05,.05,.05,16722241,8,6,.02);const r=e.mesh(Da);return r.position.set(0,.281,.014),r.rotation.z=-.057,i.add(r),r}function Oh(i){const e=Gh(i),t=16194871,n=[[0,.17,0,.426,.426,12063282],[0,.277,0,.443,.443,14226482],[0,.342,0,.407,.407,t],[0,.426,0,.368,.368,t],[.023,.526,0,.31,.31,t],[.094,.624,0,.245,.249,t],[.217,.69,0,.192,.191,t],[.364,.676,0,.153,.152,t],[.489,.596,0,.116,.12,15406381],[.561,.469,0,.079,.082,13701418],[.578,.37,0,.038,.04,12785456]],r=32,s=new yr().sweep(n,r,t,[0,0,1]).geometry(),a=[],o=[],l=[0,0,0,.14,.65,1.15,1.67,2.2,2.76,3.45,4];for(let B=0;B<s.attributes.position.count;B++){const C=l[Math.floor(B/r)],S=Math.floor(C),g=C-S;a.push(S,Math.min(S+1,4),0,0),o.push(1-g,g,0,0)}s.setAttribute("skinIndex",new Zi(a,4)),s.setAttribute("skinWeight",new It(o,4));const c=new fa(s,Qh);c.name="Stocking",c.castShadow=c.receiveShadow=!0,c.frustumCulled=!1;const u=[];for(const[B,C,S]of[[0,0,0],[0,.36,0],[.114,.26,0],[.251,.045,0],[.193,-.205,0]]){const g=new Fr;g.name="Cap"+u.length,g.position.set(B,C,S),(u.at(-1)??c).add(g),u.push(g)}c.bind(new Ki(u)),e.add(c);const A=new yr;A.surface(12,21,(B,C)=>{const S=(B/11-.5)*3.05,g=.156+.008*Ke(7*C+S*2)+.009*Ie(4*S+3*C)+.006*Ke(13*C-7*S);return[.024+g*Ke(C)*Ke(S),-.13+g*Ie(S),g*Ie(C)*Ke(S),Ji(16775663,.92+.11*Ke(C*7+S))]});const h=A.mesh(Da);h.name="Pom",u[4].add(h);const p=new Float32Array(5),_=new Float32Array(5),E=Vn(),d=new Zt;let f=0,x=0,T=0;return(B,C,S,g,v,L,R,F)=>{const G=Math.hypot(R,F);e.getWorldQuaternion(d),E.set(-R,0,-F).applyQuaternion(d.invert());const Q=Math.atan2(-E.z,E.x);G>.39&&(f=Q);for(let y=B;y>0;y-=1/120){const H=Math.min(.008333333333333333,y),J=f-x;T+=H*(Math.atan2(Ie(J),Ke(J))*184-T*21),x+=T*H;for(let O=1;O<=4;O++){const $=S-.47*O,z=.012*Ie(C*2.4-O*.63)+g*(.081+.124*Ie($*2))+.162*L;_[O]+=H*((z-p[O])*(890-109*O)-_[O]*25),p[O]+=_[O]*H}}c.rotation.y=x;for(let y=1;y<=4;y++){const H=S-.47*y;u[y].rotation.set(.009*Ie(C*2.4-.6*y)+.066*g*Ie(H)+.053*v,.104*g*Ie(H)-.021*T,p[y]+.043*g*Ie(H)-.028*v)}}}function Hh(i,e=!1){const t=new Uint16Array(i,0,1)[0],n=Float32Array.from(new Int16Array(i,2,3*t),E=>E/12e3);for(let E=0;E<n.length;E+=3){const d=n[E+1];if(d<=1.811)continue;const f=ct(1.811,2.13,d);n[E]*=1-.29*f,n[E+2]=.014+(n[E+2]-.014)*(1-.29*f),n[E+1]=1.811+.129*Math.tanh((d-1.811)/.129)}const r=new on;r.setAttribute("position",new jt(n,3)),r.setIndex(new jt(new Uint16Array(i,2+t*6),1)),r.computeVertexNormals();const s=[],a=new fa(r,Cn(e?{rim:.4,gloss:.18}:{color:16760329,rim:.48,gloss:.23,fragment:`
    outgoingLight.g*=.75+.25*smoothstep(.25,1.,outgoingLight.r);
    outgoingLight+=vec3(.15,.026,.003)+edge*vec3(.14,.11,.014);
  `}));a.castShadow=a.receiveShadow=!0,a.frustumCulled=!1;const o=[];function l(E,d,f,x,T){const B=new Fr;return B.name=E,B.position.set(f,x,T),d.add(B),o.push(B),B}const c=l("Hips",a,0,.68,0),u=l("Chest",c,0,.27,0),A=l("Head",u,0,.446,0),h=[-1,1].map(E=>{const d=E<0?".R":".L",f=l("UpperArm"+d,u,E*.291,.217,0),x=l("Elbow"+d,f,E*.244,-.196,-.018),T=l("Thigh"+d,c,E*.158,-.016,0),B=l("Knee"+d,T,0,-.295,.026),C=l("Foot"+d,B,E*.014,-.219,-.035);return{s:E,arm:f,elbow:x,thigh:T,knee:B,foot:C}}),p=[],_=[];for(let E=0;E<n.length;E+=3){const d=Math.abs(n[E]),f=n[E+1],x=n[E]<0?3:8,T=f<.5?0:ct(.306,.403,d)*(1-ct(1.247,1.309,f));if(e){const G=new Ge(T>.5&&f<.882?16728104:1363428);s.push(G.r,G.g,G.b)}const B=1-ct(.58,.807,f),C=ct(1.204,1.37,f),S=ct(.72,1.1,f),g=1-ct(.878,.951,f)*(1-ct(-.096,.095,(d-.535)*.63-(f-.971)*.78)),v=1-ct(.26,.48,f),L=1-ct(.103,.236,f),R=(1-T)*(1-B),F=[[0,R*(1-S)],[1,R*S*(1-C)],[2,R*C],[x,T*(1-g)],[x+1,T*g],[x+2,B*(1-T)*(1-v)],[x+3,B*(1-T)*v*(1-L)],[x+4,B*(1-T)*v*L]].sort((G,Q)=>Q[1]-G[1]);for(const[G,Q]of F.slice(0,4))p.push(G),_.push(Q)}return r.setAttribute("skinIndex",new Zi(p,4)),r.setAttribute("skinWeight",new It(_,4)),e&&r.setAttribute("color",new It(s,3)),a.normalizeSkinWeights(),a.bind(new Ki(o)),{body:a,hips:c,spine:u,head:A,sides:h}}function kh({body:i,hips:e,spine:t,head:n,sides:r}){const s=Oh(n),a=new Zt,o=new Zt,l=new Zt,c=new k,u=new k;let A=0;const{damp:h}=Hi;let p=0,_=0,E=0,d=0,f=0,x=0;function T(B,C,S,g,v,L,R,F){const G=(S-f)/Math.max(.001,C);f=S,x=h(x,Hi.clamp(G*.14,-1,1),15,C),d=h(d,S,23,C),E=h(E,Hi.clamp(L*.074,-1,1),12,C),_=h(_,+g,17,C);const Q=d*(1-v);p+=C*(6.5*Math.sqrt(d)+7.25*d)*(1-v),A+=C*(2.8+3.82*d)*v;const y=Ie(A),H=Ke(A),O=v*(.34+.66*d)*(1-.74*_)*(.83+.064*H),$=(1-d)*(1-v),z=Ie(B*1.92),j=Ie(p),ee=-Ke(p*2-.31),me=1-_,ye=(.061*ee+.012)*Q-.036*Math.abs(x)+v*(.037*y+.017*Ie(B*2.6));e.position.set(-.046*Q*Ke(p),.68+ye,0),e.rotation.set(.023*Q*ee+.72*O,-.154*j*Q*(.4+.6*me),.055*Q*Ke(p)-.095*E),t.scale.set(1+.015*$*z,1+.016*$*z,1+.023*$*z),t.rotation.set(.022+.216*Q-.129*_+.28*O+.079*v+.123*x+.032*Q*ee,.36*Ie(p-.21)*Q*(.21+.79*me)+.011*$*z,-.105*Ke(p-.3)*Q-.164*E+.006*$*z),n.rotation.set(-.076-.14*Q-(O+.11*v)-.09*x+.045*Q*Ie(2*p-.92)+.009*$*Ie(B*1.92+.6),.019*Ie(B*.94)*$-.177*j*Q*me+.24*E,.004*$*z+.064*Q*Ke(p-.44)+.112*E),v>0&&l.copy(e.quaternion).multiply(t.quaternion).invert(),s(C,B,p,Q,E,x,R,F);for(const{s:W,arm:he,elbow:_e,thigh:Se,knee:de,foot:Re}of r){const st=j*W*Q,Ce=Math.max(0,W*Ke(p-.08))*Q,Xe=Math.max(0,W*Ke(p+.36))*Q,Je=Math.max(0,-W*Ke(p))*Q;Se.rotation.x=-.82*st-.65*Ce-.168*Je+v*(.19+W*.32*Ie(A*2)),de.rotation.x=.045+1.34*Xe+.31*Je+v*(.35+.29*W*Ke(A*2)),Re.rotation.x=-.04-.37*Xe+.42*st-.17*Je+.29*v;const Qe=W*Ie(p-.18)*Q;if(he.rotation.set((.88*Qe-.048+.21*Q+.011*$*z)*me-1.053*_-.25*v,-W*(_*.16+Q*me*.14),W*(-.43+.008*$*z+.084*Q*me-.12*_)),_e.rotation.y=_e.rotation.z=0,_e.rotation.x=-.12-(.57*Q+.275*Math.max(0,-Qe))*me-.6*_,v>0){const ht=.5+.5*y,lt=Math.max(0,-y),xt=.11+.28*lt+.08*(1-H);u.set(W*(.38+.52*ht-.27*H),-xt,.19+.78*H).normalize().applyQuaternion(l),a.setFromUnitVectors(c.copy(_e.position).normalize(),u),u.set(W*(.71*y-.13),-.08+.19*lt,.82+.11*H).normalize().applyQuaternion(l),u.applyQuaternion(o.copy(a).invert()),o.setFromUnitVectors(c.set(.147*W,-.232,.088).normalize(),u),he.quaternion.slerp(a,v*me),_e.quaternion.slerp(o,v*me)}}return{wave:j*Q,lift:ye,step:p,turn:E,stroke:A,reach:v*(.23+.14*d)}}return{body:i,animate:T}}const nd="data:application/octet-stream;base64,SQkh2mchnAIZ2soiNQT92mcfIAFA2tIgLQQb22YftwWE2poh1wAu2h8kPAJ62lgkgAXE2i0mpwN+2kAlAQKl2mQfqgKf2i0h0QVe22Ygrf9A27IhCwen28YiAP8P26QkdAb22nIkHwCH29om6wDM28onRQOi28IdggIT27MekwTe204eoQCY3EEhVv473DwmDgdl29YmLwVK3Mon4gA83Xsc9AE/3DAdhwRv3BoehQbf3NMd5v/q238gjgcT3PMj4Afe280kEP8S3YEc9QMa3RAgOghr3cMfQP443WEmxAdE3Xgk2/0T3RYoDQas3I8mF/+63GgougSX3loczwC53bMcxgX43eQddwdW3sMdHv9s3p4g4AhC3SIisghb3gQkXP0d4Lsngf0k3z4quwAw3QEprgKR3uMbPgT83lQhav3z3Qkk4AhA34MoYP4f340pXv/p37objgJA30kczwXu34skMgm53pUmPAg43lsojAYM3+ApAwSs3/cqSQHt31IdLv/E3yodLQcH39ceYQi531Yf4f1s4C8iJv2d37kqOwIb4LAb0gMW4RIdnv/537UiYQli4OwlywgO4aEmB/0O4EYoDAcp4HIqdv6v4Qoc+gGu4C8c9wDv4Fwc8wUO4hMdlwYG4q4ei/7H4MEgLQkJ4pEgvf0D4ookYQrd4NopRQWr4QUrBP0d4LUqWgMV4cksD//w4QwcSwSt4mEd8f/y4aQiYgoH4bImbwiv4QIm6fyi4ogncwdz4nQqW/yV4QUrSwS74nYtOfxg4TEsyv0y4R4t+gBG4nYvnv/24WUfdQiJ4TYe7gdq4lMh7Anj4lUkPf1b4y0mzvyr4+Ip0vtY41EtowPi4TEtXwIC44gcPQL947UfM//r4pgfSwj+43wj9P0044AmKAkl5AEoLgat4nspsAU35D0t7fqV43Uv/Pvn4t4vBwED5CUwTALd4oEv//zB42sxZ//b4k0wUf5l4wgdMAXf43wffAfV4+Qgbwlf4zEjiwrH5N8ky/334pol/Qk85Bsn2gae4/4nPfyv44osJAR55O8uBPu15E8eqAFp5K4daANT5CwekAVZ5LQeaADP5D0h/QgV5DgiKQq849MkPQps5DQm4wge5P4pVgUB5X8sbwQN5ZcwpvsR5EAxaf384yIx/gAN5Q8fAAUz5X4ggQC25AQg0gZ15BIkGQpI5WojG/9K5Y4lRghX5ewlNwb95UkoUfxJ5cksdfqt5VkgWQSi5dEfVwOU5VMh8gWJ5cohSgjU5VchpwGA5RgjGAlz5Wsk/wje5R4kpwU05SsoaQVi5Zgpj/t45i4uOfoe5igwdQME5sQjsgeC5mIkIAM+5iUkIQRY5vokTP/w5RMn6gSk5n4m/AP05aErlQT95pIqAvtP5lIsS/rM5o0zpv/E5sEkTAEO6KwnXP6m5sMqegTx58crjPrh52Ayx/vW5s8yrwEY5w8zF/0y5lEk5v/35nMleQLk5zMpgwNz6AYqz/uR588tNASm5sovovoi59onLv2l6MotWfqT6GcvbPoD6H4xfwNg5zMyvQJH65s2iAKp6NYn2//J6EUobgFg6I0olwI56bYq+gK+6ZArdPva50Ur+APY6VcvJgTf5n0zbv5A6pst3fob6V4t8AMh6scvl/p76EUw+QMS6fIwvvpX6Q81GP0e79A68v1C6qopAP+66f4p2wFt6m4raQIZ6nkqsPzv6t4tmgNM6yAvz/q/64Yxh/rW610tw/tS6wQt/QIf67ExcwSF6z8zyPpQ63M1gQMB6yZJh//86qJJdgP46qZK7fy56l5LxP+e6qpQ0QCq6htNDwP76h1OEAa16jhO1P3y6gZPyPvY6gRR1QRZ64lUmQXz6p1TKQPg6vlSI/566gQqOwCH7MsxpQSr6lAzFASb7Ok1bfv85nIzyACG6/JGQQN+6/pG1/5066xIlPuB6yBIrAVK64hKqwaK63xLsvl962pQgPl765ZR6QcO7LNV+/k16xhTuvuH68xVrvwD7OhXbAPs64xXjf1i7BtZ/f8764xVnAGd7O8rEf+m7BssbwD56gYvDgQD7bczxAQw7LM3NP0Q70A7rgCJ7PZDEgAE7EhF0wJA7OJFPgY17D9G9/oY7MpH8AdW7MtJ7ffJ619MAAlh7MBNGveV7HlPBAsi7EJSpgn267VT+PgK7LpVkgci7EdXGAaQ7Dgsyv3v6w0scwF87BMtVwIo7ZwuYgM57k0wGQT67P81NwSY7RFCXQN27K5Ejfw77eBDsvpG7QJFzQjH7IVHBPhz7FFJ1AlX7XBKsPWp7JpMDgs67Y9Od/Wc7GBS8/ZZ7MxUOgkQ7ZdXqvgq7VtaO/257KpZdAP37TMzd/pe7No2LfzE7dFBI/4Q7atD1wUz7chEafma7WZHWQsq7qFGzvVb7W1KBAzH7XBRx/T+7ONSXgsr7bZVD/cu7TVXsAkh7s5Zf/gq7cJZNga17ZFbyP+e7Vpb+AKl7Mks9fzE7XUxmQTb7WIxrvoD7pg1yQSQ7oVB4/qe7l1BmgZ67tRCqvj77S9FJ/eE7pxIcfTx7mpKOw7U7dhMFQ0P7lhQbw3x7TVVPwxN7u5XXvYP7RJZifoX7k5bhwZG7ppbSvv77gldCP0r76otev/G76UuxQET75UzDwWB75A56wPV7nQ5gfwJ7zxAT/3h7iVA7gCy74c/2wS/7+NA5fg578FCgApy75BDBvaW7iJFkAuF7zFNIQ+L7oJRtvNq7mVTfg1q76xTEPMJ7jdVRPWN77lWzg247ohYnQvq7WhZOAlF7x1amPa971NcjPj27i9dxQMo74tdqf9k7xouKv6c79QuCP0A8M4vJgPn7oIwOvsu8UE0i/rs71A1cvpA7ss1yvrp79I6BP0I75M6WQLz75o/evvN7ihC1QgX7zBHeQ3P7yVG0/Pw7hJKhvNg8HFL1/Hq7j9NMfN8751RBA8k8IRXm/Me7wJbzQmF77Nc0we78BVe+/mE8IheHfy38KAuo/4S8GAuwwDV8Agvxf2I8ZYvSP148NU5s/vR79A78v8v8LE7wgFA71c7Bv/r8Gw8uf4Y8dM9OAI68YY/ZfgC8I9AyAjj8ItI7vFI8DRQ0fHW8IRVLPI48IJYmg3G8E1bFQwc8HRelQP58H0u+P8E8uQwM/xl8Kowxfs28WsynwRo8kc3XvqF8Wk4rvqk8dc5WftN8HE5hAS58Fk79wLT8HI8LAEY8bk7uAIY8Qk94QA08W0+cvvj8UtAdQu08HJBXPZt8OVDNg258IdDa/QN8VpGhPJY8D9INQ+98H5PSBC38ChUzA+c8cRZdfMR8NxZNfVj8cFcdfZo8I9c/Qmw8MtdPQiY8btfE/7p8E5fdQCn8e0C5v+N8cICigQ28TkExQBe8YADFgaI8YAEL/4e8fQEfwUg8WgGov8j8TYHcgU38RAImACQ8e4IWwWa8X4IUf6M8SEIzwfF8Z4uEgG98X4uWv+V8R0v8QGS8b8vxwJr8cUwrAMX8mAyUvtj84c0rfru7z01SgUc8fA3XQVz8Xg52QSz8iU7Dfxv8b47Gf2/8Vw8uQL78Wk8M/1I8Qk9k/5A8n48VwOY8bU92Pz28Os9HP+78Qc9xQKi8gM+NPkg8e4+tAcw8rFD6PL18DFGCg9m8sFH+vBX8sRKafCq8hVOA/Cx8bhS3PAt8vZXtw/x8NNe8QVG8uoB3f8P8pgCKQig8cQDOggc8hEDmf0B8mcE1wkX8hEFd/xT8pIGlAqu8S0HSv1/8ZgGcQh98pYHw/uq8lMInQoe8rgJsAZz8n4J7Ajh8ekJc/+D8osJ0/zd8fcJygHf8f0f3/8S8vofQf428lIgggLe8TshQACh8ookOwMy8qUhFf6W8kElZv5r8hol7gFl8n4ln/838qQodAI18uUogP9k8hEtkP9p8qQt1wFE8rItqf948qYu9P1g8vUu1AJk8oQvO/158kMxTQTn8rk4ufqH8ZM9WANc8gY9LgSt8vs8EfxG8gg/AgpD8uNBL/R38QBC2Qwa8R9LaxB08zdT2hHJ8vtSMPCH8lpXdPFa805aYvK+8T9aBg7S8jJcQvSi8n9dyAs+8lVfxQdl8kxg3wN58ncBpAGM8nEB/wWM85QBJ/0h8/sC1vuj8tkCDgot894E+Poy85sJJQrK8qYKnASW8pYLcAAH8wIMsf4W82ANGwAy8ysNmgES8/oQ8v/v8rgQGQGg8m4aRgAG8p4fNgHC8p8aB/8U84kfEPwc8wkh4vsY8zAktAT/8iwl6fyv8lAnnQSk8lMpRf1F8ngqygK88nAuuQPT8qstlP088+0uuPxt87cw7fsU89gzcgUP8pYzHwWs8dw3jwWv9H86i/t88iM7BwRH87g7Jvyy8sk7xQN382E+Q/f08tM/pfXv8+JCH/Lq8iNFGRDv85FKhe8j8tVPVhGg8lVV8xBt8+NcQA0y8kpe/gk98s5emvh+8ihgSvxF8zQBBP8C9JAA3gDx89AAtgff8qoBcAgy9CgBcAmp8zkCyAo689EDiws584EFzwtx9BsG3vne8+0GUQw+8zYHx/pV8wQIngvr85MJBwtA87YKIgeG8zUJP/vu8loL+AKb86ELJASJ8+wLbP2e80gN6QLo8zwQTwSc8xIOaf4Z80oRjgKm84wUhv4p89QU7/8Z87QUDAG28n4bzQFO8+4UdAKM888apwMq84Mbjf3I8x4brfzJ8igg5AOS8/wlWAaZ8+gkrvt083EodfvW8sUpOgX481AsEgdz86Qt7gUG814wbgTU81gzrwVV8yYyavtA9Dc4jQWN82I6sAQ582M8Fvxw82Q8wQRQ8tg9bgd08wA+uwmP8nNI/xCR9NpHtu9j8yBL7hG6899VOPDD8jddbPW987lgfAbj8sBgugDz84wAVQWI9OcBtPvR9O0BVQsA9IIDDwxJ9LcDZ/rq9NkISwyf9B0JYPpK9NYKAwk69FQLMQYP9J8MHP0L9F0MGASg87gR5QOl9GUUFf3e8xQVvQOP9DYccPtF87scpwPK8zIgeAUB9HIjWQa+9F0kH/qM9Iom7AfV818oIAeY9Hgn5vnw890vnPun8+UrVvvr88MxsAVn9CAyEvvN9Dw0VwY59N41/AVm9UI3mfo29Ag7nwTU9L07Wvt29Fc8zvr59II8Owhu9Kg+4gvN9NE+P/U29M5AivMP83NFUvEq9WZJlBLn86JPWxLy9BxR4e5k9eVYdvBP8xZbug609FFeBvUQ9PBfYQlv9JBhaAMF9F1hoP4c9WEAFP9L9SIA9ANZ9ecA5vzw9NICOAz+9N4CgfrR9HYHuPk49YYKdApb9HENIQQX9UoMBPyQ9HUOBf2b9DQRSAWc9C8RIv3A9BUV3ARh9JAarQRF9TcabfvU9BgfQwbR9LEfIPpk9MsqK/oi9aMra/lw9J4xhAZI9Yszgfqs9GY1efqu9Is/Pw0Z9AhBSA7R8mpDIQ8Z9GhGVhF89e9Dq/Bb9U9Nru5I9bVUfhJA9JRXMhHQ9DZaQhBp9etbbg+M9SZefw2t9RZhGfmB85hgNPti9rQCNPr59KEE7AxR9iMFUfnY9ZsJHfpo9rsL6gbg9MILzAVE9dkNGAUG9hkPCPz99QgUGvxn9XQZeQXb9cUk8gg69QApzggs9eouIgjn9PkwmfpK9iIz1vmb9XA5TgU59qE5Pfts9f06avtx9QU7UwU39MQ70gTi9rQ7Ovmm9Qs9W/c/9SVEAxF79v9Fbe9P9TNcffL89sdfaPU69JpfZ/dL9nVi+/++9goAfwBj9VwAuAcG9ksB6Qqj9tQGRA0P9V8H5wxo9tMHVvkc9kMMZ/uy9bgMaQU09tAPMAYW9nARUAbe9v0Y4fpH9eAc8AWl9iEcJPoa9fgj+Af09fkjDvkk9iMpafj79vkvcgkq9hUzCAi19Qw11wZu9cY2KAZR9tI1N/px9hk6yAUV9k1Jwe4m+I5IN+6P9dFMFhMS9mhRPRNh9iBfzgzA9LdfoQrI9bNhIfvo9TViCf5j91gA0v3I9gAAcAVc9o8BVvt89jED2QxN9/UEUQ149jII/Qyx9m4JTAzT9fIJowto9icLcAm39zoM+fr29nUMHwYj9ywUnPsn9gwV5AXI9s0c2gYp9l4faAcM9oQfWPmh95QiLfgZ960m2/e29lwud/j99dEwePk297gy9Qis9ts4DQZP9+s4rvoK9wY61/q392A7iAgo9rM7jwcW9vs8kwqb9vk+4/Pc9gNA+Q5Z9p5Aa/J39YRBhQ/l9dVGTxKM9wtM/O0E9XdUQO/W9hpXgRLR9thZYRHh999blRD69phe5/ML9ihhxwh+9zwA/AeG9rMAqQnj+D0Buvvw+EECefrW9uoB3AvT+FAMYgZe98wQvgZh94wPk/v39t0YNwa+95AaS/qn9oYrzQlL97Q29Plj+MY4qAf+9ss6c/pi+MQ9d/Tc9gpCJfHU90tBbRDn9wNQ1O2p91tUZxPt9npTXe45+GVWle6+9npXXe9W93lbD/Ef991dow7A9w1e7vKw+KRfTg1w949gSQvU+Bpi7vgh9j1iKwR8+QgAagVN94MDqPkE+r0Du/ly+WUHNQ179zsJpPmE+GkKNgvg99ILCwdS91MN9wWp+FIOXPvD+OMQd/v69zoVZwaq92Mamwbx9+YgLgku+Ckfkvgc9/AjsAli90MnUQpe+Pop0wpf+P0qL/eY+Rgv3AqV944wSPjv+ck/0fHh+A9HTROm96JJfhO499pMyxPX9xpZnO/09+xgtfZ/+I5h8gn29hxi0wZJ+AsFNvkM+XkHLvni+HoJSgyu+HYQ3wbu9ysS2Aab+DcUafvB+FEYvPqi+BYYcQaQ+OEbtPlv+IIcZQdw+bohm/fQ+Fcm/vY1+RUvRfdL+AoziQl8+Oozfvic+dY43vhJ+L05oQeV+SI6tPjj9106ogek+LM7xvec9ws97PVu96Y9mQzV91BEExKI+atNc+0H+QRZcBJk+WZiOQhZ+J1iPPtv+fdi5QUS+OBifP33+AgABQCQ+mYA4Qeb+Z4AVAkb+YcBZws8+qcBZPuQ+fML//pH+T0NCwbs+asQovvp+bUbVgfh+d4bmvlT+owgLgr2+GgjkAqV+hEseQuf+Vo4lgiD+AI7wPiK+Lo+QfN1+jM/dw/u+MJCCvAU+RZF+e6c+XBU2BPa+o9XX+5g+TFbQvBi+U5d9w99+RddivGg+mgA0f6l+bIADP1E+1ICHfuv+iwCyAtt+SUEIw1i+qYEnvlX+kEFHQ3B+bsIswwb+rMIqfn9+R4Lbgn++bcL0QbS+mYMtAXQ+Z4NffsV+soPiQbk+QISuwbu+VAUjvuS+S8VYAaD+ZYZpgYB+sUdggjr+vgeIvh++vYjOQul+jQlh/aF+c8nSgsV+3wyNPex+YQyRQot+7g6l/eb+bY7ZgrF+FU+HA76+G9CeRGF+YNHI+6u+qJKa+0/+jZNXBSw+FZR/hPS+h9XcRNV+x5i/Ql4+iAAIAId+z0BKgri+eQCngxW+/MGswxk+30Gzfl6+9oIUfpF+64NLPxe+80WsPsE+loY2Po3+0Qf0Akd+qYoePb8+SArmfYf+wkvr/Za+/Q1gPeF+m057Ah2+vI83PQu/GBBPvAg+zhExhJE+oRJEBRe/HRUd+0A+fBT3+02+h1fcw7z+v9gHQwb++FhPfcW+11jbfzb+Wtj0v9M+UhjBQP4+54AugCr+wIBp/1c+00EoQxh+6MIOQzR+hQKMAsT+6ELOwZI+90Lu/vF+lENjQUM+ycRZwY9+wwVzgVX+v0WLQbq+g4ZTQbP+qoaLfrJ+y0d+/gt/AEnC/am+3A4awl1+tw2/fc2+0I5Fvh1+2U6sQmz+gs77gk4+8Q7fvb0+XA85Au1+8Y9Ow5D+xFHthNP/H9GAO7f/MRPqBSC++xQMO2D+x1cSxGv+8JdovH6+25ehA9n+/te1vIP/n1fpg5P+iNgc/TK+3oAXAX++/4AfQj/+y8C9wqO/CIDg/sw/JED3gsM/FMEgvpV/IYJtgq0+8kK/gh7/AsLoQU6/CoMrvzb+3EPlQWS/IUNS/3F+0YUW/wA/BQXZQX8+3oYg/tF/LUauQao/cka2/pv+8QbfgfK/KogzArx/esg7vZQ/AQjawvB+68ivPa1+4Yo4wth/FgrE/az/b863vYc/KY+dPKk+9VEnO4q/PdbOvC8+whjT/rZ/BoBZgDF/PwBFf1Y/T8FovuB/PIG8gvZ/CkH9fq2/AQJYvuS/JYK6Qcu/UsLpAMB/MgLHgXl/MoLZP38+1cNugTj/EANmQOg/AgQLf1U/WQU9/20/HISHQV7/DkV5gQw/SwXXQR8/A8ZsQWV/N0ZGvuJ/YUcd/nZ/f8eyfeJ/ZIlAQxS/RwjY/bC/B0wdwtQ+ycy0woN/So5fPdk/U9MCe2c/hJRAe11+9dSVxQu/TBXqhOO/PdZlhLv+yhaRO8l/X5gRg3i/PdgJPVW/g5i+fbY+xxjKwfc+7RjqAE0/VgBGAab/eEBCADx/IoDBwu0/T0Ek/xF/aAJAwn2/dcJ2ANx/eUMMgJh/HAMWwRm/TkN3P4p/ecPbQSL/PUQWgWl/RYRf/6e/CcXcPyF/fIYUPwH/KgcOwjR/p4cmgjz/mck7Av2/a0qIQxY/eoxtvaM/sA21vYQ/tQ74PVL/aRIdO1O/ClKYhTA/aZXHu6f/c1brRFi/btiwPg9/mBjogbv/SAD9P0I/kUCKAHt/S4CRwZf/joD4AZJ/SUC4whK/Q8DOApC/mAEmwiH/t0Epv7u/b8G1Qlg/c0E2Aox/noGKv2A/pgHNf4h/lUIWQhG/TAInQo9/ukInwbC/YYIqfyc/fUJNgad/XsLy/7b/VcLegCv/TkLOgK0/QYNoQAD/uwPtwI2/sARXQIe/u4Qmf/B/XERuwMq/vgUTQEI/roUuf+Y/dEWv/2r/XgVLgM0/qgWHP+F/s4Ydf3O/TQZ8QQ8/xQacPzO/pYowPVL/pstEPYZAB85Hvdy/MA5sQkC/OJAFxFu/WJUTxT4/ZZfMvNr/2ti+AnS/bZjZATH/L5jkf6X/pgDawGP/uIEmwfE/vEEtgTQ/poGsACx/kgHMQac/qsI+gA1/pAJzP5X/v0QKAFe/kcWpABE/icXngK4/qUYYQPl/g8YYf8A/0oajAXq/mYbl/qM/U4exwmB/0sg3ArV/hIicAvU/t4k/PVAAIQxhPZX/os2ZQqU/tU4K/dq/VQ74Qoy/lZCJBJJ/W9H/xM7/91ab+/u/vQXZQGV/7cYOwF6/28ZzQOD/xkZbv7rAR8m4vXm/b842Al1Ac86svaI/SE9B/RP/rs+gw+EAPI/mhBL/oZEJhOBAOxGwu2iAGpW8hN1/mNhBQzZ/uBjfwI0APYYfAEyAIUZ6P0tAPgY8v8tAIoZqAN+ALgalvvu/U0bHQfMACUezAkM/xApNwyP/kwwlQugAMQ49gnKAOY5D/eM/6o6dApX/6U7egti/i09zQ1HAiQ9APTg/vI/G/Hd/i1EpO7zAS5TLe2K/h9erfGpAppgLQ1gAmZjcwYp/5djAfw9Adtj4f7NAEsYygDVAJIYBP/WAPEYKgNbAUcZC/3BAJkaDgYiAVccXQgQAYMfdvflATAs9PVWAUsqKwy9ASY9vQ25AuE+lw/R/uVBx+/bAdxJN+2FAblN+OzpAupUNBQPA/JXahMNAnJb6RHr/3pdlBCHAR5iHffLAS1jF/qUAeBipAg6AVkFOQBLAXQE8QWHAegE3gdPATgGHP9EAesGyAVBAaMHy/9/AZcISwNyARIXZwBSAkMaSvt2ATEcxfnpANYdZfi5AcUimgvLALIiWfaaAtco1/V8AaQxWgseAZw4AApUAZA20/ZLAIY+VvLIAtlCUu/A/hVMrRTGAAFWpO1qAOJg1fQbAhUCGAFiAdQD/AD7AbQDAAnVAVIEn/3/AQ4HlQlfAtUF/vvFAUAHSf2hATEHRAiNAUUIqwaWAYcJgwAOAmcJ6QYSAkEKwwJSAj0NAwDkAR4QZAKpAbIQ/wDTAaMT8QHcAdUUYwAmAt4UGf/eAXEVxAFTAv8WvP2SAV0XEP9mAasXQALkAp4dr/iDAi4h4/bhAe8lEQz9ALE5DArdAylAjhBoAhxBUPCVA59FQu65AftFqhMJBMxLLu10AKFRsRQHAu9YlO5dAQ1dzfCTAxhhZfX4Ac5jTgPsAjoB6QDPAkwB8wOvAu8Bnv4MAiQCagU4AsUCGP6mAQEDeAbqAjcDFvyoAocDZArCAgQHAAsYA9MGAvtrAvsIRgnrAt8Iu/vkAf4I0v3DAvQK7AOBAjwKVQWaAgIMfQKrAtwLSv5IAscLuv9FAtoL8gCDAj4NZwIFA4UN3/2BArMP0AP3AcoQcP8YAq8RZwNvAvQQV/6XAi0VtAMZAqAWEgOLAg4YcARZAusXI/3WAagZIwUDAzoZtPvVAqwbegeGA8se5gmAAmcgywpuBK0lRPb0AVkvsguqA5I2P/cMBOM4vvd0AlU6HAq1AdM71fUZBOdBuhGkAnNHABSyAJtJcxTgAXBMrBTiA6RW8+3bADdZCRMgA8hc9hC6Akdf0A5yA95h5AraAoUBhgf2ApACGAqhAvAE3ApgA0sEB/u7A1AIq/oYAy0KgQidA58Jegp+AxQLYQVMA9YMvAOzAl8RgwSSA/EQ8vyoA1MU0vzEArkU1f27A08WZfzOAkobVPq1A/Eij/aKA3Yn/AuxA6QqDfYMA0wyyfaSA3A2HwpQBLA5xvfVAlU72woZBXc7Afe1BNY86AwyA8g/WPGdBDlC2u/CAiZDhxImBQ5FDRM8AsFRnRSGA1xaTe9xA7tct/CaA3deK/L/AcJfYPOmA6Zjsv3WA6sA1AWRAxIBBP9+BNcA8/2wA+4BQQpeBMUC+/qcA/sD4wtnBHIEjAxeBFcEO/paBIEG+/kkAzQILQtLBMcKBAnXBJcLRAatA9QLl/xHBNwNfvybAxQQWwXDAzASkQW6A68VCgW6BOwWmvtpA3oYWAWVBGcZ3frhAvwZ7QW5A8kawgYcBFkccfkIBSkeDQnnBIceUviVBFguhPYFBQc9lPTHBdZDPe8mBTlI6xMvBGJLeBTLA2JPmRRYBDpQJ+0DA4VUbu2MBHRfWPNqBRZh2Qs7BUJicQlRBHYAZAFdBPIA7AjfA8wBgfwWBZcB8grbA/sGNQxyBEAIRgwtBZkHovmFBDIJvwsqBY8JUfoeBbMLa/ufA7gLwARcBG0MEgVKBUgO4PvgBGwQSwb0BMMT/fsfBVEV8wXwBb8ZqAZiBY0gPwqZBDkkeQukA4Eq8gvuA3owTgt/Bcoyb/cjBLo4ZgmXBA46bAnnA7s6QvfVBAk7EQrJAxVIpe3FBalY2u7oBe5awBE7BD5i3Pe5BQ9jWwYpBY1jGgOwBdoA4PyaBQsCBPuFBcsD2vlEBdUH2wz+BXkMBwaDBEMNIAVKBqsR0QYHBZcSTgbZBXkaKfpQBcwcEwi2BTIfI/hnBsghj/fABYMpiwuJBZM27/dyBnE5bgjVBrg6n/i4BQA+Lw6BBptGZO6BBo9U4e3DBNRZfhLsBAlfvA4/Be9iXfofBhcASQAVBnAAqAjRBO4CMgxvBnAFSPk6BSUKJAt1BncLzvpnBk4N+AUNBv0MZPtsBgoUgvsxBR0YIwaAByAYwfrmBW4bRAc+B9AlF/fYBe0oc/afBvAuLPe1BTkyiAp6B8Uw2/dnCA094fUfBqg/vQ+/BGo/0/GaBjpNfe3FBQ1Sbe2xBTFSRBTTBqJX+hLIBUJbHfB+BlxftPP9BvBhVfiNB/ViNP3kBlcCavovBoAEMA0FB1gKUwubBscL9wZHBisLVQkQB2MRfvttBm8VWQZgBowX9PoeB7AaFfq1B4UeQwgvBYkiAQs3Blkk7PZzB3Uq5AoDBqI7ZwqnBvE94PPzB9w/VPLdBtxDORLJBi1J3e1AB0ZOFxRLBpNVpBM4BmZdARAeBuhcRvHZByFhrwoIBZtjIQDdBQsAewQ4ByUAMAfaBl0BKAsZBlACKAxHB4UDr/lqBt4HWPkSCFAMYQaYBnEOePvGB3ER5wbOBwMUdPvUB1wqPfdYBrEu6wroB0kzmfhbCMoz8AiGBs448fjrCBo51vrLCMg7tPjqBsg7aPcHB8hBFRGtB+VBtvA8CO9EYe+rBq1GSxMBB89fMA1JB/thBgkOB3EAkv3fBwQDywzkBiQICQ1DBz8JqPn9BwgM3/ojB9gPwQbfB7YOZ/u+BywVbgYOCAgamQaBCG4cFAfIBy4fkPgQB/sgwQmnB2UjQwoHCCYiFfi5BtYlFwuyCL0vsAkJB0cyDgpyBmk4iwiRCNQ25/kkCLg4OQftB8g5dQchB6Q6iwgkBwU6PflHCKo7FQnYCB4/bPNICXRMeRO/B2dS0RMFCCxWlu5MCE1eeQ6yBgJhLPaEB11iHvpnB+tiCwVPCkUAlAc5CZwAcAnTCQMBRvyEB0oBn/uBCd4ByQtYCXICV/pbCZ8EX/nPBtQGSA3ACIMHJfm2CfYIsfkCB34JTQw7CDoNDgYDCX0OlPv8CBcVPgbnB7MXcAbmCEUah/qhCSAfS/nsCEMjfgksCcUjePgeCZAn7vfTCGQqyfcnCjUy7/kvCc0zXAjzCCM6zPocChY7MvsaCAU97QsnCoRGeO+vCFlRDe7HCVtUwO4KCNdYPRIGCNVbnhDTCB9dU/JSClVgTPd8CbRh8fmHCQMAAQWrCYECYgwxCcUFTg1gCR8LkAlhCdMLCvtKCkkMl/sXCZ0Qngb+CRYRGfwICUoUqfv0CGgnIwr/CCEvX/iUCaQ2VfrCCKc6IgcnCSU+9wwuCQpABA9nCnRBlQ8XCW1DWfDNCFFFRRI8BwFK1xO2CaNJpO4eCtBXzO9nCDhZue9/CsBc2w7nCPJhowfXCTFiGv0ZChpingRqCOViTwGVCQUAugCyCu0CWfrkCVIEKQ0OCpoIwAxxCcEL4gbDCWEM6wWACXgNvwVdCngOLfw6CukQIAZeCkoUS/wgCngZxwVOCtcb+QXDCXEffwdWCqgfh/lFCnAkvQhjCqQmAAnBCdYreQkPCgUt3fj3CaowlAgqCqc0RvpfCj83m/qJCbw46wWwCck5mgV8Ch86a/t1Cgs7dwWVCbk77QfoCgA9GPgzC/w+pgwTClM+FPWCCrxGGxKXCnNLvu4OCaFMG+4cCUJV/hLfCRla+RDACZBa6PDbCGNfyPSHCkZftPWtCUsASP45CksBxwpLC5ME6/kaCmEHJA1XCicHaPlrCs4JwQuGC40JrvrPCrQKJAruCmIN2ARVCh0VmQVZCj8aMPtkCvMgiAc0Cg8kLvkoC1YkCfpTC7EnzPnPCgYpvghfCl0o1PgPC8YrpPlNC9sw0fogCpU0MwdeCp8yOPr9Cj80fgZVCzc1gfoaCyQ35wU7Cn86VQU7DB8+UPelCwtALvSYCapDRhE8C91Hme9cCnJRFBN1C3NRF+8BC+1WyhHQCllctPLQCYBfLwzYCiphjQePChliBgBpC1wAfAaZC/MAnf1rCxoBvQlnCyACVPvAC+AB3grxCroCMwy8C5kDQwzMC8EHGvqTC9EIDAxNC0ELvQcWC7sLzwVwC+IOIP3oCn0SkwWCC3IUQP3MC3waggScC1IdRAXcC4kaV/zNC0kg/QW8C9MfjfqaCxQj0wbrCjUsaggBC+gvuAeCCzwyAft1CiI2agbZDUk4h/rXCmQ5NwXXC9c6uPvaCvo7v/ooC8U7mgWUCpJBIfLbCWBIyhKYC/tUCBIuDFdWUfCIC81dHA20Cl1g3wkFDfFe8wmDDC8BZP68C3IA0gBZDGkDCvu3C1sFnwy+C7IHbQyHCyMMbPwUC3AMBQXdC1wN1QODC5EQFAXuC8UNl/1RDGwUbP6hCw0VeQRdDAYiSPsRDGMlFPueCzomsAc7DCwrA/sZDOIvrfvcCzIy5wUbDA40zQX2C9U17gXjC3Y7kAS2Cxs91ggKDOo88PmGCkY9mwplDKtAjg3EDBRCLfMcCwJEyBC4Cy9MhBK/CnNL3xKwC0tUke8YDTxYlPEfC9ldVPRODexdYfabC5lglfmCCzphuPsvDN5g+wWHDCYCWfxHDPIEevoUDQMHGPvqDL4IZ/teDDAKygmZDJcLY/02DAUM8QO+DEEMYP5hDH0NCAOPDEAOx/5XDAgS/wOCDPAU/gKPDEUbhQN7DHMffvvjDBMlIgWWDMwof/sSDDYrLwe4DGcvefzoDMcwHfxaDKsyKvtkDao0hQXiDK82Yfq1C2E6yQQWDLc75fvxDLk7AwRfDF08AwWQDaw9HQebDeE9Fvq7DdQ+rgmNC6ZE3PDRDAhITREdDX5JR/DRC9JMNu89DdpXLxDjC2xh0v6+Da4BnQTeDJQB5wgXDS8BsQCbDb0B6QZxDMMCNQswDVEEhPsDDW4EfQvPDHYHpgtuDbQIKApoDPQITgsqDWMKQgfaDAULkATeDBoMcgLfDHcN0v/VDKUNkwESDTARcAHBDPUQIwPoDMAUKQHXDMEU9v+3DAMVXAJFDQkb9f75DNIb2AK+DLMaov1xDWcfFv3sDCsgbAQ7DdkghfwGDSAkbQRdDWElH/71DB8lyfx4DBgopAZyDYopmf0mDU0pRAVRDHAuNAbDDKkv0gRQDakv7/xXDYgutP1EDS8vpQOwDDAx7QRiDeMyIPtGDWMy5QTJDV08+fydDZo8qgPLDII88vufDe5DlfIODVhRxxE3DYhUOREXDI1ZHhDfDG1anvICDRtcDPTIDEheUAtDDXxfVvlpDT9gX/yGDAxhVwOkDaAB3QDqDPwAOwXGDT4CuP7pDdgCsgjHDSwDMv3wDRoFjvzuDfYECwqiDfMGowr1DYwHhfyrDYkJaAgaDoIJDQa7DcsJo/1XDb4LEwBIDbwLPgFmDawbbwEYDpofBwB6Da4bMwD5Ddgfsf7xDQMgwgF9DWcgXQPXDXEhIv6zDTojPgKjDVMlOQCRDZYlcwKBDWIpOwTFDQQpcv+rDfssBwHUDSgpFgIKDfwtN/2bDXUtX//uDWEuLQEFDlkuPP95DUIuwgL9DR8v0f3sDYQv5wIQDmQwhfx5DuczrvrKDj05DvssDSM7JgR6Dsk7GP3rDNI8aQVNDqg9qvx0DcA/iwtWDew/zvUODRtDAw+PDmhGKPKqDfREnA+yDVFPPvAfD+RPSvG9DYtTmvDEDApbsA4QDQVdpwweDaNfPAiWDXBg8AF/DucCIgKDDvQD6AezDtgDfACbDS0D8QmADm8EXP50DtsGiQiwDpsGev5xDhMIH/6xDgwIJQYQDkIIGAl8DvYIev9UDlkJLgMgDiQhGwCWDswudAGSDuEuRf65DiAwKwOgDckw8wMED5kxPgQ+D/0xKfs5DwE59QSTDjc6ZQTBDRg7KfwTDls88wIzDgY9cP37Dgk9qf+aDgY98AHUDlc/6fipDRtHNPG7DrlKLPHnDdpKIhHIDdNOXxH+DiZUBxCMDr1Wog9CDp9b5Ay7D/JbFPfjDVVe4vdHDnRfFQZnDtJf1P6SDjAD6gXiDvIEmAHdDqkHywDgDiUF/gXhDuYGBgXfDpAuwv/sD7Eux/1qD3cvkQKfD/MvWvymDnUzCwWaD8U5svuLDsA7+gIGD088c/52D0w8rf8DD7M9GQFcDpc98gMXD/w94/4qDh5CVA3sDidCJPXSD2tEQw16DytFl/OJD6tL8Q/cDnFWLvL6DoBZ2fMbD2FbjPW9DhVdlgpfD2deLPv9D3JeKgJND6YuDwFWD2A1YwU6DuI3jAV2EKY6If1VD2o8ggAJD10/bgicD2NBwQp+D6FA1fcbEehFIPXbDqpGaQ9LEGBIFfNqD55QHxBaENFRgvIYEJxUyfLZEKpWXPQ7EIldVfuUD65eQQSAEO0tI/95EAA6kwMWD0w8nAFpD0Y+QQFsEIM/+f3HD0g/JwYRENM/tvp1EDNDdwviDw5JLg+LEDFPGg81ENRSLg80DwRZ9Q2MEMFYLvWrEOdZT/amD+ZcV/i5DzpdlAgHEJld0wYNEFZesv7CENktgwAeERYv/ALqEbgxqgRuEcs3UATiEBs7mv7AEPA/RgTqEUtCFQclEbBBGgiOEZND5gm+EEJCwfdQENtDdPUMElxIXPXyEKZI7g24EANL/fIjEY5NPPPSEMZVwQ05ENtZIQzXEUJZ8QmoEGBbuglTEXRcM/z7ECw72QBiEXpAbgD4EZhBEP0BEoJEsvcKEQdGwAx6ElhLegz3EMxLhA59EbBSvw0zEZlXXAyBEYZamviREZpbCwc3EdlbH/oEEv1bH/86EQRdMQMTEmZbUwUPE+YsvwFSEKIu2QGqE98skfwIEWgw9wObDTw3Y/oFE1g0tvqdEXg4CfxyESpCh/nbEmpHO/cGEnVIZwwREu9KqvSaEXVO5A2AEg9QDPXfEfBTtvSpEiBWvwr7EeFXz/a3EphZAwe3Er80twS6FF03ZwGdEkZDTPt6ExVEjv6DEidChAImE3lDygPMEutEdwjGEsZEVvmSEkJGSQqRE4ZLMPflEnZTcguZEs5VpvbyEsNXzgjhEuVXy/iwEs1Z7/pzE2VZ9/6qEuda5AKCE/0rdgAYFB4tAPx8FOItVftJE2kytgTFEkI4x/yzE0xFiQWSE3FFS/vkE3ZHEvoRE7NHLwqqEzFJNPh4Ew1KUwqjE6JMcAq5ExZQVvexEkhQTwyxE/VPZQp2E+VSN/eZE6xV0AiYEwVWEfm6E8xX8gXZEjxa9fxBE6RZ9wOBEy4sxP2YFWMrYAJjFEotDAMlFdAuzvrLFR8vHwRYF1wx+fpHFC1Gp/7XEyFHfQeDFAJIYPyhFFtK0vqOFHFNqvlQFEdRnghiFONSu/ksFJlSyghEFNtWLwTRE3xXuvtZFOJWlv4yFJRXYAFLFGdVlQZqE+wrF/9JFCI2WQPTEJo6hwLxFNQ2cf1HFGpGSQRqFAVJ8QbuFL5IrwL4FCRJo/5uFE9MTAgQFVxMjQUlFWlMv/znFExRW/v4FFZRFAYqFY9RP/0BFRlUHwMHFRlUn/+FFGFVV/ziFA0rFwEnFQsutQPFFusvIwS8F0Yyi/scFw40bPxXFUxMw/87FWZLNANVFedQE/9bFYhPGQOeFc0psP+4FHs09QNTFnYpu/1nFhcro/v+FyosavoQFvMvkvpbEek65f9VF80n/v/EFq0px/zdFpspWgL+FucrmQMsGLcqE/t7F9ItGgReF6cw8AMQGeUyrQEFFU42hwIZF2YoMwEKGF8nYALzFyspVwOhGGcn1P1YGG0tLvrwGH8yZvw5GWQzXwBUGQcl+v8XGTolcwKmF8Ynxv6wGCEqIwQuGHgxagN0GF4yvwJDGX4zJ/+ZGZ0jtQIAGTElIAExGVEmqwMOGsIo8gRdGYYuGwQ3GUQvZvoOGWcz9P06GlsgpAO8GaUj7gAQGqwiyAdaGmMjsP9XGrAhrwWxGfQjvgMiGrwjyAX2GeYk8v46Gr0kEQjoGdQkrwRvGtgmYAUmGfgn5vyYGRMndAQZGksoUfyKGboq7fq5GsgtafrTGhIvwPqCGoQw/wILG2wwkPu7Gn8xe/z9G30xHABLGrgg0AHbGkcfDAULG0AgIQDpGj8hgQjtGmwgeQYvGhIjjQj/Gm0kTP76GmokiglXGiMlLQbzGvAm+QUJG10mrgYSG/wlUwgaG54odgWvGQsrkwQwG7wo9vtkGysxuAFaG/YdiQMlHHEdJgU0G4keiwEkHIQfjgdXG5YhawnuGhsjoQmYG3ElmQkPHIkp2PvWGtErpQSpGvormvo2HK8sIQQsHHIsPvsBHOwuX/vYG5ExBv4hHIke6f/oG5wg9gg2HM0gnP7gG3wjDv4UHOchEwpkHA0kfArSHDkkYP0DHG8lNP3eHGUmVwm9HJEl+Qn+G6YmdQgHHFAn2gbnG+4orAXZHB4tvvvsG0Uv+AIEHWAvqPykHDkwbQGRHJwwUf3lHBcd3wD5G1YdUAIwHV8c7gNYHOwdRAbXHA4f8/4uHXEfLAjmHXQgyf14HbsnMQd5HagpoAWzHB8qTQUPHsAqrgRKHRoucfxqHQYwJP96HVYcJgK9HcUdQgfKHTIe8v6VHUYh6QkuHcUijgpyHsYhXP3EHdUl6vxBHTgqLPwqHjsr5PzNHRwvXv5AHQMwWwBUHhwdvv8jHrMfpwjZHdAlvAlxHXEt8AJcHkIt3AHLHvwbrgEmHmwcowX+HpQeWf4cHoMiTgpJHjEkVwq4Hqom9/zgH6cnff2BHlQsqv26HuMskv77Ht4sqf+zHk4tzwBKH7Yb0QNkH2UcIgZRHwYe6gc0IIwfz/0/HlAn4QeBHp8ppAUjH8cqCAQ/IJ8q/AJPIOwqyAEIIIEcRwAIIKEd8/59ILEeWAhBH9UgMAmsH+4hMv3qH24iYQkIIMsjWQl7IdMiT/3/Hx8lCgk9H3cmjAg8IHUo3wZoIL4oOP4DIfIpUADkIP8bdQEgIfgc1QZbIWYej/5KIQAgxf1LIs4ku/2/IBUpzf5JIMcp2ARcIlwcngEiIdcbHQTFIUodl/9QIcYfrwh0IaQhFAnjIJQpdv8FIjcpgQR8IkYcAwQbIq0dLwfLIroe8f6kIlMgIf7tIYYjeP3cIUAk4ghDIkomOv5CIQEn9wdDI6YmH/8mIlooQQY4IQkqPgFfIk0pwwLeIV4ccQWpIkMgbAhcIxUiO/4bIxUjhggSI/Yl0AfZISAmTghaI8ocngJyIwwd4AR2I78dYQBzIpMevwcEJAkfxv8RJAwgNv9aI2QhRgiEI3skZf7kI9AkpgcEI54niwaFI6UnaABcI1IoywTfI/knxAEVJKkdrwGZJAIe5QJkI/kdiwYXJOIfPwceJGgmhQaAJFMmcAAVJOon9wLNJBIfoQVdJVsfkwLaJEkf4QBWJQsiYACzJLIhHweNJLIiMf+vJPEkzf+oJNAjHgfiJFclIwarJN8m4gSmJDMeXgSBJXAhlwVmJXIj+gWGJXkkUwFfJcQlZgQ9JQUmFwKzJaYgNwTUJZQhBwLoJd0iVQTeJfAj7AIAAAEABgAAAAIACgADAAoAFAADABQABAAFAAIAAAAAAAoAAwALAAMABAAAAAMAAQABAAMACwAGAAUAAAAHAAEACwAQAAUABgAJABAABgAHAAYAAQAIAAYABwAJAAYACAATAAoAAgAKABMAFAALAAQAHgAMAAIABQANAAsAHgAQAA4ADAAFABAADAANAAcACwAPAAcADQANAB8ADwARABAACQAHABgACAAHAA8AGAAIABEACQARAAgAEgASAAgAGAATABsAFAAUABsAHAACABUAEwAUABwABAAMABUAAgAEABwAHgAMAA4AFgANAB4AHwAQACAADgAfABcADwARACAAEAARACcAIAAXABgADwAmABgAFwARABIAGQASABgAKAATABoAGwAbABoAIQAVAB0AGgAVABoAEwAjAB0ADAAMAB0AFQAcACIAHgAMABYAIwAOACUAFgAuAB8AHgAgACUADgAlACAAJwAkABcAHwAZACcAEQAmACgAGAAyABkAEgAyABIAKAAqABsAIQAqABwAGwAiABwAKwAeACIALgA1AB8ALgA1ACQAHwAkACYAFwA8ACYAJAAxABkAMgAhABoAMwAqACEAMwAsACkAHQAdACkAGgAcACoAKwAsAB0AIwBBACIAKwAtACIAQQAtAC4AIgAWAC8AIwAlAC8AFgA7ACQANQAnADAAJQA3ACcAGQAyAEQAMQAoAD0AMgA9ACgAJgBWADIAPQApADMAGgAzADkAKgA5ACsAKgBCACwAIwA0AEIAIwA0ACMALwBHAC4ALQBHADUALgA6ADsANQAvACUAMAA7ADwAJAAwACcANgA2ACcANwAZADEANwA9ACYAPAApADgAMwA4AEUAMwBFADkAMwApACwAPwBAACsAOQBBACsAQABCAD8ALABRAC0AQQBRAEcALQA6ADUARwA8ADsASgAxAEQAPgBEADIAVgBNADgAKQA/AE0AKQBOAEAAOQBlAEEAQABDAEIANAAvAEMANAAvAEkAQwAwAEkALwA7ADoASAA3AEsANgBUADwASgBUAD0APABFAE4AOQBGAE0APwBBAGUAUQBmAEcAUQBTADoARwA7AEgAWwBKADsAWwBLAFUANgA2AFUAMABfAFYAPQBfAD0AVAA3AFcASwAxAFcANwBEAGIAPgBEAFYAawBNAEwAOAA4AEwARQBMAFgARQBFAFgATgBPAGUAQABOAE8AQABGAD8AUABCAFAAPwBSAFAAQgBkAFEAZQBCAEMAUgBaAEcAZgBHAFoAUwBJAFwAQwBTAEgAOgAwAF4ASQBKAFsAXQBKAF0AcgBVAF4AMABUAEoAcgBhAFUASwBLAFcAYQAxAGIAVwAxAD4AYgBEAGsAYgBNAEYAWQBNAFkATABYAE8ATgBQAFkARgBRAGQAZgBDAGcAUgBcAGcAQwBTAFsASABqAGsAVgBqAFYAXwBVAGEAYABXAGIAYwBMAFkAbABMAGwAWABYAHoATwBlAG4AZABmAGQAbgB9AFMAWgBcAGgAZwB/AFsAUwBbAH8AcABJAGgAXABJAIEAaABwAF0AWwBeAIEASQBeAGkAgQByAF8AVABfAHIAggBeAFUAYAB3AGAAYQBXAHcAYQB5AHcAVwBXAGMAeQBiAHUAYwBiAGsAdgBsAHoAWAB6AHsATwBlAE8AewBQAG0AWQBlAHsAbgBSAG0AUABvAG0AUgBuAHwAZgBmAHwAiQBSAGcAbwCJAFoAZgB9AFoAiQCKAFMAfQCKAH8AUwBdAHEAcgBzAF4AYABfAIIAagBqAHYAawB3AHQAYABiAHYAdQBjAHgAeQCQAHgAYwCQAGMAdQCEAGwAWQBsAIQAhQBsAIUAegBZAIcAhAB6AIYAewBtAIcAWQB7AHwAbgCUAIoAfQBoAH4AZwCKAHAAfwCKAIsAcACAAHAAiwBdAHAAgABxAF0AgABxAIwAcgCMAIIAcgBpAF4AcwBzAGAAgwB0AIMAYACPAHQAdwB5AI8AdwCQAHUAdgB5AHgAjwCGAHoAhQCTAHsAhgB7AJMAiAB7AIgAfAB8AIgAiQBvAJUAbQCUAH0AiQBnAH4AbwCUAIsAigBpAKMAgQBzAJkAaQCNAIIAjAB0AI4AgwCPAI4AdACEAJsAhQCFAJEAhgCbAJEAhQBtAJIAhwCEAIcAkgCRAJMAhgCcAJMAkQCdAIgAkwCVAJIAbQCIAJ0AnwCfAIkAiACfAJQAiQCfAKAAlAB+AJUAbwCWAIsAoACLAJQAoABoAJgAfgCYAL0AfgCXAIAAiwCXAIsAlgBxAJcAogCXAHEAgACBAJgAaABxAKIAjACjAJgAgQCuAKMAaQCsAIwAogCZAK4AaQCsAI0AjACZAHMAgwCNAKUAggCCAKUAagC2AI4AjwC1AJAAdgCaAJEAmwCSAJ4AhACEAJ4AmwCaAJwAkQCdAJMAnACeAJIAlQCcAKYAnQCdAKYAnwCeAJUAtwCmAJwAoQCmAKAAnwB+AKkAlQC3AJUAqQChAJcApgCmAJcAlgCmAJYAoACiAJcAqgCyAKIAqgCyAKwAogCDAKQAmQCDALwApACDAI4AvAClAHYAagB2AKUAwQB2AMEAtQDKAI8AeACvAHgAkACnAJsAngCoAJoAmwCnAKgAmwCoAJwAmgCwAJ4AtwCoAKEAnACeALAApwCrAKgApwCoAJcAoQCrAKoAqACqAJcAqACYAKMArQCjAK4ArQCkAK4AmQC7AI0ArAC7AM4AjQDOAKUAjQC2ALQAjgDKALYAjwB4AK8AygCvAJAA7wDvAJAAtQC4AKcAsAC9ALEAfgB+ALEAqQCrAKcAuAC5AKoAqwC9AJgAugDIAKoAuQCyAKoAyACYAK0AugCuALMArQC7AKwAsgCOALQAvAClAMAAwQDDALAAtwDEALAAwwCwAMQAuADFAKsAuACpALEAwwCpAMMAtwDFALgAxAC5AKsAxQCzALoArQDIALsAsgDMALsAyACuAL4AswCkAL4ArgCkAL8AvgC8AL8ApADGAMgAuQDJAM4AuwC8AM8AvwDOAMAApQC0AM8AvADBAMIAtQC2AMoA0ACxAL0A1QDTAMUAxAC6ANUAvQDGAMUA0wDGALkAxQCzAMcAugC+AMsAswDJALsAzAC/AM0AvgDAAN0AwQC0ALYA0ADrAMQAwwCxANIAwwDEAOsA0wDHANUAugDTANQAxgDLAMcAswDMAMgA2gDPAM0AvwDOAO0AwADtAN0AwADdAMIAwQAnAbQA0ADvALUAwgDRANAAygAEAa8A7wDrAMMA0gDUANoAyADGANQAyADMANoA1gDWAMkAzAABAckA1gDNAMsAvgDNANcAywDbAM4AyQDPANgAzQDcANgAzwDbAO0AzgDPALQA3ADcALQA7gDCAGgB7wCxANUAEgHSALEA/wDSAP8A6wATAdMA6wCxABIB/wDTABMB1ADZANUAxwDLANkAxwDsANsAyQC0ACcB7gADAdAA0QDRAMoAfQF9AcoArwDhAOAA3gDhAN4A3wDjAOEA3wDjAN8A9ADlAOAA4QDkAOMA9ADlAOYA4ADiAOUA4QDjAOIA4QDnAOMA5ADqAOYA5QDqAOUA4gDiAOMA5wD3AOcA5AD5AOYA6gDpAOIA5wDqAOIA/gD+AOIA6QDnAOgA6QDrAAABEwETARQB1ADUABQB2gDWANoAFQHXANkAywDNANgA1wABAewAyQACAe0A2wADAScB0ADxAAYB8ADeAPEA8ADfAPAA8wDyAPEA3gDfAN4A8ADgAPIA3gDzAPQA3wDmAPUA4ADgAPUA8gDkAPQACwHmAPYA9QD3AOQACwH5APYA5gD3AOgA5wAPAfYA+QD4AA8B+QDqAPoA+QDoAPcAIgHoACIBEAH4APkA+gDqAP4A+gDpAOgA/gD8APoA/gDoABABEQH7AP4A6AD7AOgAEQH9APwA/gD/AAAB6wDZADYB1QDVADYBEgEVAQEB1gDYADgB1wA3AewAAQHsAAIB2wDtABcB3QACARcB7QCvAAQBfQHxABkBBQEHAQYBKQHxAAUBBgHwAAYBBwHyABkB8QDzAPAABwHyAAgBGQHzAAcBCQEKARwB8gDyABwBCAHzAAkB9AD1AAoB8gAdAfQACQEdAQsB9AD1AAwBCgH1APYADAENAQsBHwENAfcACwEOAfcADQEPASEB9gD2ACEBDAEiAfcADgEPAfgAIwEQASIBMQFEAfgA+gBEAfoA/AD+APsA/QAlAfsAEQH9APsAJQEVAdoAFAHXAGMB2QABARUBFgEWATcBAQHYACYBOAHcACYB2ADcAO4AZgE5ARcBAgFLAcIA3QBMAScBAwEFARkBKAEFARgBBgEGARgBKQEIARoBGQEHASkBGwEIASoBGgEHARsBCQEcASoBCAEJARsBKwEJASsBHQEtAQsBHQEMAR4BCgEtAR8BCwENAR8BQAEhASABDAEvAQ0BQQENAS8BDgEPATABIQEvASIBDgEiAS8BQgEjATABDwFEASMB+AAQATEBEQEzASUBEQFbAREBMQEzAREBWwEkAUQB/AD8AP0AJAESAWAB/wD/AGABSAEAAf8ASAEUARMBSQHZAGEBNgE4AWMB1wAmAdwAZgFLAd0AFwHRAEwBAwEZARoBKAEFASgBGAEcAT0BKgEcASwBPQEKAR4BHAEcAR4BLAEdASsBLQEfAS0BQAEMASABHgENAUABQQEhAS4BIAFWAS8BQQEhAVgBLgEhATABWAEvAVYBQgFCATEBIgFDATABIwFEATIBIwEzAVsBRQFGAUQBJAE0ASQB/QAlATUB/QD9ADUBNAE1ASUBMwEzAUUBNQFJARMBAAESATYBYAE3AQIB7ABKAQIBNwEEAe8AaAEoAU4BGAEYATsBKQE8AToBGgEaAToBKAE7AWoBKQEqATwBGgEpAWoBGwFqAVEBGwE9ATwBKgEbAVEBUwEbAVMBKwEeAT4BLAErAWsBLQEtAWsBPwFtAT4BHgEtAT8BQAEgAW8BHgEeAW8BbQEgAVUBbwEuAVUBIAEuAVgBVQFVAVgBVwEwAUMBWAFCAVoBMQEjATIBQwFaAVsBMQEyAVwBQwFbAXIBRQFEAUYBMgEkAUcBRgE1AUUBXgFHASQBXwE0AV8BJAFeATQBNQFfATQBXgFIAXcBAAEAAXcBSQE2AWEBYAFjAYoB2QDZAIoBYQFJAWIBFAEVARQBYgEWARUBYgGLATcBFgFmAWUBJgFKATkBAgG3ATkBSgG4ATkBtwHuACcBegF6AScBTAHCAEsBaAEoAU0BTgEYAU4BTwE6AU0BKAEYAU8BOwE6ATwBUAFSATwBPQE9ASwBUgFrASsBUwE/AVQBQAFUAUEBQAFBAVQBcAFWAUEBcAFCAVYBWQFZAVoBQgFYAUMBcQFDAVwBngFdAVwBMgFGAV0BMgFFAXIBcwFgAXYBSAFiAbQBFgG0AYsBFgEmAWQBOAGLAUoBNwFlAWQBJgFmAe4AjQG4ARcBOQGNAe4AegGPAUsBFwGPARcBuAHRAGcBTAFLAZABaAEEAXsBfQF8AXsBBAF8AQQBaAF8AWgBkAFNAcEBTgFQAWkBOgE6AWkBTQFPAYEBOwE7AYEBagE8AZYBUAFSAZYBPAFRAZcBUwEsAWwBUgGXAWsBUwFsASwBPgE+AW0BbAFrAZoBPwFvAW4BbQFVAYMBbwFWAXABnAGcAVkBVgFYAXEBVwGFAVoBWQFDAZ4BcQFaAXIBWwFyAVoBhgFyAaABcwF0AV0BRgFHAXUBRgFGAXUBdAFFAXMBXgFHAV8BdQFeAYcBXwHMAV4BcwFgAXgBdgF2AYgBSAGIAXcBSAFgAWEBeAGKAXkBYQFhAXkBeAE4AbUBYwFmAYwBZQGNAYwBZgFMAWcBegGPAZABSwF9AWcB0QB+AX0BewGRAX4BewGRAXsBfAF/AU4BwQFNAWkBwQFOAX8BTwFQAYABaQFPAcQBgQGBAVEBagH1AZcBUQFsAZgBUgHGAWsBlwHGAZoBawFtAYIBbAFtAW4BggH2AT8BmgH2AVQBPwFUAfYBmwGDAW4BbwGbAXABVAFXAYMBVQFxAYQBVwFaAYUBhgFdAZ8BXAGGAaABcgFzAaEBzAFfAaMBdQHMAYcBXgF3AYgBSQGIAbIBSQGyAbMBSQFJAbMBYgGJAXkBigGzAbQBYgG1AYoBYwFkAbUBOAFKAYsBHQIdArcBSgG5AY8BuAGNAXoBjgG7AXoBZwF9AbsBZwF+AbsBfQGRAXwBkAGRAZABkgF+AZMBvgGRAZMBfgHBAZMBfwFpAZQBwQFPAX8B8AGAAZQBaQGWAYABUAGVAVEBgQFRAZUB9QGYAZYBUgFsAZkBmAGCAZkBbAHHAZkBggEoApsB9gGbAZwBcAFXAcoBgwHKAVcBhAGcAcsBWQFZAcsBhQGeAZ0BcQH7AYYBhQGeAVwBnwGhAXMBoAGjAaIBdQGHAaMBXwHMAaEB/gHPAacBzgGoAaQBpgGmAaQBpQGmAaUBpwGpAaYBpwGpAacBzwGqAagBpgGqAaYBqQHVAakBzwHVAc8B0QGrAaoBqQGqAdQBqAGrAakB1QGrAawBqgGvAasB1QGuAdQBqgGuAaoBrAGtAawBqwGtAasBrwHaAa4BrAHaAawB3AHcAawBrQGxAbABiAF5AXYBeAF5AbEBdgGIAXYBsQGwAbIBiAG1AYkBigEeArgBtwG6AY4BegF6AbsBugGPASACkAGPAbkBIAKQASACIgK7AX4BvQGSAbwBkQGQAbwBkgEiArwBkAF+Ab4BvQHCAZEBvAGTAZEBwgG8Ab8BwgHAAb4BwQHBAb4BkwF/AZMBwgHwAX8BwgGUAcABwQGUAYABwwFPAfABWgJPAVoCxAHzAYEBxAGBAfMBlQGYAfQBlgHFAZgBmQHGAZcBqQKZAYcCxQHGAVwCmgHIAYIBbgFuAckByAGDAckBbgGDAcoByQEoApwBmwGcASkCywFxAfkBhAHLAfsBhQH8AZ0BngGfAfwBngFgAvwBnwGGAf0BoAEsAp8BXQGgASsCoQEsAl0BdAH+AaEBKwItAnUBogGHAcwB/wH/AaMBhwHQAc0BpAGkAc0BpQGlAc0BAAKlAQACAQIBAs4BpQHOAQECMQLOAacBpQHPAc4BBAKoAdABpAHPAQQC0QGoAdIB0AHUAdIBqAHTAdUB0QHUAdYB0gHXAdUB0wGvAdUB1wHUAdsB1gGuAdsB1AGvAdcB2QGvAdgBrQGvAdkB2AHaAdsBrgEIAtoB3AHcAa0BBwIHAq0B2AEJAtoBCALgAd4B3QHgAd0BDwLgAQ8C3wHiAd4B4AHhAeAB3wHkAeAB4QHjAeIB4AHlAeAB5AHlAeMB4AHmAeUB5AHnAeUB5gHnAeYBFwLoAecBFwLpAegBFwLqAegB6QHqAbEB6wGxAeoBsAHqAekBsAGwAekB7AHtAesBeQF5AesBsQGyAbAB7AGyAewBswGJAe0BeQHsAbQBswHuAbQB7AHuAYsBtAGLAe4BHQIdAhwCtwFlAbYBZAFlAaYCtgF+ArcBHAKMAaYCZQF+Ah4CtwEeArkBuAGOAe8BjQFXAiACuQEhAroBuwEhArsBvQG/AbwBIgK+AfIBvQHwAb8B8QHAAfIBvgHwAcIBvwFaAvAB8QHDAfIBlAGUAfIBwAFbAvMBxAGWASQCgAGYAcUB9AH1AakClwGpAiYCxgFcAsYBJgLHAYcCmQHHAYIByAFcAvYBmgFeAvYBXAL3AZwBKAIpApwB9wHKAYQBXwKEAfkBXwKdAfkBcQH6AfkBnQH7ASoChgEqAv0BhgErAqAB/QEsAnQBswKzAnQBdQGzAnUBLQJiAqIBowH/AWICowFhAv8BzAEuAs0BAgLNAS4CAALQAQMCAgLQAQICzQExAgQCzgEEAjQC0QEFAgMC0gHSAQMC0AHRATUC0wHRATQCNQLWATgC0gHSATgCBQLTATUCOQLXAdMBOQLWAdsBPALXAQYC2QHYATsCBwI7AtgB2QEJAtsB2gEHAj0C3AE9AggC3AEKAgkCCAIKAggCCwIIAj0CCwINAkMCRgIOAkYCRwIQAkUCDgIQAg4CDwIPAg4CRwLeAUoCEALdARACDwLeARAC3QHeARECSgJHAt8BDwLfAUcCTAJHAnICTALiARIC3gHeARICEQITAt8BTALhAd8BEwIUAhIC4gHjARQC4gEVAuEBEwLnAeMB5QHkAeEBFQIWAhQC4wEWAuMB5wEVAuYB5AFQAuYBFQJQAhcC5gHnAegBFgIYAhcCUAIaAhYCGQIZAhYC6AEYAukBFwLqARkC6AEZAusBGgLrARkC6gEYAuwB6QHtARoC6wEaAu0BGwLsARgCUwKJARsC7QFTAu4B7AFVAhsCiQG1AVUCiQEcAu4BUwIcAh0C7gFkAVUCtQFkAbYBVQLvAYwBjQGOAR8C7wFXArkBHgK6AR8CjgFYAiECvQFZAr8BIgLyAVgCvQFZAvEBvwFaAvEBWQJbAsQBWgKAASMCwwEkAiMCgAGoAvUBlQGnAqgClQH0ASQClgGpAvUBqALFASUC9AEmAqoCXAIoAvYBXgIoAl4CiQLKAYoCyQH4AYoCygH4AcoBXwIpAq4CywHLAYwC+wH8AfoBnQEqAvsBjALOAmACnwHOAp8BLAIrAo4C/gH+AWECzAGiAZACLQKiAWICkAIuAi8CAAIvAmMCAAIAAmMCAQJjAjACAQIBAjACMQIwAjICMQIyAjMCMQIzAgQCMQIzAjQCBAJmAjQCMwIDAgUCZwI2AgUCOAI3AjkCNQLWATwCOAI6AgYC1wE6AtcBOQLZAWoCOwLZAQYCagLbAT8CPAIHAj4CPQIHAmsCPgJrAgcCOwI/AtsBCQI9AkACCwJtAj0CPgJAAj0CbQJsAj8CQgJCAj8CCQIKAkICCQINAgoCCwINAgwCCgILAkMCDQJDAgsCQAJDAkACQQIMAkICCgJuAkMCQQJFAkICDAJEAkICRQJGAgwCDQJIAkYCQwJwAkMCbgJFAgwCRgJIAkMCcAIOAkUCRgJGAkgCRwJJAkgCcAIQAkQCRQJHAkgCSQJKAkQCEAJyAkcCSQIRAksCSgJyAnMCTAJ0AkwCcwJ0AhMCTAIUAk4CEgJNAhMCdAIVAhMCTQIWAk8CFAIUAk8CTgJNAlACFQJQAk0CdwIWAnoCTwJRAlACdwIaAnoCFgJSAlACUQJSAhgCUAIbAnkCGgJ7AhgCUgJTAhgCewJTAnsCHAJUAhwCewJ+AhwCVAJWAh4CfgJWAlcCHgKAAiACVwIgAscCIgKAAscCIALHAlkCIgJZAoMCWgIjAiQChQJbAoQC8wGEApUB8wH0AYYCJAL0ASUChgKHAiUCxQFdAscByAHIAScCXQJcAogCXgLIAckBJwIoAokC9wFfAg8D+AGvAowCywGNAmACzgLrAisC/QGOAisC6wKzAs4CLAJhAv4BjgKQArMCLQL/AY8CYgJhAo8C/wECApECLgIvAi4CkQIyAmUCMwKVAmQCAwICAgMCZAKUAjMCZQJnApUCAwKUAmYCMwI0AmYCtQIFAjYCZwK1AjUCNAI3AjUCtQI2AjgClgLUAjkCNwI4AjwClgLUAmgCOQKWAjwCaQJoAjoCOQJqAgYCOgJsAjwCPwI+AmsCuQJrAjsCagK5Am0CPgKYAkACbQJCApoCbAKcApoCQgKYAkECQAKbAm4CQQJvApwCQgJuApsCnQJEAm8CQgJuAp0CcAJEAksCbwJKAksCRAJwAp0CngJwAp4CSQKeAqACSQJJAqACcgIRAnECSwIRAqECcQJzAnICoAISAqECEQKhAhICdQJOAnUCEgJNAnQCdgJPAngCTgJOAngCdQJNAnYCdwKiAngCTwJ6AqICTwIaAnkCegJRAqQCUgKkAnsCUgJ5AhsCfAJVAnwCGwJ9AlQCewJVArYBfAK2AaYCfAJ9An4CVAKMAX8CpgLvAX8CjAG6ASECHwKCAoECWAKBAiECWAKDAlkCxwJYAvIBggLyAcMBggKDAlsCWgIjAskCwwEkAoYChQKnApUBhAKoAgwDqQLKAiYCqQKrAiUChwKqAiYCygJdAocCxwGIAlwCqgKqAg0DiALJAawCJwLoAokCXgLpAvcBiQL4AQ8DigL3Aa0CKQKuAikCrQL5AYsCXwL5AfoBiwKuAq8CywHMAvoB/AGNAvwBYAKxAv0BKgLrAv0BsQKyAs4CswKPApACYgKRApICLwIvApICYwKSAtECYwJjAtECMAKRAgICkwLRAjICMAICAmQCkwLSAmUCMgK1AmYClALUAjcCtQL1AjoCaAJpAjwCmQJqAjoClwKXAjoC9QKZAjwCbALXAm0CuQJtAtcCmAKZAmwCmgKYAroCQQK6ApsCQQJLAp8CbwJxAp8CSwLbAp4CvQKeAtsCoAKgAt0CdAJzAqACdALdAnYCdALdAr4CdgK/AncCdgKiAqMCeAK/AlECdwLAAlECvwJ6AqMCogJ5AqMCegJ5AsECowLAAqQCUQJ8AsECeQKkAn0CewKmAqUCfAJ9AuMCfgLjAlYCfgLDAlYC4wLvAR8CfwLDAlcCVgLDAoACVwIfAiECxQLFAiECgQLHAoACxgLDAckCggIjAoUCyQKEAlsCCAMLA4YCJQLKAqkCDAPLAqsChwINA6oCygJdAssChwLmAl0CJwJeAogC6AKKAqwCyQH3AekCrQKtAhADrgIRA68CrgKLAvoBzAKwAowCrwKwAioCjAKxAioCsALMAvwBjQJhAo4CFAPsArICswLtArMCkAKPAs8CkAJhAjEDjwIWAzIC0QIWA9ICMgKTAmQC8AJkApUC8ALwApUCtAK2ApUCZwK1ApQC8QK2AmcCNgKWArYCNgJpAtUClgLzAmgC1ALVAmkCtwJpApkCtwKZAtYCtwL2AmoClwK5AmsCuAK4AmsCagK4AmoC9gK6ApgC1wKaArsCmQKcArsCmgLYApsCugKbAtgC2QJvArsCnAJvArwCuwL6ApsC2QKbAvoCnQKfArwCbwL6Ap4CnQK9Ap4C+gJxAqECnwL9Ap8CoQLbAvwCoAJ1At4CoQJ4At4CdQJ2Ar4CvwKjAt8CeAK/Ah8DwALBAgEDowLhAqQCwAJ8AsICwQJ8AqUCwgLiAqQC4QLiAn0CpAKmAuQCpQKmAn8C5ALiAuMCfQLGAoACwwLEAh8CxQKBAoICyAKDAscCBwOCAskCyAIIA1sCgwILAwkDhgKFAoYCCQMKA6gCpwIKAwwDqAIlAiQDCwMkAyUCqwLmAssCXQInAqwC5gLoAukCiQKKAg8DKAMqAw8DXwJfAosCKgMQAxEDrgLOAs0CjQIUA44C6wKzAu0C7AIxA2ECTQNNA2ECFAPtApACzwLuApECkwKRAtACkgLQAu8CkgLvAtECkgIVAxYD0QJlAtICGQOUAmUCGQOUAhkD8QK2ArQClQK2AjMDtALyArUC8QK1AvIC0wLTAtQCtQKWAtUCtgLTAvMC1AJoAvMC9AL1AmgC9AKXAvUC9gK5AvgC1wL4ArkCuAK7AtYCmQI5A7oC1wLYAroCOQOfAvkCvAIdA70C+gIdA9sCvQLcAtoCnwLbAh0D+wKfAv0C3AL8AtsC+wLeAv0CoQL8At0CoAL8Ar4C3QJ4Av8C3gLfAv8CeALfAqMCAAPgAsACHwMBAwADowLCAgEDwQLgAuECwALCAqUC5ALiAgMD4wJ/AsQC5AIDA8MC4wIfAsQCfwIDA+UCwwLlAsYCwwKBAsgCIgOBAiIDxQLGAgcDxwKFAmIDyQIIA2MDhAJjA6cChAIMAyUDygInA60C6QJKA4sCKwOLAswCKwOvAhIDsAIsA7ECsAKNAi0DzAITAy0DjQLNAhMDjQLqAusCsQJLA80CzgIvA+sC6gKyAksDzgIvAxQD6wIxA88CjwLuAtACkQLvAhUD0QLwAu4CkwIzA7YCTgPVArcCNgPWAjYDtwLWAvcCNgP2AvUCNwP4ArgCOAM5A9cC+AK7AhwD1gIbA9kC2AK8AhwDuwJSA9kCGwO8AvkCHANSA/oC2QKfAtoC+QI9A/sCHQM/A9wC/QLeAv4C/QI+A74C/AJAA74CPgP+At4C/wK+AkADQQNBA78CvgJBAx8DvwIBA0UDAAPgAgID4QLCAlwDAQPkAiADwgIhA+IC4QIhAwMD4gLEAiAD5AIgA8QCBAMEA8QCBQMFA8QCxQIiAwUDxQJgA8YC5QIGA8YCYAMHA8YCBgMGA4MCBwMGAwgDgwJiA4UCIwOFAgkDIwNjA54DpwKeAwoDpwJkAw0DygLnAssC5gKIAg0DSANIA+gCiAKsAg4D5gJJA+gCSAOsAiYDDgOKAiYDrAIpAygDDwMnAxADrQIqAykDDwMRAxIDrwItAysDzAIsA7ACEgMsA+oCsQJoA7IC7AJoA+wC7QLQAmsD7wIXA+4C8AIYAxcD8AK0AhgD8ALVAk8DtgLzAtMCNQP0AvMCUAM3A/UC9AI3A4wD9gIaA/gCOAP3AtYCHAM5AxsD2AI8A/oCUgMdA/oCPAMeA9oC3AJXA/sCPQMeA9wCPwP8AvsCPgP+Aj8D/QLfAkMD/wJCAx8DQQMAA0MD3wIBA1wDRQMCA1sD4QJbAyED4QIDA14D5QJgA+UCXgPIAmEDeQPIAnkDIgPIAskCYgMLA3oDCQMMAwoDJQMkA6sCfAOfA8oCJQNkA8oCnwOrAssCfAN8A8sCfQNHAw0DZANIAw0DRwMOA+cC5gJJA+kC6AIoAyYDigIqA4sCSgMQA2YDEQPqAiwDLgNMAxQDLwNNAxQDTANoAzADsgJqA2gD7QLPAmoD7QLAA88CMQPuAmsD0AJrAzID7wIyAxUD7wJtAxYDFQMWA24D0gJuAxkD0gJuA/ECGQOoA/ECbgMzAxgDtAKHA/ECqAM0AzMDTgPxAocD8gJPA04DtgI1A9MC8gI2A08D1QKKA/MCNQNQA/MCigM3A/QCUAOMAzgDuAL2AowDuAIaAzkD+AIcAzoD9wJRAzkDcQMbAzkDUQMcAzsDOgMcA/kCOwNRA1IDGwP5AlMDOwP5AlQDUwNVAx0DPAP5AtoCHgNVAz0DHQMeA1YDVAM+A/sCVwMeAz8DVgM/A/4CWANAAz4DdgNZA/4C/wJBA0ADdgP/AkMDWQNEAx8DQgMAA0UDQwMfA0QD4ALgAlsDAgMgA1wDwgIgAwQDXQMhA14DAwPIAmIDYQPWAwgDBgPWA2MDCAN6AyMDCQN6AwsDRgMLAyQDRgOgA30DywLnAqADywJJA6MD6QIoA7oDJgMnA+kCowMoAykDugMpAyoDSgMrA4ADSgMrAy0DggMSA4EDLAPNAi0DEwMvA+oCLgNLA7ICMAO/A2oDzwLAA78DzwJpA8ADMQNpAzEDTQMXA4QD7gJtA24DFgNPAzYDiwOLAzYD9wKLA/cCcANxAzkDGgM6A3AD9wKTAzwDUgNVAzwDkwP5Ah4DVAOUAz0DVQNXAz0DlAOVAz4DVwN1Az4DlQNYA/4CWQOZA0EDdgOZA0IDQQN3A0QDQgNFA1oDQwNFA1wDWgNEA1sD4AIgA10DXANbA3gDIQMFA18DBAMEA18DXQMiA18DBQNfAyIDeQOdA9YDBgMlAwoDngNGAyQDfAPnAqEDoAPnAg4DoQO4A0kDSAMmA2UDDgOjA0kDogN+AycDowMnA6QDEAMrA4IDgAOBA7sDLAO7Ay4DLAPhAy0DzQLhA80CSwNMA2cDTQNpA00DZwOEA2sD7gKmAzIDawMyA2wDFQNsA20DFQMXAxgDbwM0AxgDMwNOA4gDNAOJA/IChwM1A/ICiQM3A1ADxQONAzgDjAMaAzgDjQM6A48DcAM7A3IDOgOPAzoDcgNRA3EDkAORA1EDkAORA1IDUQNTA5IDOwORA5MDUgNUA5IDUwNUA64DkgPLA1UDkwNUA80DrgOUA1UDywNWA80DVAPNA1YDdANzA1cDlANXA3MDlQM/A5YDVgN2Az4DdQOXA5kDdgNDA7EDWQOZA3cDQgNcA5oDWgObA1sDRANcA9EDswNcA10D0QO0AyEDeAO0A14DIQNgA14DtAPTA2ADtAPUAwYDYAPTA9QDYAPUA50DBgPVA2IDtQNiA9UDYQNiAyMDtQPWA54DYwN7AyUDngO3A2QDnwO3A0cDZAO4A0gDRwMOA2UDoQO4A6IDSQMmA9sDZQO6A9sDJgMbBH4DowN+A6QDJwNKA38DKQNmAxADpANmAxIDEQNMAy8DvAMvAy4DvAOlA2cDTANoA2oDvgO/A74DagOEA4MDawODA6YDawNvA4QDFwNtA6cDbgOnA4YDbgOFA28DGANuA4YDqAOFAxgDNANOA6oDiANPA6oDTgNQA4oDxQPFA4wDNwOOAxoDjQOOA8gDcQOOA3EDGgPJA5EDkAM7A5IDcgPMA5QDywMyBJUDcwN0A1YDlgOvA3UDlQNYA5YDPwNZA5gDWANZA7ADmAOxA7ADWQNaA7EDQwNaA5oDsgOzA5oDXAObA3gDWwPQA3gDmwPSA10DXwOcA18DeQN5A2EDnAPWA9cDngMjA3oDtQN7A2QEJQO2A0YDfAOfAyUDZAR9A/wDfANHA9gDuAMpA38DugN/A0oDHgSAAx4ESgPcAxIDZgP9A4ADggOBAxID3APfA4IDLQO7A4ED3gPfAy0D4QO9A+EDSwO9A0sDMAO8A6UDTAP+AzADaAOmA+IDMgPiA2wDMgOEA28DwgOEA8IDgwNsA6cDbQOHA6gDwwPDA4kDhwOpAzUDiQOLA6oDTwPEAzUDqQM1A8QDigNwA6sDiwPFA4oDxANwA8cDqwPpA8YDjQONA4wD6QNwA48DxwOOA40DxgNxA8gDkAPJA5ADyANyA6wDjwOSA6wDcgOSA+4DrAPKA5EDyQPKA5MDkQOSA60D7gPLA5MDygOuA60DkgPMA/EDlANzA5QD8QPxA/MDcwPNA3QDzgPzAzIEcwOWA84DdAP3A5YDWAOXA3YDdQP3A1gDmAP4A5kDlwP4A3cDmQNaA7IDsQPQA7QDeAOcA9IDXwPTA7QDYwRhA9UDnAO1A3oD+wN6A0YD+wPXA3sDngP8A7YDfAPZA30DoAPYA0cDtwPaA6MDogMbBKMD2gN/A7kDugMdBNwDZgOAA/0DHgTdA4ID3wMuA7sDvAP+A70DMAP+A2gDvgMiBGkDZwNpBL4DvwPAAyMEvwMiBMADaQPBA4MDwgODA8EDpgPBA+IDpgPiA+MDbAPjA6cDbANvA4UDwgOGA6cD5AOGA+QD5gOoA4YD5gPnA4UDNAOoA+YDwwOIA+cDNAOIA6oD5wOpA4kDwwOLA6sDqgPFA+gD6QPpA4wDxQOPA6wDxwMHBI4DxgOOAysEyAPIAysECQTIAwkE7APsA8kDyAPvA8sDygOuA/ADrQOuAxEE8APNAxEErgP2A5cDdQMUBPgDlwOwA88DmAOwA/kDzwOxA/kDsAOyA/kDsQN3AxYERAMXBEQDFgQXBJsDRAPQA5sDFwRdA9ID0QN/BNYDnQO1A/sDigS3A58DZAR9A9kD/APZA6ADoQM5BNkDoQM6BLgD2AOiA7gDOgTbAxkEZQO6A7kD2wNlBH4DGwRlBKQDfgMdBGYDpAPdA/0DggPcA94DgQMfBLwDuwMfBLsD4AMgBOEDvQOlAyIEZwM9BL0D/gMjBGkEvwPCA/8DwQPCA4UDAATjA+QDpwPlAwAEhQPnA+UDhQPDA+YDAgQCBKkDwwMDBKoDqwOpAwIExAOrAwQEAwToA8UDxAPHAwQEqwPrAwQExwPGAwUE6gMHBMYD6gMFBMYD6QMrBI4DBwSsA+sDxwOsA+0D6wOsAwsE7QPJA+wDLgTuAwsErAMuBA0EyQMNBMoDyQMOBMoDDQTuA60DMATvA8oDDgTwAzAErQPLA+8DEATMA8sDEAQQBPEDzAPNA/IDEQQSBM0DzgOVAzIEeASvA5UDeAT0A3UDrwP1A5YD9wP0A/YDdQMUBJcD9gM1BHcD+AOzA9EDGATSAxgE0QOIBLQD0AOIBGMEtAOcA9UD+gN/BJ0D1AOKBDgEtQN/BNcD1gO2A/sDRgOABLcDZAT8A6IEtgOBBNgDtwOBBDoE2ANlAxkEoQMcBKQDZQQeBDsEfwM8BNwDHQS7A94D4ANoBCMEwANoBMADIgTBA/8D4gP/AyQE4gPiAyQE4wPCAwAE/wMkBEME4wPkA+MDQwTkA0MERAREBCYE5gPkA0QE5gMBBOUD5wMmBEgE5gPmA0gEAgSqAwME5wMBBOcDAwRMBMQDAgRMBOgDxAMFBOkDKAQoBOkD6AMIBAQE6wMGBAcE6gMGBCsEBwQIBOsD7QMJBCsECgQKBC0ECQQtBOwDCQTsAy0ELgQLBO4DDAQMBO4DWgRaBO4DMAQPBO8DDgTvAw8EEATwAzEEMAR3BPIDzQPxA5cE8wMSBHcEzQOXBDIE8wOWAxMEzgP0A68DeAT1AxMElgMVBPUD9wMVBPcDmAPPAxUEmAM1BBYEdwOyA2EE+QOaA2EEsgM2BGEEmgOzAzcEmgN9BNADFwQYBDcEswN9BIgE0AP6AxgEnAOcAxgE0gN/BNQD0wPVA7UDOASfBIsE1wPXA4sEewOLBGQEewOiBLQEtgONBIEEtwPaA6ID0QS5AxoE2wN/AzsEuQOkAxwEHQTfA6QE3QNmBN8D4QMgBGYE4QOQBLwDHwQhBCAEvQMhBL0DPQSlA7wDkARnBCIEpQORBCMEaAQlBP8DAAT/AyUEJARBBEMEJAQABD8EJQQ/BAAE5QM/BOUDJwQnBOUDAQREBEgEJgRHBAIESAROBAMEBARHBEwEAgRMBCgE6ANOBAQECARPBAUEKARSBAYEKQQpBAYE6gMpBOoDTwRPBOoDBQRQBAgELAQGBCoEKwTtAywECAQqBAoEKwRUBAoEKgQLBC8E7QMsBO0DLwQtBAoEVAQtBFcELgRXBA0ELgQLBAwELwRXBFsEDQRbBA4EDQQPBA4EWwQwBDEEWgQPBF4EEAQRBDEE8AMRBPIDMQReBHYEEATxAxAEdgQyBJcEMwQzBHgEMgT2A/QDegQ0BBQE9gPPA3sEFQTPA2AEewT5A2AEzwOZBDUE+ANhBGAE+QOaAzcENgR9BBcEFgT6A9UDOAR/BJ4EnwR/BJ8E1wPPBPsDoQT7A7YDoQSNBLcDgAShAxkEOQTRBKIDOgTzBBsE2gPdA6QE/QO6BNwDPATeA9wDugRmBKQE3wOlA5AEZwSnBP4DvgNpBKcEvgM+BGgEIgSRBGkEIwRABCQEJQRABEEEJARABCUEPwRCBEMEQQRBBGoEQgRCBEQEQwRCBEUERAQ/BCcERgRFBEgERAQnBEkERgRFBEcESAQBBEkEJwQDBE4EAQQBBE4ESQROBEoESQRLBEwERwRKBE4EcARLBE0EKARLBCgETAQpBE8ETQRNBE8EKARQBE4ECARwBE4EUARwBFAEUQRRBFIEKQRQBFMEUQRQBCwEUwRRBCoEUgRRBFMEKgRSBCoEBgQsBFYEUwRTBFQEKgQvBFYELARTBFYEcQRTBHEEVARXBC0EVARUBFUEVwRYBFYEWQQvBFkEVgQvBAwEWQRVBFsEVwRVBFgEWwRaBFwEDAQMBFwEWQRYBFkEcgRyBFkEXARYBHMEWwRcBFoEdQRzBA8EWwRdBFoEMQR0BA8EcwQPBHQEXgTyA18EMQR2BJcE8QMTBBIEzgP0A3gEeQQ0BPYDegSZBPgDFASaBBYENQQ2BHwEYQQYBH4ENwQYBGIEfgT6A2IEGASdBNMDYwSdBH8E0wOKBPsDzwT8A9kDogTZAzkEjgQiBdEEOgTbAxoEGQQbBPMEZQQ7BNIEuQMdBBwEJQWCBDsEHgSCBB4E/QNnBD4EIgSnBD0E/gNqBEAEPwRABGoEQQRrBEUEQgQ/BEYEagRqBGwEQgRCBGwEawRGBG0EagRqBG0EbARJBEoERgRGBEoEbQRsBG0EbgRsBG4EawRrBEcERQRrBG4ERwRKBG8EbQRtBG8EbgRuBEsERwRvBE0EbgRuBE0ESwRKBHAEbwRvBCkETQRRBG8EcARvBFEEKQRxBFUEVARYBHEEVgRxBFgEVQRyBHMEWARcBHUEcgRyBHUEgwRyBIMEcwRdBHUEWgR0BHMEgwR0BIUEXgQxBF8EXQSFBHYEXgRfBPIDdwSuBDMElwR6BPQDeQQVBMoE9QM3BHwENgSaBH0EFgRjBIgE7QTtBJ0EYwSKBB8FOASLBIwEZAS2A7QEoQSMBIAEZATZA44EogTxBIEEjQQiBToEgQQZBLUEOQS5A6MEGgSPBBwEZQSkBPUE/QO6BOAD3gNmBCAE0wQhBNMEIARnBL0EPgSnBLwEPQSoBKcEaQSRBKgEaQSGBHUEXQR1BIYEhAR1BIQEgwSEBIUEdASDBIQEdARdBF8EhgR2BK0ElwR3BBIExwQzBJgEeAQSBBMEyASYBHkEeAT1A68EEwQVBHsEygTsBBQENAQbBZoENQSbBO0EiAScBGIE+gOJBJwE+gP6AzgEiQSdBJ4EfwRDBY0EgAQaBLYEGQTSBKMEuQMlBRwEjwSCBPQEOwQlBTwEHQT1BIIE/QO6BDwEuQRJBaQEZgSQBB8E4AOUBIQEhgSSBIQElASGBJMElASEBJIEhQSSBJUEhQRfBJMEhgSWBJMEXwSFBK0EdgSVBK0EhQR3BJYEXwR3BMcElgQTBK8EyAR5BMkEegRgBIcEewRhBLAEYASxBDUEmQR9BJoEzATNBIgEfQSbBIgEzQR+BGIENwSJBDgEHwWKBM8EoASfBLIEiwQ5BLUEjgTxBCIFgQQjBdEEIgUjBdoD0QTzBNoDIwW3BI8EZQS5BDwEJQVmBNMESQWQBOADpQQ9BLsEIQSmBGgEPgQ+BL0EpgSUBKoEqQSUBKkEkgSrBJIEqQSqBJMErASTBKoElASVBJIEqwSTBJYErAQVBa0ElQStBBcFlwSuBJcEFwXIBMcEEgSuBJgEMwT1A8oE6wQ0BHoEyQTsBJkEFAQbBTUEsQQbBcwEmgQ3BM4EfATNBH0EzARiBM4ENwQeBZ0E7QSgBB8FigSyBIwEiwShBLQEQQVDBfEEjQS1BBkEtgRlBPMEtwRJBfUEpAS7BNMEIQS7BPYE0wS8BLsEPQSmBPcEaASRBGgE9wS/BNUE/QS+BNUEvwS+BL8EwgTCBL8EwATbBMIEwATDBMEEvgTDBL4EwgTEBMMEwgTEBMIE3ATcBMIE2wTdBMMExASpBOgExQSqBOgEqQTFBOkEqQSpBOkEqwSqBKwE6ASrBBUFlQSsBJYExgSYBBkFeQT1A+sErwQZBckEeQR7BIcEygTJBOwENARgBMsEhwSxBJkE7ARgBLAEywRhBHwEsAR8BM4EOwUeBT4FnQSdBD4FngQ+BbIEngSfBJ4EsgSyBLMEjATPBKEEQQW0BO8EQQUgBYAEjAQgBUMFgASiBNAEtAQ7BPQE0gT1BEYFggQnBeADugQnBaUE4ANnBJAEKAX3BKgEkQQpBf0E+wT8BNQE1QTVBNQE+wTVBPsE/QTXBPwE1QS/BP0E1gTXBNUEvgS/BNYEwATBBNcEvgTYBMAE1gTaBNkE1wTaBNcEwQTbBMAE2ATDBNoEwQQEBdoEwwTcBNsEAgXbBNgEAgXdBAQFwwTeBMQE3ATeBNwEAgXdBMQE3wTfBMQEBgUGBcQE3gQJBQQF3QTfBAYFBQUKBQkF3QTdBN8ECgUOBeAE4gTjBOIE4QTjBOEEDwXlBA4F4gTkBOUE4gTkBOIE4wTmBOQE4wTjBA8FEQUSBeYE4wTFBOUE5ATFBOQE5gToBOUExQTFBOYE6QTpBOYEEgXoBBQF5wTpBBIFEwWsBBQF6ATpBBMFqwQVBasEEwU3BcYElgQVBV8FrQSWBMcENwVgBRcFrQTHBMgE6gQYBRkFmAQ5BbEE7AQ7BbAEfASDBc0EzARiBB0FzgScBB0FYgSbBM0E7QS0BNAE7wSOBPAEogQhBSIF8QS2BPIEtQRpBfMEIwUaBGoFtgQaBKMEagW4BCUFjwRGBfQEggRGBfUERwVIBfUESQWQBKUEKAW8BIwFuwRKBbwEpwRKBacEqAT4BPkE1ATUBPkE+wT8BPoE1ATUBPoE+AT9BCkFKgXWBP0EKgXWBCoF/wT+BPwE1wQrBdYE/wTXBNkE/gQrBdgE1gQrBQAF2ATZBAMFAQXaBAMF2QRUBdgEAAUEBQMF2gTYBFQFAgUCBS4F3gQEBQgFAwUGBd4ELgUJBQgFBAXfBAcFCgUHBd8EBQXgBAgFCQUMBQgF4ATgBAkFCgXgBAoFCwULBQoFBwXiBOAECwXiBAsF4QThBAsFDQUQBeAEDgUQBQwF4AQNBQ8F4QQPBQ0FMgXlBBAFDgUPBTIFEQXlBDUFEAURBRIF4wToBOcE5QTlBOcENQUSBREFEwWsBBYFFAXGBBYFrAQTBV0FFQVgBa0EXwVhBTcFxwQYBa4EmAWYBK4EGAXqBMgErwTKBDgF6wSHBDgFygSwBDoFywSCBRsFsQSDBTwFzQQdBRwFzgScBD0FHQWJBD0FnASJBB8FhwVABbIEPgXPBEEFuAWzBO4EjAQgBYwE7gTQBEIF7wSiBPAE0AS1BIkFjgRoBSIFIQXzBEUFtwTSBGsFowT0BCQF0gS5BCUFogW5BCYFugQnBboEJgVsBUgFSQW9BGcEKAX4BEsF+QRMBfoEcQX6BEwF+ARLBfsE+QT7BEsFKQX8BP4EcQX8BHEF+gQqBSkFTgX/BCoFUAXZBCwF/gRQBSsF/wTZBAEFLAUrBVAFcwUrBXMFAAUDBS0FAQUABXMFVAVUBS8FAgUvBS4FAgUIBVcFAwUFBQYFMAUwBQYFLgV5BQcFBQUFBTAFeQUxBQcFeQUMBVcFCAUxBQsFBwULBTEFDQUNBTEFWQUQBTMFDAVZBTIFDQUyBVkFWgUQBTQFMwU1BTQFEAVbBREFMgUyBVoFWwU0BTUFNgU2BTUF5wQUBTYF5wRbBRMFEQVcBTYFFAVbBV0FEwVcBRQFFgVfBRUFXQVhBccE6gSuBBcFmAWvBOsEYwUZBcsFyQSBBckEywWBBewEyQSCBbEEOQWwBGQFOgWDBRsFggWwBDsFZAWDBcwEGwXOBBwFOwWFBc0EPAWFBe0EzQSGBe0EhQWJBIcFPQXtBIYFHgU+BR4FiAUfBaAEPwWyBEAFnwWgBM8EuAWzBLIEnwVDBUQF8QSJBfAEjgRoBSMFIgXyBLYEagVoBWkFIwVpBUUF8wRrBboFowRFBbsFtwRrBdIEJAW3BLgEjwS4BKIFJQVIBUcF9QT2BEkF0wSMBfYEuwSkBYwFvAS9BCgFbgWmBI4F9wSoBNgFSgXYBagE9wRMBW8F+AT4BG8FSwVLBXAFKQVxBU0FTAUpBXAFTgX+BE8FcQVOBacFKgVQBSoFpwVSBU8FLAVPBf4ELAVTBVIFLAVTBSwFAQVQBVEFcwUBBS0FUwVzBXQFVAV2BS8FVAV0BXYFVAUtBQMFVwVVBS4FLwUwBVUFVgVVBTAFLgV5BTAFVgV6BTEFeQUMBVgFVwWUBTEFegWUBVkFMQUzBVgFDAVZBXwFWgVeBVwFFgVfBV0FrgVeBRYFxgQ3BV4FxgSYBRcFYAWYBWIFGAXqBK8EYwUZBRgFywWHBBoFOAWBBTkF7ATLBBoFhwQcBYQFOwUfBT8FhwU/BaAEZQWgBLgFZQXvBEIFQQXwBGYF0AREBSEF8QS1BNIFiQVnBWgFIQW7BUUFaQWjBLoFagUkBfQEigVHBb0FRgW5BIsFJgUnBSYF1QUnBdUFowVJBfYEbAVtBSgFpQS9BI0FpgS9BG4FjQVKBaQFvASNBY4FpgTYBfcEjgVvBdkFSwVMBU0FbwVyBU4FcAWnBU4FcgVSBZEFTwWnBVEFUAVRBZIFcwUtBXUFUwVzBZIFdAV1BS0FdwV2BakFLwUtBXgFdwUtBVcFeAVVBS8FqQV5BVYFegV4BVcFWAV8BVkFlAV7BVgFfQUzBX0FWAVaBXwFlgU0BX0FMwV+BVsFlgWWBVsFWgV9BTYFXAU0BTYFfQWuBVsFfgWuBV0FWwV/BV8FrgVgBV8FfwWXBV4FNwWwBWAFfwVhBZcFNwWwBZgFYAVhBeoEYwXrBJkFYwWABcsFGAXrBJoFmQU4BZoF6wQaBcwFOAX/BTkFgQXLBLIFGgU6BbIFywSDBbQFPAUcBR0FnAWGBYgFHgU+BYgFzgU+Bc4FQAWfBbcFswS3Be4EswRBBUIFuAWJBaAF8ARnBSEFRAVFBmgFZwXyBNIFtQTTBWkFaAVrBSQFoQW3BNQFuARGBYoF9ARGBb0FigWiBYsFuQSLBdUFJgVIBdYFRwWjBaUEJwUOBvYEjAVNBaUFbwVvBaUF2QXZBaYFSwVLBaYFcAWmBXIFcAWPBXEFkAVNBXEFjwVPBZAFcQXcBacFcgWRBZAFTwXCBVEFpwVSBagFkQVTBagFUgV1BagFUwXCBZIFUQWSBXYFdAXFBVUFqQXEBVYFVQXEBVUFxQWTBXoFVgVYBawFeAWTBZQFegV7BawFWAV8BZQFqwWVBZYFfAVeBcgFXAXKBRgFYgWABRgFygU4BcwFmgWbBTkF/wWbBYIFOQVkBbIFOgWbBYMFggWzBWQFOwWEBbMFOwU8BbQFAQYBBoUFPAWFBQEGAgadBYUFAgadBYYFhQWHBZ4FPQU/BZ4FhwW4Bc8FZQXuBLcF6wXrBSAF7gRCBdAEZgXRBUMFIAXuBWcFRAXSBaAFiQVqBbkF8gS6BWsFoQXUBbcEuwW8BbgE1AW8BaIFuARHBdYFvQXWBUgFvgW+BUgFbAWlBKMFbQUoBW0FbgWkBb8FjAXABaQFSgXYBcAFSgWPBfEFTQXxBaUFTQWmBdsFcgVyBdsF3AWQBZEFwQUYBpIFwgXzBZIFGAZ3Bd4FdQWSBRsGdgWpBXYFGwbFBakFwwV3BXgFqgWqBXgFrAXEBZMFVgWrBZQFkwV7BeAFrAX2BXwFqwV9BeAFewV8BfYFlQV9Ba0F4AWVBX4FlgXHBX4FlQVcBa0FfQXIBa0FXAXHBa4FfgWvBcgFXgWXBa8FXgWZBZcFYQVjBZkFYQWABcoF/AWaBfsFmQWBBcsF/wUaBbEFzAWyBbEFGgXkBYMFmwXkBbQFgwUcBZwFhAUdBecFnAU9BecFHQU9BQcG5wWeBQcGPQUGBoYFnQWGBQYGiAVlBc8FtgXPBbgF0AVCBewFuAVEBUMF0QXwBKAFZgXTBbsFaQVqBboFuQW+BWwF9gRtBaMF7wX2BA4GvgWMBb8FDgbXBW4FbQUPBr8FpAXZBdoFpgUUBvEFjwXBBRQGkAWPBZAFFAbdBcEFkQWnBdwF8gXyBcIFpwV1Bd4FqAUbBpIF8wV3BfQF3gX0BXcFqgXDBakFGwatBcYF4AUfBq4FxwUfBn8FrgXJBZcFmQWYBcoFYgX8BcsFgAX9Bf8FywVkBbMFsgXNBeQFmwW0BeQFAQa1BbMFhAWEBeUFtQWEBZwF5QXqBZ4FPwUGBs4FiAU/BWUF6gVlBbYF6gXOBSoGQAVABSoGnwVmBewFQgUgBesF0QW5BdIF8gTTBWgFRQahBSQFDAaKBQwGJAWiBbwFLgYuBosFogWLBS8G1QWjBdUFDQbvBaMFDQZuBdcF8AXwBY0FbgVNBsAF2AVNBtgFjgVzBqUF8QVOBtkFpQUSBtsFpgWRBagF3QX0BaoF9QWqBawF9QXEBd8FkwWsBeAF9QXfBasFkwUcBvYFqwXGBfcF4AXhBZUF9gXiBcYFrQWVBeEF+AXIBeIFrQX4BccFlQXIBa8F4gUfBscF+AX5BX8FHwaXBckFrwX5BbAFfwWYBbAF+gX6BcoFmAWZBfsFyQX9BcsF/AXMBf4FmgXNBZsF/wWxBbIF4wWyBbMF4wXmBQIGAQacBecF5QXoBecFBwadBQUGBgYGBggGzgW4BewF0AW3BUEG6wVmBe0F7AVmBaAF7QXRBe4FRAVFBmcF7gVtBtIFuQUsBroFoQULBtQFuwULBm4G1AWKBb0FSAa+BTAG1gXvBdcFbQXABQ8GpAVKBhAGjQWNBfAFSgZNBo4FEAYQBo4FjQUzBtoF2QXaBRIGpgXcBdsFFQYVBvIF3AVQBsIF8gUXBt0FqAWoBRkGFwY1BhgGwgXeBRkGqAX0BRkG3gXDBTYGxQUcBqsF3wXgBfcF9QX3BcYF4gWvBckFIAb5BfoFsAUgBskF+wWaBf4F+wWxBf4FzAXNBf8FPAbjBSQGsQXjBSUGJAazBT0G4wXNBQAG5AUABgEG5AWzBbUFPQYnBgIG5gXoBQMG5wUCBgQGnQUHBigG6AUFBp0FBAbqBekFngUIBioGzgXPBQkGtgUqBkAGnwUJBs8F0AVABkEGnwVBBrcFnwXsBe0FQwbRBesFjgbuBdEFRAbSBSsGoAUKBtMFRQa6BSwGuQVtBrkFLAYLBrsF0wW8BdQFbgaKBUgGDAYuBi8GiwVwBkgGvQW9BdYFcAbWBTAGcAZxBr4FDgbvBZQG1wVzBk4GpQVOBjMG2QUzBhEG2gURBhIG2gUUBhMG8QUWBhQGwQU0BvIFFQYWBsEF3QXdBRcGFgY1BsIFUAbzBRgGdgZRBvMFdgYZBvQFGgYbBvMFUQb1BRoG9AXDBRsGeAY2BsQFxQU2BlIGxAXfBcQFUgb3BR0G9QVUBvYFHAY5BvYFVAY5BuEF9gXiBTsG9wU5Bh4G4QUeBvgF4QWvBTsG4gUfBvgFHgYgBjsGrwX7Bf4FIQZaBvwFygX8BVoGIgYiBv0F/AWxBSMG/gU8Bv0FIgb/Bf0FPAYjBrEFJAY9BrUF5QUABuYFAQbnBSYG5QXnBQMGJgYnBgQGAgYFBgQGZAZkBj8GBQY/BgYGBQaeBSkGBwaeBekFKQY/BmcGBgZnBggGBgbpBeoFtgXSBkAGKgYJBmoGtgVBBkIG6wVEBtEFjgagBSsG7QXuBUQGtQa1BkUG7gVGBisG0gXTBZAGCwahBS0GLAahBQwGLQYuBrwFbgZIBkcGDAYuBm8GLwYvBg0G1QVxBjAGvgXvBQ0GlAYxBnEGDga/BTEGDgYPBjIGvwVKBvAF1wXABTIGDwZMBhAGSgYTBnMG8QUSBnQG2wUUBhYGEwZ0BhUG2wUYBjUGdgYbBlEGeAYaBvUFNwbfBVIGUwb1BTgGNwZTBhwG3wVTBlQGHAb1BR0GOAb3BToGHQY7BjoG9wVYBh8GHgZYBvkFHwb5BVgG+gUhBiAG+wXKBfoFWgb+BVsGIQb+BSMGWwYiBlwGPAZeBs0FPAbjBT0GJQY9Bl8GJQZeBgAGzQUmBj0G5QUABmAG5gUDBmEGJgYDBj4GYQYnBoYGBAaGBmMGBAboBT4GAwZkBgQGYwZkBosGPwYHBikGKAbSBioGCAbQBewFtAbsBUMGtAbrBUIGjgZrBrUGRAZtBkYG0gW1BgoGRQbXBgoGtQZtBmwGRgaQBtMFCgYvBm8GSQYvBkkGDQYxBnIGcQa/BTIGMQZLBjIGwAVLBsAFTQZMBk0GEAaZBnQGEgYWBpoGEwYXBk8GFgY0BlAG8gUZBncGFwZ2BjUGUAYZBhoGdwZ4BnoGwwU2BsMFegagBlIGNgYdBlUGOAZWBjkGVAY6BlUGHQZWBh4GOQY7BlcGOgZ8Bh4GVgY7Bn0GVwZYBh4GfAYgBn0GOwYhBn0GIAb6BVgGWQb6BVkGWgYiBloGfgZbBiMGfwYkBn8GIwZdBjwGXAZeBjwGggaDBiQGJQaDBiUGXwZeBmAGAAZgBicG5gWHBiYGYQauBmMGhgY+BugFYgboBWUGYgYoBmUG6AUpBmUGKAZmBj8GiwbpBbIGKQY/BmYGZwYIBmcG0gbpBbYFaAZpBkEGQAbQBbQGCQYrBvwGQwbtBSsGQwaOBtUGRAYrBkYGjwb/BmwGbQYtBpEGLAaQBm4GCwYMBkcGLQZuBpIGLgbaBpMGMAZxBtoGMAZJBpQGDQbXBbkGSga5BtcFlAZMBkoGlQaWBksGTQZzBrwGTgZOBpcGMwaXBhEGMwYRBpkGEgYVBnQGnAaaBhYGTwY0BhUGnAYXBnUGTwacBlAGNAZ1BhcGdwY3BnkGGgZ5BjcGOAagBqEGUgagBjYGegZTBqEGwQZTBlIGoQZTBsEGewZ7BlQGUwZUBnsGVgY6BlcGogajBnwGVgZ9BiEGWwapBlsGfwZ+BlwGIgaDBn8GJAaCBjwGXQaCBqsGXgZgBl4GqwY9BiYGXwYmBocGhQaGBicGYAaGBmAGrAY+BokGYQauBoYGiAY+BmIGiQauBooGYwaKBrAGYwZjBrAGZAZkBrAGiwZmBrMGZwbpBWgGsgZnBtAG0ga2BYwGaAa2BWoGjAYJBo0Gaga0Bo0GCQZCBtUGjga0BkMG/AbVBmsGRAZGBmwGjwaQBgoG1wYsBpEGbQa2BpIGbgaSBm8GLgZIBnAGRwYwBpMGcAa4BpQGSQZyBtoGcQbcBjEGMgaVBkoGuQbdBjIGSwaWBk0GTAaYBrwGcwa8BpcGTgYTBpgGcwaXBpkGEQaYBhMGmgZ0BpkGmwabBpwGdAZQBpwGnQa+BlAGnQa+BnYGUAZ3Bp4GdQa/BnYGvga/BlEGdgYaBp4GdwZRBr8GnwYaBnkGngZ4BlEGnwY4BsAGeQaiBsAGVQbABjgGVQbCBsMGewbDBlYGewY6BqIGVQbDBqMGVgZXBqQGogajBsYGfAbGBlgGfAZYBsYGpQakBlcGpwZ9BqcGVwZYBqUGWQZZBqUGpgZbBqkGfQZ9BqkGpwamBloGWQaoBn4GWgaoBloGpgaqBn4GqAZ/BoAGqQaqBlwGfgbJBlwGqgaABn8GgQbJBl0GXAaDBoEGfwZdBskGggaEBoEGgwbKBoEGhAZfBoQGgwZfBoUGhAasBmAGqwYmBoUGXwaHBq0GhQbMBoYGrAZhBq0GhwaIBoYGzAaKBq4GzgZlBq8GYgb1BosGsAYpBrEGZQb1BmYGiwbPBmYG9QayBvYGKQYpBvYGsQZmBs8GswazBtAGZwbSBmkGQAZBBmkG0wbTBkIGQQb9BrUGawa1BtYG1wbWBpAG1waRBv8GbQYuB5AG1gbYBpEGLQa2Bm4GkAbYBi0GtwZHBrcGLQZvBpIGMAeTBjEHcAZvBjAHSQaUBroGuQbcBjIG3QaVBt4GTAbdBksGAQcBB0sGlgY2B5YGTAaaBt8GmAaYBt8GuwacBpsGBgdPBr0GmgacBgYHnQZ1Br0GTwa9BnUG4AZ1Bp4G4AYLB+MGeAZ4Bp8GCwd6BngG4wbjBqAGegahBg0H5QahBqAGDQflBsEGoQbCBnsGwQblBsIGwQbEBsAGogbDBsIG5wbpBqMGwwbFBqIGpAbpBsYGowbrBqgGpgbHBqkGgAbIBscGgAaABoEGyAbuBoEGygbvBoIGyQbvBqsGggbvBqwGqwbKBoQGhQYiB6wG7waFBssGygaFBq0GywbMBqwGIgdhBvIGrQbNBogGzAaJBvIGYQbOBq4GiAbOBogGzQZiBvQGiQaKBrEHsAayBiwH9gbPBvgGswbRBrIGaAayBtEGLAf4Bl8HswZfB/kGswb5BtAGswZqBmIHjAbSBmEHaQaNBmIHagbUBo0GtAZCBmMH1Qb8Bi0HtAYtB9QGtAaPBogHKwYrBogH/Ab9BtYGtQZmB/8GkQYuB7YGkAZHBtkGtwZHBnAG2QbZBnAGMQdpB0kGMAfaBjIHkwbbBtoGcga4BmoHMwdyBjEG2wYzB5QGuAYzB7oGlAZrB5UGuQY2BwEHlgY2B0wG3gY4B5cGvAaYBrsGvAa8BrsGBAe8BgQHOAc4BwMHlwaXBgMHmQaZBgMHmwabBgMHBgeaBr0G3wadBgYHCAcHB70G4AYIB74GnQbhBuAGngYJB74GCAcJB78GvgbhBp4G4ga/BgkHnwYJBwsHnwZ5BuIGngbABuIGeQbkBuIGwAagBuMGDAcNB6AGDAfkBsAGxAbkBsQG5gYOB8IG5QYOB+cGwgbmBsQG6AYSB8MG5wbFBsQGogbEBsUG6AYSB+kGwwbpBuoGxgakBhgHxQbqBusGxgalBsYG6wanBhgHpAbrBqYGpQapBuwGpwYaB6gG6wbHBuwGqQYaB6oGqAbtBqoGGgftBh8HqgYfB8kGqgaBBu4GyAbvBskGHwfKBssGUwdTB8sG8AbLBvEG8AYjB8wGIgcjBycHzAatBvEGywbxBq0G8gbNBswGJweJBigH8gbzBs4GzQavBvQGYgZlBrEGrwaxB/UGsAb1Bl0Hzwb3Bs8GXQfPBvcG+AbRBmgGjAb7BtIG0AbSBvsGYQdhB9MGaQZCBtMGYwdlB9UGYwfVBmUH/Qb9BmsG1QZsBv4GjwaKB9YG/QZsBv8G/gaLBy4H1gZoB5EG2Aa2Bi4HLweSBrYGAAeSBgAHMAeTBjIHMQdqB7gGaQe4BkkGaQc0B9sGMQY0BzEG3AZrB7kGugbcBt0GNQfeBpUGawc1B90GAQdsBwEHNgc4BwQHNwcFBzgHAgcDBzgHBQffBjkHuwa7BjkHBAc7BzkH3wZwBwYHAwc7B98GvQY7B70GBwcIBwYHcAcHB+AG4QY+BwkHCAcKBwsHCQdAB+MGCgcKB+MGCwdCB+IG5AYMB+MGQAdEBw4HDQcNBw4H5QbmBg8HQwcPBxAHQwdDBxAHRAdEB+cGDgdEBxAH5wYPB+YG6AYPBxEHEAcSB+cGEAcQBxEHEgcPBxQHEQfoBhQHDwfFBhQH6AYRBxUHEgcUBxMHEQcRBxMHFQcSBxUH6gYSB+oG6QYYBxYHxQbFBhYHFAcUB0cHEwcVB+sG6gZHB0UHEwcTB0UHFQcWB0cHFAcXB+sGFQcVB0UHFwfsBhkHpwYZBxgHpwYXBxoH6wYaBxcHSgfsBhsHGQfHBhsH7AbHBh4HGwccBxoHSgccB+0GGgfIBh4HxwbIBu4GHgfuBiAHHgftBiEHHwchB+8GHwfuBsoGIAfKBlMHIAdPByIHIQchByIH7wZXByMHTwdPByMHIgdXByYHIwclB/AGJAclB1MH8AbxBiQH8AYnByYHfQcnByMHJgfyBigH8QYnB30HKQcpB80GJwfzBs0GKQeJBlsHKAeJBvQGWwexB4oGzgaAB/UGsQf1BoAHgQeBB10H9QaxBvYGggcqB/YGLAcrB/gG9wYrB18H+AbRBvoGLAfRBowG+gb5BvsG0AbUBmIHjQZhB6QH0wbTBqQHYweIBy0H/Ab+BogHjwb/BokH/gaLB9YGigdoB2YHkQa3BmgH2AYvBwAHtgapB7cG2QaOB2oHaQfaBtsGMgc0B5AH2wbcBjUHNAcBB5IHNQdsB5IHAQeRBzYH3gY3BwQHOQc3BwIHOAc6BwMHBQc6B3AHAwcHBzwHOwdwBz0HCAfhBjwHBwfhBj8HPAc+BwgHPQc+B3YHCgcKBwkHPgfiBj8H4QY/B+IGQgdABwoHdgdBBwwHQAfmBkIH5AZEB3gHQwdBBw0HDAd4Bw0HQQd4B0QHDQdCB+YGQwcZBxYHGAdIBxYHGQdHB0YHRQdIB0YHFgcWB0YHRwdFB0oHFwdFB0kHSgdJB0UHRgcbB0sHGQcZB0sHSAdJB0wHSgdLBxsHHgdLB00HeQdLBx0HTQdMBxwHSgcdB0sHHgdMB00HTgdOBxwHTAdNB1IHTgdOB08HHAdPB+0GHAcdB1AHTQdNB1AHUgdOB1IHTwdPByEH7QYdBx4HIAcdByAHUAdQB1EHUgcgB1QHUAcgB1MHVAdSB1cHTwdQB1QHUQdRB1cHUgdUB1UHUQdRB1UHVwdUByUHVgdUB1MHJQdUB1YHVQckB1gHJQclB1gHVgdVB1kHVwdXB1kHJgdaB1gHJAfxBloHJAcmB1kHfQcoB1oH8QZ9B5wHKQecB/MGKQevBvkH9AaxBlwHrwaxBoIHXAf2Bl4HggddB54H9wb2BioHXgcrB54Hgwf3Bp4HKweEByoHLAf6BmAHLAcsB2AHhAcrB6IHXwdfB6IH+Qa0B/sG+QaMBocH+gZiB4cHjAbUBqUHYgeIB2QHLQf9BmUHuAf+BokHiAe4B4oH/Qb/BmYHiQdnB2YHaAe3BqkHaAeNBwAHLwfLBzAHAAdpBzAHywesB7oGMweRB94GawdtBzcHOQdtBwIHNweTBwUHAgeTBwIHbQeTBzoHBQdvBzkHOwc5B28HbQeTB24HOgc7B3EHbwduB3AHOgc8B3EHOwduBz0HcAc8B3MHcQduB3IHPQc8Bz8Hcwc9B3IHPgc/B3QHcwd1B3YHcgd2Bz4HcgdCB3QHPwd0B0IHdwd1B3gHQQd1B0EHQAd1B0AHdgd3B0MHeAd3B0IHQwd5B0YHSAdGB3kHSQd5B0gHSwd5B0wHSQd5B00HTAeYB1YHewdVB5gHegdWB5gHVQdYB3sHVgd6B1kHVQdaB3sHWAd6B3wHWQdZB34HfQdZB3wHfgd/B1oHKAd9B34HnAdbB38HKAewB84G8waxB84GsAddB4EHngcqB4QHnweEB4UHnweGB4MHwgeGBysHgweEB2AHhQeiBysHhgdgB/oGxgeiB8UH+Qa2B4cHYgfUBi0HpQdjB6QHZQcuB4wHLweNBy8HjAeqB6kH2QYAB40HywcxB6oH2QYyB6oHMQfLB44HaQerB6oHMgfbBqsHMgesB2oHjgfOB48H2waPB6sH2waQB84H2wasBzMHageQBzQHrQdrB7oGzwetBzQHNQdsBzYHvwe/BzYHkQeTB20HbwdvB5QHkweTB5QHlgeTB5YHbgdxB3MHbwdvB3MHlAeWB3IHbgdzB5UHlAeVB5cHlAeUB5cHlgeXB3UHlgd1B3IHlgd3B3MHdAdzB3cHlQeXB5UHdQeVB3gHdQeVB3cHeAeYB3sHmQeYB68HegevB5oHegdaB5sHmQd7B1oHmQd6B5oHfAd/B5sHWgfzBpwHsAedB1wHggeCB14HnQefB14HKgfCB4MHngefB4UHoAeFB8IHsweFB4YHwgejB4UHYAeFB6MHoQeFB6EHhgeiB4YHoQejB2AHxgehB6MHwwehB8MHogfFB6IHwwfGB/oGhwfFB7QH+Qa1B2EH+wa0B7UH+wZiB6UHtgdhB7UHpActB6cHpQelB6cH3AemB2UHpAemB7gHZQdkB6cHLQeIB7kHZAe5B4gHiQfIB4oHuAeoB4oHyAdmB2cHiQeoB4sHige6B4sHqAe6By4HiwdnB2gHuwe6B4wHLge6B8oHjAe8B7sHaAe8B2gHqQfiB44HyweQB60HzgfPB7oGrAeRB2sHzwetBzUHkgeuB5IHbAeuB2wHvwf2B68HmAeZB8AHmAf2B5oHrweaB/gHfAd8B/gHfgfUB7AHnAevBvoH+QeBB4AHwQdeB7IHnQfBB0EIngeeB4EHwQefB7IHXgeeB0EIwgegB4UHswfEB6MHxgejB8QHwwfXB8UHwwelB9sHtge1B8cHpAfHB6YHpAenB7cH3AfqB7gHpgdkB7kHpweJB98HuQe6B6gHyQfhB40HjAfhB8sHjQe9B6kHqgerB8wHqgerB80HzAfkB6wH4gfiB6wHjgfOB60HvgfQB5EHzwetB5IH0QfRB5IHrge/B5EH0AeYB8AH0gfSB/YHmAfTB5oH9gfTB/gHmgfUB34H+Ad+B9QHnAcGCLEHsAeyBxsInQcbCPsHnQefB9YHsgegB9YHnwfCB+YHoAfmB8IHQQigB7MHwgfDB8QH5wfDB+cH1we2B8YHhwfbB8YHtgfFB9kHtAfZB7UHtAe1B9kHxwfcB9sHpQe3B6cHuQfqB94HuAfeB8gHuAfsB6gHyAeJB+AH3wdnB+AHiQfJB6gH7Ae7B+AHZwfJB8oHugfKB+EHjAepB70HvAfuB8sH4QfMB70HqgePB80HqwfkB88HrAe+B/EHzgfQB88H8Ae+B60H0Qf2B9IH9QebB/cHmQebB38HGQiAB7EHBgjVB8EHgAdfCNYHoAdfCKAH5gfoB8QHxgfYB8UH1wfZB8UH2Af8B8YH2wfaB8cH2QfbB9wH6QfqB6YHxwe3B7kH3QffB/8HuQfsB8gH3gcACMkH7AftB8oHyQcCCLsHvAfhB8oH7Qe8B70HAgjuB+IHywfNB48H7wfjB+QH4gfOB+8HjwfxB+8HzgfwB88H5AfxB74H5QfzB9AH8AflB74H0QflB9EH8gfyB9EHrgfyB64H8wfzB64HvwfzB78H0AfAB5kHPwgZCPcHmwdbBy8IfwcGCLAHGghcB50HMQgHCOYHQQjnB8QH6AcKCNcH5wfoB8YH/Af8BwgI6Af8B9sH6QfYB9oH2Qe3B+kH3AfaB+oHxwcOCOoH2gfpB7cH/Qf+B94H6gf/B90HuQfrB94H/gfrB+wH3gf/B98H4AfgB7sHAQjtB8kHAAgBCLsHAggRCAIIvQcECL0HzAcECMwHzQfuB+MH4gcECM0H7wfjB/AH5Af0B/MH8Ac/CJkHLAjABz8I0gfSBz8IFwiZB/cHLAjUB/gHUQj0Bi8IWwcaCLAH1AdcB/oHrwZcBzEI+gcGCNUHgAeyB0IIGwjWB0IIsgcKCNgH1wfnB+gHCggKCAsI2AcMCNoH2AfpBw0I/AcICPwHDQgMCA4I2gcfCOoHDgjdB/0HtwcfCP4H6gcPCN0H/wcACOwH6wcBCP8H4AfrByQIAAgkCO0HAAgQCO0HJAgQCOEH7QcQCAMI4QcECBEIvQcDCO4H4QcDCOMH7gfvBxMIBAgTCO8HFAgFCPAH4wcUCO8H8QcUCOUHKggFCPQH8AcUCPEH5QcqCOUH8gfyB/MHFggWCPMH9AfSBxcI9Qf1B9MH9gcZCBgI9wcuCPgH0wcvCBkIfwf0Bl4ILwjUBzAIGgj5B14I9AbVB0AIwQdBCMEHQAgJCOgHCAgJCAoI6AcLCBwI2AccCAwI2AcICA0IHQgNCOkH/QchCP4HHwj9B90HDwj9Bw8IIAghCOsH/gf/BwEIDwgjCA8IAQgQCCQIJQgBCCYIIwgCCCYIAQgmCAIIEQgTCBEIBAgSCOMHAwgSCAUI4wcrCPQHBQgqCPIHFQjyBxYIFQgVCBYIKwgWCPQHKwhQCPUHFwguCNMH9QcwCNQHUQj6B14I+QcaCFIIBghSCGYIBgidB1MIMQhaCEAI1QedB/sHUwhoCEEIQAhfCOYHbwhvCOYHBwgKCAkICwgICB0ICQgJCB0IMggJCEMICwgeCB0IDQgcCDMIDAj9Bx4IDQgzCA4IDAgzCB8IDggeCP0HIAgiCOsHIQgiCCQI6wclCCQIIgg5CBAIJQgnCAMIEAgnCBAIOQgRCCgIJggTCCgIEQgnCBIIAwgnCCkIEggoCBMIFAgoCBQIOwg7CCoIFQgpCAUIEgg7CBQIKggpCCsIBQg9CBUIKwgtCPUHUAgtCC4I9QdRCPgHLggGCFoI1QdDCAkIMggcCAsIQwg0CB0IHggdCDQIMghDCDMIHAgyCEUIQwhECB8IMwgeCDUINAhECDMIQwggCDUIHgghCB8IRAggCA8INQhECEcIIQgPCDYINQhHCCIIIQgPCCMINghHCCUIIghHCDcIJQgjCDgINgg3CDkIJQg4CCMIJggoCDgIJgg5CD4IJwg4CCgITwhPCCgIOwg+CCkIJwhPCDsIPAg6CCkIPggVCDwIOwg8CBUIPQg9CCsIOgg6CCsIKQgsCFsIPwg/CFkIFwgXCFkIUAgsCPcHWwgYCFwI9wdRCC4ILQhSCBoIMAhaCAYIZgj7B1QIUwgbCFQI+wc0CEYIMghFCDIIRghDCEUIRAg1CEkINAg0CEkIRghFCEgIRAhGCFUIRQhFCFYISAhICEcIRAhGCEkIVQg1CDYISQhICEsIRwg2CEoISQhKCEwISQhLCDcIRwg2CDgISgg5CDcISwhLCFgITQhKCE8ITAhKCDgITwhMCE8ITghLCD4IOQhLCE0IPghOCE8IPAhOCDwIPQhNCE4IPQhNCDoIPghNCD0IOgg/CFsIcgg/CHIIWQj3B1wIYQj3B2EIWwgZCFwIGAh1CGgIQAh1CEAIWghCCFQIGwgHCEEIaAhWCEUIVQhYCEgIVghVCFgIVghJCFcIVQhVCFcIWAhYCEsISAhJCEwIVwhXCE0IWAhMCE4IVwhXCE4ITQhQCFkIaQhQCGkILQhpCGIILQhjCFEILQhdCFwIGQgwCFEIYwgvCF0IGQhSCDAIZQj6BzEIXghmCHQIWghCCNYHfQhZCHIIYAhZCGAIaQhiCGMILQhlCDAIYwgvCG0IXQheCG0ILwhCCH0IVAhbCGEIbAhbCGwIcghpCGoIYghqCGsIYghhCFwIiQiJCFwIZAhrCGMIYghrCHMIYwhcCF0IZAheCHwIbQheCDEIfAhaCHQIdQhoCHUIZwhvCAcIZwhnCAcIaAjWB18Idgh2CF8IbwhgCHIIcAhgCHgIaQhhCIkIbAigCGUIYwhmCFIIZQhuCFMIVAh9CG4IVAh9CNYHdghqCHgIcQhgCHAIeAhpCHgIaghqCHEIeQhqCHkIawh5CIoIawiKCHMIawhkCIsIiQigCGMIcwhdCIwIZAirCGUIoAh7CGYIZQiQCDEIUwhxCH8Idwh4CHAIfwh4CH8IcQhyCGwIhQhyCIUIcAh3CHkIcQh5CHcIgwiDCIcIeQh5CIcIigh6CHMIigihCIsIZAihCGQIjAh6CKAIcwhdCKwIjAhtCKwIXQhtCI0IrAh7CGUIqwh8CI0IbQh8CDEIkAiPCHUIdAhTCG4IkAhuCH0IkQh/CJUIkwh3CJMIfgiDCH4IggiECIMIggh/CJMIdwh+CIMIdwiECIIIgAibCIMIhAiHCIMImwiGCIQIgAiGCIAImAiFCIEIcAhwCIEIfwibCIQIhgiJCJkIbAhsCJkIhQiHCJsIiAiKCIcIiAiICHoIigh8CI4IjQh7CK0IZghmCK0IdAh8CJAIjgitCI8IdAiRCJAIbgiiCGcIjwhnCHUIjwhnCJIIbwh9CLAIkQh+CKUIowh+CKMIlAiTCJUIpQiTCKUIfgh+CJQIggiCCJQIlwiACIIIlwiACJcIlgiACJYImAiYCJYIpwiBCJUIfwiYCKcIqAiaCJgIqAiFCJkIgQiYCJoIhgiGCJoIqQi4CJkIiQicCIgImwibCJ0InAieCJsIhgidCJsIngieCIYIqQiLCLgIiQiICJwInwifCHoIiAifCKAIegisCKEIjAitCHsIqwiSCGcIogiwCH0IdgilCMQIowiUCKMIpAiUCKQIxgiVCLEIpQiUCMYIpgiUCKYIlwiyCJcIpgiyCJYIlwiyCKcIlgiBCLMIlQiZCLMIgQi1CKgIpwi0CLMImQioCLUItgioCLYImgi4CLQImQiaCLYIqQi8CJ0IuwidCJ4Iuwi7CJ4IqQihCLgIiwi8CJwInQi9CJ8InAicCLwIvQi9CKAInwi9CKsIoAisCKoIoQiNCK4IrAivCI0IjgitCL8IjwiOCJAIrwiiCI8IvwjCCJAIkQiRCLAIwgiwCHYIkgiSCHYIbwjFCKMIxAikCKMIxQilCLEIwwilCMMIxAizCMcIsQiVCLMIsQi1CKcIsgjUCLYItQi3CLQIuAi2CLoIqQi6CLkIqQi5CLsIqQihCNYIuAihCKoI1gjMCKsIvQjXCKoIrgiuCKoIrAirCMwIrQiNCL4IrgiNCK8IvgiQCMAIrwjCCMAIkAjBCKIIvwjBCJIIogjQCMQIwwjFCMQI0AjSCLEIxwjRCKYIxgjRCMgIpgjJCMcIswjICLIIpgiyCMgI0wi1CLII0wjJCLMItAjUCLUI0wi0CLcIyQi8CLsIygi5CMoIuwjKCL0IvAi9CMoIywjLCMwIvQi+CNcIrgjNCK0IzAi/CK0I3gjOCL4IrwjACM4IrwjBCL8I3gjCCLAIzwjPCLAIkgjPCJII2gjaCJIIwQjFCOEIpAikCOEIxgjhCNEIxgixCNII2wjDCLEI2wjJCNIIxwjcCNMIyAjVCMkItwjWCNUItwjkCLYI1Ai4CNYItwjkCLoItgjdCLoI5Ai5CLoI3Qi5CO8IygiqCOUI1giqCNcI5QjNCMwIywjYCNcIvgjNCN4IrQjYCL4IzgjACMII2QjfCNoIwQjZCMIIzwjgCMUI0AjrCOEIxQjbCOAIwwjDCOAI0AjsCNEI4QjcCMgI0QjcCPcI0wjUCNMI4wjkCNQI4wjdCP0IuQjLCMoI8AjwCM0IywjNCPEI3gjYCM4I5wjnCM4IwAjnCMAI6AjfCMEI3gjoCMAI2QjqCNoI3wjPCNoI6gjgCOsIxQjsCO0I0QjbCNII4gjcCNEI7QjSCMkI4gjJCNUI+AjVCNYI+AjjCPkI5AjkCPwI3QjvCLkI/QjKCO8I/gjXCOYI5QjwCMoI/gjmCNcI2AjNCPAI8QjYCOcI/wjpCOgI2QjPCOkI2QjpCM8I6gjrCOwI4QjbCPQI4AgBCeAI9Aj0CNsI9QjbCOII9QjiCO4I9QjcCO0I9gjJCO4I4gj2CPcI3Aj4CO4IyQjjCNMI+Qj5CPoI5AjWCOUI+Aj8COQI+gj8CP0I3Qj/COYI2AjxCPAIBwkGCf8I5wjfCN4I8gjyCN4I8QjoCAYJ5wjpCAYJ6AjzCOoI3wgBCesI4AgJCewI6wjsCAIJ7QgCCfYI7QjTCPcI+QjlCPsI+Aj8CBYJ/QjlCOYIBQnvCP0IFgn+CO8IFgn+CAcJ8AjpCA0JBgkNCekIAAkACekI6ggACeoI8wjzCN8I8ggBCQkJ6wgJCRsJ7AgKCQEJ9AgbCQIJ7Aj0CPUICgkKCfUIAwnuCAMJ9QgDCe4IBAn3CPYICwkMCfcICwnuCPgIBAkMCfkI9wj4CPsIBAkMCfoI+QgUCfoIDAnlCAUJ+wgUCfwI+ggWCfwIIAkZCQAJ8wgICQkJAQn2CAIJEAkQCSQJ9ggkCQsJ9gj7CAUJEwkUCSAJ/AjmCP8IBQn/CBcJFQkGCRcJ/wgWCRgJ/ggYCQcJ/gjxCA4J8gjxCAcJDgkZCfMIGgkaCfMI8ggJCQgJDwkICQEJCgkJCQ8JGwkbCRAJAgkKCQMJEQkSCQMJBAkSCREJAwkLCSQJHAkMCQsJHAn7CBIJBAkeCQwJHAkeCRQJDAkUCR8JIAn/CBUJBQkqCRYJIAkqCRgJFgkACSsJDQkYCQ4JBwkaCfIIDgkICSEJDwkPCSIJGwkKCSMJCAkiCTAJGwkbCTAJEAkRCSMJCgkQCTAJJAn7CB0JEgkeCRwJJwkTCR0J+wgTCSgJHQkTCQUJKAkeCR8JFAkVCRcJBQkqCSAJHwkXCQYJKwkGCQ0JKwksCRgJKgkACRkJLQkaCS0JGQksCRoJDgkOCRgJLAkiCQ8JIQkjCS4JCAkICS4JIQkRCSUJIwkmCSUJEQkwCTEJJAkcCSQJMQkSCSYJEQknCRwJMQkdCSYJEgkeCSkJHwkXCSgJBQkyCSoJHwkACS0JKwkaCSwJNAktCRoJNAkvCSEJLgk/CSIJIQk/CSEJLwkiCT8JNQkiCTUJMAklCTcJIwk1CTEJMAkdCToJJgknCTEJOQkeCTkJPAkeCScJOQkoCToJHQkeCTwJKQkXCTsJKAkzCTsJFwkyCR8JKQkrCTMJFwkrCS0JMwk+CSoJMgksCT4JNAk+CSwJKgkuCSMJNwkuCTcJNgkuCTYJLwkvCTYJPwk3CSUJJgk3CSYJOAkxCTUJOQk4CSYJOgk8CTkJQQkoCTsJOgk9CTIJKQk9CSkJPAk9CT4JMgkzCS0JRAlECS0JNAlECTQJQwlDCTQJPgk2CTUJPwk2CUUJNQk3CUYJNgk3CTgJRglACTUJRQlACTkJNQlACUEJOQk7CTgJOgk4CTsJQglBCUMJPQk9CTwJQQkzCUIJOwlECUIJMwlDCT4JPQlGCUUJNglFCUYJRwlHCUAJRQlGCUgJRwk4CUIJRglGCUIJSAlHCUEJQAlCCUQJSAlICUMJRwlHCUMJQQlICUQJQwk=";function Vh(i){const e=i.attributes.position;for(let o=0;o<e.count;o++){const l=e.getX(o),c=e.getY(o),u=e.getZ(o),A=Math.sign(l),h=Math.abs(l),p=ct(.36,.78,c)*(1-ct(1.09,1.32,c))*(1-ct(.28,.46,h)),_=1-ct(.12,.31,c),E=ct(.48,.62,h)*(1-ct(.75,.93,c));e.setXYZ(o,l*(1-.135*p)-_*(l-.17*A)*.16-E*(l-.68*A)*.23,c+E*(.025*(.72-c)-.018),u*(1-.16*p)-_*(u*.43+.034)-E*(u-.066)*.31)}const t=i.index.array,n=Array.from({length:e.count},()=>[]);for(let o=0;o<t.length;o+=3){const l=t[o],c=t[o+1],u=t[o+2];n[l].push(c),n[c].push(u),n[u].push(l)}const r=[];for(let o=0;o<e.count;o++){const l=e.getY(o),c=Math.abs(e.getX(o)),u=.48*(1-ct(.18,.38,l))+.33*ct(.48,.64,c)*(1-ct(.77,.97,l));u>0&&r.push({i:o,weight:u})}const s=e.array.slice();for(let o=0;o<9;o++){s.set(e.array);for(const{i:l,weight:c}of r){const u=n[l];for(let A=0;A<3;A++){let h=0;for(const p of u)h+=s[3*p+A];e.array[3*l+A]+=c*(h/u.length-s[3*l+A])}}}let a=1/0;for(const{i:o}of r)a=Math.min(a,e.getY(o));for(const{i:o}of r)e.setY(o,e.getY(o)-a*(1-ct(0,.32,e.getY(o))));i.computeVertexNormals()}function id(i){const e=Hh(i),{body:t,spine:n,head:r,sides:s}=e;Vh(t.geometry),r.scale.setScalar(1.07);const a=kh(e);function o(l,c,u=0,A=!1){a.animate(l,c,0,!1,0,0,0,0);const h=l*1.84+.12*Ie(l*.84),p=Ie(h),_=Ie(h-.34),E=Ie(l*.91),d=l%23,f=A?0:ct(14,14.6,d)*(1-ct(16.65,17.45,d)),x=(d-14.5)*Math.PI*1.88,T=f*Ie(x),B=f*Ke(x*2);n.scale.set(1+.025*p,1+.044*p+.034*B,1+.039*p),n.position.y=.27+.011*_-.009*f,n.rotation.set(.025-.027*p+.054*f,.041*E+.25*T,.016*Ie(l*1.16)+.123*T),r.rotation.set(-.061+.029*Ie(h-.64)+.074*B,.065*Ie(l*.81)+u*.69-.14*T,.021*Ie(l*1.28)-.102*f*Ie(x-.65));for(const{s:C,arm:S,elbow:g}of s){const v=f*(.5+.5*C*Ie(x-.48));S.rotation.z=C*(-.432+.032*_+.057*C*E+.73*v),S.rotation.x=-.04+.042*Ie(h-.65)+.04*C*E-.51*v,g.rotation.x=-.14-.04*_-.63*v}}return{...a,preview:o}}export{_n as B,Ge as C,Wh as D,Jh as H,xs as I,Hi as M,Et as O,fi as P,Zt as Q,yr as S,$s as T,k as V,Zh as W,Ie as a,Ke as b,Hh as c,ed as d,Gt as e,Kh as f,wo as g,$h as h,yo as i,Jt as j,Yh as k,zh as l,jh as m,qh as n,nd as o,Cn as p,id as q,ta as r,ct as s,Ji as t,td as u,Vn as v,Nh as w,_a as x,Xh as y};
