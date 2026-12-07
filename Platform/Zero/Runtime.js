const Runtime = (function () {
  const Parts = /^Code\/game\.wasm\.(\d+)\.gz$/;

  const Boot = async function (Options) {
    const Release = Options.Release;
    let Text = await (await Release.Open("Page.html")).text();
    const Names = Release.Manifest.Files.map(function (File) { return File.Name; }).filter(function (Name) { return Parts.test(Name); });
    if (!Names.length) throw new Error("The release has no game code");
    let Done = 0;
    for (const Name of Names) {
      const Url = URL.createObjectURL(await Release.Open(Name));
      const Old = "./r2-gz-c21/" + Name.slice(5);
      if (Text.indexOf(Old) === -1) throw new Error("The page does not reference " + Old);
      Text = Text.split(Old).join(Url);
      Done += 1;
      Options.Report({ Fraction: 0.8 + 0.2 * Done / Names.length });
    }
    const Page = new DOMParser().parseFromString(Text, "text/html");
    for (const Style of Array.from(Page.head.querySelectorAll("style"))) {
      document.head.appendChild(document.importNode(Style, true));
    }
    const Cover = document.getElementById("Cover");
    const Scripts = [];
    for (const Node of Array.from(Page.body.childNodes)) {
      if (Node.nodeName === "SCRIPT" && Node.type !== "text/plain") {
        Scripts.push(Node.textContent);
      } else {
        document.body.insertBefore(document.importNode(Node, true), Cover);
      }
    }
    for (const Code of Scripts) {
      const Script = document.createElement("script");
      Script.textContent = Code;
      document.body.insertBefore(Script, Cover);
    }
    Options.Opened();
  };

  return { Boot: Boot };
})();

if (typeof module !== "undefined") module.exports = Runtime;
