// Page-view event test. Loads only on the custom page with slug "brianstest"
// while signed in (see the rules on this script's registry entry).
// Registered as type="module", so it is deferred and cannot block rendering.
import { web } from "@gainsight-hub/sdk";

try {
  const user = await web.Context.User();

  const event = {
    event: "page_view",
    page: window.location.pathname,
    title: document.title,
    signedIn: user.userId !== null,
    username: user.username,
    timestamp: new Date().toISOString(),
  };

  console.info("[pageview]", event);

  // To send this to a real analytics tool, add the call here, for example:
  // navigator.sendBeacon("https://your-analytics-endpoint.example/collect", JSON.stringify(event));
  // (Not enabled: a real endpoint and the platform's content-security rules need checking first.)
} catch (error) {
  // Never let tracking code break the page.
  console.warn("[pageview] skipped:", error);
}
