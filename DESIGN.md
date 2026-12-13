# FujiStudy artwork

The four supplied prints guide the palette. Midnight navy surrounds slate panels. Light text, warm copper controls and clearly labelled progress states keep lessons readable against the darker surfaces.

| Source | Dashboard use | Visual role |
| --- | --- | --- |
| 1. Moonlit gate | Default artwork, Katakana | The horizontal composition anchors the welcome area. The dark blue sky sets the ink color and the moon supplies the warm highlight. |
| 2. Cranes and temple courtyard | Exam countdown, Grammar, alternate artwork | Red and cream give the countdown contrast. |
| 3. Pagoda and blossoms | Hiragana, alternate artwork | Warm paper and red ink inform the serif headings and copper details. |
| 4. Autumn Mount Fuji | Vocabulary, alternate artwork | Gold foliage and deep blue shadows inform the accents and progress cards. |

## Assumptions

- The four PNGs in `dist/prints` are the unmodified supplied images. The progress cards display these originals and CSS turns the first print clockwise. There is no soft mask over the thumbnails.
- The larger dashboard views use high-resolution JPEGs restored with Imagegen. Fine details such as brush marks, small lettering and bird silhouettes can differ. The artwork is decorative and is separate from the Japanese study material.
- The supplied art does not specify screen layouts or interface fonts. The existing app keeps its navigation, task list and weekly calendar. Georgia gives headings a print style, and the original Nunito Sans keeps controls and study text readable.
- On wide screens the daily actions sit beside the print. On phones the image sits above the actions. The study cards reflow into two columns.
- The four controls let the learner switch prints and remember the choice on this browser. Motion stops after each entrance or interaction. The device’s reduced motion preference disables animation.
