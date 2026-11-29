// Falešný error do terminálu – rekvizita pro natáčení videa (vybočení).
// Spuštění:  node scripts/fake-error.mjs
// Rychlost:  node scripts/fake-error.mjs 40   (ms mezi řádky, default 25)

const delay = Number(process.argv[2] ?? 25);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Všechno v odstínech červené: X resetuje zpátky na červenou, ne na bílou.
const R = "\x1b[91m", B = "\x1b[1m", D = "\x1b[2;31m", Y = "\x1b[1;91m", C = "\x1b[4;91m", G = "\x1b[31m", X = "\x1b[0;31m";
const BG = "\x1b[41;97;1m"; // bílý text na červeném pozadí

const frames = [
  "renderWithHooks (node_modules/react-dom/cjs/react-dom-server.node.development.js:5662:16)",
  "renderIndeterminateComponent (node_modules/react-dom/cjs/react-dom-server.node.development.js:5735:15)",
  "renderElement (node_modules/react-dom/cjs/react-dom-server.node.development.js:5950:7)",
  "renderNodeDestructiveImpl (node_modules/react-dom/cjs/react-dom-server.node.development.js:6108:11)",
  "renderNodeDestructive (node_modules/react-dom/cjs/react-dom-server.node.development.js:6080:14)",
  "renderNode (node_modules/react-dom/cjs/react-dom-server.node.development.js:6263:12)",
  "renderChildrenArray (node_modules/react-dom/cjs/react-dom-server.node.development.js:6215:7)",
  "retryTask (node_modules/react-dom/cjs/react-dom-server.node.development.js:6583:7)",
  "performWork (node_modules/react-dom/cjs/react-dom-server.node.development.js:6631:7)",
  "Immediate._onImmediate (node_modules/react-dom/cjs/react-dom-server.node.development.js:6993:12)",
  "process.processImmediate (node:internal/timers:483:21)",
];

const lines = [
  `${G}$ npm run build${X}`,
  "",
  `${D}> fajlajp@0.1.0 build${X}`,
  `${D}> next build${X}`,
  "",
  `   ${B}▲ Next.js${X}`,
  "",
  "   Creating an optimized production build ...",
  ` ${Y}⚠${X} Compiled with warnings`,
  "",
  `${Y}./src/features/home/Hero.tsx${X}`,
  `${Y}Warning: Each child in a list should have a unique "key" prop.${X}`,
  "",
  `${BG}  ✖  Failed to compile.  ${X}`,
  "",
  `${C}./src/features/home/Contact.tsx${X}:${Y}48${X}:${Y}17${X}`,
  `${R}${B}Type error:${X} Property 'submit' does not exist on type 'FormState | undefined'.`,
  "",
  `  ${G}46 |${X}   const [state, action] = useActionState(sendMessage, initial);`,
  `  ${G}47 |${X}   useEffect(() => {`,
  `${R}> ${X}${G}48 |${X}     if (state.submit.ok) router.push("/dekujeme");`,
  `  ${G}   |${X}                 ${R}^^^^^^${X}`,
  `  ${G}49 |${X}   }, [state]);`,
  `  ${G}50 |${X}`,
  "",
  `${R}Error occurred prerendering page "/". Read more: https://nextjs.org/docs/messages/prerender-error${X}`,
  "",
  `${R}TypeError: Cannot read properties of undefined (reading 'map')${X}`,
  `    at Projects ${G}(.next/server/app/page.js:1:48213)${X}`,
  `    at Showcase ${G}(.next/server/app/page.js:1:51877)${X}`,
  ...frames.map((f) => `    at ${G}${f}${X}`),
  "",
  `${R}Error: Hydration failed because the server rendered HTML didn't match the client.${X}`,
  `    at throwOnHydrationMismatch ${G}(node_modules/next/dist/compiled/react-dom/cjs/react-dom-client.development.js:4420:11)${X}`,
  ...frames.slice().reverse().map((f) => `    at ${G}${f}${X}`),
  "",
  `${R}[Error: ENOENT: no such file or directory, open '.next/server/pages-manifest.json'] {${X}`,
  `${R}  errno: -4058,${X}`,
  `${R}  code: 'ENOENT',${X}`,
  `${R}  syscall: 'open',${X}`,
  `${R}  path: '.next/server/pages-manifest.json'${X}`,
  `${R}}${X}`,
  "",
  `${R}Unhandled Runtime Error${X}`,
  `${R}RangeError: Maximum call stack size exceeded${X}`,
  ...Array.from({ length: 18 }, (_, i) =>
    `    at useChrome ${G}(src/features/home/ChromeScene.tsx:${112 + (i % 3)}:${9 + (i % 5)})${X}`),
  `    ${G}... 9847 more lines${X}`,
  "",
  `${BG}  ✖  Build failed because of webpack errors  ${X}`,
  `${R}npm ERR! code 1${X}`,
  `${R}npm ERR! path C:\\Users\\Fajlajp\\Desktop\\MADE BY FAJLJAP${X}`,
  `${R}npm ERR! command failed${X}`,
  `${R}npm ERR! command C:\\Windows\\system32\\cmd.exe /d /s /c next build${X}`,
  "",
  `${R}npm ERR! A complete log of this run can be found in:${X}`,
  `${R}npm ERR!     C:\\Users\\Fajlajp\\AppData\\Local\\npm-cache\\_logs\\2026-11-29T02_47_13_901Z-debug-0.log${X}`,
  "",
];

for (const line of lines) {
  console.log(X + line);
  await sleep(line.includes("Failed to compile") ? delay * 20 : delay);
}
process.stdout.write("\x1b[0m");
