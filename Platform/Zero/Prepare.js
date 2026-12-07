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
  ["/^(https?:|\\.\\/)/.test(path)", "/^(https?:|blob:|\\.\\/)/.test(path)"]
];

const Font = /\s*\/\* Clarity City[\s\S]*?format\("woff2"\); \}\n/;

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
  return Text;
};

if (require.main === module) {
  const Root = Path.resolve(__dirname, "..", "..");
  const Target = Path.join(Root, "Platform", "Releases", "26", "12", "1", "Page.html");
  Fs.writeFileSync(Target, Prepare(process.argv[2]));
  console.log(Target);
}

module.exports = Prepare;
