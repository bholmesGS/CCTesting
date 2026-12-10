import { web } from "@gainsight-hub/sdk";

// Turn "7, 9" into [7, 9]; anything that isn't a whole number is ignored.
function parseRoleIds(text) {
  return String(text || "")
    .split(",")
    .map((part) => Number(part.trim()))
    .filter((n) => Number.isInteger(n) && n > 0);
}

// What each ranking sorts by, and the label shown next to each member.
const RANKINGS = {
  points:    { sort: "points",    label: (u) => `${u.points} points` },
  replies:   { sort: "replies",   label: (u) => `${u.replies} replies` },
  topics:    { sort: "topics",    label: (u) => `${u.topics} topics` },
  lastVisit: { sort: "lastVisit", label: () => "" },
};

export async function init(sdk) {
  await sdk.whenReady();

  const title = sdk.$(".team-title");
  const status = sdk.$(".team-status");
  const list = sdk.$(".team-list");
  let runId = 0;

  async function load(props) {
    const thisRun = ++runId;
    title.textContent = props.heading || "Top contributors";
    status.textContent = "Loading...";
    list.replaceChildren();

    const roles = parseRoleIds(props.role_ids);
    const size = Math.min(Math.max(parseInt(props.count, 10) || 5, 1), 20);

    try {
      // Blank role setting = everyone; otherwise only those roles.
      const ranking = RANKINGS[props.ranking] || RANKINGS.points;
      const options = { sort: ranking.sort, order: "desc", size };
      if (roles.length > 0) options.role = roles;
      const { items } = await web.User.list(options);
      if (thisRun !== runId) return;

      const people = items.filter((u) => !u.isBanned);
      if (people.length === 0) {
        status.textContent = "No members to show.";
        return;
      }
      status.textContent = "";

      // Only public display fields are used. profileFields is never read.
      for (const person of people) {
        const li = document.createElement("li");
        const name = document.createElement(
          typeof person.profileUrl === "string" && person.profileUrl.startsWith("https://") ? "a" : "span"
        );
        name.textContent = person.username;
        if (name.tagName === "A") name.href = person.profileUrl;
        li.appendChild(name);
        const detail = [ranking.label(person), person.rank && person.rank.name].filter(Boolean).join(" · ");
        if (detail) {
          const meta = document.createElement("span");
          meta.className = "team-rank";
          meta.textContent = detail;
          li.appendChild(meta);
        }
        list.appendChild(li);
      }
    } catch (error) {
      console.error("[acme_team] could not load members:", error);
      if (thisRun === runId) status.textContent = "Members are unavailable right now.";
    }
  }

  load(sdk.getProps());
  sdk.on("propsChanged", (newProps) => load(newProps));
}
