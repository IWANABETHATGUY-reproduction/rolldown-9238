# Bundler comparison: circular dep + class inheritance

Same source built by **webpack / esbuild / rolldown / rollup**. Each output goes to its own `dist-*` directory.

## Source

```js
// src/main.js
import { Base } from "./base.js";
import { Child } from "./child.js";
console.log(new Child() instanceof Base);

// src/base.js
import { getChildName } from "./child.js";
export class Base {
  describe() { return getChildName(); }
}

// src/child.js
import { Base } from "./base.js";
export class Child extends Base {}
export function getChildName() { return "Child"; }
```

The cycle is `base.js ↔ child.js`. `Base` is read at *class evaluation time* (`class Child extends Base`), which under ESM live-binding semantics happens before `Base` is initialized → TDZ violation. Native Node ESM also throws here (`ReferenceError: Cannot access 'Base' before initialization`), so the program is *spec-broken*; the interesting question is how each bundler reports it.

## Run

```bash
pnpm install
pnpm build:all
node dist-webpack/main.js
node dist-esbuild/main.js
node dist-rolldown/main.js
node dist-rollup/main.js
```

## Results

| Bundler  | Output style                                    | Runtime error                                                          |
| -------- | ----------------------------------------------- | ---------------------------------------------------------------------- |
| webpack  | Modules kept separate, executed via `__webpack_require__` cache | `ReferenceError: Cannot access 'Base' before initialization` (TDZ on getter) |
| rollup   | Modules flattened, **`class`** declarations preserved | `ReferenceError: Cannot access 'Base' before initialization` (TDZ, ESM-faithful) |
| esbuild  | Modules flattened, classes lowered to `var X = class …` | `TypeError: Class extends value undefined is not a constructor or null` |
| rolldown | Modules flattened, classes lowered to `var X = class …` | `TypeError: Class extends value undefined is not a constructor or null` |

## Observations

- **Rollup** matches Node ESM most closely — it keeps `class` declarations, so the error is the proper TDZ `ReferenceError` rather than "extends undefined".
- **Webpack** also surfaces a TDZ error, but at a different site: the export getter `Base: () => Base` throws when child.js asks for it during base.js's still-running init. The stack trace points into webpack's runtime instead of user code.
- **esbuild and rolldown** both transform `class X extends Y {}` into `var X = class extends Y {}`. That changes the failure mode: `Y` (`Base`) is `var`-hoisted as `undefined` inside the same scope, so instead of TDZ you get the `Class extends value undefined` message. The diagnostic is technically less accurate than what Node ESM would say, though the underlying problem is identical.
- Module ordering is the same for all three flatteners: `child.js` ends up before `base.js` because `main.js`'s first static import edge is `base.js → child.js`.

## Files

```
src/
  main.js, base.js, child.js
dist-webpack/main.js     # webpack 5
dist-esbuild/main.js     # esbuild 0.24
dist-rolldown/main.js    # rolldown 1.0.0-rc.16
dist-rollup/main.js      # rollup 4
```

Bundler configs: `webpack.config.js`, `rolldown.config.js`, `rollup.config.js`. Esbuild is invoked via CLI flags from `package.json`.
