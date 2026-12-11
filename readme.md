# Animate Appearance

Adds scroll-triggered appearance animations to any block. Each animation plays once, when the block scrolls into view.

## Animations

| Option | Effect |
|---|---|
| **Fade in, transition up** | The block fades in while rising into place. |
| **Fade in, transition down** | The block fades in while dropping into place. |
| **Fade in, children staggered** | Each direct child of the block fades in and rises, one after another. Suits groups, columns, lists, galleries and Post Templates. |

## Requirements

- WordPress 6.5 or later
- PHP 7.4 or later

## Installation

1. Copy the `animate-appearance` folder into `wp-content/plugins/`.
2. Activate **Animate Appearance** under **Plugins**.

There is no build step.

## Usage

1. In the block editor, select any block.
2. In the block settings sidebar, open the **Animate Appearance** panel.
3. Choose an animation from the **Animation** dropdown. Choose **None** to remove it.

Animations only run on the front end. In the editor, blocks always stay visible so you can edit them.

### Staggered children

The stagger animates the block's direct children. For older Group blocks that wrap their content in an inner container, it animates that container's children instead. To stagger a set of items, apply the animation to the block that directly contains them. For example, apply it to a Post Template rather than to the Query Loop around it.

## Customising

Override these CSS custom properties in your theme to adjust the effect:

```css
:root {
	--aa-duration: 0.8s;                          /* length of each animation */
	--aa-distance: 2rem;                          /* how far blocks travel */
	--aa-stagger: 0.12s;                          /* delay between staggered children */
	--aa-easing: cubic-bezier(0.22, 1, 0.36, 1);
}
```

You can also scope them to a single block, by giving it an additional CSS class (in **Advanced → Additional CSS class(es)**):

```css
.slow-reveal {
	--aa-duration: 1.6s;
	--aa-distance: 4rem;
}
```

## Accessibility and fallbacks

- **Reduced motion:** visitors who have "reduce motion" turned on get a plain fade, with no movement or stagger delay.
- **No JavaScript:** content is only hidden when scripting is enabled. If JavaScript is off, blocks show normally.
- **Older browsers:** if IntersectionObserver is unavailable, blocks are shown immediately.

## Content loaded after the page

Animated blocks that arrive after the page loads still animate. This includes Interactivity API router navigation (e.g. Query Loop pagination with "Force page reload" off), and load-more or filter plugins. When new items are added to a staggered block that is already visible, they stagger in as their own group.

To support this, the plugin's stylesheet and script (about 1–2 KB each) load on every front-end page.

## How it works

- The setting is saved as an `animateAppearance` block attribute. It is registered for every block in both PHP and JavaScript, so dynamic blocks accept it too.
- When a block is rendered, the plugin adds `aa-animate` and a modifier class (`aa-animate--fade-up`, `aa-animate--fade-down` or `aa-animate--fade-stagger`) to its outer element. Saved block markup is never changed, so turning the plugin off can't cause block validation errors.
- On the front end, an IntersectionObserver adds `is-visible` when a block scrolls into view. Staggered children get the `aa-animate__item` class and an `--aa-index` custom property, which sets each child's delay.
- A MutationObserver watches the page for animated blocks added later.

## Files

| File | Purpose |
|---|---|
| `animate-appearance.php` | Registers the attribute, adds classes when blocks render, loads the assets. |
| `assets/editor.js` | Adds the Animate Appearance panel to the block sidebar. |
| `assets/animate-appearance.js` | Front-end scroll and content watching. |
| `assets/animate-appearance.css` | Animation styles. |

## Known limitation

The script reveals a block by adding an `is-visible` class. Suppose a block's own outer element has an Interactivity API `data-wp-class--*` directive. When that directive updates, it may rewrite the class list and hide the block again. Core blocks generally put their directives on inner elements, so this is unlikely, but it hasn't been tested.
