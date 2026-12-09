// Sitewide script scaffolded by `gsds script new`. Registered with type="module".
// See developer-portal.gainsight.com/docs for the SDK and platform APIs.
import { web } from "@gainsight-hub/sdk";

try {
  const user = await web.Context.User();
  console.info("[gsds script] loaded for", user.username);
} catch (error) {
  console.warn("[gsds script] Web SDK unavailable:", error);
}
