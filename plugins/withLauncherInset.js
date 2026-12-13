const { join } = require("node:path");
const { withFinalizedMod, XML } = require("expo/config-plugins");

// Fit the full mark inside Android's 66 dp safe circle on a 108 dp adaptive icon.
module.exports = (config) => withFinalizedMod(config, ["android", async (mod) => {
  const res = join(mod.modRequest.platformProjectRoot, "app/src/main/res/mipmap-anydpi-v26");
  for (const name of ["ic_launcher.xml", "ic_launcher_round.xml"]) {
    const path = join(res, name);
    const xml = await XML.readXMLAsync({ path });
    const icon = xml["adaptive-icon"];
    const layer = { inset: [{ $: { "android:inset": "12%", "android:drawable": "@mipmap/ic_launcher_foreground" } }] };
    icon.foreground = [layer];
    icon.monochrome = [layer];
    await XML.writeXMLAsync({ path, xml });
  }
  return mod;
}]);
