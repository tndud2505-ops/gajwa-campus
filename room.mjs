import { DurableObject } from "cloudflare:workers";

export default {
  fetch(request, env) {
    if (new URL(request.url).pathname !== "/meet" ||
        request.headers.get("Origin") !== "https://tndud2505-ops.github.io" ||
        request.headers.get("Upgrade")?.toLowerCase() !== "websocket")
      return new Response(null, {status:403});
    return env.ROOM.getByName("gajwa").fetch(request);
  }
};

export class Campus extends DurableObject {
  fetch() {
    const now = Date.now();
    for (const ws of this.ctx.getWebSockets()) {
      if (now - ws.deserializeAttachment().time > 15000) ws.close(1000);
    }
    if (this.ctx.getWebSockets().filter(ws=>ws.readyState===1).length >= 12)
      return new Response(null, {status:503});
    const [client, server] = Object.values(new WebSocketPair());
    this.ctx.acceptWebSocket(server);
    server.serializeAttachment({id:crypto.randomUUID().replaceAll("-",""),time:now});
    return new Response(null, {status:101, webSocket:client});
  }

  webSocketMessage(ws, raw) {
    const now = Date.now(), previous = ws.deserializeAttachment();
    if (typeof raw !== "string" || raw.length > 768 ||
        (previous.player && now-previous.time < 75)) return ws.close(1008);
    let row;
    try { row = JSON.parse(raw); } catch { return ws.close(1008); }
    const {position,yaw,character,moving,waving,jump,landing,landingLeft} = row ?? {};
    if (!Array.isArray(position) || position.length!==3 ||
        !position.every(n=>Number.isFinite(n) && Math.abs(n)<5000) ||
        !Number.isFinite(yaw) || Math.abs(yaw)>=8 ||
        !["jinu","yellow-sub"].includes(character) ||
        typeof moving!=="boolean" || typeof waving!=="boolean" ||
        !Number.isFinite(jump) || jump<0 || jump>2) return ws.close(1008);
    const id = previous.id;
    const player = {id,position,yaw,character,moving,waving,jump,
      landing:Number.isSafeInteger(landing)?landing:0,
      landingLeft:Number.isFinite(landingLeft)?Math.max(0,Math.min(1500,landingLeft)):0};
    ws.serializeAttachment({id,player,time:now});
    const players = [];
    for (const peer of this.ctx.getWebSockets()) {
      if (peer.readyState!==1) continue;
      const other = peer.deserializeAttachment();
      if (now-other.time>15000) peer.close(1000);
      else if (other.id!==id && other.player && now-other.time<4400) players.push(other.player);
    }
    ws.send(JSON.stringify({id,players}));
  }
  webSocketClose(ws) { ws.close(1000); }
  webSocketError(ws) { ws.close(1011); }
}
