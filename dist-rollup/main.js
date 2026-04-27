class Child extends Base {}
function getChildName() { return "Child"; }

class Base {
  describe() { return getChildName(); }
}

console.log(new Child() instanceof Base);
