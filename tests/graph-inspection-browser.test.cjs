const { test } = require("node:test");
const path = require("node:path");
const { chromium, expect } = require("@playwright/test");

test(
  "graph content filters, source preview and final chunk work on desktop/mobile",
  { timeout: 120000 },
  async () => {
    const { createServer, transformWithEsbuild } = await import("vite");
    const root = path.resolve(__dirname, "..");
    const stubs = {
      "next/dynamic": `import React from 'react'; export default ()=>React.forwardRef(function Graph(props,ref){React.useImperativeHandle(ref,()=>({centerAt(){},zoom(){},zoomToFit(){}}));return <div data-testid="canvas" data-node-count={props.graphData.nodes.length}>{props.graphData.nodes.map(node=><button key={node.id} onClick={()=>props.onNodeClick(node)}>Node {node.name}</button>)}</div>;});`,
      "@/services/ai/aiService": `const node={id:7,course_id:27,name:'MPI',source_content_id:100,source_content_title:'Lecture video',chunk_count:30};
   const chunk=(id)=>({id,chunk_index:id-1,content_id:100,course_id:27,node_id:7,source_type:'video',chunk_text:'# Evidence '+id+'\\n\\n| Code | Meaning |\\n|---|---|\\n| MPI | scatter |\\n\\n'+('Long evidence paragraph. '.repeat(20)),language:'en',start_time_sec:0,end_time_sec:1});
   const chunks=Array.from({length:30},(_,i)=>chunk(i+1));
   export default {getLinkAllStatus:async()=>({status:'idle'}),getKnowledgeGraph:async()=>({nodes:[node],edges:[]}),getNodeChunks:async()=>chunks,
    inspectCourseIndex:async(cid,p)=>{window.calls.push(p);const visual=p.modality==='video_visual';return {contents:[{content_id:100,chunks:30,visual_chunks:1,unassigned:1}],counts:[{modality:'video_transcript',chunks:29,unassigned:0},{modality:'video_visual',chunks:1,unassigned:1}],node_ids:visual?[]:[7],total:visual?1:30,offset:p.offset,limit:25,chunks:visual?[{...chunk(1000),node_id:null,modality:'video_visual',chunk_text:'[Visual evidence at 00:00] Code visible on screen'}]:chunks.slice(p.offset,p.offset+25)}}};`,
      "@/services/lms/referenceService": `export const resolveReferenceLocation=async()=>({courseTitle:'Course',sectionTitle:'Chapter',lessonTitle:'Lecture video',href:'/lms/student/courses/27/learn?contentId=100&sourceStart=0&sourceEnd=1'});`,
      "next-themes": `export const useTheme=()=>({theme:'light'});`,
    };
    const entry = `import React from 'react';import {createRoot} from 'react-dom/client';import Graph from '/src/components/lms/teacher/KnowledgeGraph.tsx';import '/src/app/globals.css';window.calls=[];createRoot(document.getElementById('root')).render(<div style={{padding:16}}><header style={{height:70}}>Course</header><div style={{height:480}}><Graph courseId={27} initialData={{nodes:[{id:7,course_id:27,name:'MPI',source_content_id:100,source_content_title:'Lecture video',chunk_count:30}],links:[]}}/></div></div>);`;
    const server = await createServer({
      root,
      configFile: false,
      cacheDir: "/tmp/bdc-graph-vite-cache",
      resolve: {
        alias: [
          ...Object.keys(stubs).map((find, i) => ({
            find: new RegExp(
              "^" + find.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "$",
            ),
            replacement: `/graph-stub-${i}.js`,
          })),
          { find: "@", replacement: path.join(root, "src") },
        ],
      },
      esbuild: { jsx: "automatic" },
      optimizeDeps: {
        noDiscovery: true,
        include: [
          "react",
          "react-dom/client",
          "react/jsx-runtime",
          "react/jsx-dev-runtime",
          "@radix-ui/react-dialog",
          "react-hot-toast",
          "lucide-react",
          "react-markdown",
          "remark-gfm",
          "remark-math",
          "rehype-katex",
          "react-syntax-highlighter",
          "react-syntax-highlighter/dist/cjs/styles/prism",
        ],
      },
      server: { host: "127.0.0.1", port: 0, hmr: false },
      plugins: [
        {
          name: "graph-fixture",
          resolveId(id) {
            if (/^\/graph-stub-\d+\.js$/.test(id)) return "\0" + id;
            if (id === "/graph-entry.tsx") return id;
          },
          async load(id) {
            const match = id.match(/^\0\/graph-stub-(\d+)\.js$/);
            let source = match
              ? Object.values(stubs)[Number(match[1])]
              : id === "/graph-entry.tsx"
                ? entry
                : null;
            if (source)
              return (
                await transformWithEsbuild(source, id.replace("\0", ""), {
                  loader: "tsx",
                  jsx: "automatic",
                })
              ).code;
          },
          configureServer(vite) {
            vite.middlewares.use(
              "/lms/student/courses/27/learn",
              (_req, res) => {
                res.setHeader("Content-Type", "text/html");
                res.end("<html><body>Video source</body></html>");
              },
            );
            vite.middlewares.use("/graph-test", (_req, res) => {
              res.setHeader("Content-Type", "text/html");
              res.end(
                '<html><head><meta name="viewport" content="width=device-width,initial-scale=1"></head><body><div id="root"></div><script type="module" src="/graph-entry.tsx"></script></body></html>',
              );
            });
          },
        },
      ],
    });
    let browser;
    try {
      await server.listen();
      browser = await chromium.launch({
        headless: true,
        executablePath:
          process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE ||
          "/home/phucnhan/.cache/ms-playwright/chromium-1194/chrome-linux/chrome",
        args: ["--no-sandbox"],
      });
      for (const width of [1365, 390]) {
        const page = await browser.newPage({
          viewport: { width, height: 900 },
        });
        const errors = [];
        page.on("pageerror", (e) => errors.push(e.message));
        await page.goto(
          `http://127.0.0.1:${server.httpServer.address().port}/graph-test`,
        );
        await page
          .getByRole("button", { name: "Node MPI", exact: true })
          .click();
        const scroll = page.getByTestId("node-chunks-scroll");
        const last = scroll.locator('[data-chunk-id="30"]');
        await last.scrollIntoViewIfNeeded();
        await scroll.evaluate((element) => {
          element.scrollTop = element.scrollHeight;
        });
        await expect(last).toBeVisible();
        const bounds = await last.boundingBox(),
          panel = await scroll.boundingBox();
        if (bounds.y + bounds.height > panel.y + panel.height + 1)
          throw Error("last chunk clipped");
        await expect(last.locator("table")).toHaveCount(1);
        await last.getByRole("button", { name: "Xem nguồn chunk 30" }).click();
        const link = page.getByRole("link", { name: "Mở tại đoạn video" });
        await expect(link).toHaveAttribute("href", /sourceStart=0/);
        const popup = page.waitForEvent("popup");
        await link.click();
        const opened = await popup;
        await opened
          .waitForURL(/sourceStart=0/, { timeout: 10000 })
          .catch(() => {
            throw Error(`Source navigation failed: ${opened.url()}`);
          });
        if (!opened.url().includes("sourceStart=0"))
          throw Error("wrong source URL");
        await opened.close();
        await page.keyboard.press("Escape");
        await page
          .getByRole("button", { name: "Giám sát index", exact: true })
          .click();
        await expect(page.getByLabel("Lọc nội dung đã index")).toBeEnabled();
        await page.getByLabel("Lọc nội dung đã index").selectOption("100");
        await expect(page.getByLabel("Lọc nội dung đã index")).toBeEnabled();
        await page
          .getByLabel("Lọc loại bằng chứng")
          .selectOption("video_visual");
        await expect(
          page
            .getByTestId("index-inspector-scroll")
            .locator('[data-chunk-id="1000"]'),
        ).toBeVisible();
        await expect(page.getByTestId("canvas")).toHaveAttribute(
          "data-node-count",
          "0",
        );
        await expect(page.locator("#btn-delete-all-nodes")).toBeDisabled();
        if (errors.length) throw Error(errors.join("\n"));
        await page.close();
      }
    } finally {
      await browser?.close();
      await server.close();
    }
  },
);
