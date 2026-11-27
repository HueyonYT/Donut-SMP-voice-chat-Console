const socket = io();
const form = document.querySelector("#join-form");
const usernameEl = document.querySelector("#username");
const roomEl = document.querySelector("#room");
const statusEl = document.querySelector("#status");
const peersEl = document.querySelector("#peers");
const countEl = document.querySelector("#count");
const muteBtn = document.querySelector("#mute");
const leaveBtn = document.querySelector("#leave");
const joinBtn = document.querySelector("#join");
let localStream, roomCode, muted = false;
const connections = new Map();
const names = new Map();
const config = { iceServers: [{ urls: "stun:stun.l.google.com:19302" }] };
function status(s){statusEl.textContent=s}
function render(){peersEl.replaceChildren();for(const [id,name] of names){const li=document.createElement("li");li.textContent=name;peersEl.append(li)}countEl.textContent=(names.size+1)+" / 12"}
async function connectPeer(id, offerer){
 const pc=new RTCPeerConnection(config);connections.set(id,pc);
 localStream.getTracks().forEach(t=>pc.addTrack(t,localStream));
 pc.ontrack=e=>{let a=document.getElementById("audio-"+id);if(!a){a=document.createElement("audio");a.id="audio-"+id;a.autoplay=true;document.body.append(a)}a.srcObject=e.streams[0]};
 pc.onicecandidate=e=>{if(e.candidate)socket.emit("signal",{to:id,signal:{candidate:e.candidate}})};
 if(offerer){const offer=await pc.createOffer();await pc.setLocalDescription(offer);socket.emit("signal",{to:id,signal:{description:pc.localDescription}})}
 return pc;
}
form.addEventListener("submit",async e=>{e.preventDefault();joinBtn.disabled=true;try{localStream=await navigator.mediaDevices.getUserMedia({audio:true});roomCode=roomEl.value.trim();socket.emit("join-room",{room:roomCode,username:usernameEl.value.trim()});status("Connecting…")}catch(err){status("Microphone permission is needed. Check browser settings.");joinBtn.disabled=false}});
socket.on("room-peers",async peers=>{for(const p of peers){names.set(p.id,p.username);await connectPeer(p.id,true)}render();status("You're in the room. Keep this page open.");muteBtn.disabled=false;leaveBtn.disabled=false});
socket.on("peer-joined",async p=>{names.set(p.id,p.username);render();await connectPeer(p.id,false)});
socket.on("signal",async({from,signal})=>{let pc=connections.get(from);if(!pc)pc=await connectPeer(from,false);if(signal.description){await pc.setRemoteDescription(signal.description);if(signal.description.type==="offer"){const answer=await pc.createAnswer();await pc.setLocalDescription(answer);socket.emit("signal",{to:from,signal:{description:pc.localDescription}})}}else if(signal.candidate){try{await pc.addIceCandidate(signal.candidate)}catch{}}});
socket.on("peer-left",id=>{connections.get(id)?.close();connections.delete(id);names.delete(id);document.getElementById("audio-"+id)?.remove();render()});
socket.on("room-count",n=>countEl.textContent=n+" / 12");
socket.on("join-error",msg=>{status(msg);joinBtn.disabled=false;localStream?.getTracks().forEach(t=>t.stop())});
muteBtn.addEventListener("click",()=>{muted=!muted;localStream?.getAudioTracks().forEach(t=>t.enabled=!muted);muteBtn.textContent=muted?"Unmute mic":"Mute mic"});
function leave(){connections.forEach(pc=>pc.close());connections.clear();names.clear();localStream?.getTracks().forEach(t=>t.stop());localStream=null;socket.disconnect();status("You left the room. Refresh to join again.");muteBtn.disabled=true;leaveBtn.disabled=true;joinBtn.disabled=true}
leaveBtn.addEventListener("click",leave);
