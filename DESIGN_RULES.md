# Luma design rules

Use these checks when building or reviewing UI. The [design philosophy](DESIGN_PHILOSOPHY.md) explains why. Core owns token values. Record new decisions here under the narrowest applicable heading.

## Native mobile

- Design one Luma interface for iOS and Android. At the same logical width, theme and text scale, match layout, typography, icons, colors, corners, control states and motion. Use the same Luma controls for switches, calendars, dropdowns and loading indicators.
- Adapt to safe areas, keyboards, system navigation and accessibility settings. Keep these differences out of the visual design. Leave system-owned UI such as permission prompts to the OS.
- Compare the same screen and interaction on both platforms in Sage Light and Rose Dark. Record which devices were checked and any visible differences before claiming a match.

- Center each screen title on the screen’s horizontal midpoint, including the Luma home title. Reserve equal room on both sides for Back and actions. A missing button must never move the title. Respect safe areas and let long titles wrap at larger text sizes.
- Left-align section headings and row labels. On the Playground home screen, group each populated section in one inset card. Keep the heading outside, align icons and labels, and place inset dividers only between rows.
- Use Figtree Body MD for ordinary list rows. Keep each row tappable across its width. Open one detail screen per item and restore scroll position on return.

## Shared appearance

- **Never leave exposed corners or stroke ends sharp.** This applies to every visible Luma shape on web and mobile, including spacing samples, chart bars, swatches, skeletons, focus rings, tooltips and panels. Check nested content, clipping and every frame of a transition.
- Round both exposed left corners of a flush right-side Canvas. Keep its right edge square against the viewport. Floating panels have four exposed corners.
- Match the continuous corner radius to the shape. Use 4 or 8 for small details, 12 or 14 for compact surfaces, 17 for standard surfaces and 20–32 for larger ones. Reserve circles and pills for intentional shapes. A square sample must still read as a square. For filled spacing samples, cap the radius at 4 units or a fifth of the shorter side, whichever is smaller. Round the ends of thin strokes. Preserve measured widths and heights. Use rounded corners where continuous curves are unavailable. Clip children to the parent curve wherever they meet its edge.
- Use the shared spacing scale on a 4-point base with 2-point adjustments. Align neighboring headers, cards and content edges. Check horizontal and vertical padding at actual size.
- Use Figtree roles for the target platform, semantic colors for every theme and Lucide for all interface icons. Give icon-only actions accessible names.
- Prefer one visible focus treatment. Fields change their existing border color without an extra outer ring. Preserve visible keyboard focus and system high-contrast indicators.

## Interaction

- Change themes with a brief color transition. Keep focus, scroll and component state intact. Switch instantly with reduced motion. In dark themes, use surface contrast and dark shadows for elevation. A light text color creates an unwanted glow when used as a shadow.
- Make dropdowns searchable by default. Support selection, clearing where allowed, empty results and dismissal.
- Give the first press the same feedback as repeated presses. Test moving from a focused field to a button. Respect reduced motion.
- On desktop, make every action keyboard reachable. Support arrow navigation within composite controls, Escape to dismiss and focus return to the initiating control.
- Charts preview values on hover and retain selections on click or tap. Provide keyboard access to the same data.

## Playground

- A check beside a heading means the user explicitly approved that example on that platform. Keep provisional feedback and QA results separate.
- Group each inspector’s props in one rounded surface. Keep each name, type, default and requirement together, with enough space for long types to wrap.
- Keep the web type scale desktop-only. Show every style and all palette and semantic colors inline. Align the palette to the card’s left inset.
- Use unnumbered component and foundation headings as inspector triggers. Open one right-side Canvas at a time. Keep examples interactive and preserve scroll position. Include purpose, rules, supported options, defaults and a working usage example.
- Give each component its own clickable heading and card. Keep variants and controls for that component together. Give unrelated examples separate sections, even if both fit in one card.
- Demonstrate generic cards without product imagery. Show loading, empty and recoverable error states separately. Keep workflows in Patterns and complete products in Applications.
- Command search moves focus to the matching gallery heading. Only activating the heading opens its inspector. Keep usage guidance inside that inspector.
- List patterns with an icon, title and short description. Give each preview the full viewport without Playground navigation. Support browser Back and Escape.

- Keep the same variants, states, settings and destinations on both platforms. Adapt the inspector to a scrollable bottom sheet on phones. Center the detail title and give the Info action an accessible name. Show the live example before its settings. Keep usage, rules, grouped props, defaults and code inside the sheet. Leave validation beside the input.
- Preserve the example and its settings while the guide is open. Dismiss the keyboard before opening it. Move accessibility focus into the sheet and return it to Info on dismissal. Respect safe areas and reduced motion.
- Show eight to ten distinct rows in list demonstrations. Use real destinations for navigation and independent choices for selection. Keep menus and option counts accurate.
- Give full-page Patterns and Applications examples their own screen without gallery controls. Follow the desktop and phone references for all thirteen applications. Keep legacy tracker data separate.
- Fit short mobile sheets to their controls and content. Open long sheets at 90% of the available height, respecting safe areas and keyboard space. Keep actions pinned, allow manual expansion and make every item scrollable.

## Verification

Check Sage Light and Rose Dark on desktop and an actual phone or simulator. For mobile headers, compare the title midpoint with the screen midpoint with one action, two actions and larger text. Record any states you could not verify.
