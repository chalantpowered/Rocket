const Fs = require("node:fs");
const Path = require("node:path");

const Edits = [
  ["<title>Rocket League web port (unofficial)</title>", "<title>Rocket League</title>"],
  ['  <link rel="icon" href="./favicon.ico">\n', ""],
  ['<h1>Rocket League web port</h1>', "<h1>Rocket League</h1>"],
  [
    /<div class="notice">[\s\S]*?<\/div>/,
    '<div class="notice">Rocket League is a trademark of Psyonix LLC. This is a non-commercial educational and research build, shared with Psyonix\'s permission. It contains no official game assets.</div>'
  ],
  ['const LOGO = "./rocketwasm-logo.png", PORT_BY = "./port-by.mp4";', 'const LOGO = "data:image/gif;base64,R0lGODlhAQABAAAAACw=", PORT_BY = "";'],
  [/<div id="splash-by">[\s\S]*?<\/div>\n/, ""],
  ['  const video = el.querySelector("video");\n  video.src = PORT_BY;\n', ""],
  ["    video.play().catch(() => {});\n", ""],
  ['setTimeout(() => { el.remove(); video.removeAttribute("src"); video.load(); }, 700);', "setTimeout(() => { el.remove(); }, 700);"],
  ["  nameInput.focus();\n  nameInput.select();\n", '  nameInput.value = "ARX";\n  check();\n  box.style.visibility = "hidden";\n'],
  ["if (!(webgl || window.uewNeedsJSPI) || typeof WebAssembly.Suspending == \"function\") return;", "if (!(webgl || window.uewNeedsJSPI) || typeof WebAssembly.Suspending == \"function\") { box.requestSubmit(); return; }\n    box.style.visibility = \"visible\";"],
  ["/^(https?:|\\.\\/)/.test(path)", "/^(https?:|blob:|\\.\\/)/.test(path)"]
];

const Font = /\s*\/\* Clarity City[\s\S]*?format\("woff2"\); \}\n/;

const Compose = function (Folder) {
  const Style = Fs.readFileSync(Path.join(Folder, "Console.css"), "utf8");
  const Code = Fs.readFileSync(Path.join(Folder, "Console.js"), "utf8");
  const Slot = 'const Style = "";';
  if (Code.split(Slot).length !== 2) throw new Error("Console.js has no single Style slot");
  return Code.replace(Slot, function () { return "const Style = " + JSON.stringify(Style) + ";"; });
};

const Prepare = function (Source) {
  let Text = Fs.readFileSync(Source, "utf8");
  if (!Font.test(Text)) throw new Error("Font block not found");
  Text = Text.replace(Font, "\n");
  for (const [From, To] of Edits) {
    if (typeof From === "string") {
      if (Text.split(From).length !== 2) throw new Error("Edit does not match exactly once: " + From.slice(0, 60));
      Text = Text.split(From).join(To);
    } else {
      if (!From.test(Text)) throw new Error("Edit not found: " + From);
      Text = Text.replace(From, function () { return To; });
    }
  }
  const Mark = Text.indexOf("</script>\n  <script>\n");
  if (Mark === -1) throw new Error("No script to put the console before");
  Text = Text.slice(0, Mark + 10) + "  <script>\n" + Compose(__dirname) + "  </script>\n" + Text.slice(Mark + 10);
  return Text;
};

if (require.main === module) {
  const Root = Path.resolve(__dirname, "..", "..");
  const Folder = Path.join(Root, "Platform", "Releases", ...process.argv[3].split("/"));
  Fs.mkdirSync(Folder, { recursive: true });
  const Target = Path.join(Folder, "Page.html");
  Fs.writeFileSync(Target, Prepare(process.argv[2]));
  console.log(Target);
}

Prepare.Compose = Compose;
module.exports = Prepare;
