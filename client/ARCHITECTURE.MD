# Real-Time Collaborative Drawing Canvas – Architecture

## 1. Overview
This project is a real-time collaborative drawing application where multiple users can draw simultaneously on a shared HTML5 canvas. The system uses a client–server architecture with WebSockets to ensure low-latency synchronization and a server-authoritative global state.

The core goals of the architecture are:
- Smooth real-time drawing
- Consistent shared canvas state
- User-specific undo functionality
- Simple and maintainable design

---

## 2. High-Level Architecture

The application is divided into two main layers:

- **Client (Browser)**
  - Handles canvas rendering
  - Captures mouse events
  - Displays local and remote strokes
  - Sends drawing and cursor data

- **Server (Node.js + Socket.io)**
  - Manages WebSocket connections
  - Maintains global drawing history
  - Resolves undo operations
  - Broadcasts updates to all clients


---

## 3. Client-Side Architecture

### 3.1 Canvas Rendering
- Implemented using the native HTML5 Canvas 2D API.
- Mouse coordinates are mapped correctly using `getBoundingClientRect()`.
- Drawing is done using line segments for smooth real-time feedback.

### 3.2 Event Flow (Client)
1. User presses mouse → drawing starts
2. Mouse moves → line segment drawn locally
3. Stroke segment is emitted to server
4. Server broadcasts segment to other users

This approach ensures:
- Immediate local feedback
- Minimal perceived latency

---

## 4. Server-Side Architecture

### 4.1 WebSocket Communication
- Socket.io is used for bidirectional real-time communication.
- The server acts as the **single source of truth**.

### 4.2 Global Stroke State
- All drawing actions are stored in a global `strokes` array.
- Each stroke contains:
  - Start position
  - End position
  - User ID (socket ID)

```js
{
  start: { x, y },
  end: { x, y },
  userId: socket.id
}
4.3 New User Synchronization

When a new user connects, the server sends the full stroke history.

The client redraws the canvas to match the current global state.

5. Undo System Design
Problem

Undo should remove only the current user’s last stroke without affecting other users.

Solution

Undo logic is handled only on the server.

Each stroke is tagged with the user’s socket ID.

On undo request:

The server removes the most recent stroke segments created by that user.

The updated stroke history is broadcast to all clients.

Clients clear and redraw the canvas.

This guarantees:

Consistent global state

No conflicts between users

No canvas flickering

6. Ghost Cursors (User Indicators)
Purpose

To improve collaborative awareness by showing where other users’ cursors are located.

Implementation

Clients emit cursor positions on mouse movement.

Server broadcasts cursor data to other users.

Clients render ghost cursors as small visual markers.

Trade-Off

Cursor positions are not persisted in history and are intentionally excluded from redraw logic to reduce network overhead.

7. Performance Considerations

Drawing data is sent as lightweight stroke segments instead of pixel data.

The server broadcasts only necessary updates.

Local drawing is performed immediately to avoid perceived lag.

Undo triggers a full redraw to maintain consistency.

8. Limitations & Future Improvements

Stroke grouping could be improved to allow true single-stroke undo.

Cursor indicators could include user labels or colors.

Touch support for mobile devices can be added.

Further throttling of high-frequency events could improve scalability.

9. Conclusion

This architecture prioritizes correctness, consistency, and real-time responsiveness. By keeping the server authoritative and the client lightweight, the application remains stable even under concurrent user interactions.

The design intentionally avoids external drawing libraries to demonstrate a deep understanding of the HTML5 Canvas API and real-time communication principles.