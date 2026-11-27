# Voice for Console

A small browser voice-room prototype with a Donut SMP inspired theme.

## Deploy
- Push this repository to GitHub.
- Create a Render Web Service connected to this repository.
- Build command: `npm install`
- Start command: `npm start`
- Render will provide HTTPS automatically.

## Important limitations
- This is a prototype, not a production-ready public voice service.
- It uses a public STUN server only. Some networks require a TURN relay for audio to connect.
- Room codes are not private or authenticated. Anyone who knows a code may join.
- No Microsoft account authentication or Minecraft identity verification is performed; entered names are display labels only.
- Players generally need to open this site on a phone, tablet or computer while playing on console.
- Use a private room code and do not share personal information.
