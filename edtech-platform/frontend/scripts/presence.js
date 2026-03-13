// Real-Time Online Presence System via WebSockets
import { io } from "https://cdn.socket.io/4.7.5/socket.io.esm.min.js";

// Global socket for presence (shared across pages that include this script)
const socket = io("http://localhost:5000", { reconnectionAttempts: 3 });

function initializePresence() {
    const userStr = localStorage.getItem('skilltrix_user');
    if (!userStr) return;
    
    try {
        const user = JSON.parse(userStr);
        // Join the server to broadcast presence
        socket.emit('user_join', user);
    } catch (e) {
        console.error("Presence Init Error:", e);
    }
}

// Listen for global presence updates from server
socket.on('presence_update', (activeUsersList) => {
    // Transform array into an object format that our front-end expects
    const onlineUsers = {};
    activeUsersList.forEach(u => {
        const userId = u.uid || u.email || u.name;
        onlineUsers[userId] = u;
    });
    
    // Save to local storage so non-socket scripts can still read it synchronously if needed,
    // though ideally everything becomes event-driven.
    localStorage.setItem('online_users', JSON.stringify(onlineUsers));
    
    // Dispatch custom event for UI updates
    const event = new CustomEvent('presence_updated');
    document.dispatchEvent(event);
});

// Start presence
initializePresence();

// Utility to check if a user is online by name
window.isUserOnline = function(name) {
    const onlineRaw = localStorage.getItem('online_users');
    if(!onlineRaw) return false;
    try {
        const users = JSON.parse(onlineRaw);
        for(let uid in users) {
             if(users[uid].name === name || name.includes(users[uid].name)) {
                 return true;
             }
        }
    } catch(e) {}
    return false;
};
