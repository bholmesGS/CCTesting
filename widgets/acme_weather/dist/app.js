import { connectors } from "@gainsight-hub/sdk";

// Ask the browser for the visitor's position. Resolves to "lat,lon" or null
// (declined, timed out, unsupported, or blocked by the page).
function getVisitorLocation() {
  return new Promise((resolve) => {
    if (!("geolocation" in navigator)) return resolve(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve(`${pos.coords.latitude.toFixed(2)},${pos.coords.longitude.toFixed(2)}`),
      () => resolve(null),
      { timeout: 8000, maximumAge: 600000 }
    );
  });
}

export async function init(sdk) {
  await sdk.whenReady();

  const output = sdk.$("#weather-output");
  const note = sdk.$("#weather-note");
  let runId = 0;

  async function load(props) {
    const thisRun = ++runId;
    const fallbackCity = props.city || "London";
    const wantLocation = props.use_visitor_location === true || props.use_visitor_location === "true";

    output.textContent = "Loading...";
    note.textContent = "";

    let query = fallbackCity;
    let usedLocation = false;
    if (wantLocation) {
      const coords = await getVisitorLocation();
      if (coords) { query = coords; usedLocation = true; }
    }
    if (thisRun !== runId) return; // a newer settings change superseded this call

    try {
      const data = await connectors.execute({
        permalink: "weather-api-brian",
        method: "GET",
        queryParams: { q: query },
      });
      if (thisRun !== runId) return;
      output.textContent =
        `${data.location.name}: ${data.current.temp_c}°C, ${data.current.condition.text}`;
      note.textContent = usedLocation ? "Based on your location" : "";
    } catch (error) {
      console.error("[acme_weather] connector request failed:", error);
      if (thisRun === runId) output.textContent = "Weather is unavailable right now.";
    }
  }

  load(sdk.getProps());
  sdk.on("propsChanged", (newProps) => load(newProps));
}
