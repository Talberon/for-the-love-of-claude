---
name: diagram
description: Draw or restyle a diagram on an HTML page or artifact in the user's house style. Covers the animated step-through flow, the 3D relationship diagram, the state diagram, the static figure and the progress diagram, all on one light high-contrast palette with labelled edges, arrowheads and shaded regions. Use when the user runs /diagram or asks to add, draw or fix a diagram on a page, and when another skill that builds or patches a page says to follow these rules. Not for data charts (use dataviz) or for restyling a whole page (use tidy-page).
---

# Diagram

Draw every diagram on a house-style page with the same code and rules, so the reader meets the same boxes, arrows, colours and controls on every page. The page is whatever the user names or the calling skill is building.

Load the `artifact-diagramming` skill before drawing, for when a picture earns its place and how to show the real mechanism. Where its theming or dark-mode guidance differs from these rules, these rules win.

## Code

The `examples/` folder next to this file holds the diagram code. Each file's header comment gives the markup and data it needs.

| File | What it holds | Used for |
|---|---|---|
| `examples/diagram.css` | The `--d-*` palette, the diagram box, figure, caption and legend, and the styles for nodes, edges and regions in every state | Every diagram |
| `examples/diagram.js` | `drawDiagram()`: boxes and arrows drawn from data, with right-angle routes, edge labels, shaded regions, arrowhead markers and glossary titles on labels | Every 2D diagram |
| `examples/flow.css` | The step-through layout: the diagram beside a sticky inspector, the scenario and step controls, the outcome table and the packet | Step-through and 3D diagrams |
| `examples/flow.js` | `initFlow()`: scenarios, stepping, the moving packet, the inspector and `data-go` links, from the `FLOW` data its header describes | Step-through diagrams |

Paste the files as the Building a page and Patching a page sections of `~/.claude/skills/tidy-page/SKILL.md` say:

- Paste the CSS after `house-style.css`, with `diagram.css` before `flow.css`.
- Paste the scripts after `text.js` and `terms.js`, with `diagram.js` before `flow.js`.
- Keep each file whole. Override a value in the page's own rules after the pasted file.

## 1. Choose the form

Draw a diagram when a structure or a flow is easier to see than to read. Don't draw decorative illustrations. One diagram per page is usually enough.

When the diagram shows calls or data moving between parts, or a mechanism the reader should follow, choose the form in this order:

1. **Animated step-through flow (the default).** `flow.js` draws each system or component as a node, with edges for the paths calls and data take. Each step sends a packet along its edge, labelled with what the packet carries. A reply travels back along the same edge in a different style, and a failure stops partway with a visible break.
2. **3D node-based relationship diagram.** Use this form when the subject is more about how many parts connect than about one ordered path, such as a platform's services or a data model. Section 4 describes it.
3. **State diagram.** Use this form only when the subject really is a set of states and transitions, such as a lifecycle or a protocol state machine. Build it with `flow.js`, with each state as a node and each transition as an edge, so the packet moves from state to state.

A static picture with numbered labels doesn't replace these forms. Two other forms fit pages where the reader doesn't step through a flow:

- **Static figure.** Use a static figure for a structure with no order to step through, such as how new modules plug into existing code, or a before-and-after layout. Call `drawDiagram()` directly and wrap the SVG in `<figure class="fig"><div class="dwrap">`, with a `<figcaption>`.
- **Progress diagram.** Use a progress diagram for the stages a piece of work passes through, where each stage fills in as its tasks finish. The page draws the stages with `drawDiagram()`, then marks finished stages and edges with the `done` class and the `arrok` marker. `to-tasklist` builds one.

A calling skill may limit the forms. Where this skill and `tutorial` disagree, follow `tutorial`. A page being patched keeps the form it has.

## 2. Look

These rules cover every diagram, static or animated.

- Draw the diagram on its own light, high-contrast palette, the `--d-*` tokens in `diagram.css`, apart from the tan page tints. The page has no dark theme, and a viewer whose system is set to dark sees the same palette.
- Keep strokes, arrowheads and labels dark enough to read, including on faded edges. An arrowhead fades with its edge, so make faded edges dark enough that their arrowheads still show.
- Give every edge an arrowhead in the colour of its edge. `diagram.js` defines one marker per edge colour.
- Keep diagram text at 11px or more.
- Don't colour diagram nodes by concept. Where the page shows success, refusal or failure, use the page's semantic colours.
- If colours carry meaning, add a short legend with the `.legend` class.

## 3. Layout and labels

- **Names:** label nodes with the real component names, and put a file, endpoint or table in the node's `sub` line.
- **Edges:** label every edge with what travels along it, such as `POST /orders` or `200 { status: "paid" }`.
- **Routes:** draw edges with right angles, so they don't cross boxes. `diagram.js` routes them. If a route crosses a box, give the edge its own `d`.
- **Spacing:** leave at least 120px between boxes that an edge joins, so the label fits.
- **Regions:** shade each region that runs in one process, environment or trust zone, and label the region.
- **Width:** keep a diagram that sits beside the inspector within about 760px wide. Use more rows rather than more columns.
- **Screen readers:** give the diagram a `label` of one or two sentences that describe the whole picture.
- **Tooltips:** follow the Diagrams section of `~/.claude/skills/tooltip/SKILL.md`. `drawDiagram()` titles each label that names a glossary term when `terms.js` loads first.

## 4. Step-through and 3D diagrams

Put the step-through diagram in a wide view or container, such as `<section class="view wide">`, holding one empty `<div id="flow-root">`. Call `initFlow(FLOW)` once, and call its `shown()` when that view becomes visible. A page holds at most one step-through diagram.

Every form gets the same controls from `flow.js`:

- Prev and Next, and a step counter;
- the ← and → keys;
- clicks on nodes and edges, which jump to the next step that uses them;
- Play/Pause with a speed control, and Replay step;
- reduced motion, which shows each packet at its end without moving it.

Write the `FLOW` data to these rules:

- **Steps:** make each step one hop along an edge, or one piece of work inside a node. Give each step these parts:
  - a `title` that names the component that acts;
  - a `where` with the file and function, or the spec section;
  - two or three short paragraphs in `text`;
  - one `code` panel with the real payload, snippet or log record crossing that step.
- **Replies:** give each reply step a `label` with what comes back, such as `{ decision: true }`.
- **Scenarios:** when the mechanism branches, add two to four scenarios, such as success, a policy refusal and a dependency failure. Each scenario changes only the steps that differ. Share the common steps in script, as a `BASE` array. When the scenarios end in different results, give each scenario an `outcome`, which `flow.js` shows in a table.
- **Links:** link prose to a step with `data-go="<scenario id>,<step number>"`, such as "Diagram steps 5–8".

The 3D form needs code of its own in place of `flow.js`. Keep the inspector, the controls and the stepping, with the markup and classes that `flow.css` styles. Then follow these rules:

- Load three.js from jsDelivr, pinned to `three@0.147.0`. Load `build/three.min.js`, then `examples/js/controls/OrbitControls.js`, because that version ships the non-module builds.
- Let the reader orbit, zoom and reset the view.
- Draw node labels as HTML overlays positioned from the 3D coordinates each frame, so the labels stay sharp.
- Take colours from the `--d-*` tokens.

## 5. Check

Check these points, and fix what you find in one pass:

- Every pasted diagram file matches its file in `examples/`.
- Every edge has a label and an arrowhead, every region has a label, and no diagram text is under 11px.
- No node is coloured by concept, and no colour sits outside the tokens.
- Each scenario's steps are numbered consecutively and end with what the caller receives.
- Every `data-go` link names a scenario and a step that exist.
