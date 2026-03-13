// -------------------------------------------------------------
// FIREBASE AUTHENTICATION SCRIPT (FRONTEND)
// -------------------------------------------------------------
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.9.0/firebase-app.js";
import { 
    getAuth, 
    signInWithPopup, 
    GoogleAuthProvider, 
    createUserWithEmailAndPassword, 
    signInWithEmailAndPassword,
    onAuthStateChanged,
    signOut
} from "https://www.gstatic.com/firebasejs/10.9.0/firebase-auth.js";

// YOUR FIREBASE WEB CONFIGURATION
// You MUST replace the 'apiKey' and 'appId' with your exact Web Client credentials from the Firebase Console (Project Settings -> General -> Web Apps).
const firebaseConfig = {
    apiKey: "AIzaSyBhYH0N6UugoUSZ0gEMcAKMch2NArZnQCI",
    authDomain: "skilltrix-afc26.firebaseapp.com",
    projectId: "skilltrix-afc26",
    storageBucket: "skilltrix-afc26.firebasestorage.app",
    messagingSenderId: "896452754860", 
    appId: "1:896452754860:web:961d49f8323ed89f20ce09",
    measurementId: "G-LF3LXFBRQC"
};

let app, auth;

// Safe Initialization block
try {
    app = initializeApp(firebaseConfig);
    auth = getAuth(app);
} catch (error) {
    console.error("Firebase Initialization Failed. Check your config:", error);
}

document.addEventListener('DOMContentLoaded', () => {

    const googleBtn = document.querySelector('.google-btn');
    const loginForm = document.querySelector('form[action="dashboard.html"]');
    const signupForm = document.querySelector('form[action="dashboard.html"]');

    // 1. Handle Google Login (Popup)
    if (googleBtn) {
        googleBtn.addEventListener('click', async (e) => {
            e.preventDefault();

            try {
                const provider = new GoogleAuthProvider();
                const result = await signInWithPopup(auth, provider);
                
                const user = result.user;
                console.log("Google Login/Signup Success:", user);

                // Extract applied referral code if typed into Google Signin intercept form
                const appliedRefInput = document.getElementById('refcode');
                const appliedCode = appliedRefInput ? appliedRefInput.value.trim().toUpperCase() : null;

                // Standard payload to save
                let payload = { 
                    uid: user.uid,
                    email: user.email, 
                    role: 'student', 
                    name: user.displayName || 'Google User',
                    token: await user.getIdToken(),
                    phone: user.phoneNumber || null,
                    appliedReferral: appliedCode,
                    myReferralCode: null // generated once phone is collected
                };

                localStorage.setItem('skilltrix_user', JSON.stringify(payload));

                // If user doesn't have a phone number (typical of Google OAuth), divert them
                if (!payload.phone) {
                    window.location.href = 'complete-profile.html';
                } else {
                    window.location.href = 'dashboard.html';
                }

            } catch (error) {
                console.error("Google login error:", error);
                alert("Google Login Error: " + error.message);
            }
        });
    }

    // 2. Handle Old-School Email Logins
    if (loginForm && window.location.pathname.includes('login.html')) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;

            try {
                const result = await signInWithEmailAndPassword(auth, email, password);
                localStorage.setItem('skilltrix_user', JSON.stringify({ 
                    uid: result.user.uid,
                    email: result.user.email, 
                    role: 'student', 
                    name: result.user.displayName || 'Student',
                    token: await result.user.getIdToken()
                }));
                window.location.href = 'dashboard.html';
            } catch(err) {
                alert("Login failed: " + err.message);
            }
        });
    }

    // 3. Handle Old-School Email Signups
    if (signupForm && window.location.pathname.includes('signup.html')) {
        signupForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            const fname = document.getElementById('fname').value;
            const lname = document.getElementById('lname').value;
            
            const refcodeElem = document.getElementById('refcode');
            const appliedRef = refcodeElem ? refcodeElem.value.trim().toUpperCase() : null;

            try {
                const result = await createUserWithEmailAndPassword(auth, email, password);
                
                // For direct signups, we don't have phone numbers instantly. 
                // We'll generate a fallback suffix (e.g., 000) or ideally route them to complete-profile.
                const generatedCode = `${fname.toUpperCase().replace(/[^A-Z]/g, '')}123`;

                localStorage.setItem('skilltrix_user', JSON.stringify({ 
                    uid: result.user.uid,
                    email: result.user.email, 
                    role: 'student', 
                    name: fname + ' ' + lname,
                    token: await result.user.getIdToken(),
                    phone: null,
                    appliedReferral: appliedRef,
                    myReferralCode: generatedCode
                }));
                // Route to complete profile to grab phone number exactly like Google Flow
                window.location.href = 'complete-profile.html';
            } catch(err) {
                alert("Signup failed: " + err.message);
            }
        });
    }

    // 4. Handle Account Completion (Phone Verification)
    const completionForm = document.getElementById('completion-form');
    if (completionForm && window.location.pathname.includes('complete-profile.html')) {
        
        // Hydrate the greeting
        const userStr = localStorage.getItem('skilltrix_user');
        if (userStr) {
            const userData = JSON.parse(userStr);
            document.getElementById('greeting-name').textContent = userData.name;
        } else {
            // Kick them out if they landed here illegally
            window.location.href = 'signup.html';
        }

        completionForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const phone = document.getElementById('phone').value;
            const refcodeElem = document.getElementById('refcode');
            const appliedRef = refcodeElem ? refcodeElem.value.trim().toUpperCase() : null;
            
            // Generate their personal referral code (FirstName + Last 3 digits)
            const userData = JSON.parse(localStorage.getItem('skilltrix_user'));
            const firstName = userData.name.split(' ')[0].toUpperCase().replace(/[^A-Z]/g, '');
            const safePhone = phone.replace(/\D/g, ''); // strip non-digits
            const last3 = safePhone.length >= 3 ? safePhone.slice(-3) : '123';
            const generatedCode = `${firstName}${last3}`;

            userData.phone = phone;
            userData.myReferralCode = generatedCode;
            if (appliedRef) userData.appliedReferral = appliedRef;
            
            localStorage.setItem('skilltrix_user', JSON.stringify(userData));
            
            window.location.href = 'dashboard.html';
        });
    }

    // 5. Page Protection & UI Hydration
    if (window.location.pathname.includes('dashboard.html') || window.location.pathname.includes('profile.html')) {
        const userStr = localStorage.getItem('skilltrix_user');
        if (userStr) {
            const userData = JSON.parse(userStr);
            const nameElements = document.querySelectorAll('.sidebar-user h3, .profile-info h1');
            nameElements.forEach(el => el.textContent = userData.name);
        }
    }
});
