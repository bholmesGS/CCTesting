import { web } from "@gainsight-hub/sdk";

export async function init(sdk) {
  await sdk.whenReady();

  const title = sdk.$(".welcome-title");
  const detail = sdk.$(".welcome-detail");

  // Context.User() always resolves: a guest has userId === null.
  // If the call itself fails, fall back to the guest view.
  let user = null;
  try {
    user = await web.Context.User();
  } catch (error) {
    console.warn("[acme_welcome] could not read the current user:", error);
  }

  function render(props) {
    const signedIn = user !== null && user.userId !== null;
    const showRank = !(props.show_rank === false || props.show_rank === "false");

    if (!signedIn) {
      title.textContent = props.guest_message || "Welcome to the community!";
      detail.textContent = "Sign in to see your rank and badges.";
      return;
    }

    title.textContent = `${props.welcome_prefix || "Welcome back"}, ${user.username}!`;

    // Only public fields are used here. profileFields is deliberately not read:
    // it includes private values that should never be displayed or logged.
    const parts = [];
    if (showRank && user.rank && user.rank.name) {
      parts.push(`Rank: ${user.rank.name}`);
    }
    const badgeCount = Array.isArray(user.badges) ? user.badges.length : 0;
    parts.push(badgeCount === 1 ? "1 badge" : `${badgeCount} badges`);
    detail.textContent = parts.join(" · ");
  }

  render(sdk.getProps());
  sdk.on("propsChanged", (newProps) => render(newProps));
}
