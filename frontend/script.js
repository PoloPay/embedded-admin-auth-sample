const BACKEND_BASE_URL = "http://localhost:8084";
const POLO_PUBLIC_BASE_URL = "https://api.polotab.com";

const elements = {
    restaurantId: document.getElementById("restaurant-id"),
    appId: document.getElementById("app-id"),
    hostMode: document.getElementById("host-mode"),
    authBadge: document.getElementById("auth-badge"),
    authMessage: document.getElementById("auth-message"),
    hostNote: document.getElementById("host-note"),
    messageLog: document.getElementById("message-log"),
    toastButton: document.getElementById("toast-button"),
    immersiveButton: document.getElementById("immersive-button")
};

const params = new URLSearchParams(window.location.search);
const context = {
    restaurantId: params.get("restaurant_id"),
    appId: params.get("app_id"),
    embedded: window.parent !== window
};

let authSucceeded = false;
let immersiveModeEnabled = false;

function setStatus(kind, badgeText, messageText) {
    elements.authBadge.className = "status " + kind;
    elements.authBadge.textContent = badgeText;
    elements.authMessage.textContent = messageText;
}

function setMessageLog(message) {
    elements.messageLog.textContent = message;
}

async function authenticateEmbeddedApp() {
    setStatus("loading", "Authenticating...", "The sample is authorizing the embedded app and persisting the frontend session cookie.");

    const authorizeResponse = await fetch(new URL("/auth/v1/restaurants/authorize", POLO_PUBLIC_BASE_URL), {
        method: "POST",
        credentials: "include",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            restaurantId: context.restaurantId,
            appId: context.appId
        })
    });

    const auth = await authorizeResponse.json();

    if (!authorizeResponse.ok) {
        throw new Error((auth && (auth.message || auth.error)) || "Request failed with status " + authorizeResponse.status + ".");
    }

    if (!auth || auth.auth !== true || !auth.token) {
        throw new Error("Authorization response did not include a valid token.");
    }

    const frontendAuthResponse = await fetch(new URL("/auth/v1/polo/frontend", BACKEND_BASE_URL), {
        method: "POST",
        credentials: "include",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            token: auth.token,
            restaurantId: context.restaurantId
        })
    });

    let frontendAuthPayload = null;

    try {
        frontendAuthPayload = await frontendAuthResponse.json();
    } catch (error) {
        frontendAuthPayload = null;
    }

    if (!frontendAuthResponse.ok) {
        throw new Error(
            (frontendAuthPayload && (frontendAuthPayload.message || frontendAuthPayload.error)) ||
                "Request failed with status " + frontendAuthResponse.status + "."
        );
    }
}

function postParentMessage(type, data) {
    if (!context.embedded) {
        return false;
    }

    window.parent.postMessage({ type: type, data: data }, "*");
    return true;
}

function sendToastMessage() {
    const delivered = postParentMessage("toast", {
        type: "success",
        message: "Hello from the embedded admin sample."
    });

    setMessageLog(
        delivered
            ? 'Sent `toast` message to the parent window.'
            : "Toast message skipped because this page is not running inside an iframe."
    );
}

function toggleImmersiveMode() {
    immersiveModeEnabled = !immersiveModeEnabled;

    const delivered = postParentMessage("immersive-mode", {
        enabled: immersiveModeEnabled
    });

    elements.immersiveButton.textContent = immersiveModeEnabled ? "Disable immersive mode" : "Enable immersive mode";

    setMessageLog(
        delivered
            ? "Sent `immersive-mode` message with enabled=" + immersiveModeEnabled + "."
            : "Immersive-mode message skipped because this page is not running inside an iframe."
    );
}

async function init() {
    elements.restaurantId.textContent = context.restaurantId || "Missing";
    elements.appId.textContent = context.appId || "Missing";
    elements.hostMode.textContent = context.embedded ? "Running inside an iframe" : "Running standalone";
    elements.hostNote.textContent = context.embedded
        ? "A host app can listen for the toast and immersive-mode messages."
        : "Open this page inside an iframe to observe the parent-window messages in a host app.";

    if (!context.restaurantId || !context.appId) {
        setStatus("error", "Invalid configuration", "Missing required query parameters: restaurant_id and app_id.");
        return;
    }

    try {
        await authenticateEmbeddedApp();
        authSucceeded = true;
        setStatus("success", "Authenticated", "The embedded sample is authenticated and ready to message the parent window.");
    } catch (error) {
        authSucceeded = false;
        setStatus("error", "Authentication failed", error && error.message ? error.message : "Authentication failed.");
    }
}

elements.toastButton.addEventListener("click", function () {
    sendToastMessage();
});

elements.immersiveButton.addEventListener("click", function () {
    toggleImmersiveMode();
});

init();
