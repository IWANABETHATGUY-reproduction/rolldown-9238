// src/child.js
var Child = class extends Base {
};
function getChildName() {
  return "Child";
}

// src/base.js
var Base = class {
  describe() {
    return getChildName();
  }
};

// src/main.js
console.log(new Child() instanceof Base);
