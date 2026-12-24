# Luma design philosophy

Luma gives our apps a common way to look, respond and recover from mistakes. A person who has saved a task in one app should already know how to save an expense in another. The product decides what matters on the screen. Luma handles the details people expect to work the same way every time.

Use the web and native Playgrounds to see these decisions in context. The [design rules](./DESIGN_RULES.md) describe how to apply them across products.

## Start with the task

Finish this sentence before laying out a screen. "I came here to ___." Give that action a clear home. Keep secondary actions reachable and quiet. Use the product's actual content to decide what deserves space.

In an expense tracker, align amounts so someone can compare them down a column. In a reading app, narrow the text column and let controls recede. Both can use the same type, spacing and controls.

## Give related things a clear relationship

Give groups room to breathe. In dense views, align labels, values and controls so people can scan each row. Group a label with its field, leave more space between fields, and give a section break the most room. Try alignment and whitespace before adding a border, card or shadow. Reserve elevation for layers a person can open or dismiss.

- Choose a Figtree role from the type scale. Use the desktop or mobile values for that role. Align comparable numbers with tabular figures.
- Use spacing on a 4-point base with 2-point adjustments for small details. Prefer named spacing roles where the relationship is known.
- Give controls room for their content, padding and a comfortable minimum target. Let them grow with text. Use only Lucide icons and give every icon-only action an accessible name.
- Give surfaces and controls continuous squircle corners. Choose a radius that keeps the silhouette clear. Use 4 or 8 for small shapes, 12 or 14 for compact surfaces, 17 by default and 20, 24, 28 or 32 for larger surfaces. Use continuous curves wherever supported and fall back to rounded corners of the same radius. Round every exposed corner and stroke end, down to the smallest spacing sample.

## Keep meaning stable across themes

Use the palette to define semantic colors. Components ask for a role such as primary action, text on action or warning. Keep the brand accent distinct from destructive actions. Pair status colors with words or recognizable icons. A selected chart bar should remain identifiable even when its hue resembles its neighbors.

Start with Sage Light. Check Rose Dark early and verify the other built-in themes before release. Changing themes should preserve hierarchy, focus, entered values and scroll position.

## Respect the way people work

Design first for desktop web on a 14-inch laptop and for native phones. Adapt to the space available. Keep names and actions familiar across platforms and choose the interaction that fits each one.

On desktop, make every task reachable by keyboard. Show shortcuts for frequent actions and keep focus visible. When an overlay closes, return focus to the control that opened it. Protect typing from unrelated shortcuts. On a phone, keep actions reachable with the keyboard open and offer a tap alternative to gestures.

Make dropdowns searchable by default. Someone assigning a project should be able to type part of a name, move through the results with the arrow keys, confirm with Enter or cancel with Escape. Keep the current selection when search is cancelled.

## Show one component at a time

Use unnumbered headings in the Playground. Make the component name itself a button that opens its inspector. Keep the example independent so pressing “Save changes” runs the demo. Tab should reach the heading, Enter or Space should open the Canvas, and Escape should close it and return focus to that heading. Opening another inspector replaces the first one.

Choose generic examples that make the component’s purpose clear. A switch can turn alerts on and off. A date range can select a reporting period. Show how to use each component, which props are required, how callbacks work and what happens when optional props are omitted. Include a short example using public exports. For foundations, explain which rules are fixed and what the product can configure.

Align section headings and give peer surfaces the same inset. Start with 8 px between a field label and input, 16–24 px between groups and 32–48 px between sections. Check both the resting state and the space needed for a validation message.

## Make motion explain the change

Keep a dragged panel under the pointer or finger. When released, let it settle from its current speed and direction. Let people reverse it midway. Keep keyboard navigation immediate.

Use Smooth for large surfaces, Snappy for controls, Playful for small acknowledgments and Gentle for quiet transitions. Keep feedback local. When someone completes a task, animate the checkmark and keep the list still. Honor reduced motion and keep the outcome clear without movement.

## Make failure easy to recover from

When someone saves an expense, keep the button's width stable and prevent another press while the request runs. If saving fails, preserve the amount, category and note. Explain what happened and offer a retry. The app owns the request and its outcome. Luma presents each state.

## Reuse what works

Look for a component or pattern in the installed Luma version first. Compose existing pieces next. Keep a genuinely product-specific view in the app. When a missing behavior belongs in several products, design it once in Luma and expose the smallest useful set of props. Keep business rules, navigation and backend calls in the client.

Make clear rules enforceable. A build check can flag a raw color in a button and point to the matching semantic role. A reviewer can judge whether a custom control duplicates an existing one. Explain any exception where the choice is made so the next person understands it.

## Check the result

Run the task with realistic data, a long label and an error. Try it with a keyboard or touch, interrupt a transition and switch themes. Compare the result with the nearest reference. If a check fails, fix the cause and repeat the affected flow. Record anything you couldn't verify.
