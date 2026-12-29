// Subscribing starts the phone ringing, so it waits for the first Select; the subscription ending
// when the app closes stops it.
var FIND_MY_PHONE = "00000000-0000-0000-0001-000000000008";
var ERRORS = {
    PERMISSION_DENIED: "Allow Find My Phone in the Pebble app",
    PLUGIN_UNAVAILABLE: "Turn on Find My Phone in the Pebble app",
};
var subscribed = false;

function subscribe() {
    var subscription = Pebble.subscribeToSource({
        category: "phone",
        item: "find_my_phone",
        onData: function (envelope) {
            var instance = envelope && envelope.instances && envelope.instances[0];
            var property = instance && instance.properties && instance.properties.ringing;
            var ringing = !!(property && property.boolean && property.boolean.value);
            Pebble.sendAppMessage({ RINGING: ringing ? 1 : 0 });
        },
        onError: function (err) {
            // Left open, it would start ringing when the permission is later allowed.
            subscription.unsubscribe();
            subscribed = false;
            console.log("find_my_phone subscription failed: " + JSON.stringify(err));
            Pebble.sendAppMessage({ ERROR: ERRORS[err && err.code] || "Is the Pebble app running?" });
        },
    });
}

Pebble.addEventListener("ready", function () {
    Pebble.sendAppMessage({ RINGING: 0 });
});

Pebble.addEventListener("appmessage", function (e) {
    if (!e.payload || e.payload.RING === undefined) return;
    if (!subscribed) {
        subscribed = true;
        subscribe();
        return;
    }
    Pebble.invokeAction({ plugin: FIND_MY_PHONE, action: e.payload.RING ? "ring" : "stop", args: {} });
});
