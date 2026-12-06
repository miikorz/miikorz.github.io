# Portfolio design notes

This is a bilingual software engineering portfolio for Miguel Burdeos Tébar. English opens at `/` and Spanish at `/es/`. Both editions draw their text from [CONTENT.md](CONTENT.md).

## Visual direction

The page takes its cues from motorsport posters and the registration marks used in printmaking. Warm black, bone white and vermilion carry the personal chapters. Barlow Condensed sets the large titles, Space Grotesk carries the story and IBM Plex Mono marks controls and tracking data.

The reference portfolio lets the visitor decide how to experience its animated build. Here that choice takes the form of a persistent motion control and individual scenes visitors can explore in any order. [Renzo Payero](https://renzopayero.dev/)

- The header and footer sign the page “Miguel B.”. Hover or keyboard focus unfolds the letters of “Burdeos” in sequence. A touch on either link also reveals the name in the header when returning to the top.
- Open on Miguel’s original portrait in `assets/me.png`. A silhouette traced against the photo retains his seated posture, hands and shoes. During desktop scrolling, the vermilion disc and orbital lines move at different speeds behind the portrait. The movable lens and touch control reveal the original colour. On small screens the printed layers stay together.
- The personal chapter pairs the motor quote with a small throttle. A tap or keypress plays a short V8 recording and drives the four visible pistons with GSAP. Sound can be muted independently of motion. [V8 audio by overmedium, CC0](https://freesound.org/people/overmedium/sounds/651534/)
- The work chapter leads with Miguel’s research question. The official Zinklar wordmark is a quiet imprint below the text. The interactive AI shopping study uses the figures visible in Miguel’s dashboard reference. Readers switch between usage, trust and barriers, select a chart row and compare two answers. GSAP Flip moves those two bars from their original rows into the comparison. The agent explains the difference in percentage points. All calculations run locally. [Official Zinklar wordmark](https://www.zinklar.com/logos/zinklar/wordmark-white.png)
- The architecture strip gives React, TypeScript and Node.js the large type. A smaller line travels more slowly in the opposite direction with DDD, AWS, Prisma, React Hooks, Redux, Redux-Saga, Apollo GraphQL, HTML5, CSS3, Sass and Tailwind CSS. All technologies also appear in the accessible stack passage.
- Summon borrows its dark navy, indigo and lavender from the app. Its violet and gold seal rotates as the visitor scrolls through the game listing, stopping with the site’s motion control. The real app screen shares the same colours as its surrounding poster. [Summon on Instagram](https://www.instagram.com/summon_app/)
- SyncPal follows the sample tracking number SP–2048 from a Shopify shipment to the matching PayPal payment. A perforated ticket holds the number in view while the route responds to scroll or the step control.
- On mobile, keep contact, language and motion within reach. Use native scrolling and provide a still treatment for touch and reduced motion. The contact section stays brief.

## Tools and interaction references

- **Taste Skill** informed the composition, treatment of real assets and browser checks at five layout widths.
- **React Bits** supplies eight interaction patterns selected after reviewing the public catalogue. Variable Proximity and Decrypted Text animate lettering, Crosshair reveals the photograph, and Click Spark responds to the throttle. Dot Grid and Scroll Velocity belong to the architecture chapter. Pixel Transition changes the Summon view, and Spotlight Card marks the project stories. Each local adaptation links to its source. [Component catalogue](https://reactbits.dev/llms.txt)
- **GSAP** synchronises the crankshaft with the engine recording and moves chart marks between layouts with Flip. ScrollTrigger rotates the Summon seal and drives the shipment between Shopify and PayPal when the ticket enters view. [ScrollTrigger](https://gsap.com/docs/v3/Plugins/ScrollTrigger/)
- **Transitions.dev Motion Skill** informed the staggered text entrance, disclosure and chevron transitions, the study controls and link feedback. Opening a passage takes slightly longer than closing it. [Motion Skill](https://github.com/Jakubantalik/transitions.dev/tree/main/skills/transitions-dev)
- **Impeccable** helps check rendered text, contrast, controls and responsive layout against both language editions.

The original reel prompted the use of an explicit art direction, real assets and browser testing. [Design reel](https://www.instagram.com/reels/DgN3rNTRPZy/)
