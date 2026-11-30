import { Peer } from 'peerjs';

const PEER_PREFIX = 'ttt-p2p-room-';
const BC_PREFIX = 'ttt-bc-room-';
const MAX_TRACKED_MESSAGE_IDS = 200;

const PEER_CONFIG = {
  debug: 1,
  config: {
    iceServers: [
      { urls: 'stun:stun.l.google.com:19302' },
      { urls: 'stun:global.stun.twilio.com:3478' }
    ]
  }
};

/**
 * Generates a 6-digit numeric room code string (`100000`..`999999`).
 */
export function generateRoomCode() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

/**
 * Manages a 1v1 multiplayer session over dual transports:
 * 1. WebRTC DataChannel via PeerJS for cross-device internet play.
 * 2. BroadcastChannel for zero-latency local multi-tab testing/play.
 * Messages carry a unique `msgId` so duplicate deliveries across both
 * transports are safely ignored.
 */
export class OnlineSession {
  /**
   * @param {object} options
   * @param {'host'|'guest'} options.role
   * @param {string} options.roomCode
   * @param {Function} [options.onConnected]
   * @param {Function} [options.onDisconnected]
   * @param {Function} [options.onMessage]
   * @param {Function} [options.onError]
   */
  constructor({ role, roomCode, onConnected, onDisconnected, onMessage, onError }) {
    this.role = role;
    this.roomCode = roomCode;
    this.onConnected = onConnected;
    this.onDisconnected = onDisconnected;
    this.onMessage = onMessage;
    this.onError = onError;

    this.peer = null;
    this.connection = null;
    this.broadcastChannel = null;
    this.isConnected = false;
    this.processedMessageIds = new Set();
    this.destroyed = false;

    this.init();
  }

  /**
   * Initializes both BroadcastChannel (if available) and PeerJS transport.
   */
  init() {
    this.initBroadcastChannel();
    this.initPeerTransport();
  }

  initBroadcastChannel() {
    try {
      if (typeof window === 'undefined' || !('BroadcastChannel' in window)) return;

      this.broadcastChannel = new BroadcastChannel(BC_PREFIX + this.roomCode);
      this.broadcastChannel.onmessage = (event) => {
        this.handleIncomingData(event.data, 'broadcast');
      };

      if (this.role === 'guest') {
        // Delay slightly so a freshly mounted host listener is ready to respond
        setTimeout(() => {
          if (!this.destroyed) {
            this.sendBroadcast({ type: 'HANDSHAKE_GUEST_HELLO' });
          }
        }, 150);
      }
    } catch (e) {
      console.warn('BroadcastChannel not supported or restricted:', e);
    }
  }

  initPeerTransport() {
    try {
      if (this.role === 'host') {
        this.peer = new Peer(PEER_PREFIX + this.roomCode, PEER_CONFIG);
        this.peer.on('connection', (conn) => this.setupPeerConnection(conn));
        this.peer.on('error', (err) => this.handlePeerError(err));
      } else {
        this.peer = new Peer(PEER_CONFIG);
        this.peer.on('open', () => {
          const conn = this.peer.connect(PEER_PREFIX + this.roomCode, { reliable: true });
          this.setupPeerConnection(conn);
        });
        this.peer.on('error', (err) => this.handlePeerError(err));
      }
    } catch (err) {
      console.error('Peer initialization failed:', err);
    }
  }

  handlePeerError(err) {
    const isNetworkErr =
      err.type === 'network' || err.type === 'server-error' || err.type === 'socket-error';

    if (this.role === 'host') {
      if (err.type === 'unavailable-id') {
        this.onError?.('Room code is already in use by another host. Please generate a new code.');
      } else if (isNetworkErr && !this.isConnected) {
        this.onError?.('Unable to reach the signaling server. Check your internet connection or try local tabs.');
      } else {
        console.warn('PeerJS Host warning:', err);
      }
      return;
    }

    console.warn('PeerJS Guest error:', err);
    // Suppress PeerJS errors when BroadcastChannel has already established a local connection
    if (this.isConnected) return;

    if (err.type === 'peer-unavailable') {
      this.onError?.('Room not found. Check the 6-digit code or ensure the host is online.');
    } else if (isNetworkErr) {
      this.onError?.('Connection failed. Check your network and try again.');
    }
  }

  /**
   * Attaches lifecycle listeners to a PeerJS DataConnection.
   * Replaces any prior connection and ignores callbacks from superseded ones
   * so a reconnecting guest cannot accidentally trigger a stale `close` event.
   */
  setupPeerConnection(conn) {
    if (this.connection && this.connection !== conn) {
      try {
        this.connection.close();
      } catch {}
    }
    this.connection = conn;

    conn.on('open', () => {
      if (this.connection !== conn) return;
      // Send handshake before firing onConnected so initial session sync messages
      // sent by onConnected arrive after the peer transitions to connected.
      this.send({ type: 'HANDSHAKE', role: this.role });
      this.markConnected('webrtc');
    });

    conn.on('data', (data) => {
      if (this.connection !== conn) return;
      this.handleIncomingData(data, 'webrtc');
    });

    conn.on('close', () => {
      if (this.connection !== conn) return;
      this.markDisconnected('connection_closed');
    });

    conn.on('error', (err) => {
      console.warn('Peer connection error:', err);
    });
  }

  /**
   * Deduplicates and routes incoming control/gameplay payloads from either transport.
   */
  handleIncomingData(payload, transport) {
    if (!payload || typeof payload !== 'object') return;

    if (payload.msgId) {
      if (this.processedMessageIds.has(payload.msgId)) return;
      this.processedMessageIds.add(payload.msgId);

      // Bound memory growth during long sessions by evicting the oldest ID
      if (this.processedMessageIds.size > MAX_TRACKED_MESSAGE_IDS) {
        const oldestId = this.processedMessageIds.values().next().value;
        this.processedMessageIds.delete(oldestId);
      }
    }

    if (payload.type === 'HANDSHAKE_GUEST_HELLO' && this.role === 'host') {
      this.sendBroadcast({ type: 'HANDSHAKE_HOST_WELCOME' });
      this.markConnected('broadcast');
      return;
    }

    if (payload.type === 'HANDSHAKE_HOST_WELCOME' && this.role === 'guest') {
      this.markConnected('broadcast');
      return;
    }

    if (payload.type === 'HANDSHAKE') {
      this.markConnected(transport);
      return;
    }

    if (payload.type === 'DISCONNECT' || payload.type === 'PLAYER_EXIT') {
      this.markDisconnected(payload.reason || 'player_exit');
      return;
    }

    this.onMessage?.(payload);
  }

  markConnected(transport) {
    if (this.isConnected) return;
    this.isConnected = true;
    this.onConnected?.({ transport, role: this.role, roomCode: this.roomCode });
  }

  markDisconnected(reason = 'connection_closed') {
    if (!this.isConnected) return;
    this.isConnected = false;
    this.onDisconnected?.({ reason });
  }

  /**
   * Broadcasts a message across both WebRTC (if open) and BroadcastChannel,
   * tagging it with a unique `msgId` to prevent echo/duplicate handling.
   */
  send(message) {
    const payload = {
      ...message,
      msgId: `${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      senderRole: this.role
    };

    // Record our own msgId so BroadcastChannel echo in the same context is ignored
    this.processedMessageIds.add(payload.msgId);

    if (this.connection && this.connection.open) {
      try {
        this.connection.send(payload);
      } catch (err) {
        console.warn('Error sending over WebRTC:', err);
      }
    }

    this.sendBroadcast(payload);
  }

  sendBroadcast(payload) {
    if (!this.broadcastChannel) return;
    try {
      this.broadcastChannel.postMessage(payload);
    } catch (err) {
      console.warn('Error sending broadcast:', err);
    }
  }

  /**
   * Gracefully notifies the peer (if connected) and tears down all transports.
   */
  destroy(reason = 'player_exit') {
    this.destroyed = true;
    if (this.isConnected) {
      try {
        this.send({ type: 'DISCONNECT', reason });
      } catch {}
    }

    if (this.connection) {
      try {
        this.connection.close();
      } catch {}
      this.connection = null;
    }

    if (this.peer) {
      try {
        this.peer.destroy();
      } catch {}
      this.peer = null;
    }

    if (this.broadcastChannel) {
      try {
        this.broadcastChannel.close();
      } catch {}
      this.broadcastChannel = null;
    }

    this.isConnected = false;
  }
}
